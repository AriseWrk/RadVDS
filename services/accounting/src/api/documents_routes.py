"""API роуты для документов."""
import uuid

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from src.database import get_db
from src.schemas import (
    DocumentCreate,
    DocumentUpdate,
    DocumentResponse,
    ListResponse,
)
from src.services import crud_documents

router = APIRouter(prefix="/documents", tags=["Documents"])


@router.get("", response_model=ListResponse)
async def list_documents_endpoint(
    doc_type: str | None = Query(None, description="invoice/act/waybill/invoice_received/invoice_issued"),
    counterparty_id: uuid.UUID | None = Query(None),
    date_from: str | None = Query(None, description="YYYY-MM-DD"),
    date_to: str | None = Query(None, description="YYYY-MM-DD"),
    is_paid: bool | None = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
):
    from datetime import date as date_type

    offset = (page - 1) * page_size
    df = date_type.fromisoformat(date_from) if date_from else None
    dt = date_type.fromisoformat(date_to) if date_to else None

    docs, total = await crud_documents.list_documents(
        db,
        doc_type=doc_type,
        counterparty_id=counterparty_id,
        date_from=df,
        date_to=dt,
        is_paid=is_paid,
        offset=offset,
        limit=page_size,
    )
    return ListResponse(
        items=[DocumentResponse.model_validate(d) for d in docs],
        total=total,
        page=page,
        page_size=page_size,
        has_next=(offset + page_size) < total,
    )


@router.get("/{doc_id}", response_model=DocumentResponse)
async def get_document_endpoint(
    doc_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
):
    doc = await crud_documents.get_document(db, doc_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Документ не найден")
    return DocumentResponse.model_validate(doc)


@router.post("", response_model=DocumentResponse, status_code=201)
async def create_document_endpoint(
    data: DocumentCreate,
    db: AsyncSession = Depends(get_db),
):
    try:
        doc = await crud_documents.create_document(db, data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    return DocumentResponse.model_validate(doc)


@router.patch("/{doc_id}", response_model=DocumentResponse)
async def update_document_endpoint(
    doc_id: uuid.UUID,
    data: DocumentUpdate,
    db: AsyncSession = Depends(get_db),
):
    try:
        doc = await crud_documents.update_document(db, doc_id, data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    if not doc:
        raise HTTPException(status_code=404, detail="Документ не найден")
    return DocumentResponse.model_validate(doc)


@router.post("/{doc_id}/pay", response_model=DocumentResponse)
async def mark_document_paid_endpoint(
    doc_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
):
    doc = await crud_documents.mark_paid(db, doc_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Документ не найден")
    return DocumentResponse.model_validate(doc)


@router.delete("/{doc_id}", status_code=204)
async def delete_document_endpoint(
    doc_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
):
    deleted = await crud_documents.delete_document(db, doc_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Документ не найден")
