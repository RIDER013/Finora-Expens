import React, { useEffect, useRef, useState } from 'react';
import { Bot, Send, X, Sparkles, Trash2 } from 'lucide-react';
import { Transaction } from '../utils/storage';
import { Localized } from '../utils/i18n';
import { answerMoneyQuestion, AssistantContext, AssistantPendingAction, parseAssistantCommand } from '../logic/assistant';

interface FloatingAssistantProps {
  transactions: Transaction[];
  currency: string;
  language: 'en' | 'hi' | 'mr';
  budgets: { [category: string]: number };
  expenseCategories: string[];
  open: boolean;
  onClose: () => void;
  incomeCategories: string[];
  monthStartDay: number;
  onAddTransaction: (transaction: Transaction) => void;
  onSetBudget: (category: string, amountPaise: number) => void;
  onDeleteLastTransaction: () => boolean;
}
interface ChatMessage { role: 'user' | 'assistant'; text: string; }

export const FloatingAssistant: React.FC<FloatingAssistantProps> = ({
  transactions, currency, language, budgets, expenseCategories, incomeCategories, monthStartDay, open, onClose, onAddTransaction, onSetBudget, onDeleteLastTransaction,
}) => {
  const [message, setMessage] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [lastContext, setLastContext] = useState<AssistantContext | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [pendingAction, setPendingAction] = useState<AssistantPendingAction | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const isHindi = language === 'hi';
  const isMarathi = language === 'mr';

  useEffect(() => {
    if (open) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [chatMessages, open]);

  const clearChat = () => {
    setChatMessages([]);
    setLastContext(null);
    setMessage('');
    setConfirmClear(false);
    setPendingAction(null);
  };
  const sendQuestion = (question: string) => {
    const trimmed = question.trim();
    if (!trimmed) return;
    const action = parseAssistantCommand(trimmed, expenseCategories, incomeCategories, currency, new Date(), language);
    if (action) {
      setPendingAction(action);
      setChatMessages((previous) => [...previous, { role: 'user', text: trimmed }, { role: 'assistant', text: isMarathi ? 'कृती तपासून खाली Confirm करा. तुमच्या परवानगीशिवाय बदल सेव्ह होणार नाही.' : isHindi ? 'कार्रवाई जाँचकर नीचे Confirm करें। आपकी अनुमति के बिना कुछ सेव नहीं होगा।' : 'Review and confirm below. Nothing is saved without your approval.' }]);
      setMessage('');
      return;
    }
    const result = answerMoneyQuestion(trimmed, transactions, budgets, expenseCategories, currency, language, lastContext, new Date(), monthStartDay);
    setLastContext(result.context);
    setChatMessages((previous) => [...previous, { role: 'user', text: trimmed }, { role: 'assistant', text: result.answer }]);
    setMessage('');
  };

  const suggestions = isHindi ? ['इस महीने का खर्च कितना है?', 'इस हफ्ते का खर्च कितना है?', 'पिछले महीने की आय कितनी थी?', 'Food पर कितना खर्च हुआ?', 'मेरा बजट कैसा है?'] : isMarathi ? ['या महिन्यात किती खर्च झाला?', 'या आठवड्यात किती खर्च झाला?', 'मागील महिन्यात किती उत्पन्न मिळाले?', 'Food वर किती खर्च झाला?', 'माझे बजेट कसे आहे?'] : ['How much did I spend this month?', 'How much did I spend this week?', 'What was my income last month?', 'How much did I spend on Food?', 'How is my budget doing?'];

  if (!open) return null;

  return (
    <Localized language={language}>
    <section className="rider-assistant-panel relative fixed inset-x-0 bottom-0 z-[60] mx-auto flex h-[62vh] max-h-[82vh] w-full max-w-md flex-col overflow-hidden rounded-t-[2rem] border border-sky-400/30 bg-gradient-to-b from-[#10243d] to-[#081426] shadow-[0_-18px_55px_rgba(2,132,199,.22)]" aria-label="Assistant chat">
      <header className="flex shrink-0 items-center justify-between bg-gradient-to-r from-sky-500 to-blue-600 p-3 text-white shadow-lg">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
            <span className="relative flex h-7 w-7 items-center justify-center rounded-[9px] bg-gradient-to-br from-white via-[#f7f8fa] to-[#cbd5e1] shadow-[inset_0_1px_3px_rgba(255,255,255,.95),0_2px_5px_rgba(0,0,0,.25)]">
              <span className="absolute left-[7px] top-[9px] h-[4px] w-[3px] rounded-full bg-[#111827]" />
              <span className="absolute right-[7px] top-[9px] h-[4px] w-[3px] rounded-full bg-[#111827]" />
              <span className="absolute bottom-[6px] h-[4px] w-[9px] rounded-b-full border-b-2 border-[#64748b]" />
            </span>
          </span>
          <div><p className="text-sm font-bold">Assistant</p><p className="text-[10px] opacity-80">{isHindi ? 'सहायक' : isMarathi ? 'सहाय्यक' : 'Assistant'}</p></div>
        </div>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setConfirmClear(true)} disabled={chatMessages.length === 0 && !message.trim()} aria-label={isHindi ? 'चैट साफ़ करें' : isMarathi ? 'चॅट साफ करा' : 'Clear chat'} title={isHindi ? 'चैट साफ़ करें' : isMarathi ? 'चॅट साफ करा' : 'Clear chat'} className="rounded-full p-2 hover:bg-white/15 disabled:opacity-40"><Trash2 className="h-4 w-4" /></button>
          <button type="button" onClick={onClose} aria-label="Close assistant" className="rounded-full p-1 hover:bg-white/15"><X className="h-5 w-5" /></button>
        </div>
      </header>
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-[#091629] p-4">
        <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-[var(--color-border-subtle)] p-3 text-xs leading-relaxed">
          {isHindi ? 'नमस्ते! अपने खर्च या बजट के बारे में पूछें।' : isMarathi ? 'नमस्कार! तुमच्या खर्चाबद्दल किंवा बजेटबद्दल विचारा.' : 'Hi! Ask me about your expenses or budget.'}
        </div>
        {chatMessages.map((item, index) => (
          <div key={index} className={item.role === 'user' ? 'ml-auto max-w-[90%] rounded-2xl rounded-tr-sm bg-[var(--color-primary)] p-3 text-xs leading-relaxed text-white' : 'max-w-[90%] rounded-2xl rounded-tl-sm bg-[var(--color-border-subtle)] p-3 text-xs leading-relaxed'}>{item.text}</div>
        ))}
        {pendingAction && (
          <div className="mx-auto w-full rounded-2xl border border-amber-300/40 bg-amber-400/10 p-3">
            <p className="text-[10px] font-bold uppercase tracking-wide text-amber-200">{isMarathi ? 'कृतीची पुष्टी' : isHindi ? 'कार्रवाई की पुष्टि' : 'Confirm action'}</p>
            <p className="mt-2 text-xs font-semibold text-white">{pendingAction.description}</p>
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={() => { setPendingAction(null); setChatMessages((previous) => [...previous, { role: 'assistant', text: isMarathi ? 'कृती रद्द केली.' : isHindi ? 'कार्रवाई रद्द की गई।' : 'Action cancelled.' }]); }} className="flex-1 rounded-xl border border-slate-500 px-3 py-2 text-xs font-semibold text-slate-200">{isMarathi ? 'रद्द' : isHindi ? 'रद्द करें' : 'Cancel'}</button>
              <button type="button" onClick={() => {
                let applied = true;
                if (pendingAction.type === 'add-transaction') onAddTransaction(pendingAction.transaction);
                else if (pendingAction.type === 'set-budget') onSetBudget(pendingAction.category, pendingAction.amountPaise);
                else applied = onDeleteLastTransaction();
                setChatMessages((previous) => [...previous, { role: 'assistant', text: applied ? (isMarathi ? 'Confirm केले. कृती अॅपमध्ये लागू केली.' : isHindi ? 'Confirm किया गया। कार्रवाई लागू की गई।' : 'Confirmed. The action was applied.') : (isMarathi ? 'डिलीट करण्यासाठी व्यवहार सापडला नाही.' : isHindi ? 'हटाने के लिए कोई लेनदेन नहीं मिला।' : 'No transaction was found to delete.') }]);
                setPendingAction(null);
              }} className="flex-1 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-bold text-white">{isMarathi ? 'Confirm करा' : 'Confirm'}</button>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
        {chatMessages.length === 0 && (
          <div className="space-y-2 pt-1">
            <p className="text-[10px] font-semibold text-[var(--color-text-muted)]">{isHindi ? 'सुझाए गए सवाल' : isMarathi ? 'सुचवलेले प्रश्न' : 'RECOMMENDED QUESTIONS'}</p>
            {suggestions.map((question) => <button key={question} type="button" onClick={() => sendQuestion(question)} className="block w-full rounded-xl border border-[var(--color-border)] px-3 py-2 text-left text-[11px] text-[var(--color-text-main)] hover:border-[var(--color-primary)]">{question}</button>)}
          </div>
        )}
      </div>
      <form onSubmit={(event) => { event.preventDefault(); sendQuestion(message); }} className="flex shrink-0 gap-2 border-t border-sky-400/20 bg-[#0c1b30] p-3">
        <input value={message} onChange={(event) => setMessage(event.target.value)} placeholder={isHindi ? 'अपना संदेश लिखें...' : isMarathi ? 'तुमचा संदेश लिहा...' : 'Type a message...'} className="min-w-0 flex-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-border-subtle)] px-3 py-3 text-sm text-[var(--color-text-main)] outline-none focus:border-[var(--color-primary)]" />
        <button type="submit" disabled={!message.trim()} aria-label="Send message" className="rounded-xl bg-[var(--color-primary)] p-3 text-white disabled:opacity-40"><Send className="h-4 w-4" /></button>
      </form>
      <p className="shrink-0 px-3 pb-2 text-[9px] text-[var(--color-text-muted)]">{isHindi ? 'लोकल स्मार्ट इंजन • ऐप डेटा' : isMarathi ? 'स्थानिक स्मार्ट इंजिन • ॲप डेटा' : 'Local smart engine • App data'}</p>
      {confirmClear && (
        <div className="absolute inset-0 z-20 flex items-end bg-black/45 p-3" role="presentation">
          <div className="w-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-xl" role="dialog" aria-modal="true" aria-labelledby="clear-chat-title">
            <h2 id="clear-chat-title" className="text-sm font-bold text-[var(--color-text-main)]">{isHindi ? 'चैट हिस्ट्री साफ़ करें?' : isMarathi ? 'चॅट इतिहास साफ करायचा?' : 'Clear chat history?'}</h2>
            <p className="mt-2 text-xs text-[var(--color-text-muted)]">{isHindi ? 'आपके लेन-देन सुरक्षित रहेंगे।' : isMarathi ? 'तुमचे व्यवहार सुरक्षित राहतील.' : 'Your transactions will stay safe.'}</p>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setConfirmClear(false)} className="rounded-xl border border-[var(--color-border)] px-4 py-2 text-xs font-semibold text-[var(--color-text-main)]">{isHindi ? 'रद्द करें' : isMarathi ? 'रद्द करा' : 'Cancel'}</button>
              <button type="button" onClick={clearChat} className="rounded-xl bg-[var(--color-expense)] px-4 py-2 text-xs font-semibold text-white">{isHindi ? 'साफ़ करें' : isMarathi ? 'चॅट साफ करा' : 'Clear chat'}</button>
            </div>
          </div>
        </div>
      )}
    </section>
    </Localized>
  );
};
