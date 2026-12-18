/**
 * Developer test file. Do NOT run at app startup.
 * Contains verification tests against the specified December 2026 dataset.
 */
import { Transaction, validateTransaction } from '../utils/storage';
import { importTransactionsCsv } from '../utils/csvImport';
import { generateRecurringTransactions } from './recurrence';
import { calculateMonthTotals, calculateCategoryBreakdown } from './totals';
import { calculateBudgetProgress } from './budgets';
import { answerMoneyQuestion } from './assistant';

export function runFinoraTests(): { success: boolean; results: string[] } {
  const logs: string[] = [];
  let success = true;
  const check = (name: string, condition: boolean, detail = '') => {
    if (condition) logs.push('✓ ' + name);
    else { success = false; logs.push('✗ ' + name + (detail ? ': ' + detail : '')); }
  };

  const testTransactions: Transaction[] = [
    { id: '1', type: 'income', amountPaise: 5000000, category: 'Salary', date: '2026-12-01', note: 'Monthly Salary', method: 'Bank' },
    { id: '2', type: 'expense', amountPaise: 120000, category: 'Food', date: '2026-12-02', note: 'Groceries', method: 'UPI' },
    { id: '3', type: 'expense', amountPaise: 290000, category: 'Food', date: '2026-12-10', note: 'Restaurant', method: 'Card' },
    { id: '4', type: 'expense', amountPaise: 80000, category: 'Transport', date: '2026-12-09', note: 'Fuel', method: 'Cash' },
    { id: '5', type: 'expense', amountPaise: 250000, category: 'Bills', date: '2026-12-05', note: 'Electricity', method: 'Bank' },
    { id: '6', type: 'income', amountPaise: 1500000, category: 'Salary', date: '2026-11-12', note: 'Previous salary', method: 'Bank' },
    { id: '7', type: 'expense', amountPaise: 45000, category: 'Food', date: '2026-11-18', note: 'Lunch', method: 'UPI' },
  ];
  const testBudgets = { Food: 500000, Transport: 100000, Bills: 200000 };
  const monthStr = '2026-12';
  const totals = calculateMonthTotals(testTransactions, monthStr);
  const breakdown = calculateCategoryBreakdown(testTransactions, monthStr, 'expense');
  const budgetProgress = calculateBudgetProgress(testBudgets, testTransactions, monthStr);

  check('Total expense matches 7,400', totals.totalExpensePaise === 740000, String(totals.totalExpensePaise));
  check('Total income matches 50,000', totals.totalIncomePaise === 5000000, String(totals.totalIncomePaise));
  check('Balance matches 42,600', totals.balancePaise === 4260000, String(totals.balancePaise));
  check('Savings rate matches 85.2%', totals.savingsRate === 85.2, String(totals.savingsRate));
  const foodBreakdown = breakdown.find((b) => b.category === 'Food');
  check('Food total matches 4,100 (55.4% of expenses)', !!foodBreakdown && foodBreakdown.amountPaise === 410000 && foodBreakdown.percentage === 55.4);
  const foodBudget = budgetProgress.find((b) => b.category === 'Food');
  check('Food budget: 82% used, warning', !!foodBudget && foodBudget.percentage === 82 && foodBudget.status === 'warning');
  const transportBudget = budgetProgress.find((b) => b.category === 'Transport');
  check('Transport budget: 80% used, warning', !!transportBudget && transportBudget.percentage === 80 && transportBudget.status === 'warning');
  const billsBudget = budgetProgress.find((b) => b.category === 'Bills');
  check('Bills budget: 125% used, exceeded by 500', !!billsBudget && billsBudget.percentage === 125 && billsBudget.status === 'exceeded' && billsBudget.overPaise === 50000);

  const now = new Date(2026, 11, 10, 12, 0, 0);
  const categories = ['Food', 'Transport', 'Bills'];
  const ask = (question: string, language: 'en' | 'hi' = 'en') =>
    answerMoneyQuestion(question, testTransactions, testBudgets, categories, '₹', language, null, now).answer;
  check('Assistant: today expenses', ask('How much did I spend today?').includes('₹2,900'));
  check('Assistant: yesterday expenses', ask('How much did I spend yesterday?').includes('₹800'));
  check('Assistant: last month expenses', ask('How much did I spend last month?').includes('last month'));
  check('Assistant: Hindi today expenses', ask('आज कितना खर्च हुआ', 'hi').includes('₹2,900'));
  check('Assistant: Hindi last month income', ask('पिछले महीने की आय कितनी थी?', 'hi').includes('₹15,000'));
  check('Assistant: category-specific spending', ask('How much did I spend on food this month?').includes('₹4,100'));
  check('Assistant: add action uses unsupported-action response', ask('add expense 500 food').includes('only answer questions'));

  const recurringSource: Transaction = {
    id: 'recurring-test', type: 'expense', amountPaise: 1999, category: 'Food',
    date: '2026-12-01', note: 'Recurring', method: 'Cash',
    recurrenceRule: { frequency: 'daily' }, recurrenceEndDate: '2026-12-05',
    skippedRecurrenceDates: ['2026-12-03'],
  };
  const validatedRecurring = validateTransaction(recurringSource);
  check('Recurrence end date and skipped dates survive validation',
    !!validatedRecurring && validatedRecurring.recurrenceEndDate === '2026-12-05' &&
    validatedRecurring.skippedRecurrenceDates?.[0] === '2026-12-03');
  const skippedGenerated = generateRecurringTransactions([recurringSource], '2026-12-05');
  check('Skipped recurrence date is not generated',
    !skippedGenerated.some((transaction) => transaction.date === '2026-12-03'));

  const amountCsv = [
    'Type,Amount,Category,Date,Method,Note',
    'expense,19.99,Food,2026-12-01,Cash,A',
    'expense,1.15,Food,2026-12-02,Cash,B',
    'expense,8.2,Food,2026-12-03,Cash,C',
    'expense,1.1,Food,2026-12-04,Cash,D',
    'expense,"1,200.50",Food,2026-12-05,Cash,E',
  ].join('\\n');
  const amountImport = importTransactionsCsv(amountCsv, []);
  check('CSV decimal and thousands-formatted amounts import',
    amountImport.transactions.length === 5 &&
    amountImport.transactions.map((transaction) => transaction.amountPaise).join(',') === '1999,115,820,110,120050');

  const dailyStart = new Date(2026, 11, 18);
  dailyStart.setDate(dailyStart.getDate() - 1500);
  const dailyStartText = dailyStart.getFullYear() + '-' + String(dailyStart.getMonth() + 1).padStart(2, '0') + '-' + String(dailyStart.getDate()).padStart(2, '0');
  const longDailySource: Transaction = {
    id: 'daily-1500', type: 'expense', amountPaise: 100, category: 'Food',
    date: dailyStartText, note: 'Long daily series', method: 'Cash',
    recurrenceRule: { frequency: 'daily' },
  };
  const longDailyGenerated = generateRecurringTransactions([longDailySource], '2026-12-18');
  check('Daily recurrence started 1500 days ago reaches today',
    longDailyGenerated.some((transaction) => transaction.date === '2026-12-18'));

  return { success, results: logs };
}
