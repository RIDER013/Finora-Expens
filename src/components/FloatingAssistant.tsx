import React, { useMemo, useState } from 'react';
import { Bot, Send, X, Sparkles } from 'lucide-react';
import { Transaction } from '../utils/storage';

interface FloatingAssistantProps {
  transactions: Transaction[];
  currency: string;
  language: 'en' | 'hi';
}

export const FloatingAssistant: React.FC<FloatingAssistantProps> = ({ transactions, currency, language }) => {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [reply, setReply] = useState('');
  const isHindi = language === 'hi';

  const totals = useMemo(() => {
    const now = new Date();
    const month = now.getMonth();
    const year = now.getFullYear();
    return transactions.reduce((result, item) => {
      const date = new Date(item.date + 'T00:00:00');
      if (date.getMonth() === month && date.getFullYear() === year) {
        if (item.type === 'expense') result.expense += item.amountPaise;
        else result.income += item.amountPaise;
      }
      return result;
    }, { expense: 0, income: 0 });
  }, [transactions]);

  const money = (paise: number) => currency + (paise / 100).toLocaleString(isHindi ? 'en-IN' : 'en-IN', { maximumFractionDigits: 2 });

  const sendMessage = () => {
    const text = message.trim().toLowerCase();
    if (!text) return;
    if (/(expense|expenses|spent|spending|kharch|खर्च)/i.test(text)) {
      setReply(isHindi
        ? 'इस महीने आपका कुल खर्च ' + money(totals.expense) + ' है।'
        : 'Your total expenses this month are ' + money(totals.expense) + '.');
    } else if (/(income|earning|earned|आय|कमाई)/i.test(text)) {
      setReply(isHindi
        ? 'इस महीने आपकी कुल आय ' + money(totals.income) + ' है।'
        : 'Your total income this month is ' + money(totals.income) + '.');
    } else if (/(balance|शेष|बैलेंस)/i.test(text)) {
      setReply(isHindi
        ? 'इस महीने आपकी आय और खर्च का अंतर ' + money(totals.income - totals.expense) + ' है।'
        : 'Your income minus expenses this month is ' + money(totals.income - totals.expense) + '.');
    } else if (/(hello|hi|hey|नमस्ते|हेलो)/i.test(text)) {
      setReply(isHindi ? 'नमस्ते! मैं आपके खर्च और आय की जानकारी दिखा सकता हूँ।' : 'Hello! I can help you check your income and expenses.');
    } else {
      setReply(isHindi
        ? 'अभी मैं खर्च, आय और इस महीने के बैलेंस की जानकारी दे सकता हूँ। बाकी कामों के लिए AI मॉडल अभी जोड़ा नहीं गया है।'
        : 'For now, I can show your expenses, income and this month’s balance. The full on-device AI model is not connected yet.');
    }
    setMessage('');
  };

  return (
    <>
      {open && (
        <section className="fixed bottom-28 right-4 z-[60] w-[min( calc(100vw - 2rem), 22rem)] overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl" aria-label="RIDER Assistant chat">
          <header className="flex items-center justify-between bg-[var(--color-primary)] p-3 text-white">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20"><Bot className="h-5 w-5" /></span>
              <div><p className="text-sm font-bold">RIDER Assistant</p><p className="text-[10px] opacity-80">{isHindi ? 'ऑफलाइन सहायक' : 'Offline assistant'}</p></div>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close assistant" className="rounded-full p-1 hover:bg-white/15"><X className="h-5 w-5" /></button>
          </header>
          <div className="max-h-64 min-h-36 space-y-3 overflow-y-auto p-3">
            <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-[var(--color-border-subtle)] p-3 text-xs leading-relaxed">
              {isHindi ? 'नमस्ते! आप अपने इस महीने के खर्च, आय या बैलेंस के बारे में पूछ सकते हैं।' : 'Hi! Ask me about this month’s expenses, income or balance.'}
            </div>
            {reply && <div className="ml-auto max-w-[90%] rounded-2xl rounded-tr-sm bg-[var(--color-primary)] p-3 text-xs leading-relaxed text-white">{reply}</div>}
          </div>
          <form onSubmit={(event) => { event.preventDefault(); sendMessage(); }} className="flex gap-2 border-t border-[var(--color-border)] p-3">
            <input value={message} onChange={(event) => setMessage(event.target.value)} placeholder={isHindi ? 'अपना संदेश लिखें...' : 'Type a message...'} className="min-w-0 flex-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-border-subtle)] px-3 py-2 text-xs text-[var(--color-text-main)] outline-none focus:border-[var(--color-primary)]" />
            <button type="submit" disabled={!message.trim()} aria-label="Send message" className="rounded-xl bg-[var(--color-primary)] p-2 text-white disabled:opacity-40"><Send className="h-4 w-4" /></button>
          </form>
          <p className="px-3 pb-2 text-[9px] text-[var(--color-text-muted)]">{isHindi ? 'सीमित ऑफलाइन सहायता • पूर्ण AI मॉडल अभी उपलब्ध नहीं' : 'Basic offline help • Full AI model not yet connected'}</p>
        </section>
      )}
      <button onClick={() => setOpen((value) => !value)} aria-label={open ? 'Close RIDER Assistant' : 'Open RIDER Assistant'} className="fixed bottom-24 right-4 z-[61] flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-primary)] text-white shadow-xl ring-4 ring-[var(--color-surface)] transition-transform hover:scale-105 active:scale-95">
        {open ? <X className="h-6 w-6" /> : <span className="relative"><Bot className="h-7 w-7" /><Sparkles className="absolute -right-2 -top-2 h-3.5 w-3.5" /></span>}
      </button>
    </>
  );
};
