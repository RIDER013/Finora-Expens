/**
 * Backup and Restore utilities for app data
 */
import { AppData, loadAppData, saveAppData, validateTransaction } from './storage';
import { APP_CONFIG } from '../config';
import { getTodayString } from '../logic/dates';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

export async function exportBackupJson(): Promise<{ success: boolean; message: string }> {
  try {
    const data = loadAppData();
    const jsonStr = JSON.stringify(data, null, 2);
    const fileName = `MoneyTracker_Backup_${getTodayString()}.json`;

    if (Capacitor.isNativePlatform()) {
      const savedFile = await Filesystem.writeFile({
        path: fileName,
        data: jsonStr,
        directory: Directory.Cache,
      });
      await Share.share({
        title: 'R Tracking Your Money Backup JSON',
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
    let parsed: any;
    try {
      parsed = JSON.parse(jsonString);
    } catch {
      return { success: false, message: 'Invalid backup file' };
    }

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { success: false, message: 'Invalid JSON format' };
    }
    if (!Array.isArray(parsed.transactions) || parsed.transactions.length > 100000 || !parsed.budgets || typeof parsed.budgets !== 'object' || Array.isArray(parsed.budgets)) {
      return { success: false, message: 'Invalid backup structure (missing transactions or budgets)' };
    }

    const validatedTransactions = parsed.transactions.map(validateTransaction);
    const uniqueIds = new Set<string>();
    const transactions = validatedTransactions.filter((item: unknown): item is NonNullable<typeof item> => {
      if (!item || typeof item !== 'object' || !('id' in item) || typeof (item as any).id !== 'string' || uniqueIds.has((item as any).id)) return false;
      uniqueIds.add((item as any).id);
      return true;
    }) as any[];
    const skipped = parsed.transactions.length - transactions.length;

    const budgets = Object.fromEntries(
      Object.entries(parsed.budgets).filter(([key, value]) => typeof key === 'string' && key.trim().length > 0 && key.length <= 60 && typeof value === 'number' && Number.isSafeInteger(value) && value >= 0)
    ) as { [category: string]: number };
    const expenseCategories = (Array.isArray(parsed.expenseCategories) && parsed.expenseCategories.length > 0
      ? Array.from(new Set(parsed.expenseCategories.filter((item: unknown) => typeof item === 'string' && item.trim().length > 0 && item.length <= 60).map((item: string) => item.trim())))
      : [...APP_CONFIG.defaultExpenseCategories]) as string[];
    const incomeCategories = (Array.isArray(parsed.incomeCategories) && parsed.incomeCategories.length > 0
      ? Array.from(new Set(parsed.incomeCategories.filter((item: unknown) => typeof item === 'string' && item.trim().length > 0 && item.length <= 60).map((item: string) => item.trim())))
      : [...APP_CONFIG.defaultIncomeCategories]) as string[];

    const restoredData: AppData = {
      version: typeof parsed.version === 'number' ? parsed.version : 1,
      transactions,
      budgets,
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

    if (typeof parsed.settings !== 'object' || parsed.settings === null || Array.isArray(parsed.settings)) {
      return { success: false, message: 'Backup settings are missing or invalid.' };
    }

    const saved = saveAppData(restoredData);
    if (!saved) return { success: false, message: 'Failed to write restored data to storage' };

    return {
      success: true,
      message: `Data restored successfully: ${transactions.length} imported, ${skipped} skipped.`,
      data: restoredData,
    };
  } catch (err: any) {
    console.error('Restore error:', err);
    return { success: false, message: err?.message || 'Failed to restore backup' };
  }
}
