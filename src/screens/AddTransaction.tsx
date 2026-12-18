/**
 * Add / Edit Transaction Screen with full validation
 */
import React, { useState } from 'react';
import { Transaction } from '../utils/storage';
import { APP_CONFIG } from '../config';
import { getTodayString } from '../logic/dates';
import { parseRupeesToPaise } from '../logic/money';
import { ArrowLeft, Check, AlertCircle } from 'lucide-react';

interface AddTransactionProps {
  transactions: Transaction[];
  onSaveTransaction: (transaction: Transaction) => void;
  onBack: () => void;
  editId?: string;
  expenseCategories: string[];
  incomeCategories: string[];
  currency: string;
}

export const AddTransaction: React.FC<AddTransactionProps> = ({
  transactions,
  onSaveTransaction,
  onBack,
  editId,
  expenseCategories,
  incomeCategories,
  currency,
}) => {
  const existingTx = editId ? transactions.find((t) => t.id === editId) : null;

  const [type, setType] = useState<'expense' | 'income'>(existingTx ? existingTx.type : 'expense');
  const [amountStr, setAmountStr] = useState<string>(existingTx ? (existingTx.amountPaise / 100).toString() : '');
  const [category, setCategory] = useState<string>(
    existingTx ? existingTx.category : expenseCategories[0] || 'Food'
  );
  const [date, setDate] = useState<string>(existingTx ? existingTx.date : getTodayString());
  const [method, setMethod] = useState<'Cash' | 'UPI' | 'Card' | 'Bank'>(
    existingTx ? existingTx.method : 'UPI'
  );
  const [note, setNote] = useState<string>(existingTx ? existingTx.note : '');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [repeatMonthly, setRepeatMonthly] = useState<boolean>(existingTx?.repeatMonthly === true);

  const currentCategories = type === 'expense' ? expenseCategories : incomeCategories;

  const handleTypeChange = (newType: 'expense' | 'income') => {
    setType(newType);
    const newCats = newType === 'expense' ? expenseCategories : incomeCategories;
    if (!newCats.includes(category)) {
      setCategory(newCats[0] || 'Other');
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedAmount = amountStr.trim();
    if (!trimmedAmount) {
      setErrorMsg('Please enter an amount.');
      return;
    }

    const num = parseFloat(trimmedAmount);
    if (isNaN(num) || num <= 0) {
      setErrorMsg('Amount must be greater than 0.');
      return;
    }

    // Check decimals (max 2)
    const parts = trimmedAmount.split('.');
    if (parts[1] && parts[1].length > 2) {
      setErrorMsg('Amount can have at most 2 decimal places.');
      return;
    }

    const amountPaise = parseRupeesToPaise(num);

    const transaction: Transaction = {
      id: existingTx ? existingTx.id : Date.now().toString() + Math.random().toString(36).substring(2, 6),
      type,
      amountPaise,
      category,
      date,
      note: note.trim(),
      method,
      repeatMonthly,
    };

    onSaveTransaction(transaction);
    onBack();
  };

  return (
    <div className="rider-screen rider-add-transaction space-y-6 pb-24 max-w-lg mx-auto">
      {/* Top Header */}
      <div className="flex items-center justify-between rounded-2xl border border-sky-400/20 bg-gradient-to-r from-[#142943] to-[#0b1729] p-3 shadow-lg shadow-sky-950/15">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-[var(--color-text-main)] bg-[var(--color-surface-card)] border border-[var(--color-border)] px-4 py-2 rounded-[var(--radius-btn)] font-semibold text-sm shadow-xs hover:bg-[var(--color-border-subtle)] transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
        <h2 className="text-lg font-bold text-[var(--color-text-main)]">
          {existingTx ? 'Edit Transaction' : 'Add Transaction'}
        </h2>
        <div className="w-16" /> {/* Spacer */}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Type Toggle */}
        <div className="grid grid-cols-2 gap-2 rounded-2xl border border-sky-400/20 bg-[#0b192c] p-1.5">
          <button
            type="button"
            onClick={() => handleTypeChange('expense')}
            className={`py-3 rounded-[calc(var(--radius-btn)-4px)] font-bold text-sm transition ${
              type === 'expense'
                ? 'bg-[var(--color-expense)] text-white shadow'
                : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]'
            }`}
          >
            Expense
          </button>
          <button
            type="button"
            onClick={() => handleTypeChange('income')}
            className={`py-3 rounded-[calc(var(--radius-btn)-4px)] font-bold text-sm transition ${
              type === 'income'
                ? 'bg-[var(--color-income)] text-white shadow'
                : 'text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]'
            }`}
          >
            Income
          </button>
        </div>

        {/* Big Amount Field */}
        <div className="relative overflow-hidden rounded-3xl border border-sky-400/30 bg-gradient-to-br from-[#153451] via-[#102943] to-[#0b1729] p-7 text-center shadow-xl shadow-sky-950/20 space-y-2">
          <label className="block text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
            Amount ({currency})
          </label>
          <div className="flex items-center justify-center space-x-1">
            <span className="text-3xl font-black text-[var(--color-text-main)]">{currency}</span>
            <input
              type="number"
              step="0.01"
              inputMode="decimal"
              placeholder="0.00"
              value={amountStr}
              onChange={(e) => setAmountStr(e.target.value)}
              className="text-4xl sm:text-5xl font-black text-[var(--color-text-main)] bg-transparent w-48 text-center focus:outline-none placeholder:text-[var(--color-border)]"
              autoFocus
            />
          </div>
          {errorMsg && (
            <div className="flex items-center justify-center space-x-1 text-xs text-[var(--color-expense)] pt-2">
              <AlertCircle className="w-4 h-4" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* Categories Chips */}
        <div className="bg-[var(--color-surface-card)] p-5 rounded-[var(--radius-card)] border border-[var(--color-border)] space-y-3 shadow-[var(--shadow-sm)]">
          <label className="block text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
            Category
          </label>
          <div className="flex flex-wrap gap-2">
            {currentCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition ${
                  category === cat
                    ? 'bg-[var(--color-primary)] text-white shadow-xs'
                    : 'bg-[var(--color-border-subtle)] text-[var(--color-text-main)] hover:bg-[var(--color-border)] border border-[var(--color-border)]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Date & Method */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-[var(--color-surface-card)] p-4 rounded-[var(--radius-card)] border border-[var(--color-border)] space-y-2">
            <label className="block text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
              Date
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-[var(--color-border-subtle)] border border-[var(--color-border)] rounded-[var(--radius-btn)] p-3 text-sm text-[var(--color-text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
            />
          </div>

          <div className="bg-[var(--color-surface-card)] p-4 rounded-[var(--radius-card)] border border-[var(--color-border)] space-y-2">
            <label className="block text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
              Payment Method
            </label>
            <select
              value={method}
              onChange={(e: any) => setMethod(e.target.value)}
              className="w-full bg-[var(--color-border-subtle)] border border-[var(--color-border)] rounded-[var(--radius-btn)] p-3 text-sm text-[var(--color-text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
            >
              {APP_CONFIG.paymentMethods.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Note */}
        <div className="bg-[var(--color-surface-card)] p-4 rounded-[var(--radius-card)] border border-[var(--color-border)] space-y-2">
          <label className="block text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
            Note (Optional)
          </label>
          <input
            type="text"
            placeholder="e.g. Grocery shopping at supermarket"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="w-full bg-[var(--color-border-subtle)] border border-[var(--color-border)] rounded-[var(--radius-btn)] p-3 text-sm text-[var(--color-text-main)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
          />
        </div>

        <label className="flex items-center gap-3 bg-[var(--color-surface-card)] border border-[var(--color-border)] rounded-[var(--radius-card)] p-4 text-sm text-[var(--color-text-main)]">
          <input type="checkbox" checked={repeatMonthly} onChange={(e) => setRepeatMonthly(e.target.checked)} className="w-4 h-4 accent-[var(--color-primary)]" />
          <span><strong>Repeat monthly</strong><span className="block text-xs text-[var(--color-text-muted)]">Automatically add this transaction each month when the app is opened.</span></span>
        </label>
        {/* Save Button */}
        <button
          type="submit"
          className="w-full py-4 bg-[var(--color-primary)] text-white rounded-[var(--radius-btn)] font-bold text-base shadow-md hover:bg-[var(--color-primary-hover)] transition flex items-center justify-center space-x-2"
        >
          <Check className="w-5 h-5" />
          <span>{existingTx ? 'Update Transaction' : 'Save Transaction'}</span>
        </button>
      </form>
    </div>
  );
};
