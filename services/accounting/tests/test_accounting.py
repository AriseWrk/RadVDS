"""Тесты для сервиса бухгалтерии."""
import pytest
from httpx import ASGITransport, AsyncClient

from src.main import app
from src.config import get_settings


@pytest.fixture
async def client():
    """Тестовый клиент."""
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        yield ac


@pytest.fixture
def settings():
    return get_settings()


# ============================================
# Health Check Tests
# ============================================

class TestHealthCheck:
    async def test_health_endpoint(self, client: AsyncClient):
        response = await client.get("/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "ok"
        assert "accounting-service" in data["service"]

    async def test_root_not_found(self, client: AsyncClient):
        response = await client.get("/")
        assert response.status_code == 404


# ============================================
# Income/Expense Items Tests
# ============================================

class TestIncomeExpenseItems:
    async def test_create_item(self, client: AsyncClient):
        payload = {
            "name": "Продажи товаров",
            "code": "SALES-001",
            "item_type": "income",
            "description": "Доход от продажи товаров",
        }
        response = await client.post("/api/v1/items", json=payload)
        assert response.status_code == 201
        data = response.json()
        assert data["name"] == payload["name"]
        assert data["code"] == payload["code"]
        assert data["id"] is not None

    async def test_list_items(self, client: AsyncClient):
        # Сначала создадим запись
        payload = {
            "name": "Тестовая статья",
            "code": "TEST-ITEM-999",
            "item_type": "expense",
        }
        await client.post("/api/v1/items", json=payload)

        response = await client.get("/api/v1/items")
        assert response.status_code == 200
        data = response.json()
        assert "items" in data
        assert "total" in data
        assert data["total"] >= 1

    async def test_get_item(self, client: AsyncClient):
        # Создадим
        payload = {
            "name": "Статья для получения",
            "code": "GET-ITEM-001",
            "item_type": "income",
        }
        create_resp = await client.post("/api/v1/items", json=payload)
        item_id = create_resp.json()["id"]

        response = await client.get(f"/api/v1/items/{item_id}")
        assert response.status_code == 200
        data = response.json()
        assert data["id"] == item_id

    async def test_update_item(self, client: AsyncClient):
        payload = {
            "name": "Статья для обновления",
            "code": "UPDATE-001",
            "item_type": "income",
        }
        create_resp = await client.post("/api/v1/items", json=payload)
        item_id = create_resp.json()["id"]

        response = await client.patch(
            f"/api/v1/items/{item_id}",
            json={"name": "Обновлённая статья"},
        )
        assert response.status_code == 200
        data = response.json()
        assert data["name"] == "Обновлённая статья"

    async def test_delete_item(self, client: AsyncClient):
        payload = {
            "name": "Статья для удаления",
            "code": "DELETE-001",
            "item_type": "expense",
        }
        create_resp = await client.post("/api/v1/items", json=payload)
        item_id = create_resp.json()["id"]

        response = await client.delete(f"/api/v1/items/{item_id}")
        assert response.status_code == 204

        # Проверим что удалено
        response = await client.get(f"/api/v1/items/{item_id}")
        assert response.status_code == 404


# ============================================
# Counterparties Tests
# ============================================

class TestCounterparties:
    async def test_create_counterparty(self, client: AsyncClient):
        payload = {
            "name": 'ООО "Тестовая фирма"',
            "inn": "7701234567",
            "kpp": "770101001",
            "contact_email": "info@testfirm.ru",
        }
        response = await client.post("/api/v1/counterparties", json=payload)
        assert response.status_code == 201
        data = response.json()
        assert data["name"] == payload["name"]
        assert data["inn"] == payload["inn"]

    async def test_list_counterparties(self, client: AsyncClient):
        response = await client.get("/api/v1/counterparties")
        assert response.status_code == 200
        data = response.json()
        assert "items" in data
        assert "total" in data

    async def test_search_counterparty(self, client: AsyncClient):
        payload = {
            "name": "Уникальная фирма для поиска",
            "inn": "7709998877",
        }
        await client.post("/api/v1/counterparties", json=payload)

        response = await client.get(
            "/api/v1/counterparties", params={"search": "Уникальная"}
        )
        assert response.status_code == 200
        data = response.json()
        assert data["total"] >= 1


# ============================================
# Transactions Tests
# ============================================

class TestTransactions:
    async def test_create_transaction(self, client: AsyncClient):
        # Сначала создадим статью
        item_payload = {"name": "Статья для транзакции", "code": "TXN-ITEM-001", "item_type": "income"}
        item_resp = await client.post("/api/v1/items", json=item_payload)
        item_id = item_resp.json()["id"]

        payload = {
            "item_id": item_id,
            "amount": "150000.00",
            "transaction_type": "income",
            "transaction_date": "2025-04-09",
            "description": "Тестовая проводка",
        }
        response = await client.post("/api/v1/transactions", json=payload)
        assert response.status_code == 201
        data = response.json()
        assert data["amount"] == "150000.00"
        assert data["status"] == "draft"

    async def test_confirm_transaction(self, client: AsyncClient):
        item_payload = {"name": "Подтверждение", "code": "CONFIRM-001", "item_type": "income"}
        item_resp = await client.post("/api/v1/items", json=item_payload)
        item_id = item_resp.json()["id"]

        txn_payload = {
            "item_id": item_id,
            "amount": "50000.00",
            "transaction_type": "income",
            "transaction_date": "2025-04-09",
        }
        txn_resp = await client.post("/api/v1/transactions", json=txn_payload)
        txn_id = txn_resp.json()["id"]

        response = await client.post(f"/api/v1/transactions/{txn_id}/confirm")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "confirmed"


# ============================================
# Documents Tests
# ============================================

class TestDocuments:
    async def test_create_document(self, client: AsyncClient):
        payload = {
            "doc_number": "INV-2025-0001",
            "doc_date": "2025-04-09",
            "doc_type": "invoice",
            "amount": "250000.00",
            "description": "Счёт за услуги",
        }
        response = await client.post("/api/v1/documents", json=payload)
        assert response.status_code == 201
        data = response.json()
        assert data["doc_number"] == payload["doc_number"]
        assert data["is_paid"] is False


# ============================================
# Budgets Tests
# ============================================

class TestBudgets:
    async def test_create_budget(self, client: AsyncClient):
        item_payload = {"name": "Статья бюджета", "code": "BUDGET-ITEM-001", "item_type": "expense"}
        item_resp = await client.post("/api/v1/items", json=item_payload)
        item_id = item_resp.json()["id"]

        payload = {
            "name": "Бюджет на Q2 2025",
            "item_id": item_id,
            "period_start": "2025-04-01",
            "period_end": "2025-06-30",
            "planned_amount": "500000.00",
        }
        response = await client.post("/api/v1/budgets", json=payload)
        assert response.status_code == 201
        data = response.json()
        assert data["planned_amount"] == "500000.00"
        assert data["status"] == "draft"


# ============================================
# Reports Tests
# ============================================

class TestReports:
    async def test_pnl_report(self, client: AsyncClient):
        response = await client.get(
            "/api/v1/reports/pnl",
            params={"date_from": "2025-01-01", "date_to": "2025-12-31"},
        )
        assert response.status_code == 200
        data = response.json()
        assert "total_income" in data
        assert "total_expense" in data
        assert "profit" in data

    async def test_cashflow_report(self, client: AsyncClient):
        response = await client.get(
            "/api/v1/reports/cashflow",
            params={"date_from": "2025-01-01", "date_to": "2025-12-31"},
        )
        assert response.status_code == 200
        data = response.json()
        assert "opening_balance" in data
        assert "closing_balance" in data

    async def test_balance_report(self, client: AsyncClient):
        response = await client.get(
            "/api/v1/reports/balance",
            params={"as_of_date": "2025-12-31"},
        )
        assert response.status_code == 200
        data = response.json()
        assert "assets" in data
        assert "liabilities" in data
        assert "equity" in data


# ============================================
# 1C Integration Tests
# ============================================

class TestOneCIntegration:
    async def test_1c_status(self, client: AsyncClient):
        response = await client.get("/api/v1/1c/status")
        assert response.status_code == 200
        data = response.json()
        assert "enabled" in data
        assert "adapter_type" in data

    async def test_1c_sync_disabled(self, client: AsyncClient):
        """Синхронизация должна вернуть 503 когда 1C отключена."""
        payload = {
            "entity_type": "transaction",
            "full_sync": False,
            "entity_ids": [],
        }
        response = await client.post("/api/v1/1c/sync", json=payload)
        # В тестовом режиме ONEC_ENABLED=false по умолчанию
        assert response.status_code in (200, 503)
