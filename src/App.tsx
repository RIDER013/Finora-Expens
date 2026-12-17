/**
 * Finora Expense Main App Component
 */
import React, { useState, useEffect } from 'react';
import { loadAppData, saveAppData, AppData, Transaction, UserSettings } from './utils/storage';
import { getCurrentMonthString } from './logic/dates';
import { Home } from './screens/Home';
import { Transactions } from './screens/Transactions';
import { AddTransaction } from './screens/AddTransaction';
import { Budgets } from './screens/Budgets';
import { Reports } from './screens/Reports';
import { Settings } from './screens/Settings';
import { Home as HomeIcon, ListOrdered, Plus, PieChart, Wallet, Settings as SettingsIcon } from 'lucide-react';

type ScreenType = 'home' | 'transactions' | 'add' | 'budgets' | 'reports' | 'settings';

export default function App() {
  const [appData, setAppData] = useState<AppData>(() => loadAppData());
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
      saveAppData(next);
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
    updateAndPersist((prev) => ({
      ...prev,
      expenseCategories: expenseCats,
      incomeCategories: incomeCats,
    }));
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
    setAppData(data);
    saveAppData(data);
  };

  const currency = appData.settings.currency || '₹';
  const numberFormat = appData.settings.numberFormat || 'indian';

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text-main)] flex flex-col antialiased selection:bg-[var(--color-primary-light)] selection:text-[var(--color-primary-text)]">
      {/* Top Header Bar */}
      <header className="sticky top-0 z-30 bg-[var(--color-surface)]/90 backdrop-blur-md border-b border-[var(--color-border)] px-4 py-3 safe-area-top">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-xl bg-[var(--color-primary)] text-white flex items-center justify-center font-black text-sm shadow-xs">
              F
            </div>
            <h1 className="text-base font-black tracking-tight text-[var(--color-text-main)]">Finora Expense</h1>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                setEditTxId(undefined);
                setCurrentScreen('add');
              }}
              className="bg-[var(--color-primary)] text-white text-xs font-bold px-3.5 py-2 rounded-full shadow-xs hover:bg-[var(--color-primary-hover)] transition flex items-center space-x-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area with Bottom Padding */}
      <main className="flex-1 max-w-md w-full mx-auto p-4 pb-28">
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
      <nav aria-label="Bottom Navigation" className="fixed bottom-0 left-0 right-0 z-40 bg-[var(--color-surface)]/95 backdrop-blur-md border-t border-[var(--color-border)] py-2 px-3 safe-area-bottom shadow-lg">
        <div className="max-w-md mx-auto flex items-center justify-around relative">
          <button
            onClick={() => setCurrentScreen('home')}
            className={`flex flex-col items-center py-1 px-3 rounded-xl transition ${
              currentScreen === 'home' ? 'text-[var(--color-primary)] font-bold' : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]'
            }`}
          >
            <HomeIcon className="w-5 h-5 mb-0.5" />
            <span className="text-[10px]">Home</span>
          </button>

          <button
            onClick={() => setCurrentScreen('transactions')}
            className={`flex flex-col items-center py-1 px-3 rounded-xl transition ${
              currentScreen === 'transactions' ? 'text-[var(--color-primary)] font-bold' : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]'
            }`}
          >
            <ListOrdered className="w-5 h-5 mb-0.5" />
            <span className="text-[10px]">History</span>
          </button>

          {/* Center FAB Add Button */}
          <button
            onClick={() => {
              setEditTxId(undefined);
              setCurrentScreen('add');
            }}
            className="w-12 h-12 rounded-full bg-[var(--color-primary)] text-white shadow-lg flex items-center justify-center hover:scale-105 active:scale-95 transition -mt-5 ring-4 ring-[var(--color-surface)]"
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
            <span className="text-[10px]">Budgets</span>
          </button>

          <button
            onClick={() => setCurrentScreen('reports')}
            className={`flex flex-col items-center py-1 px-3 rounded-xl transition ${
              currentScreen === 'reports' || currentScreen === 'settings' ? (currentScreen === 'reports' ? 'text-[var(--color-primary)] font-bold' : 'text-[var(--color-text-muted)]') : 'text-[var(--color-text-muted)]'
            }`}
            onClickCapture={() => setCurrentScreen('reports')}
          >
            <PieChart className="w-5 h-5 mb-0.5" />
            <span className="text-[10px]">Reports</span>
          </button>

          <button
            onClick={() => setCurrentScreen('settings')}
            className={`flex flex-col items-center py-1 px-3 rounded-xl transition ${
              currentScreen === 'settings' ? 'text-[var(--color-primary)] font-bold' : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]'
            }`}
          >
            <SettingsIcon className="w-5 h-5 mb-0.5" />
            <span className="text-[10px]">Settings</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
