"""API роуты для отчётов."""
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from src.database import get_db
from src.schemas import ProfitLossReport, CashFlowReport, BalanceReport
from src.services import reports

router = APIRouter(prefix="/reports", tags=["Reports"])


@router.get("/pnl", response_model=ProfitLossReport)
async def get_pnl_report(
    date_from: str = Query(..., description="YYYY-MM-DD"),
    date_to: str = Query(..., description="YYYY-MM-DD"),
    item_type: str | None = Query(None, description="income/expense"),
    db: AsyncSession = Depends(get_db),
):
    """Отчёт о прибылях и убытках (P&L)."""
    try:
        df = date.fromisoformat(date_from)
        dt = date.fromisoformat(date_to)
    except ValueError:
        raise HTTPException(status_code=400, detail="Неверный формат даты. Используйте YYYY-MM-DD")

    return await reports.generate_pnl_report(db, df, dt, item_type=item_type)


@router.get("/cashflow", response_model=CashFlowReport)
async def get_cashflow_report(
    date_from: str = Query(..., description="YYYY-MM-DD"),
    date_to: str = Query(..., description="YYYY-MM-DD"),
    opening_balance: float = Query(0, description="Начальный остаток"),
    db: AsyncSession = Depends(get_db),
):
    """Отчёт о движении денежных средств (Cash Flow)."""
    from decimal import Decimal

    try:
        df = date.fromisoformat(date_from)
        dt = date.fromisoformat(date_to)
    except ValueError:
        raise HTTPException(status_code=400, detail="Неверный формат даты. Используйте YYYY-MM-DD")

    return await reports.generate_cashflow_report(
        db, df, dt, opening_balance=Decimal(str(opening_balance))
    )


@router.get("/balance", response_model=BalanceReport)
async def get_balance_report(
    as_of_date: str = Query(..., description="YYYY-MM-DD"),
    db: AsyncSession = Depends(get_db),
):
    """Балансовый отчёт."""
    try:
        ad = date.fromisoformat(as_of_date)
    except ValueError:
        raise HTTPException(status_code=400, detail="Неверный формат даты. Используйте YYYY-MM-DD")

    return await reports.generate_balance_report(db, ad)
