/**
 * RIDER Track your Mony main application component.
 */
import React, { useState, useEffect } from 'react';
import { loadAppData, saveAppData, AppData, Transaction, UserSettings } from './utils/storage';
import { APP_CONFIG } from './config';
import { getCurrentMonthString, getTodayString, parseDateString } from './logic/dates';
import { Home } from './screens/Home';
import { Transactions } from './screens/Transactions';
import { AddTransaction } from './screens/AddTransaction';
import { Budgets } from './screens/Budgets';
import { Reports } from './screens/Reports';
import { Settings } from './screens/Settings';
import { FloatingAssistant } from './components/FloatingAssistant';
import { Home as HomeIcon, ListOrdered, Plus, PieChart, Wallet, Settings as SettingsIcon } from 'lucide-react';

type ScreenType = 'home' | 'transactions' | 'add' | 'budgets' | 'reports' | 'settings';

function loadDataWithRecurringTransactions(): AppData {
  const data = loadAppData();
  const today = getTodayString();
  let migratedLegacyOccurrences = false;
  data.transactions = data.transactions.map((transaction) => {
    if (transaction.recurrenceSourceId) return transaction;
    const legacySource = data.transactions.find((candidate) =>
      candidate.id !== transaction.id && candidate.repeatMonthly && transaction.id.startsWith(candidate.id + '-monthly-')
    );
    if (!legacySource) return transaction;
    migratedLegacyOccurrences = true;
    return { ...transaction, recurrenceSourceId: legacySource.id };
  });
  const existingIds = new Set(data.transactions.map((transaction) => transaction.id));
  const generated: Transaction[] = [];
  const formatDate = (date: Date) => date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');

  for (const source of data.transactions) {
    const rule = source.recurrenceRule ?? (source.repeatMonthly ? { frequency: 'monthly' as const } : undefined);
    if (!rule || source.recurrenceSourceId) continue;
    const { year, month, day } = parseDateString(source.date);
    let cursor = new Date(year, month - 1, day);
    let guard = 0;
    while (guard < 1200) {
      guard += 1;
      let next: Date;
      if (rule.frequency === 'daily' || rule.frequency === 'custom') {
        next = new Date(cursor);
        next.setDate(next.getDate() + (rule.frequency === 'custom' ? (rule.intervalDays || 1) : 1));
      } else if (rule.frequency === 'weekly' || rule.frequency === 'biweekly') {
        next = new Date(cursor);
        next.setDate(next.getDate() + (rule.frequency === 'weekly' ? 7 : 14));
      } else {
        const monthsToAdd = rule.frequency === 'bimonthly' ? 2 : 1;
        const targetMonth = new Date(cursor.getFullYear(), cursor.getMonth() + monthsToAdd, 1);
        const lastDay = new Date(targetMonth.getFullYear(), targetMonth.getMonth() + 1, 0).getDate();
        next = new Date(targetMonth.getFullYear(), targetMonth.getMonth(), Math.min(day, lastDay));
      }
      cursor = next;
      const occurrenceDate = formatDate(next);
      if (occurrenceDate > today) break;
      if (source.recurrenceEndDate && occurrenceDate > source.recurrenceEndDate) break;
      if (source.skippedRecurrenceDates?.includes(occurrenceDate)) continue;
      const isLegacyMonthly = source.repeatMonthly && !source.recurrenceRule;
      const id = isLegacyMonthly ? source.id + '-monthly-' + occurrenceDate : source.id + '-recurring-' + occurrenceDate;
      if (!existingIds.has(id)) {
        generated.push({
          ...source,
          id,
          date: occurrenceDate,
          repeatMonthly: false,
          recurrenceRule: undefined,
          recurrenceSourceId: source.id,
          recurrenceEndDate: undefined,
          skippedRecurrenceDates: undefined,
        });
        existingIds.add(id);
      }
    }
  }
  if (generated.length || migratedLegacyOccurrences) {
    const updated = { ...data, transactions: [...generated, ...data.transactions] };
    return saveAppData(updated) ? updated : data;
  }
  return data;
}

export default function App() {
  const [appData, setAppData] = useState<AppData>(() => loadDataWithRecurringTransactions());
  const [storageError, setStorageError] = useState<string>('');
  const [currentScreen, setCurrentScreen] = useState<ScreenType>('home');
  const [editTxId, setEditTxId] = useState<string | undefined>(undefined);
  const [currentMonth, setCurrentMonth] = useState<string>(() => getCurrentMonthString(appData.settings.monthStartDay ?? 1));
  const [assistantOpen, setAssistantOpen] = useState<boolean>(false);

  // Apply theme to document element
  useEffect(() => {
    const theme = appData.settings.theme;
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else if (theme === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
    } else {
      // System
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
    }
  }, [appData.settings.theme]);

  const updateAndPersist = (updater: (prev: AppData) => AppData) => {
    setAppData((prev) => {
      const next = updater(prev);
      if (!saveAppData(next)) {
        setStorageError('Could not save changes on this device. Check available storage and try again.');
        return prev;
      }
      setStorageError('');
      return next;
    });
  };

  // Transaction handlers
  const handleSaveTransaction = (tx: Transaction) => {
    updateAndPersist((prev) => {
      const exists = prev.transactions.some((t) => t.id === tx.id);
      const updatedTx = exists
        ? prev.transactions.map((t) => (t.id === tx.id ? tx : t))
        : [tx, ...prev.transactions];
      return { ...prev, transactions: updatedTx };
    });
  };

  const handleDeleteTransaction = (id: string, deleteFuture = false) => {
    updateAndPersist((prev) => {
      const target = prev.transactions.find((t) => t.id === id);
      if (!target) return prev;
      const sourceId = target.recurrenceSourceId || ((target.repeatMonthly || target.recurrenceRule) ? target.id : undefined);
      if (!sourceId) return { ...prev, transactions: prev.transactions.filter((t) => t.id !== id) };
      const source = prev.transactions.find((t) => t.id === sourceId);
      if (!source) return { ...prev, transactions: prev.transactions.filter((t) => t.id !== id) };
      if (deleteFuture && target.id === sourceId) {
        return { ...prev, transactions: prev.transactions.filter((t) => t.id !== sourceId && t.recurrenceSourceId !== sourceId) };
      }
      if (deleteFuture) {
        const cutoff = new Date(target.date + 'T00:00:00');
        cutoff.setDate(cutoff.getDate() - 1);
        const endDate = cutoff.getFullYear() + '-' + String(cutoff.getMonth() + 1).padStart(2, '0') + '-' + String(cutoff.getDate()).padStart(2, '0');
        return {
          ...prev,
          transactions: prev.transactions
            .filter((t) => t.recurrenceSourceId !== sourceId || t.date < target.date)
            .map((t) => t.id === sourceId ? { ...t, recurrenceEndDate: endDate, repeatMonthly: false, recurrenceRule: undefined } : t),
        };
      }
      return {
        ...prev,
        transactions: prev.transactions
          .filter((t) => t.id !== id)
          .map((t) => t.id === sourceId ? { ...t, skippedRecurrenceDates: [...new Set([...(t.skippedRecurrenceDates || []), target.date])] } : t),
      };
    });
  };

  const handleEditTransaction = (id: string) => {
    setEditTxId(id);
    setCurrentScreen('add');
  };

  // Budget handlers
  const handleSaveBudget = (category: string, amountPaise: number) => {
    updateAndPersist((prev) => ({
      ...prev,
      budgets: {
        ...prev.budgets,
        [category]: amountPaise,
      },
    }));
  };

  // Settings handlers
  const handleUpdateSettings = (newSettings: UserSettings) => {
    if ((newSettings.monthStartDay ?? 1) !== (appData.settings.monthStartDay ?? 1)) setCurrentMonth(getCurrentMonthString(newSettings.monthStartDay ?? 1));
    updateAndPersist((prev) => ({
      ...prev,
      settings: newSettings,
    }));
  };

  const handleUpdateCategories = (expenseCats: string[], incomeCats: string[]) => {
    updateAndPersist((prev) => {
      const oldExpense = prev.expenseCategories.find((name) => !expenseCats.includes(name));
      const newExpense = expenseCats.find((name) => !prev.expenseCategories.includes(name));
      const oldIncome = prev.incomeCategories.find((name) => !incomeCats.includes(name));
      const newIncome = incomeCats.find((name) => !prev.incomeCategories.includes(name));
      const renamed = new Map<string, string>();
      if (oldExpense && newExpense) renamed.set(oldExpense, newExpense);
      if (oldIncome && newIncome) renamed.set(oldIncome, newIncome);
      const budgets = { ...prev.budgets };
      for (const [oldName, newName] of renamed) {
        if (Object.prototype.hasOwnProperty.call(budgets, oldName)) {
          budgets[newName] = budgets[oldName];
          delete budgets[oldName];
        }
      }
      for (const category of Object.keys(budgets)) {
        if (!expenseCats.includes(category)) delete budgets[category];
      }
      return {
        ...prev,
        transactions: prev.transactions.map((transaction) => renamed.has(transaction.category)
          ? { ...transaction, category: renamed.get(transaction.category)! }
          : transaction),
        budgets,
        expenseCategories: expenseCats,
        incomeCategories: incomeCats,
      };
    });
  };

  const handleClearAllData = () => {
    updateAndPersist(() => {
      const fresh: AppData = {
        version: 1,
        transactions: [],
        budgets: {},
        expenseCategories: [...appData.expenseCategories],
        incomeCategories: [...appData.incomeCategories],
        settings: appData.settings,
      };
      return fresh;
    });
  };

  const handleAssistantDeleteLast = (): boolean => {
    const latest = [...appData.transactions].sort((a, b) => b.date.localeCompare(a.date))[0];
    if (!latest) return false;
    handleDeleteTransaction(latest.id, false);
    return true;
  };

  const handleImportTransactions = (transactions: Transaction[]) => {
    updateAndPersist((prev) => {
      const ids = new Set(prev.transactions.map((item) => item.id));
      const additions = transactions.filter((item) => !ids.has(item.id));
      return { ...prev, transactions: [...additions, ...prev.transactions] };
    });
  };

  const handleRestoreData = (data: AppData) => {
    if (saveAppData(data)) {
      setAppData(data);
      setStorageError('');
    } else {
      setStorageError('Restore failed because device storage could not save the backup.');
    }
  };

  const currency = appData.settings.currency || '₹';
  const numberFormat = appData.settings.numberFormat || 'indian';

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text-main)] flex flex-col antialiased selection:bg-[var(--color-primary-light)] selection:text-[var(--color-primary-text)]">
      {/* Main Content Area with Bottom Padding */}
      <main className="rider-main flex-1 w-full max-w-md mx-auto px-3 pt-3 pb-28">
        {storageError && <div role="alert" className="mb-3 rounded-xl border border-[var(--color-expense)]/40 bg-[var(--color-expense-bg)] p-3 text-xs font-semibold text-[var(--color-expense)]">{storageError}</div>}
        {currentScreen === 'home' && (
          <Home
            transactions={appData.transactions}
            currentMonth={currentMonth}
            onMonthChange={setCurrentMonth}
            onNavigate={(screen, editId) => {
              if (editId) {
                setEditTxId(editId);
                setCurrentScreen('add');
              } else {
                setCurrentScreen(screen);
              }
            }}
            currency={currency}
            numberFormat={numberFormat}
            userName={appData.settings.userName ?? ''}
            monthStartDay={appData.settings.monthStartDay ?? 1}
          />
        )}

        {currentScreen === 'transactions' && (
          <Transactions
            transactions={appData.transactions}
            onDeleteTransaction={handleDeleteTransaction}
            onEditTransaction={handleEditTransaction}
            onAddTransaction={() => {
              setEditTxId(undefined);
              setCurrentScreen('add');
            }}
            expenseCategories={appData.expenseCategories}
            incomeCategories={appData.incomeCategories}
            currency={currency}
            numberFormat={numberFormat}
            showRunningBalance={appData.settings.showRunningBalance === true}
          />
        )}

        {currentScreen === 'add' && (
          <AddTransaction
            transactions={appData.transactions}
            onSaveTransaction={handleSaveTransaction}
            onBack={() => {
              setEditTxId(undefined);
              setCurrentScreen('home');
            }}
            editId={editTxId}
            expenseCategories={appData.expenseCategories}
            incomeCategories={appData.incomeCategories}
            currency={currency}
          />
        )}

        {currentScreen === 'budgets' && (
          <Budgets
            onBack={() => setCurrentScreen("home")}
            transactions={appData.transactions}
            budgets={appData.budgets}
            onSaveBudget={handleSaveBudget}
            expenseCategories={appData.expenseCategories}
            currentMonth={currentMonth}
            onMonthChange={setCurrentMonth}
            currency={currency}
            numberFormat={numberFormat}
            monthStartDay={appData.settings.monthStartDay ?? 1}
          />
        )}

        {currentScreen === 'reports' && (
          <Reports
            transactions={appData.transactions}
            currentMonth={currentMonth}
            onMonthChange={setCurrentMonth}
            currency={currency}
            numberFormat={numberFormat}
            monthStartDay={appData.settings.monthStartDay ?? 1}
          />
        )}

        {currentScreen === 'settings' && (
          <Settings
            appData={appData}
            onUpdateSettings={handleUpdateSettings}
            onUpdateCategories={handleUpdateCategories}
            onClearAllData={handleClearAllData}
            onRestoreData={handleRestoreData}
            onImportTransactions={handleImportTransactions}
          />
        )}
      </main>

      {/* Bottom Navigation Bar */}
      <nav aria-label="Bottom Navigation" className="rider-nav fixed bottom-0 left-0 right-0 z-40 border-t border-sky-400/20 bg-[#081323]/95 py-2 px-3 shadow-[0_-10px_30px_rgba(2,132,199,0.10)] backdrop-blur-xl safe-area-bottom">
        <div className="max-w-md mx-auto flex items-center justify-around relative">
          <button
            onClick={() => setCurrentScreen('home')}
            className={`flex flex-col items-center py-1 px-3 rounded-xl transition ${
              currentScreen === 'home' ? 'text-[var(--color-primary)] font-bold' : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]'
            }`}
          >
            <HomeIcon className="w-5 h-5 mb-0.5" />
            <span className="text-[10px]">{appData.settings.language === 'hi' ? 'होम' : appData.settings.language === 'mr' ? 'मुख्यपृष्ठ' : 'Home'}</span>
          </button>

          <button
            onClick={() => setCurrentScreen('transactions')}
            className={`flex flex-col items-center py-1 px-3 rounded-xl transition ${
              currentScreen === 'transactions' ? 'text-[var(--color-primary)] font-bold' : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]'
            }`}
          >
            <ListOrdered className="w-5 h-5 mb-0.5" />
            <span className="text-[10px]">{appData.settings.language === 'hi' ? 'इतिहास' : appData.settings.language === 'mr' ? 'इतिहास' : 'Activity'}</span>
          </button>

          {/* Center Add Transaction Button */}
          <button
            onClick={() => {
              setEditTxId(undefined);
              setCurrentScreen('add');
            }}
            className="flex h-12 w-12 -mt-5 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-blue-600 text-white shadow-lg shadow-sky-500/30 ring-4 ring-[#081323] transition hover:scale-105 active:scale-95"
            aria-label="Add transaction"
          >
            <Plus className="w-6 h-6" />
          </button>

          <button
            onClick={() => setCurrentScreen('budgets')}
            className={`flex flex-col items-center py-1 px-3 rounded-xl transition ${
              currentScreen === 'budgets' ? 'text-[var(--color-primary)] font-bold' : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]'
            }`}
          >
            <Wallet className="w-5 h-5 mb-0.5" />
            <span className="text-[10px]">{appData.settings.language === 'hi' ? 'बजट' : appData.settings.language === 'mr' ? 'बजेट' : 'Budget'}</span>
          </button>

          <button
            onClick={() => setCurrentScreen('reports')}
            className={`flex flex-col items-center py-1 px-3 rounded-xl transition ${
              currentScreen === 'reports' ? 'text-[var(--color-primary)] font-bold' : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]'
            }`}
          >
            <PieChart className="w-5 h-5 mb-0.5" />
            <span className="text-[10px]">{appData.settings.language === 'hi' ? 'रिपोर्ट' : appData.settings.language === 'mr' ? 'अहवाल' : 'Reports'}</span>
          </button>
        </div>
      </nav>
      <button
        type="button"
        onClick={() => setAssistantOpen(true)}
        aria-label="Open Assistant"
        className="fixed right-4 bottom-[calc(76px+env(safe-area-inset-bottom,0px))] z-50 flex h-12 w-12 items-center justify-center rounded-2xl border border-sky-200/30 bg-gradient-to-br from-sky-400 to-blue-600 shadow-lg shadow-sky-500/30 transition hover:scale-105 active:scale-95"
      >
        <span className="relative flex h-8 w-8 items-center justify-center rounded-[10px] bg-gradient-to-br from-white via-[#f7f8fa] to-[#cbd5e1] shadow-[inset_0_1px_3px_rgba(255,255,255,.95),0_2px_5px_rgba(0,0,0,.25)]">
          <span className="absolute left-[8px] top-[10px] h-[5px] w-[4px] rounded-full bg-[#111827]" />
          <span className="absolute right-[8px] top-[10px] h-[5px] w-[4px] rounded-full bg-[#111827]" />
          <span className="absolute bottom-[8px] h-[5px] w-[10px] rounded-b-full border-b-2 border-[#64748b]" />
        </span>
      </button>
      <FloatingAssistant transactions={appData.transactions} currency={currency} language={appData.settings.language ?? 'en'} budgets={appData.budgets} expenseCategories={appData.expenseCategories} incomeCategories={appData.incomeCategories} monthStartDay={appData.settings.monthStartDay ?? 1} onAddTransaction={handleSaveTransaction} onSetBudget={handleSaveBudget} onDeleteLastTransaction={handleAssistantDeleteLast} open={assistantOpen} onClose={() => setAssistantOpen(false)} />
    </div>
  );
}
