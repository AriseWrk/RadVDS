"""API роуты для контрагентов."""
import uuid

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from src.database import get_db
from src.schemas import (
    CounterpartyCreate,
    CounterpartyUpdate,
    CounterpartyResponse,
    ListResponse,
)
from src.services import crud_counterparties

router = APIRouter(prefix="/counterparties", tags=["Counterparties"])


@router.get("", response_model=ListResponse)
async def list_counterparties_endpoint(
    is_active: bool | None = Query(None),
    search: str | None = Query(None, description="Поиск по имени/ИНН"),
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
):
    offset = (page - 1) * page_size
    cps, total = await crud_counterparties.list_counterparties(
        db, is_active=is_active, search=search, offset=offset, limit=page_size
    )
    return ListResponse(
        items=[CounterpartyResponse.model_validate(c) for c in cps],
        total=total,
        page=page,
        page_size=page_size,
        has_next=(offset + page_size) < total,
    )


@router.get("/{cp_id}", response_model=CounterpartyResponse)
async def get_counterparty_endpoint(
    cp_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
):
    cp = await crud_counterparties.get_counterparty(db, cp_id)
    if not cp:
        raise HTTPException(status_code=404, detail="Контрагент не найден")
    return CounterpartyResponse.model_validate(cp)


@router.post("", response_model=CounterpartyResponse, status_code=201)
async def create_counterparty_endpoint(
    data: CounterpartyCreate,
    db: AsyncSession = Depends(get_db),
):
    try:
        cp = await crud_counterparties.create_counterparty(db, data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return CounterpartyResponse.model_validate(cp)


@router.patch("/{cp_id}", response_model=CounterpartyResponse)
async def update_counterparty_endpoint(
    cp_id: uuid.UUID,
    data: CounterpartyUpdate,
    db: AsyncSession = Depends(get_db),
):
    try:
        cp = await crud_counterparties.update_counterparty(db, cp_id, data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    if not cp:
        raise HTTPException(status_code=404, detail="Контрагент не найден")
    return CounterpartyResponse.model_validate(cp)


@router.delete("/{cp_id}", status_code=204)
async def delete_counterparty_endpoint(
    cp_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
):
    deleted = await crud_counterparties.delete_counterparty(db, cp_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Контрагент не найден")
