/**
 * Robust localStorage persistence with versioning and try/catch error handling.
 */
import { APP_CONFIG } from '../config';

export type RecurrenceFrequency = 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'bimonthly' | 'custom';

export interface RecurrenceRule {
  frequency: RecurrenceFrequency;
  intervalDays?: number;
}

export interface Transaction {
  id: string;
  type: 'expense' | 'income';
  amountPaise: number;
  category: string;
  date: string; // "YYYY-MM-DD"
  note: string;
  method: 'Cash' | 'UPI' | 'Card' | 'Bank';
  repeatMonthly?: boolean;
  recurrenceRule?: RecurrenceRule;
  recurrenceSourceId?: string;
  recurrenceEndDate?: string;
  skippedRecurrenceDates?: string[];
}

export interface UserSettings {
  currency: string;
  numberFormat: 'indian' | 'international';
  theme: 'light' | 'dark' | 'system';
  language?: 'en' | 'hi' | 'mr';
  userName?: string;
  monthStartDay?: number;
  lastBackupAt?: string;
  showRunningBalance?: boolean;
}

export interface AppData {
  version: number;
  transactions: Transaction[];
  budgets: { [category: string]: number };
  expenseCategories: string[];
  incomeCategories: string[];
  settings: UserSettings;
}

const STORAGE_KEY = 'r_tracking_your_money_data_v2';
const LEGACY_STORAGE_KEY = 'finora_expense_data_v2';
const VALID_METHODS = ['Cash', 'UPI', 'Card', 'Bank'] as const;

export function validateTransaction(value: unknown): Transaction | null {
  if (!value || typeof value !== 'object') return null;
  const item = value as Record<string, unknown>;
  const method = item.method === undefined ? 'Cash' : item.method;
  const note = item.note === undefined ? '' : item.note;

  if (typeof item.id !== 'string' || item.id.trim().length === 0) return null;
  if (item.type !== 'expense' && item.type !== 'income') return null;
  if (typeof item.amountPaise !== 'number' || !Number.isFinite(item.amountPaise) || !Number.isInteger(item.amountPaise) || item.amountPaise <= 0) return null;
  if (typeof item.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(item.date)) return null;
  if (typeof item.category !== 'string' || item.category.trim().length === 0) return null;
  if (typeof method !== 'string' || !(VALID_METHODS as readonly string[]).includes(method)) return null;
  if (typeof note !== 'string') return null;

  if (item.repeatMonthly !== undefined && typeof item.repeatMonthly !== 'boolean') return null;
  let recurrenceRule: RecurrenceRule | undefined;
  if (item.recurrenceRule !== undefined) {
    const rule = item.recurrenceRule as Record<string, unknown>;
    const frequencies = ['daily', 'weekly', 'biweekly', 'monthly', 'bimonthly', 'custom'];
    if (!rule || typeof rule !== 'object' || !frequencies.includes(String(rule.frequency))) return null;
    if (rule.frequency === 'custom' && (!Number.isInteger(rule.intervalDays) || Number(rule.intervalDays) < 1 || Number(rule.intervalDays) > 365)) return null;
    recurrenceRule = { frequency: rule.frequency as RecurrenceRule['frequency'], ...(rule.frequency === 'custom' ? { intervalDays: Number(rule.intervalDays) } : {}) };
  }
  if (item.recurrenceSourceId !== undefined && typeof item.recurrenceSourceId !== 'string') return null;
  if (item.recurrenceEndDate !== undefined && (typeof item.recurrenceEndDate !== 'string' || !/^\\d{4}-\\d{2}-\\d{2}$/.test(item.recurrenceEndDate))) return null;
  const skippedRecurrenceDates = Array.isArray(item.skippedRecurrenceDates) ? item.skippedRecurrenceDates.filter((v): v is string => typeof v === 'string' && /^\\d{4}-\\d{2}-\\d{2}$/.test(v)) : undefined;

  return {
    id: item.id,
    type: item.type,
    amountPaise: item.amountPaise,
    date: item.date,
    category: item.category,
    method: method as Transaction['method'],
    note,
    repeatMonthly: item.repeatMonthly === true,
    ...(recurrenceRule ? { recurrenceRule } : {}),
    ...(typeof item.recurrenceSourceId === 'string' ? { recurrenceSourceId: item.recurrenceSourceId } : {}),
    ...(typeof item.recurrenceEndDate === 'string' ? { recurrenceEndDate: item.recurrenceEndDate } : {}),
    ...(skippedRecurrenceDates ? { skippedRecurrenceDates } : {}),
  };
}

export function loadAppData(): AppData {
  try {
    const currentRaw = localStorage.getItem(STORAGE_KEY);
    const raw = currentRaw ?? localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return getDefaultAppData();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return getDefaultAppData();
    if (!currentRaw) {
      try { localStorage.setItem(STORAGE_KEY, raw); }
      catch (migrationError) { console.warn('Could not migrate previous app data key:', migrationError); }
    }

    const validTransactions = Array.isArray(parsed.transactions)
      ? parsed.transactions.map(validateTransaction).filter((item: Transaction | null): item is Transaction => item !== null)
      : [];
    const validBudgets = (parsed.budgets && typeof parsed.budgets === 'object' && !Array.isArray(parsed.budgets)
      ? Object.fromEntries(Object.entries(parsed.budgets).filter(([, value]) => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0))
      : getDefaultBudgets()) as { [category: string]: number };
    const expenseCategories = (Array.isArray(parsed.expenseCategories) && parsed.expenseCategories.length > 0
      ? Array.from(new Set(parsed.expenseCategories.filter((item: unknown) => typeof item === 'string' && item.trim().length > 0 && item.length <= 60).map((item: string) => item.trim())))
      : [...APP_CONFIG.defaultExpenseCategories]) as string[];
    const incomeCategories = (Array.isArray(parsed.incomeCategories) && parsed.incomeCategories.length > 0
      ? Array.from(new Set(parsed.incomeCategories.filter((item: unknown) => typeof item === 'string' && item.trim().length > 0 && item.length <= 60).map((item: string) => item.trim())))
      : [...APP_CONFIG.defaultIncomeCategories]) as string[];

    return {
      version: typeof parsed.version === 'number' ? parsed.version : 1,
      transactions: validTransactions,
      budgets: validBudgets,
      expenseCategories: expenseCategories.length ? expenseCategories : [...APP_CONFIG.defaultExpenseCategories],
      incomeCategories: incomeCategories.length ? incomeCategories : [...APP_CONFIG.defaultIncomeCategories],
      settings: {
        currency: typeof parsed.settings?.currency === 'string' && parsed.settings.currency.trim().length > 0 && parsed.settings.currency.length <= 5
          ? parsed.settings.currency : APP_CONFIG.defaultCurrency,
        numberFormat: parsed.settings?.numberFormat === 'international' || parsed.settings?.numberFormat === 'indian'
          ? parsed.settings.numberFormat : APP_CONFIG.defaultNumberFormat,
        theme: ['light', 'dark', 'system'].includes(parsed.settings?.theme)
          ? parsed.settings.theme : APP_CONFIG.defaultTheme,
        language: parsed.settings?.language === 'hi' || parsed.settings?.language === 'mr' ? parsed.settings.language : 'en',
        userName: typeof parsed.settings?.userName === 'string' ? parsed.settings.userName.slice(0, 40) : '',
        monthStartDay: Number.isInteger(parsed.settings?.monthStartDay) && parsed.settings.monthStartDay >= 1 && parsed.settings.monthStartDay <= 28 ? parsed.settings.monthStartDay : 1,
        lastBackupAt: typeof parsed.settings?.lastBackupAt === 'string' && !Number.isNaN(Date.parse(parsed.settings.lastBackupAt)) ? parsed.settings.lastBackupAt : undefined,
        showRunningBalance: parsed.settings?.showRunningBalance === true,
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
    Food: 500000,
    Transport: 200000,
    Bills: 300000,
    Shopping: 400000,
    Health: 200000,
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
      language: 'en',
      userName: '',
      monthStartDay: 1,
    },
  };
}
