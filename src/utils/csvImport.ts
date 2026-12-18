/**
 * CSV import utility with validation and duplicate detection.
 */
import { Transaction } from './storage';

function parseRows(input: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let quoted = false;
  const text = input.replace(/^\uFEFF/, '');
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (char === '"') {
      if (quoted && text[i + 1] === '"') { field += '"'; i += 1; }
      else quoted = !quoted;
    } else if (char === ',' && !quoted) {
      row.push(field); field = '';
    } else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && text[i + 1] === '\n') i += 1;
      row.push(field); field = '';
      if (row.some((value) => value.trim())) rows.push(row);
      row = [];
    } else field += char;
  }
  row.push(field);
  if (row.some((value) => value.trim())) rows.push(row);
  return rows;
}

function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

function fingerprint(tx: Pick<Transaction, 'type' | 'amountPaise' | 'category' | 'date' | 'method' | 'note'>): string {
  return [tx.type, tx.amountPaise, tx.category.trim().toLowerCase(), tx.date, tx.method, tx.note.trim().toLowerCase()].join('|');
}

export function importTransactionsCsv(csv: string, existing: Transaction[]): {
  success: boolean;
  message: string;
  transactions: Transaction[];
  skipped: number;
  invalid: number;
} {
  try {
    const rows = parseRows(csv);
    if (rows.length < 2) return { success: false, message: 'CSV has no transaction rows.', transactions: [], skipped: 0, invalid: 0 };
    const headers = rows[0].map((value) => value.trim().toLowerCase().replace(/^\uFEFF/, ''));
    const column = (name: string) => headers.indexOf(name.toLowerCase());
    const typeCol = column('type');
    const amountCol = column('amount (inr)') >= 0 ? column('amount (inr)') : column('amount');
    const categoryCol = column('category');
    const dateCol = column('date');
    const methodCol = column('method');
    const noteCol = column('note');
    const idCol = column('id');
    if ([typeCol, amountCol, categoryCol, dateCol].some((index) => index < 0)) {
      return { success: false, message: 'Required columns: Type, Amount, Category and Date.', transactions: [], skipped: 0, invalid: 0 };
    }
    const known = new Set(existing.map(fingerprint));
    const ids = new Set(existing.map((tx) => tx.id));
    const imported: Transaction[] = [];
    let skipped = 0;
    let invalid = 0;
    for (const row of rows.slice(1)) {
      const value = (index: number) => index >= 0 ? (row[index] ?? '').trim() : '';
      const type = value(typeCol).toLowerCase();
      const rawAmount = value(amountCol);
      const amountText = rawAmount.replace(/,/g, '').replace(/\s/g, '').replace(/^(?:₹|Rs\.?|INR)/i, '');
      const amountValid = /^\d+(\.\d{1,2})?$/.test(amountText);
      const amount = amountValid ? Number(amountText) : Number.NaN;
      const amountPaise = amountValid ? Math.round(amount * 100) : 0;
      const category = value(categoryCol);
      const date = value(dateCol);
      const methodRaw = value(methodCol);
      const method = (['Cash', 'UPI', 'Card', 'Bank'].includes(methodRaw) ? methodRaw : 'Cash') as Transaction['method'];
      const note = value(noteCol);
      if ((type !== 'income' && type !== 'expense') || !amountValid || !Number.isFinite(amount) || amount <= 0 || !category || category.length > 60 || !validDate(date)) {
        invalid += 1; continue;
      }
      const tx = { type: type as Transaction['type'], amountPaise, category, date, method, note };
      const key = fingerprint(tx);
      if (known.has(key)) { skipped += 1; continue; }
      known.add(key);
      let id = value(idCol).replace(/^'/, '');
      if (!id || ids.has(id)) id = 'csv-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
      ids.add(id);
      imported.push({ id, ...tx });
    }
    return {
      success: true,
      message: `${imported.length} ready to import, ${skipped} duplicates skipped, ${invalid} invalid rows skipped.`,
      transactions: imported,
      skipped,
      invalid,
    };
  } catch {
    return { success: false, message: 'Could not read this CSV file.', transactions: [], skipped: 0, invalid: 0 };
  }
}
