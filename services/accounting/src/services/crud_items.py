"""CRUD-операции для статей доходов/расходов."""
import uuid
from typing import Sequence

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.exc import IntegrityError

from src.models import IncomeExpenseItem
from src.schemas import IncomeExpenseItemCreate, IncomeExpenseItemUpdate


async def get_item(db: AsyncSession, item_id: uuid.UUID) -> IncomeExpenseItem | None:
    result = await db.get(IncomeExpenseItem, item_id)
    return result


async def list_items(
    db: AsyncSession,
    item_type: str | None = None,
    is_active: bool | None = None,
    offset: int = 0,
    limit: int = 50,
) -> tuple[Sequence[IncomeExpenseItem], int]:
    query = select(IncomeExpenseItem)
    count_query = select(func.count()).select_from(IncomeExpenseItem)

    if item_type:
        query = query.where(IncomeExpenseItem.item_type == item_type)
        count_query = count_query.where(IncomeExpenseItem.item_type == item_type)
    if is_active is not None:
        query = query.where(IncomeExpenseItem.is_active == is_active)
        count_query = count_query.where(IncomeExpenseItem.is_active == is_active)

    query = query.offset(offset).limit(limit).order_by(IncomeExpenseItem.name)

    total = (await db.execute(count_query)).scalar() or 0
    result = await db.execute(query)
    return result.scalars().all(), total


async def create_item(
    db: AsyncSession, data: IncomeExpenseItemCreate
) -> IncomeExpenseItem:
    item = IncomeExpenseItem(**data.model_dump())
    db.add(item)
    try:
        await db.flush()
        await db.refresh(item)
    except IntegrityError:
        await db.rollback()
        raise ValueError(f"Статья с кодом '{data.code}' уже существует")
    return item


async def update_item(
    db: AsyncSession, item_id: uuid.UUID, data: IncomeExpenseItemUpdate
) -> IncomeExpenseItem | None:
    item = await get_item(db, item_id)
    if not item:
        return None

    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(item, key, value)

    try:
        await db.flush()
        await db.refresh(item)
    except IntegrityError:
        await db.rollback()
        raise ValueError(f"Статья с кодом '{data.code}' уже существует")
    return item


async def delete_item(db: AsyncSession, item_id: uuid.UUID) -> bool:
    item = await get_item(db, item_id)
    if not item:
        return False
    await db.delete(item)
    await db.flush()
    return True
