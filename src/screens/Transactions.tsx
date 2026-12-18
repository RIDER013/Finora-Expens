/**
 * Transactions Screen: search, filter by category/type, list grouped by date, edit/delete with in-app confirmation sheet
 */
import React, { useState } from 'react';
import { Transaction } from '../utils/storage';
import { Localized } from '../utils/i18n';
import { formatCurrency } from '../logic/money';
import { CategoryIcon } from '../components/CategoryIcon';
import { Search, Filter, Trash2, Edit2, ArrowUpRight, ArrowDownRight, Calendar, AlertTriangle, X, Plus } from 'lucide-react';

interface TransactionsProps {
  transactions: Transaction[];
  onDeleteTransaction: (id: string, deleteFuture?: boolean) => void;
  onEditTransaction: (id: string) => void;
  onAddTransaction: () => void;
  expenseCategories: string[];
  incomeCategories: string[];
  currency: string;
  numberFormat: 'indian' | 'international';
  showRunningBalance?: boolean;
  language: 'en' | 'hi' | 'mr';
}

export const Transactions: React.FC<TransactionsProps> = ({
  transactions,
  onDeleteTransaction,
  onEditTransaction,
  onAddTransaction,
  expenseCategories,
  incomeCategories,
  currency,
  numberFormat,
  showRunningBalance = false,
  language,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'expense' | 'income'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const deleteTarget = deleteTargetId ? transactions.find((t) => t.id === deleteTargetId) : undefined;
  const deleteTargetIsRecurring = !!deleteTarget && (!!deleteTarget.recurrenceSourceId || !!deleteTarget.repeatMonthly || !!deleteTarget.recurrenceRule);

  const allCategories = Array.from(new Set([...expenseCategories, ...incomeCategories]));

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const numericQuery = normalizedQuery.replace(/[₹,\s]/g, '');
  const queryAmountPaise = /^\d+(\.\d{1,2})?$/.test(numericQuery)
    ? Math.round(Number(numericQuery) * 100)
    : null;

  const filtered = transactions.filter((t) => {
    const searchableDate = t.date.toLowerCase();
    const matchesText =
      t.note.toLowerCase().includes(normalizedQuery) ||
      t.category.toLowerCase().includes(normalizedQuery) ||
      t.method.toLowerCase().includes(normalizedQuery) ||
      searchableDate.includes(normalizedQuery) ||
      searchableDate.split('-').reverse().join('/').includes(normalizedQuery);
    const matchesAmount = queryAmountPaise !== null && t.amountPaise === queryAmountPaise;
    const matchesSearch = !normalizedQuery || matchesText || matchesAmount;
    const matchesType = typeFilter === 'all' || t.type === typeFilter;
    const matchesCategory = categoryFilter === 'all' || t.category === categoryFilter;
    return matchesSearch && matchesType && matchesCategory;
  });

  filtered.sort((a, b) => b.date.localeCompare(a.date));

  const runningBalanceById = new Map<string, number>();
  const originalOrder = new Map(transactions.map((transaction, index) => [transaction.id, index]));
  let runningBalance = 0;
  [...transactions].sort((a, b) => a.date.localeCompare(b.date) || (originalOrder.get(b.id)! - originalOrder.get(a.id)!)).forEach((transaction) => {
    runningBalance += transaction.type === 'income' ? transaction.amountPaise : -transaction.amountPaise;
    runningBalanceById.set(transaction.id, runningBalance);
  });

  const selectedCategoryTotals = categoryFilter === 'all' ? null : filtered.reduce((totals, transaction) => { if (transaction.type === 'income') totals.income += transaction.amountPaise; else totals.expense += transaction.amountPaise; return totals; }, { income: 0, expense: 0 });

  // Group by date
  const grouped: { [date: string]: Transaction[] } = {};
  for (const t of filtered) {
    if (!grouped[t.date]) {
      grouped[t.date] = [];
    }
    grouped[t.date].push(t);
  }

  const sortedDates = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

  return (
    <Localized language={language}>
    <div className="rider-screen rider-history space-y-5 pb-24">
      <div className="relative overflow-hidden rounded-3xl border border-sky-400/20 bg-gradient-to-br from-[#142943] via-[#10233b] to-[#0b1729] p-5 shadow-xl shadow-sky-950/20"><div className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-sky-400/10 blur-2xl" /><p className="text-[10px] font-bold uppercase tracking-[0.22em] text-sky-300">RIDER • MONEY ACTIVITY</p><div className="mt-2 flex items-end justify-between gap-3"><div><h2 className="text-2xl font-black tracking-tight text-white">Transaction History</h2><p className="mt-1 text-xs text-slate-300">Search, filter and manage every transaction.</p></div><div className="flex shrink-0 flex-col items-end gap-2"><span className="rounded-2xl border border-sky-300/20 bg-sky-300/10 px-3 py-2 text-center"><strong className="block text-lg text-sky-300">{transactions.length}</strong><span className="text-[9px] uppercase tracking-wider text-slate-300">Records</span></span><button type="button" onClick={onAddTransaction} className="inline-flex items-center gap-1 rounded-xl border border-sky-300/30 bg-sky-400/15 px-3 py-2 text-xs font-bold text-sky-200 transition hover:bg-sky-400/25 active:scale-95"><Plus className="h-3.5 w-3.5" />Add</button></div></div></div>
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl border border-sky-400/30 bg-gradient-to-br from-[#102b55] to-[#101b3a] p-3"><p className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">Showing</p><p className="mt-1 text-xl font-black text-cyan-300">{filtered.length}</p><p className="text-[9px] text-slate-400">transactions</p></div>
        <div className="rounded-xl border border-emerald-400/30 bg-gradient-to-br from-[#073d3b] to-[#0b2635] p-3"><p className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">Income</p><p className="mt-1 text-sm font-black text-emerald-300">{formatCurrency(filtered.filter(t=>t.type==='income').reduce((sum,t)=>sum+t.amountPaise,0),currency,numberFormat)}</p></div>
        <div className="rounded-xl border border-rose-400/30 bg-gradient-to-br from-[#421d38] to-[#27172e] p-3"><p className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">Expenses</p><p className="mt-1 text-sm font-black text-rose-300">{formatCurrency(filtered.filter(t=>t.type==='expense').reduce((sum,t)=>sum+t.amountPaise,0),currency,numberFormat)}</p></div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-[var(--color-text-muted)]" />
        <input
          type="text"
          placeholder="Search note, category, method, date or amount..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-[var(--color-surface-card)] border border-[var(--color-border)] rounded-[var(--radius-btn)] pl-10 pr-4 py-3 text-sm text-[var(--color-text-main)] placeholder-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
        />
      </div>

      {/* Filters Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        <button
          onClick={() => setTypeFilter('all')}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
            typeFilter === 'all' ? 'bg-[var(--color-primary)] text-white' : 'bg-[var(--color-surface-card)] text-[var(--color-text-muted)] border border-[var(--color-border)]'
          }`}
        >
          All Types
        </button>
        <button
          onClick={() => setTypeFilter('expense')}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
            typeFilter === 'expense' ? 'bg-[var(--color-expense)] text-white' : 'bg-[var(--color-surface-card)] text-[var(--color-text-muted)] border border-[var(--color-border)]'
          }`}
        >
          Expenses
        </button>
        <button
          onClick={() => setTypeFilter('income')}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
            typeFilter === 'income' ? 'bg-[var(--color-income)] text-white' : 'bg-[var(--color-surface-card)] text-[var(--color-text-muted)] border border-[var(--color-border)]'
          }`}
        >
          Income
        </button>

        <div className="h-5 w-[1px] bg-[var(--color-border)] mx-1" />

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filter by category"
          className="bg-[var(--color-surface-card)] border border-[var(--color-border)] text-[var(--color-text-main)] text-xs rounded-full px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)]"
        >
          <option value="all">All Categories</option>
          {allCategories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {['all', ...allCategories].map((category) => (
          <button key={category} onClick={() => setCategoryFilter(category)} className={`whitespace-nowrap rounded-full border px-3 py-2 text-[10px] font-semibold ${categoryFilter===category?'border-cyan-300 bg-cyan-400/20 text-cyan-200':'border-slate-700 bg-[#0b1830] text-slate-400'}`}>
            {category === 'all' ? 'All' : category}
          </button>
        ))}
      </div>

      {categoryFilter !== 'all' && selectedCategoryTotals && <section className="rounded-xl border border-cyan-400/25 bg-cyan-400/10 px-4 py-3"><p className="text-[10px] font-semibold uppercase tracking-wide text-cyan-200">{categoryFilter} · Category total</p><div className="mt-2 grid grid-cols-2 gap-3"><div><p className="text-[9px] text-emerald-200">Income</p><p className="text-sm font-black text-emerald-300">{formatCurrency(selectedCategoryTotals.income, currency, numberFormat)}</p></div><div><p className="text-[9px] text-rose-200">Expenses</p><p className="text-sm font-black text-rose-300">{formatCurrency(selectedCategoryTotals.expense, currency, numberFormat)}</p></div></div><p className="mt-1 text-[10px] text-slate-300">{filtered.length} matching record{filtered.length === 1 ? '' : 's'}.</p></section>}

      {/* Transactions List */}
      {sortedDates.length === 0 ? (
        <div className="bg-[var(--color-surface-card)] p-12 rounded-[var(--radius-card)] text-center border border-[var(--color-border)] space-y-2">
          <Calendar className="w-10 h-10 text-[var(--color-text-muted)] mx-auto" />
          <h3 className="font-bold text-[var(--color-text-main)]">No transactions found</h3>
          <p className="text-xs text-[var(--color-text-muted)]">Try adjusting your search or filters.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {sortedDates.map((date) => (
            <div key={date} className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--color-text-muted)] px-1">
                <span>{date}</span>
                <span>{grouped[date].length} transaction{grouped[date].length > 1 ? 's' : ''}</span>
              </div>
              <div className="space-y-2">
                {grouped[date].map((t) => (
                  <div
                    key={t.id}
                    className="bg-gradient-to-br from-[#142943] to-[#0d1b30] p-4 rounded-3xl shadow-lg shadow-sky-950/15 border border-sky-400/15 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center ${
                          t.type === 'income' ? 'bg-[var(--color-income-bg)] text-[var(--color-income)]' : 'bg-[var(--color-expense-bg)] text-[var(--color-expense)]'
                        }`}
                      >
                        <CategoryIcon category={t.category} className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center space-x-2">
                          <h4 className="text-sm font-bold text-[var(--color-text-main)] truncate">{t.category}</h4>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--color-border-subtle)] text-[var(--color-text-muted)]">
                            {t.method}
                          </span>
                          {(t.repeatMonthly || t.recurrenceRule || t.recurrenceSourceId) && <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--color-primary-light)] text-[var(--color-primary)]">Recurring</span>}
                        </div>
                        {t.note && <p className="text-xs text-[var(--color-text-muted)] truncate mt-0.5">{t.note}</p>}
                      </div>
                    </div>

                    <div className="flex items-center space-x-3 flex-shrink-0">
                      <div className="text-right">
                        <span
                          className={`text-sm font-bold ${
                            t.type === 'income' ? 'text-[var(--color-income)]' : 'text-[var(--color-expense)]'
                          }`}
                        >
                          {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amountPaise, currency, numberFormat)}
                        </span>
                        {showRunningBalance && <p className="mt-1 text-[10px] font-medium text-slate-400">Balance: {formatCurrency(runningBalanceById.get(t.id) || 0, currency, numberFormat)}</p>}
                      </div>
                      <div className="flex items-center space-x-1 border-l border-[var(--color-border)] pl-2">
                        <button
                          onClick={() => onEditTransaction(t.id)}
                          className="p-1.5 text-[var(--color-text-muted)] hover:text-[var(--color-primary)] transition rounded-lg"
                          aria-label="Edit transaction"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteTargetId(t.id)}
                          className="p-1.5 text-[var(--color-text-muted)] hover:text-[var(--color-expense)] transition rounded-lg"
                          aria-label="Delete transaction"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* In-app Confirmation Sheet for Delete */}
      {deleteTargetId && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-[var(--color-surface)] w-full sm:max-w-md rounded-t-[2rem] sm:rounded-[var(--radius-card)] p-6 space-y-4 shadow-2xl border border-[var(--color-border)] animate-in fade-in slide-in-from-bottom duration-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-[var(--color-expense)]">
                <AlertTriangle className="w-6 h-6" />
                <h3 className="text-lg font-bold text-[var(--color-text-main)]">Delete Transaction</h3>
              </div>
              <button
                onClick={() => setDeleteTargetId(null)}
                className="p-2 text-[var(--color-text-muted)] hover:text-[var(--color-text-main)] rounded-full"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-[var(--color-text-muted)]">
              Choose whether to delete only this occurrence or stop the recurring series. This action cannot be undone.
            </p>
            <div className="flex space-x-3 pt-2">
              <button
                onClick={() => setDeleteTargetId(null)}
                className="flex-1 py-3 px-4 rounded-[var(--radius-btn)] border border-[var(--color-border)] font-semibold text-sm text-[var(--color-text-main)] hover:bg-[var(--color-border-subtle)] transition"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onDeleteTransaction(deleteTargetId, false);
                  setDeleteTargetId(null);
                }}
                className="flex-1 py-3 px-4 rounded-[var(--radius-btn)] bg-[var(--color-expense)] text-white font-semibold text-sm shadow hover:opacity-90 transition"
              >
                Delete only this
              </button>
              {deleteTargetIsRecurring && <button
                onClick={() => {
                  onDeleteTransaction(deleteTargetId, true);
                  setDeleteTargetId(null);
                }}
                className="flex-1 py-3 px-3 rounded-[var(--radius-btn)] border border-[var(--color-expense)]/50 text-[var(--color-expense)] font-semibold text-xs hover:bg-[var(--color-expense-bg)] transition"
              >
                {deleteTarget?.recurrenceSourceId ? 'This & future' : 'Delete series'}
              </button>}
            </div>
          </div>
        </div>
      )}
    </div>
    </Localized>
  );
};
