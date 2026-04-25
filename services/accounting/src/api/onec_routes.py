"""API роуты для интеграции с 1С."""
import uuid
import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from src.database import get_db
from src.config import get_settings
from src.schemas import OneCSyncRequest, OneCSyncResponse
from src.integrations.onec_adapter import get_1c_adapter, OneCAdapterError
from src.models import Transaction, Document, Counterparty
from src.services import crud_transactions, crud_documents, crud_counterparties

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/1c", tags=["1C Integration"])
settings = get_settings()


@router.post("/sync", response_model=OneCSyncResponse)
async def sync_to_1c(
    request: OneCSyncRequest,
    db: AsyncSession = Depends(get_db),
):
    """
    Синхронизация данных с 1С.

    - full_sync=True — полная синхронизация всех данных
    - entity_ids — список ID конкретных сущностей для синхронизации
    """
    if not settings.ONEC_ENABLED:
        raise HTTPException(status_code=503, detail="Интеграция с 1С отключена")

    adapter = get_1c_adapter()
    connected = await adapter.connect()
    if not connected:
        raise HTTPException(status_code=503, detail="Не удалось подключиться к 1С")

    synced = 0
    errors = 0
    details = []

    try:
        if request.entity_type == "transaction":
            if request.full_sync:
                txns, _ = await crud_transactions.list_transactions(db, limit=1000)
                for txn in txns:
                    try:
                        result = await adapter.sync_transaction({
                            "id": str(txn.id),
                            "amount": str(txn.amount),
                            "type": txn.transaction_type.value,
                            "date": txn.transaction_date.isoformat(),
                        })
                        txn.is_synced_1c = True
                        txn.external_1c_id = result.get("external_id")
                        synced += 1
                    except OneCAdapterError as e:
                        errors += 1
                        details.append({"id": str(txn.id), "error": str(e)})
            elif request.entity_ids:
                for tid in request.entity_ids:
                    txn = await crud_transactions.get_transaction(db, tid)
                    if txn:
                        try:
                            result = await adapter.sync_transaction({
                                "id": str(txn.id),
                                "amount": str(txn.amount),
                                "type": txn.transaction_type.value,
                                "date": txn.transaction_date.isoformat(),
                            })
                            txn.is_synced_1c = True
                            txn.external_1c_id = result.get("external_id")
                            synced += 1
                        except OneCAdapterError as e:
                            errors += 1
                            details.append({"id": str(tid), "error": str(e)})

        elif request.entity_type == "document":
            if request.full_sync:
                docs, _ = await crud_documents.list_documents(db, limit=1000)
                for doc in docs:
                    try:
                        result = await adapter.sync_document({
                            "id": str(doc.id),
                            "doc_number": doc.doc_number,
                            "doc_type": doc.doc_type.value,
                            "doc_date": doc.doc_date.isoformat(),
                            "amount": str(doc.amount) if doc.amount else None,
                        })
                        doc.is_synced_1c = True
                        doc.external_1c_id = result.get("external_id")
                        synced += 1
                    except OneCAdapterError as e:
                        errors += 1
                        details.append({"id": str(doc.id), "error": str(e)})
            elif request.entity_ids:
                for did in request.entity_ids:
                    doc = await crud_documents.get_document(db, did)
                    if doc:
                        try:
                            result = await adapter.sync_document({
                                "id": str(doc.id),
                                "doc_number": doc.doc_number,
                                "doc_type": doc.doc_type.value,
                                "doc_date": doc.doc_date.isoformat(),
                                "amount": str(doc.amount) if doc.amount else None,
                            })
                            doc.is_synced_1c = True
                            doc.external_1c_id = result.get("external_id")
                            synced += 1
                        except OneCAdapterError as e:
                            errors += 1
                            details.append({"id": str(did), "error": str(e)})

        elif request.entity_type == "counterparty":
            if request.full_sync:
                cps, _ = await crud_counterparties.list_counterparties(db, limit=1000)
                for cp in cps:
                    try:
                        result = await adapter.sync_counterparty({
                            "id": str(cp.id),
                            "name": cp.name,
                            "inn": cp.inn,
                            "kpp": cp.kpp,
                        })
                        cp.is_synced_1c = True
                        cp.external_1c_id = result.get("external_id")
                        synced += 1
                    except OneCAdapterError as e:
                        errors += 1
                        details.append({"id": str(cp.id), "error": str(e)})
            elif request.entity_ids:
                for cid in request.entity_ids:
                    cp = await crud_counterparties.get_counterparty(db, cid)
                    if cp:
                        try:
                            result = await adapter.sync_counterparty({
                                "id": str(cp.id),
                                "name": cp.name,
                                "inn": cp.inn,
                                "kpp": cp.kpp,
                            })
                            cp.is_synced_1c = True
                            cp.external_1c_id = result.get("external_id")
                            synced += 1
                        except OneCAdapterError as e:
                            errors += 1
                            details.append({"id": str(cid), "error": str(e)})
        else:
            raise HTTPException(status_code=400, detail=f"Неподдерживаемый тип: {request.entity_type}")

    finally:
        await adapter.disconnect()

    return OneCSyncResponse(synced=synced, errors=errors, details=details)


@router.post("/pull", response_model=OneCSyncResponse)
async def pull_from_1c(
    entity_type: str,
    db: AsyncSession = Depends(get_db),
):
    """Получить данные из 1С."""
    if not settings.ONEC_ENABLED:
        raise HTTPException(status_code=503, detail="Интеграция с 1С отключена")

    adapter = get_1c_adapter()
    connected = await adapter.connect()
    if not connected:
        raise HTTPException(status_code=503, detail="Не удалось подключиться к 1С")

    synced = 0
    errors = 0
    details = []

    try:
        if entity_type == "counterparty":
            data = await adapter.pull_counterparties()
            synced = len(data)
        elif entity_type == "document":
            data = await adapter.pull_documents()
            synced = len(data)
        elif entity_type == "transaction":
            data = await adapter.pull_transactions()
            synced = len(data)
        else:
            raise HTTPException(status_code=400, detail=f"Неподдерживаемый тип: {entity_type}")

    except OneCAdapterError as e:
        errors += 1
        details.append({"error": str(e)})
    finally:
        await adapter.disconnect()

    return OneCSyncResponse(synced=synced, errors=errors, details=details)


@router.get("/status")
async def get_1c_status():
    """Статус подключения к 1С."""
    adapter = get_1c_adapter()
    return {
        "enabled": settings.ONEC_ENABLED,
        "base_url": settings.ONEC_BASE_URL if settings.ONEC_ENABLED else None,
        "sync_interval_minutes": settings.ONEC_SYNC_INTERVAL_MINUTES,
        "adapter_type": type(adapter).__name__,
    }
