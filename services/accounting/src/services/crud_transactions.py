"""CRUD-операции для финансовых проводок."""
import uuid
from datetime import date
from decimal import Decimal
from typing import Sequence

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.exc import IntegrityError

from src.models import Transaction, TransactionStatus
from src.schemas import TransactionCreate, TransactionUpdate


async def get_transaction(
    db: AsyncSession, txn_id: uuid.UUID
) -> Transaction | None:
    return await db.get(Transaction, txn_id)


async def list_transactions(
    db: AsyncSession,
    transaction_type: str | None = None,
    status: str | None = None,
    item_id: uuid.UUID | None = None,
    counterparty_id: uuid.UUID | None = None,
    date_from: date | None = None,
    date_to: date | None = None,
    offset: int = 0,
    limit: int = 50,
) -> tuple[Sequence[Transaction], int]:
    query = select(Transaction)
    count_query = select(func.count()).select_from(Transaction)

    if transaction_type:
        query = query.where(Transaction.transaction_type == transaction_type)
        count_query = count_query.where(Transaction.transaction_type == transaction_type)
    if status:
        query = query.where(Transaction.status == status)
        count_query = count_query.where(Transaction.status == status)
    if item_id:
        query = query.where(Transaction.item_id == item_id)
        count_query = count_query.where(Transaction.item_id == item_id)
    if counterparty_id:
        query = query.where(Transaction.counterparty_id == counterparty_id)
        count_query = count_query.where(Transaction.counterparty_id == counterparty_id)
    if date_from:
        query = query.where(Transaction.transaction_date >= date_from)
        count_query = count_query.where(Transaction.transaction_date >= date_from)
    if date_to:
        query = query.where(Transaction.transaction_date <= date_to)
        count_query = count_query.where(Transaction.transaction_date <= date_to)

    query = query.order_by(Transaction.transaction_date.desc()).offset(offset).limit(limit)

    total = (await db.execute(count_query)).scalar() or 0
    result = await db.execute(query)
    return result.scalars().all(), total


async def create_transaction(
    db: AsyncSession, data: TransactionCreate
) -> Transaction:
    txn = Transaction(**data.model_dump(), status=TransactionStatus.DRAFT)
    db.add(txn)
    try:
        await db.flush()
        await db.refresh(txn)
    except IntegrityError:
        await db.rollback()
        raise ValueError("Ошибка при создании проводки")
    return txn


async def update_transaction(
    db: AsyncSession, txn_id: uuid.UUID, data: TransactionUpdate
) -> Transaction | None:
    txn = await get_transaction(db, txn_id)
    if not txn:
        return None

    # Нельзя менять подтверждённые проводки
    if txn.status == TransactionStatus.CONFIRMED:
        raise ValueError("Нельзя изменить подтверждённую проводку")

    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(txn, key, value)

    try:
        await db.flush()
        await db.refresh(txn)
    except IntegrityError:
        await db.rollback()
        raise ValueError("Ошибка при обновлении проводки")
    return txn


async def confirm_transaction(
    db: AsyncSession, txn_id: uuid.UUID
) -> Transaction | None:
    txn = await get_transaction(db, txn_id)
    if not txn:
        return None
    if txn.status == TransactionStatus.CONFIRMED:
        raise ValueError("Проводка уже подтверждена")
    txn.status = TransactionStatus.CONFIRMED
    await db.flush()
    await db.refresh(txn)
    return txn


async def cancel_transaction(
    db: AsyncSession, txn_id: uuid.UUID
) -> Transaction | None:
    txn = await get_transaction(db, txn_id)
    if not txn:
        return None
    if txn.status == TransactionStatus.CONFIRMED:
        raise ValueError("Нельзя отменить подтверждённую проводку")
    txn.status = TransactionStatus.CANCELLED
    await db.flush()
    await db.refresh(txn)
    return txn


async def delete_transaction(
    db: AsyncSession, txn_id: uuid.UUID
) -> bool:
    txn = await get_transaction(db, txn_id)
    if not txn:
        return False
    if txn.status == TransactionStatus.CONFIRMED:
        raise ValueError("Нельзя удалить подтверждённую проводку")
    await db.delete(txn)
    await db.flush()
    return True


async def get_totals_by_period(
    db: AsyncSession,
    date_from: date,
    date_to: date,
) -> dict[str, Decimal]:
    """Сумма доходов и расходов за период."""
    income_query = select(func.sum(Transaction.amount)).where(
        Transaction.transaction_type == "income",
        Transaction.status == TransactionStatus.CONFIRMED,
        Transaction.transaction_date.between(date_from, date_to),
    )
    expense_query = select(func.sum(Transaction.amount)).where(
        Transaction.transaction_type == "expense",
        Transaction.status == TransactionStatus.CONFIRMED,
        Transaction.transaction_date.between(date_from, date_to),
    )

    income_result = await db.execute(income_query)
    expense_result = await db.execute(expense_query)

    return {
        "total_income": income_result.scalar() or Decimal("0"),
        "total_expense": expense_result.scalar() or Decimal("0"),
    }
