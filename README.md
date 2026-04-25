# AriseLit Enterprise Platform

Полноценная enterprise-платформа с микросервисной архитектурой для фирмы.

## 🏗️ Архитектура

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (React)                     │
└───────────────────────┬─────────────────────────────────┘
                        │
┌───────────────────────▼─────────────────────────────────┐
│                  API Gateway (Node.js)                   │
└───┬────────────┬────────────┬────────────┬──────────────┘
    │            │            │            │
┌───▼───┐  ┌────▼────┐  ┌───▼───┐  ┌────▼────┐
│ Auth  │  │ Users   │  │Orders │  │ ...     │
│(Python│  │(Python) │  │(Node) │  │(Node)   │
│FastAPI)│  │         │  │       │  │         │
└───┬───┘  └────┬────┘  └───┬───┘  └────┬────┘
    │            │            │            │
┌───▼────────────▼────────────▼────────────▼────┐
│              Database Layer                    │
│  ┌──────────┐  ┌──────────┐  ┌──────────────┐ │
│  │PostgreSQL│  │  Redis   │  │   MongoDB    │ │
│  └──────────┘  └──────────┘  └──────────────┘ │
└────────────────────────────────────────────────┘
```

## 🚀 Стек технологий

### Backend
- **Python 3.13** + FastAPI (микросервисы)
- **Node.js 22** + Express/TypeScript (Gateway)
- **PostgreSQL 16** (основная БД)
- **Redis 7** (кэш, сессии, очереди)

### Frontend
- **React 19** + TypeScript
- **Tailwind CSS** (стилизация)
- **Vite** (сборка)

### Infrastructure
- **Docker** + Docker Compose
- **Nginx** (reverse proxy)
- **GitHub Actions** (CI/CD)

## 📁 Структура проекта

```
arise-lit/
├── services/           # Микросервисы
│   ├── auth/          # Auth сервис (Python FastAPI)
│   ├── users/         # Users сервис
│   └── ...
├── gateway/           # API Gateway
│   └── api-gateway/   # Node.js + TypeScript
├── frontend/          # Фронтенд приложения
│   └── auth-ui/       # UI для авторизации
├── shared/            # Общие ресурсы
├── docker/            # Docker конфигурации
│   ├── nginx/         # Nginx конфигурация
│   ├── postgres/      # PostgreSQL инициализация
│   └── redis/         # Redis конфигурация
├── tests/             # Интеграционные тесты
└── docs/              # Документация
```

## 🛠️ Начало работы

### Требования
- Docker Desktop >= 24.0
- Node.js >= 20.0
- Python >= 3.13
- VS Code с рекомендуемыми расширениями

### Быстрый старт

```bash
# Установка зависимостей
npm install

# Запуск всех сервисей
npm run dev

# Просмотр логой
npm run logs

# Остановка
npm run stop
```

## 🔐 Безопасность

- JWT authentication
- Rate limiting
- CORS protection
- SQL injection prevention
- XSS protection
- Helmet.js security headers

## 📝 Разработка

Каждый сервис разрабатывается независимо:

```bash
# Auth сервис
cd services/auth
pip install -r requirements.txt
uvicorn src.main:app --reload

# API Gateway
cd gateway/api-gateway
npm install
npm run dev

# Frontend
cd frontend/auth-ui
npm install
npm run dev
```

## 🧪 Тестирование

```bash
# Запуск всех тестов
npm test

# Тесты конкретного сервиса
cd services/auth
pytest

# Frontend тесты
cd frontend/auth-ui
npm test
```

## 📄 Лицензия

UNLICENSED - Все права защищены
