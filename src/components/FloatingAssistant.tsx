import React, { useMemo, useState } from 'react';
import { Bot, Send, X, Sparkles } from 'lucide-react';
import { Transaction } from '../utils/storage';

interface FloatingAssistantProps {
  transactions: Transaction[];
  currency: string;
  language: 'en' | 'hi';
  budgets: { [category: string]: number };
}

export const FloatingAssistant: React.FC<FloatingAssistantProps> = ({ transactions, currency, language, budgets }) => {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [reply, setReply] = useState('');
  const [sentQuestion, setSentQuestion] = useState('');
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

  const money = (paise: number) => currency + (paise / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 });
  const currentMonthTransactions = useMemo(() => {
    const now = new Date();
    return transactions.filter((item) => {
      const date = new Date(item.date + 'T00:00:00');
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    });
  }, [transactions]);
  const categorySpend = useMemo(() => currentMonthTransactions
    .filter((item) => item.type === 'expense')
    .reduce((acc, item) => ({ ...acc, [item.category]: (acc[item.category] || 0) + item.amountPaise }), {} as Record<string, number>), [currentMonthTransactions]);
  const topCategory = Object.entries(categorySpend).sort((a, b) => b[1] - a[1])[0];
  const budgetSummary = Object.entries(budgets).map(([category, limit]) => ({ category, spent: categorySpend[category] || 0, limit }));

  const sendQuestion = (question: string) => {
    const text = question.trim().toLowerCase();
    if (!text) return;
    setSentQuestion(question);
    if (/(expense|expenses|spent|spending|kharch|खर्च)/i.test(text)) {
      setReply(isHindi ? 'इस महीने आपका कुल खर्च ' + money(totals.expense) + ' है।' : 'Your total expenses this month are ' + money(totals.expense) + '.');
    } else if (/(income|earning|earned|आय|कमाई)/i.test(text)) {
      setReply(isHindi ? 'इस महीने आपकी कुल आय ' + money(totals.income) + ' है।' : 'Your total income this month is ' + money(totals.income) + '.');
    } else if (/(balance|शेष|बैलेंस)/i.test(text)) {
      setReply(isHindi ? 'इस महीने आपकी आय और खर्च का अंतर ' + money(totals.income - totals.expense) + ' है।' : 'Your income minus expenses this month is ' + money(totals.income - totals.expense) + '.');
    } else if (/(category|highest|most|ज्यादा|श्रेणी)/i.test(text)) {
      setReply(topCategory
        ? (isHindi ? 'इस महीने सबसे ज्यादा खर्च ' + topCategory[0] + ' में हुआ: ' + money(topCategory[1]) + '।' : 'Your highest spending category this month is ' + topCategory[0] + ': ' + money(topCategory[1]) + '.')
        : (isHindi ? 'इस महीने अभी कोई खर्च दर्ज नहीं है।' : 'No expenses are recorded for this month yet.'));
    } else if (/(budget|बजट)/i.test(text)) {
      const over = budgetSummary.filter((item) => item.spent > item.limit);
      setReply(budgetSummary.length
        ? (isHindi ? (over.length ? 'बजट से ऊपर की श्रेणियां: ' + over.map((item) => item.category).join(', ') + '।' : 'अभी कोई श्रेणी अपने बजट से ऊपर नहीं है।')
          : (over.length ? 'Categories over budget: ' + over.map((item) => item.category).join(', ') + '.' : 'No category is over its budget right now.'))
        : (isHindi ? 'अभी कोई बजट सेट नहीं है।' : 'No category budgets are set yet.'));
    } else if (/(hello|hi|hey|नमस्ते|हेलो)/i.test(text)) {
      setReply(isHindi ? 'नमस्ते! नीचे दिए गए सवालों में से चुनें।' : 'Hello! Choose one of the suggested questions below.');
    } else {
      setReply(isHindi
        ? 'मैं अभी खर्च, आय, बैलेंस, सबसे ज्यादा खर्च वाली श्रेणी और बजट की जानकारी दे सकता हूँ।'
        : 'I can answer questions about expenses, income, balance, highest spending category and budget status.');
    }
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
            {sentQuestion && <div className="ml-auto max-w-[90%] rounded-2xl rounded-tr-sm bg-[var(--color-primary)] p-3 text-xs leading-relaxed text-white">{sentQuestion}</div>}
            {reply && <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-[var(--color-border-subtle)] p-3 text-xs leading-relaxed">{reply}</div>}
            {!sentQuestion && <div className="space-y-2 pt-1">
              <p className="text-[10px] font-semibold text-[var(--color-text-muted)]">{isHindi ? 'सुझाए गए सवाल' : 'RECOMMENDED QUESTIONS'}</p>
              {(isHindi
                ? ['इस महीने का खर्च कितना है?', 'इस महीने की आय कितनी है?', 'सबसे ज्यादा खर्च किस श्रेणी में है?', 'मेरा बजट कैसा है?']
                : ['How much did I spend this month?', 'What is my income this month?', 'Which category did I spend most on?', 'How is my budget doing?']
              ).map((question) => <button key={question} type="button" onClick={() => sendQuestion(question)} className="block w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-left text-[11px] text-[var(--color-text-main)] hover:border-[var(--color-primary)]">{question}</button>)}
            </div>}
          </div>
          <form onSubmit={(event) => { event.preventDefault(); sendQuestion(message); }} className="flex gap-2 border-t border-[var(--color-border)] p-3">
            <input value={message} onChange={(event) => setMessage(event.target.value)} placeholder={isHindi ? 'अपना संदेश लिखें...' : 'Type a message...'} className="min-w-0 flex-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-border-subtle)] px-3 py-2 text-xs text-[var(--color-text-main)] outline-none focus:border-[var(--color-primary)]" />
            <button type="submit" disabled={!message.trim()} aria-label="Send message" className="rounded-xl bg-[var(--color-primary)] p-2 text-white disabled:opacity-40"><Send className="h-4 w-4" /></button>
          </form>
          <p className="px-3 pb-2 text-[9px] text-[var(--color-text-muted)]">{isHindi ? 'ऐप डेटा पर आधारित जवाब • AI मॉडल अभी कनेक्ट नहीं है' : 'Answers use your app data • AI model not connected yet'}</p>
        </section>
      )}
      {!open && (
        <button onClick={() => setOpen(true)} aria-label="Open RIDER Assistant" className="fixed bottom-24 right-4 z-[61] flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-primary)] text-white shadow-xl ring-4 ring-[var(--color-surface)] transition-transform hover:scale-105 active:scale-95">
          <span className="relative"><Bot className="h-7 w-7" /><Sparkles className="absolute -right-2 -top-2 h-3.5 w-3.5" /></span>
        </button>
      )}
    </>
  );
};
