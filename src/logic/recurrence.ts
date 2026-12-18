import { Transaction } from '../utils/storage';

/**
 * Builds all due recurring occurrences that are not already present.
 * The source transactions are never mutated.
 */
export function generateRecurringTransactions(transactions: Transaction[], today: string): Transaction[] {
  const existingIds = new Set(transactions.map((transaction) => transaction.id));
  const generated: Transaction[] = [];
  const formatDate = (date: Date) => date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');

  for (const source of transactions) {
    const rule = source.recurrenceRule ?? (source.repeatMonthly ? { frequency: 'monthly' as const } : undefined);
    if (!rule || source.recurrenceSourceId) continue;
    const [year, month, day] = source.date.split('-').map(Number);
    let cursor = new Date(year, month - 1, day);
    let guard = 0;
    while (guard < 6000) {
      guard += 1;
      let next: Date;
      if (rule.frequency === 'daily' || rule.frequency === 'custom') {
        next = new Date(cursor);
        next.setDate(next.getDate() + (rule.frequency === 'custom' ? (rule.intervalDays || 1) : 1));
      } else if (rule.frequency === 'weekly' || rule.frequency === 'biweekly') {
        next = new Date(cursor);
        next.setDate(next.getDate() + (rule.frequency === 'weekly' ? 7 : 14));
      } else {
        const monthsToAdd = rule.frequency === 'bimonthly' ? 2 : 1;
        const targetMonth = new Date(cursor.getFullYear(), cursor.getMonth() + monthsToAdd, 1);
        const lastDay = new Date(targetMonth.getFullYear(), targetMonth.getMonth() + 1, 0).getDate();
        next = new Date(targetMonth.getFullYear(), targetMonth.getMonth(), Math.min(day, lastDay));
      }
      cursor = next;
      const occurrenceDate = formatDate(next);
      if (occurrenceDate > today) break;
      if (source.recurrenceEndDate && occurrenceDate > source.recurrenceEndDate) break;
      if (source.skippedRecurrenceDates?.includes(occurrenceDate)) continue;
      const isLegacyMonthly = source.repeatMonthly && !source.recurrenceRule;
      const id = isLegacyMonthly ? source.id + '-monthly-' + occurrenceDate : source.id + '-recurring-' + occurrenceDate;
      if (!existingIds.has(id)) {
        generated.push({
          ...source,
          id,
          date: occurrenceDate,
          repeatMonthly: false,
          recurrenceRule: undefined,
          recurrenceSourceId: source.id,
          recurrenceEndDate: undefined,
          skippedRecurrenceDates: undefined,
        });
        existingIds.add(id);
      }
    }
  }
  return generated;
}
