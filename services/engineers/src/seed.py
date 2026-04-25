"""
Seed script для заполнения базы данных инженерами и заданиями
Запуск: python src/seed.py
"""
import asyncio
import uuid
from datetime import datetime, timedelta
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from src.database import Base
from src.models import Engineer, EngineerTask

# Настройка подключения (из .env или по умолчанию)
DATABASE_URL = "postgresql+asyncpg://arise_admin:secure_password_123@postgres:5432/arise_db"

engine = create_async_engine(DATABASE_URL)
async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


ENGINEERS_DATA = [
    {
        "last_name": "Иванов",
        "first_name": "Алексей",
        "middle_name": "Петрович",
        "position": "Инженер-электрик",
        "department": "Электроцех",
        "specialization": "Силовые установки",
        "email": "ivanov@arise.com",
        "phone_work": "+7-495-100-01",
    },
    {
        "last_name": "Петров",
        "first_name": "Дмитрий",
        "middle_name": "Сергеевич",
        "position": "Инженер-механик",
        "department": "Мехцех",
        "specialization": "Насосное оборудование",
        "email": "petrov@arise.com",
        "phone_work": "+7-495-100-02",
    },
    {
        "last_name": "Сидоров",
        "first_name": "Андрей",
        "middle_name": "Иванович",
        "position": "Инженер КИПиА",
        "department": "Цех КИПиА",
        "specialization": "Автоматизация",
        "email": "sidorov@arise.com",
        "phone_work": "+7-495-100-03",
    },
    {
        "last_name": "Козлов",
        "first_name": "Михаил",
        "middle_name": "Андреевич",
        "position": "Инженер-теплотехник",
        "department": "Теплоцех",
        "specialization": "Котельное оборудование",
        "email": "kozlov@arise.com",
        "phone_work": "+7-495-100-04",
    },
    {
        "last_name": "Новиков",
        "first_name": "Сергей",
        "middle_name": "Владимирович",
        "position": "Инженер-энергетик",
        "department": "Энергоцех",
        "specialization": "Электроснабжение",
        "email": "novikov@arise.com",
        "phone_work": "+7-495-100-05",
    },
    {
        "last_name": "Морозов",
        "first_name": "Виктор",
        "middle_name": "Николаевич",
        "position": "Инженер-строитель",
        "department": "Строительный цех",
        "specialization": "Несущие конструкции",
        "email": "morozov@arise.com",
        "phone_work": "+7-495-100-06",
    },
    {
        "last_name": "Волков",
        "first_name": "Игорь",
        "middle_name": "Александрович",
        "position": "Инженер-электроник",
        "department": "Цех электроники",
        "specialization": "Слаботочные системы",
        "email": "volkov@arise.com",
        "phone_work": "+7-495-100-07",
    },
    {
        "last_name": "Лебедев",
        "first_name": "Павел",
        "middle_name": "Дмитриевич",
        "position": "Инженер по охране труда",
        "department": "Отдел ОТ",
        "specialization": "Промышленная безопасность",
        "email": "lebedev@arise.com",
        "phone_work": "+7-495-100-08",
    },
]


TASK_TEMPLATES = [
    {
        "task_name": "ТО трансформатора ТМ-1000",
        "category": "ТО",
        "estimated_hours": 8,
        "priority": "high",
    },
    {
        "task_name": "Замена подшипников насоса Н-101",
        "category": "Ремонт",
        "estimated_hours": 4,
        "priority": "high",
    },
    {
        "task_name": "Калибровка датчиков давления",
        "category": "ТО",
        "estimated_hours": 3,
        "priority": "medium",
    },
    {
        "task_name": "Ревизия задвижки Ду200",
        "category": "ТО",
        "estimated_hours": 6,
        "priority": "medium",
    },
    {
        "task_name": "Монтаж щита управления ЩУ-01",
        "category": "Монтаж",
        "estimated_hours": 12,
        "priority": "high",
    },
    {
        "task_name": "Проверка заземляющих устройств",
        "category": "ТО",
        "estimated_hours": 4,
        "priority": "medium",
    },
    {
        "task_name": "Замена ТЭНов в котле КВ-500",
        "category": "Ремонт",
        "estimated_hours": 6,
        "priority": "high",
    },
    {
        "task_name": "Настройка ПЛК контроллера",
        "category": "Наладка",
        "estimated_hours": 8,
        "priority": "medium",
    },
    {
        "task_name": "Протяжка силовых соединений",
        "category": "ТО",
        "estimated_hours": 5,
        "priority": "low",
    },
    {
        "task_name": "Диагностика кабельной линии",
        "category": "Диагностика",
        "estimated_hours": 4,
        "priority": "medium",
    },
    {
        "task_name": "Замена масла в редукторе Р-200",
        "category": "ТО",
        "estimated_hours": 2,
        "priority": "low",
    },
    {
        "task_name": "Поверка манометров",
        "category": "Поверка",
        "estimated_hours": 3,
        "priority": "low",
    },
    {
        "task_name": "Устранение вибрации вентилятора В-3",
        "category": "Ремонт",
        "estimated_hours": 5,
        "priority": "high",
    },
    {
        "task_name": "Обслуживание ИБП",
        "category": "ТО",
        "estimated_hours": 3,
        "priority": "medium",
    },
    {
        "task_name": "Монтаж системы видеонаблюдения",
        "category": "Монтаж",
        "estimated_hours": 16,
        "priority": "medium",
    },
]


async def seed():
    async with async_session() as session:
        engineers = []
        for i, eng_data in enumerate(ENGINEERS_DATA):
            eng_id = str(uuid.uuid4())
            engineer = Engineer(
                id=eng_id,
                user_id=str(uuid.uuid4()),
                hire_date="2024-01-15",
                is_active=True,
                total_tasks=0,
                completed_tasks=0,
                in_progress_tasks=0,
                overdue_tasks=0,
                completion_rate=0,
                **eng_data,
            )
            session.add(engineer)
            engineers.append(engineer)

        await session.flush()

        # Создаём задания для каждого инженера
        now = datetime.now()
        for eng_idx, engineer in enumerate(engineers):
            # 5-7 заданий на инженера
            num_tasks = 5 + (eng_idx % 3)
            task_indices = list(range(eng_idx * 2, eng_idx * 2 + num_tasks))
            # Оборачиваем если вышли за пределы
            task_indices = [idx % len(TASK_TEMPLATES) for idx in task_indices]

            for task_idx, tmpl_idx in enumerate(task_indices):
                tmpl = TASK_TEMPLATES[tmpl_idx]

                # Даты
                planned_start = now + timedelta(days=task_idx * 3 - 5)
                planned_end = planned_start + timedelta(days=tmpl["estimated_hours"] // 2 + 1)

                # Статусы
                if task_idx < 2:
                    status = "completed"
                    actual_start = planned_start
                    actual_end = planned_start + timedelta(hours=tmpl["estimated_hours"] * 0.9)
                    progress = 100
                elif task_idx == 2:
                    status = "in_progress"
                    actual_start = planned_start
                    actual_end = None
                    progress = 60
                elif task_idx == 3:
                    status = "overdue"
                    actual_start = None
                    actual_end = None
                    progress = 30
                else:
                    status = "pending"
                    actual_start = None
                    actual_end = None
                    progress = 0

                task = EngineerTask(
                    id=str(uuid.uuid4()),
                    engineer_id=engineer.id,
                    task_number=f"ТЗ-{eng_idx+1:02d}/{task_idx+1:02d}",
                    task_name=tmpl["task_name"],
                    task_description=f"Плановое задание по категории {tmpl['category']}",
                    planned_start=planned_start.strftime("%Y-%m-%d"),
                    planned_end=planned_end.strftime("%Y-%m-%d"),
                    actual_start=actual_start.strftime("%Y-%m-%d") if actual_start else None,
                    actual_end=actual_end.strftime("%Y-%m-%d") if actual_end else None,
                    status=status,
                    priority=tmpl["priority"],
                    progress=progress,
                    estimated_hours=tmpl["estimated_hours"],
                    actual_hours=tmpl["estimated_hours"] * 0.9 if status == "completed" else None,
                    category=tmpl["category"],
                    department=engineer.department,
                    assigned_by="Начальник цеха",
                    responsible_person=f"{engineer.last_name} {engineer.first_name[0]}.",
                )
                session.add(task)

            # Обновляем статистику
            completed = sum(1 for t in task_indices if t < 2)
            in_progress = sum(1 for t in task_indices if t == 2)
            overdue = sum(1 for t in task_indices if t == 3)

            engineer.total_tasks = len(task_indices)
            engineer.completed_tasks = completed
            engineer.in_progress_tasks = in_progress
            engineer.overdue_tasks = overdue
            engineer.completion_rate = round((completed / len(task_indices) * 100))

        await session.commit()
        print(f"✅ Seed completed: {len(engineers)} engineers, {sum(len(range(e_idx*2, e_idx*2+5+(e_idx%3))) % len(TASK_TEMPLATES) for e_idx in range(len(engineers)))} tasks")


if __name__ == "__main__":
    asyncio.run(seed())
