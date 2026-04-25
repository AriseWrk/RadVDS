from fastapi import APIRouter, Depends, HTTPException, Query, Header, status
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List, Optional
from datetime import datetime
import uuid
import base64
import json

from src.database import get_db
from src import crud
from src.schemas import (
    ProjectCreate,
    ProjectUpdate,
    ProjectResponse,
    CADFileCreate,
    CADFileResponse,
    TaskCreate,
    TaskUpdate,
    TaskResponse,
    AutoCADScriptCreate,
    AutoCADScriptResponse,
    RegulationCreate,
    RegulationResponse,
)
from src import models


router = APIRouter()


def get_current_user_id(authorization: Optional[str] = Header(None)) -> str:
    """Extract the current user id from a Bearer JWT payload."""
    if not authorization:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authorization header missing",
        )

    scheme, _, token = authorization.partition(" ")
    if scheme.lower() != "bearer" or not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authorization header",
        )

    try:
        parts = token.split(".")
        if len(parts) != 3:
            raise ValueError("Invalid JWT format")

        payload = parts[1]
        payload += "=" * (-len(payload) % 4)
        decoded_payload = base64.urlsafe_b64decode(payload.encode("ascii"))
        payload_data = json.loads(decoded_payload.decode("utf-8"))
        user_id = payload_data.get("sub")
        if not user_id:
            raise ValueError("Missing subject claim")

        return str(user_id)
    except (ValueError, json.JSONDecodeError, UnicodeDecodeError):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid access token",
        )


# ==================== PROJECTS ROUTES ====================

@router.get("/projects", response_model=List[ProjectResponse])
async def list_projects(
    status: Optional[str] = Query(None, description="Фильтр по статусу"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Получение списка проектов."""
    projects = await crud.get_projects(db, owner_id=user_id, status=status, skip=skip, limit=limit)
    
    response = []
    for project in projects:
        cad_files_count = len(project.cad_files) if hasattr(project, 'cad_files') else 0
        response.append(ProjectResponse(
            id=project.id,
            name=project.name,
            description=project.description,
            status=project.status,
            progress=project.progress,
            project_type=project.project_type,
            client=project.client,
            created_at=project.created_at,
            updated_at=project.updated_at,
            deadline=project.deadline,
            owner_id=project.owner_id,
            tags=project.tags,
            cad_files_count=cad_files_count,
        ))
    
    return response


@router.get("/projects/{project_id}", response_model=ProjectResponse)
async def get_project(
    project_id: str,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Получение детальной информации о проекте."""
    project = await crud.get_project_for_owner(db, project_id, user_id)
    if not project:
        raise HTTPException(status_code=404, detail="Проект не найден")
    
    cad_files_count = len(project.cad_files) if hasattr(project, 'cad_files') else 0
    
    return ProjectResponse(
        id=project.id,
        name=project.name,
        description=project.description,
        status=project.status,
        progress=project.progress,
        project_type=project.project_type,
        client=project.client,
        created_at=project.created_at,
        updated_at=project.updated_at,
        deadline=project.deadline,
        owner_id=project.owner_id,
        tags=project.tags,
        cad_files_count=cad_files_count,
    )


@router.post("/projects", response_model=ProjectResponse)
async def create_new_project(
    project: ProjectCreate,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Создание нового проекта."""
    db_project = await crud.create_project(db, project, user_id)
    
    return ProjectResponse(
        id=db_project.id,
        name=db_project.name,
        description=db_project.description,
        status=db_project.status,
        progress=db_project.progress,
        project_type=db_project.project_type,
        client=db_project.client,
        created_at=db_project.created_at,
        updated_at=db_project.updated_at,
        deadline=db_project.deadline,
        owner_id=db_project.owner_id,
        tags=db_project.tags,
        cad_files_count=0,
    )


@router.patch("/projects/{project_id}", response_model=ProjectResponse)
async def update_project(
    project_id: str,
    project_update: ProjectUpdate,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Обновление проекта."""
    updated_project = await crud.update_project(
        db,
        project_id,
        project_update,
        owner_id=user_id,
    )
    if not updated_project:
        raise HTTPException(status_code=404, detail="Проект не найден")
    
    cad_files_count = len(updated_project.cad_files) if hasattr(updated_project, 'cad_files') else 0
    
    return ProjectResponse(
        id=updated_project.id,
        name=updated_project.name,
        description=updated_project.description,
        status=updated_project.status,
        progress=updated_project.progress,
        project_type=updated_project.project_type,
        client=updated_project.client,
        created_at=updated_project.created_at,
        updated_at=updated_project.updated_at,
        deadline=updated_project.deadline,
        owner_id=updated_project.owner_id,
        tags=updated_project.tags,
        cad_files_count=cad_files_count,
    )


@router.delete("/projects/{project_id}")
async def delete_project(
    project_id: str,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Удаление проекта."""
    success = await crud.delete_project_for_owner(db, project_id, user_id)
    if not success:
        raise HTTPException(status_code=404, detail="Проект не найден")
    
    return {"message": "Проект удален"}


# ==================== CAD FILES ROUTES ====================

@router.get("/projects/{project_id}/files", response_model=List[CADFileResponse])
async def list_cad_files(
    project_id: str,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Получение списка файлов AutoCAD проекта."""
    project = await crud.get_project_for_owner(db, project_id, user_id)
    if not project:
        raise HTTPException(status_code=404, detail="Проект не найден")

    cad_files = await crud.get_cad_files(db, project_id, skip=skip, limit=limit)
    return cad_files


@router.post("/projects/{project_id}/files", response_model=CADFileResponse)
async def upload_cad_file(
    project_id: str,
    cad_file: CADFileCreate,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Загрузка файла AutoCAD."""
    project = await crud.get_project_for_owner(db, project_id, user_id)
    if not project:
        raise HTTPException(status_code=404, detail="Проект не найден")

    file_data = cad_file.model_dump()
    file_data["project_id"] = project_id
    file_data["uploaded_by"] = user_id

    created_file = await crud.create_cad_file(db, file_data)
    return created_file


# ==================== TASKS ROUTES ====================

@router.get("/projects/{project_id}/tasks", response_model=List[TaskResponse])
async def list_tasks(
    project_id: str,
    status: Optional[str] = Query(None, description="Фильтр по статусу"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Получение списка задач проекта."""
    project = await crud.get_project_for_owner(db, project_id, user_id)
    if not project:
        raise HTTPException(status_code=404, detail="Проект не найден")

    tasks = await crud.get_tasks(db, project_id, status=status, skip=skip, limit=limit)
    return tasks


@router.post("/projects/{project_id}/tasks", response_model=TaskResponse)
async def create_task(
    project_id: str,
    task: TaskCreate,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Создание задачи в проекте."""
    project = await crud.get_project_for_owner(db, project_id, user_id)
    if not project:
        raise HTTPException(status_code=404, detail="Проект не найден")

    task_data = task.model_dump()
    task_data["project_id"] = project_id
    task_data["created_by"] = user_id
    
    created_task = await crud.create_task(db, task_data)
    return created_task


# ==================== SCRIPTS ROUTES ====================

@router.get("/scripts", response_model=List[AutoCADScriptResponse])
async def list_scripts(
    category: Optional[str] = Query(None, description="Фильтр по категории"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    """Получение списка скриптов AutoCAD."""
    scripts = await crud.get_scripts(db, category=category, skip=skip, limit=limit)
    return scripts


@router.post("/scripts", response_model=AutoCADScriptResponse)
async def create_script(
    script: AutoCADScriptCreate,
    user_id: str = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db),
):
    """Создание/загрузка нового скрипта AutoCAD."""
    import uuid
    
    new_script = models.AutoCADScript(
        id=str(uuid.uuid4()),
        name=script.name,
        description=script.description,
        category=script.category,
        file_name=script.file_name,
        file_path=script.file_path,
        version=script.version,
        tags=script.tags,
        created_by=user_id,
    )
    
    db.add(new_script)
    await db.flush()
    await db.refresh(new_script)
    
    return new_script


# ==================== REGULATIONS ROUTES ====================

@router.get("/regulations", response_model=List[RegulationResponse])
async def list_regulations(
    category: Optional[str] = Query(None, description="Фильтр по категории"),
    status: Optional[str] = Query(None, description="Фильтр по статусу"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    """Получение списка нормативных документов."""
    regulations = await crud.get_regulations(
        db, category=category, status=status, skip=skip, limit=limit
    )
    return regulations


@router.post("/regulations", response_model=RegulationResponse)
async def create_regulation(
    regulation: RegulationCreate,
    db: AsyncSession = Depends(get_db),
):
    """Создание записи нормативного документа."""
    import uuid
    
    new_regulation = models.Regulation(
        id=str(uuid.uuid4()),
        number=regulation.number,
        title=regulation.title,
        year=regulation.year,
        category=regulation.category,
        status=regulation.status,
        file_name=regulation.file_name,
        file_path=regulation.file_path,
        pages=regulation.pages,
        description=regulation.description,
    )
    
    db.add(new_regulation)
    await db.flush()
    await db.refresh(new_regulation)
    
    return new_regulation
