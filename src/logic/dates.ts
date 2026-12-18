/**
 * Date utility functions. Dates are plain "YYYY-MM-DD" strings.
 * Never use new Date("YYYY-MM-DD") to avoid timezone shift.
 */

export function getTodayString(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getCurrentMonthString(startDay = 1): string {
  const d = new Date();
  if (d.getDate() < Math.max(1, Math.min(28, startDay))) d.setMonth(d.getMonth() - 1);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function parseDateString(dateStr: string): { year: number; month: number; day: number } {
  const parts = dateStr.split('-');
  return {
    year: parseInt(parts[0] || '2026', 10),
    month: parseInt(parts[1] || '1', 10),
    day: parseInt(parts[2] || '1', 10),
  };
}

export function parseMonthString(monthStr: string): { year: number; month: number } {
  const parts = monthStr.split('-');
  return {
    year: parseInt(parts[0] || '2026', 10),
    month: parseInt(parts[1] || '1', 10),
  };
}

export function formatMonthName(monthStr: string, language: 'en' | 'hi' | 'mr' = 'en'): string {
  const { year, month } = parseMonthString(monthStr);
  const date = new Date(year, month - 1, 1);
  const locale = language === 'hi' ? 'hi-IN' : language === 'mr' ? 'mr-IN' : 'en-US';
  return date.toLocaleDateString(locale, { month: 'long', year: 'numeric', numberingSystem: 'latn' });
}

export function getPreviousMonth(monthStr: string): string {
  const { year, month } = parseMonthString(monthStr);
  let newYear = year;
  let newMonth = month - 1;
  if (newMonth < 1) {
    newMonth = 12;
    newYear -= 1;
  }
  return `${newYear}-${String(newMonth).padStart(2, '0')}`;
}

export function getNextMonth(monthStr: string): string {
  const { year, month } = parseMonthString(monthStr);
  let newYear = year;
  let newMonth = month + 1;
  if (newMonth > 12) {
    newMonth = 1;
    newYear += 1;
  }
  return `${newYear}-${String(newMonth).padStart(2, '0')}`;
}

export function isDateInMonth(dateStr: string, monthStr: string, startDay = 1): boolean {
  const { year, month, day } = parseDateString(dateStr);
  let effectiveYear = year;
  let effectiveMonth = month;
  if (day < Math.max(1, Math.min(28, startDay))) {
    effectiveMonth -= 1;
    if (effectiveMonth < 1) { effectiveMonth = 12; effectiveYear -= 1; }
  }
  return `${effectiveYear}-${String(effectiveMonth).padStart(2, '0')}` === monthStr;
}

export function getPastMonths(count: number, currentMonthStr: string): string[] {
  const months: string[] = [];
  let curr = currentMonthStr;
  for (let i = 0; i < count; i++) {
    months.unshift(curr);
    curr = getPreviousMonth(curr);
  }
  return months;
}
