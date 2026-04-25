"""Главный роутер, объединяющий все эндпоинты."""
from fastapi import APIRouter

from src.api.items_routes import router as items_router
from src.api.counterparties_routes import router as counterparties_router
from src.api.transactions_routes import router as transactions_router
from src.api.documents_routes import router as documents_router
from src.api.budgets_routes import router as budgets_router
from src.api.reports_routes import router as reports_router
from src.api.onec_routes import router as onec_router

router = APIRouter()

router.include_router(items_router)
router.include_router(counterparties_router)
router.include_router(transactions_router)
router.include_router(documents_router)
router.include_router(budgets_router)
router.include_router(reports_router)
router.include_router(onec_router)
