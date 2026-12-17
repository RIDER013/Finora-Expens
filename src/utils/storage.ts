/**
 * Robust localStorage persistence with versioning and try/catch error handling.
 */
import { APP_CONFIG } from '../config';

export interface Transaction {
  id: string;
  type: 'expense' | 'income';
  amountPaise: number;
  category: string;
  date: string; // "YYYY-MM-DD"
  note: string;
  method: 'Cash' | 'UPI' | 'Card' | 'Bank';
}

export interface UserSettings {
  currency: string;
  numberFormat: 'indian' | 'international';
  theme: 'light' | 'dark' | 'system';
}

export interface AppData {
  version: number;
  transactions: Transaction[];
  budgets: { [category: string]: number }; // category -> paise limit
  expenseCategories: string[];
  incomeCategories: string[];
  settings: UserSettings;
}

const STORAGE_KEY = 'finora_expense_data_v1';

export function loadAppData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return getDefaultAppData();
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return getDefaultAppData();
    }
    // Ensure all required fields exist
    return {
      version: parsed.version || 1,
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
      budgets: parsed.budgets && typeof parsed.budgets === 'object' ? parsed.budgets : getDefaultBudgets(),
      expenseCategories: Array.isArray(parsed.expenseCategories) ? parsed.expenseCategories : [...APP_CONFIG.defaultExpenseCategories],
      incomeCategories: Array.isArray(parsed.incomeCategories) ? parsed.incomeCategories : [...APP_CONFIG.defaultIncomeCategories],
      settings: {
        currency: parsed.settings?.currency || APP_CONFIG.defaultCurrency,
        numberFormat: (parsed.settings?.numberFormat === 'international' ? 'international' : 'indian') as 'indian' | 'international',
        theme: (['light', 'dark', 'system'].includes(parsed.settings?.theme) ? parsed.settings.theme : APP_CONFIG.defaultTheme) as 'light' | 'dark' | 'system',
      },
    };
  } catch (err) {
    console.error('Failed to load app data from localStorage, falling back to default:', err);
    return getDefaultAppData();
  }
}

export function saveAppData(data: AppData): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (err) {
    console.error('Failed to save app data to localStorage:', err);
    return false;
  }
}

export function getDefaultBudgets(): { [category: string]: number } {
  return {
    Food: 500000, // 5,000
    Transport: 200000, // 2,000
    Bills: 300000, // 3,000
    Shopping: 400000, // 4,000
    Health: 200000, // 2,000
  };
}

export function getDefaultAppData(): AppData {
  return {
    version: 1,
    transactions: [],
    budgets: getDefaultBudgets(),
    expenseCategories: [...APP_CONFIG.defaultExpenseCategories],
    incomeCategories: [...APP_CONFIG.defaultIncomeCategories],
    settings: {
      currency: APP_CONFIG.defaultCurrency,
      numberFormat: APP_CONFIG.defaultNumberFormat,
      theme: APP_CONFIG.defaultTheme,
    },
  };
}
