# Модуль "Проектировщик" — AriseLit

Модуль для управления проектами слаботочных систем и интеграции с AutoCAD.

## 📋 Функционал

### Главный дашборд

Главная страница модуля содержит 5 основных разделов:

1. **Мои проекты** — Все проекты, которые ведет проектировщик
2. **Проекты в разработке** — Активные проекты в работе
3. **Архив проектов** — Завершенные и архивированные проекты
4. **Скрипты AutoCAD** — Библиотека скриптов для автоматизации проектирования
5. **Своды правил** — Актуальные СП и ГОСТ на 2026 год

### Управление проектами

- Создание и редактирование проектов
- Отслеживание прогресса выполнения
- Управление CAD-файлами (DWG, DXF)
- Система задач в рамках проектов
- Версионирование проектов

### Интеграция с AutoCAD

- Хранение файлов AutoCAD в централизованном хранилище
- Просмотр и управление чертежами
- Библиотека скриптов автоматизации (LSP)
- Версионирование файлов

## 🏗️ Архитектура

### Frontend

- **Расположение**: `frontend/auth-ui/src/pages/dashboards/DesignerDashboard.tsx`
- **Технологии**: React 19, TypeScript, Tailwind CSS
- **Маршрут**: `/dashboard/designer`

### Backend

- **Расположение**: `services/designer/`
- **Технологии**: Python, FastAPI, SQLAlchemy, PostgreSQL
- **Порт**: 8003

### API Gateway

- **Маршрут**: `/api/designer/*` → `http://designer-service:8003/api/v1/*`

## 📁 Структура файлов

```
services/designer/
├── src/
│   ├── main.py           # Точка входа FastAPI
│   ├── config.py         # Настройки сервиса
│   ├── database.py       # Подключение к БД
│   ├── models.py         # SQLAlchemy модели
│   ├── schemas.py        # Pydantic схемы
│   ├── crud.py           # CRUD операции
│   └── api/
│       ├── __init__.py
│       └── router.py     # API маршруты
├── Dockerfile
├── requirements.txt
└── README.md
```

## 🔌 API Endpoints

### Проекты

| Метод | Endpoint | Описание |
|-------|----------|----------|
| `GET` | `/api/designer/projects` | Список проектов |
| `GET` | `/api/designer/projects/{id}` | Детали проекта |
| `POST` | `/api/designer/projects` | Создание проекта |
| `PATCH` | `/api/designer/projects/{id}` | Обновление проекта |
| `DELETE` | `/api/designer/projects/{id}` | Удаление проекта |

### Файлы AutoCAD

| Метод | Endpoint | Описание |
|-------|----------|----------|
| `GET` | `/api/designer/projects/{id}/files` | Список CAD файлов |
| `POST` | `/api/designer/projects/{id}/files` | Загрузка файла |

### Задачи

| Метод | Endpoint | Описание |
|-------|----------|----------|
| `GET` | `/api/designer/projects/{id}/tasks` | Список задач |
| `POST` | `/api/designer/projects/{id}/tasks` | Создание задачи |

### Скрипты AutoCAD

| Метод | Endpoint | Описание |
|-------|----------|----------|
| `GET` | `/api/designer/scripts` | Список скриптов |
| `POST` | `/api/designer/scripts` | Загрузка скрипта |

### Нормативные документы

| Метод | Endpoint | Описание |
|-------|----------|----------|
| `GET` | `/api/designer/regulations` | Список документов |
| `POST` | `/api/designer/regulations` | Добавление документа |

## 🚀 Запуск

### Локальный запуск

```bash
# Перейти в директорию сервиса
cd services/designer

# Создать виртуальное окружение
python -m venv .venv
.venv\Scripts\activate  # Windows
source .venv/bin/activate  # Linux/Mac

# Установить зависимости
pip install -r requirements.txt

# Запустить сервис
uvicorn src.main:app --host 0.0.0.0 --port 8003 --reload
```

### Docker

```bash
# Запуск через docker-compose
docker-compose up -d designer-service

# Проверить статус
docker-compose ps designer-service
```

## 🗄️ База данных

Сервис использует PostgreSQL. При первом запуске автоматически создаются следующие таблицы:

- `projects` — Проекты
- `cad_files` — Файлы AutoCAD
- `tasks` — Задачи
- `project_versions` — Версии проектов
- `autocad_scripts` — Скрипты AutoCAD
- `regulations` — Нормативные документы

## 🔐 Безопасность

- Все API endpoints защищены аутентификацией через API Gateway
- Авторизация на основе JWT токенов
- Разделение доступа по владельцу проекта

## 📦 Переменные окружения

| Переменная | Описание | По умолчанию |
|------------|----------|--------------|
| `DATABASE_URL` | URL подключения к БД | `postgresql+asyncpg://...` |
| `CAD_FILES_DIR` | Директория для CAD файлов | `/app/cad_files` |
| `MAX_FILE_SIZE_MB` | Максимальный размер файла | `100` |
| `AUTOCAD_SERVER_URL` | URL сервера AutoCAD | `http://autocad:8080` |

## 🎨 Типы проектов

Модуль поддерживает следующие типы слаботочных систем:

- Видеонаблюдение
- СКУД (Системы контроля доступа)
- ОПС (Охранно-пожарная сигнализация)
- СКС (Структурированные кабельные системы)
- Диспетчеризация
- Умный дом

## 📝 Статусы проектов

- `draft` — Черновик
- `in_progress` — В разработке
- `active` — Активный
- `completed` — Завершен
- `archived` — Архивирован

---

© 2026 RADONEZH.DEV — Модуль проектировщика слаботочных систем
