import React from 'react';
import { Transaction } from '../utils/storage';
import { calculateMonthTotals, calculateCategoryBreakdown } from '../logic/totals';
import { formatMonthName, getPreviousMonth, getNextMonth } from '../logic/dates';
import { formatCurrency } from '../logic/money';
import { CategoryIcon } from '../components/CategoryIcon';
import { ChevronLeft, ChevronRight, TrendingUp, TrendingDown, Wallet, ArrowUpRight, ArrowDownRight, Plus, PieChart, Eye, Settings } from 'lucide-react';

interface HomeProps {
  transactions: Transaction[];
  currentMonth: string;
  onMonthChange: (month: string) => void;
  onNavigate: (screen: 'transactions' | 'add' | 'reports' | 'budgets' | 'settings', editId?: string) => void;
  currency: string;
  numberFormat: 'indian' | 'international';
}

export const Home: React.FC<HomeProps> = ({ transactions, currentMonth, onMonthChange, onNavigate, currency, numberFormat }) => {
  const totals = calculateMonthTotals(transactions, currentMonth);
  const breakdown = calculateCategoryBreakdown(transactions, currentMonth, 'expense');
  const recent = transactions.filter((t) => t.date.startsWith(currentMonth)).sort((a,b) => b.date.localeCompare(a.date)).slice(0,4);
  const chartColors = ['#10b981','#13b9ff','#f43f75','#f6bd45','#a78bfa','#fb923c'];
  const circumference = 2 * Math.PI * 43;
  let offset = 0;

  return (
    <div className="rider-screen rider-home space-y-4 pb-24">
      <header className="rider-home-header rounded-2xl px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-3xl font-black italic tracking-tight text-[#16c8ff]">RIDER</p>
            <p className="-mt-1 text-[11px] font-semibold italic tracking-wide text-white/80">Track your Mony</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => onNavigate('settings')} aria-label="Settings" className="rounded-full border border-sky-300/25 bg-slate-900/70 p-3 text-sky-200"><Settings className="h-5 w-5"/></button>
            <div aria-label="Profile" className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-cyan-300/70 bg-gradient-to-br from-violet-600/40 to-sky-500/30 text-cyan-100 shadow-[0_0_18px_rgba(34,211,238,.22)]"><Wallet className="h-6 w-6"/></div>
          </div>
        </div>
        <p className="mt-3 text-xl font-semibold tracking-tight text-white">Hello, <span className="text-cyan-300">Rider!</span> <span aria-hidden="true">👋</span></p>
      </header>
      <div className="flex items-center justify-between rounded-xl border border-sky-400/20 bg-[#0b1830] px-3 py-2">
        <button onClick={() => onMonthChange(getPreviousMonth(currentMonth))} aria-label="Previous month" className="rounded-lg p-2 text-sky-300"><ChevronLeft/></button>
        <div className="text-center"><p className="text-[10px] uppercase tracking-widest text-slate-400">Monthly overview</p><h2 className="text-sm font-bold text-white">{formatMonthName(currentMonth)}</h2></div>
        <button onClick={() => onMonthChange(getNextMonth(currentMonth))} aria-label="Next month" className="rounded-lg p-2 text-sky-300"><ChevronRight/></button>
      </div>
      <section className="rider-balance-card relative overflow-hidden rounded-2xl border border-cyan-400/60 bg-gradient-to-br from-[#063b65] via-[#102c57] to-[#101c43] p-5 shadow-[0_0_25px_rgba(0,184,255,.17)]">
        <div className="absolute -right-5 -top-7 h-32 w-32 rounded-full bg-cyan-300/10 blur-2xl"/>
        <div className="relative flex items-center justify-between"><p className="text-xs font-semibold text-cyan-100">Total Balance</p><Eye className="h-4 w-4 text-cyan-200"/></div>
        <p className="relative mt-2 text-3xl font-black tracking-tight text-white">{formatCurrency(totals.balancePaise,currency,numberFormat)}</p>
        <div className="absolute bottom-3 right-4 rotate-[-12deg] text-cyan-300/50"><Wallet className="h-14 w-14"/></div>
        <p className="relative mt-2 text-[10px] text-cyan-100/70">Your monthly financial snapshot</p>
      </section>
      <div className="rider-income-expense-grid grid grid-cols-2 gap-3">
        <section className="rider-income-card flex min-h-[142px] flex-col justify-between rounded-2xl border p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold tracking-wide text-emerald-100">TOTAL INCOME</span>
            <span className="rounded-xl bg-emerald-300/15 p-2 text-emerald-200"><Wallet className="h-5 w-5"/></span>
          </div>
          <div>
            <p className="break-words text-xl font-black tracking-tight text-white">{formatCurrency(totals.totalIncomePaise,currency,numberFormat)}</p>
            <p className="mt-1 text-[10px] font-medium text-emerald-100/75">Money received</p>
          </div>
        </section>
        <section className="rider-expense-card flex min-h-[142px] flex-col justify-between rounded-2xl border p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold tracking-wide text-orange-100">TOTAL EXPENSES</span>
            <span className="rounded-xl bg-orange-300/15 p-2 text-orange-200"><TrendingDown className="h-5 w-5"/></span>
          </div>
          <div>
            <p className="break-words text-xl font-black tracking-tight text-white">{formatCurrency(totals.totalExpensePaise,currency,numberFormat)}</p>
            <p className="mt-1 text-[10px] font-medium text-orange-100/75">Money spent</p>
          </div>
        </section>
      </div>
      <section className="rounded-2xl border border-sky-400/25 bg-[#0b1830] p-4">
        <div className="mb-3 flex items-center justify-between"><div className="flex items-center gap-2"><PieChart className="h-4 w-4 text-cyan-300"/><h3 className="text-sm font-bold text-white">Spending Overview</h3></div><button onClick={() => onNavigate('reports')} className="text-[10px] font-semibold text-cyan-300">View all ›</button></div>
        {breakdown.length === 0 ? <p className="py-5 text-center text-xs text-slate-400">No expenses recorded this month.</p> : <div className="flex items-center gap-4">
          <div className="relative h-28 w-28 shrink-0"><svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">{breakdown.map((item,index)=>{const dash=item.percentage/100*circumference;const circle=<circle key={item.category} cx="50" cy="50" r="43" fill="none" stroke={chartColors[index%chartColors.length]} strokeWidth="12" strokeDasharray={`${dash} ${circumference-dash}`} strokeDashoffset={-offset}/>;offset+=dash;return circle;})}</svg><div className="absolute inset-0 flex flex-col items-center justify-center"><b className="text-lg text-white">{Math.round(breakdown.reduce((s,x)=>s+x.percentage,0))}%</b><span className="text-[9px] text-slate-400">spent</span></div></div>
          <div className="min-w-0 flex-1 space-y-2">{breakdown.slice(0,4).map((item,index)=><div key={item.category} className="flex items-center justify-between gap-2 text-[10px]"><span className="flex min-w-0 items-center gap-2 text-slate-200"><i className="h-2 w-2 shrink-0 rounded-full" style={{background:chartColors[index%chartColors.length]}}/><CategoryIcon category={item.category} className="h-3.5 w-3.5 text-cyan-300"/>{item.category}</span><b className="shrink-0 text-white">{formatCurrency(item.amountPaise,currency,numberFormat)}</b></div>)}</div>
        </div>}
      </section>
      <section className="rounded-2xl border border-sky-400/25 bg-[#0b1830] p-4">
        <div className="mb-3 flex items-center justify-between"><h3 className="text-sm font-bold text-white">Recent Transactions</h3><button onClick={() => onNavigate('transactions')} className="text-[10px] font-semibold text-cyan-300">View All ›</button></div>
        {recent.length===0?<div className="py-6 text-center"><Wallet className="mx-auto mb-2 h-8 w-8 text-sky-400"/><p className="text-xs text-slate-400">No transactions yet</p><button onClick={()=>onNavigate('add')} className="mt-3 rounded-full bg-sky-500 px-4 py-2 text-xs font-bold text-white"><Plus className="mr-1 inline h-3 w-3"/>Add transaction</button></div>:<div className="space-y-2">{recent.map(t=><button key={t.id} onClick={()=>onNavigate('add',t.id)} className="flex w-full items-center justify-between rounded-xl bg-[#101f3c] p-3 text-left"><span className="flex min-w-0 items-center gap-3"><span className={`rounded-full p-2 ${t.type==='income'?'bg-emerald-500/15 text-emerald-400':'bg-rose-500/15 text-rose-400'}`}><CategoryIcon category={t.category} className="h-4 w-4"/></span><span className="min-w-0"><b className="block truncate text-xs text-white">{t.category}</b><small className="text-[10px] text-slate-400">{t.note||t.method} · {t.date}</small></span></span><b className={`shrink-0 text-xs ${t.type==='income'?'text-emerald-400':'text-rose-400'}`}>{t.type==='income'?'+':'−'}{formatCurrency(t.amountPaise,currency,numberFormat)}</b></button>)}</div>}
      </section>
    </div>
  );
};
