"""CRUD-операции для бюджетов."""
import uuid
from datetime import date
from decimal import Decimal
from typing import Sequence

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.exc import IntegrityError

from src.models import Budget, BudgetStatus, Transaction, TransactionStatus
from src.schemas import BudgetCreate, BudgetUpdate


async def get_budget(db: AsyncSession, budget_id: uuid.UUID) -> Budget | None:
    return await db.get(Budget, budget_id)


async def list_budgets(
    db: AsyncSession,
    status: str | None = None,
    item_id: uuid.UUID | None = None,
    period_start: date | None = None,
    period_end: date | None = None,
    offset: int = 0,
    limit: int = 50,
) -> tuple[Sequence[Budget], int]:
    query = select(Budget)
    count_query = select(func.count()).select_from(Budget)

    if status:
        query = query.where(Budget.status == status)
        count_query = count_query.where(Budget.status == status)
    if item_id:
        query = query.where(Budget.item_id == item_id)
        count_query = count_query.where(Budget.item_id == item_id)
    if period_start:
        query = query.where(Budget.period_end >= period_start)
        count_query = count_query.where(Budget.period_end >= period_start)
    if period_end:
        query = query.where(Budget.period_start <= period_end)
        count_query = count_query.where(Budget.period_start <= period_end)

    query = query.order_by(Budget.period_start.desc()).offset(offset).limit(limit)

    total = (await db.execute(count_query)).scalar() or 0
    result = await db.execute(query)
    return result.scalars().all(), total


async def recalculate_budget(db: AsyncSession, budget: Budget) -> Decimal:
    """Пересчитать фактическую сумму по бюджету."""
    total_query = select(func.sum(Transaction.amount)).where(
        Transaction.item_id == budget.item_id,
        Transaction.transaction_date.between(budget.period_start, budget.period_end),
        Transaction.status == TransactionStatus.CONFIRMED,
    )
    result = await db.execute(total_query)
    actual = result.scalar() or Decimal("0")
    budget.actual_amount = actual
    await db.flush()
    await db.refresh(budget)
    return actual


async def create_budget(
    db: AsyncSession, data: BudgetCreate
) -> Budget:
    budget = Budget(**data.model_dump(), status=BudgetStatus.DRAFT)
    db.add(budget)
    try:
        await db.flush()
        await db.refresh(budget)
    except IntegrityError:
        await db.rollback()
        raise ValueError("Ошибка при создании бюджета")
    return budget


async def update_budget(
    db: AsyncSession, budget_id: uuid.UUID, data: BudgetUpdate
) -> Budget | None:
    budget = await get_budget(db, budget_id)
    if not budget:
        return None

    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(budget, key, value)

    try:
        await db.flush()
        await db.refresh(budget)
    except IntegrityError:
        await db.rollback()
        raise ValueError("Ошибка при обновлении бюджета")
    return budget


async def activate_budget(
    db: AsyncSession, budget_id: uuid.UUID
) -> Budget | None:
    budget = await get_budget(db, budget_id)
    if not budget:
        return None
    if budget.status != BudgetStatus.DRAFT:
        raise ValueError("Можно активировать только бюджет в статусе черновика")
    budget.status = BudgetStatus.ACTIVE
    await db.flush()
    await db.refresh(budget)
    return budget


async def close_budget(
    db: AsyncSession, budget_id: uuid.UUID
) -> Budget | None:
    budget = await get_budget(db, budget_id)
    if not budget:
        return None
    budget.status = BudgetStatus.CLOSED
    await db.flush()
    await db.refresh(budget)
    return budget


async def delete_budget(db: AsyncSession, budget_id: uuid.UUID) -> bool:
    budget = await get_budget(db, budget_id)
    if not budget:
        return False
    if budget.status == BudgetStatus.ACTIVE:
        raise ValueError("Нельзя удалить активный бюджет")
    await db.delete(budget)
    await db.flush()
    return True
