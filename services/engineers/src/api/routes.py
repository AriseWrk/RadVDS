from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional, List
import uuid
from io import BytesIO
import openpyxl

from src.database import get_db
from src.schemas import (
    EngineerCreate, EngineerUpdate, EngineerResponse,
    TaskCreate, TaskUpdate, TaskResponse,
    EngineerListResponse, TaskListResponse, EngineerWithTasks
)
from src import crud

router = APIRouter()


# ====== Engineer Endpoints ======

@router.get("/engineers", response_model=EngineerListResponse)
async def list_engineers(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    department: Optional[str] = None,
    is_active: Optional[bool] = None,
    db: AsyncSession = Depends(get_db),
):
    """Получить список инженеров с фильтрацией и пагинацией"""
    engineers, total = await crud.get_engineers(
        db, page, page_size,
        search=search,
        department=department,
        is_active=is_active
    )
    return {
        "engineers": engineers,
        "total": total,
        "page": page,
        "page_size": page_size
    }


@router.get("/engineers/{engineer_id}", response_model=EngineerResponse)
async def get_engineer(
    engineer_id: str,
    db: AsyncSession = Depends(get_db),
):
    """Получить инженера по ID"""
    engineer = await crud.get_engineer(db, engineer_id)
    if not engineer:
        raise HTTPException(status_code=404, detail="Инженер не найден")
    return engineer


@router.post("/engineers", response_model=EngineerResponse, status_code=201)
async def create_engineer(
    data: EngineerCreate,
    db: AsyncSession = Depends(get_db),
):
    """Создать инженера"""
    engineer_data = data.model_dump()
    engineer_data["id"] = str(uuid.uuid4())
    engineer = await crud.create_engineer(db, engineer_data)
    return engineer


@router.put("/engineers/{engineer_id}", response_model=EngineerResponse)
async def update_engineer(
    engineer_id: str,
    data: EngineerUpdate,
    db: AsyncSession = Depends(get_db),
):
    """Обновить данные инженера"""
    update_data = data.model_dump(exclude_unset=True)
    engineer = await crud.update_engineer(db, engineer_id, update_data)
    if not engineer:
        raise HTTPException(status_code=404, detail="Инженер не найден")
    return engineer


@router.delete("/engineers/{engineer_id}", status_code=204)
async def delete_engineer(
    engineer_id: str,
    db: AsyncSession = Depends(get_db),
):
    """Удалить инженера и все его задания"""
    success = await crud.delete_engineer(db, engineer_id)
    if not success:
        raise HTTPException(status_code=404, detail="Инженер не найден")


# ====== Task Endpoints ======

@router.get("/engineers/{engineer_id}/tasks", response_model=TaskListResponse)
async def list_engineer_tasks(
    engineer_id: str,
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
    status: Optional[str] = None,
    priority: Optional[str] = None,
    category: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
):
    """Получить задания инженера с фильтрацией"""
    tasks, total = await crud.get_tasks_by_engineer(
        db, engineer_id, page, page_size,
        status=status,
        priority=priority,
        category=category
    )
    return {
        "tasks": tasks,
        "total": total,
        "page": page,
        "page_size": page_size
    }


@router.get("/engineers/{engineer_id}", response_model=EngineerWithTasks)
async def get_engineer_with_tasks(
    engineer_id: str,
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
    status: Optional[str] = None,
    priority: Optional[str] = None,
    category: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
):
    """Получить инженера со всеми заданиями"""
    engineer = await crud.get_engineer(db, engineer_id)
    if not engineer:
        raise HTTPException(status_code=404, detail="Инженер не найден")
    
    tasks, total = await crud.get_tasks_by_engineer(
        db, engineer_id, page, page_size,
        status=status,
        priority=priority,
        category=category
    )
    
    return {
        "engineer": engineer,
        "tasks": tasks
    }


@router.get("/tasks", response_model=TaskListResponse)
async def list_all_tasks(
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
    engineer_id: Optional[str] = None,
    status: Optional[str] = None,
    priority: Optional[str] = None,
    category: Optional[str] = None,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    search: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
):
    """Получить все задания с фильтрацией"""
    tasks, total = await crud.get_tasks(
        db, page, page_size,
        engineer_id=engineer_id,
        status=status,
        priority=priority,
        category=category,
        date_from=date_from,
        date_to=date_to,
        search=search
    )
    return {
        "tasks": tasks,
        "total": total,
        "page": page,
        "page_size": page_size
    }


@router.post("/tasks", response_model=TaskResponse, status_code=201)
async def create_task(
    data: TaskCreate,
    db: AsyncSession = Depends(get_db),
):
    """Создать задание для инженера"""
    # Проверим существование инженера
    engineer = await crud.get_engineer(db, data.engineer_id)
    if not engineer:
        raise HTTPException(status_code=404, detail="Инженер не найден")
    
    task_data = data.model_dump()
    task_data["id"] = str(uuid.uuid4())
    task = await crud.create_task(db, task_data)
    return task


@router.put("/tasks/{task_id}", response_model=TaskResponse)
async def update_task(
    task_id: str,
    data: TaskUpdate,
    db: AsyncSession = Depends(get_db),
):
    """Обновить задание"""
    update_data = data.model_dump(exclude_unset=True)
    task = await crud.update_task(db, task_id, update_data)
    if not task:
        raise HTTPException(status_code=404, detail="Задание не найдено")
    return task


@router.delete("/tasks/{task_id}", status_code=204)
async def delete_task(
    task_id: str,
    db: AsyncSession = Depends(get_db),
):
    """Удалить задание"""
    success = await crud.delete_task(db, task_id)
    if not success:
        raise HTTPException(status_code=404, detail="Задание не найдено")


# ====== Export Endpoints ======

@router.get("/engineers/{engineer_id}/export/plan")
async def export_engineer_plan(
    engineer_id: str,
    db: AsyncSession = Depends(get_db),
):
    """Экспорт плана заданий инженера в Excel"""
    engineer = await crud.get_engineer(db, engineer_id)
    if not engineer:
        raise HTTPException(status_code=404, detail="Инженер не найден")
    
    tasks, _ = await crud.get_tasks_by_engineer(db, engineer_id, page=1, page_size=1000)
    
    # Создаем Excel файл
    wb = openpyxl.Workbook()
    
    # Лист информации
    ws_info = wb.active
    ws_info.title = "Информация"
    
    full_name = f"{engineer.last_name} {engineer.first_name}"
    if engineer.middle_name:
        full_name += f" {engineer.middle_name}"
    
    info_data = [
        ("ФИО", full_name),
        ("Должность", engineer.position),
        ("Подразделение", engineer.department),
        ("Email", engineer.email),
        ("Телефон", engineer.phone_work or ""),
        ("Специализация", engineer.specialization or ""),
        ("Всего заданий", engineer.total_tasks),
        ("Выполнено", engineer.completed_tasks),
        ("В работе", engineer.in_progress_tasks),
        ("Просрочено", engineer.overdue_tasks),
        ("% выполнения", f"{engineer.completion_rate}%"),
    ]
    
    for row_num, (param, value) in enumerate(info_data, 1):
        ws_info.cell(row=row_num, column=1, value=param)
        ws_info.cell(row=row_num, column=2, value=value)
    
    ws_info.column_dimensions['A'].width = 20
    ws_info.column_dimensions['B'].width = 30
    
    # Лист заданий
    ws_tasks = wb.create_sheet("План заданий")
    
    headers = ["№ задания", "Наименование", "Описание", "Статус", "Приоритет",
               "План. дата начала", "План. дата окончания", "Факт. дата начала",
               "Факт. дата окончания", "Прогресс (%)", "План. часы", "Факт. часы",
               "Категория", "Ответственный"]
    
    for col_num, header in enumerate(headers, 1):
        ws_tasks.cell(row=1, column=col_num, value=header)
    
    status_labels = {
        "completed": "Выполнено",
        "in_progress": "В работе",
        "pending": "Ожидает",
        "overdue": "Просрочено",
        "cancelled": "Отменено"
    }
    
    priority_labels = {
        "high": "Высокий",
        "medium": "Средний",
        "low": "Низкий"
    }
    
    for row_num, task in enumerate(tasks, 2):
        ws_tasks.cell(row=row_num, column=1, value=task.task_number)
        ws_tasks.cell(row=row_num, column=2, value=task.task_name)
        ws_tasks.cell(row=row_num, column=3, value=task.task_description or "")
        ws_tasks.cell(row=row_num, column=4, value=status_labels.get(task.status, task.status))
        ws_tasks.cell(row=row_num, column=5, value=priority_labels.get(task.priority, task.priority))
        ws_tasks.cell(row=row_num, column=6, value=task.planned_start)
        ws_tasks.cell(row=row_num, column=7, value=task.planned_end)
        ws_tasks.cell(row=row_num, column=8, value=task.actual_start or "")
        ws_tasks.cell(row=row_num, column=9, value=task.actual_end or "")
        ws_tasks.cell(row=row_num, column=10, value=task.progress)
        ws_tasks.cell(row=row_num, column=11, value=task.estimated_hours)
        ws_tasks.cell(row=row_num, column=12, value=task.actual_hours or "")
        ws_tasks.cell(row=row_num, column=13, value=task.category or "")
        ws_tasks.cell(row=row_num, column=14, value=task.responsible_person or "")
    
    # Настройка ширины колонок
    column_widths = [12, 35, 30, 12, 12, 14, 14, 14, 14, 12, 12, 12, 15, 20]
    for col_num, width in enumerate(column_widths, 1):
        ws_tasks.column_dimensions[openpyxl.utils.get_column_letter(col_num)].width = width
    
    # Сохраняем в BytesIO
    output = BytesIO()
    wb.save(output)
    output.seek(0)
    
    full_name_safe = full_name.replace(" ", "_")
    
    from fastapi.responses import StreamingResponse
    return StreamingResponse(
        output,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f"attachment; filename=plan_{full_name_safe}.xlsx"}
    )


@router.get("/tasks/export/excel")
async def export_tasks(
    engineer_id: Optional[str] = None,
    status: Optional[str] = None,
    priority: Optional[str] = None,
    category: Optional[str] = None,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
):
    """Экспорт всех заданий в Excel"""
    tasks, _ = await crud.get_tasks(
        db, page=1, page_size=1000,
        engineer_id=engineer_id,
        status=status,
        priority=priority,
        category=category,
        date_from=date_from,
        date_to=date_to
    )
    
    # Создаем Excel файл
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Задания"
    
    headers = ["№ задания", "Наименование", "Описание", "Статус", "Приоритет",
               "План. дата начала", "План. дата окончания", "Факт. дата начала",
               "Факт. дата окончания", "Прогресс (%)", "План. часы", "Факт. часы",
               "Категория", "Подразделение", "Ответственный", "Назначено"]
    
    for col_num, header in enumerate(headers, 1):
        ws.cell(row=1, column=col_num, value=header)
    
    status_labels = {
        "completed": "Выполнено",
        "in_progress": "В работе",
        "pending": "Ожидает",
        "overdue": "Просрочено",
        "cancelled": "Отменено"
    }
    
    priority_labels = {
        "high": "Высокий",
        "medium": "Средний",
        "low": "Низкий"
    }
    
    for row_num, task in enumerate(tasks, 2):
        ws.cell(row=row_num, column=1, value=task.task_number)
        ws.cell(row=row_num, column=2, value=task.task_name)
        ws.cell(row=row_num, column=3, value=task.task_description or "")
        ws.cell(row=row_num, column=4, value=status_labels.get(task.status, task.status))
        ws.cell(row=row_num, column=5, value=priority_labels.get(task.priority, task.priority))
        ws.cell(row=row_num, column=6, value=task.planned_start)
        ws.cell(row=row_num, column=7, value=task.planned_end)
        ws.cell(row=row_num, column=8, value=task.actual_start or "")
        ws.cell(row=row_num, column=9, value=task.actual_end or "")
        ws.cell(row=row_num, column=10, value=task.progress)
        ws.cell(row=row_num, column=11, value=task.estimated_hours)
        ws.cell(row=row_num, column=12, value=task.actual_hours or "")
        ws.cell(row=row_num, column=13, value=task.category or "")
        ws.cell(row=row_num, column=14, value=task.department or "")
        ws.cell(row=row_num, column=15, value=task.responsible_person or "")
        ws.cell(row=row_num, column=16, value=task.assigned_by or "")
    
    # Настройка ширины колонок
    column_widths = [12, 35, 30, 12, 12, 14, 14, 14, 14, 12, 12, 12, 15, 20, 20, 20]
    for col_num, width in enumerate(column_widths, 1):
        ws.column_dimensions[openpyxl.utils.get_column_letter(col_num)].width = width
    
    # Сохраняем в BytesIO
    output = BytesIO()
    wb.save(output)
    output.seek(0)
    
    from fastapi.responses import StreamingResponse
    return StreamingResponse(
        output,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=engineers_tasks.xlsx"}
    )
