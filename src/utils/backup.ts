/**
 * Backup and Restore utilities for app data
 */
import { AppData, loadAppData, saveAppData, validateTransaction, getDefaultBudgets } from './storage';
import { APP_CONFIG } from '../config';
import { getTodayString } from '../logic/dates';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

export async function exportBackupJson(): Promise<{ success: boolean; message: string }> {
  try {
    const data = loadAppData();
    const jsonStr = JSON.stringify(data, null, 2);
    const fileName = `Finora_Backup_${getTodayString()}.json`;

    if (Capacitor.isNativePlatform()) {
      const savedFile = await Filesystem.writeFile({
        path: fileName,
        data: jsonStr,
        directory: Directory.Cache,
      });
      await Share.share({
        title: 'Finora Backup JSON',
        url: savedFile.uri,
        dialogTitle: 'Share JSON Backup',
      });
      return { success: true, message: 'Backup shared successfully' };
    } else {
      const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      return { success: true, message: 'Backup downloaded successfully' };
    }
  } catch (err: any) {
    console.error('Backup export error:', err);
    return { success: false, message: err?.message || 'Failed to export backup' };
  }
}

export function validateAndRestoreJson(jsonString: string): { success: boolean; message: string; data?: AppData } {
  try {
    const parsed = JSON.parse(jsonString);
    if (!parsed || typeof parsed !== 'object') {
      return { success: false, message: 'Invalid JSON format' };
    }
    if (!Array.isArray(parsed.transactions) || !parsed.budgets || typeof parsed.budgets !== 'object' || Array.isArray(parsed.budgets)) {
      return { success: false, message: 'Invalid backup structure (missing transactions or budgets)' };
    }

    const validatedTransactions = parsed.transactions.map(validateTransaction);
    const transactions = validatedTransactions.filter((item): item is NonNullable<typeof item> => item !== null);
    const skipped = parsed.transactions.length - transactions.length;

    const budgets = Object.fromEntries(
      Object.entries(parsed.budgets).filter(([, value]) => typeof value === 'number' && Number.isFinite(value) && value >= 0)
    );
    const expenseCategories = Array.isArray(parsed.expenseCategories) && parsed.expenseCategories.length > 0
      ? parsed.expenseCategories.filter((item: unknown) => typeof item === 'string' && item.trim().length > 0)
      : [...APP_CONFIG.defaultExpenseCategories];
    const incomeCategories = Array.isArray(parsed.incomeCategories) && parsed.incomeCategories.length > 0
      ? parsed.incomeCategories.filter((item: unknown) => typeof item === 'string' && item.trim().length > 0)
      : [...APP_CONFIG.defaultIncomeCategories];

    const restoredData: AppData = {
      version: typeof parsed.version === 'number' ? parsed.version : 1,
      transactions,
      budgets: Object.keys(budgets).length || Object.keys(parsed.budgets).length === 0 ? budgets : getDefaultBudgets(),
      expenseCategories: expenseCategories.length ? expenseCategories : [...APP_CONFIG.defaultExpenseCategories],
      incomeCategories: incomeCategories.length ? incomeCategories : [...APP_CONFIG.defaultIncomeCategories],
      settings: {
        currency: typeof parsed.settings?.currency === 'string' && parsed.settings.currency.trim().length > 0 && parsed.settings.currency.length <= 5
          ? parsed.settings.currency : APP_CONFIG.defaultCurrency,
        numberFormat: parsed.settings?.numberFormat === 'international' || parsed.settings?.numberFormat === 'indian'
          ? parsed.settings.numberFormat : APP_CONFIG.defaultNumberFormat,
        theme: ['light', 'dark', 'system'].includes(parsed.settings?.theme)
          ? parsed.settings.theme : APP_CONFIG.defaultTheme,
      },
    };

    const saved = saveAppData(restoredData);
    if (!saved) return { success: false, message: 'Failed to write restored data to storage' };

    return {
      success: true,
      message: `Data restored successfully: ${transactions.length} imported, ${skipped} skipped.`,
      data: restoredData,
    };
  } catch (err: any) {
    console.error('Restore error:', err);
    return { success: false, message: err?.message || 'Failed to parse JSON backup file' };
  }
}
