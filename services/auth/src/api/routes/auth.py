from fastapi import APIRouter, Depends, HTTPException, status, Header
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func as sql_func, text
from sqlalchemy.orm import selectinload
from datetime import datetime, timedelta, timezone
from typing import Optional
import math

from src.database import get_db
from src.models import User, Session, RefreshToken, PasswordReset, Role, Notification
from src.schemas import (
    RegisterRequest, LoginRequest, AuthResponse, UserResponse,
    TokenResponse, RefreshTokenRequest, PasswordResetRequest,
    PasswordResetConfirmRequest, ChangePasswordRequest, MessageResponse,
    ErrorResponse, AssignRoleRequest, RoleInfo, UserCreate, UserUpdate,
    UserAdminResponse, UserListResponse, RoleCreate, RoleUpdate,
    RoleResponse, RoleListResponse, AnalyticsOverview, AnalyticsKPI,
    AnalyticsResponse, DepartmentStats, UserActivityPoint,
    NotificationCreate, NotificationUpdate, NotificationResponse,
    NotificationListResponse, ProfileUpdate, ChangePasswordProfile,
    ProfileResponse
)
from src.log_store import log_store
# Sysadmin models import
from sqlalchemy import text as sql_text
from src.utils import (
    verify_password, get_password_hash, create_access_token,
    create_refresh_token, decode_token, generate_token_hash,
    generate_secure_token, verify_password_strength
)
from src.roles import UserRole, get_dashboard_url, is_admin_role, ROLE_DASHBOARD_MAP
from src.config import settings
import secrets

router = APIRouter()


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
async def register(user_data: RegisterRequest, db: AsyncSession = Depends(get_db)):
    """Register a new user account"""
    
    # Check if user already exists
    existing_user = await db.execute(select(User).where(User.email == user_data.email))
    if existing_user.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this email already exists"
        )
    
    existing_username = await db.execute(select(User).where(User.username == user_data.username))
    if existing_username.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this username already exists"
        )
    
    # Verify password strength
    is_strong, message = verify_password_strength(user_data.password)
    if not is_strong:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=message
        )
    
    # Create new user with default role (Warehouse)
    new_user = User(
        email=user_data.email,
        username=user_data.username,
        password_hash=get_password_hash(user_data.password),
        role=UserRole.WAREHOUSE
    )
    
    db.add(new_user)
    await db.flush()
    
    # Generate tokens
    access_token = create_access_token(data={"sub": str(new_user.id), "role": new_user.role})
    refresh_token = create_refresh_token(data={"sub": str(new_user.id)})
    
    # Save refresh token
    refresh_token_hash = generate_token_hash(refresh_token)
    new_refresh_token = RefreshToken(
        user_id=new_user.id,
        token=refresh_token_hash,
        expires_at=datetime.utcnow() + timedelta(days=settings.JWT_REFRESH_TOKEN_EXPIRE_DAYS)
    )
    
    db.add(new_refresh_token)
    await db.commit()
    await db.refresh(new_user)

    log_store.add(
        "success",
        "auth",
        f"User registered: {new_user.username} ({new_user.email})",
        source="auth",
        user=new_user.username,
    )
    
    return AuthResponse(
        user=UserResponse.from_orm(new_user),
        tokens=TokenResponse(
            access_token=access_token,
            refresh_token=refresh_token,
            expires_in=settings.JWT_ACCESS_TOKEN_EXPIRE_MINUTES * 60
        )
    )


@router.post("/login", response_model=AuthResponse)
async def login(credentials: LoginRequest, db: AsyncSession = Depends(get_db)):
    """Authenticate user and return tokens"""
    
    # Find user by email (case-insensitive)
    result = await db.execute(
        select(User).where(User.email.ilike(credentials.email))
    )
    user = result.scalar_one_or_none()
    
    if not user or not verify_password(credentials.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password"
        )
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is disabled"
        )
    
    # Generate tokens with role info
    access_token = create_access_token(data={"sub": str(user.id), "role": user.role})
    refresh_token = create_refresh_token(data={"sub": str(user.id)})

    # Update last login
    from datetime import datetime, timezone
    user.last_login = datetime.now(timezone.utc)
    
    # Save refresh token
    refresh_token_hash = generate_token_hash(refresh_token)
    new_refresh_token = RefreshToken(
        user_id=user.id,
        token=refresh_token_hash,
        expires_at=datetime.utcnow() + timedelta(days=settings.JWT_REFRESH_TOKEN_EXPIRE_DAYS)
    )
    
    db.add(new_refresh_token)
    await db.commit()
    await db.refresh(user)

    log_store.add(
        "auth",
        "auth",
        f"User logged in: {user.username}",
        source="auth",
        user=user.username,
    )
    
    return AuthResponse(
        user=UserResponse.from_orm(user),
        tokens=TokenResponse(
            access_token=access_token,
            refresh_token=refresh_token,
            expires_in=settings.JWT_ACCESS_TOKEN_EXPIRE_MINUTES * 60
        )
    )


@router.post("/refresh", response_model=TokenResponse)
async def refresh_token(token_data: RefreshTokenRequest, db: AsyncSession = Depends(get_db)):
    """Refresh access token using refresh token"""
    
    token_hash = generate_token_hash(token_data.refresh_token)
    result = await db.execute(
        select(RefreshToken).where(
            RefreshToken.token == token_hash,
            RefreshToken.is_revoked == False
        )
    )
    refresh_token_record = result.scalar_one_or_none()
    
    if not refresh_token_record or refresh_token_record.expires_at < datetime.utcnow():
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token"
        )
    
    # Decode refresh token to get user id
    payload = decode_token(token_data.refresh_token)
    if not payload or payload.get("type") != "refresh":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token"
        )
    
    user_id = payload.get("sub")
    
    # Get user role
    user_result = await db.execute(select(User).where(User.id == user_id))
    user = user_result.scalar_one_or_none()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found"
        )
    
    # Revoke old refresh token
    refresh_token_record.is_revoked = True
    
    # Generate new tokens
    new_access_token = create_access_token(data={"sub": user.id, "role": user.role})
    new_refresh_token = create_refresh_token(data={"sub": user.id})
    
    # Save new refresh token
    new_refresh_token_hash = generate_token_hash(new_refresh_token)
    new_refresh_token_record = RefreshToken(
        user_id=user.id,
        token=new_refresh_token_hash,
        expires_at=datetime.utcnow() + timedelta(days=settings.JWT_REFRESH_TOKEN_EXPIRE_DAYS)
    )
    
    db.add(new_refresh_token_record)
    await db.commit()
    
    return TokenResponse(
        access_token=new_access_token,
        refresh_token=new_refresh_token,
        expires_in=settings.JWT_ACCESS_TOKEN_EXPIRE_MINUTES * 60
    )


@router.post("/logout", response_model=MessageResponse)
async def logout(token_data: RefreshTokenRequest, db: AsyncSession = Depends(get_db)):
    """Logout user and revoke refresh token"""
    
    token_hash = generate_token_hash(token_data.refresh_token)
    result = await db.execute(
        select(RefreshToken).where(RefreshToken.token == token_hash)
    )
    refresh_token_record = result.scalar_one_or_none()
    
    if refresh_token_record:
        refresh_token_record.is_revoked = True
        await db.commit()
    
    return MessageResponse(message="Successfully logged out")


# ==================== USER PROFILE ====================

async def get_current_user_from_token(authorization: Optional[str] = Header(None), db: AsyncSession = Depends(get_db)):
    """Get current user from JWT token"""
    if not authorization:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authorization header missing")
    scheme, _, token = authorization.partition(" ")
    if scheme.lower() != "bearer" or not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid authorization header")
    payload = decode_token(token)
    if not payload or payload.get("type") != "access":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token")
    user_id = payload.get("sub")
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    if not user or not user.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found or inactive")
    return user


@router.get("/profile", response_model=ProfileResponse)
async def get_profile(user: User = Depends(get_current_user_from_token)):
    """Get current user's profile"""
    return ProfileResponse(
        id=user.id, email=user.email, username=user.username,
        full_name=user.full_name, date_of_birth=user.date_of_birth,
        bio=user.bio, avatar_url=user.avatar_url,
        has_avatar=bool(user.avatar_data),
        phone_personal=user.phone_personal, phone_work=user.phone_work,
        position=user.position, department=user.department,
        accessible_departments=user.accessible_departments or [],
        role=user.role, is_active=user.is_active, is_verified=user.is_verified,
        last_login=user.last_login, created_at=user.created_at,
    )


@router.put("/profile", response_model=ProfileResponse)
async def update_profile(
    profile_data: ProfileUpdate,
    user: User = Depends(get_current_user_from_token),
    db: AsyncSession = Depends(get_db)
):
    """Update current user's profile"""
    update_data = profile_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(user, field, value)
    await db.commit()
    await db.refresh(user)

    log_store.add("info", "user", f"Profile updated: {user.username}", source="profile", user=user.username)

    return ProfileResponse(
        id=user.id, email=user.email, username=user.username,
        full_name=user.full_name, date_of_birth=user.date_of_birth,
        bio=user.bio, avatar_url=user.avatar_url,
        has_avatar=bool(user.avatar_data),
        phone_personal=user.phone_personal, phone_work=user.phone_work,
        position=user.position, department=user.department,
        accessible_departments=user.accessible_departments or [],
        role=user.role, is_active=user.is_active, is_verified=user.is_verified,
        last_login=user.last_login, created_at=user.created_at,
    )


@router.post("/profile/change-password", response_model=MessageResponse)
async def change_password_profile(
    pw_data: ChangePasswordProfile,
    user: User = Depends(get_current_user_from_token),
    db: AsyncSession = Depends(get_db)
):
    """Change current user's password"""
    if not verify_password(pw_data.current_password, user.password_hash):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Current password is incorrect")
    is_strong, message = verify_password_strength(pw_data.new_password)
    if not is_strong:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=message)
    user.password_hash = get_password_hash(pw_data.new_password)
    # Revoke all refresh tokens
    await db.execute(RefreshToken.__table__.update().where(RefreshToken.user_id == user.id).values(is_revoked=True))
    await db.commit()
    log_store.add("info", "security", f"Password changed: {user.username}", source="profile", user=user.username)
    return MessageResponse(message="Password changed successfully")


@router.post("/password-reset", response_model=MessageResponse)
async def request_password_reset(request: PasswordResetRequest, db: AsyncSession = Depends(get_db)):
    """Request password reset email"""
    
    result = await db.execute(select(User).where(User.email == request.email))
    user = result.scalar_one_or_none()
    
    if not user:
        # Don't reveal if email exists or not
        return MessageResponse(message="If the email exists, a reset link has been sent")
    
    # Generate reset token
    reset_token = generate_secure_token(64)
    reset_token_hash = generate_token_hash(reset_token)
    
    password_reset = PasswordReset(
        user_id=user.id,
        token=reset_token_hash,
        expires_at=datetime.utcnow() + timedelta(hours=1)
    )
    
    db.add(password_reset)
    await db.commit()
    
    # TODO: Send email with reset link
    # For now, just return success message
    return MessageResponse(message="Password reset link sent to your email")


@router.post("/password-reset/confirm", response_model=MessageResponse)
async def confirm_password_reset(reset_data: PasswordResetConfirmRequest, db: AsyncSession = Depends(get_db)):
    """Reset password using token"""
    
    token_hash = generate_token_hash(reset_data.token)
    result = await db.execute(
        select(PasswordReset).where(
            PasswordReset.token == token_hash,
            PasswordReset.used == False,
            PasswordReset.expires_at > datetime.utcnow()
        )
    )
    reset_record = result.scalar_one_or_none()
    
    if not reset_record:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid or expired reset token"
        )
    
    # Verify password strength
    is_strong, message = verify_password_strength(reset_data.new_password)
    if not is_strong:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=message
        )
    
    # Update password
    user_result = await db.execute(select(User).where(User.id == reset_record.user_id))
    user = user_result.scalar_one()
    user.password_hash = get_password_hash(reset_data.new_password)
    
    # Mark reset token as used
    reset_record.used = True
    
    # Revoke all refresh tokens for this user
    await db.execute(
        RefreshToken.__table__.update()
        .where(RefreshToken.user_id == user.id)
        .values(is_revoked=True)
    )
    
    await db.commit()
    
    return MessageResponse(message="Password successfully reset")


# ==================== ROLE MANAGEMENT (Admin only) ====================

@router.post("/admin/assign-role", response_model=MessageResponse)
async def assign_role(
    request: AssignRoleRequest,
    db: AsyncSession = Depends(get_db)
):
    """Assign role to user (admin only)"""
    # TODO: Add admin auth check
    
    result = await db.execute(select(User).where(User.id == request.user_id))
    user = result.scalar_one_or_none()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    try:
        user.role = UserRole(request.role)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid role: {request.role}. Valid roles: {[r.value for r in UserRole]}"
        )
    
    await db.commit()
    
    return MessageResponse(message=f"Role '{request.role}' assigned to user '{user.username}'")


@router.get("/admin/roles", response_model=list[RoleInfo])
async def get_all_roles():
    """Get all available roles"""
    roles = []
    for role in UserRole:
        roles.append(RoleInfo(
            role=role.value,
            role_display_name=role.value,
            dashboard_url=get_dashboard_url(role.value),
            permissions=["read", "write"] if is_admin_role(role.value) else ["read"]
        ))
    return roles


@router.get("/me", response_model=UserResponse)
async def get_current_user(
    user: User = Depends(get_current_user_from_token),
):
    """Get current authenticated user information"""

    return UserResponse.from_orm(user)


# ==================== USER MANAGEMENT (Admin only) ====================

async def verify_admin(authorization: Optional[str] = Header(None), db: AsyncSession = Depends(get_db)):
    """Verify that the request is made by an admin user"""
    if not authorization:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authorization header missing"
        )

    # Extract Bearer token
    scheme, _, token = authorization.partition(" ")
    if scheme.lower() != "bearer" or not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authorization header"
        )

    # Decode JWT
    payload = decode_token(token)
    if not payload or payload.get("type") != "access":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token"
        )

    user_id = payload.get("sub")
    user_role = payload.get("role")

    if not user_id or not is_admin_role(user_role):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin privileges required"
        )

    # Verify user exists and is active
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()

    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or inactive"
        )

    return user


@router.get("/admin/users", response_model=UserListResponse)
async def list_users(
    admin: User = Depends(verify_admin),
    page: int = 1,
    page_size: int = 20,
    search: Optional[str] = None,
    db: AsyncSession = Depends(get_db)
):
    """Get paginated list of all users with optional search"""

    query = select(User)

    # Apply search filter
    if search:
        search_pattern = f"%{search}%"
        query = query.where(
            (User.full_name.ilike(search_pattern)) |
            (User.email.ilike(search_pattern)) |
            (User.username.ilike(search_pattern)) |
            (User.position.ilike(search_pattern))
        )

    # Get total count
    count_query = select(sql_func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar()

    # Apply pagination
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size).order_by(User.created_at.desc())

    result = await db.execute(query)
    users = result.scalars().all()

    total_pages = math.ceil(total / page_size)

    return UserListResponse(
        users=[UserAdminResponse.from_orm(u) for u in users],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages
    )


@router.get("/admin/users/{user_id}", response_model=UserAdminResponse)
async def get_user(
    user_id: str,
    admin: User = Depends(verify_admin),
    db: AsyncSession = Depends(get_db)
):
    """Get single user by ID"""
    import uuid

    try:
        user_uuid = uuid.UUID(user_id)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid user ID format"
        )

    result = await db.execute(select(User).where(User.id == user_uuid))
    user = result.scalar_one_or_none()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    return UserAdminResponse.from_orm(user)


@router.post("/admin/users", response_model=UserAdminResponse, status_code=status.HTTP_201_CREATED)
async def create_user(
    user_data: UserCreate,
    admin: User = Depends(verify_admin),
    db: AsyncSession = Depends(get_db)
):
    """Create a new user (admin only)"""

    # Check if user already exists
    existing_user = await db.execute(select(User).where(User.email == user_data.email))
    if existing_user.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this email already exists"
        )

    existing_username = await db.execute(select(User).where(User.username == user_data.username))
    if existing_username.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this username already exists"
        )

    # Verify password strength
    is_strong, message = verify_password_strength(user_data.password)
    if not is_strong:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=message
        )

    # Validate role
    try:
        role = UserRole(user_data.role)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid role: {user_data.role}. Valid roles: {[r.value for r in UserRole]}"
        )

    # Create new user
    new_user = User(
        email=user_data.email,
        username=user_data.username,
        password_hash=get_password_hash(user_data.password),
        full_name=user_data.full_name,
        phone_personal=user_data.phone_personal,
        phone_work=user_data.phone_work,
        position=user_data.position,
        accessible_departments=user_data.accessible_departments or [],
        role=role,
        is_active=user_data.is_active
    )

    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)

    log_store.add("success", "user", f"User created: {new_user.username} ({new_user.email}) by {admin.username}", source="admin", user=admin.username)

    return UserAdminResponse.from_orm(new_user)


@router.put("/admin/users/{user_id}", response_model=UserAdminResponse)
async def update_user(
    user_id: str,
    user_data: UserUpdate,
    admin: User = Depends(verify_admin),
    db: AsyncSession = Depends(get_db)
):
    """Update user information (admin only)"""
    import uuid

    try:
        user_uuid = uuid.UUID(user_id)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid user ID format"
        )

    result = await db.execute(select(User).where(User.id == user_uuid))
    user = result.scalar_one_or_none()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    # Update fields if provided
    update_data = user_data.model_dump(exclude_unset=True)

    # Check email uniqueness
    if "email" in update_data and update_data["email"] != user.email:
        existing = await db.execute(select(User).where(User.email == update_data["email"]))
        if existing.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User with this email already exists"
            )

    # Check username uniqueness
    if "username" in update_data and update_data["username"] != user.username:
        existing = await db.execute(select(User).where(User.username == update_data["username"]))
        if existing.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User with this username already exists"
            )

    # Hash password if changing
    if "password" in update_data:
        is_strong, message = verify_password_strength(update_data["password"])
        if not is_strong:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=message
            )
        update_data["password_hash"] = get_password_hash(update_data.pop("password"))
        # Revoke all refresh tokens for security
        await db.execute(
            RefreshToken.__table__.update()
            .where(RefreshToken.user_id == user.id)
            .values(is_revoked=True)
        )

    # Validate role if changing
    if "role" in update_data:
        try:
            UserRole(update_data["role"])
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid role: {update_data['role']}. Valid roles: {[r.value for r in UserRole]}"
            )

    # Apply updates
    for field, value in update_data.items():
        setattr(user, field, value)

    await db.commit()
    await db.refresh(user)

    log_store.add("info", "user", f"User updated: {user.username} by {admin.username}", source="admin", user=admin.username)

    return UserAdminResponse.from_orm(user)


@router.delete("/admin/users/{user_id}", response_model=MessageResponse)
async def delete_user(
    user_id: str,
    admin: User = Depends(verify_admin),
    db: AsyncSession = Depends(get_db)
):
    """Delete user (admin only)"""
    import uuid

    try:
        user_uuid = uuid.UUID(user_id)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid user ID format"
        )

    result = await db.execute(select(User).where(User.id == user_uuid))
    user = result.scalar_one_or_none()

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )

    # Prevent self-deletion
    if user.id == admin.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete your own account"
        )

    # Revoke all user tokens
    await db.execute(
        RefreshToken.__table__.update()
        .where(RefreshToken.user_id == user.id)
        .values(is_revoked=True)
    )

    # Delete user (cascade will handle related records)
    await db.delete(user)
    await db.commit()

    log_store.add("warning", "user", f"User deleted: {user.username} by {admin.username}", source="admin", user=admin.username)

    return MessageResponse(message=f"User '{user.username}' has been deleted")


# ==================== ROLE MANAGEMENT (Admin CRUD) ====================

@router.get("/admin/roles/list", response_model=RoleListResponse)
async def list_roles(
    admin: User = Depends(verify_admin),
    db: AsyncSession = Depends(get_db)
):
    """Get all roles (from DB + system defaults)"""
    result = await db.execute(select(Role).order_by(Role.name))
    db_roles = result.scalars().all()

    return RoleListResponse(
        roles=[RoleResponse.from_orm(r) for r in db_roles],
        total=len(db_roles)
    )


@router.get("/admin/roles/list/{role_id}", response_model=RoleResponse)
async def get_role(
    role_id: str,
    admin: User = Depends(verify_admin),
    db: AsyncSession = Depends(get_db)
):
    """Get single role by ID"""
    import uuid
    try:
        role_uuid = uuid.UUID(role_id)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid role ID")

    result = await db.execute(select(Role).where(Role.id == role_uuid))
    role = result.scalar_one_or_none()
    if not role:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Role not found")

    return RoleResponse.from_orm(role)


@router.post("/admin/roles", response_model=RoleResponse, status_code=status.HTTP_201_CREATED)
async def create_role(
    role_data: RoleCreate,
    admin: User = Depends(verify_admin),
    db: AsyncSession = Depends(get_db)
):
    """Create a new role"""
    # Check uniqueness
    existing = await db.execute(select(Role).where(Role.name == role_data.name))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Role '{role_data.name}' already exists")

    new_role = Role(
        name=role_data.name,
        display_name=role_data.display_name,
        description=role_data.description,
        dashboard_url=role_data.dashboard_url,
        icon=role_data.icon,
        color=role_data.color,
        permissions=role_data.permissions or [],
        is_active=role_data.is_active,
    )

    db.add(new_role)
    await db.commit()
    await db.refresh(new_role)

    log_store.add("success", "role", f"Role created: {new_role.display_name} by {admin.username}", source="admin", user=admin.username)

    return RoleResponse.from_orm(new_role)


@router.put("/admin/roles/{role_id}", response_model=RoleResponse)
async def update_role(
    role_id: str,
    role_data: RoleUpdate,
    admin: User = Depends(verify_admin),
    db: AsyncSession = Depends(get_db)
):
    """Update role information"""
    import uuid
    try:
        role_uuid = uuid.UUID(role_id)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid role ID")

    result = await db.execute(select(Role).where(Role.id == role_uuid))
    role = result.scalar_one_or_none()
    if not role:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Role not found")

    if role.is_system:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="System roles cannot be modified")

    update_data = role_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(role, field, value)

    await db.commit()
    await db.refresh(role)

    log_store.add("info", "role", f"Role updated: {role.display_name} by {admin.username}", source="admin", user=admin.username)

    return RoleResponse.from_orm(role)


@router.delete("/admin/roles/{role_id}", response_model=MessageResponse)
async def delete_role(
    role_id: str,
    admin: User = Depends(verify_admin),
    db: AsyncSession = Depends(get_db)
):
    """Delete a role"""
    import uuid
    try:
        role_uuid = uuid.UUID(role_id)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid role ID")

    result = await db.execute(select(Role).where(Role.id == role_uuid))
    role = result.scalar_one_or_none()
    if not role:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Role not found")

    if role.is_system:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="System roles cannot be deleted")

    # Check if any users have this role
    users_result = await db.execute(select(User).where(User.role == role.name))
    users_with_role = users_result.scalars().all()
    if users_with_role:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot delete role: {len(users_with_role)} user(s) have this role. Reassign users first."
        )

    await db.delete(role)
    await db.commit()

    log_store.add("warning", "role", f"Role deleted: {role.display_name} by {admin.username}", source="admin", user=admin.username)

    return MessageResponse(message=f"Role '{role.display_name}' has been deleted")


# ==================== LOGS ====================

@router.get("/admin/logs")
async def get_logs(
    admin: User = Depends(verify_admin),
    level: Optional[str] = None,
    category: Optional[str] = None,
    search: Optional[str] = None,
    limit: int = 100,
    offset: int = 0,
):
    """Get paginated logs with filters"""
    logs, total = log_store.get_logs(level=level, category=category, search=search, limit=limit, offset=offset)
    return {"logs": logs, "total": total, "limit": limit, "offset": offset}


@router.get("/admin/logs/stats")
async def get_log_stats(admin: User = Depends(verify_admin)):
    """Get log statistics"""
    return log_store.get_stats()


@router.delete("/admin/logs")
async def clear_logs(admin: User = Depends(verify_admin)):
    """Clear all logs"""
    log_store.clear()
    return MessageResponse(message="Logs cleared")


# ==================== DATABASE MONITORING ====================

@router.get("/admin/database/overview")
async def get_database_overview(admin: User = Depends(verify_admin), db: AsyncSession = Depends(get_db)):
    """Get database overview: tables, sizes, row counts"""
    # Table sizes and row counts
    result = await db.execute(text("""
        SELECT 
            schemaname,
            relname as table_name,
            n_live_tup as row_count,
            pg_size_pretty(pg_total_relation_size(relid)) as total_size,
            pg_size_pretty(pg_relation_size(relid)) as data_size,
            pg_size_pretty(pg_total_relation_size(relid) - pg_relation_size(relid)) as index_size,
            seq_scan as sequential_scans,
            idx_scan as index_scans,
            n_tup_ins as inserts,
            n_tup_upd as updates,
            n_tup_del as deletes,
            last_vacuum,
            last_autovacuum,
            last_analyze,
            last_autoanalyze
        FROM pg_stat_user_tables
        ORDER BY pg_total_relation_size(relid) DESC
    """))
    
    tables = []
    for row in result.fetchall():
        tables.append({
            "schema": row[0],
            "name": row[1],
            "row_count": row[2] or 0,
            "total_size": row[3],
            "data_size": row[4],
            "index_size": row[5],
            "sequential_scans": row[6] or 0,
            "index_scans": row[7] or 0,
            "inserts": row[8] or 0,
            "updates": row[9] or 0,
            "deletes": row[10] or 0,
            "last_vacuum": row[11].isoformat() if row[11] else None,
            "last_autovacuum": row[12].isoformat() if row[12] else None,
            "last_analyze": row[13].isoformat() if row[13] else None,
            "last_autoanalyze": row[14].isoformat() if row[14] else None,
        })
    
    # Database size
    db_size_result = await db.execute(text("SELECT pg_size_pretty(pg_database_size(current_database()))"))
    db_size = db_size_result.scalar()
    
    # Table count
    table_count_result = await db.execute(text("SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public'"))
    table_count = table_count_result.scalar()
    
    # Index count
    index_count_result = await db.execute(text("SELECT COUNT(*) FROM pg_indexes WHERE schemaname = 'public'"))
    index_count = index_count_result.scalar()
    
    # Cache hit ratio
    cache_result = await db.execute(text("""
        SELECT 
            sum(heap_blks_hit) / nullif(sum(heap_blks_hit) + sum(heap_blks_read), 0) as hit_ratio
        FROM pg_statio_user_tables
    """))
    cache_hit = cache_result.scalar()
    
    return {
        "tables": tables,
        "database_size": db_size,
        "table_count": table_count,
        "index_count": index_count,
        "cache_hit_ratio": round(float(cache_hit or 0) * 100, 2),
    }


@router.get("/admin/database/health")
async def get_database_health(admin: User = Depends(verify_admin), db: AsyncSession = Depends(get_db)):
    """Get database health metrics"""
    # Connection count
    conn_result = await db.execute(text("""
        SELECT count(*) as total, 
               sum(case when state = 'active' then 1 else 0 end) as active,
               sum(case when state = 'idle' then 1 else 0 end) as idle,
               sum(case when state = 'idle in transaction' then 1 else 0 end) as idle_in_txn
        FROM pg_stat_activity
    """))
    conn_row = conn_result.fetchone()
    
    # Long running queries
    long_queries = await db.execute(text("""
        SELECT count(*) FROM pg_stat_activity 
        WHERE state = 'active' AND now() - query_start > interval '30 seconds'
    """))
    
    # Deadlocks
    deadlocks = await db.execute(text("""
        SELECT sum(deadlocks) FROM pg_stat_database WHERE datname = current_database()
    """))
    
    # Locks
    locks = await db.execute(text("SELECT count(*) FROM pg_locks WHERE NOT granted"))
    
    # Bloat estimate
    bloat = await db.execute(text("""
        SELECT count(*) FROM pg_stat_user_tables 
        WHERE n_dead_tup > n_live_tup * 0.1 AND n_live_tup > 100
    """))
    
    return {
        "status": "healthy",
        "connections": {
            "total": conn_row[0] or 0,
            "active": conn_row[1] or 0,
            "idle": conn_row[2] or 0,
            "idle_in_transaction": conn_row[3] or 0,
        },
        "long_running_queries": long_queries.scalar() or 0,
        "deadlocks": deadlocks.scalar() or 0,
        "pending_locks": locks.scalar() or 0,
        "bloated_tables": bloat.scalar() or 0,
    }


@router.get("/admin/database/query-stats")
async def get_query_stats(admin: User = Depends(verify_admin), db: AsyncSession = Depends(get_db)):
    """Get query performance statistics"""
    result = await db.execute(text("""
        SELECT 
            calls,
            mean_exec_time as avg_time_ms,
            total_exec_time / 1000 as total_time_sec,
            rows,
            query
        FROM pg_stat_statements
        WHERE dbid = (SELECT oid FROM pg_database WHERE datname = current_database())
        ORDER BY total_exec_time DESC
        LIMIT 20
    """))
    
    queries = []
    for row in result.fetchall():
        queries.append({
            "calls": row[0],
            "avg_time_ms": round(row[1] or 0, 2),
            "total_time_sec": round(row[2] or 0, 2),
            "rows": row[3] or 0,
            "query": row[4][:200],
        })
    
    return {"queries": queries}


@router.get("/admin/database/indexes")
async def get_indexes(admin: User = Depends(verify_admin), db: AsyncSession = Depends(get_db)):
    """Get index information"""
    result = await db.execute(text("""
        SELECT 
            s.schemaname,
            s.relname as tablename,
            s.indexrelname as indexname,
            s.idx_scan as scans,
            s.idx_tup_read as tuples_read,
            s.idx_tup_fetch as tuples_fetched,
            pg_size_pretty(pg_relation_size(s.indexrelid)) as index_size
        FROM pg_stat_user_indexes s
        WHERE s.schemaname = 'public'
        ORDER BY pg_relation_size(s.indexrelid) DESC
    """))
    
    indexes = []
    for row in result.fetchall():
        indexes.append({
            "schema": row[0],
            "table": row[1],
            "name": row[2],
            "scans": row[3] or 0,
            "tuples_read": row[4] or 0,
            "tuples_fetched": row[5] or 0,
            "size": row[6],
        })
    
    return {"indexes": indexes}


# ==================== NOTIFICATIONS ====================

@router.get("/admin/notifications", response_model=NotificationListResponse)
async def list_notifications(
    admin: User = Depends(verify_admin),
    page: int = 1,
    page_size: int = 50,
    type_filter: Optional[str] = None,
    category_filter: Optional[str] = None,
    search: Optional[str] = None,
    db: AsyncSession = Depends(get_db)
):
    """Get paginated notifications with filters"""
    query = select(Notification)

    if type_filter:
        query = query.where(Notification.type == type_filter)
    if category_filter:
        query = query.where(Notification.category == category_filter)
    if search:
        pattern = f"%{search}%"
        query = query.where((Notification.title.ilike(pattern)) | (Notification.message.ilike(pattern)))

    # Get total
    count_result = await db.execute(select(sql_func.count()).select_from(query.subquery()))
    total = count_result.scalar() or 0

    # Get unread count
    unread_result = await db.execute(select(sql_func.count(Notification.id)).where(Notification.is_read == False))
    unread_count = unread_result.scalar() or 0

    # Paginate
    offset = (page - 1) * page_size
    query = query.order_by(Notification.created_at.desc()).offset(offset).limit(page_size)
    result = await db.execute(query)
    notifications = result.scalars().all()

    return NotificationListResponse(
        notifications=[NotificationResponse.from_orm(n) for n in notifications],
        total=total,
        unread_count=unread_count,
    )


@router.post("/admin/notifications", response_model=NotificationResponse, status_code=status.HTTP_201_CREATED)
async def create_notification(
    notif_data: NotificationCreate,
    admin: User = Depends(verify_admin),
    db: AsyncSession = Depends(get_db)
):
    """Create a new notification"""
    # Verify user exists
    user_result = await db.execute(select(User).where(User.id == notif_data.user_id))
    user = user_result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")

    new_notif = Notification(
        user_id=notif_data.user_id,
        title=notif_data.title,
        message=notif_data.message,
        type=notif_data.type,
        category=notif_data.category,
        expires_at=notif_data.expires_at,
    )

    db.add(new_notif)
    await db.commit()
    await db.refresh(new_notif)

    log_store.add("info", "notification", f"Notification created for {user.username}: {notif_data.title}", source="admin", user=admin.username)

    return NotificationResponse.from_orm(new_notif)


@router.put("/admin/notifications/{notif_id}/read", response_model=NotificationResponse)
async def mark_notification_read(
    notif_id: str,
    admin: User = Depends(verify_admin),
    db: AsyncSession = Depends(get_db)
):
    """Mark notification as read"""
    import uuid
    try:
        notif_uuid = uuid.UUID(notif_id)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid notification ID")

    result = await db.execute(select(Notification).where(Notification.id == notif_uuid))
    notif = result.scalar_one_or_none()
    if not notif:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Notification not found")

    notif.is_read = True
    notif.read_at = datetime.now(timezone.utc)
    await db.commit()
    await db.refresh(notif)

    return NotificationResponse.from_orm(notif)


@router.post("/admin/notifications/mark-all-read", response_model=MessageResponse)
async def mark_all_notifications_read(
    admin: User = Depends(verify_admin),
    db: AsyncSession = Depends(get_db)
):
    """Mark all notifications as read"""
    await db.execute(
        Notification.__table__.update()
        .where(Notification.is_read == False)
        .values(is_read=True, read_at=datetime.now(timezone.utc))
    )
    await db.commit()
    return MessageResponse(message="All notifications marked as read")


@router.delete("/admin/notifications/{notif_id}", response_model=MessageResponse)
async def delete_notification(
    notif_id: str,
    admin: User = Depends(verify_admin),
    db: AsyncSession = Depends(get_db)
):
    """Delete a notification"""
    import uuid
    try:
        notif_uuid = uuid.UUID(notif_id)
    except ValueError:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid notification ID")

    result = await db.execute(select(Notification).where(Notification.id == notif_uuid))
    notif = result.scalar_one_or_none()
    if not notif:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Notification not found")

    await db.delete(notif)
    await db.commit()

    return MessageResponse(message="Notification deleted")


@router.delete("/admin/notifications", response_model=MessageResponse)
async def clear_notifications(
    admin: User = Depends(verify_admin),
    read_only: bool = True,
    db: AsyncSession = Depends(get_db)
):
    """Clear notifications (read only by default)"""
    if read_only:
        await db.execute(Notification.__table__.delete().where(Notification.is_read == True))
    else:
        await db.execute(Notification.__table__.delete())
    await db.commit()
    return MessageResponse(message=f"Notifications cleared")


# ==================== NETWORK MONITORING ====================

import socket
import time
import psutil
import platform
from datetime import datetime, timezone

SERVICE_ENDPOINTS = {
    "api-gateway": {"host": "api-gateway", "port": 3000, "path": "/health"},
    "auth-service": {"host": "auth-service", "port": 8000, "path": "/health"},
    "postgres": {"host": "postgres", "port": 5432},
    "redis": {"host": "redis", "port": 6379},
}

def check_port(host: str, port: int, timeout: float = 2.0) -> dict:
    """Check if a port is open and measure latency"""
    start = time.monotonic()
    try:
        sock = socket.create_connection((host, port), timeout=timeout)
        latency = (time.monotonic() - start) * 1000
        sock.close()
        return {"status": "online", "latency_ms": round(latency, 2), "host": host, "port": port}
    except Exception as e:
        latency = (time.monotonic() - start) * 1000
        return {"status": "offline", "latency_ms": round(latency, 2), "host": host, "port": port, "error": str(e)}

@router.get("/admin/network/status")
async def get_network_status(admin: User = Depends(verify_admin), db: AsyncSession = Depends(get_db)):
    """Get status of all services in the network"""
    services = {}
    for name, cfg in SERVICE_ENDPOINTS.items():
        services[name] = check_port(cfg["host"], cfg["port"])
    
    # Get active connections count from DB
    try:
        conn_result = await db.execute(text("SELECT count(*) FROM pg_stat_activity WHERE datname = current_database()"))
        db_connections = conn_result.scalar() or 0
        services["postgres"]["connections"] = db_connections
    except:
        pass
    
    return {"services": services, "timestamp": datetime.now(timezone.utc).isoformat()}


@router.get("/admin/network/topology")
async def get_network_topology(admin: User = Depends(verify_admin)):
    """Get network topology for visualization"""
    return {
        "nodes": [
            {"id": "client", "label": "Browser", "type": "client", "icon": "monitor"},
            {"id": "nginx", "label": "Nginx", "type": "proxy", "icon": "globe"},
            {"id": "gateway", "label": "API Gateway", "type": "gateway", "icon": "server"},
            {"id": "auth", "label": "Auth Service", "type": "service", "icon": "shield"},
            {"id": "users", "label": "Users Service", "type": "service", "icon": "users", "status": "planned"},
            {"id": "data", "label": "Data Service", "type": "service", "icon": "database", "status": "planned"},
            {"id": "postgres", "label": "PostgreSQL", "type": "database", "icon": "database"},
            {"id": "redis", "label": "Redis", "type": "cache", "icon": "zap"},
        ],
        "edges": [
            {"from": "client", "to": "nginx", "label": "HTTP/80", "status": "active"},
            {"from": "nginx", "to": "gateway", "label": "Proxy/3000", "status": "active"},
            {"from": "nginx", "to": "auth", "label": "Frontend/5173", "status": "active"},
            {"from": "gateway", "to": "auth", "label": "Proxy/8000", "status": "active"},
            {"from": "gateway", "to": "users", "label": "Proxy/8001", "status": "planned"},
            {"from": "gateway", "to": "data", "label": "Proxy/8002", "status": "planned"},
            {"from": "auth", "to": "postgres", "label": "TCP/5432", "status": "active"},
            {"from": "auth", "to": "redis", "label": "TCP/6379", "status": "active"},
            {"from": "gateway", "to": "redis", "label": "Rate Limit", "status": "active"},
        ],
    }


@router.get("/admin/network/gateway-stats")
async def get_gateway_stats(admin: User = Depends(verify_admin)):
    """Get gateway request statistics"""
    return {
        "requests_per_minute": 0,
        "avg_latency_ms": 0,
        "error_rate": 0,
        "active_connections": 0,
        "uptime": "unknown",
    }


# ==================== SYSTEM STATUS ====================

def get_cpu_info():
    cpu_freq = psutil.cpu_freq()
    return {
        "usage_percent": psutil.cpu_percent(interval=0.1),
        "cores_physical": psutil.cpu_count(logical=False) or 0,
        "cores_logical": psutil.cpu_count(logical=True) or 0,
        "freq_current": round(cpu_freq.current, 1) if cpu_freq else 0,
        "freq_max": round(cpu_freq.max, 1) if cpu_freq and cpu_freq.max else 0,
        "per_cpu_percent": psutil.cpu_percent(interval=0.1, percpu=True)[:8],  # Limit to 8
    }

def get_memory_info():
    mem = psutil.virtual_memory()
    swap = psutil.swap_memory()
    return {
        "total_gb": round(mem.total / (1024**3), 2),
        "used_gb": round(mem.used / (1024**3), 2),
        "available_gb": round(mem.available / (1024**3), 2),
        "percent": mem.percent,
        "swap_total_gb": round(swap.total / (1024**3), 2),
        "swap_used_gb": round(swap.used / (1024**3), 2),
        "swap_percent": swap.percent,
    }

def get_disk_info():
    disks = []
    for part in psutil.disk_partitions(all=False):
        try:
            usage = psutil.disk_usage(part.mountpoint)
            disks.append({
                "device": part.device,
                "mountpoint": part.mountpoint,
                "fstype": part.fstype,
                "total_gb": round(usage.total / (1024**3), 2),
                "used_gb": round(usage.used / (1024**3), 2),
                "free_gb": round(usage.free / (1024**3), 2),
                "percent": usage.percent,
            })
        except PermissionError:
            pass
    return disks

def get_network_io():
    net = psutil.net_io_counters()
    return {
        "bytes_sent_mb": round(net.bytes_sent / (1024**2), 2),
        "bytes_recv_mb": round(net.bytes_recv / (1024**2), 2),
        "packets_sent": net.packets_sent,
        "packets_recv": net.packets_recv,
        "errin": net.errin,
        "errout": net.errout,
    }

def get_process_info():
    boot_time = psutil.boot_time()
    uptime_seconds = time.time() - boot_time
    uptime_hours = uptime_seconds / 3600
    uptime_days = uptime_hours / 24
    
    processes = []
    for proc in psutil.process_iter(['pid', 'name', 'cpu_percent', 'memory_percent', 'status']):
        try:
            info = proc.info
            if info['cpu_percent'] is not None and info['cpu_percent'] > 0.5:
                processes.append({
                    "pid": info['pid'],
                    "name": info['name'] or "unknown",
                    "cpu_percent": round(info['cpu_percent'] or 0, 1),
                    "memory_percent": round(info['memory_percent'] or 0, 1),
                    "status": info['status'] or "unknown",
                })
        except (psutil.NoSuchProcess, psutil.AccessDenied):
            pass
    
    processes.sort(key=lambda x: x['cpu_percent'], reverse=True)
    
    return {
        "total": psutil.cpu_count(logical=True) or 0,
        "running": sum(1 for p in psutil.process_iter(['status']) if p.info['status'] == psutil.STATUS_RUNNING) if hasattr(psutil, 'STATUS_RUNNING') else 0,
        "total_processes": len(list(psutil.process_iter())),
        "top_processes": processes[:10],
        "uptime_seconds": round(uptime_seconds),
        "uptime_hours": round(uptime_hours, 1),
        "uptime_days": round(uptime_days, 1),
        "boot_time": datetime.fromtimestamp(boot_time).isoformat(),
    }

@router.get("/admin/system-status")
async def get_system_status(admin: User = Depends(verify_admin)):
    """Get real-time system status"""
    return {
        "hostname": platform.node(),
        "platform": f"{platform.system()} {platform.release()}",
        "python_version": platform.python_version(),
        "cpu": get_cpu_info(),
        "memory": get_memory_info(),
        "disks": get_disk_info(),
        "network": get_network_io(),
        "processes": get_process_info(),
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


# ==================== SYSADMIN ENDPOINTS ====================

async def verify_sysadmin(admin: User = Depends(verify_admin)):
    """Verify admin or sysadmin role"""
    allowed_roles = ["Developer", "Системное администрирование"]
    if admin.role not in allowed_roles:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Sysadmin access required")
    return admin


@router.get("/admin/servers")
async def get_servers(admin: User = Depends(verify_sysadmin), db: AsyncSession = Depends(get_db)):
    result = await db.execute(sql_text("SELECT id, name, hostname, ip_address, os, role, status, cpu_percent, memory_percent, disk_percent, uptime_hours, last_check, created_at FROM servers ORDER BY name"))
    rows = result.fetchall()
    return [dict(r._mapping) for r in rows]


@router.get("/admin/workstations")
async def get_workstations(admin: User = Depends(verify_sysadmin), db: AsyncSession = Depends(get_db)):
    result = await db.execute(sql_text("SELECT id, name, hostname, ip_address, mac_address, department, user_name, os, cpu_model, ram_gb, disk_gb, status, is_online, last_seen, created_at FROM workstations ORDER BY name"))
    rows = result.fetchall()
    return [dict(r._mapping) for r in rows]


@router.get("/admin/network-devices")
async def get_network_devices(admin: User = Depends(verify_sysadmin), db: AsyncSession = Depends(get_db)):
    result = await db.execute(sql_text("SELECT id, name, ip_address, mac_address, device_type, vendor, model, status, uptime_hours, ports_total, ports_active, last_check, created_at FROM network_devices ORDER BY name"))
    rows = result.fetchall()
    return [dict(r._mapping) for r in rows]


@router.get("/admin/ip-phones")
async def get_ip_phones(admin: User = Depends(verify_sysadmin), db: AsyncSession = Depends(get_db)):
    result = await db.execute(sql_text("SELECT id, extension, name, user_name, department, ip_address, mac_address, vendor, model, status, registered, last_seen, created_at FROM ip_phones ORDER BY extension"))
    return [dict(r._mapping) for r in result.fetchall()]


# ==================== SECURITY MODULE ====================

@router.get("/admin/security/guards")
async def get_security_guards(admin: User = Depends(verify_sysadmin), db: AsyncSession = Depends(get_db)):
    result = await db.execute(sql_text("SELECT id, full_name, badge_number, phone, post, shift, status, assigned_object, hire_date, is_active, created_at FROM security_guards ORDER BY full_name"))
    return [dict(r._mapping) for r in result.fetchall()]


@router.get("/admin/security/objects")
async def get_security_objects(admin: User = Depends(verify_sysadmin), db: AsyncSession = Depends(get_db)):
    result = await db.execute(sql_text("SELECT id, name, code, type, location, floor, status, camera_count, access_control, alarm_enabled, description, created_at FROM security_objects ORDER BY name"))
    return [dict(r._mapping) for r in result.fetchall()]


@router.get("/admin/security/incidents")
async def get_security_incidents(admin: User = Depends(verify_sysadmin), db: AsyncSession = Depends(get_db)):
    result = await db.execute(sql_text("SELECT id, incident_number, title, description, type, severity, location, reported_by, reported_by_role, assigned_to, status, response_time_min, resolution, reported_at, resolved_at, created_at FROM security_incidents ORDER BY reported_at DESC"))
    return [dict(r._mapping) for r in result.fetchall()]


@router.get("/admin/security/patrols")
async def get_security_patrols(admin: User = Depends(verify_sysadmin), db: AsyncSession = Depends(get_db)):
    result = await db.execute(sql_text("SELECT sp.id, sp.route, sp.checkpoint, sp.status, sp.notes, sp.started_at, sp.completed_at, sp.created_at, sg.full_name as guard_name FROM security_patrols sp LEFT JOIN security_guards sg ON sp.guard_id = sg.id ORDER BY sp.started_at DESC"))
    return [dict(r._mapping) for r in result.fetchall()]


# ==================== MARKETING MODULE ====================

@router.get("/admin/marketing/dashboard")
async def get_marketing_dashboard(admin: User = Depends(verify_sysadmin), db: AsyncSession = Depends(get_db)):
    """Get marketing dashboard data"""
    campaigns = await db.execute(sql_text("SELECT id,name,type,channel,status,budget,spent,impressions,clicks,conversions,leads,revenue,start_date,end_date,manager FROM marketing_campaigns ORDER BY created_at DESC"))
    leads = await db.execute(sql_text("SELECT id,name,email,company,source,campaign,stage,value,assigned_to,created_at FROM marketing_leads ORDER BY created_at DESC"))
    tasks = await db.execute(sql_text("SELECT id,title,type,status,priority,assignee,due_date FROM marketing_tasks ORDER BY CASE status WHEN 'todo' THEN 1 WHEN 'in_progress' THEN 2 WHEN 'done' THEN 3 END"))
    content = await db.execute(sql_text("SELECT id,title,type,channel,status,author,publish_date,views,likes,shares,comments FROM marketing_content ORDER BY created_at DESC"))
    channels = await db.execute(sql_text("SELECT id,name,type,status,budget_monthly,spent_monthly,leads,cpa,roi FROM marketing_channels ORDER BY spent_monthly DESC"))
    team = await db.execute(sql_text("SELECT id,full_name,role,specialization,status,tasks_completed FROM marketing_team"))

    # Stats - handle empty results
    total_budget_r = await db.execute(sql_text("SELECT COALESCE(SUM(budget),0)::float FROM marketing_campaigns"))
    total_budget = total_budget_r.scalar() or 0
    total_spent_r = await db.execute(sql_text("SELECT COALESCE(SUM(spent),0)::float FROM marketing_campaigns"))
    total_spent = total_spent_r.scalar() or 0
    total_revenue_r = await db.execute(sql_text("SELECT COALESCE(SUM(revenue),0)::float FROM marketing_campaigns"))
    total_revenue = total_revenue_r.scalar() or 0
    total_leads_r = await db.execute(sql_text("SELECT COUNT(*)::int FROM marketing_leads"))
    total_leads = total_leads_r.scalar() or 0
    won_leads_r = await db.execute(sql_text("SELECT COUNT(*)::int FROM marketing_leads WHERE stage='won'"))
    won_leads = won_leads_r.scalar() or 0

    return {
        "campaigns": [dict(r._mapping) for r in campaigns.fetchall()],
        "leads": [dict(r._mapping) for r in leads.fetchall()],
        "tasks": [dict(r._mapping) for r in tasks.fetchall()],
        "content": [dict(r._mapping) for r in content.fetchall()],
        "channels": [dict(r._mapping) for r in channels.fetchall()],
        "team": [dict(r._mapping) for r in team.fetchall()],
        "stats": {
            "total_budget": total_budget,
            "total_spent": total_spent,
            "total_revenue": total_revenue,
            "total_leads": total_leads,
            "won_leads": won_leads,
            "roi": round((total_revenue - total_spent) / max(total_spent, 1) * 100, 1),
        }
    }

@router.get("/admin/service/staff")
async def get_service_staff(admin: User = Depends(verify_sysadmin), db: AsyncSession = Depends(get_db)):
    result = await db.execute(sql_text("SELECT id, full_name, phone, email, position, specialization, zone, status, rating, tasks_completed, tasks_total, hire_date, is_active, created_at FROM service_staff ORDER BY full_name"))
    return [dict(r._mapping) for r in result.fetchall()]


@router.get("/admin/service/tasks")
async def get_service_tasks(admin: User = Depends(verify_sysadmin), db: AsyncSession = Depends(get_db)):
    result = await db.execute(sql_text("SELECT id, task_number, title, description, type, priority, status, requested_by, requested_by_dept, assigned_to, location, floor, created_at, started_at, completed_at, resolution, rating FROM service_tasks ORDER BY created_at DESC"))
    return [dict(r._mapping) for r in result.fetchall()]


@router.get("/admin/service/stats")
async def get_service_stats(admin: User = Depends(verify_sysadmin), db: AsyncSession = Depends(get_db)):
    total = await db.execute(sql_text("SELECT COUNT(*) FROM service_tasks"))
    open_t = await db.execute(sql_text("SELECT COUNT(*) FROM service_tasks WHERE status != 'completed'"))
    completed = await db.execute(sql_text("SELECT COUNT(*) FROM service_tasks WHERE status = 'completed'"))
    on_duty = await db.execute(sql_text("SELECT COUNT(*) FROM service_staff WHERE status = 'available'"))
    busy = await db.execute(sql_text("SELECT COUNT(*) FROM service_staff WHERE status = 'busy'"))
    return {
        "total_tasks": total.scalar(),
        "open_tasks": open_t.scalar(),
        "completed_tasks": completed.scalar(),
        "staff_available": on_duty.scalar(),
        "staff_busy": busy.scalar(),
    }


# ==================== PRESIDENT MODULE ====================

@router.get("/admin/president/dashboard")
async def get_president_dashboard(admin: User = Depends(verify_sysadmin), db: AsyncSession = Depends(get_db)):
    goals = await db.execute(sql_text("SELECT id,title,description,category,status,priority,progress,start_date,target_date,responsible,budget FROM president_goals ORDER BY CASE priority WHEN 'high' THEN 1 WHEN 'medium' THEN 2 WHEN 'low' THEN 3 END"))
    alerts = await db.execute(sql_text("SELECT id,title,description,type,severity,department,is_read,created_at FROM president_alerts ORDER BY CASE severity WHEN 'critical' THEN 1 WHEN 'warning' THEN 2 ELSE 3 END, created_at DESC"))
    kpis = await db.execute(sql_text("SELECT id,name,value,target,unit,trend,period FROM president_kpis ORDER BY id"))
    total_revenue = await db.execute(sql_text("SELECT COALESCE(SUM(revenue),0)::float FROM marketing_campaigns"))
    total_budget = await db.execute(sql_text("SELECT COALESCE(SUM(budget),0)::float FROM marketing_campaigns"))
    total_users = await db.execute(sql_text("SELECT COUNT(*)::int FROM users"))
    active_users = await db.execute(sql_text("SELECT COUNT(*)::int FROM users WHERE is_active = true"))
    return {
        "goals": [dict(r._mapping) for r in goals.fetchall()],
        "alerts": [dict(r._mapping) for r in alerts.fetchall()],
        "kpis": [dict(r._mapping) for r in kpis.fetchall()],
        "quick_stats": {
            "total_revenue": total_revenue.scalar() or 0,
            "total_budget": total_budget.scalar() or 0,
            "total_users": total_users.scalar() or 0,
            "active_users": active_users.scalar() or 0,
        }
    }


# ==================== ANALYTICS ====================

ALL_DEPARTMENTS = [
    "Отдел кадров", "Склад", "Транспорт", "ПТС", "Проектировщик",
    "Президент компании", "Секретарь", "Юридический отдел",
    "Отдел охраны труда", "Бухгалтерия", "Отдел руководителей физ.охраной",
    "Диспетчера", "ЕДС", "Отдел маркетинга", "Системное администрирование",
    "Сервисная служба", "Руководитель сервисной службы", "Технический директор",
]

@router.get("/admin/analytics", response_model=AnalyticsResponse)
async def get_analytics(
    admin: User = Depends(verify_admin),
    db: AsyncSession = Depends(get_db)
):
    """Get comprehensive analytics dashboard"""

    # Basic counts
    total_result = await db.execute(select(sql_func.count(User.id)))
    total_users = total_result.scalar() or 0

    active_result = await db.execute(select(sql_func.count(User.id)).where(User.is_active == True))
    active_users = active_result.scalar() or 0
    inactive_users = total_users - active_users

    # Role counts
    total_roles_result = await db.execute(select(sql_func.count(Role.id)))
    total_roles = total_roles_result.scalar() or 0

    system_roles_result = await db.execute(select(sql_func.count(Role.id)).where(Role.is_system == True))
    system_roles = system_roles_result.scalar() or 0
    custom_roles = total_roles - system_roles

    # Users by role
    users_by_role_result = await db.execute(
        text("SELECT r.name, r.display_name, r.color, COUNT(u.id) as user_count FROM roles r LEFT JOIN users u ON r.name = u.role GROUP BY r.name, r.display_name, r.color ORDER BY user_count DESC")
    )
    users_by_role = [
        {"name": row[0], "display_name": row[1], "color": row[2], "user_count": row[3]}
        for row in users_by_role_result.fetchall()
    ]

    # Users by department (using accessible_departments JSON)
    users_dept_result = await db.execute(select(User))
    all_users = users_dept_result.scalars().all()

    dept_map: dict[str, dict] = {}
    for dept in ALL_DEPARTMENTS:
        dept_map[dept] = {"department": dept, "user_count": 0, "active_users": 0, "roles": set()}

    for user in all_users:
        # Count by role as department proxy
        role_dept = user.role
        if role_dept in dept_map:
            dept_map[role_dept]["user_count"] += 1
            if user.is_active:
                dept_map[role_dept]["active_users"] += 1
            dept_map[role_dept]["roles"].add(user.role)

        # Also count accessible_departments
        if user.accessible_departments:
            for dept_name in user.accessible_departments:
                if dept_name in dept_map:
                    dept_map[dept_name]["user_count"] += 1
                    if user.is_active:
                        dept_map[dept_name]["active_users"] += 1
                    dept_map[dept_name]["roles"].add(user.role)

    users_by_department = [
        DepartmentStats(
            department=d["department"],
            user_count=d["user_count"],
            active_users=d["active_users"],
            roles=sorted(list(d["roles"]))
        )
        for d in dept_map.values()
    ]
    users_by_department.sort(key=lambda x: x.user_count, reverse=True)

    # Department coverage
    covered_depts = sum(1 for d in dept_map.values() if d["user_count"] > 0)
    department_coverage = round((covered_depts / len(ALL_DEPARTMENTS)) * 100, 1) if ALL_DEPARTMENTS else 0
    avg_users_per_dept = round(total_users / covered_depts, 1) if covered_depts > 0 else 0

    # Newest users
    newest_result = await db.execute(select(User).order_by(User.created_at.desc()).limit(5))
    newest_users = [UserAdminResponse.from_orm(u) for u in newest_result.scalars().all()]

    # Activity (simulated from created_at)
    activity_result = await db.execute(
        text("""
            SELECT DATE(created_at) as dt, COUNT(*) as cnt
            FROM users
            WHERE created_at > NOW() - INTERVAL '30 days'
            GROUP BY DATE(created_at)
            ORDER BY dt
        """)
    )
    user_activity = [
        UserActivityPoint(date=str(row[0]), count=row[1])
        for row in activity_result.fetchall()
    ]

    # KPIs
    kpis = [
        AnalyticsKPI(
            kpi_name="Покрытие отделов",
            value=department_coverage,
            target=100.0,
            unit="%",
            trend="up" if department_coverage > 70 else "stable",
            status="good" if department_coverage >= 80 else "warning" if department_coverage >= 50 else "critical"
        ),
        AnalyticsKPI(
            kpi_name="Активные пользователи",
            value=active_users,
            target=total_users * 0.8,
            unit="чел.",
            trend="up" if active_users > total_users * 0.7 else "stable",
            status="good" if active_users > total_users * 0.8 else "warning" if active_users > total_users * 0.5 else "critical"
        ),
        AnalyticsKPI(
            kpi_name="Кастомные роли",
            value=custom_roles,
            target=10.0,
            unit="шт.",
            trend="up",
            status="good" if custom_roles <= 10 else "warning"
        ),
        AnalyticsKPI(
            kpi_name="Среднее пользователей на отдел",
            value=avg_users_per_dept,
            target=5.0,
            unit="чел.",
            trend="stable",
            status="good" if 3 <= avg_users_per_dept <= 10 else "warning"
        ),
        AnalyticsKPI(
            kpi_name="Всего пользователей",
            value=total_users,
            target=50.0,
            unit="чел.",
            trend="up" if total_users > 10 else "stable",
            status="good" if total_users >= 20 else "warning" if total_users >= 5 else "critical"
        ),
        AnalyticsKPI(
            kpi_name="Отделы без сотрудников",
            value=len(ALL_DEPARTMENTS) - covered_depts,
            target=0.0,
            unit="шт.",
            trend="down" if (len(ALL_DEPARTMENTS) - covered_depts) < 5 else "stable",
            status="critical" if (len(ALL_DEPARTMENTS) - covered_depts) > 5 else "good"
        ),
    ]

    # Recent activity
    recent_activity = [
        {
            "action": "Регистрация",
            "user": u.username,
            "role": u.role,
            "timestamp": u.created_at.isoformat(),
            "details": f"Создан пользователь @{u.username}"
        }
        for u in all_users[-10:]
    ]
    recent_activity.sort(key=lambda x: x["timestamp"], reverse=True)

    return AnalyticsResponse(
        overview=AnalyticsOverview(
            total_users=total_users,
            active_users=active_users,
            inactive_users=inactive_users,
            total_roles=total_roles,
            system_roles=system_roles,
            custom_roles=custom_roles,
            users_by_role=users_by_role,
            users_by_department=users_by_department,
            user_activity_last_30_days=user_activity,
            newest_users=newest_users,
            department_coverage=department_coverage,
            avg_users_per_department=avg_users_per_dept,
        ),
        kpis=kpis,
        top_departments=users_by_department[:5],
        recent_activity=recent_activity[:10],
    )
