/**
 * Settings Screen: theme, currency, number format, manage categories, backup/restore JSON, clear data, privacy note
 */
import React, { useState, useRef } from 'react';
import { AppData, UserSettings, Transaction } from '../utils/storage';
import { Localized } from '../utils/i18n';
import { exportBackupJson, validateAndRestoreJson } from '../utils/backup';
import { importTransactionsCsv } from '../utils/csvImport';
import { APP_CONFIG } from '../config';
import { CategoryIcon } from '../components/CategoryIcon';
import { Moon, Sun, Monitor, DollarSign, Hash, Tag, Download, Upload, Trash2, Shield, Info, CheckCircle2, AlertTriangle, X, Plus, Edit2, Check } from 'lucide-react';

interface SettingsProps {
  appData: AppData;
  onUpdateSettings: (newSettings: UserSettings) => void;
  onUpdateCategories: (expenseCats: string[], incomeCats: string[]) => void;
  onClearAllData: () => void;
  onRestoreData: (data: AppData) => void;
  onImportTransactions: (transactions: Transaction[]) => void;
}

export const Settings: React.FC<SettingsProps> = ({
  appData,
  onUpdateSettings,
  onUpdateCategories,
  onClearAllData,
  onRestoreData,
  onImportTransactions,
}) => {
  const [currency, setCurrency] = useState(appData.settings.currency);
  const [numberFormat, setNumberFormat] = useState(appData.settings.numberFormat);
  const [theme, setTheme] = useState(appData.settings.theme);
  const [language, setLanguage] = useState<'en' | 'hi' | 'mr'>(appData.settings.language ?? 'en');
  const [userName, setUserName] = useState(appData.settings.userName ?? '');
  const [monthStartDay, setMonthStartDay] = useState(appData.settings.monthStartDay ?? 1);
  const [showRunningBalance, setShowRunningBalance] = useState(appData.settings.showRunningBalance === true);

  const [expenseCategories, setExpenseCategories] = useState<string[]>(appData.expenseCategories);
  const [incomeCategories, setIncomeCategories] = useState<string[]>(appData.incomeCategories);
  const [newCatName, setNewCatName] = useState('');
  const [newCatType, setNewCatType] = useState<'expense' | 'income'>('expense');
  const [editingCategory, setEditingCategory] = useState<{ name: string; type: 'expense' | 'income' } | null>(null);
  const [editingName, setEditingName] = useState('');

  const [confirmModal, setConfirmModal] = useState<'clear' | 'restore' | 'csv-import' | null>(null);
  const [pendingCsvTransactions, setPendingCsvTransactions] = useState<Transaction[]>([]);
  const [csvImportSummary, setCsvImportSummary] = useState('');
  const [restoreJsonString, setRestoreJsonString] = useState<string>('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const csvInputRef = useRef<HTMLInputElement>(null);

  const handleSettingChange = (newTheme: any, newCurr: any, newFormat: any, newLanguage: 'en' | 'hi' | 'mr' = language, newUserName: string = userName, newMonthStartDay: number = monthStartDay) => {
    const updated: UserSettings = {
      theme: newTheme,
      currency: newCurr,
      numberFormat: newFormat,
      language: newLanguage,
      userName: newUserName,
      monthStartDay: newMonthStartDay,
      lastBackupAt: appData.settings.lastBackupAt,
      showRunningBalance,
    };
    onUpdateSettings(updated);
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCatName.trim();
    if (!trimmed) return;

    if (newCatType === 'expense') {
      if (expenseCategories.includes(trimmed)) return;
      const updated = [...expenseCategories, trimmed];
      setExpenseCategories(updated);
      onUpdateCategories(updated, incomeCategories);
    } else {
      if (incomeCategories.includes(trimmed)) return;
      const updated = [...incomeCategories, trimmed];
      setIncomeCategories(updated);
      onUpdateCategories(expenseCategories, updated);
    }
    setNewCatName('');
  };

  const handleSaveCategoryEdit = (type: 'expense' | 'income') => {
    if (!editingCategory || editingCategory.type !== type) return;
    const oldName = editingCategory.name;
    const newName = editingName.trim();
    const current = type === 'expense' ? expenseCategories : incomeCategories;
    if (!newName || (newName !== oldName && current.some((name) => name.toLowerCase() === newName.toLowerCase()))) {
      setFeedback({ type: 'error', message: 'Enter a unique category name.' });
      return;
    }
    const updated = current.map((name) => name === oldName ? newName : name);
    if (type === 'expense') {
      setExpenseCategories(updated);
      onUpdateCategories(updated, incomeCategories);
    } else {
      setIncomeCategories(updated);
      onUpdateCategories(expenseCategories, updated);
    }
    setEditingCategory(null);
    setEditingName('');
    setFeedback({ type: 'success', message: 'Category updated.' });
  };

  const handleDeleteCategory = (cat: string, type: 'expense' | 'income') => {
    if (type === 'expense') {
      const updated = expenseCategories.filter((c) => c !== cat);
      setExpenseCategories(updated);
      onUpdateCategories(updated, incomeCategories);
    } else {
      const updated = incomeCategories.filter((c) => c !== cat);
      setIncomeCategories(updated);
      onUpdateCategories(expenseCategories, updated);
    }
  };

  const handleExportBackup = async () => {
    setFeedback(null);
    const res = await exportBackupJson();
    if (res.success) onUpdateSettings({ ...appData.settings, lastBackupAt: new Date().toISOString() });
    setFeedback({ type: res.success ? 'success' : 'error', message: res.message });
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        setRestoreJsonString(content);
        setConfirmModal('restore');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleCsvFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result;
      if (typeof content !== 'string') {
        setFeedback({ type: 'error', message: 'Could not read CSV file.' });
        return;
      }
      const result = importTransactionsCsv(content, appData.transactions);
      if (!result.success) {
        setFeedback({ type: 'error', message: result.message });
        return;
      }
      setPendingCsvTransactions(result.transactions);
      setCsvImportSummary(result.message);
      if (result.transactions.length) setConfirmModal('csv-import');
      else setFeedback({ type: 'success', message: result.message });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const executeCsvImport = () => {
    if (pendingCsvTransactions.length) onImportTransactions(pendingCsvTransactions);
    setFeedback({ type: 'success', message: `Imported ${pendingCsvTransactions.length} transactions. ${csvImportSummary}` });
    setPendingCsvTransactions([]);
    setConfirmModal(null);
  };

  const executeRestore = () => {
    const res = validateAndRestoreJson(restoreJsonString);
    if (res.success && res.data) {
      onRestoreData(res.data);
      setFeedback({ type: 'success', message: 'Data restored successfully!' });
    } else {
      setFeedback({ type: 'error', message: res.message });
    }
    setConfirmModal(null);
    setRestoreJsonString('');
  };

  return (
    <Localized language={language}>
    <div className="rider-screen rider-settings space-y-6 pb-24 max-w-lg mx-auto">
      <div className="relative overflow-hidden rounded-3xl border border-sky-400/20 bg-gradient-to-br from-[#142943] via-[#10233b] to-[#0b1729] p-5 shadow-xl shadow-sky-950/20"><p className="text-[10px] font-bold uppercase tracking-[0.22em] text-sky-300">RIDER • PERSONALIZE</p><h2 className="mt-2 text-2xl font-black tracking-tight text-white">Settings & Preferences</h2><p className="mt-1 text-xs text-slate-300">Make the app work the way you like.</p></div>

      <section className="relative overflow-hidden rounded-2xl border border-cyan-400/40 bg-gradient-to-r from-[#073b67] via-[#14295c] to-[#35185f] p-4 shadow-[0_0_24px_rgba(0,170,255,.16)]">
        <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-cyan-300/10 blur-2xl"/>
        <div className="relative flex items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-cyan-300/70 bg-gradient-to-br from-cyan-300/25 to-blue-600/30 text-2xl font-black italic text-cyan-200 shadow-[0_0_18px_rgba(0,190,255,.22)]">R</div>
          <div className="min-w-0 flex-1"><p className="text-base font-black italic text-white">RIDER <span className="text-amber-300">★</span></p><p className="text-xs text-cyan-100">Track your Mony</p><p className="mt-1 text-[10px] text-slate-300">Personal finance dashboard</p></div>
          <div className="rounded-xl border border-emerald-300/30 bg-emerald-400/10 px-2 py-1 text-[9px] font-bold text-emerald-300">LOCAL & PRIVATE</div>
        </div>
        <div className="relative mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-black/20 p-2"><p className="text-[9px] text-slate-300">Saved transactions</p><b className="text-lg text-white">{appData.transactions.length}</b></div>
          <div className="rounded-xl bg-black/20 p-2"><p className="text-[9px] text-slate-300">Your categories</p><b className="text-lg text-white">{expenseCategories.length + incomeCategories.length}</b></div>
        </div>
      </section>


      {feedback && (
        <div
          className={`p-3 rounded-xl text-xs font-semibold flex items-center space-x-2 ${
            feedback.type === 'success' ? 'bg-[var(--color-income-bg)] text-[var(--color-income)]' : 'bg-[var(--color-expense-bg)] text-[var(--color-expense)]'
          }`}
        >
          {feedback.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Appearance & Formatting */}
      <div className="bg-[var(--color-surface-card)] p-5 rounded-[var(--radius-card)] border border-[var(--color-border)] shadow-[var(--shadow-sm)] space-y-4">
        <div className="flex items-center justify-between"><h3 className="font-bold text-sm text-white">Appearance & Preferences</h3><span className="rounded-full bg-cyan-400/10 px-2 py-1 text-[9px] font-bold text-cyan-300">PERSONALIZE</span></div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--color-text-main)]">
            <span className="text-[var(--color-primary)]">👤</span>
            <span>Your Name</span>
          </div>
          <input
            type="text"
            maxLength={40}
            value={userName}
            placeholder="Enter your name"
            onChange={(e) => {
              const nextName = e.target.value.slice(0, 40);
              setUserName(nextName);
              handleSettingChange(theme, currency, numberFormat, language, nextName);
            }}
            className="w-40 bg-[var(--color-border-subtle)] border border-[var(--color-border)] text-right text-xs rounded-[var(--radius-btn)] p-2 focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="text-xs font-medium text-[var(--color-text-main)]">Month starts on</div>
          <select aria-label="Month start day" value={monthStartDay} onChange={(e) => { const day = Number(e.target.value); setMonthStartDay(day); handleSettingChange(theme, currency, numberFormat, language, userName, day); }} className="rounded-[var(--radius-btn)] border border-[var(--color-border)] bg-[var(--color-border-subtle)] p-2 text-xs text-[var(--color-text-main)]">
            {Array.from({ length: 28 }, (_, i) => i + 1).map((day) => <option key={day} value={day}>{day}{day === 1 ? 'st' : day === 2 ? 'nd' : day === 3 ? 'rd' : 'th'} of each month</option>)}
          </select>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div><p className="text-xs font-medium text-[var(--color-text-main)]">Running balance in History</p><p className="text-[10px] text-[var(--color-text-muted)]">Show balance after each transaction</p></div>
          <input type="checkbox" checked={showRunningBalance} onChange={(e) => { const enabled = e.target.checked; setShowRunningBalance(enabled); onUpdateSettings({ ...appData.settings, showRunningBalance: enabled }); }} aria-label="Show running balance in transaction history" className="h-4 w-4 accent-sky-500"/>
        </div>

        {/* Theme */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-xs font-medium text-[var(--color-text-main)]">
            <Monitor className="w-4 h-4 text-[var(--color-primary)]" />
            <span>Theme Mode</span>
          </div>
          <select
            value={theme}
            onChange={(e: any) => {
              setTheme(e.target.value);
              handleSettingChange(e.target.value, currency, numberFormat);
            }}
            className="bg-[var(--color-border-subtle)] border border-[var(--color-border)] text-[var(--color-text-main)] text-xs rounded-[var(--radius-btn)] p-2 focus:outline-none"
          >
            <option value="light">Day (Light)</option>
            <option value="dark">Dark</option>
            <option value="system">System</option>
          </select>
        </div>

        {/* Currency Symbol */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-xs font-medium text-[var(--color-text-main)]">
            <DollarSign className="w-4 h-4 text-[var(--color-primary)]" />
            <span>Currency</span>
          </div>
          <select
            aria-label="Currency"
            value={currency}
            onChange={(e) => {
              setCurrency(e.target.value);
              handleSettingChange(theme, e.target.value, numberFormat);
            }}
            className="max-w-40 bg-[var(--color-border-subtle)] border border-[var(--color-border)] text-xs font-bold rounded-[var(--radius-btn)] p-2 focus:outline-none"
          >
            <option value="₹">₹ — INR (Indian Rupee)</option>
            <option value="$">$ — USD (US Dollar)</option>
            <option value="€">€ — EUR (Euro)</option>
            <option value="£">£ — GBP (British Pound)</option>
            <option value="¥">¥ — JPY (Japanese Yen)</option>
            <option value="د.إ">د.إ — AED (UAE Dirham)</option>
            <option value="C$">C$ — CAD (Canadian Dollar)</option>
            <option value="A$">A$ — AUD (Australian Dollar)</option>
            <option value="CHF">CHF — Swiss Franc</option>
            <option value="S$">S$ — SGD (Singapore Dollar)</option>
          </select>
        </div>

        {/* Number Format */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-xs font-medium text-[var(--color-text-main)]">
            <Hash className="w-4 h-4 text-[var(--color-primary)]" />
            <span>Number Grouping</span>
          </div>
          <select
            value={numberFormat}
            onChange={(e: any) => {
              setNumberFormat(e.target.value);
              handleSettingChange(theme, currency, e.target.value);
            }}
            className="bg-[var(--color-border-subtle)] border border-[var(--color-border)] text-[var(--color-text-main)] text-xs rounded-[var(--radius-btn)] p-2 focus:outline-none"
          >
            <option value="indian">Indian (12,34,567.00)</option>
            <option value="international">International (1,234,567.00)</option>
          </select>
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-xs font-medium text-[var(--color-text-main)]">
            <span className="text-[var(--color-primary)]">文</span>
            <span>App Language</span>
          </div>
          <select value={language} onChange={(e) => { const next = e.target.value as 'en' | 'hi' | 'mr'; setLanguage(next); handleSettingChange(theme, currency, numberFormat, next); }} className="bg-[var(--color-border-subtle)] border border-[var(--color-border)] text-[var(--color-text-main)] text-xs rounded-[var(--radius-btn)] p-2 focus:outline-none">
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
            <option value="mr">मराठी</option>
          </select>
        </div>
      </div>

      {/* Category Management */}
      <div className="bg-[var(--color-surface-card)] p-5 rounded-[var(--radius-card)] border border-[var(--color-border)] shadow-[var(--shadow-sm)] space-y-4">
        <h3 className="font-bold text-sm text-[var(--color-text-main)]">Manage Categories</h3>

        <form onSubmit={handleAddCategory} className="flex gap-2">
          <input
            type="text"
            placeholder="New category name..."
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            className="flex-1 bg-[var(--color-border-subtle)] border border-[var(--color-border)] rounded-[var(--radius-btn)] px-3 py-2 text-xs text-[var(--color-text-main)] focus:outline-none"
          />
          <select
            value={newCatType}
            onChange={(e: any) => setNewCatType(e.target.value)}
            className="bg-[var(--color-border-subtle)] border border-[var(--color-border)] text-xs rounded-[var(--radius-btn)] px-2 py-2 focus:outline-none"
          >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
          <button
            type="submit"
            className="bg-[var(--color-primary)] text-white px-4 py-2 rounded-[var(--radius-btn)] text-xs font-bold shadow hover:bg-[var(--color-primary-hover)] transition flex items-center space-x-1"
          >
            <Plus className="w-4 h-4" />
            <span>Add</span>
          </button>
        </form>

        <div className="space-y-3 pt-2">
          <div>
            <p className="text-[10px] font-bold uppercase text-[var(--color-text-muted)] mb-1">Expense Categories</p>
            <div className="flex flex-wrap gap-1.5">
              {expenseCategories.map((cat) => (
                <span
                  key={cat}
                  className="inline-flex items-center space-x-1 bg-[var(--color-border-subtle)] border border-[var(--color-border)] text-[var(--color-text-main)] text-xs px-2.5 py-1 rounded-full"
                >
                  {editingCategory?.name === cat && editingCategory.type === 'expense' ? (
                    <input aria-label="Rename expense category" value={editingName} onChange={(e) => setEditingName(e.target.value)} className="w-28 bg-transparent border-b border-[var(--color-primary)] outline-none" onKeyDown={(e) => { if (e.key === 'Enter') handleSaveCategoryEdit('expense'); if (e.key === 'Escape') setEditingCategory(null); }} />
                  ) : <span className="inline-flex items-center gap-1.5"><CategoryIcon category={cat} className="h-3.5 w-3.5 text-cyan-300"/>{cat}</span>}
                  {editingCategory?.name === cat && editingCategory.type === 'expense' ? (
                    <button type="button" onClick={() => handleSaveCategoryEdit('expense')} className="text-[var(--color-income)]" aria-label="Save category"><Check className="w-3 h-3" /></button>
                  ) : (
                    <button type="button" onClick={() => { setEditingCategory({ name: cat, type: 'expense' }); setEditingName(cat); }} className="text-[var(--color-primary)]" aria-label="Edit category"><Edit2 className="w-3 h-3" /></button>
                  )}
                  {!APP_CONFIG.defaultExpenseCategories.includes(cat) && (
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(cat, 'expense')}
                      className="text-[var(--color-expense)] hover:opacity-80 ml-1"
                      aria-label="Delete category"
                    >
                      ×
                    </button>
                  )}
                </span>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[10px] font-bold uppercase text-[var(--color-text-muted)] mb-1">Income Categories</p>
            <div className="flex flex-wrap gap-1.5">
              {incomeCategories.map((cat) => (
                <span
                  key={cat}
                  className="inline-flex items-center space-x-1 bg-[var(--color-border-subtle)] border border-[var(--color-border)] text-[var(--color-text-main)] text-xs px-2.5 py-1 rounded-full"
                >
                  {editingCategory?.name === cat && editingCategory.type === 'income' ? (
                    <input aria-label="Rename income category" value={editingName} onChange={(e) => setEditingName(e.target.value)} className="w-28 bg-transparent border-b border-[var(--color-primary)] outline-none" onKeyDown={(e) => { if (e.key === 'Enter') handleSaveCategoryEdit('income'); if (e.key === 'Escape') setEditingCategory(null); }} />
                  ) : <span>{cat}</span>}
                  {editingCategory?.name === cat && editingCategory.type === 'income' ? (
                    <button type="button" onClick={() => handleSaveCategoryEdit('income')} className="text-[var(--color-income)]" aria-label="Save category"><Check className="w-3 h-3" /></button>
                  ) : (
                    <button type="button" onClick={() => { setEditingCategory({ name: cat, type: 'income' }); setEditingName(cat); }} className="text-[var(--color-primary)]" aria-label="Edit category"><Edit2 className="w-3 h-3" /></button>
                  )}
                  {!APP_CONFIG.defaultIncomeCategories.includes(cat) && (
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(cat, 'income')}
                      className="text-[var(--color-expense)] hover:opacity-80 ml-1"
                      aria-label="Delete category"
                    >
                      ×
                    </button>
                  )}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Backup & Restore */}
      <div className="bg-[var(--color-surface-card)] p-5 rounded-[var(--radius-card)] border border-[var(--color-border)] shadow-[var(--shadow-sm)] space-y-3">
        <h3 className="font-bold text-sm text-[var(--color-text-main)]">Data Backup & Restore</h3>
        <p className="text-xs text-[var(--color-text-muted)]">Export your complete transaction history and budgets to JSON, or restore from a backup file.</p>
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-border-subtle)] p-3 space-y-1">
          <p className="text-xs font-semibold text-[var(--color-text-main)]">Last backup: {appData.settings.lastBackupAt ? new Date(appData.settings.lastBackupAt).toLocaleString() : 'Never'}</p>
          {(!appData.settings.lastBackupAt || Date.now() - new Date(appData.settings.lastBackupAt).getTime() >= 30 * 24 * 60 * 60 * 1000) && <p className="text-[11px] font-semibold text-amber-400">Backup reminder: It has been 30 days or more since your last backup. Please export a backup.</p>}
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            onClick={handleExportBackup}
            className="flex items-center justify-center space-x-2 bg-[var(--color-border-subtle)] hover:bg-[var(--color-border)] border border-[var(--color-border)] py-3 px-4 rounded-[var(--radius-btn)] font-semibold text-xs text-[var(--color-text-main)] transition"
          >
            <Download className="w-4 h-4 text-[var(--color-primary)]" />
            <span>Export Backup</span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center space-x-2 bg-[var(--color-border-subtle)] hover:bg-[var(--color-border)] border border-[var(--color-border)] py-3 px-4 rounded-[var(--radius-btn)] font-semibold text-xs text-[var(--color-text-main)] transition"
          >
            <Upload className="w-4 h-4 text-[var(--color-primary)]" />
            <span>Restore JSON</span>
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            accept=".json"
            className="hidden"
          />
          <button
            onClick={() => csvInputRef.current?.click()}
            className="col-span-2 flex items-center justify-center space-x-2 bg-[var(--color-border-subtle)] hover:bg-[var(--color-border)] border border-[var(--color-border)] py-3 px-4 rounded-[var(--radius-btn)] font-semibold text-xs text-[var(--color-text-main)] transition"
          >
            <Upload className="w-4 h-4 text-[var(--color-primary)]" />
            <span>Import Transactions CSV</span>
          </button>
          <input type="file" ref={csvInputRef} onChange={handleCsvFileSelect} accept=".csv,text/csv" className="hidden" />
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-[var(--color-surface-card)] p-5 rounded-[var(--radius-card)] border border-[var(--color-border)] shadow-[var(--shadow-sm)] space-y-3">
        <h3 className="font-bold text-sm text-[var(--color-expense)]">Danger Zone</h3>
        <p className="text-xs text-[var(--color-text-muted)]">Permanently erase all transactions, categories, and settings from device storage.</p>
        <button
          onClick={() => setConfirmModal('clear')}
          className="w-full py-3 bg-[var(--color-expense-bg)] text-[var(--color-expense)] font-bold text-xs rounded-[var(--radius-btn)] border border-[var(--color-expense)]/30 hover:opacity-90 transition flex items-center justify-center space-x-2"
        >
          <Trash2 className="w-4 h-4" />
          <span>Clear All Data</span>
        </button>
      </div>

      {/* About & Privacy Note */}
      <div className="bg-[var(--color-surface-card)] p-5 rounded-[var(--radius-card)] border border-[var(--color-border)] shadow-[var(--shadow-sm)] space-y-3">
        <div className="flex items-center space-x-2 text-[var(--color-primary)]">
          <Shield className="w-5 h-5" />
          <h3 className="font-bold text-sm text-[var(--color-text-main)]">Privacy & About</h3>
        </div>
        <p className="text-xs text-[var(--color-text-muted)] leading-relaxed">
          <strong><span className="text-sky-400">RIDER</span><span> Track your Mony v1.0.0</span></strong> operates 100% locally on your device. No permissions required, no cloud syncing, and zero telemetry. All your financial data stays strictly on your device.
        </p>
      </div>

      {/* Confirmation Modals */}
      {confirmModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-[var(--color-surface)] w-full sm:max-w-md rounded-t-[2rem] sm:rounded-[var(--radius-card)] p-6 space-y-4 shadow-2xl border border-[var(--color-border)] animate-in fade-in slide-in-from-bottom duration-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-[var(--color-expense)]">
                <AlertTriangle className="w-6 h-6" />
                <h3 className="text-lg font-bold text-[var(--color-text-main)]">
                  {confirmModal === 'clear' ? 'Clear All Data?' : confirmModal === 'restore' ? 'Restore Backup?' : 'Import CSV Transactions?'}
                </h3>
              </div>
              <button
                onClick={() => setConfirmModal(null)}
                className="p-2 text-[var(--color-text-muted)] hover:text-[var(--color-text-main)] rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-[var(--color-text-muted)]">
              {confirmModal === 'clear'
                ? 'This will permanently delete all your transactions and budgets. This action cannot be undone.'
                : confirmModal === 'restore' ? 'This will replace your current data with the backup file contents. Are you sure you want to proceed?' : csvImportSummary}
            </p>
            <div className="flex space-x-3 pt-2">
              <button
                onClick={() => setConfirmModal(null)}
                className="flex-1 py-3 px-4 rounded-[var(--radius-btn)] border border-[var(--color-border)] font-semibold text-sm text-[var(--color-text-main)] hover:bg-[var(--color-border-subtle)] transition"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (confirmModal === 'clear') {
                    onClearAllData();
                  } else if (confirmModal === 'restore') {
                    executeRestore();
                  } else {
                    executeCsvImport();
                  }
                  setConfirmModal(null);
                }}
                className="flex-1 py-3 px-4 rounded-[var(--radius-btn)] bg-[var(--color-expense)] text-white font-semibold text-sm shadow hover:opacity-90 transition"
              >
                {confirmModal === 'clear' ? 'Clear All' : confirmModal === 'restore' ? 'Confirm Restore' : 'Import Transactions'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    </Localized>
  );
};
