from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum


class ProjectStatusEnum(str, Enum):
    DRAFT = "draft"
    IN_PROGRESS = "in_progress"
    ACTIVE = "active"
    COMPLETED = "completed"
    ARCHIVED = "archived"


# ==================== PROJECT SCHEMAS ====================

class ProjectCreate(BaseModel):
    """Схема создания проекта."""
    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    project_type: Optional[str] = None
    client: Optional[str] = None
    client_contact: Optional[Dict[str, Any]] = None
    deadline: Optional[datetime] = None
    tags: Optional[List[str]] = None


class ProjectUpdate(BaseModel):
    """Схема обновления проекта."""
    name: Optional[str] = None
    description: Optional[str] = None
    status: Optional[ProjectStatusEnum] = None
    progress: Optional[int] = Field(None, ge=0, le=100)
    project_type: Optional[str] = None
    client: Optional[str] = None
    client_contact: Optional[Dict[str, Any]] = None
    deadline: Optional[datetime] = None
    tags: Optional[List[str]] = None


class ProjectResponse(BaseModel):
    """Схема ответа проекта."""
    id: str
    name: str
    description: Optional[str]
    status: ProjectStatusEnum
    progress: int
    project_type: Optional[str]
    client: Optional[str]
    created_at: datetime
    updated_at: datetime
    deadline: Optional[datetime]
    owner_id: str
    tags: Optional[List[str]]
    cad_files_count: int

    class Config:
        from_attributes = True


# ==================== CAD FILE SCHEMAS ====================

class CADFileCreate(BaseModel):
    """Схема создания файла AutoCAD."""
    project_id: str
    file_name: str
    file_path: str
    file_size: Optional[int] = None
    file_type: str
    description: Optional[str] = None
    layer_info: Optional[Dict[str, Any]] = None


class CADFileResponse(BaseModel):
    """Схема ответа файла AutoCAD."""
    id: str
    project_id: str
    file_name: str
    file_path: str
    file_size: Optional[int]
    file_type: str
    version: int
    is_current: bool
    description: Optional[str]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ==================== TASK SCHEMAS ====================

class TaskCreate(BaseModel):
    """Схема создания задачи."""
    project_id: str
    title: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    priority: Optional[str] = "medium"
    assignee_id: Optional[str] = None
    due_date: Optional[datetime] = None
    estimated_hours: Optional[float] = None


class TaskUpdate(BaseModel):
    """Схема обновления задачи."""
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    assignee_id: Optional[str] = None
    due_date: Optional[datetime] = None
    progress: Optional[int] = Field(None, ge=0, le=100)
    actual_hours: Optional[float] = None


class TaskResponse(BaseModel):
    """Схема ответа задачи."""
    id: str
    project_id: str
    title: str
    description: Optional[str]
    status: str
    priority: str
    assignee_id: Optional[str]
    progress: int
    due_date: Optional[datetime]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ==================== SCRIPT SCHEMAS ====================

class AutoCADScriptCreate(BaseModel):
    """Схема создания скрипта AutoCAD."""
    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    category: Optional[str] = None
    file_name: str
    file_path: str
    version: Optional[str] = "1.0.0"
    tags: Optional[List[str]] = None


class AutoCADScriptResponse(BaseModel):
    """Схема ответа скрипта AutoCAD."""
    id: str
    name: str
    description: Optional[str]
    category: Optional[str]
    file_name: str
    version: str
    tags: Optional[List[str]]
    downloads: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ==================== REGULATION SCHEMAS ====================

class RegulationCreate(BaseModel):
    """Схема создания нормативного документа."""
    number: str = Field(..., min_length=1, max_length=100)
    title: str = Field(..., min_length=1)
    year: int
    category: Optional[str] = None
    status: Optional[str] = "active"
    file_name: Optional[str] = None
    file_path: Optional[str] = None
    pages: Optional[int] = None
    description: Optional[str] = None


class RegulationResponse(BaseModel):
    """Схема ответа нормативного документа."""
    id: str
    number: str
    title: str
    year: int
    category: Optional[str]
    status: str
    pages: Optional[int]
    updated_at: datetime
    description: Optional[str]

    class Config:
        from_attributes = True
