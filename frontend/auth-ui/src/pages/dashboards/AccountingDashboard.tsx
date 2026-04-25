import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  LogOut, User, Shield, Home, Calculator, FileText, Users,
  TrendingUp, TrendingDown, BarChart3, Wallet, Plus, RefreshCw,
  CheckCircle, XCircle, Clock, DollarSign, Calendar, Building2,
  ArrowUpRight, ArrowDownRight, Receipt, FileCheck, PieChart,
  Download, Search, Filter, Eye, Trash2, Edit
} from "lucide-react";
import { useAuthStore } from "../../services/authStore";
import { ParticleBackground } from "../../components/ParticleBackground";
import { LeftSidebar } from "../../components/LeftSidebar";
import { getRoleDisplayName } from "../../utils/roles";

// ============================================
// Types
// ============================================

interface IncomeExpenseItem {
  id: string;
  name: string;
  code: string;
  item_type: "income" | "expense" | "transfer";
  description?: string;
  is_active: boolean;
}

interface Counterparty {
  id: string;
  name: string;
  inn?: string;
  kpp?: string;
  contact_email?: string;
  contact_phone?: string;
  is_active: boolean;
}

interface Transaction {
  id: string;
  item_id: string;
  counterparty_id?: string;
  amount: string;
  currency: string;
  transaction_type: "income" | "expense" | "transfer";
  status: "draft" | "pending" | "confirmed" | "cancelled";
  transaction_date: string;
  description?: string;
  is_synced_1c: boolean;
}

interface Document {
  id: string;
  doc_number: string;
  doc_date: string;
  doc_type: "invoice" | "act" | "waybill" | "invoice_received" | "invoice_issued";
  counterparty_id?: string;
  amount?: string;
  currency: string;
  is_paid: boolean;
  is_synced_1c: boolean;
}

interface Budget {
  id: string;
  name: string;
  item_id: string;
  period_start: string;
  period_end: string;
  planned_amount: string;
  actual_amount: string;
  currency: string;
  status: "draft" | "active" | "closed";
}

interface PnLReport {
  total_income: string;
  total_expense: string;
  profit: string;
  items: Array<{ item_name: string; transaction_type: string; total: string; count: number }>;
}

// ============================================
// API Client
// ============================================

const API_BASE = "http://localhost:8002/api/v1";

async function api<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

// ============================================
// Card Component
// ============================================

function StatCard({
  title, value, icon, color, subtitle,
}: {
  title: string; value: string; icon: React.ReactNode;
  color: string; subtitle?: string;
}) {
  return (
    <div className="card p-6 animate-slide-up">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-neutral-500 mb-1">{title}</p>
          <p className="text-3xl font-bold text-white">{value}</p>
          {subtitle && <p className="text-xs text-neutral-600 mt-1">{subtitle}</p>}
        </div>
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center"
          style={{ background: `${color}20` }}
        >
          <div style={{ color }}>{icon}</div>
        </div>
      </div>
    </div>
  );
}

function SectionCard({
  title, icon, children, actions,
}: {
  title: string; icon: React.ReactNode; children: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="card p-6 animate-slide-up">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="text-red-800">{icon}</div>
          <h3 className="text-lg font-semibold text-white">{title}</h3>
        </div>
        {actions}
      </div>
      {children}
    </div>
  );
}

// ============================================
// Main Component
// ============================================

export function AccountingDashboard() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "transactions" | "documents" | "counterparties" | "budgets" | "reports">("overview");

  // Data states
  const [items, setItems] = useState<IncomeExpenseItem[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [counterparties, setCounterparties] = useState<Counterparty[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [pnlReport, setPnlReport] = useState<PnLReport | null>(null);
  const [loading, setLoading] = useState(false);

  // Modal states
  const [showTxnModal, setShowTxnModal] = useState(false);
  const [showDocModal, setShowDocModal] = useState(false);
  const [newTxn, setNewTxn] = useState({ item_id: "", amount: "", transaction_type: "income" as const, transaction_date: new Date().toISOString().split("T")[0], description: "" });
  const [newDoc, setNewDoc] = useState({ doc_number: "", doc_date: new Date().toISOString().split("T")[0], doc_type: "invoice" as const, amount: "" });

  const displayName = getRoleDisplayName("Бухгалтерия");

  // ============================================
  // Data fetching
  // ============================================

  async function loadData() {
    setLoading(true);
    try {
      const [itemsRes, txnsRes, docsRes, cpRes, budgetsRes] = await Promise.all([
        api<{ items: IncomeExpenseItem[] }>("/items?is_active=true&page_size=100"),
        api<{ items: Transaction[] }>("/transactions?page_size=20"),
        api<{ items: Document[] }>("/documents?page_size=20"),
        api<{ items: Counterparty[] }>("/counterparties?is_active=true&page_size=100"),
        api<{ items: Budget[] }>("/budgets?page_size=20"),
      ]);
      setItems(itemsRes.items);
      setTransactions(txnsRes.items);
      setDocuments(docsRes.items);
      setCounterparties(cpRes.items);
      setBudgets(budgetsRes.items);

      // Load P&L
      const today = new Date();
      const pnlRes = await api<PnLReport>(
        `/reports/pnl?date_from=${today.getFullYear()}-01-01&date_to=${today.getFullYear()}-12-31`
      );
      setPnlReport(pnlRes);
    } catch (err) {
      console.error("Failed to load accounting data:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData(); }, []);

  // ============================================
  // Actions
  // ============================================

  async function createTransaction() {
    if (!newTxn.item_id || !newTxn.amount) return;
    await api("/transactions", {
      method: "POST",
      body: JSON.stringify(newTxn),
    });
    setShowTxnModal(false);
    setNewTxn({ item_id: "", amount: "", transaction_type: "income", transaction_date: new Date().toISOString().split("T")[0], description: "" });
    loadData();
  }

  async function confirmTransaction(id: string) {
    await api(`/transactions/${id}/confirm`, { method: "POST" });
    loadData();
  }

  async function cancelTransaction(id: string) {
    await api(`/transactions/${id}/cancel`, { method: "POST" });
    loadData();
  }

  async function createDocument() {
    if (!newDoc.doc_number) return;
    await api("/documents", {
      method: "POST",
      body: JSON.stringify(newDoc),
    });
    setShowDocModal(false);
    setNewDoc({ doc_number: "", doc_date: new Date().toISOString().split("T")[0], doc_type: "invoice", amount: "" });
    loadData();
  }

  async function markPaid(id: string) {
    await api(`/documents/${id}/pay`, { method: "POST" });
    loadData();
  }

  // ============================================
  // Helpers
  // ============================================

  const formatMoney = (amount: string) =>
    new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB" }).format(parseFloat(amount));

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
      draft: { label: "Черновик", color: "#78716C", icon: <Clock className="w-3 h-3" /> },
      pending: { label: "Ожидает", color: "#CA8A04", icon: <Clock className="w-3 h-3" /> },
      confirmed: { label: "Подтверждён", color: "#16A34A", icon: <CheckCircle className="w-3 h-3" /> },
      cancelled: { label: "Отменён", color: "#DC2626", icon: <XCircle className="w-3 h-3" /> },
    };
    const s = map[status] || { label: status, color: "#78716C", icon: null };
    return (
      <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full" style={{ background: `${s.color}20`, color: s.color }}>
        {s.icon} {s.label}
      </span>
    );
  };

  const docTypeLabel = (t: string) => {
    const map: Record<string, string> = {
      invoice: "Счёт", act: "Акт", waybill: "Накладная",
      invoice_received: "Получ. с/ф", invoice_issued: "Выданный с/ф",
    };
    return map[t] || t;
  };

  const itemName = (id: string) => items.find((i) => i.id === id)?.name || "—";
  const cpName = (id?: string) => (id ? counterparties.find((c) => c.id === id)?.name || "—" : "—");

  // ============================================
  // Render
  // ============================================

  return (
    <div className="relative min-h-screen bg-black">
      <div className="fixed inset-0 bg-black" style={{ zIndex: 0 }} />
      <ParticleBackground />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at center, rgba(127, 29, 29, 0.08) 0%, rgba(0, 0, 0, 0.98) 60%)",
          zIndex: 1,
        }}
      />

      <LeftSidebar
        isCollapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      <div
        className="relative transition-all duration-300"
        style={{ zIndex: 10, marginLeft: sidebarCollapsed ? "70px" : "260px" }}
      >
        {/* Header */}
        <header className="bg-neutral-950/70 backdrop-blur-2xl border-b border-neutral-800/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button onClick={() => navigate("/dashboard/admin")} className="p-2 rounded-lg hover:bg-neutral-800/50 transition-colors" title="На главную">
                  <Home className="w-5 h-5 text-neutral-400" />
                </button>
                <img src="/logo-header.png" alt="RADONEZH.DEV" className="h-10 w-auto" />
                <div className="h-6 w-px bg-neutral-800" />
                <div>
                  <h1 className="text-lg font-semibold text-white flex items-center gap-2">
                    <Calculator className="w-5 h-5" style={{ color: "#B91C1C" }} />
                    {displayName}
                  </h1>
                  <p className="text-xs text-neutral-500">Бухгалтерский учёт и отчёты</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={loadData} className="p-2 rounded-lg hover:bg-neutral-800/50 transition-colors" title="Обновить">
                  <RefreshCw className={`w-5 h-5 text-neutral-400 ${loading ? "animate-spin" : ""}`} />
                </button>
                <button onClick={async () => { await logout(); navigate("/login"); }} className="btn-secondary flex items-center gap-2">
                  <LogOut className="w-4 h-4" /> Выйти
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex gap-1 overflow-x-auto">
            {[
              { key: "overview" as const, label: "Обзор", icon: <BarChart3 className="w-4 h-4" /> },
              { key: "transactions" as const, label: "Проводки", icon: <ArrowUpRight className="w-4 h-4" /> },
              { key: "documents" as const, label: "Документы", icon: <FileText className="w-4 h-4" /> },
              { key: "counterparties" as const, label: "Контрагенты", icon: <Users className="w-4 h-4" /> },
              { key: "budgets" as const, label: "Бюджеты", icon: <PieChart className="w-4 h-4" /> },
              { key: "reports" as const, label: "Отчёты", icon: <TrendingUp className="w-4 h-4" /> },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 whitespace-nowrap transition-colors ${
                  activeTab === tab.key
                    ? "text-white"
                    : "text-neutral-500 hover:text-neutral-300 hover:bg-neutral-900/50"
                }`}
                style={activeTab === tab.key ? { background: "rgba(127, 29, 29, 0.3)" } : {}}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">

          {/* ==================== OVERVIEW ==================== */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Stats */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                  title="Доходы (год)"
                  value={pnlReport ? formatMoney(pnlReport.total_income) : "—"}
                  icon={<TrendingUp className="w-6 h-6" />}
                  color="#16A34A"
                />
                <StatCard
                  title="Расходы (год)"
                  value={pnlReport ? formatMoney(pnlReport.total_expense) : "—"}
                  icon={<TrendingDown className="w-6 h-6" />}
                  color="#DC2626"
                />
                <StatCard
                  title="Прибыль"
                  value={pnlReport ? formatMoney(pnlReport.profit) : "—"}
                  icon={<DollarSign className="w-6 h-6" />}
                  color={pnlReport && parseFloat(pnlReport.profit) >= 0 ? "#16A34A" : "#DC2626"}
                />
                <StatCard
                  title="Документов"
                  value={String(documents.length)}
                  icon={<FileCheck className="w-6 h-6" />}
                  color="#3B82F6"
                  subtitle={`Оплачено: ${documents.filter((d) => d.is_paid).length}`}
                />
              </div>

              {/* Quick Actions */}
              <SectionCard title="Быстрые действия" icon={<Calculator className="w-5 h-5" />}>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <button onClick={() => setActiveTab("transactions")} className="p-4 rounded-xl border border-neutral-800 hover:border-red-900/50 transition-colors text-left">
                    <ArrowUpRight className="w-6 h-6 mb-2" style={{ color: "#B91C1C" }} />
                    <p className="text-sm font-medium text-white">Новая проводка</p>
                    <p className="text-xs text-neutral-600">Доход / Расход</p>
                  </button>
                  <button onClick={() => { setActiveTab("documents"); setShowDocModal(true); }} className="p-4 rounded-xl border border-neutral-800 hover:border-red-900/50 transition-colors text-left">
                    <Receipt className="w-6 h-6 mb-2" style={{ color: "#B91C1C" }} />
                    <p className="text-sm font-medium text-white">Создать документ</p>
                    <p className="text-xs text-neutral-600">Счёт, Акт, Накладная</p>
                  </button>
                  <button onClick={() => setActiveTab("counterparties")} className="p-4 rounded-xl border border-neutral-800 hover:border-red-900/50 transition-colors text-left">
                    <Building2 className="w-6 h-6 mb-2" style={{ color: "#B91C1C" }} />
                    <p className="text-sm font-medium text-white">Контрагенты</p>
                    <p className="text-xs text-neutral-600">{counterparties.length} записей</p>
                  </button>
                  <button onClick={() => setActiveTab("reports")} className="p-4 rounded-xl border border-neutral-800 hover:border-red-900/50 transition-colors text-left">
                    <BarChart3 className="w-6 h-6 mb-2" style={{ color: "#B91C1C" }} />
                    <p className="text-sm font-medium text-white">Отчёты</p>
                    <p className="text-xs text-neutral-600">P&L, CashFlow, Баланс</p>
                  </button>
                </div>
              </SectionCard>

              {/* Recent Transactions */}
              <SectionCard
                title="Последние проводки"
                icon={<Wallet className="w-5 h-5" />}
                actions={<button onClick={() => setActiveTab("transactions")} className="text-xs text-neutral-500 hover:text-neutral-300">Все →</button>}
              >
                {transactions.length === 0 ? (
                  <p className="text-sm text-neutral-600 text-center py-4">Нет проводок</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-neutral-500 border-b border-neutral-800">
                          <th className="text-left py-2 pr-4 font-medium">Дата</th>
                          <th className="text-left py-2 pr-4 font-medium">Статья</th>
                          <th className="text-left py-2 pr-4 font-medium">Тип</th>
                          <th className="text-right py-2 pr-4 font-medium">Сумма</th>
                          <th className="text-center py-2 font-medium">Статус</th>
                        </tr>
                      </thead>
                      <tbody>
                        {transactions.slice(0, 5).map((txn) => (
                          <tr key={txn.id} className="border-b border-neutral-800/50">
                            <td className="py-2 pr-4 text-neutral-400">{txn.transaction_date}</td>
                            <td className="py-2 pr-4 text-white">{itemName(txn.item_id)}</td>
                            <td className="py-2 pr-4">
                              <span className={`text-xs ${txn.transaction_type === "income" ? "text-green-400" : txn.transaction_type === "expense" ? "text-red-400" : "text-neutral-400"}`}>
                                {txn.transaction_type === "income" ? "↑ Доход" : txn.transaction_type === "expense" ? "↓ Расход" : "↔ Перевод"}
                              </span>
                            </td>
                            <td className={`py-2 pr-4 text-right font-medium ${txn.transaction_type === "income" ? "text-green-400" : "text-red-400"}`}>
                              {txn.transaction_type === "income" ? "+" : "−"}{formatMoney(txn.amount)}
                            </td>
                            <td className="py-2 text-center">{getStatusBadge(txn.status)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </SectionCard>
            </div>
          )}

          {/* ==================== TRANSACTIONS ==================== */}
          {activeTab === "transactions" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-white">Проводки</h2>
                <button onClick={() => setShowTxnModal(true)} className="btn-primary flex items-center gap-2 text-sm">
                  <Plus className="w-4 h-4" /> Новая проводка
                </button>
              </div>

              <div className="card p-6 animate-slide-up overflow-x-auto">
                {transactions.length === 0 ? (
                  <p className="text-sm text-neutral-600 text-center py-4">Нет проводок</p>
                ) : (
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-neutral-500 border-b border-neutral-800">
                        <th className="text-left py-2 px-3 font-medium">Дата</th>
                        <th className="text-left py-2 px-3 font-medium">Статья</th>
                        <th className="text-left py-2 px-3 font-medium">Контрагент</th>
                        <th className="text-left py-2 px-3 font-medium">Тип</th>
                        <th className="text-right py-2 px-3 font-medium">Сумма</th>
                        <th className="text-center py-2 px-3 font-medium">Статус</th>
                        <th className="text-center py-2 px-3 font-medium">1С</th>
                        <th className="text-center py-2 px-3 font-medium">Действия</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.map((txn) => (
                        <tr key={txn.id} className="border-b border-neutral-800/50 hover:bg-neutral-900/30">
                          <td className="py-2 px-3 text-neutral-400">{txn.transaction_date}</td>
                          <td className="py-2 px-3 text-white">{itemName(txn.item_id)}</td>
                          <td className="py-2 px-3 text-neutral-400">{cpName(txn.counterparty_id)}</td>
                          <td className="py-2 px-3">
                            <span className={txn.transaction_type === "income" ? "text-green-400" : txn.transaction_type === "expense" ? "text-red-400" : "text-neutral-400"}>
                              {txn.transaction_type === "income" ? "↑ Доход" : txn.transaction_type === "expense" ? "↓ Расход" : "↔ Перевод"}
                            </span>
                          </td>
                          <td className={`py-2 px-3 text-right font-medium ${txn.transaction_type === "income" ? "text-green-400" : "text-red-400"}`}>
                            {formatMoney(txn.amount)}
                          </td>
                          <td className="py-2 px-3 text-center">{getStatusBadge(txn.status)}</td>
                          <td className="py-2 px-3 text-center">
                            {txn.is_synced_1c ? <CheckCircle className="w-4 h-4 text-green-500 mx-auto" /> : <XCircle className="w-4 h-4 text-neutral-700 mx-auto" />}
                          </td>
                          <td className="py-2 px-3 text-center">
                            <div className="flex items-center justify-center gap-1">
                              {txn.status === "draft" && (
                                <>
                                  <button onClick={() => confirmTransaction(txn.id)} className="p-1 rounded hover:bg-green-900/30" title="Подтвердить">
                                    <CheckCircle className="w-4 h-4 text-green-500" />
                                  </button>
                                  <button onClick={() => cancelTransaction(txn.id)} className="p-1 rounded hover:bg-red-900/30" title="Отменить">
                                    <XCircle className="w-4 h-4 text-red-500" />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* ==================== DOCUMENTS ==================== */}
          {activeTab === "documents" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-white">Документы</h2>
                <button onClick={() => setShowDocModal(true)} className="btn-primary flex items-center gap-2 text-sm">
                  <Plus className="w-4 h-4" /> Создать документ
                </button>
              </div>

              <div className="card p-6 animate-slide-up overflow-x-auto">
                {documents.length === 0 ? (
                  <p className="text-sm text-neutral-600 text-center py-4">Нет документов</p>
                ) : (
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-neutral-500 border-b border-neutral-800">
                        <th className="text-left py-2 px-3 font-medium">Номер</th>
                        <th className="text-left py-2 px-3 font-medium">Дата</th>
                        <th className="text-left py-2 px-3 font-medium">Тип</th>
                        <th className="text-left py-2 px-3 font-medium">Контрагент</th>
                        <th className="text-right py-2 px-3 font-medium">Сумма</th>
                        <th className="text-center py-2 px-3 font-medium">Оплата</th>
                        <th className="text-center py-2 px-3 font-medium">1С</th>
                        <th className="text-center py-2 px-3 font-medium">Действия</th>
                      </tr>
                    </thead>
                    <tbody>
                      {documents.map((doc) => (
                        <tr key={doc.id} className="border-b border-neutral-800/50 hover:bg-neutral-900/30">
                          <td className="py-2 px-3 text-white font-medium">{doc.doc_number}</td>
                          <td className="py-2 px-3 text-neutral-400">{doc.doc_date}</td>
                          <td className="py-2 px-3 text-neutral-300">{docTypeLabel(doc.doc_type)}</td>
                          <td className="py-2 px-3 text-neutral-400">{cpName(doc.counterparty_id)}</td>
                          <td className="py-2 px-3 text-right text-white font-medium">{doc.amount ? formatMoney(doc.amount) : "—"}</td>
                          <td className="py-2 px-3 text-center">
                            {doc.is_paid ? <CheckCircle className="w-4 h-4 text-green-500 mx-auto" /> : <Clock className="w-4 h-4 text-neutral-600 mx-auto" />}
                          </td>
                          <td className="py-2 px-3 text-center">
                            {doc.is_synced_1c ? <CheckCircle className="w-4 h-4 text-green-500 mx-auto" /> : <XCircle className="w-4 h-4 text-neutral-700 mx-auto" />}
                          </td>
                          <td className="py-2 px-3 text-center">
                            {!doc.is_paid && (
                              <button onClick={() => markPaid(doc.id)} className="p-1 rounded hover:bg-green-900/30" title="Отметить оплаченным">
                                <DollarSign className="w-4 h-4 text-green-500" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* ==================== COUNTERPARTIES ==================== */}
          {activeTab === "counterparties" && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-white">Контрагенты</h2>
              <div className="card p-6 animate-slide-up overflow-x-auto">
                {counterparties.length === 0 ? (
                  <p className="text-sm text-neutral-600 text-center py-4">Нет контрагентов. Добавьте через API.</p>
                ) : (
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-neutral-500 border-b border-neutral-800">
                        <th className="text-left py-2 px-3 font-medium">Название</th>
                        <th className="text-left py-2 px-3 font-medium">ИНН</th>
                        <th className="text-left py-2 px-3 font-medium">КПП</th>
                        <th className="text-left py-2 px-3 font-medium">Email</th>
                        <th className="text-left py-2 px-3 font-medium">Телефон</th>
                      </tr>
                    </thead>
                    <tbody>
                      {counterparties.map((cp) => (
                        <tr key={cp.id} className="border-b border-neutral-800/50 hover:bg-neutral-900/30">
                          <td className="py-2 px-3 text-white font-medium">{cp.name}</td>
                          <td className="py-2 px-3 text-neutral-400">{cp.inn || "—"}</td>
                          <td className="py-2 px-3 text-neutral-400">{cp.kpp || "—"}</td>
                          <td className="py-2 px-3 text-neutral-400">{cp.contact_email || "—"}</td>
                          <td className="py-2 px-3 text-neutral-400">{cp.contact_phone || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {/* ==================== BUDGETS ==================== */}
          {activeTab === "budgets" && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-white">Бюджеты</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {budgets.length === 0 ? (
                  <p className="text-sm text-neutral-600 col-span-3 text-center py-4">Нет бюджетов</p>
                ) : (
                  budgets.map((b) => {
                    const pct = parseFloat(b.planned_amount) > 0
                      ? Math.min(100, (parseFloat(b.actual_amount) / parseFloat(b.planned_amount)) * 100)
                      : 0;
                    return (
                      <div key={b.id} className="card p-5 animate-slide-up">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium text-white">{b.name}</h4>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${
                            b.status === "active" ? "bg-green-900/30 text-green-400" :
                            b.status === "closed" ? "bg-neutral-800 text-neutral-500" :
                            "bg-yellow-900/30 text-yellow-400"
                          }`}>
                            {b.status === "active" ? "Активен" : b.status === "closed" ? "Закрыт" : "Черновик"}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-500 mb-3">{b.period_start} — {b.period_end}</p>
                        <div className="flex justify-between text-xs text-neutral-400 mb-1">
                          <span>Факт: {formatMoney(b.actual_amount)}</span>
                          <span>План: {formatMoney(b.planned_amount)}</span>
                        </div>
                        <div className="w-full bg-neutral-800 rounded-full h-2">
                          <div className="h-2 rounded-full transition-all" style={{ width: `${pct}%`, background: pct > 100 ? "#DC2626" : "#16A34A" }} />
                        </div>
                        <p className="text-xs text-neutral-500 mt-1 text-center">{pct.toFixed(0)}%</p>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* ==================== REPORTS ==================== */}
          {activeTab === "reports" && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-white">Отчёты</h2>

              {pnlReport && (
                <SectionCard title="Отчёт о прибылях и убытках (P&L)" icon={<BarChart3 className="w-5 h-5" />}>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="text-center p-4 rounded-xl bg-green-950/20 border border-green-900/30">
                      <p className="text-xs text-green-500 mb-1">Доходы</p>
                      <p className="text-xl font-bold text-green-400">{formatMoney(pnlReport.total_income)}</p>
                    </div>
                    <div className="text-center p-4 rounded-xl bg-red-950/20 border border-red-900/30">
                      <p className="text-xs text-red-500 mb-1">Расходы</p>
                      <p className="text-xl font-bold text-red-400">{formatMoney(pnlReport.total_expense)}</p>
                    </div>
                    <div className="text-center p-4 rounded-xl" style={{ background: parseFloat(pnlReport.profit) >= 0 ? "rgba(22,163,74,0.1)" : "rgba(220,38,38,0.1)", border: `1px solid ${parseFloat(pnlReport.profit) >= 0 ? "rgba(22,163,74,0.3)" : "rgba(220,38,38,0.3)"}` }}>
                      <p className="text-xs mb-1" style={{ color: parseFloat(pnlReport.profit) >= 0 ? "#16A34A" : "#DC2626" }}>Прибыль</p>
                      <p className="text-xl font-bold" style={{ color: parseFloat(pnlReport.profit) >= 0 ? "#22C55E" : "#EF4444" }}>{formatMoney(pnlReport.profit)}</p>
                    </div>
                  </div>
                  {pnlReport.items.length > 0 && (
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-neutral-500 border-b border-neutral-800">
                          <th className="text-left py-2 font-medium">Статья</th>
                          <th className="text-left py-2 font-medium">Тип</th>
                          <th className="text-right py-2 font-medium">Сумма</th>
                          <th className="text-center py-2 font-medium">Кол-во</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pnlReport.items.map((item, i) => (
                          <tr key={i} className="border-b border-neutral-800/50">
                            <td className="py-2 text-white">{item.item_name}</td>
                            <td className="py-2">
                              <span className={item.transaction_type === "income" ? "text-green-400" : "text-red-400"}>
                                {item.transaction_type === "income" ? "Доход" : "Расход"}
                              </span>
                            </td>
                            <td className="py-2 text-right font-medium">{formatMoney(item.total)}</td>
                            <td className="py-2 text-center text-neutral-500">{item.count}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </SectionCard>
              )}
            </div>
          )}
        </main>

        {/* ==================== MODALS ==================== */}

        {/* New Transaction Modal */}
        {showTxnModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50" onClick={() => setShowTxnModal(false)}>
            <div className="bg-neutral-950 border border-neutral-800 rounded-2xl p-6 w-full max-w-md mx-4" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-lg font-bold text-white mb-4">Новая проводка</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-neutral-400 mb-1">Тип</label>
                  <select value={newTxn.transaction_type} onChange={(e) => setNewTxn({ ...newTxn, transaction_type: e.target.value as any })}
                    className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white">
                    <option value="income">↑ Доход</option>
                    <option value="expense">↓ Расход</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-neutral-400 mb-1">Статья</label>
                  <select value={newTxn.item_id} onChange={(e) => setNewTxn({ ...newTxn, item_id: e.target.value })}
                    className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white">
                    <option value="">Выберите статью</option>
                    {items.filter((i) => i.item_type === newTxn.transaction_type).map((i) => (
                      <option key={i.id} value={i.id}>{i.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-neutral-400 mb-1">Сумма (₽)</label>
                  <input type="number" value={newTxn.amount} onChange={(e) => setNewTxn({ ...newTxn, amount: e.target.value })}
                    className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white" placeholder="0.00" />
                </div>
                <div>
                  <label className="block text-sm text-neutral-400 mb-1">Дата</label>
                  <input type="date" value={newTxn.transaction_date} onChange={(e) => setNewTxn({ ...newTxn, transaction_date: e.target.value })}
                    className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white" />
                </div>
                <div>
                  <label className="block text-sm text-neutral-400 mb-1">Описание</label>
                  <textarea value={newTxn.description} onChange={(e) => setNewTxn({ ...newTxn, description: e.target.value })}
                    className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white" rows={2} placeholder="Комментарий..." />
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setShowTxnModal(false)} className="flex-1 btn-secondary">Отмена</button>
                  <button onClick={createTransaction} className="flex-1 btn-primary">Создать</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* New Document Modal */}
        {showDocModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50" onClick={() => setShowDocModal(false)}>
            <div className="bg-neutral-950 border border-neutral-800 rounded-2xl p-6 w-full max-w-md mx-4" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-lg font-bold text-white mb-4">Новый документ</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-neutral-400 mb-1">Тип</label>
                  <select value={newDoc.doc_type} onChange={(e) => setNewDoc({ ...newDoc, doc_type: e.target.value as any })}
                    className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white">
                    <option value="invoice">Счёт</option>
                    <option value="act">Акт</option>
                    <option value="waybill">Накладная</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-neutral-400 mb-1">Номер</label>
                  <input type="text" value={newDoc.doc_number} onChange={(e) => setNewDoc({ ...newDoc, doc_number: e.target.value })}
                    className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white" placeholder="INV-2025-0001" />
                </div>
                <div>
                  <label className="block text-sm text-neutral-400 mb-1">Дата</label>
                  <input type="date" value={newDoc.doc_date} onChange={(e) => setNewDoc({ ...newDoc, doc_date: e.target.value })}
                    className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white" />
                </div>
                <div>
                  <label className="block text-sm text-neutral-400 mb-1">Сумма (₽)</label>
                  <input type="number" value={newDoc.amount} onChange={(e) => setNewDoc({ ...newDoc, amount: e.target.value })}
                    className="w-full px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-white" placeholder="0.00" />
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setShowDocModal(false)} className="flex-1 btn-secondary">Отмена</button>
                  <button onClick={createDocument} className="flex-1 btn-primary">Создать</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="mt-12 py-6 border-t border-neutral-800/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <p className="text-xs text-neutral-700">© 2026 RADONEZH.DEV — {displayName}</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
