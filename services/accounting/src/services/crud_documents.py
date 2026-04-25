"""CRUD-операции для документов."""
import uuid
from datetime import date
from typing import Sequence

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.exc import IntegrityError

from src.models import Document
from src.schemas import DocumentCreate, DocumentUpdate


async def get_document(db: AsyncSession, doc_id: uuid.UUID) -> Document | None:
    return await db.get(Document, doc_id)


async def list_documents(
    db: AsyncSession,
    doc_type: str | None = None,
    counterparty_id: uuid.UUID | None = None,
    date_from: date | None = None,
    date_to: date | None = None,
    is_paid: bool | None = None,
    is_synced_1c: bool | None = None,
    offset: int = 0,
    limit: int = 50,
) -> tuple[Sequence[Document], int]:
    query = select(Document)
    count_query = select(func.count()).select_from(Document)

    if doc_type:
        query = query.where(Document.doc_type == doc_type)
        count_query = count_query.where(Document.doc_type == doc_type)
    if counterparty_id:
        query = query.where(Document.counterparty_id == counterparty_id)
        count_query = count_query.where(Document.counterparty_id == counterparty_id)
    if date_from:
        query = query.where(Document.doc_date >= date_from)
        count_query = count_query.where(Document.doc_date >= date_from)
    if date_to:
        query = query.where(Document.doc_date <= date_to)
        count_query = count_query.where(Document.doc_date <= date_to)
    if is_paid is not None:
        query = query.where(Document.is_paid == is_paid)
        count_query = count_query.where(Document.is_paid == is_paid)
    if is_synced_1c is not None:
        query = query.where(Document.is_synced_1c == is_synced_1c)
        count_query = count_query.where(Document.is_synced_1c == is_synced_1c)

    query = query.order_by(Document.doc_date.desc()).offset(offset).limit(limit)

    total = (await db.execute(count_query)).scalar() or 0
    result = await db.execute(query)
    return result.scalars().all(), total


async def create_document(
    db: AsyncSession, data: DocumentCreate
) -> Document:
    doc = Document(**data.model_dump())
    db.add(doc)
    try:
        await db.flush()
        await db.refresh(doc)
    except IntegrityError:
        await db.rollback()
        raise ValueError(f"Документ с номером '{data.doc_number}' уже существует")
    return doc


async def update_document(
    db: AsyncSession, doc_id: uuid.UUID, data: DocumentUpdate
) -> Document | None:
    doc = await get_document(db, doc_id)
    if not doc:
        return None

    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(doc, key, value)

    try:
        await db.flush()
        await db.refresh(doc)
    except IntegrityError:
        await db.rollback()
        raise ValueError(f"Документ с номером '{data.doc_number}' уже существует")
    return doc


async def mark_paid(
    db: AsyncSession, doc_id: uuid.UUID
) -> Document | None:
    """Отметить документ как оплаченный."""
    from datetime import datetime
    doc = await get_document(db, doc_id)
    if not doc:
        return None
    doc.is_paid = True
    doc.paid_at = datetime.utcnow()
    await db.flush()
    await db.refresh(doc)
    return doc


async def delete_document(db: AsyncSession, doc_id: uuid.UUID) -> bool:
    doc = await get_document(db, doc_id)
    if not doc:
        return False
    await db.delete(doc)
    await db.flush()
    return True
