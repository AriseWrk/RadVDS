"""Сервис генерации отчётов."""
import uuid
from datetime import date
from decimal import Decimal

from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from src.models import (
    Transaction, TransactionStatus, TransactionType,
    Budget, IncomeExpenseItem,
)
from src.schemas import ProfitLossReport, CashFlowReport, BalanceReport


async def generate_pnl_report(
    db: AsyncSession,
    date_from: date,
    date_to: date,
    item_type: str | None = None,
) -> ProfitLossReport:
    """Отчёт о прибылях и убытках (Profit & Loss)."""
    query = select(
        Transaction.item_id,
        Transaction.transaction_type,
        func.sum(Transaction.amount).label("total"),
        func.count(Transaction.id).label("count"),
    ).where(
        Transaction.status == TransactionStatus.CONFIRMED,
        Transaction.transaction_date.between(date_from, date_to),
    )

    if item_type:
        query = query.where(Transaction.transaction_type == item_type)

    query = query.group_by(Transaction.item_id, Transaction.transaction_type)

    result = await db.execute(query)
    rows = result.all()

    items = []
    total_income = Decimal("0")
    total_expense = Decimal("0")

    for row in rows:
        item_result = await db.get(IncomeExpenseItem, row.item_id)
        item_name = item_result.name if item_result else "Unknown"

        entry = {
            "item_id": str(row.item_id),
            "item_name": item_name,
            "transaction_type": row.transaction_type.value if hasattr(row.transaction_type, 'value') else row.transaction_type,
            "total": str(row.total),
            "count": row.count,
        }
        items.append(entry)

        if row.transaction_type == TransactionType.INCOME:
            total_income += row.total
        elif row.transaction_type == TransactionType.EXPENSE:
            total_expense += row.total

    return ProfitLossReport(
        date_from=date_from,
        date_to=date_to,
        total_income=total_income,
        total_expense=total_expense,
        profit=total_income - total_expense,
        items=items,
    )


async def generate_cashflow_report(
    db: AsyncSession,
    date_from: date,
    date_to: date,
    opening_balance: Decimal = Decimal("0"),
) -> CashFlowReport:
    """Отчёт о движении денежных средств (Cash Flow)."""
    income_query = select(func.sum(Transaction.amount)).where(
        Transaction.transaction_type == TransactionType.INCOME,
        Transaction.status == TransactionStatus.CONFIRMED,
        Transaction.transaction_date.between(date_from, date_to),
    )
    expense_query = select(func.sum(Transaction.amount)).where(
        Transaction.transaction_type == TransactionType.EXPENSE,
        Transaction.status == TransactionStatus.CONFIRMED,
        Transaction.transaction_date.between(date_from, date_to),
    )

    income_result = await db.execute(income_query)
    expense_result = await db.execute(expense_query)

    total_income = income_result.scalar() or Decimal("0")
    total_expense = expense_result.scalar() or Decimal("0")

    # Детализация по дням
    daily_query = select(
        Transaction.transaction_date,
        Transaction.transaction_type,
        func.sum(Transaction.amount).label("daily_total"),
    ).where(
        Transaction.status == TransactionStatus.CONFIRMED,
        Transaction.transaction_date.between(date_from, date_to),
    ).group_by(
        Transaction.transaction_date,
        Transaction.transaction_type,
    ).order_by(Transaction.transaction_date)

    daily_result = await db.execute(daily_query)
    flows = []
    for row in daily_result.all():
        flows.append({
            "date": row.transaction_date.isoformat(),
            "type": row.transaction_type.value if hasattr(row.transaction_type, 'value') else row.transaction_type,
            "amount": str(row.daily_total),
        })

    return CashFlowReport(
        date_from=date_from,
        date_to=date_to,
        opening_balance=opening_balance,
        total_income=total_income,
        total_expense=total_expense,
        closing_balance=opening_balance + total_income - total_expense,
        flows=flows,
    )


async def generate_balance_report(
    db: AsyncSession,
    as_of_date: date,
) -> BalanceReport:
    """Балансовый отчёт (упрощённый)."""
    # Активы = все подтверждённые доходы
    assets_query = select(func.sum(Transaction.amount)).where(
        Transaction.transaction_type == TransactionType.INCOME,
        Transaction.status == TransactionStatus.CONFIRMED,
        Transaction.transaction_date <= as_of_date,
    )
    assets_result = await db.execute(assets_query)
    assets = assets_result.scalar() or Decimal("0")

    # Обязательства = все подтверждённые расходы
    liabilities_query = select(func.sum(Transaction.amount)).where(
        Transaction.transaction_type == TransactionType.EXPENSE,
        Transaction.status == TransactionStatus.CONFIRMED,
        Transaction.transaction_date <= as_of_date,
    )
    liabilities_result = await db.execute(liabilities_query)
    liabilities = liabilities_result.scalar() or Decimal("0")

    equity = assets - liabilities

    return BalanceReport(
        as_of_date=as_of_date,
        assets=assets,
        liabilities=liabilities,
        equity=equity,
        details={
            "note": "Упрощённый баланс. Для полного требуется учёт основных средств и обязательств.",
        },
    )
