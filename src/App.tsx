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
  const existingIds = new Set(data.transactions.map((transaction) => transaction.id));
  const generated: Transaction[] = [];
  for (const source of data.transactions) {
    if (!source.repeatMonthly) continue;
    const { year, month, day } = parseDateString(source.date);
    let offset = 1;
    while (offset <= 120) {
      const monthDate = new Date(year, month - 1 + offset, 1);
      const lastDay = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).getDate();
      const occurrenceDate = monthDate.getFullYear() + '-' + String(monthDate.getMonth() + 1).padStart(2, '0') + '-' + String(Math.min(day, lastDay)).padStart(2, '0');
      if (occurrenceDate > today) break;
      const id = source.id + '-monthly-' + occurrenceDate;
      if (!existingIds.has(id)) {
        generated.push({ ...source, id, date: occurrenceDate, repeatMonthly: false });
        existingIds.add(id);
      }
      offset += 1;
    }
  }
  if (generated.length) {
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
  const [currentMonth, setCurrentMonth] = useState<string>(getCurrentMonthString());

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

  const handleDeleteTransaction = (id: string) => {
    updateAndPersist((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((t) => t.id !== id),
    }));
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
      {/* Top Header Bar */}
      <header className="rider-header sticky top-0 z-30 bg-[#07111f]/95 text-white border-b border-sky-500/20 px-4 py-3 safe-area-top backdrop-blur-xl shadow-lg shadow-sky-950/20">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <h1 className="text-base font-black tracking-tight"><span className="text-sky-400">RIDER</span><span className="text-white"> Track your Mony</span><span className="ml-2 rounded-full border border-sky-400/30 bg-sky-400/10 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-widest text-sky-300">Finance</span></h1>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentScreen('settings')}
              className="rounded-xl border border-sky-400/20 bg-sky-400/10 p-2 text-sky-300 transition hover:bg-sky-400/20"
              aria-label="Settings"
            >
              <SettingsIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area with Bottom Padding */}
      <main className="flex-1 max-w-md w-full mx-auto p-4 pb-28">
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
          />
        )}

        {currentScreen === 'transactions' && (
          <Transactions
            transactions={appData.transactions}
            onDeleteTransaction={handleDeleteTransaction}
            onEditTransaction={handleEditTransaction}
            expenseCategories={appData.expenseCategories}
            incomeCategories={appData.incomeCategories}
            currency={currency}
            numberFormat={numberFormat}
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
            transactions={appData.transactions}
            budgets={appData.budgets}
            onSaveBudget={handleSaveBudget}
            expenseCategories={appData.expenseCategories}
            currentMonth={currentMonth}
            onMonthChange={setCurrentMonth}
            currency={currency}
            numberFormat={numberFormat}
          />
        )}

        {currentScreen === 'reports' && (
          <Reports
            transactions={appData.transactions}
            currentMonth={currentMonth}
            onMonthChange={setCurrentMonth}
            currency={currency}
            numberFormat={numberFormat}
          />
        )}

        {currentScreen === 'settings' && (
          <Settings
            appData={appData}
            onUpdateSettings={handleUpdateSettings}
            onUpdateCategories={handleUpdateCategories}
            onClearAllData={handleClearAllData}
            onRestoreData={handleRestoreData}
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
            <span className="text-[10px]">{appData.settings.language === 'hi' ? 'इतिहास' : appData.settings.language === 'mr' ? 'इतिहास' : 'History'}</span>
          </button>

          {/* Center FAB Add Button */}
          <button
            onClick={() => {
              setEditTxId(undefined);
              setCurrentScreen('add');
            }}
            className="w-13 h-13 -mt-5 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-blue-600 text-white shadow-lg shadow-sky-500/30 ring-4 ring-[#081323] transition hover:scale-105 active:scale-95"
            aria-label="Add Transaction"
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
            <span className="text-[10px]">{appData.settings.language === 'hi' ? 'बजट' : appData.settings.language === 'mr' ? 'बजेट' : 'Budgets'}</span>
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
      <FloatingAssistant transactions={appData.transactions} currency={currency} language={appData.settings.language ?? 'en'} budgets={appData.budgets} expenseCategories={appData.expenseCategories} />
    </div>
  );
}
