import React, { useEffect, useRef, useState } from 'react';
import { Bot, Send, X, Sparkles, Trash2 } from 'lucide-react';
import { Transaction } from '../utils/storage';
import { answerMoneyQuestion, AssistantContext } from '../logic/assistant';

interface FloatingAssistantProps {
  transactions: Transaction[];
  currency: string;
  language: 'en' | 'hi';
  budgets: { [category: string]: number };
  expenseCategories: string[];
}
interface ChatMessage { role: 'user' | 'assistant'; text: string; }

export const FloatingAssistant: React.FC<FloatingAssistantProps> = ({
  transactions, currency, language, budgets, expenseCategories,
}) => {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [lastContext, setLastContext] = useState<AssistantContext | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const isHindi = language === 'hi';

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [chatMessages]);

  const clearChat = () => {
    setChatMessages([]);
    setLastContext(null);
    setMessage('');
    setConfirmClear(false);
  };
  const sendQuestion = (question: string) => {
    const trimmed = question.trim();
    if (!trimmed) return;
    const result = answerMoneyQuestion(trimmed, transactions, budgets, expenseCategories, currency, language, lastContext);
    setLastContext(result.context);
    setChatMessages((previous) => [...previous, { role: 'user', text: trimmed }, { role: 'assistant', text: result.answer }]);
    setMessage('');
  };

  const suggestions = isHindi
    ? ['इस महीने का खर्च कितना है?', 'इस हफ्ते का खर्च कितना है?', 'पिछले महीने की आय कितनी थी?', 'Food पर कितना खर्च हुआ?', 'मेरा बजट कैसा है?']
    : ['How much did I spend this month?', 'How much did I spend this week?', 'What was my income last month?', 'How much did I spend on Food?', 'How is my budget doing?'];

  return (
    <>
      {open && (
        <section className="relative fixed inset-x-0 bottom-0 z-[60] mx-auto flex h-[55vh] max-h-[75vh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-2xl" aria-label="Assistant chat">
          <header className="flex shrink-0 items-center justify-between bg-[var(--color-primary)] p-3 text-white">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20"><Bot className="h-5 w-5" /></span>
              <div><p className="text-sm font-bold">Assistant</p><p className="text-[10px] opacity-80">{isHindi ? 'R Tracking Your Money सहायक' : 'R Tracking Your Money assistant'}</p></div>
            </div>
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => setConfirmClear(true)} disabled={chatMessages.length === 0 && !message.trim()} aria-label={isHindi ? 'चैट साफ़ करें' : 'Clear chat'} title={isHindi ? 'चैट साफ़ करें' : 'Clear chat'} className="rounded-full p-2 hover:bg-white/15 disabled:opacity-40"><Trash2 className="h-4 w-4" /></button>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close assistant" className="rounded-full p-1 hover:bg-white/15"><X className="h-5 w-5" /></button>
            </div>
          </header>
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3">
            <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-[var(--color-border-subtle)] p-3 text-xs leading-relaxed">
              {isHindi ? 'नमस्ते! अपने R Tracking Your Money डेटा के बारे में हिंदी या Roman Marathi में पूछें।' : 'Hi! Ask about your R Tracking Your Money data in English, Hindi, or Roman Marathi.'}
            </div>
            {chatMessages.map((item, index) => (
              <div key={index} className={item.role === 'user' ? 'ml-auto max-w-[90%] rounded-2xl rounded-tr-sm bg-[var(--color-primary)] p-3 text-xs leading-relaxed text-white' : 'max-w-[90%] rounded-2xl rounded-tl-sm bg-[var(--color-border-subtle)] p-3 text-xs leading-relaxed'}>{item.text}</div>
            ))}
            <div ref={messagesEndRef} />
            {chatMessages.length === 0 && (
              <div className="space-y-2 pt-1">
                <p className="text-[10px] font-semibold text-[var(--color-text-muted)]">{isHindi ? 'सुझाए गए सवाल' : 'RECOMMENDED QUESTIONS'}</p>
                {suggestions.map((question) => <button key={question} type="button" onClick={() => sendQuestion(question)} className="block w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-left text-[11px] text-[var(--color-text-main)] hover:border-[var(--color-primary)]">{question}</button>)}
              </div>
            )}
          </div>
          <form onSubmit={(event) => { event.preventDefault(); sendQuestion(message); }} className="flex shrink-0 gap-2 border-t border-[var(--color-border)] p-3">
            <input value={message} onChange={(event) => setMessage(event.target.value)} placeholder={isHindi ? 'अपना संदेश लिखें...' : 'Type a message...'} className="min-w-0 flex-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-border-subtle)] px-3 py-3 text-sm text-[var(--color-text-main)] outline-none focus:border-[var(--color-primary)]" />
            <button type="submit" disabled={!message.trim()} aria-label="Send message" className="rounded-xl bg-[var(--color-primary)] p-3 text-white disabled:opacity-40"><Send className="h-4 w-4" /></button>
          </form>
          <p className="shrink-0 px-3 pb-2 text-[9px] text-[var(--color-text-muted)]">{isHindi ? 'स्थानीय स्मार्ट नियम • केवल ऐप डेटा • कोई बाहरी AI API नहीं' : 'Local smart engine • App data only • No external AI API'}</p>
          {confirmClear && (
            <div className="absolute inset-0 z-20 flex items-end bg-black/45 p-3" role="presentation">
              <div className="w-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-xl" role="dialog" aria-modal="true" aria-labelledby="clear-chat-title">
                <h2 id="clear-chat-title" className="text-sm font-bold text-[var(--color-text-main)]">{isHindi ? 'चैट हिस्ट्री साफ़ करें?' : 'Clear chat history?'}</h2>
                <p className="mt-2 text-xs text-[var(--color-text-muted)]">{isHindi ? 'आपके लेन-देन और बजट सुरक्षित रहेंगे।' : 'Your transactions and budgets will stay safe.'}</p>
                <div className="mt-4 flex justify-end gap-2">
                  <button type="button" onClick={() => setConfirmClear(false)} className="rounded-xl border border-[var(--color-border)] px-4 py-2 text-xs font-semibold text-[var(--color-text-main)]">{isHindi ? 'रद्द करें' : 'Cancel'}</button>
                  <button type="button" onClick={clearChat} className="rounded-xl bg-[var(--color-expense)] px-4 py-2 text-xs font-semibold text-white">{isHindi ? 'साफ़ करें' : 'Clear chat'}</button>
                </div>
              </div>
            </div>
          )}
        </section>
      )}
      {!open && <button type="button" onClick={() => setOpen(true)} aria-label="Open Assistant" className="fixed bottom-24 right-4 z-[61] flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-primary)] text-white shadow-xl ring-4 ring-[var(--color-surface)] transition-transform hover:scale-105 active:scale-95"><span className="relative"><Bot className="h-7 w-7" /><Sparkles className="absolute -right-2 -top-2 h-3.5 w-3.5" /></span></button>}
    </>
  );
};
