/**
 * CSV export utility for transactions
 */
import { Transaction } from './storage';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

export async function exportTransactionsCsv(transactions: Transaction[], monthStr?: string): Promise<{ success: boolean; message: string }> {
  try {
    const list = monthStr ? transactions.filter((t) => t.date.startsWith(monthStr)) : transactions;
    
    let csv = 'ID,Type,Amount (INR),Category,Date,Method,Note\n';
    for (const t of list) {
      const amt = (t.amountPaise / 100).toFixed(2);
      const safeNote = `"${(t.note || '').replace(/"/g, '""')}"`;
      csv += `${t.id},${t.type},${amt},${t.category},${t.date},${t.method},${safeNote}\n`;
    }

    const fileName = `Finora_Transactions_${monthStr || 'all'}.csv`;

    if (Capacitor.isNativePlatform()) {
      const savedFile = await Filesystem.writeFile({
        path: fileName,
        data: csv,
        directory: Directory.Cache,
      });
      await Share.share({
        title: 'Finora Transactions CSV',
        url: savedFile.uri,
        dialogTitle: 'Share CSV Export',
      });
      return { success: true, message: 'CSV shared successfully' };
    } else {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      return { success: true, message: 'CSV downloaded successfully' };
    }
  } catch (err: any) {
    console.error('CSV export error:', err);
    return { success: false, message: err?.message || 'Failed to export CSV' };
  }
}
