from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


# ====== Engineer Schemas ======

class EngineerBase(BaseModel):
    user_id: str
    last_name: str = Field(..., max_length=100)
    first_name: str = Field(..., max_length=100)
    middle_name: Optional[str] = None
    position: str = Field(..., max_length=100)
    department: str = Field(..., max_length=100)
    specialization: Optional[str] = None
    email: str = Field(..., max_length=255)
    phone_work: Optional[str] = None
    phone_personal: Optional[str] = None
    hire_date: Optional[str] = None


class EngineerCreate(EngineerBase):
    pass


class EngineerUpdate(BaseModel):
    last_name: Optional[str] = None
    first_name: Optional[str] = None
    middle_name: Optional[str] = None
    position: Optional[str] = None
    department: Optional[str] = None
    specialization: Optional[str] = None
    email: Optional[str] = None
    phone_work: Optional[str] = None
    phone_personal: Optional[str] = None
    is_active: Optional[bool] = None
    hire_date: Optional[str] = None


class EngineerResponse(EngineerBase):
    id: str
    is_active: bool
    total_tasks: int
    completed_tasks: int
    in_progress_tasks: int
    overdue_tasks: int
    completion_rate: int
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


# ====== Task Schemas ======

class TaskBase(BaseModel):
    task_number: str = Field(..., max_length=50)
    task_name: str = Field(..., max_length=255)
    task_description: Optional[str] = None
    planned_start: str
    planned_end: str
    actual_start: Optional[str] = None
    actual_end: Optional[str] = None
    status: str = Field(default="pending")
    priority: str = Field(default="medium")
    progress: int = Field(default=0, ge=0, le=100)
    assigned_by: Optional[str] = None
    responsible_person: Optional[str] = None
    estimated_hours: float = Field(default=0)
    actual_hours: Optional[float] = None
    category: Optional[str] = None
    department: Optional[str] = None


class TaskCreate(TaskBase):
    engineer_id: str


class TaskUpdate(BaseModel):
    task_number: Optional[str] = None
    task_name: Optional[str] = None
    task_description: Optional[str] = None
    planned_start: Optional[str] = None
    planned_end: Optional[str] = None
    actual_start: Optional[str] = None
    actual_end: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    progress: Optional[int] = None
    assigned_by: Optional[str] = None
    responsible_person: Optional[str] = None
    estimated_hours: Optional[float] = None
    actual_hours: Optional[float] = None
    category: Optional[str] = None
    department: Optional[str] = None


class TaskResponse(TaskBase):
    id: str
    engineer_id: str
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


# ====== List Responses ======

class EngineerListResponse(BaseModel):
    engineers: List[EngineerResponse]
    total: int
    page: int
    page_size: int


class TaskListResponse(BaseModel):
    tasks: List[TaskResponse]
    total: int
    page: int
    page_size: int


class EngineerWithTasks(BaseModel):
    engineer: EngineerResponse
    tasks: List[TaskResponse]
