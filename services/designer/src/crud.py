from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import List, Optional
from src import models
from src.schemas import ProjectCreate, ProjectUpdate


# ==================== PROJECTS CRUD ====================

async def get_projects(
    db: AsyncSession,
    owner_id: Optional[str] = None,
    status: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
) -> List[models.Project]:
    """Получение списка проектов."""
    query = select(models.Project)
    
    if owner_id:
        query = query.where(models.Project.owner_id == owner_id)
    
    if status:
        query = query.where(models.Project.status == status)
    
    query = query.order_by(models.Project.updated_at.desc())
    query = query.offset(skip).limit(limit)
    
    result = await db.execute(query)
    return result.scalars().all()


async def get_project(db: AsyncSession, project_id: str) -> Optional[models.Project]:
    """Получение проекта по ID."""
    result = await db.execute(
        select(models.Project).where(models.Project.id == project_id)
    )
    return result.scalar_one_or_none()


async def get_project_for_owner(
    db: AsyncSession,
    project_id: str,
    owner_id: str,
) -> Optional[models.Project]:
    """Получение проекта по ID с проверкой владельца."""
    result = await db.execute(
        select(models.Project).where(
            models.Project.id == project_id,
            models.Project.owner_id == owner_id,
        )
    )
    return result.scalar_one_or_none()


async def create_project(
    db: AsyncSession,
    project: ProjectCreate,
    owner_id: str,
) -> models.Project:
    """Создание нового проекта."""
    import uuid
    
    db_project = models.Project(
        id=str(uuid.uuid4()),
        name=project.name,
        description=project.description,
        project_type=project.project_type,
        client=project.client,
        client_contact=project.client_contact,
        deadline=project.deadline,
        owner_id=owner_id,
        tags=project.tags,
        status=models.ProjectStatus.DRAFT,
    )
    db.add(db_project)
    await db.flush()
    await db.refresh(db_project)
    return db_project


async def update_project(
    db: AsyncSession,
    project_id: str,
    project_update: ProjectUpdate,
    owner_id: Optional[str] = None,
) -> Optional[models.Project]:
    """Обновление проекта."""
    db_project = (
        await get_project_for_owner(db, project_id, owner_id)
        if owner_id
        else await get_project(db, project_id)
    )
    if not db_project:
        return None
    
    update_data = project_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_project, key, value)
    
    await db.flush()
    await db.refresh(db_project)
    return db_project


async def delete_project(db: AsyncSession, project_id: str) -> bool:
    """Удаление проекта."""
    db_project = await get_project(db, project_id)
    if not db_project:
        return False
    
    await db.delete(db_project)
    await db.flush()
    return True


async def delete_project_for_owner(
    db: AsyncSession,
    project_id: str,
    owner_id: str,
) -> bool:
    """Удаление проекта с проверкой владельца."""
    db_project = await get_project_for_owner(db, project_id, owner_id)
    if not db_project:
        return False

    await db.delete(db_project)
    await db.flush()
    return True


async def get_projects_count(
    db: AsyncSession,
    owner_id: Optional[str] = None,
    status: Optional[str] = None,
) -> int:
    """Подсчет количества проектов."""
    query = select(func.count()).select_from(models.Project)
    
    if owner_id:
        query = query.where(models.Project.owner_id == owner_id)
    
    if status:
        query = query.where(models.Project.status == status)
    
    result = await db.execute(query)
    return result.scalar_one()


# ==================== CAD FILES CRUD ====================

async def get_cad_files(
    db: AsyncSession,
    project_id: str,
    skip: int = 0,
    limit: int = 100,
) -> List[models.CADFile]:
    """Получение файлов AutoCAD проекта."""
    result = await db.execute(
        select(models.CADFile)
        .where(models.CADFile.project_id == project_id)
        .order_by(models.CADFile.created_at.desc())
        .offset(skip)
        .limit(limit)
    )
    return result.scalars().all()


async def create_cad_file(
    db: AsyncSession,
    cad_file_data: dict,
) -> models.CADFile:
    """Создание записи файла AutoCAD."""
    import uuid
    
    cad_file = models.CADFile(
        id=str(uuid.uuid4()),
        **cad_file_data,
    )
    db.add(cad_file)
    await db.flush()
    await db.refresh(cad_file)
    return cad_file


# ==================== TASKS CRUD ====================

async def get_tasks(
    db: AsyncSession,
    project_id: str,
    status: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
) -> List[models.Task]:
    """Получение задач проекта."""
    query = select(models.Task).where(models.Task.project_id == project_id)
    
    if status:
        query = query.where(models.Task.status == status)
    
    query = query.order_by(models.Task.created_at.desc())
    query = query.offset(skip).limit(limit)
    
    result = await db.execute(query)
    return result.scalars().all()


async def create_task(
    db: AsyncSession,
    task_data: dict,
) -> models.Task:
    """Создание задачи."""
    import uuid
    
    task = models.Task(
        id=str(uuid.uuid4()),
        **task_data,
    )
    db.add(task)
    await db.flush()
    await db.refresh(task)
    return task


# ==================== SCRIPTS CRUD ====================

async def get_scripts(
    db: AsyncSession,
    category: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
) -> List[models.AutoCADScript]:
    """Получение списка скриптов AutoCAD."""
    query = select(models.AutoCADScript)
    
    if category:
        query = query.where(models.AutoCADScript.category == category)
    
    query = query.order_by(models.AutoCADScript.downloads.desc())
    query = query.offset(skip).limit(limit)
    
    result = await db.execute(query)
    return result.scalars().all()


async def increment_script_downloads(
    db: AsyncSession,
    script_id: str,
) -> Optional[models.AutoCADScript]:
    """Увеличение счетчика скачиваний скрипта."""
    result = await db.execute(
        select(models.AutoCADScript).where(models.AutoCADScript.id == script_id)
    )
    script = result.scalar_one_or_none()
    if script:
        script.downloads += 1
        await db.flush()
    return script


# ==================== REGULATIONS CRUD ====================

async def get_regulations(
    db: AsyncSession,
    category: Optional[str] = None,
    status: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
) -> List[models.Regulation]:
    """Получение списка нормативных документов."""
    query = select(models.Regulation)
    
    if category:
        query = query.where(models.Regulation.category == category)
    
    if status:
        query = query.where(models.Regulation.status == status)
    
    query = query.order_by(models.Regulation.number)
    query = query.offset(skip).limit(limit)
    
    result = await db.execute(query)
    return result.scalars().all()
