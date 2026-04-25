"""
Абстрактный адаптер для интеграции с 1С.

Позволяет в будущем подключить реальную 1С через:
- HTTP API (COM-соединение через веб-сервисы 1С)
- OData интерфейс 1С
- Файловый обмен (XML/JSON выгрузки)

Сейчас реализована mock-заглушка для тестирования.
"""
import uuid
import abc
import logging
from datetime import datetime
from typing import Any

from src.config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()


class OneCAdapterError(Exception):
    """Базовая ошибка интеграции с 1С."""
    pass


class OneCConnectionError(OneCAdapterError):
    """Ошибка подключения к 1С."""
    pass


class OneCDataError(OneCAdapterError):
    """Ошибка данных при обмене с 1С."""
    pass


class BaseOneCAdapter(abc.ABC):
    """Абстрактный интерфейс для работы с 1С."""

    @abc.abstractmethod
    async def connect(self) -> bool:
        """Подключение к 1С."""
        ...

    @abc.abstractmethod
    async def disconnect(self) -> None:
        """Отключение от 1С."""
        ...

    @abc.abstractmethod
    async def sync_counterparty(self, counterparty_data: dict) -> dict:
        """Синхронизация контрагента с 1С."""
        ...

    @abc.abstractmethod
    async def sync_document(self, document_data: dict) -> dict:
        """Синхронизация документа с 1С."""
        ...

    @abc.abstractmethod
    async def sync_transaction(self, transaction_data: dict) -> dict:
        """Синхронизация проводки с 1С."""
        ...

    @abc.abstractmethod
    async def pull_counterparties(self, since: datetime | None = None) -> list[dict]:
        """Получить контрагентов из 1С."""
        ...

    @abc.abstractmethod
    async def pull_documents(self, since: datetime | None = None) -> list[dict]:
        """Получить документы из 1С."""
        ...

    @abc.abstractmethod
    async def pull_transactions(self, since: datetime | None = None) -> list[dict]:
        """Получить проводки из 1С."""
        ...


class MockOneCAdapter(BaseOneCAdapter):
    """
    Mock-реализация адаптера 1С.

    Имитирует поведение реальной 1С для разработки и тестирования.
    При подключении реальной 1С — заменить на OneCHTTPAdapter.
    """

    def __init__(self):
        self._connected = False

    async def connect(self) -> bool:
        if not settings.ONEC_ENABLED:
            logger.info("1C integration is disabled (ONEC_ENABLED=false)")
            return False

        logger.info(f"[1C-MOCK] Connecting to {settings.ONEC_BASE_URL}")
        # В реальности здесь будет HTTP-запрос к 1С
        self._connected = True
        return True

    async def disconnect(self) -> None:
        logger.info("[1C-MOCK] Disconnecting from 1C")
        self._connected = False

    async def sync_counterparty(self, counterparty_data: dict) -> dict:
        """Имитация отправки контрагента в 1С."""
        if not self._connected:
            raise OneCConnectionError("Не подключено к 1С")

        external_id = f"1C-CP-{uuid.uuid4().hex[:8].upper()}"
        logger.info(f"[1C-MOCK] Synced counterparty {counterparty_data.get('name')} -> {external_id}")

        return {
            "external_id": external_id,
            "status": "synced",
            "timestamp": datetime.utcnow().isoformat(),
        }

    async def sync_document(self, document_data: dict) -> dict:
        """Имитация отправки документа в 1С."""
        if not self._connected:
            raise OneCConnectionError("Не подключено к 1С")

        doc_type = document_data.get("doc_type", "unknown")
        external_id = f"1C-DOC-{uuid.uuid4().hex[:8].upper()}"
        logger.info(f"[1C-MOCK] Synced document {doc_type}#{document_data.get('doc_number')} -> {external_id}")

        return {
            "external_id": external_id,
            "status": "synced",
            "timestamp": datetime.utcnow().isoformat(),
        }

    async def sync_transaction(self, transaction_data: dict) -> dict:
        """Имитация отправки проводки в 1С."""
        if not self._connected:
            raise OneCConnectionError("Не подключено к 1С")

        external_id = f"1C-TXN-{uuid.uuid4().hex[:8].upper()}"
        logger.info(f"[1C-MOCK] Synced transaction -> {external_id}")

        return {
            "external_id": external_id,
            "status": "synced",
            "timestamp": datetime.utcnow().isoformat(),
        }

    async def pull_counterparties(self, since: datetime | None = None) -> list[dict]:
        """Имитация получения контрагентов из 1С."""
        if not self._connected:
            raise OneCConnectionError("Не подключено к 1С")

        logger.info("[1C-MOCK] Pulled counterparties from 1C (mock data)")
        return []  # В mock-режиме возвращаем пустой список

    async def pull_documents(self, since: datetime | None = None) -> list[dict]:
        """Имитация получения документов из 1С."""
        if not self._connected:
            raise OneCConnectionError("Не подключено к 1С")

        logger.info("[1C-MOCK] Pulled documents from 1C (mock data)")
        return []

    async def pull_transactions(self, since: datetime | None = None) -> list[dict]:
        """Имитация получения проводок из 1С."""
        if not self._connected:
            raise OneCConnectionError("Не подключено к 1С")

        logger.info("[1C-MOCK] Pulled transactions from 1C (mock data)")
        return []


class OneCHTTPAdapter(BaseOneCAdapter):
    """
    Реальный HTTP-адаптер для 1С.

    Подключается к веб-сервисам 1С через HTTP API.
    Для активации — укажите ONEC_ENABLED=true и корректный ONEC_BASE_URL.
    """

    def __init__(self):
        self._connected = False
        self._client = None

    async def connect(self) -> bool:
        import httpx

        if not settings.ONEC_ENABLED:
            return False

        try:
            self._client = httpx.AsyncClient(
                base_url=settings.ONEC_BASE_URL,
                auth=(settings.ONEC_USERNAME, settings.ONEC_PASSWORD),
                timeout=30.0,
            )
            # Проверка подключения
            response = await self._client.get("/ws/Exchange.1cws?wsdl")
            self._connected = response.status_code == 200
            logger.info(f"[1C-HTTP] Connected to {settings.ONEC_BASE_URL}")
            return self._connected
        except Exception as e:
            logger.error(f"[1C-HTTP] Connection failed: {e}")
            raise OneCConnectionError(f"Не удалось подключиться к 1С: {e}")

    async def disconnect(self) -> None:
        if self._client:
            await self._client.aclose()
            self._connected = False
            logger.info("[1C-HTTP] Disconnected from 1C")

    async def sync_counterparty(self, counterparty_data: dict) -> dict:
        if not self._connected:
            raise OneCConnectionError("Не подключено к 1С")

        response = await self._client.post(
            "/hs/Exchange/Counterparties",
            json=counterparty_data,
        )
        if response.status_code not in (200, 201):
            raise OneCDataError(f"1C error: {response.status_code} {response.text}")

        return response.json()

    async def sync_document(self, document_data: dict) -> dict:
        if not self._connected:
            raise OneCConnectionError("Не подключено к 1С")

        doc_type = document_data.pop("doc_type", "unknown")
        response = await self._client.post(
            f"/hs/Exchange/Documents/{doc_type}",
            json=document_data,
        )
        if response.status_code not in (200, 201):
            raise OneCDataError(f"1C error: {response.status_code} {response.text}")

        return response.json()

    async def sync_transaction(self, transaction_data: dict) -> dict:
        if not self._connected:
            raise OneCConnectionError("Не подключено к 1С")

        response = await self._client.post(
            "/hs/Exchange/Transactions",
            json=transaction_data,
        )
        if response.status_code not in (200, 201):
            raise OneCDataError(f"1C error: {response.status_code} {response.text}")

        return response.json()

    async def pull_counterparties(self, since: datetime | None = None) -> list[dict]:
        if not self._connected:
            raise OneCConnectionError("Не подключено к 1С")

        params = {"$format=json"}
        if since:
            params["ModifiedSince"] = since.isoformat()

        response = await self._client.get(
            "/odata/standard.odata/Catalog_Контрагенты",
            params=params,
        )
        if response.status_code != 200:
            raise OneCDataError(f"1C error: {response.status_code}")

        return response.json().get("value", [])

    async def pull_documents(self, since: datetime | None = None) -> list[dict]:
        if not self._connected:
            raise OneCConnectionError("Не подключено к 1С")

        params = {"$format=json"}
        if since:
            params["ModifiedSince"] = since.isoformat()

        response = await self._client.get(
            "/odata/standard.odata/Document",
            params=params,
        )
        if response.status_code != 200:
            raise OneCDataError(f"1C error: {response.status_code}")

        return response.json().get("value", [])

    async def pull_transactions(self, since: datetime | None = None) -> list[dict]:
        if not self._connected:
            raise OneCConnectionError("Не подключено к 1С")

        params = {"$format=json"}
        if since:
            params["ModifiedSince"] = since.isoformat()

        response = await self._client.get(
            "/odata/standard.odata/AccountingRegister_Хозрасчетный",
            params=params,
        )
        if response.status_code != 200:
            raise OneCDataError(f"1C error: {response.status_code}")

        return response.json().get("value", [])


def get_1c_adapter() -> BaseOneCAdapter:
    """
    Фабрика адаптеров 1С.

    Возвращает MockOneCAdapter для разработки,
    OneCHTTPAdapter — для прода (когда ONEC_ENABLED=true).
    """
    if settings.ENVIRONMENT == "production" and settings.ONEC_ENABLED:
        return OneCHTTPAdapter()
    return MockOneCAdapter()
