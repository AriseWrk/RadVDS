"""
Модели сервиса бухгалтерии.

Основные сущности:
- IncomeExpenseItem — статьи доходов/расходов
- Transaction — финансовые проводки
- Document — документы (акты, счета, накладные)
- Counterparty — контрагенты
- Budget — статьи бюджета
"""
import enum
import uuid
from datetime import datetime, date
from decimal import Decimal

from sqlalchemy import (
    String, Text, DateTime, Numeric, Enum, ForeignKey, Date, Boolean, Index
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from src.database import Base


class TransactionType(enum.Enum):
    INCOME = "income"
    EXPENSE = "expense"
    TRANSFER = "transfer"


class DocumentType(enum.Enum):
    INVOICE = "invoice"           # Счёт на оплату
    ACT = "act"                   # Акт выполненных работ
    WAYBILL = "waybill"           # Накладная
    INVOICE_RECEIVED = "invoice_received"    # Полученный счёт-фактура
    INVOICE_ISSUED = "invoice_issued"        # Выданный счёт-фактура


class TransactionStatus(enum.Enum):
    DRAFT = "draft"               # Черновик
    PENDING = "pending"           # Ожидает подтверждения
    CONFIRMED = "confirmed"       # Подтверждён
    CANCELLED = "cancelled"       # Отменён


class BudgetStatus(enum.Enum):
    DRAFT = "draft"
    ACTIVE = "active"
    CLOSED = "closed"


# ============================================
# Income/Expense Items (Статьи доходов/расходов)
# ============================================

class IncomeExpenseItem(Base):
    """Статья доходов или расходов."""

    __tablename__ = "income_expense_items"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    code: Mapped[str] = mapped_column(String(50), unique=True, nullable=False, index=True)
    item_type: Mapped[TransactionType] = mapped_column(
        Enum(TransactionType), nullable=False, index=True
    )
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    parent_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("income_expense_items.id"), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow
    )

    # Relationships
    parent: Mapped["IncomeExpenseItem | None"] = relationship(
        "IncomeExpenseItem", remote_side=[id], back_populates="children"
    )
    children: Mapped[list["IncomeExpenseItem"]] = relationship(
        "IncomeExpenseItem", back_populates="parent"
    )
    transactions: Mapped[list["Transaction"]] = relationship(
        "Transaction", back_populates="item"
    )

    __table_args__ = (
        Index("ix_ie_item_type_active", "item_type", "is_active"),
    )


# ============================================
# Counterparties (Контрагенты)
# ============================================

class Counterparty(Base):
    """Контрагент (юридическое/физическое лицо)."""

    __tablename__ = "counterparties"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    inn: Mapped[str | None] = mapped_column(String(12), unique=True, nullable=True, index=True)
    kpp: Mapped[str | None] = mapped_column(String(9), nullable=True)
    ogrn: Mapped[str | None] = mapped_column(String(15), nullable=True)
    legal_address: Mapped[str | None] = mapped_column(Text, nullable=True)
    contact_person: Mapped[str | None] = mapped_column(String(255), nullable=True)
    contact_email: Mapped[str | None] = mapped_column(String(255), nullable=True)
    contact_phone: Mapped[str | None] = mapped_column(String(50), nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow
    )

    # Relationships
    documents: Mapped[list["Document"]] = relationship(
        "Document", back_populates="counterparty"
    )
    transactions: Mapped[list["Transaction"]] = relationship(
        "Transaction", back_populates="counterparty"
    )


# ============================================
# Transactions (Финансовые проводки)
# ============================================

class Transaction(Base):
    """Финансовая проводка (приход/расход/перевод)."""

    __tablename__ = "transactions"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    item_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("income_expense_items.id"), nullable=False, index=True
    )
    counterparty_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("counterparties.id"), nullable=True
    )
    document_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("documents.id"), nullable=True
    )
    amount: Mapped[Decimal] = mapped_column(Numeric(15, 2), nullable=False)
    currency: Mapped[str] = mapped_column(String(3), default="RUB")
    transaction_type: Mapped[TransactionType] = mapped_column(
        Enum(TransactionType), nullable=False, index=True
    )
    status: Mapped[TransactionStatus] = mapped_column(
        Enum(TransactionStatus), default=TransactionStatus.DRAFT, index=True
    )
    transaction_date: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    is_synced_1c: Mapped[bool] = mapped_column(Boolean, default=False)
    external_1c_id: Mapped[str | None] = mapped_column(String(255), nullable=True)
    created_by: Mapped[str | None] = mapped_column(String(255), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow
    )

    # Relationships
    item: Mapped["IncomeExpenseItem"] = relationship(
        "IncomeExpenseItem", back_populates="transactions"
    )
    counterparty: Mapped["Counterparty | None"] = relationship(
        "Counterparty", back_populates="transactions"
    )
    document: Mapped["Document | None"] = relationship(
        "Document"
    )

    __table_args__ = (
        Index("ix_transaction_date_type", "transaction_date", "transaction_type"),
        Index("ix_transaction_status_date", "status", "transaction_date"),
    )


# ============================================
# Documents (Документы)
# ============================================

class Document(Base):
    """Документ (счёт, акт, накладная, счёт-фактура)."""

    __tablename__ = "documents"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    doc_number: Mapped[str] = mapped_column(String(50), nullable=False, index=True)
    doc_date: Mapped[date] = mapped_column(Date, nullable=False)
    doc_type: Mapped[DocumentType] = mapped_column(
        Enum(DocumentType), nullable=False, index=True
    )
    counterparty_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True), ForeignKey("counterparties.id"), nullable=True
    )
    amount: Mapped[Decimal | None] = mapped_column(Numeric(15, 2), nullable=True)
    currency: Mapped[str] = mapped_column(String(3), default="RUB")
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    file_url: Mapped[str | None] = mapped_column(String(500), nullable=True)
    is_paid: Mapped[bool] = mapped_column(Boolean, default=False)
    paid_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)
    is_synced_1c: Mapped[bool] = mapped_column(Boolean, default=False)
    external_1c_id: Mapped[str | None] = mapped_column(String(255), nullable=True)
    created_by: Mapped[str | None] = mapped_column(String(255), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow
    )

    # Relationships
    counterparty: Mapped["Counterparty | None"] = relationship(
        "Counterparty", back_populates="documents"
    )

    __table_args__ = (
        Index("ix_doc_type_date", "doc_type", "doc_date"),
    )


# ============================================
# Budgets (Бюджеты)
# ============================================

class Budget(Base):
    """Статья бюджета (план/факт)."""

    __tablename__ = "budgets"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4
    )
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    item_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), ForeignKey("income_expense_items.id"), nullable=False, index=True
    )
    period_start: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    period_end: Mapped[date] = mapped_column(Date, nullable=False, index=True)
    planned_amount: Mapped[Decimal] = mapped_column(Numeric(15, 2), nullable=False)
    actual_amount: Mapped[Decimal] = mapped_column(Numeric(15, 2), default=0)
    currency: Mapped[str] = mapped_column(String(3), default="RUB")
    status: Mapped[BudgetStatus] = mapped_column(
        Enum(BudgetStatus), default=BudgetStatus.DRAFT, index=True
    )
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_by: Mapped[str | None] = mapped_column(String(255), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow
    )

    # Relationships
    item: Mapped["IncomeExpenseItem"] = relationship("IncomeExpenseItem")

    __table_args__ = (
        Index("ix_budget_period", "period_start", "period_end"),
        Index("ix_budget_status_period", "status", "period_start", "period_end"),
    )
