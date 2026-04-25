"""API роуты для финансовых проводок."""
import uuid

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from src.database import get_db
from src.schemas import (
    TransactionCreate,
    TransactionUpdate,
    TransactionResponse,
    ListResponse,
)
from src.services import crud_transactions

router = APIRouter(prefix="/transactions", tags=["Transactions"])


@router.get("", response_model=ListResponse)
async def list_transactions_endpoint(
    transaction_type: str | None = Query(None, description="income/expense/transfer"),
    status: str | None = Query(None, description="draft/pending/confirmed/cancelled"),
    item_id: uuid.UUID | None = Query(None),
    counterparty_id: uuid.UUID | None = Query(None),
    date_from: str | None = Query(None, description="YYYY-MM-DD"),
    date_to: str | None = Query(None, description="YYYY-MM-DD"),
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
):
    from datetime import date as date_type

    offset = (page - 1) * page_size
    df = date_type.fromisoformat(date_from) if date_from else None
    dt = date_type.fromisoformat(date_to) if date_to else None

    txns, total = await crud_transactions.list_transactions(
        db,
        transaction_type=transaction_type,
        status=status,
        item_id=item_id,
        counterparty_id=counterparty_id,
        date_from=df,
        date_to=dt,
        offset=offset,
        limit=page_size,
    )
    return ListResponse(
        items=[TransactionResponse.model_validate(t) for t in txns],
        total=total,
        page=page,
        page_size=page_size,
        has_next=(offset + page_size) < total,
    )


@router.get("/{txn_id}", response_model=TransactionResponse)
async def get_transaction_endpoint(
    txn_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
):
    txn = await crud_transactions.get_transaction(db, txn_id)
    if not txn:
        raise HTTPException(status_code=404, detail="Проводка не найдена")
    return TransactionResponse.model_validate(txn)


@router.post("", response_model=TransactionResponse, status_code=201)
async def create_transaction_endpoint(
    data: TransactionCreate,
    db: AsyncSession = Depends(get_db),
):
    try:
        txn = await crud_transactions.create_transaction(db, data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return TransactionResponse.model_validate(txn)


@router.patch("/{txn_id}", response_model=TransactionResponse)
async def update_transaction_endpoint(
    txn_id: uuid.UUID,
    data: TransactionUpdate,
    db: AsyncSession = Depends(get_db),
):
    try:
        txn = await crud_transactions.update_transaction(db, txn_id, data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    if not txn:
        raise HTTPException(status_code=404, detail="Проводка не найдена")
    return TransactionResponse.model_validate(txn)


@router.post("/{txn_id}/confirm", response_model=TransactionResponse)
async def confirm_transaction_endpoint(
    txn_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
):
    try:
        txn = await crud_transactions.confirm_transaction(db, txn_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    if not txn:
        raise HTTPException(status_code=404, detail="Проводка не найдена")
    return TransactionResponse.model_validate(txn)


@router.post("/{txn_id}/cancel", response_model=TransactionResponse)
async def cancel_transaction_endpoint(
    txn_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
):
    try:
        txn = await crud_transactions.cancel_transaction(db, txn_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    if not txn:
        raise HTTPException(status_code=404, detail="Проводка не найдена")
    return TransactionResponse.model_validate(txn)


@router.delete("/{txn_id}", status_code=204)
async def delete_transaction_endpoint(
    txn_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
):
    try:
        deleted = await crud_transactions.delete_transaction(db, txn_id)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    if not deleted:
        raise HTTPException(status_code=404, detail="Проводка не найдена")
