/**
 * Calculations for totals, category breakdowns, savings rate
 */
import { Transaction } from '../utils/storage';
import { isDateInMonth } from './dates';

export interface CategoryBreakdown {
  category: string;
  amountPaise: number;
  percentage: number;
}

export function calculateMonthTotals(transactions: Transaction[], monthStr: string, startDay = 1) {
  const monthTx = transactions.filter((t) => isDateInMonth(t.date, monthStr, startDay));
  let totalIncomePaise = 0;
  let totalExpensePaise = 0;

  for (const t of monthTx) {
    if (t.type === 'income') {
      totalIncomePaise += t.amountPaise;
    } else {
      totalExpensePaise += t.amountPaise;
    }
  }

  const balancePaise = totalIncomePaise - totalExpensePaise;
  
  // Savings rate % = (Income - Expense) / Income * 100 (if income > 0, else 0)
  let savingsRate = 0;
  if (totalIncomePaise > 0) {
    const saved = totalIncomePaise - totalExpensePaise;
    savingsRate = Math.max(0, Math.round((saved / totalIncomePaise) * 1000) / 10);
  }

  return {
    totalIncomePaise,
    totalExpensePaise,
    balancePaise,
    savingsRate,
    transactionCount: monthTx.length,
  };
}

export function calculateCategoryBreakdown(transactions: Transaction[], monthStr: string, type: 'expense' | 'income' = 'expense', startDay = 1): CategoryBreakdown[] {
  const monthTx = transactions.filter((t) => isDateInMonth(t.date, monthStr, startDay) && t.type === type);
  const categoryMap: { [cat: string]: number } = {};
  let totalPaise = 0;

  for (const t of monthTx) {
    categoryMap[t.category] = (categoryMap[t.category] || 0) + t.amountPaise;
    totalPaise += t.amountPaise;
  }

  const list: CategoryBreakdown[] = Object.entries(categoryMap).map(([category, amountPaise]) => {
    const percentage = totalPaise > 0 ? Math.round((amountPaise / totalPaise) * 1000) / 10 : 0;
    return {
      category,
      amountPaise,
      percentage,
    };
  });

  list.sort((a, b) => b.amountPaise - a.amountPaise);
  return list;
}


export function calculateOverallTotals(transactions: Transaction[]) {
  let totalIncomePaise = 0;
  let totalExpensePaise = 0;
  for (const transaction of transactions) {
    if (transaction.type === 'income') totalIncomePaise += transaction.amountPaise;
    else totalExpensePaise += transaction.amountPaise;
  }
  return {
    totalIncomePaise,
    totalExpensePaise,
    balancePaise: totalIncomePaise - totalExpensePaise,
    transactionCount: transactions.length,
  };
}
