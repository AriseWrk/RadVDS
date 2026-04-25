from sqlalchemy import Column, String, Integer, Float, DateTime, Text, JSON, ForeignKey, Boolean, Enum as SQLEnum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from src.database import Base
import enum


class ProjectStatus(str, enum.Enum):
    """Статусы проекта."""
    DRAFT = "draft"
    IN_PROGRESS = "in_progress"
    ACTIVE = "active"
    COMPLETED = "completed"
    ARCHIVED = "archived"


class Project(Base):
    """Модель проекта слаботочной системы."""
    __tablename__ = "projects"

    id = Column(String(36), primary_key=True)
    name = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=True)
    status = Column(SQLEnum(ProjectStatus), default=ProjectStatus.DRAFT)
    progress = Column(Integer, default=0)
    
    # Информация о проекте
    project_type = Column(String(100), nullable=True)  # Видеонаблюдение, СКУД, ОПС, СКС и т.д.
    client = Column(String(255), nullable=True)
    client_contact = Column(JSON, nullable=True)  # Контактная информация
    
    # Даты
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    deadline = Column(DateTime(timezone=True), nullable=True)
    completed_at = Column(DateTime(timezone=True), nullable=True)
    
    # Владелец проекта
    owner_id = Column(String(36), nullable=False, index=True)
    team_members = Column(JSON, nullable=True)  # Список участников проекта
    
    # Метаданные
    metadata_ = Column(JSON, nullable=True)  # Дополнительные метаданные проекта
    tags = Column(JSON, nullable=True)  # Теги проекта
    
    # Связи
    cad_files = relationship("CADFile", back_populates="project", cascade="all, delete-orphan")
    tasks = relationship("Task", back_populates="project", cascade="all, delete-orphan")
    versions = relationship("ProjectVersion", back_populates="project", cascade="all, delete-orphan")


class CADFile(Base):
    """Модель файла AutoCAD."""
    __tablename__ = "cad_files"

    id = Column(String(36), primary_key=True)
    project_id = Column(String(36), ForeignKey("projects.id"), nullable=False, index=True)
    
    file_name = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)
    file_size = Column(Integer, nullable=True)  # Размер в байтах
    file_type = Column(String(10), nullable=False)  # dwg, dxf, lsp и т.д.
    
    # Версионирование
    version = Column(Integer, default=1)
    is_current = Column(Boolean, default=True)
    
    # Метаданные
    description = Column(Text, nullable=True)
    layer_info = Column(JSON, nullable=True)  # Информация о слоях
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    uploaded_by = Column(String(36), nullable=True)
    
    # Связи
    project = relationship("Project", back_populates="cad_files")


class Task(Base):
    """Модель задачи в проекте."""
    __tablename__ = "tasks"

    id = Column(String(36), primary_key=True)
    project_id = Column(String(36), ForeignKey("projects.id"), nullable=False, index=True)
    
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    status = Column(String(50), default="todo")  # todo, in_progress, done, cancelled
    priority = Column(String(20), default="medium")  # low, medium, high, urgent
    
    # Исполнитель
    assignee_id = Column(String(36), nullable=True)
    created_by = Column(String(36), nullable=False)
    
    # Даты
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    due_date = Column(DateTime(timezone=True), nullable=True)
    completed_at = Column(DateTime(timezone=True), nullable=True)
    
    # Прогресс
    progress = Column(Integer, default=0)
    estimated_hours = Column(Float, nullable=True)
    actual_hours = Column(Float, nullable=True)
    
    # Связи
    project = relationship("Project", back_populates="tasks")


class ProjectVersion(Base):
    """Модель версии проекта для отслеживания изменений."""
    __tablename__ = "project_versions"

    id = Column(String(36), primary_key=True)
    project_id = Column(String(36), ForeignKey("projects.id"), nullable=False, index=True)
    
    version_number = Column(Integer, nullable=False)
    description = Column(Text, nullable=True)
    changes = Column(JSON, nullable=True)  # Список изменений
    
    created_by = Column(String(36), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Связи
    project = relationship("Project", back_populates="versions")


class AutoCADScript(Base):
    """Модель скрипта AutoCAD."""
    __tablename__ = "autocad_scripts"

    id = Column(String(36), primary_key=True)
    name = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=True)
    category = Column(String(100), nullable=True)
    
    # Файл
    file_name = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)
    version = Column(String(20), default="1.0.0")
    
    # Метаданные
    tags = Column(JSON, nullable=True)
    downloads = Column(Integer, default=0)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    created_by = Column(String(36), nullable=True)


class Regulation(Base):
    """Модель нормативного документа (СП, ГОСТ)."""
    __tablename__ = "regulations"

    id = Column(String(36), primary_key=True)
    number = Column(String(100), nullable=False, unique=True, index=True)
    title = Column(Text, nullable=False)
    
    # Информация
    year = Column(Integer, nullable=False)
    category = Column(String(100), nullable=True)
    status = Column(String(50), default="active")  # active, updated, draft, obsolete
    
    # Файл
    file_name = Column(String(255), nullable=True)
    file_path = Column(String(500), nullable=True)
    pages = Column(Integer, nullable=True)
    
    # Даты
    effective_date = Column(DateTime(timezone=True), nullable=True)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    
    # Метаданные
    description = Column(Text, nullable=True)
    related_regulations = Column(JSON, nullable=True)  # Связанные документы
