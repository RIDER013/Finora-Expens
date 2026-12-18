/**
 * CSV export utility for transactions
 */
import { Transaction } from './storage';
import { isDateInMonth } from '../logic/dates';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

function csvField(value: string | number): string {
  let text = String(value);
  if (/^[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export async function exportTransactionsCsv(transactions: Transaction[], monthStr?: string, rangeStart?: string, rangeEnd?: string, monthStartDay = 1): Promise<{ success: boolean; message: string }> {
  try {
    const list = rangeStart && rangeEnd
      ? transactions.filter((t) => t.date >= rangeStart && t.date <= rangeEnd)
      : monthStr ? transactions.filter((t) => isDateInMonth(t.date, monthStr, monthStartDay)) : transactions;

    const rows = [
      ['ID', 'Type', 'Amount (INR)', 'Category', 'Date', 'Method', 'Note'].map(csvField).join(','),
    ];
    for (const t of list) {
      const amt = (t.amountPaise / 100).toFixed(2);
      rows.push([
        csvField(t.id),
        csvField(t.type),
        csvField(amt),
        csvField(t.category),
        csvField(t.date),
        csvField(t.method),
        csvField(t.note || ''),
      ].join(','));
    }
    const csv = '\uFEFF' + rows.join('\n') + '\n';
    const periodSuffix = rangeStart && rangeEnd ? `${rangeStart}_to_${rangeEnd}` : monthStr || 'all';
    const fileName = `R_Tracking_Your_Money_Transactions_${periodSuffix}.csv`;

    if (Capacitor.isNativePlatform()) {
      const savedFile = await Filesystem.writeFile({
        path: fileName,
        data: csv,
        directory: Directory.Cache,
      });
      await Share.share({
        title: 'R Tracking Your Money Transactions CSV',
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
