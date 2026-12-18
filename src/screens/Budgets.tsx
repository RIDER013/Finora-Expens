/**
 * Budgets Screen: monthly category budgets with progress bars & warning/exceeded status
 */
import React, { useState } from 'react';
import { Transaction } from '../utils/storage';
import { calculateBudgetProgress, BudgetProgressItem } from '../logic/budgets';
import { formatCurrency, parseRupeesToPaise } from '../logic/money';
import { formatMonthName, getPreviousMonth, getNextMonth } from '../logic/dates';
import { ChevronLeft, ChevronRight, AlertTriangle, CheckCircle, ShieldAlert, Plus, Edit3, X } from 'lucide-react';

interface BudgetsProps {
  transactions: Transaction[];
  budgets: { [category: string]: number };
  onSaveBudget: (category: string, amountPaise: number) => void;
  expenseCategories: string[];
  currentMonth: string;
  onMonthChange: (month: string) => void;
  currency: string;
  numberFormat: 'indian' | 'international';
}

export const Budgets: React.FC<BudgetsProps> = ({
  transactions,
  budgets,
  onSaveBudget,
  expenseCategories,
  currentMonth,
  onMonthChange,
  currency,
  numberFormat,
}) => {
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [budgetInput, setBudgetInput] = useState<string>('');

  const progressItems = calculateBudgetProgress(budgets, transactions, currentMonth);

  // Totals for summary
  const totalBudgetPaise = expenseCategories.reduce((sum, category) => sum + (budgets[category] || 0), 0);
  const totalSpentPaise = transactions.filter((transaction) => transaction.type === 'expense' && transaction.date.startsWith(currentMonth)).reduce((sum, transaction) => sum + transaction.amountPaise, 0);
  const totalPercentage = totalBudgetPaise > 0 ? Math.round((totalSpentPaise / totalBudgetPaise) * 100) : 0;
  const alertItems = progressItems.filter((item) => item.status === 'warning' || item.status === 'exceeded');

  const handleOpenEdit = (category: string) => {
    setEditingCategory(category);
    const currentPaise = budgets[category] || 0;
    setBudgetInput(currentPaise > 0 ? (currentPaise / 100).toString() : '');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    const paise = parseRupeesToPaise(budgetInput);
    onSaveBudget(editingCategory, Math.max(0, paise));
    setEditingCategory(null);
  };

  return (
    <div className="rider-screen rider-budgets space-y-5 pb-24">\n      <div className="relative overflow-hidden rounded-3xl border border-sky-400/20 bg-gradient-to-br from-[#153451] via-[#102943] to-[#0b1729] p-5 shadow-xl shadow-sky-950/20"><div className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-sky-400/10 blur-2xl" /><p className="text-[10px] font-bold uppercase tracking-[0.22em] text-sky-300">RIDER • PLAN AHEAD</p><h2 className="mt-2 text-2xl font-black tracking-tight text-white">Your Budgets</h2><p className="mt-1 text-xs text-slate-300">Set limits and keep your spending on track.</p></div>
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
          <span className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider font-semibold">Budget Period</span>
          <h2 className="text-lg font-bold text-[var(--color-text-main)]">{formatMonthName(currentMonth)}</h2>
        </div>
        <button
          onClick={() => onMonthChange(getNextMonth(currentMonth))}
          className="p-2 rounded-full hover:bg-[var(--color-border-subtle)] text-[var(--color-text-main)] transition"
          aria-label="Next Month"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Overall Budget Summary Card */}
      <div className="bg-[var(--color-surface-card)] p-5 rounded-[var(--radius-card)] shadow-[var(--shadow-sm)] border border-[var(--color-border)] space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-[var(--color-text-main)]">Total Monthly Budget</h3>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[var(--color-primary-light)] text-[var(--color-primary)]">
            {totalPercentage}% Spent
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-[var(--color-text-muted)]">Total Spent</p>
            <p className="text-lg font-bold text-[var(--color-text-main)]">
              {formatCurrency(totalSpentPaise, currency, numberFormat)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[var(--color-text-muted)]">Total Budgeted</p>
            <p className="text-lg font-bold text-[var(--color-text-main)]">
              {formatCurrency(totalBudgetPaise, currency, numberFormat)}
            </p>
          </div>
        </div>

        <div className="w-full bg-[var(--color-border-subtle)] h-3 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${
              totalPercentage >= 100
                ? 'bg-[var(--color-exceeded)]'
                : totalPercentage >= 80
                ? 'bg-[var(--color-warning)]'
                : 'bg-[var(--color-primary)]'
            }`}
            style={{ width: `${Math.min(100, totalPercentage)}%` }}
          />
        </div>
      </div>

      {alertItems.length > 0 && (
        <div role="status" className="rounded-[var(--radius-card)] border border-[var(--color-warning)]/40 bg-[var(--color-warning-bg)] p-4 space-y-2">
          <div className="flex items-center gap-2 font-bold text-sm text-[var(--color-text-main)]"><AlertTriangle className="w-4 h-4 text-[var(--color-warning)]" /> Budget alerts</div>
          {alertItems.map((item) => <p key={item.category} className="text-xs text-[var(--color-text-main)]">{item.category}: {item.status === 'exceeded' ? 'budget exceeded' : '80% or more used'} ({item.percentage}%).</p>)}
        </div>
      )}
      {/* Category Budgets List */}
      <div className="space-y-4">
        <h3 className="font-bold text-[var(--color-text-main)] px-1">Category Budgets</h3>

        <div className="space-y-3">
          {expenseCategories.map((category) => {
            const progress = progressItems.find((p) => p.category === category);
            const budgetPaise = budgets[category] || 0;
            const spentPaise = progress ? progress.spentPaise : 0;
            const percentage = progress ? progress.percentage : 0;
            const status = progress ? progress.status : 'normal';

            return (
              <div
                key={category}
                className="bg-[var(--color-surface-card)] p-4 rounded-[var(--radius-card)] shadow-[var(--shadow-sm)] border border-[var(--color-border)] space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <h4 className="font-bold text-sm text-[var(--color-text-main)]">{category}</h4>
                    {status === 'exceeded' && (
                      <span className="flex items-center space-x-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--color-exceeded-bg)] text-[var(--color-exceeded)]">
                        <ShieldAlert className="w-3 h-3" />
                        <span>Exceeded</span>
                      </span>
                    )}
                    {status === 'warning' && (
                      <span className="flex items-center space-x-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--color-warning-bg)] text-[var(--color-warning)]">
                        <AlertTriangle className="w-3 h-3" />
                        <span>Warning</span>
                      </span>
                    )}
                    {status === 'normal' && budgetPaise > 0 && (
                      <span className="flex items-center space-x-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--color-income-bg)] text-[var(--color-income)]">
                        <CheckCircle className="w-3 h-3" />
                        <span>On Track</span>
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => handleOpenEdit(category)}
                    className="flex items-center space-x-1 text-xs font-semibold text-[var(--color-primary)] hover:underline bg-[var(--color-primary-light)] px-2.5 py-1 rounded-lg"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{budgetPaise > 0 ? 'Edit' : 'Set Budget'}</span>
                  </button>
                </div>

                {budgetPaise === 0 ? (
                  <p className="text-xs text-[var(--color-text-muted)] italic">No budget set for this category.</p>
                ) : (
                  <>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[var(--color-text-muted)]">
                        Spent: <strong className="text-[var(--color-text-main)]">{formatCurrency(spentPaise, currency, numberFormat)}</strong>
                      </span>
                      <span className="text-[var(--color-text-muted)]">
                        Limit: <strong className="text-[var(--color-text-main)]">{formatCurrency(budgetPaise, currency, numberFormat)}</strong>
                      </span>
                    </div>

                    <div className="w-full bg-[var(--color-border-subtle)] h-2.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-500 ${
                          status === 'exceeded'
                            ? 'bg-[var(--color-exceeded)]'
                            : status === 'warning'
                            ? 'bg-[var(--color-warning)]'
                            : 'bg-[var(--color-primary)]'
                        }`}
                        style={{ width: `${Math.min(100, percentage)}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-[var(--color-text-muted)]">
                      <span>{percentage}% used</span>
                      {status === 'exceeded' && progress && (
                        <span className="text-[var(--color-exceeded)] font-semibold">
                          Over by {formatCurrency(progress.overPaise, currency, numberFormat)}
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Edit Budget Modal */}
      {editingCategory && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-[var(--color-surface)] w-full sm:max-w-md rounded-t-[2rem] sm:rounded-[var(--radius-card)] p-6 space-y-4 shadow-2xl border border-[var(--color-border)] animate-in fade-in slide-in-from-bottom duration-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[var(--color-text-main)]">Set Budget for {editingCategory}</h3>
              <button
                onClick={() => setEditingCategory(null)}
                className="p-2 text-[var(--color-text-muted)] hover:text-[var(--color-text-main)] rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider mb-2">
                  Monthly Budget Amount ({currency})
                </label>
                <input
                  type="number"
                  step="0.01"
                  inputMode="decimal"
                  placeholder="e.g. 5000"
                  value={budgetInput}
                  onChange={(e) => setBudgetInput(e.target.value)}
                  className="w-full bg-[var(--color-border-subtle)] border border-[var(--color-border)] rounded-[var(--radius-btn)] p-3 text-lg font-bold text-[var(--color-text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                  autoFocus
                />
              </div>

              <div className="flex space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingCategory(null)}
                  className="flex-1 py-3 px-4 rounded-[var(--radius-btn)] border border-[var(--color-border)] font-semibold text-sm text-[var(--color-text-main)] hover:bg-[var(--color-border-subtle)] transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 px-4 rounded-[var(--radius-btn)] bg-[var(--color-primary)] text-white font-semibold text-sm shadow hover:bg-[var(--color-primary-hover)] transition"
                >
                  Save Budget
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
