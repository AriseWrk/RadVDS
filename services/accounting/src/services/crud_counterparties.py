"""CRUD-операции для контрагентов."""
import uuid
from typing import Sequence

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.exc import IntegrityError

from src.models import Counterparty
from src.schemas import CounterpartyCreate, CounterpartyUpdate


async def get_counterparty(
    db: AsyncSession, cp_id: uuid.UUID
) -> Counterparty | None:
    return await db.get(Counterparty, cp_id)


async def list_counterparties(
    db: AsyncSession,
    is_active: bool | None = None,
    search: str | None = None,
    offset: int = 0,
    limit: int = 50,
) -> tuple[Sequence[Counterparty], int]:
    query = select(Counterparty)
    count_query = select(func.count()).select_from(Counterparty)

    if is_active is not None:
        query = query.where(Counterparty.is_active == is_active)
        count_query = count_query.where(Counterparty.is_active == is_active)
    if search:
        like = f"%{search}%"
        query = query.where(
            Counterparty.name.ilike(like) | (Counterparty.inn.ilike(like) if Counterparty.inn else False)
        )
        count_query = count_query.where(
            Counterparty.name.ilike(like)
        )

    query = query.offset(offset).limit(limit).order_by(Counterparty.name)

    total = (await db.execute(count_query)).scalar() or 0
    result = await db.execute(query)
    return result.scalars().all(), total


async def create_counterparty(
    db: AsyncSession, data: CounterpartyCreate
) -> Counterparty:
    cp = Counterparty(**data.model_dump())
    db.add(cp)
    try:
        await db.flush()
        await db.refresh(cp)
    except IntegrityError:
        await db.rollback()
        raise ValueError(f"Контрагент с ИНН '{data.inn}' уже существует")
    return cp


async def update_counterparty(
    db: AsyncSession, cp_id: uuid.UUID, data: CounterpartyUpdate
) -> Counterparty | None:
    cp = await get_counterparty(db, cp_id)
    if not cp:
        return None

    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(cp, key, value)

    try:
        await db.flush()
        await db.refresh(cp)
    except IntegrityError:
        await db.rollback()
        raise ValueError(f"Контрагент с ИНН '{data.inn}' уже существует")
    return cp


async def delete_counterparty(
    db: AsyncSession, cp_id: uuid.UUID
) -> bool:
    cp = await get_counterparty(db, cp_id)
    if not cp:
        return False
    await db.delete(cp)
    await db.flush()
    return True
