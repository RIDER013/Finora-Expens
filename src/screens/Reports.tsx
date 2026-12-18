/**
 * Reports Screen: totals, category breakdown, 6-month bar chart (SVG), top 3 categories, Export PDF & CSV buttons
 */
import React, { useState } from 'react';
import { Transaction } from '../utils/storage';
import { Localized } from '../utils/i18n';
import { calculateMonthTotals, calculateCategoryBreakdown } from '../logic/totals';
import { formatMonthName, getPreviousMonth, getNextMonth, getPastMonths, isDateInMonth } from '../logic/dates';
import { formatCurrency } from '../logic/money';
import { CategoryIcon } from '../components/CategoryIcon';
import { exportMonthPdf } from '../utils/pdf';
import { exportTransactionsCsv } from '../utils/csv';
import { ChevronLeft, ChevronRight, FileText, Download, BarChart2, Award, ArrowUpRight, CheckCircle2, AlertCircle } from 'lucide-react';

interface ReportsProps {
  transactions: Transaction[];
  currentMonth: string;
  onMonthChange: (month: string) => void;
  currency: string;
  numberFormat: 'indian' | 'international';
  monthStartDay?: number;
  language: 'en' | 'hi' | 'mr';
}

export const Reports: React.FC<ReportsProps> = ({
  transactions,
  currentMonth,
  onMonthChange,
  currency,
  numberFormat,
  monthStartDay = 1,
  language,
}) => {
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [breakdownType, setBreakdownType] = useState<'expense' | 'income'>('expense');
  const [customRange, setCustomRange] = useState(false);
  const [rangeStart, setRangeStart] = useState(currentMonth + '-01');
  const [rangeEnd, setRangeEnd] = useState(() => {
    const [year, month] = currentMonth.split('-').map(Number);
    return new Date(year, month, 0).getFullYear() + '-' + String(new Date(year, month, 0).getMonth() + 1).padStart(2, '0') + '-' + String(new Date(year, month, 0).getDate()).padStart(2, '0');
  });

  const reportTransactions = transactions.filter((t) => customRange
    ? t.date >= rangeStart && t.date <= rangeEnd
    : isDateInMonth(t.date, currentMonth, monthStartDay));
  const totalIncomePaise = reportTransactions.filter((t) => t.type === 'income').reduce((sum, t) => sum + t.amountPaise, 0);
  const totalExpensePaise = reportTransactions.filter((t) => t.type === 'expense').reduce((sum, t) => sum + t.amountPaise, 0);
  const totals = { totalIncomePaise, totalExpensePaise, balancePaise: totalIncomePaise - totalExpensePaise, transactionCount: reportTransactions.length };
  const makeBreakdown = (type: 'expense' | 'income') => {
    const items = new Map<string, number>();
    for (const tx of reportTransactions) if (tx.type === type) items.set(tx.category, (items.get(tx.category) || 0) + tx.amountPaise);
    const total = [...items.values()].reduce((sum, amount) => sum + amount, 0);
    return [...items.entries()].map(([category, amountPaise]) => ({ category, amountPaise, percentage: total ? Math.round(amountPaise / total * 1000) / 10 : 0 })).sort((a, b) => b.amountPaise - a.amountPaise);
  };
  const expenseBreakdown = makeBreakdown('expense');
  const top3 = expenseBreakdown.slice(0, 3);
  const selectedBreakdown = makeBreakdown(breakdownType);

  // 6-month past trends for bar chart
  const past6Months = getPastMonths(6, currentMonth);
  const monthlyData = past6Months.map((m) => {
    const t = calculateMonthTotals(transactions, m, monthStartDay);
    return {
      monthStr: m,
      label: formatMonthName(m, language).split(' ')[0], // e.g. "December" -> "December" or short
      income: t.totalIncomePaise,
      expense: t.totalExpensePaise,
    };
  });

  const maxVal = Math.max(...monthlyData.map((d) => Math.max(d.income, d.expense)), 100000);

  const handlePdfExport = async () => {
    setLoadingAction('pdf');
    setFeedback(null);
    const res = await exportMonthPdf(transactions, currentMonth, currency, customRange ? rangeStart : undefined, customRange ? rangeEnd : undefined, monthStartDay);
    setFeedback({ type: res.success ? 'success' : 'error', message: res.message });
    setLoadingAction(null);
  };

  const handleCsvExport = async () => {
    setLoadingAction('csv');
    setFeedback(null);
    const res = await exportTransactionsCsv(transactions, currentMonth, customRange ? rangeStart : undefined, customRange ? rangeEnd : undefined, monthStartDay);
    setFeedback({ type: res.success ? 'success' : 'error', message: res.message });
    setLoadingAction(null);
  };

  return (
    <Localized language={language}>
    <div className="rider-screen rider-reports space-y-5 pb-24">
      <div className="relative overflow-hidden rounded-3xl border border-sky-400/20 bg-gradient-to-br from-[#153451] via-[#102943] to-[#0b1729] p-5 shadow-xl shadow-sky-950/20"><div className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-sky-400/10 blur-2xl" /><p className="text-[10px] font-bold uppercase tracking-[0.22em] text-sky-300">RIDER • FINANCIAL INSIGHTS</p><h2 className="mt-2 text-2xl font-black tracking-tight text-white">Your Reports</h2><p className="mt-1 text-xs text-slate-300">Understand income, expenses and spending trends.</p></div>
      <section className="rounded-xl border border-sky-400/20 bg-[#0b1830] p-3 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold text-white">Report date range</p>
          <button type="button" onClick={() => setCustomRange((value) => !value)} className="rounded-lg border border-cyan-400/30 px-3 py-1.5 text-[10px] font-bold text-cyan-200">{customRange ? 'Use monthly cycle' : 'Choose custom dates'}</button>
        </div>
        {customRange && <div className="grid grid-cols-2 gap-2">
          <label className="text-[10px] text-slate-300">From<input type="date" value={rangeStart} max={rangeEnd} onChange={(e) => setRangeStart(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-[#111f3b] p-2 text-xs text-white"/></label>
          <label className="text-[10px] text-slate-300">To<input type="date" value={rangeEnd} min={rangeStart} onChange={(e) => setRangeEnd(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-[#111f3b] p-2 text-xs text-white"/></label>
        </div>}
      </section>
      {/* Month Selector Bar */}
      <div className="flex items-center justify-between bg-[var(--color-surface-card)] p-4 rounded-[var(--radius-card)] shadow-[var(--shadow-sm)] border border-[var(--color-border)]">
        <button
          onClick={() => onMonthChange(getPreviousMonth(currentMonth))}
          className="p-2 rounded-full hover:bg-[var(--color-border-subtle)] text-[var(--color-text-main)] transition"
          aria-label="Previous Month"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <span className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider font-semibold">Report Period</span>
          <h2 className="text-lg font-bold text-[var(--color-text-main)]">{formatMonthName(currentMonth, language)}</h2>
        </div>
        <button
          onClick={() => onMonthChange(getNextMonth(currentMonth))}
          className="p-2 rounded-full hover:bg-[var(--color-border-subtle)] text-[var(--color-text-main)] transition"
          aria-label="Next Month"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <section className="rounded-2xl border border-emerald-400/30 bg-gradient-to-br from-[#064b49] to-[#092b38] p-3"><p className="text-[10px] font-semibold text-emerald-200">Total Income</p><p className="mt-1 text-lg font-black text-emerald-300">{formatCurrency(totals.totalIncomePaise, currency, numberFormat)}</p></section>
        <section className="rounded-2xl border border-sky-400/30 bg-gradient-to-br from-[#0b2b4c] to-[#091b35] p-3"><p className="text-[10px] font-semibold text-cyan-200">Total Expenses</p><p className="mt-1 text-lg font-black text-cyan-300">{formatCurrency(totals.totalExpensePaise, currency, numberFormat)}</p></section>
      </div>

      {/* Export Action Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={handlePdfExport}
          disabled={loadingAction === 'pdf'}
          className="flex items-center justify-center space-x-2 bg-[var(--color-surface-card)] hover:bg-[var(--color-border-subtle)] border border-[var(--color-border)] p-3.5 rounded-[var(--radius-btn)] font-bold text-sm text-[var(--color-text-main)] shadow-xs transition"
        >
          <FileText className="w-4 h-4 text-[var(--color-primary)]" />
          <span>{loadingAction === 'pdf' ? 'Generating PDF...' : 'Export PDF'}</span>
        </button>

        <button
          onClick={handleCsvExport}
          disabled={loadingAction === 'csv'}
          className="flex items-center justify-center space-x-2 bg-[var(--color-surface-card)] hover:bg-[var(--color-border-subtle)] border border-[var(--color-border)] p-3.5 rounded-[var(--radius-btn)] font-bold text-sm text-[var(--color-text-main)] shadow-xs transition"
        >
          <Download className="w-4 h-4 text-[var(--color-primary)]" />
          <span>{loadingAction === 'csv' ? 'Exporting CSV...' : 'Export CSV'}</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`p-3 rounded-xl text-xs font-semibold flex items-center space-x-2 ${
            feedback.type === 'success' ? 'bg-[var(--color-income-bg)] text-[var(--color-income)]' : 'bg-[var(--color-expense-bg)] text-[var(--color-expense)]'
          }`}
        >
          {feedback.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* 6-Month Bar Chart (SVG) */}
      <div className="bg-[var(--color-surface-card)] p-5 rounded-[var(--radius-card)] shadow-[var(--shadow-sm)] border border-[var(--color-border)] space-y-4">
        <div className="flex items-center space-x-2">
          <BarChart2 className="w-5 h-5 text-[var(--color-primary)]" />
          <h3 className="font-bold text-[var(--color-text-main)]">6-Month Income vs Expense Trend</h3>
        </div>

        <div className="flex items-center justify-end space-x-4 text-xs">
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-full bg-[var(--color-income)]" />
            <span className="text-[var(--color-text-muted)]">Income</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-full bg-[var(--color-expense)]" />
            <span className="text-[var(--color-text-muted)]">Expense</span>
          </div>
        </div>

        <div className="h-48 w-full pt-4">
          <svg className="w-full h-full overflow-visible" viewBox="0 0 360 160">
            {monthlyData.map((d, i) => {
              const x = i * 60 + 20;
              const incomeHeight = (d.income / maxVal) * 110;
              const expenseHeight = (d.expense / maxVal) * 110;
              const yIncome = 130 - incomeHeight;
              const yExpense = 130 - expenseHeight;

              return (
                <g key={d.monthStr}>
                  {/* Income bar */}
                  <rect
                    x={x}
                    y={yIncome}
                    width="18"
                    height={incomeHeight}
                    rx="4"
                    fill="var(--color-income)"
                    className="transition-all duration-500"
                  />
                  {/* Expense bar */}
                  <rect
                    x={x + 20}
                    y={yExpense}
                    width="18"
                    height={expenseHeight}
                    rx="4"
                    fill="var(--color-expense)"
                    className="transition-all duration-500"
                  />
                  {/* Label */}
                  <text
                    x={x + 19}
                    y="150"
                    textAnchor="middle"
                    className="text-[10px] fill-[var(--color-text-muted)]"
                  >
                    {d.label.substring(0, 3)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Top 3 Spending Categories */}
      <div className="bg-[var(--color-surface-card)] p-5 rounded-[var(--radius-card)] shadow-[var(--shadow-sm)] border border-[var(--color-border)] space-y-4">
        <div className="flex items-center space-x-2">
          <Award className="w-5 h-5 text-[var(--color-primary)]" />
          <h3 className="font-bold text-[var(--color-text-main)]">Top 3 Spending Categories</h3>
        </div>

        {top3.length === 0 ? (
          <p className="text-xs text-[var(--color-text-muted)] py-4 text-center">No expense data for this month.</p>
        ) : (
          <div className="space-y-3">
            {top3.map((item, idx) => (
              <div key={item.category} className="flex items-center justify-between p-3 rounded-xl bg-[var(--color-border-subtle)]">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 rounded-full bg-[var(--color-primary-light)] text-[var(--color-primary)] font-bold text-xs flex items-center justify-center">
                    #{idx + 1}
                  </div>
                  <div>
                    <h4 className="flex items-center gap-2 text-sm font-bold text-[var(--color-text-main)]"><CategoryIcon category={item.category} className="h-4 w-4 text-cyan-300"/>{item.category}</h4>
                    <p className="text-xs text-[var(--color-text-muted)]">{item.percentage}% of total expenses</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold text-[var(--color-expense)]">
                    {formatCurrency(item.amountPaise, currency, numberFormat)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Complete Category Breakdown */}
      <div className="bg-[var(--color-surface-card)] p-5 rounded-[var(--radius-card)] shadow-[var(--shadow-sm)] border border-[var(--color-border)] space-y-4">
        <div className="flex items-center justify-between gap-2"><h3 className="font-bold text-[var(--color-text-main)]">Full Category Breakdown</h3><select aria-label="Breakdown transaction type" value={breakdownType} onChange={(e) => setBreakdownType(e.target.value as 'expense' | 'income')} className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-card)] p-2 text-xs text-[var(--color-text-main)]"><option value="expense">Expenses</option><option value="income">Income</option></select></div>

        {selectedBreakdown.length === 0 ? (
          <p className="text-xs text-[var(--color-text-muted)] py-4 text-center">No records for this type in the selected month.</p>
        ) : (
          <div className="space-y-3">
            {selectedBreakdown.map((item) => (
              <div key={item.category} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 font-semibold text-[var(--color-text-main)]"><CategoryIcon category={item.category} className="h-4 w-4 text-cyan-300"/>{item.category}</span>
                  <div className="space-x-3">
                    <span className="text-[var(--color-text-muted)]">{item.percentage}%</span>
                    <span className="font-bold text-[var(--color-text-main)]">
                      {formatCurrency(item.amountPaise, currency, numberFormat)}
                    </span>
                  </div>
                </div>
                <div className="w-full bg-[var(--color-border-subtle)] h-2 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[var(--color-primary)] transition-all duration-500"
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
    </Localized>
  );
};
