"""Pydantic-схемы для сервиса бухгалтерии."""
import uuid
from datetime import datetime, date
from decimal import Decimal
from enum import Enum

from pydantic import BaseModel, Field, ConfigDict

from src.models import (
    TransactionType, DocumentType, TransactionStatus, BudgetStatus
)


# ============================================
# IncomeExpenseItem Schemas
# ============================================

class IncomeExpenseItemCreate(BaseModel):
    name: str = Field(..., max_length=255)
    code: str = Field(..., max_length=50)
    item_type: TransactionType
    description: str | None = None
    parent_id: uuid.UUID | None = None


class IncomeExpenseItemUpdate(BaseModel):
    name: str | None = None
    code: str | None = None
    item_type: TransactionType | None = None
    description: str | None = None
    is_active: bool | None = None
    parent_id: uuid.UUID | None = None


class IncomeExpenseItemResponse(IncomeExpenseItemCreate):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    is_active: bool
    created_at: datetime
    updated_at: datetime


# ============================================
# Counterparty Schemas
# ============================================

class CounterpartyCreate(BaseModel):
    name: str = Field(..., max_length=255)
    inn: str | None = Field(None, max_length=12)
    kpp: str | None = Field(None, max_length=9)
    ogrn: str | None = Field(None, max_length=15)
    legal_address: str | None = None
    contact_person: str | None = Field(None, max_length=255)
    contact_email: str | None = Field(None, max_length=255)
    contact_phone: str | None = Field(None, max_length=50)
    notes: str | None = None


class CounterpartyUpdate(BaseModel):
    name: str | None = None
    inn: str | None = None
    kpp: str | None = None
    ogrn: str | None = None
    legal_address: str | None = None
    contact_person: str | None = None
    contact_email: str | None = None
    contact_phone: str | None = None
    is_active: bool | None = None
    notes: str | None = None


class CounterpartyResponse(CounterpartyCreate):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    is_active: bool
    created_at: datetime
    updated_at: datetime


# ============================================
# Transaction Schemas
# ============================================

class TransactionCreate(BaseModel):
    item_id: uuid.UUID
    counterparty_id: uuid.UUID | None = None
    document_id: uuid.UUID | None = None
    amount: Decimal = Field(..., gt=0, decimal_places=2)
    currency: str = Field("RUB", max_length=3)
    transaction_type: TransactionType
    transaction_date: date
    description: str | None = None
    created_by: str | None = None


class TransactionUpdate(BaseModel):
    item_id: uuid.UUID | None = None
    counterparty_id: uuid.UUID | None = None
    document_id: uuid.UUID | None = None
    amount: Decimal | None = Field(None, gt=0, decimal_places=2)
    currency: str | None = None
    transaction_type: TransactionType | None = None
    status: TransactionStatus | None = None
    transaction_date: date | None = None
    description: str | None = None


class TransactionResponse(TransactionCreate):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    status: TransactionStatus
    is_synced_1c: bool
    external_1c_id: str | None
    created_at: datetime
    updated_at: datetime


# ============================================
# Document Schemas
# ============================================

class DocumentCreate(BaseModel):
    doc_number: str = Field(..., max_length=50)
    doc_date: date
    doc_type: DocumentType
    counterparty_id: uuid.UUID | None = None
    amount: Decimal | None = Field(None, gt=0, decimal_places=2)
    currency: str = Field("RUB", max_length=3)
    description: str | None = None
    file_url: str | None = Field(None, max_length=500)
    created_by: str | None = None


class DocumentUpdate(BaseModel):
    doc_number: str | None = None
    doc_date: date | None = None
    doc_type: DocumentType | None = None
    counterparty_id: uuid.UUID | None = None
    amount: Decimal | None = None
    currency: str | None = None
    description: str | None = None
    file_url: str | None = None
    is_paid: bool | None = None
    paid_at: datetime | None = None


class DocumentResponse(DocumentCreate):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    is_paid: bool
    paid_at: datetime | None
    is_synced_1c: bool
    external_1c_id: str | None
    created_at: datetime
    updated_at: datetime


# ============================================
# Budget Schemas
# ============================================

class BudgetCreate(BaseModel):
    name: str = Field(..., max_length=255)
    item_id: uuid.UUID
    period_start: date
    period_end: date
    planned_amount: Decimal = Field(..., gt=0, decimal_places=2)
    currency: str = Field("RUB", max_length=3)
    description: str | None = None
    created_by: str | None = None


class BudgetUpdate(BaseModel):
    name: str | None = None
    period_start: date | None = None
    period_end: date | None = None
    planned_amount: Decimal | None = Field(None, gt=0, decimal_places=2)
    currency: str | None = None
    status: BudgetStatus | None = None
    description: str | None = None


class BudgetResponse(BudgetCreate):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    actual_amount: Decimal
    status: BudgetStatus
    created_at: datetime
    updated_at: datetime


# ============================================
# Report Schemas
# ============================================

class ReportPeriodRequest(BaseModel):
    date_from: date
    date_to: date
    item_type: TransactionType | None = None


class ProfitLossReport(BaseModel):
    """Отчёт о прибылях и убыках (P&L)."""
    date_from: date
    date_to: date
    total_income: Decimal
    total_expense: Decimal
    profit: Decimal
    items: list[dict]


class CashFlowReport(BaseModel):
    """Отчёт о движении денежных средств."""
    date_from: date
    date_to: date
    opening_balance: Decimal
    total_income: Decimal
    total_expense: Decimal
    closing_balance: Decimal
    flows: list[dict]


class BalanceReport(BaseModel):
    """Балансовый отчёт."""
    as_of_date: date
    assets: Decimal
    liabilities: Decimal
    equity: Decimal
    details: dict


# ============================================
# 1C Integration Schemas
# ============================================

class OneCSyncRequest(BaseModel):
    """Запрос на синхронизацию с 1С."""
    entity_type: str = Field(..., description="Тип сущности: transaction, document, counterparty")
    entity_ids: list[uuid.UUID] | None = None
    full_sync: bool = False


class OneCSyncResponse(BaseModel):
    """Результат синхронизации с 1С."""
    synced: int = 0
    errors: int = 0
    details: list[dict] = []


# ============================================
# Pagination & Filter
# ============================================

class PaginatedResponse(BaseModel, extra="allow"):
    model_config = ConfigDict(from_attributes=True)

    total: int
    page: int
    page_size: int
    has_next: bool


class ListResponse(BaseModel):
    items: list
    total: int
    page: int
    page_size: int
    has_next: bool
