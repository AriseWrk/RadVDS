"""API роуты для бюджетов."""
import uuid

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from src.database import get_db
from src.schemas import (
    BudgetCreate,
    BudgetUpdate,
    BudgetResponse,
    ListResponse,
)
from src.services import crud_budgets

router = APIRouter(prefix="/budgets", tags=["Budgets"])


@router.get("", response_model=ListResponse)
async def list_budgets_endpoint(
    status: str | None = Query(None, description="draft/active/closed"),
    item_id: uuid.UUID | None = Query(None),
    period_start: str | None = Query(None, description="YYYY-MM-DD"),
    period_end: str | None = Query(None, description="YYYY-MM-DD"),
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
):
    from datetime import date as date_type

    offset = (page - 1) * page_size
    ps = date_type.fromisoformat(period_start) if period_start else None
    pe = date_type.fromisoformat(period_end) if period_end else None

    budgets, total = await crud_budgets.list_budgets(
        db,
        status=status,
        item_id=item_id,
        period_start=ps,
        period_end=pe,
        offset=offset,
        limit=page_size,
    )

    # Пересчитать фактические суммы
    for budget in budgets:
        await crud_budgets.recalculate_budget(db, budget)

    return ListResponse(
        items=[BudgetResponse.model_validate(b) for b in budgets],
        total=total,
        page=page,
        page_size=page_size,
        has_next=(offset + page_size) < total,
    )


@router.get("/{budget_id}", response_model=BudgetResponse)
async def get_budget_endpoint(
    budget_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
):
    budget = await crud_budgets.get_budget(db, budget_id)
    if not budget:
        raise HTTPException(status_code=404, detail="Бюджет не найден")
    await crud_budgets.recalculate_budget(db, budget)
    return BudgetResponse.model_validate(budget)


@router.post("", response_model=BudgetResponse, status_code=201)
async def create_budget_endpoint(
    data: BudgetCreate,
    db: AsyncSession = Depends(get_db),
):
    try:
        budget = await crud_budgets.create_budget(db, data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return BudgetResponse.model_validate(budget)


@router.patch("/{budget_id}", response_model=BudgetResponse)
async def update_budget_endpoint(
    budget_id: uuid.UUID,
    data: BudgetUpdate,
    db: AsyncSession = Depends(get_db),
):
    try:
        budget = await crud_budgets.update_budget(db, budget_id, data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    if not budget:
        raise HTTPException(status_code=404, detail="Бюджет не найден")
    return BudgetResponse.model_validate(budget)


@router.post("/{budget_id}/activate", response_model=BudgetResponse)
async def activate_budget_endpoint(
    budget_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
):
    try:
        budget = await crud_budgets.activate_budget(db, budget_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    if not budget:
        raise HTTPException(status_code=404, detail="Бюджет не найден")
    return BudgetResponse.model_validate(budget)


@router.post("/{budget_id}/close", response_model=BudgetResponse)
async def close_budget_endpoint(
    budget_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
):
    try:
        budget = await crud_budgets.close_budget(db, budget_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    if not budget:
        raise HTTPException(status_code=404, detail="Бюджет не найден")
    return BudgetResponse.model_validate(budget)


@router.delete("/{budget_id}", status_code=204)
async def delete_budget_endpoint(
    budget_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
):
    try:
        deleted = await crud_budgets.delete_budget(db, budget_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    if not deleted:
        raise HTTPException(status_code=404, detail="Бюджет не найден")
