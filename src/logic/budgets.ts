/**
 * Budget progress calculations & statuses
 */
import { Transaction } from '../utils/storage';
import { isDateInMonth } from './dates';

export type BudgetStatus = 'normal' | 'warning' | 'exceeded';

export interface BudgetProgressItem {
  category: string;
  budgetPaise: number;
  spentPaise: number;
  percentage: number;
  status: BudgetStatus;
  overPaise: number;
}

export function calculateBudgetProgress(
  budgets: { [category: string]: number },
  transactions: Transaction[],
  monthStr: string,
  startDay = 1
): BudgetProgressItem[] {
  const monthTx = transactions.filter((t) => isDateInMonth(t.date, monthStr, startDay) && t.type === 'expense');
  const spentMap: { [cat: string]: number } = {};
  for (const t of monthTx) {
    spentMap[t.category] = (spentMap[t.category] || 0) + t.amountPaise;
  }

  const results: BudgetProgressItem[] = [];

  for (const [category, budgetPaise] of Object.entries(budgets)) {
    if (budgetPaise <= 0) continue;
    const spentPaise = spentMap[category] || 0;
    const percentage = Math.round((spentPaise / budgetPaise) * 1000) / 10;
    
    let status: BudgetStatus = 'normal';
    if (percentage >= 100) {
      status = 'exceeded';
    } else if (percentage >= 80) {
      status = 'warning';
    }

    const overPaise = spentPaise > budgetPaise ? spentPaise - budgetPaise : 0;

    results.push({
      category,
      budgetPaise,
      spentPaise,
      percentage,
      status,
      overPaise,
    });
  }

  results.sort((a, b) => b.percentage - a.percentage);
  return results;
}
