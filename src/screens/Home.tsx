/**
     * Home Screen: Month selector, totals cards, savings rate, SVG donut chart, last 5 tx
     */
    import React from 'react';
    import { Transaction } from '../utils/storage';
    import { calculateMonthTotals, calculateCategoryBreakdown, calculateOverallTotals } from '../logic/totals';
    import { formatMonthName, getPreviousMonth, getNextMonth } from '../logic/dates';
    import { formatCurrency } from '../logic/money';
    import { ChevronLeft, ChevronRight, TrendingUp, TrendingDown, Wallet, ArrowUpRight, ArrowDownRight, Plus, FileText, PieChart } from 'lucide-react';
    
    interface HomeProps {
      transactions: Transaction[];
      currentMonth: string;
      onMonthChange: (month: string) => void;
      onNavigate: (screen: 'transactions' | 'add' | 'reports' | 'budgets' | 'settings', editId?: string) => void;
      currency: string;
      numberFormat: 'indian' | 'international';
    }
    
    export const Home: React.FC<HomeProps> = ({
      transactions,
      currentMonth,
      onMonthChange,
      onNavigate,
      currency,
      numberFormat,
    }) => {
      const totals = calculateMonthTotals(transactions, currentMonth);
      const overallTotals = calculateOverallTotals(transactions);
      const expenseBreakdown = calculateCategoryBreakdown(transactions, currentMonth, 'expense');
      
      const monthTransactions = transactions
        .filter((t) => t.date.startsWith(currentMonth))
        .sort((a, b) => b.date.localeCompare(a.date));
      const last5 = monthTransactions.slice(0, 5);
    
      // SVG Donut Chart calculation
      const chartSize = 160;
      const radius = 60;
      const center = chartSize / 2;
      let accumulatedAngle = 0;
    
      const colors = [
        '#0f766e', '#14b8a6', '#06b6d4', '#3b82f6', '#6366f1',
        '#8b5cf6', '#ec4899', '#f43f5e', '#f59e0b', '#84cc16'
      ];
    
      return (
        <div className="rider-screen rider-home space-y-6 pb-24">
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
              <span className="text-xs text-[var(--color-text-muted)] uppercase tracking-wider font-semibold">Active Period</span>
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
    
          {/* Financial Summary Cards */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-[var(--color-surface-card)] p-3 rounded-[var(--radius-card)] shadow-[var(--shadow-sm)] border border-[var(--color-border)]">
              <div className="flex items-center space-x-1 text-[var(--color-income)] mb-1">
                <ArrowDownRight className="w-4 h-4" />
                <span className="text-xs font-medium">Income</span>
              </div>
              <p className="text-sm sm:text-base font-bold text-[var(--color-text-main)] truncate">
                {formatCurrency(totals.totalIncomePaise, currency, numberFormat)}
              </p>
            </div>
    
            <div className="bg-[var(--color-surface-card)] p-3 rounded-[var(--radius-card)] shadow-[var(--shadow-sm)] border border-[var(--color-border)]">
              <div className="flex items-center space-x-1 text-[var(--color-expense)] mb-1">
                <ArrowUpRight className="w-4 h-4" />
                <span className="text-xs font-medium">Expense</span>
              </div>
              <p className="text-sm sm:text-base font-bold text-[var(--color-text-main)] truncate">
                {formatCurrency(totals.totalExpensePaise, currency, numberFormat)}
              </p>
            </div>
    
            <div className="bg-[var(--color-surface-card)] p-3 rounded-[var(--radius-card)] shadow-[var(--shadow-sm)] border border-[var(--color-border)]">
              <div className="flex items-center space-x-1 text-[var(--color-primary)] mb-1">
                <Wallet className="w-4 h-4" />
                <span className="text-xs font-medium">Balance</span>
              </div>
              <p className="text-sm sm:text-base font-bold text-[var(--color-text-main)] truncate">
                {formatCurrency(totals.balancePaise, currency, numberFormat)}
              </p>
            </div>
          </div>
    
          <div className="relative isolate overflow-hidden rounded-[var(--radius-card)] border border-sky-400/30 bg-gradient-to-br from-[#102b49] via-[#0d1b31] to-[#101e33] p-5 shadow-[0_12px_32px_rgba(2,132,199,0.16)] flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-200/80">Overall Balance · All Time</p>
              <p className="mt-1 text-2xl font-black tracking-tight text-white">{formatCurrency(overallTotals.balancePaise, currency, numberFormat)}</p>
              <p className="text-[10px] text-sky-100/60">Across {overallTotals.transactionCount} recorded transactions</p>
            </div>
            <Wallet className="h-9 w-9 text-sky-300 drop-shadow-[0_0_12px_rgba(56,189,248,0.45)]" />
          </div>

          {/* Savings Rate Card */}
          <div className="bg-gradient-to-r from-sky-500 to-blue-700 text-white p-4 rounded-[var(--radius-card)] shadow-[0_10px_28px_rgba(14,165,233,0.22)] flex items-center justify-between">
            <div>
              <p className="text-xs text-sky-100 uppercase tracking-wider font-semibold">Monthly Savings Rate</p>
              <h3 className="text-2xl font-black mt-0.5">{totals.savingsRate}%</h3>
              <p className="text-xs text-sky-100 mt-1">
                {totals.totalIncomePaise > 0 ? 'Saved from total monthly earnings' : 'No income recorded this month'}
              </p>
            </div>
            <div className="bg-white/10 p-3 rounded-full backdrop-blur-sm">
              <TrendingUp className="w-8 h-8 text-white" />
            </div>
          </div>
    
          {/* Expense Donut Chart Section */}
          <div className="bg-[var(--color-surface-card)] p-5 rounded-[var(--radius-card)] shadow-[var(--shadow-sm)] border border-[var(--color-border)]">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <PieChart className="w-5 h-5 text-[var(--color-primary)]" />
                <h3 className="font-bold text-[var(--color-text-main)]">Expense by Category</h3>
              </div>
              <button
                onClick={() => onNavigate('reports')}
                className="text-xs font-semibold text-[var(--color-primary)] hover:underline"
              >
                View Report
              </button>
            </div>
    
            {expenseBreakdown.length === 0 ? (
              <div className="py-8 text-center text-[var(--color-text-muted)] text-sm">
                No expenses recorded for this month.
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="relative w-40 h-40 flex-shrink-0">
                  <svg width={chartSize} height={chartSize} className="transform -rotate-90">
                    {expenseBreakdown.map((item, index) => {
                      const pct = item.percentage / 100;
                      const strokeDasharray = `${pct * 376.99} 376.99`;
                      const strokeDashoffset = -accumulatedAngle * 376.99;
                      accumulatedAngle += pct;
                      return (
                        <circle
                          key={item.category}
                          cx={center}
                          cy={center}
                          r={radius}
                          fill="transparent"
                          stroke={colors[index % colors.length]}
                          strokeWidth="28"
                          strokeDasharray={strokeDasharray}
                          strokeDashoffset={strokeDashoffset}
                          className="transition-all duration-500"
                        />
                      );
                    })}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-xs text-[var(--color-text-muted)]">Total</span>
                    <span className="text-xs font-bold text-[var(--color-text-main)] truncate max-w-[100px]">
                      {formatCurrency(totals.totalExpensePaise, currency, numberFormat)}
                    </span>
                  </div>
                </div>
    
                <div className="flex-1 w-full space-y-2 max-h-40 overflow-y-auto pr-1">
                  {expenseBreakdown.map((item, index) => (
                    <div key={item.category} className="flex items-center justify-between text-xs">
                      <div className="flex items-center space-x-2">
                        <span
                          className="w-3 h-3 rounded-full flex-shrink-0"
                          style={{ backgroundColor: colors[index % colors.length] }}
                        />
                        <span className="text-[var(--color-text-main)] font-medium">{item.category}</span>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className="text-[var(--color-text-muted)]">{item.percentage}%</span>
                        <span className="font-bold text-[var(--color-text-main)]">
                          {formatCurrency(item.amountPaise, currency, numberFormat)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
    
          {/* Recent Transactions */}
          <div className="bg-[var(--color-surface-card)] p-5 rounded-[var(--radius-card)] shadow-[var(--shadow-sm)] border border-[var(--color-border)]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-[var(--color-text-main)]">Recent Transactions</h3>
              <button
                onClick={() => onNavigate('transactions')}
                className="text-xs font-semibold text-[var(--color-primary)] hover:underline"
              >
                See All
              </button>
            </div>
    
            {last5.length === 0 ? (
              <div className="py-10 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-[var(--color-primary-light)] text-[var(--color-primary)] flex items-center justify-center mx-auto">
                  <Wallet className="w-6 h-6" />
                </div>
                <p className="text-sm font-medium text-[var(--color-text-main)]">No transactions yet</p>
                <p className="text-xs text-[var(--color-text-muted)]">Start tracking your income and expenses easily.</p>
                <button
                  onClick={() => onNavigate('add')}
                  className="mt-2 inline-flex items-center space-x-2 bg-[var(--color-primary)] text-white px-4 py-2 rounded-[var(--radius-btn)] text-sm font-semibold shadow hover:bg-[var(--color-primary-hover)] transition"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add your first transaction</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {last5.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => onNavigate('add', t.id)}
                    className="flex items-center justify-between p-3 rounded-xl bg-[var(--color-border-subtle)] hover:bg-[var(--color-border)] transition cursor-pointer"
                  >
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          t.type === 'income' ? 'bg-[var(--color-income-bg)] text-[var(--color-income)]' : 'bg-[var(--color-expense-bg)] text-[var(--color-expense)]'
                        }`}
                      >
                        {t.type === 'income' ? <ArrowDownRight className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5" />}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-[var(--color-text-main)]">{t.category}</h4>
                        <p className="text-xs text-[var(--color-text-muted)]">{t.note ? t.note : t.method} • {t.date}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span
                        className={`text-sm font-bold ${
                          t.type === 'income' ? 'text-[var(--color-income)]' : 'text-[var(--color-expense)]'
                        }`}
                      >
                        {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amountPaise, currency, numberFormat)}
                      </span>
                      <p className="text-[10px] text-[var(--color-text-muted)]">{t.method}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      );
    };
