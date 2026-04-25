"""API роуты для статей доходов/расходов."""
import uuid

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from src.database import get_db
from src.schemas import (
    IncomeExpenseItemCreate,
    IncomeExpenseItemUpdate,
    IncomeExpenseItemResponse,
    ListResponse,
)
from src.services import crud_items

router = APIRouter(prefix="/items", tags=["Income/Expense Items"])


@router.get("", response_model=ListResponse)
async def list_items_endpoint(
    item_type: str | None = Query(None, description="Тип: income/expense/transfer"),
    is_active: bool | None = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
):
    offset = (page - 1) * page_size
    items, total = await crud_items.list_items(
        db, item_type=item_type, is_active=is_active, offset=offset, limit=page_size
    )
    return ListResponse(
        items=[IncomeExpenseItemResponse.model_validate(i) for i in items],
        total=total,
        page=page,
        page_size=page_size,
        has_next=(offset + page_size) < total,
    )


@router.get("/{item_id}", response_model=IncomeExpenseItemResponse)
async def get_item_endpoint(
    item_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
):
    item = await crud_items.get_item(db, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Статья не найдена")
    return IncomeExpenseItemResponse.model_validate(item)


@router.post("", response_model=IncomeExpenseItemResponse, status_code=201)
async def create_item_endpoint(
    data: IncomeExpenseItemCreate,
    db: AsyncSession = Depends(get_db),
):
    try:
        item = await crud_items.create_item(db, data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return IncomeExpenseItemResponse.model_validate(item)


@router.patch("/{item_id}", response_model=IncomeExpenseItemResponse)
async def update_item_endpoint(
    item_id: uuid.UUID,
    data: IncomeExpenseItemUpdate,
    db: AsyncSession = Depends(get_db),
):
    try:
        item = await crud_items.update_item(db, item_id, data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    if not item:
        raise HTTPException(status_code=404, detail="Статья не найдена")
    return IncomeExpenseItemResponse.model_validate(item)


@router.delete("/{item_id}", status_code=204)
async def delete_item_endpoint(
    item_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
):
    deleted = await crud_items.delete_item(db, item_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Статья не найдена")
