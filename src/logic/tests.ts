/**
 * Developer test file. Do NOT run at app startup.
 * Contains verification tests against the specified December 2026 dataset.
 */
import { Transaction } from '../utils/storage';
import { calculateMonthTotals, calculateCategoryBreakdown } from './totals';
import { calculateBudgetProgress } from './budgets';

export function runFinoraTests(): { success: boolean; results: string[] } {
  const logs: string[] = [];
  let success = true;

  const testTransactions: Transaction[] = [
    { id: '1', type: 'income', amountPaise: 5000000, category: 'Salary', date: '2026-12-01', note: 'Monthly Salary', method: 'Bank' },
    { id: '2', type: 'expense', amountPaise: 120000, category: 'Food', date: '2026-12-02', note: 'Groceries', method: 'UPI' },
    { id: '3', type: 'expense', amountPaise: 290000, category: 'Food', date: '2026-12-10', note: 'Restaurant', method: 'Card' },
    { id: '4', type: 'expense', amountPaise: 80000, category: 'Transport', date: '2026-12-03', note: 'Fuel', method: 'Cash' },
    { id: '5', type: 'expense', amountPaise: 250000, category: 'Bills', date: '2026-12-05', note: 'Electricity', method: 'Bank' },
  ];

  const testBudgets = {
    Food: 500000, // 5,000
    Transport: 100000, // 1,000
    Bills: 200000, // 2,000
  };

  const monthStr = '2026-12';
  const totals = calculateMonthTotals(testTransactions, monthStr);
  const breakdown = calculateCategoryBreakdown(testTransactions, monthStr, 'expense');
  const budgetProgress = calculateBudgetProgress(testBudgets, testTransactions, monthStr);

  // Check 1: Totals
  const expectedExpense = 740000; // 7,400
  const expectedIncome = 5000000; // 50,000
  const expectedBalance = 4260000; // 42,600
  const expectedSavingsRate = 85.2;

  if (totals.totalExpensePaise === expectedExpense) {
    logs.push('✓ Total expense matches 7,400');
  } else {
    success = false;
    logs.push(`✗ Total expense mismatch: got ${totals.totalExpensePaise}, expected ${expectedExpense}`);
  }

  if (totals.totalIncomePaise === expectedIncome) {
    logs.push('✓ Total income matches 50,000');
  } else {
    success = false;
    logs.push(`✗ Total income mismatch: got ${totals.totalIncomePaise}, expected ${expectedIncome}`);
  }

  if (totals.balancePaise === expectedBalance) {
    logs.push('✓ Balance matches 42,600');
  } else {
    success = false;
    logs.push(`✗ Balance mismatch: got ${totals.balancePaise}, expected ${expectedBalance}`);
  }

  if (totals.savingsRate === expectedSavingsRate) {
    logs.push('✓ Savings rate matches 85.2%');
  } else {
    success = false;
    logs.push(`✗ Savings rate mismatch: got ${totals.savingsRate}%, expected ${expectedSavingsRate}%`);
  }

  // Check 2: Food category breakdown
  const foodBreakdown = breakdown.find((b) => b.category === 'Food');
  if (foodBreakdown && foodBreakdown.amountPaise === 410000 && foodBreakdown.percentage === 55.4) {
    logs.push('✓ Food total matches 4,100 (55.4% of expenses)');
  } else {
    success = false;
    logs.push(`✗ Food breakdown mismatch`);
  }

  // Check 3: Budget progress checks
  const foodBudget = budgetProgress.find((b) => b.category === 'Food');
  if (foodBudget && foodBudget.percentage === 82 && foodBudget.status === 'warning') {
    logs.push('✓ Food budget: 82% used, status "warning"');
  } else {
    success = false;
    logs.push(`✗ Food budget mismatch`);
  }

  const transportBudget = budgetProgress.find((b) => b.category === 'Transport');
  if (transportBudget && transportBudget.percentage === 80 && transportBudget.status === 'warning') {
    logs.push('✓ Transport budget: 80% used, status "warning"');
  } else {
    success = false;
    logs.push(`✗ Transport budget mismatch`);
  }

  const billsBudget = budgetProgress.find((b) => b.category === 'Bills');
  if (billsBudget && billsBudget.percentage === 125 && billsBudget.status === 'exceeded' && billsBudget.overPaise === 50000) {
    logs.push('✓ Bills budget: 125% used, status "exceeded", over by 500');
  } else {
    success = false;
    logs.push(`✗ Bills budget mismatch`);
  }

  return { success, results: logs };
}
