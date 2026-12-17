/**
 * Backup and Restore utilities for app data
 */
import { AppData, loadAppData, saveAppData } from './storage';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

export async function exportBackupJson(): Promise<{ success: boolean; message: string }> {
  try {
    const data = loadAppData();
    const jsonStr = JSON.stringify(data, null, 2);
    const fileName = `Finora_Backup_${new Date().toISOString().split('T')[0]}.json`;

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
    if (!Array.isArray(parsed.transactions) || !parsed.budgets || typeof parsed.budgets !== 'object') {
      return { success: false, message: 'Invalid backup structure (missing transactions or budgets)' };
    }

    const restoredData: AppData = {
      version: parsed.version || 1,
      transactions: parsed.transactions,
      budgets: parsed.budgets,
      expenseCategories: Array.isArray(parsed.expenseCategories) ? parsed.expenseCategories : [],
      incomeCategories: Array.isArray(parsed.incomeCategories) ? parsed.incomeCategories : [],
      settings: {
        currency: parsed.settings?.currency || '₹',
        numberFormat: parsed.settings?.numberFormat || 'indian',
        theme: parsed.settings?.theme || 'system',
      },
    };

    const saved = saveAppData(restoredData);
    if (!saved) {
      return { success: false, message: 'Failed to write restored data to storage' };
    }

    return { success: true, message: 'Data restored successfully', data: restoredData };
  } catch (err: any) {
    console.error('Restore error:', err);
    return { success: false, message: err?.message || 'Failed to parse JSON backup file' };
  }
}
