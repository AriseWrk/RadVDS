from sqlalchemy import Column, String, Integer, Boolean, DateTime, ForeignKey, Text, Float
from sqlalchemy.sql import func
from src.database import Base


class Engineer(Base):
    __tablename__ = "engineers"

    id = Column(String(36), primary_key=True, index=True)
    user_id = Column(String(36), unique=True, nullable=False, index=True)
    
    # ФИО
    last_name = Column(String(100), nullable=False)
    first_name = Column(String(100), nullable=False)
    middle_name = Column(String(100), nullable=True)
    
    # Должность и подразделение
    position = Column(String(100), nullable=False)
    department = Column(String(100), nullable=False)
    specialization = Column(String(100), nullable=True)
    
    # Контакты
    email = Column(String(255), nullable=False, unique=True)
    phone_work = Column(String(50), nullable=True)
    phone_personal = Column(String(50), nullable=True)
    
    # Статус
    is_active = Column(Boolean, default=True)
    hire_date = Column(String(10), nullable=True)
    
    # Статистика (вычисляемые поля, обновляются триггерами/приложением)
    total_tasks = Column(Integer, default=0)
    completed_tasks = Column(Integer, default=0)
    in_progress_tasks = Column(Integer, default=0)
    overdue_tasks = Column(Integer, default=0)
    completion_rate = Column(Integer, default=0)  # Процент
    
    created_at = Column(String(30), default=func.now())
    updated_at = Column(String(30), default=func.now(), onupdate=func.now())


class EngineerTask(Base):
    __tablename__ = "engineer_tasks"

    id = Column(String(36), primary_key=True, index=True)
    engineer_id = Column(String(36), ForeignKey("engineers.id"), nullable=False, index=True)
    
    # Основные поля
    task_number = Column(String(50), nullable=False)
    task_name = Column(String(255), nullable=False)
    task_description = Column(Text, nullable=True)
    
    # Даты
    planned_start = Column(String(10), nullable=False)
    planned_end = Column(String(10), nullable=False)
    actual_start = Column(String(10), nullable=True)
    actual_end = Column(String(10), nullable=True)
    
    # Параметры
    status = Column(String(20), nullable=False, default="pending")  # completed, in_progress, pending, overdue, cancelled
    priority = Column(String(20), nullable=False, default="medium")  # high, medium, low
    progress = Column(Integer, default=0)  # Процент выполнения
    
    # Ответственные
    assigned_by = Column(String(100), nullable=True)
    responsible_person = Column(String(100), nullable=True)
    
    # Метрики
    estimated_hours = Column(Float, default=0)
    actual_hours = Column(Float, nullable=True)
    
    # Категория
    category = Column(String(100), nullable=True)
    department = Column(String(100), nullable=True)
    
    created_at = Column(String(30), default=func.now())
    updated_at = Column(String(30), default=func.now(), onupdate=func.now())
