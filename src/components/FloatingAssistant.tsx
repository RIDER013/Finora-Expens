import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bot, Send, X, Sparkles, Trash2 } from 'lucide-react';
import { Transaction } from '../utils/storage';

interface FloatingAssistantProps {
  transactions: Transaction[];
  currency: string;
  language: 'en' | 'hi';
  budgets: { [category: string]: number };
}

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

export const FloatingAssistant: React.FC<FloatingAssistantProps> = ({ transactions, currency, language, budgets }) => {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const isHindi = language === 'hi';

  const currentMonthTransactions = useMemo(() => {
    const now = new Date();
    return transactions.filter((item) => {
      const date = new Date(item.date + 'T00:00:00');
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    });
  }, [transactions]);

  const totals = useMemo(() => currentMonthTransactions.reduce((result, item) => {
    if (item.type === 'expense') result.expense += item.amountPaise;
    else result.income += item.amountPaise;
    return result;
  }, { expense: 0, income: 0 }), [currentMonthTransactions]);

  const money = (paise: number) => currency + (paise / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 });
  const categorySpend = useMemo(() => currentMonthTransactions
    .filter((item) => item.type === 'expense')
    .reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + item.amountPaise;
      return acc;
    }, {} as Record<string, number>), [currentMonthTransactions]);
  const topCategory = Object.entries(categorySpend).sort((a, b) => b[1] - a[1])[0];
  const budgetSummary = Object.entries(budgets).map(([category, limit]) => ({
    category, spent: categorySpend[category] || 0, limit,
  }));

  const getAnswer = (question: string): string => {
    const text = question.trim().toLowerCase();
    if (/(expense|expenses|spent|spending|kharch|खर्च)/i.test(text)) {
      return isHindi
        ? 'इस महीने आपका कुल खर्च ' + money(totals.expense) + ' है।'
        : 'Your total expenses this month are ' + money(totals.expense) + '.';
    }
    if (/(income|earning|earned|आय|कमाई)/i.test(text)) {
      return isHindi
        ? 'इस महीने आपकी कुल आय ' + money(totals.income) + ' है।'
        : 'Your total income this month is ' + money(totals.income) + '.';
    }
    if (/(balance|शेष|बैलेंस)/i.test(text)) {
      return isHindi
        ? 'इस महीने आपकी आय और खर्च का अंतर ' + money(totals.income - totals.expense) + ' है।'
        : 'Your income minus expenses this month is ' + money(totals.income - totals.expense) + '.';
    }
    if (/(category|highest|most|ज्यादा|श्रेणी)/i.test(text)) {
      return topCategory
        ? (isHindi
          ? 'इस महीने सबसे ज्यादा खर्च ' + topCategory[0] + ' में हुआ: ' + money(topCategory[1]) + '।'
          : 'Your highest spending category this month is ' + topCategory[0] + ': ' + money(topCategory[1]) + '.')
        : (isHindi ? 'इस महीने अभी कोई खर्च दर्ज नहीं है।' : 'No expenses are recorded for this month yet.');
    }
    if (/(budget|बजट)/i.test(text)) {
      const over = budgetSummary.filter((item) => item.spent > item.limit);
      return budgetSummary.length
        ? (isHindi
          ? (over.length ? 'बजट से ऊपर की श्रेणियां: ' + over.map((item) => item.category).join(', ') + '।' : 'अभी कोई श्रेणी अपने बजट से ऊपर नहीं है।')
          : (over.length ? 'Categories over budget: ' + over.map((item) => item.category).join(', ') + '.' : 'No category is over its budget right now.'))
        : (isHindi ? 'अभी कोई बजट सेट नहीं है।' : 'No category budgets are set yet.');
    }
    if (/(hello|hi|hey|नमस्ते|हेलो)/i.test(text)) {
      return isHindi ? 'नमस्ते! मैं आपके Money Tracker डेटा के बारे में मदद कर सकता हूँ।' : 'Hello! I can help with your Money Tracker data.';
    }
    return isHindi
      ? 'मैं केवल Money Tracker के उपलब्ध डेटा के बारे में जवाब दे सकता हूँ: खर्च, आय, बैलेंस, खर्च की श्रेणी और बजट।'
      : 'I can only answer using Money Tracker data: expenses, income, balance, spending categories and budgets.';
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [chatMessages]);

  const clearChat = () => {
    const confirmed = window.confirm(isHindi
      ? 'क्या आप पूरी चैट हिस्ट्री साफ़ करना चाहते हैं? आपके लेन-देन और बजट सुरक्षित रहेंगे।'
      : 'Clear the entire chat history? Your transactions and budgets will stay safe.');
    if (confirmed) {
      setChatMessages([]);
      setMessage('');
    }
  };

  const sendQuestion = (question: string) => {
    const trimmed = question.trim();
    if (!trimmed) return;
    const answer = getAnswer(trimmed);
    setChatMessages((previous) => [
      ...previous,
      { role: 'user', text: trimmed },
      { role: 'assistant', text: answer },
    ]);
    setMessage('');
  };

  const suggestions = isHindi
    ? ['इस महीने का खर्च कितना है?', 'इस महीने की आय कितनी है?', 'सबसे ज्यादा खर्च किस श्रेणी में है?', 'मेरा बजट कैसा है?']
    : ['How much did I spend this month?', 'What is my income this month?', 'Which category did I spend most on?', 'How is my budget doing?'];

  return (
    <>
      {open && (
        <section className="fixed inset-x-0 bottom-0 z-[60] mx-auto flex h-[55vh] max-h-[75vh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl" aria-label="RIDER Assistant chat">
          <header className="flex shrink-0 items-center justify-between bg-[var(--color-primary)] p-3 text-white">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20"><Bot className="h-5 w-5" /></span>
              <div><p className="text-sm font-bold">RIDER Assistant</p><p className="text-[10px] opacity-80">{isHindi ? 'Money Tracker सहायक' : 'Money Tracker assistant'}</p></div>
            </div>
            <div className="flex items-center gap-1">
              <button type="button" onClick={clearChat} disabled={chatMessages.length === 0 && !message.trim()} aria-label={isHindi ? 'चैट साफ़ करें' : 'Clear chat'} title={isHindi ? 'चैट साफ़ करें' : 'Clear chat'} className="rounded-full p-2 hover:bg-white/15 disabled:opacity-40"><Trash2 className="h-4 w-4" /></button>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close assistant" className="rounded-full p-1 hover:bg-white/15"><X className="h-5 w-5" /></button>
            </div>
          </header>
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3">
            <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-[var(--color-border-subtle)] p-3 text-xs leading-relaxed">
              {isHindi ? 'नमस्ते! अपने Money Tracker डेटा के बारे में पूछें।' : 'Hi! Ask me about your Money Tracker data.'}
            </div>
            {chatMessages.map((item, index) => (
              <div key={index} className={item.role === 'user' ? 'ml-auto max-w-[90%] rounded-2xl rounded-tr-sm bg-[var(--color-primary)] p-3 text-xs leading-relaxed text-white' : 'max-w-[90%] rounded-2xl rounded-tl-sm bg-[var(--color-border-subtle)] p-3 text-xs leading-relaxed'}>
                {item.text}
              </div>
            ))}
            <div ref={messagesEndRef} />
            {chatMessages.length === 0 && (
              <div className="space-y-2 pt-1">
                <p className="text-[10px] font-semibold text-[var(--color-text-muted)]">{isHindi ? 'सुझाए गए सवाल' : 'RECOMMENDED QUESTIONS'}</p>
                {suggestions.map((question) => (
                  <button key={question} type="button" onClick={() => sendQuestion(question)} className="block w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-left text-[11px] text-[var(--color-text-main)] hover:border-[var(--color-primary)]">{question}</button>
                ))}
              </div>
            )}
          </div>
          <form onSubmit={(event) => { event.preventDefault(); sendQuestion(message); }} className="flex shrink-0 gap-2 border-t border-[var(--color-border)] p-3">
            <input value={message} onChange={(event) => setMessage(event.target.value)} placeholder={isHindi ? 'अपना संदेश लिखें...' : 'Type a message...'} className="min-w-0 flex-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-border-subtle)] px-3 py-3 text-sm text-[var(--color-text-main)] outline-none focus:border-[var(--color-primary)]" />
            <button type="submit" disabled={!message.trim()} aria-label="Send message" className="rounded-xl bg-[var(--color-primary)] p-3 text-white disabled:opacity-40"><Send className="h-4 w-4" /></button>
          </form>
          <p className="shrink-0 px-3 pb-2 text-[9px] text-[var(--color-text-muted)]">{isHindi ? 'केवल ऐप डेटा • कोई बाहरी AI API नहीं' : 'App data only • No external AI API'}</p>
        </section>
      )}
      {!open && (
        <button type="button" onClick={() => setOpen(true)} aria-label="Open RIDER Assistant" className="fixed bottom-24 right-4 z-[61] flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-primary)] text-white shadow-xl ring-4 ring-[var(--color-surface)] transition-transform hover:scale-105 active:scale-95">
          <span className="relative"><Bot className="h-7 w-7" /><Sparkles className="absolute -right-2 -top-2 h-3.5 w-3.5" /></span>
        </button>
      )}
    </>
  );
};
