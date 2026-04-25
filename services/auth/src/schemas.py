from pydantic import BaseModel, EmailStr, Field, validator
from typing import Optional, List
from datetime import datetime
import uuid


# ==================== REQUEST SCHEMAS ====================

class RegisterRequest(BaseModel):
    email: EmailStr
    username: str = Field(..., min_length=3, max_length=100)
    password: str = Field(..., min_length=8, max_length=100)
    confirm_password: str

    @validator('username')
    def username_alphanumeric(cls, v):
        if not v.isalnum():
            raise ValueError('Username must be alphanumeric')
        return v

    @validator('confirm_password')
    def passwords_match(cls, v, values):
        if 'password' in values and v != values['password']:
            raise ValueError('Passwords do not match')
        return v


class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    remember_me: bool = False


class RefreshTokenRequest(BaseModel):
    refresh_token: str


class PasswordResetRequest(BaseModel):
    email: EmailStr


class PasswordResetConfirmRequest(BaseModel):
    token: str
    new_password: str = Field(..., min_length=8, max_length=100)
    confirm_password: str

    @validator('confirm_password')
    def passwords_match(cls, v, values):
        if 'new_password' in values and v != values['new_password']:
            raise ValueError('Passwords do not match')
        return v


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str = Field(..., min_length=8, max_length=100)
    confirm_password: str

    @validator('confirm_password')
    def passwords_match(cls, v, values):
        if 'new_password' in values and v != values['new_password']:
            raise ValueError('Passwords do not match')
        return v


class AssignRoleRequest(BaseModel):
    user_id: uuid.UUID
    role: str


class UserCreate(BaseModel):
    email: EmailStr
    username: str = Field(..., min_length=3, max_length=100)
    password: str = Field(..., min_length=8, max_length=100)
    full_name: Optional[str] = None
    phone_personal: Optional[str] = None
    phone_work: Optional[str] = None
    position: Optional[str] = None
    accessible_departments: Optional[List[str]] = []
    role: str = "Склад"
    is_active: bool = True

    @validator('username')
    def username_alphanumeric(cls, v):
        if not v.isalnum():
            raise ValueError('Username must be alphanumeric')
        return v


class UserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    username: Optional[str] = Field(None, min_length=3, max_length=100)
    password: Optional[str] = Field(None, min_length=8, max_length=100)
    full_name: Optional[str] = None
    phone_personal: Optional[str] = None
    phone_work: Optional[str] = None
    position: Optional[str] = None
    accessible_departments: Optional[List[str]] = None
    role: Optional[str] = None
    is_active: Optional[bool] = None

    @validator('username')
    def username_alphanumeric(cls, v):
        if v is not None and not v.isalnum():
            raise ValueError('Username must be alphanumeric')
        return v


# ==================== RESPONSE SCHEMAS ====================

class UserResponse(BaseModel):
    id: uuid.UUID
    email: str
    username: str
    full_name: Optional[str] = None
    phone_personal: Optional[str] = None
    phone_work: Optional[str] = None
    position: Optional[str] = None
    accessible_departments: Optional[List[str]] = []
    role: str
    is_active: bool
    is_verified: bool
    created_at: datetime

    class Config:
        from_attributes = True


class UserAdminResponse(BaseModel):
    id: uuid.UUID
    email: str
    username: str
    full_name: Optional[str] = None
    phone_personal: Optional[str] = None
    phone_work: Optional[str] = None
    position: Optional[str] = None
    accessible_departments: Optional[List[str]] = []
    role: str
    is_active: bool
    is_verified: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class UserListResponse(BaseModel):
    users: list[UserAdminResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


# ==================== ROLE SCHEMAS ====================

class RoleCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    display_name: str = Field(..., min_length=2, max_length=255)
    description: Optional[str] = None
    dashboard_url: Optional[str] = None
    icon: Optional[str] = "shield"
    color: Optional[str] = "#6B7280"
    permissions: Optional[List[str]] = []
    is_active: bool = True


class RoleUpdate(BaseModel):
    display_name: Optional[str] = None
    description: Optional[str] = None
    dashboard_url: Optional[str] = None
    icon: Optional[str] = None
    color: Optional[str] = None
    permissions: Optional[List[str]] = None
    is_active: Optional[bool] = None


class RoleResponse(BaseModel):
    id: uuid.UUID
    name: str
    display_name: str
    description: Optional[str] = None
    dashboard_url: Optional[str] = None
    icon: Optional[str] = None
    color: Optional[str] = None
    permissions: Optional[List[str]] = []
    is_system: bool
    is_active: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class RoleListResponse(BaseModel):
    roles: list[RoleResponse]
    total: int


# ==================== NOTIFICATION SCHEMAS ====================

class NotificationCreate(BaseModel):
    user_id: uuid.UUID
    title: str = Field(..., min_length=1, max_length=255)
    message: str = Field(..., min_length=1)
    type: str = "info"
    category: Optional[str] = None
    expires_at: Optional[datetime] = None


class NotificationUpdate(BaseModel):
    is_read: Optional[bool] = None


class NotificationResponse(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    title: str
    message: str
    type: str
    category: Optional[str] = None
    is_read: bool
    read_at: Optional[datetime] = None
    created_at: datetime
    expires_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class NotificationListResponse(BaseModel):
    notifications: list[NotificationResponse]
    total: int
    unread_count: int


# ==================== PROFILE SCHEMAS ====================

class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    date_of_birth: Optional[datetime] = None
    bio: Optional[str] = None
    avatar_data: Optional[str] = None  # base64
    phone_personal: Optional[str] = None
    phone_work: Optional[str] = None
    position: Optional[str] = None
    department: Optional[str] = None


class ChangePasswordProfile(BaseModel):
    current_password: str
    new_password: str = Field(..., min_length=8, max_length=100)
    confirm_password: str

    @validator('confirm_password')
    def passwords_match(cls, v, values):
        if 'new_password' in values and v != values['new_password']:
            raise ValueError('Passwords do not match')
        return v


class ProfileResponse(BaseModel):
    id: uuid.UUID
    email: str
    username: str
    full_name: Optional[str] = None
    date_of_birth: Optional[datetime] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = None
    has_avatar: bool = False
    phone_personal: Optional[str] = None
    phone_work: Optional[str] = None
    position: Optional[str] = None
    department: Optional[str] = None
    accessible_departments: Optional[List[str]] = []
    role: str
    is_active: bool
    is_verified: bool
    last_login: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ==================== ANALYTICS SCHEMAS ====================

class DepartmentStats(BaseModel):
    department: str
    user_count: int
    active_users: int
    roles: list[str]


class UserActivityPoint(BaseModel):
    date: str
    count: int


class AnalyticsOverview(BaseModel):
    total_users: int
    active_users: int
    inactive_users: int
    total_roles: int
    system_roles: int
    custom_roles: int
    users_by_role: list[dict]
    users_by_department: list[DepartmentStats]
    user_activity_last_30_days: list[UserActivityPoint]
    newest_users: list[UserAdminResponse]
    department_coverage: float  # % отделов с хотя бы 1 пользователем
    avg_users_per_department: float


class AnalyticsKPI(BaseModel):
    kpi_name: str
    value: float
    target: float
    unit: str
    trend: str  # "up", "down", "stable"
    status: str  # "good", "warning", "critical"


class AnalyticsResponse(BaseModel):
    overview: AnalyticsOverview
    kpis: list[AnalyticsKPI]
    top_departments: list[DepartmentStats]
    recent_activity: list[dict]


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int


class AuthResponse(BaseModel):
    user: UserResponse
    tokens: TokenResponse


class MessageResponse(BaseModel):
    message: str
    success: bool = True


class ErrorResponse(BaseModel):
    message: str
    error: str
    details: Optional[dict] = None


class RoleInfo(BaseModel):
    role: str
    role_display_name: str
    dashboard_url: str
    permissions: list[str]
