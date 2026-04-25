from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_
from typing import List, Tuple, Optional
from src.models import Engineer, EngineerTask


# ====== Engineer CRUD ======

async def get_engineers(
    db: AsyncSession,
    page: int = 1,
    page_size: int = 20,
    search: Optional[str] = None,
    department: Optional[str] = None,
    is_active: Optional[bool] = None,
) -> Tuple[List[Engineer], int]:
    """Получить список инженеров с пагинацией и фильтрами"""
    query = select(Engineer)
    count_query = select(func.count()).select_from(Engineer)
    
    # Фильтры
    if search:
        search_pattern = f"%{search}%"
        query = query.where(
            and_(
                Engineer.last_name.ilike(search_pattern) |
                Engineer.first_name.ilike(search_pattern) |
                Engineer.position.ilike(search_pattern)
            )
        )
        count_query = count_query.where(
            and_(
                Engineer.last_name.ilike(search_pattern) |
                Engineer.first_name.ilike(search_pattern) |
                Engineer.position.ilike(search_pattern)
            )
        )
    
    if department:
        query = query.where(Engineer.department == department)
        count_query = count_query.where(Engineer.department == department)
    
    if is_active is not None:
        query = query.where(Engineer.is_active == is_active)
        count_query = count_query.where(Engineer.is_active == is_active)
    
    # Пагинация
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size).order_by(Engineer.last_name)
    
    result = await db.execute(query)
    engineers = result.scalars().all()
    
    count_result = await db.execute(count_query)
    total = count_result.scalar()
    
    return engineers, total


async def get_engineer(db: AsyncSession, engineer_id: str) -> Optional[Engineer]:
    """Получить инженера по ID"""
    result = await db.execute(select(Engineer).where(Engineer.id == engineer_id))
    return result.scalars().first()


async def create_engineer(db: AsyncSession, engineer_data: dict) -> Engineer:
    """Создать инженера"""
    engineer = Engineer(**engineer_data)
    db.add(engineer)
    await db.flush()
    await db.refresh(engineer)
    return engineer


async def update_engineer(db: AsyncSession, engineer_id: str, update_data: dict) -> Optional[Engineer]:
    """Обновить данные инженера"""
    engineer = await get_engineer(db, engineer_id)
    if not engineer:
        return None
    
    for key, value in update_data.items():
        setattr(engineer, key, value)
    
    await db.flush()
    await db.refresh(engineer)
    return engineer


async def delete_engineer(db: AsyncSession, engineer_id: str) -> bool:
    """Удалить инженера и все его задания"""
    engineer = await get_engineer(db, engineer_id)
    if not engineer:
        return False
    
    # Удаляем задания
    tasks_result = await db.execute(
        select(EngineerTask).where(EngineerTask.engineer_id == engineer_id)
    )
    tasks = tasks_result.scalars().all()
    for task in tasks:
        await db.delete(task)
    
    # Удаляем инженера
    await db.delete(engineer)
    await db.flush()
    return True


# ====== Task CRUD ======

async def get_tasks(
    db: AsyncSession,
    page: int = 1,
    page_size: int = 50,
    engineer_id: Optional[str] = None,
    status: Optional[str] = None,
    priority: Optional[str] = None,
    category: Optional[str] = None,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    search: Optional[str] = None,
) -> Tuple[List[EngineerTask], int]:
    """Получить список заданий с пагинацией и фильтрами"""
    query = select(EngineerTask)
    count_query = select(func.count()).select_from(EngineerTask)
    
    # Фильтры
    if engineer_id:
        query = query.where(EngineerTask.engineer_id == engineer_id)
        count_query = count_query.where(EngineerTask.engineer_id == engineer_id)
    
    if status:
        query = query.where(EngineerTask.status == status)
        count_query = count_query.where(EngineerTask.status == status)
    
    if priority:
        query = query.where(EngineerTask.priority == priority)
        count_query = count_query.where(EngineerTask.priority == priority)
    
    if category:
        query = query.where(EngineerTask.category == category)
        count_query = count_query.where(EngineerTask.category == category)
    
    if date_from:
        query = query.where(EngineerTask.planned_start >= date_from)
        count_query = count_query.where(EngineerTask.planned_start >= date_from)
    
    if date_to:
        query = query.where(EngineerTask.planned_end <= date_to)
        count_query = count_query.where(EngineerTask.planned_end <= date_to)
    
    if search:
        search_pattern = f"%{search}%"
        query = query.where(
            EngineerTask.task_name.ilike(search_pattern) |
            EngineerTask.task_number.ilike(search_pattern)
        )
        count_query = count_query.where(
            EngineerTask.task_name.ilike(search_pattern) |
            EngineerTask.task_number.ilike(search_pattern)
        )
    
    # Пагинация
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size).order_by(EngineerTask.planned_start)
    
    result = await db.execute(query)
    tasks = result.scalars().all()
    
    count_result = await db.execute(count_query)
    total = count_result.scalar()
    
    return tasks, total


async def get_tasks_by_engineer(
    db: AsyncSession,
    engineer_id: str,
    page: int = 1,
    page_size: int = 50,
    status: Optional[str] = None,
    priority: Optional[str] = None,
    category: Optional[str] = None,
) -> Tuple[List[EngineerTask], int]:
    """Получить задания конкретного инженера"""
    return await get_tasks(
        db, page, page_size,
        engineer_id=engineer_id,
        status=status,
        priority=priority,
        category=category
    )


async def get_task(db: AsyncSession, task_id: str) -> Optional[EngineerTask]:
    """Получить задание по ID"""
    result = await db.execute(select(EngineerTask).where(EngineerTask.id == task_id))
    return result.scalars().first()


async def create_task(db: AsyncSession, task_data: dict) -> EngineerTask:
    """Создать задание"""
    task = EngineerTask(**task_data)
    db.add(task)
    await db.flush()
    await db.refresh(task)
    
    # Обновим статистику инженера
    await update_engineer_stats(db, task.engineer_id)
    
    return task


async def update_task(db: AsyncSession, task_id: str, update_data: dict) -> Optional[EngineerTask]:
    """Обновить задание"""
    task = await get_task(db, task_id)
    if not task:
        return None
    
    for key, value in update_data.items():
        setattr(task, key, value)
    
    await db.flush()
    await db.refresh(task)
    
    # Обновим статистику инженера
    await update_engineer_stats(db, task.engineer_id)
    
    return task


async def delete_task(db: AsyncSession, task_id: str) -> bool:
    """Удалить задание"""
    task = await get_task(db, task_id)
    if not task:
        return False
    
    engineer_id = task.engineer_id
    await db.delete(task)
    await db.flush()
    
    # Обновим статистику инженера
    await update_engineer_stats(db, engineer_id)
    
    return True


async def update_engineer_stats(db: AsyncSession, engineer_id: str) -> None:
    """Обновить статистику инженера на основе его заданий"""
    engineer = await get_engineer(db, engineer_id)
    if not engineer:
        return
    
    # Считаем задания по статусам
    stats_query = select(
        func.count(EngineerTask.id).label("total"),
        func.sum(func.cast(EngineerTask.status == "completed", Integer)).label("completed"),
        func.sum(func.cast(EngineerTask.status == "in_progress", Integer)).label("in_progress"),
        func.sum(func.cast(EngineerTask.status == "overdue", Integer)).label("overdue"),
    ).where(EngineerTask.engineer_id == engineer_id)
    
    result = await db.execute(stats_query)
    row = result.first()
    
    if row:
        total = row.total or 0
        completed = row.completed or 0
        in_progress = row.in_progress or 0
        overdue = row.overdue or 0
        
        engineer.total_tasks = total
        engineer.completed_tasks = completed
        engineer.in_progress_tasks = in_progress
        engineer.overdue_tasks = overdue
        engineer.completion_rate = round((completed / total * 100) if total > 0 else 0)
        
        await db.flush()
