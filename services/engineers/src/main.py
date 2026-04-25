from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from src.config import settings
from src.database import engine, Base
from src.api.routes import router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup - создаем таблицы
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    yield

    # Shutdown
    await engine.dispose()


app = FastAPI(
    title=settings.APP_NAME,
    description="Service for managing engineers and their task plans",
    version=settings.APP_VERSION,
    lifespan=lifespan
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:80", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routes
app.include_router(router, prefix="/api", tags=["engineers"])


@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "service": "engineers-service",
        "version": settings.APP_VERSION
    }


@app.get("/")
async def root():
    return {
        "message": "AriseLit Engineers Service API",
        "docs": "/docs",
        "health": "/health"
    }
