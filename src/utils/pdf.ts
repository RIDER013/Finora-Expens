/**
 * PDF Export utility using jsPDF with native Capacitor Share or Web download
 */
import { Transaction } from './storage';
import { calculateMonthTotals, calculateCategoryBreakdown } from '../logic/totals';
import { formatMonthName, isDateInMonth } from '../logic/dates';
import { formatCurrency } from '../logic/money';
import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

function pdfText(value: string): string {
  return value.replace(/[^\u0000-\u00FF]/g, '?');
}

function pdfCurrency(value: string): string {
  return value === '₹' || /[^\x00-\x7F]/.test(value) ? 'Rs. ' : value;
}

export async function exportMonthPdf(transactions: Transaction[], monthStr: string, currency = '₹', rangeStart?: string, rangeEnd?: string, monthStartDay = 1): Promise<{ success: boolean; message: string }> {
  try {
    // Lazy load jspdf
    const jspdfModule = await import('jspdf');
    const jsPDF = jspdfModule.default || jspdfModule.jsPDF;

    const doc = new jsPDF();
    const safeCurrency = pdfCurrency(currency);
    const monthTx = transactions
      .filter((t) => rangeStart && rangeEnd
        ? t.date >= rangeStart && t.date <= rangeEnd
        : isDateInMonth(t.date, monthStr, monthStartDay))
      .sort((a, b) => a.date.localeCompare(b.date));
    const totalIncomePaise = monthTx.filter((t) => t.type === 'income').reduce((sum, t) => sum + t.amountPaise, 0);
    const totalExpensePaise = monthTx.filter((t) => t.type === 'expense').reduce((sum, t) => sum + t.amountPaise, 0);
    const totals = { totalIncomePaise, totalExpensePaise, balancePaise: totalIncomePaise - totalExpensePaise };
    const categoryTotals = new Map<string, number>();
    for (const tx of monthTx) if (tx.type === 'expense') categoryTotals.set(tx.category, (categoryTotals.get(tx.category) || 0) + tx.amountPaise);
    const categoryTotal = [...categoryTotals.values()].reduce((sum, amount) => sum + amount, 0);
    const expenseBreakdown = [...categoryTotals.entries()]
      .map(([category, amountPaise]) => ({ category, amountPaise, percentage: categoryTotal ? Math.round(amountPaise / categoryTotal * 1000) / 10 : 0 }))
      .sort((a, b) => b.amountPaise - a.amountPaise);

    let y = 20;

    doc.setFontSize(22);
    doc.setTextColor(15, 118, 110);
    doc.text('R Tracking Your Money Report', 14, y);

    y += 10;
    doc.setFontSize(14);
    doc.setTextColor(100, 116, 139);
    doc.text(rangeStart && rangeEnd ? `Period: ${rangeStart} to ${rangeEnd}` : `Month: ${formatMonthName(monthStr)}`, 14, y);

    y += 12;
    doc.setDrawColor(226, 232, 240);
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(14, y, 182, 24, 3, 3, 'FD');

    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text('Income', 20, y + 8);
    doc.text('Expense', 85, y + 8);
    doc.text('Balance', 150, y + 8);

    doc.setFontSize(12);
    doc.setTextColor(16, 185, 129);
    doc.text(formatCurrency(totals.totalIncomePaise, safeCurrency), 20, y + 17);

    doc.setTextColor(239, 68, 68);
    doc.text(formatCurrency(totals.totalExpensePaise, safeCurrency), 85, y + 17);

    doc.setTextColor(15, 23, 42);
    doc.text(formatCurrency(totals.balancePaise, safeCurrency), 150, y + 17);

    y += 34;
    doc.setFontSize(14);
    doc.setTextColor(15, 23, 42);
    doc.text('Expense Breakdown by Category', 14, y);
    y += 8;

    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text('Category', 14, y);
    doc.text('Amount', 100, y);
    doc.text('Share', 160, y);
    y += 4;
    doc.setDrawColor(203, 213, 225);
    doc.line(14, y, 196, y);
    y += 6;

    for (const item of expenseBreakdown) {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.text(pdfText(item.category), 14, y);
      doc.text(formatCurrency(item.amountPaise, safeCurrency), 100, y);
      doc.text(`${item.percentage}%`, 160, y);
      y += 8;
    }

    y += 10;
    if (y > 250) {
      doc.addPage();
      y = 20;
    }

    doc.setFontSize(14);
    doc.setTextColor(15, 23, 42);
    doc.text('Transactions', 14, y);
    y += 8;

    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text('Date', 14, y);
    doc.text('Category / Note', 50, y);
    doc.text('Method', 130, y);
    doc.text('Amount', 165, y);
    y += 4;
    doc.line(14, y, 196, y);
    y += 6;

    for (const t of monthTx) {
      if (y > 275) {
        doc.addPage();
        y = 20;
      }
      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42);
      doc.text(t.date, 14, y);
      const noteText = t.note ? `${t.category} - ${t.note}` : t.category;
      doc.text(pdfText(noteText.substring(0, 35)), 50, y);
      doc.text(pdfText(t.method), 130, y);

      const amtStr = `${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amountPaise, safeCurrency)}`;
      doc.setTextColor(t.type === 'income' ? 16 : 239, t.type === 'income' ? 185 : 68, t.type === 'income' ? 129 : 68);
      doc.text(amtStr, 165, y);
      y += 8;
    }

    const pdfOutput = doc.output('datauristring');
    const periodSuffix = rangeStart && rangeEnd ? `${rangeStart}_to_${rangeEnd}` : monthStr;
    const fileName = `R_Tracking_Your_Money_${periodSuffix}.pdf`;

    if (Capacitor.isNativePlatform()) {
      const base64Data = pdfOutput.split(',')[1];
      const savedFile = await Filesystem.writeFile({
        path: fileName,
        data: base64Data,
        directory: Directory.Cache,
      });
      await Share.share({
        title: 'R Tracking Your Money Report',
        url: savedFile.uri,
        dialogTitle: 'Share PDF Report',
      });
      return { success: true, message: 'PDF shared successfully' };
    } else {
      const link = document.createElement('a');
      link.href = pdfOutput;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return { success: true, message: 'PDF downloaded successfully' };
    }
  } catch (err: any) {
    console.error('PDF export error:', err);
    return { success: false, message: err?.message || 'Failed to export PDF' };
  }
}
