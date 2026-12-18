import React, { useState } from 'react';
import { Transaction } from '../utils/storage';
import { APP_CONFIG } from '../config';
import { getTodayString } from '../logic/dates';
import { CategoryIcon } from '../components/CategoryIcon';
import { parseRupeesToPaise } from '../logic/money';
import { ArrowLeft, Check, AlertCircle, Utensils, Plane, Car, ShoppingCart, Zap, Home, Heart, CirclePlus, CalendarDays, Wallet } from 'lucide-react';

interface AddTransactionProps {
  transactions: Transaction[];
  onSaveTransaction: (transaction: Transaction) => void;
  onBack: () => void;
  editId?: string;
  expenseCategories: string[];
  incomeCategories: string[];
  currency: string;
}

export const AddTransaction: React.FC<AddTransactionProps> = ({transactions,onSaveTransaction,onBack,editId,expenseCategories,incomeCategories,currency}) => {
  const existingTx = editId ? transactions.find(t=>t.id===editId) : null;
  const [type,setType] = useState<'expense'|'income'>(existingTx?existingTx.type:'expense');
  const [amountStr,setAmountStr] = useState(existingTx?(existingTx.amountPaise/100).toString():'');
  const [category,setCategory] = useState(existingTx?existingTx.category:expenseCategories[0]||'Food');
  const [date,setDate] = useState(existingTx?existingTx.date:getTodayString());
  const [method,setMethod] = useState<'Cash'|'UPI'|'Card'|'Bank'>(existingTx?existingTx.method:'UPI');
  const [note,setNote] = useState(existingTx?existingTx.note:'');
  const [errorMsg,setErrorMsg] = useState('');
  const [repeatFrequency,setRepeatFrequency] = useState<'none'|'daily'|'weekly'|'biweekly'|'monthly'|'bimonthly'|'custom'>(existingTx?.recurrenceRule?.frequency ?? (existingTx?.repeatMonthly ? 'monthly' : 'none'));
  const [repeatIntervalDays,setRepeatIntervalDays] = useState(String(existingTx?.recurrenceRule?.intervalDays ?? 3));
  const currentCategories = type==='expense'?expenseCategories:incomeCategories;
  const handleTypeChange=(next:'expense'|'income')=>{setType(next);const cats=next==='expense'?expenseCategories:incomeCategories;if(!cats.includes(category))setCategory(cats[0]||'Other');};
  const handleSave=(e:React.FormEvent)=>{e.preventDefault();setErrorMsg('');const raw=amountStr.trim();if(!raw){setErrorMsg('Please enter an amount.');return;}const num=parseFloat(raw);if(isNaN(num)||num<=0){setErrorMsg('Amount must be greater than 0.');return;}const parts=raw.split('.');if(parts[1]&&parts[1].length>2){setErrorMsg('Amount can have at most 2 decimal places.');return;}const transaction:Transaction={id:existingTx?existingTx.id:Date.now().toString()+Math.random().toString(36).substring(2,6),type,amountPaise:parseRupeesToPaise(num),category,date,note:note.trim(),method,repeatMonthly:repeatFrequency==='monthly',...(repeatFrequency!=='none'?{recurrenceRule:{frequency:repeatFrequency as Exclude<typeof repeatFrequency,'none'>,...(repeatFrequency==='custom'?{intervalDays:Math.max(1,Math.min(365,parseInt(repeatIntervalDays,10)||1))}:{})}}:{})};onSaveTransaction(transaction);onBack();};

  return <div className="rider-screen rider-add-transaction space-y-4 pb-24">
    <div className="flex items-center gap-3"><button onClick={onBack} aria-label="Go back" className="rounded-xl border border-sky-400/25 bg-[#101f3c] p-2 text-sky-300"><ArrowLeft/></button><div><p className="text-lg font-black italic text-cyan-300">RIDER</p><p className="-mt-1 text-[10px] italic text-slate-300">Track your Mony</p></div></div>
    <h2 className="text-center text-base font-bold text-white">{existingTx?'Edit Transaction':'Add Transaction'}</h2>
    <form onSubmit={handleSave} className="space-y-4">
      <div className="grid grid-cols-2 gap-2 rounded-2xl border border-sky-400/20 bg-[#0b1730] p-1.5"><button type="button" onClick={()=>handleTypeChange('expense')} className={`rounded-xl py-3 text-sm font-bold ${type==='expense'?'bg-gradient-to-r from-rose-500 to-red-500 text-white shadow-[0_0_16px_rgba(244,63,94,.3)]':'text-slate-400'}`}>✦ Expense</button><button type="button" onClick={()=>handleTypeChange('income')} className={`rounded-xl py-3 text-sm font-bold ${type==='income'?'bg-gradient-to-r from-emerald-500 to-teal-500 text-white':'text-slate-400'}`}>● Income</button></div>
      <section className="rounded-2xl border border-sky-400/30 bg-gradient-to-br from-[#142b51] to-[#0b1730] p-5 text-center"><p className="text-xs text-slate-400">Enter Amount</p><label className="mt-2 flex items-center justify-center gap-2"><span className="text-3xl font-bold text-slate-300">{currency}</span><input type="number" step="0.01" inputMode="decimal" placeholder="0.00" value={amountStr} onChange={e=>setAmountStr(e.target.value)} className="w-48 bg-transparent text-center text-4xl font-black text-white outline-none placeholder:text-slate-600" autoFocus/></label>{errorMsg&&<p className="mt-2 flex items-center justify-center gap-1 text-xs text-rose-400"><AlertCircle className="h-4 w-4"/>{errorMsg}</p>}</section>
      <section className="rounded-2xl border border-sky-400/20 bg-[#0b1830] p-4"><p className="mb-3 text-xs font-bold text-white">Choose Category</p><div className="grid grid-cols-4 gap-2">{currentCategories.map((cat)=>{return <button key={cat} type="button" onClick={()=>setCategory(cat)} className={`flex min-h-[76px] flex-col items-center justify-center gap-1 rounded-xl border p-2 text-center ${category===cat?'border-cyan-300 bg-cyan-400/15 text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,.12)]':'border-slate-700 bg-[#111f3b] text-slate-300'}`}><CategoryIcon category={cat} className="h-5 w-5"/><span className="text-[10px]">{cat}</span></button>})}</div></section>
      <section className="space-y-3 rounded-2xl border border-sky-400/20 bg-[#0b1830] p-4"><label className="flex items-center justify-between text-xs text-slate-300"><span className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-cyan-300"/>Date</span><input type="date" value={date} onChange={e=>setDate(e.target.value)} className="rounded-lg border border-slate-700 bg-[#111f3b] px-2 py-2 text-xs text-white"/></label><div className="h-px bg-slate-800"/><label className="block text-xs font-semibold text-slate-300">Payment Method</label><div className="grid grid-cols-4 gap-2">{APP_CONFIG.paymentMethods.map(m=><button key={m} type="button" onClick={()=>setMethod(m as 'Cash'|'UPI'|'Card'|'Bank')} className={`rounded-lg border px-1 py-2 text-[10px] font-semibold ${method===m?'border-cyan-300 bg-cyan-400/15 text-cyan-200':'border-slate-700 bg-[#111f3b] text-slate-300'}`}>{m}</button>)}</div></section>
      <label className="flex items-center gap-3 rounded-xl border border-sky-400/20 bg-[#0b1830] p-3"><Wallet className="h-4 w-4 text-cyan-300"/><input type="text" placeholder="Add note (optional)..." value={note} onChange={e=>setNote(e.target.value)} className="min-w-0 flex-1 bg-transparent text-xs text-white outline-none placeholder:text-slate-500"/></label>
      <section className="space-y-2 rounded-xl border border-sky-400/20 bg-[#0b1830] p-3 text-xs text-slate-200">
        <label className="block font-bold">Repeat transaction</label>
        <select value={repeatFrequency} onChange={e=>setRepeatFrequency(e.target.value as typeof repeatFrequency)} className="w-full rounded-lg border border-slate-700 bg-[#111f3b] px-3 py-2 text-white">
          <option value="none">Does not repeat</option><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="biweekly">Every 2 weeks</option><option value="monthly">Monthly</option><option value="bimonthly">Every 2 months</option><option value="custom">Custom interval (days)</option>
        </select>
        {repeatFrequency==='custom' && <label className="flex items-center justify-between gap-3 text-slate-300"><span>Repeat every (1–365 days)</span><input type="number" min="1" max="365" value={repeatIntervalDays} onChange={e=>setRepeatIntervalDays(e.target.value)} className="w-20 rounded-lg border border-slate-700 bg-[#111f3b] px-2 py-2 text-center text-white"/></label>}
        <small className="block text-[10px] text-slate-500">Due transactions are added automatically when you open the app. Duplicate dates are checked.</small>
      </section>
      <button type="submit" className="w-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-600 py-3.5 text-sm font-black text-[#041326] shadow-[0_0_20px_rgba(14,165,233,.3)]"><Check className="mr-2 inline h-4 w-4"/>{existingTx?'Update Transaction':'Save Transaction'}</button>
    </form>
  </div>;
};
