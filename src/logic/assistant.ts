import { Transaction } from '../utils/storage';

export type AssistantIntent = 'expense' | 'income' | 'balance' | 'budget' | 'top-category';
export type AssistantPeriod = 'today' | 'yesterday' | 'this-week' | 'last-week' | 'this-month' | 'last-month' | 'all-time';
export interface AssistantContext { intent: AssistantIntent; period: AssistantPeriod; }
interface DateRange { start: string; end: string; label: string; }

const toDateString = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return year + '-' + month + '-' + day;
};
const shiftDays = (date: Date, amount: number): Date => {
  const next = new Date(date);
  next.setDate(next.getDate() + amount);
  return next;
};
const getRange = (period: AssistantPeriod, now: Date = new Date(), monthStartDay = 1): DateRange => {
  const today = toDateString(now);
  const startDay = Math.max(1, Math.min(28, Math.floor(monthStartDay) || 1));
  if (period === 'all-time') return { start: '0000-01-01', end: '9999-12-31', label: 'all time' };
  if (period === 'today') return { start: today, end: today, label: 'today' };
  if (period === 'yesterday') {
    const yesterday = toDateString(shiftDays(now, -1));
    return { start: yesterday, end: yesterday, label: 'yesterday' };
  }
  if (period === 'this-week' || period === 'last-week') {
    const mondayOffset = (now.getDay() + 6) % 7;
    const thisMonday = shiftDays(now, -mondayOffset);
    const start = period === 'this-week' ? thisMonday : shiftDays(thisMonday, -7);
    const end = period === 'this-week' ? shiftDays(thisMonday, 6) : shiftDays(thisMonday, -1);
    return { start: toDateString(start), end: toDateString(end), label: period === 'this-week' ? 'this week' : 'last week' };
  }
  if (period === 'last-month' || period === 'this-month') {
    const start = new Date(now.getFullYear(), now.getMonth(), startDay);
    if (now.getDate() < startDay) start.setMonth(start.getMonth() - 1);
    if (period === 'last-month') start.setMonth(start.getMonth() - 1);
    const end = new Date(start.getFullYear(), start.getMonth() + 1, startDay - 1);
    return { start: toDateString(start), end: toDateString(end), label: period === 'last-month' ? 'last month' : 'this month' };
  }
  return { start: today, end: today, label: 'this month' };
};

const escapeRegex = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const hasWholeWord = (value: string, words: string[]): boolean => {
  if (!words.length) return false;
  const alternatives = words.map(escapeRegex).join('|');
  return new RegExp('(^|\\s)(' + alternatives + ')(\\s|$)', 'iu').test(value);
};
const detectPeriod = (value: string): AssistantPeriod | null => {
  if (hasWholeWord(value, ['all time', 'overall', 'ever', 'total history', 'since start', 'ekun', 'aajparyant', 'suruvatipasun'])) return 'all-time';
  if (hasWholeWord(value, ['yesterday', 'kal', 'kalcha', 'kalchi', 'kalche', 'beete din', 'guzra kal', 'कल'])) return 'yesterday';
  if (hasWholeWord(value, ['today', 'aaj', 'aajcha', 'aajchi', 'aajche', 'आज'])) return 'today';
  if (hasWholeWord(value, ['last week', 'previous week', 'pichle hafte', 'pichhle hafte', 'magchya athavdyat', 'gelya athavdyat', 'पिछले सप्ताह', 'पिछले हफ्ते', 'मागील आठवडा'])) return 'last-week';
  if (hasWholeWord(value, ['this week', 'current week', 'is hafte', 'ya athavdyat', 'ya athavdyacha', 'इस सप्ताह', 'इस हफ्ते', 'या आठवड्यात'])) return 'this-week';
  if (hasWholeWord(value, ['last month', 'previous month', 'pichle mahine', 'pichhle mahine', 'magchya mahinyat', 'gelya mahinyat', 'पिछले महीने', 'पिछले माह', 'मागील महीने', 'मागील महिन्यात'])) return 'last-month';
  if (hasWholeWord(value, ['this month', 'current month', 'is mahine', 'ya mahinyat', 'ya mahinyacha', 'इस महीने', 'इस माह', 'या महिन्यात', 'या महीने'])) return 'this-month';
  return null;
};
const detectIntent = (value: string): AssistantIntent | null => {
  if (hasWholeWord(value, ['budget', 'बजट', 'बजेट'])) return 'budget';
  if (hasWholeWord(value, ['income', 'earning', 'earned', 'salary', 'aamdani', 'utpann', 'utpanna', 'kamai', 'कमाई', 'आय', 'उत्पन्न'])) return 'income';
  if (hasWholeWord(value, ['balance', 'remaining', 'leftover', 'saving', 'savings', 'shillak', 'urlele', 'bachat', 'शेष', 'बैलेंस', 'बचत', 'शिल्लक'])) return 'balance';
  if (hasWholeWord(value, ['category', 'categories', 'highest', 'most', 'maximum', 'top', 'jasta', 'jast', 'sarvat', 'kuthe', 'kontya', 'konatya', 'sabse', 'zyada', 'adhik', 'ज्यादा', 'सबसे', 'श्रेणी'])) return 'top-category';
  if (hasWholeWord(value, ['expense', 'expenses', 'spent', 'spend', 'spending', 'kharch', 'kharcha', 'kharchaa', 'kharach', 'खर्च', 'व्यय'])) return 'expense';
  return null;
};
const hasUnsupportedAction = (value: string): boolean =>
  hasWholeWord(value, ['add', 'delete', 'remove', 'set', 'create', 'jodo', 'jod', 'add kara', 'जोड़ो', 'जोड़ो', 'हटाओ', 'हटाना', 'बनाओ', 'सेट']);

export type AssistantPendingAction =
  | { type: 'add-transaction'; transaction: Transaction; description: string }
  | { type: 'set-budget'; category: string; amountPaise: number; description: string }
  | { type: 'delete-last'; description: string };

const displayCategoryName = (category: string, language: 'en' | 'hi' | 'mr'): string => {
  if (language === 'en') return category;
  const hindi: Record<string, string> = { Food: 'भोजन', Transport: 'यातायात', Bills: 'बिल', Shopping: 'खरीदारी', Health: 'स्वास्थ्य', Education: 'शिक्षा', Rent: 'किराया', Entertainment: 'मनोरंजन', Salary: 'वेतन', Business: 'व्यवसाय', Gift: 'उपहार', Other: 'अन्य' };
  const marathi: Record<string, string> = { Food: 'अन्न', Transport: 'प्रवास', Bills: 'बिले', Shopping: 'खरेदी', Health: 'आरोग्य', Education: 'शिक्षण', Rent: 'भाडे', Entertainment: 'मनोरंजन', Salary: 'पगार', Business: 'व्यवसाय', Gift: 'भेट', Other: 'इतर' };
  const map = language === 'hi' ? hindi : marathi;
  return map[category] ?? category;
};

const normalizeForCommand = (value: string): string =>
  value.toLocaleLowerCase().replace(/[’']/g, '').replace(/[^\p{L}\p{M}\p{N}\s.-]/gu, ' ').replace(/\s+/g, ' ').trim();

export function parseAssistantCommand(
  input: string,
  expenseCategories: string[],
  incomeCategories: string[],
  currency = '₹',
  now: Date = new Date(),
  language: 'en' | 'hi' | 'mr' = 'en',
): AssistantPendingAction | null {
  const value = normalizeForCommand(input);
  if (/^(delete|remove)\s+(the\s+)?last\s+transaction$|^(शेवटचा व्यवहार डिलीट करा|शेवटचा व्यवहार हटवा|आखिरी लेनदेन हटाओ)$/iu.test(value)) {
    return { type: 'delete-last', description: language === 'hi' ? 'सबसे नया लेन-देन हटाएं' : language === 'mr' ? 'सर्वात अलीकडील व्यवहार हटवा' : 'Delete the most recent transaction' };
  }

  const budgetMatch = value.match(/^(?:set\s+budget|budget\s+set|बजेट\s+सेट|बजेट\s+ठेवा)\s+(.+?)\s+(\d+(?:\.\d{1,2})?)$/iu);
  if (budgetMatch) {
    const category = expenseCategories.find((item) => item.toLocaleLowerCase() === budgetMatch[1].trim().toLocaleLowerCase());
    const amount = Number(budgetMatch[2]);
    if (!category || !Number.isFinite(amount) || amount <= 0 || amount > 100000000) return null;
    return { type: 'set-budget', category, amountPaise: Math.round(amount * 100), description: language === 'hi' ? displayCategoryName(category, language) + ' का बजट ' + currency + amount.toLocaleString('en-IN') + ' सेट करें' : language === 'mr' ? displayCategoryName(category, language) + ' साठी ' + currency + amount.toLocaleString('en-IN') + ' बजेट सेट करा' : 'Set ' + category + ' budget to ' + currency + amount.toLocaleString('en-IN') };
  }

  const amountMatch = value.match(/^(?:(income|expense|add|जमा|उत्पन्न|खर्च|जोडा|नोट करा)\s+)?(\d+(?:\.\d{1,2})?)\s+(.+)$/iu);
  if (!amountMatch) return null;
  const command = (amountMatch[1] || '').toLocaleLowerCase();
  const amount = Number(amountMatch[2]);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 100000000) return null;
  let tail = amountMatch[3].trim();
  let date = toDateString(now);
  if (/(?:\s|^)(?:kal|yesterday|काल|कालचा|कालची|कल)$/iu.test(tail)) {
    date = toDateString(shiftDays(now, -1));
    tail = tail.replace(/(?:\s|^)(?:kal|yesterday|काल|कालचा|कालची|कल)$/iu, '').trim();
  }
  const isIncome = /^(income|जमा|उत्पन्न)$/iu.test(command);
  const isExpense = /^(expense|add|खर्च|जोडा|नोट करा)$/iu.test(command) || !isIncome;
  const categories = isIncome ? incomeCategories : expenseCategories;
  const aliases: Record<string, string[]> = {
    food: ['food', 'meal', 'restaurant'],
    transport: ['transport', 'petrol', 'fuel', 'travel', 'bus', 'taxi'],
    bills: ['bill', 'bills', 'electricity', 'recharge'],
    shopping: ['shopping', 'purchase'],
    health: ['health', 'medical', 'medicine'],
    education: ['education', 'school', 'college', 'books'],
    rent: ['rent', 'house rent'],
    entertainment: ['entertainment', 'movie', 'game'],
    salary: ['salary', 'pay'],
    business: ['business'],
    gift: ['gift', 'present'],
    other: ['other', 'miscellaneous'],
  };
  const category = categories.find((item) => item.toLocaleLowerCase() === tail.toLocaleLowerCase())
    ?? categories.find((item) => (aliases[item.toLocaleLowerCase()] || []).includes(tail.toLocaleLowerCase()))
    ?? categories.find((item) => (aliases[tail.toLocaleLowerCase()] || []).includes(item.toLocaleLowerCase()));
  if (!category || (!isIncome && !isExpense)) return null;
  const amountPaise = Math.round(amount * 100);
  if (!Number.isSafeInteger(amountPaise) || amountPaise <= 0) return null;
  const transaction: Transaction = {
    id: 'assistant-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8),
    type: isIncome ? 'income' : 'expense',
    amountPaise,
    category,
    date,
    note: '',
    method: 'Cash',
  };
  return { type: 'add-transaction', transaction, description: language === 'hi' ? (isIncome ? 'आय जोड़ें ' : 'खर्च जोड़ें ') + currency + amount.toLocaleString('en-IN') + ' · ' + displayCategoryName(category, language) + ' · ' + date : language === 'mr' ? (isIncome ? 'उत्पन्न जोडा ' : 'खर्च जोडा ') + currency + amount.toLocaleString('en-IN') + ' · ' + displayCategoryName(category, language) + ' · ' + date : (isIncome ? 'Add income ' : 'Add expense ') + currency + amount.toLocaleString('en-IN') + ' · ' + category + ' · ' + date };
}

const formatMoney = (paise: number, currency: string): string =>
  currency + (paise / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const sum = (items: Transaction[]): { income: number; expense: number } =>
  items.reduce((totals, item) => {
    if (item.type === 'income') totals.income += item.amountPaise;
    else totals.expense += item.amountPaise;
    return totals;
  }, { income: 0, expense: 0 });

export function answerMoneyQuestion(
  question: string,
  transactions: Transaction[],
  budgets: Record<string, number>,
  expenseCategories: string[],
  currency: string,
  language: 'en' | 'hi' | 'mr',
  previousContext?: AssistantContext | null,
  now: Date = new Date(),
  monthStartDay = 1,
): { answer: string; context: AssistantContext | null } {
  const isHindi = language === 'hi';
  const isMarathi = language === 'mr';
  const normalized = question.toLowerCase().replace(/[’']/g, '')
    .replace(/[^\p{L}\p{M}\p{N}\s-]/gu, ' ').replace(/\s+/g, ' ').trim();
  const detectedIntent = detectIntent(normalized);
  const detectedPeriod = detectPeriod(normalized);
  const greeting = hasWholeWord(normalized, ['hi', 'hello', 'hey', 'namaste', 'namaskar', 'नमस्ते', 'हेलो']);


  const allSelected = transactions.filter((item) => item.date >= getRange('this-month', now, monthStartDay).start && item.date <= getRange('this-month', now, monthStartDay).end);
  const monthExpense = allSelected.filter((item) => item.type === 'expense').reduce((total, item) => total + item.amountPaise, 0);
  const lastMonthRange = getRange('last-month', now, monthStartDay);
  const lastMonthItems = transactions.filter((item) => item.date >= lastMonthRange.start && item.date <= lastMonthRange.end);
  const lastMonthExpense = lastMonthItems.filter((item) => item.type === 'expense').reduce((total, item) => total + item.amountPaise, 0);
  if (hasWholeWord(normalized, ['recurring', 'repeat', 'recurring list', 'पुनरावर्ती', 'नियमित व्यवहार', 'आवर्ती'])) {
    const series = transactions.filter((item) => !item.recurrenceSourceId && (!!item.recurrenceRule || item.repeatMonthly));
    const answer = series.length ? series.map((item) => displayCategoryName(item.category, language) + ' · ' + formatMoney(item.amountPaise, currency) + ' (' + (isMarathi ? ({ daily: 'दररोज', weekly: 'दर आठवड्याला', biweekly: 'दर 2 आठवड्यांनी', monthly: 'दर महिन्याला', bimonthly: 'दर 2 महिन्यांनी', custom: 'कस्टम' } as Record<string, string>)[item.recurrenceRule?.frequency || 'monthly'] : isHindi ? ({ daily: 'रोज़ाना', weekly: 'साप्ताहिक', biweekly: 'हर 2 सप्ताह', monthly: 'मासिक', bimonthly: 'हर 2 महीने', custom: 'कस्टम' } as Record<string, string>)[item.recurrenceRule?.frequency || 'monthly'] : (item.recurrenceRule?.frequency || 'monthly')) + ')').join('\n') : (isMarathi ? 'कोणतेही पुनरावर्ती व्यवहार नाहीत.' : isHindi ? 'कोई recurring लेनदेन नहीं है।' : 'No recurring transactions found.');
    return { answer: (isMarathi ? 'पुनरावर्ती व्यवहार:\n' : isHindi ? 'दोहराए जाने वाले लेन-देन:\n' : 'Recurring transactions:\n') + answer, context: previousContext ?? null };
  }
  if (/(biggest|largest|highest)\s+(expense|spend)|सर्वात मोठा खर्च|मोठा खर्च/iu.test(normalized)) {
    const largest = allSelected.filter((item) => item.type === 'expense').sort((a,b) => b.amountPaise-a.amountPaise)[0];
    return { answer: largest ? (isMarathi ? 'या महिन्यातील सर्वात मोठा खर्च: ' : isHindi ? 'इस महीने का सबसे बड़ा खर्च: ' : 'Biggest expense this month: ') + displayCategoryName(largest.category, language) + ' · ' + formatMoney(largest.amountPaise, currency) + ' (' + largest.date + ')' : (isMarathi ? 'या महिन्यात खर्च नोंदलेला नाही.' : isHindi ? 'इस महीने कोई खर्च दर्ज नहीं है।' : 'No expenses recorded this month.'), context: previousContext ?? null };
  }
  if (/(top\s*3|three\s+(top|highest)|शीर्ष\s*3|टॉप\s*3|तीन प्रमुख)/iu.test(normalized)) {
    const totals = new Map<string, number>();
    allSelected.filter((item) => item.type === 'expense').forEach((item) => totals.set(item.category, (totals.get(item.category) || 0) + item.amountPaise));
    const ranked = [...totals.entries()].sort((a,b)=>b[1]-a[1]).slice(0,3);
    return { answer: ranked.length ? ranked.map(([category, amount], index) => (index+1)+'. '+displayCategoryName(category, language)+' · '+formatMoney(amount,currency)).join('\n') : (isMarathi ? 'या महिन्यात खर्च नाही.' : isHindi ? 'इस महीने कोई खर्च नहीं है।' : 'No expenses this month.'), context: previousContext ?? null };
  }
  if (/daily average|average per day|दररोजची सरासरी|रोजची सरासरी/iu.test(normalized)) {
    const monthRange = getRange('this-month', now, monthStartDay);
    const dayCount = Math.max(1, Math.floor((now.getTime() - new Date(monthRange.start + 'T00:00:00').getTime()) / 86400000) + 1);
    return { answer: (isMarathi ? 'या महिन्यातील दररोजचा सरासरी खर्च: ' : isHindi ? 'इस महीने का दैनिक औसत खर्च: ' : 'Daily average expense this month: ') + formatMoney(Math.round(monthExpense/dayCount), currency), context: previousContext ?? null };
  }
  if (/per.day.*budget|budget.*per.day|दररोज.*बजेट|रोज.*शिल्लक/iu.test(normalized)) {
    const totalBudget = Object.values(budgets).reduce((total, amount) => total + amount, 0);
    const remaining = Math.max(0, totalBudget - monthExpense);
    const cycleRange = getRange('this-month', now, monthStartDay);
    const daysLeft = Math.max(1, Math.floor((new Date(cycleRange.end + 'T00:00:00').getTime() - now.getTime()) / 86400000) + 1);
    return { answer: (isMarathi ? 'उरलेल्या बजेटनुसार दररोज वापरता येणारी रक्कम: ' : isHindi ? 'बचे हुए बजट के अनुसार रोज़ खर्च की जा सकने वाली राशि: ' : 'Suggested remaining daily budget: ') + formatMoney(Math.floor(remaining/daysLeft), currency) + ' (' + daysLeft + (isMarathi ? ' दिवस शिल्लक).' : isHindi ? ' दिन बाकी).' : ' days left).'), context: previousContext ?? null };
  }
  if (/compare.*last month|last month.*compare|मागील महिन्याशी तुलना|मागील महिन्याची तुलना/iu.test(normalized)) {
    const delta = monthExpense - lastMonthExpense;
    return { answer: (isMarathi ? 'या महिन्याचा खर्च: ' : isHindi ? 'इस महीने का खर्च: ' : 'This month expense: ') + formatMoney(monthExpense,currency) + ' · ' + (isMarathi ? 'मागील महिन्याचा खर्च: ' : isHindi ? 'पिछले महीने का खर्च: ' : 'Last month: ') + formatMoney(lastMonthExpense,currency) + ' · ' + (delta > 0 ? (isMarathi ? 'वाढ ' : isHindi ? 'बढ़ोतरी ' : 'Increase ') : (isMarathi ? 'कमी ' : isHindi ? 'कमी ' : 'Decrease ')) + formatMoney(Math.abs(delta),currency), context: previousContext ?? null };
  }

  if (hasUnsupportedAction(normalized)) {
    return {
      answer: isHindi ? 'मैं केवल आपके सवालों का जवाब दे सकता हूँ। नया डेटा जोड़ने के लिए ऐप का + बटन इस्तेमाल करें।' : isMarathi ? 'मी फक्त तुमच्या प्रश्नांची उत्तरे देऊ शकतो. नवीन माहिती जोडण्यासाठी ॲपमधील + बटण वापरा.' : 'I can only answer questions. Use the + button in the app to add new data.',
      context: previousContext ?? null,
    };
  }
  if (greeting && !detectedIntent) {
    return {
      answer: isHindi ? 'नमस्ते! आप खर्च, आय, बैलेंस, बजट या किसी अवधि के बारे में पूछ सकते हैं।' : isMarathi ? 'नमस्कार! तुम्ही खर्च, उत्पन्न, शिल्लक, बजेट किंवा एखाद्या कालावधीबद्दल विचारू शकता.' : 'Hello! Ask me about expenses, income, balance, budgets, or a time period.',
      context: previousContext ?? null,
    };
  }

  const mentionedCategory = expenseCategories.find((category) => {
    const normalizedCategory = category.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s-]/gu, ' ').replace(/\s+/g, ' ').trim();
    return normalizedCategory.length > 0 && hasWholeWord(normalized, [normalizedCategory]);
  });
  const intent: AssistantIntent | null = mentionedCategory ? 'expense' : detectedIntent ?? (detectedPeriod ? previousContext?.intent ?? null : null);
  const period = detectedPeriod ?? previousContext?.period ?? 'this-month';
  const range = getRange(period, now, monthStartDay);
  const periodLabel = isHindi ? ({ today: 'आज', yesterday: 'कल', 'this-week': 'इस सप्ताह', 'last-week': 'पिछले सप्ताह', 'this-month': 'इस महीने', 'last-month': 'पिछले महीने', 'all-time': 'अब तक' } as Record<AssistantPeriod, string>)[period] : isMarathi ? ({ today: 'आज', yesterday: 'काल', 'this-week': 'या आठवड्यात', 'last-week': 'मागील आठवड्यात', 'this-month': 'या महिन्यात', 'last-month': 'मागील महिन्यात', 'all-time': 'आजपर्यंत' } as Record<AssistantPeriod, string>)[period] : range.label;

  if (!intent) {
    return {
      answer: isHindi ? 'खर्च, आय, बैलेंस या बजट के बारे में पूछें।' : isMarathi ? 'खर्च, उत्पन्न, शिल्लक किंवा बजेट याबद्दल विचारा.' : 'Ask about expenses, income, balance, or budgets.',
      context: previousContext ?? null,
    };
  }

  const context: AssistantContext = { intent, period };
  if (mentionedCategory) {
    const categoryExpense = transactions
      .filter((item) => item.type === 'expense' && item.category.toLowerCase() === mentionedCategory.toLowerCase()
        && item.date >= range.start && item.date <= range.end)
      .reduce((total, item) => total + item.amountPaise, 0);
    return {
      answer: isHindi ? periodLabel + ' आपने ' + displayCategoryName(mentionedCategory, language) + ' पर ' + formatMoney(categoryExpense, currency) + ' खर्च किए।' : isMarathi ? periodLabel + ' ' + displayCategoryName(mentionedCategory, language) + ' वर तुमचा खर्च ' + formatMoney(categoryExpense, currency) + ' झाला.' : 'You spent ' + formatMoney(categoryExpense, currency) + ' on ' + mentionedCategory + ' ' + periodLabel + '.',
      context,
    };
  }

  if (intent === 'budget') {
    const monthRange = getRange('this-month', now, monthStartDay);
    const monthExpenses = transactions.filter((item) => item.type === 'expense' && item.date >= monthRange.start && item.date <= monthRange.end);
    const spentByCategory = new Map<string, number>();
    monthExpenses.forEach((item) => spentByCategory.set(item.category, (spentByCategory.get(item.category) ?? 0) + item.amountPaise));
    const configured = Object.entries(budgets);
    if (!configured.length) return { answer: isHindi ? 'इस महीने अभी कोई बजट सेट नहीं है।' : isMarathi ? 'या महिन्यासाठी अजून कोणतेही बजेट सेट केलेले नाही.' : 'No category budgets are set for this month yet.', context };
    const over = configured.filter(([category, limit]) => (spentByCategory.get(category) ?? 0) > limit);
    const near = configured.filter(([category, limit]) => {
      const spent = spentByCategory.get(category) ?? 0;
      return spent <= limit && limit > 0 && spent >= limit * 0.8;
    });
    const detail = configured.map(([category, limit]) => displayCategoryName(category, language) + ': ' + formatMoney(spentByCategory.get(category) ?? 0, currency) + ' / ' + formatMoney(limit, currency)).join('; ');
    const answer = isHindi ? (over.length ? 'इस महीने बजट से ऊपर: ' + over.map(([name]) => displayCategoryName(name, language)).join(', ') + '. ' : 'इस महीने कोई श्रेणी बजट से ऊपर नहीं है. ') + (near.length ? '80% से अधिक उपयोग: ' + near.map(([name]) => displayCategoryName(name, language)).join(', ') + '. ' : '') + 'विवरण: ' + detail : isMarathi ? (over.length ? 'या महिन्यात बजेटपेक्षा जास्त खर्च: ' + over.map(([name]) => name).join(', ') + '. ' : 'या महिन्यात कोणत्याही श्रेणीचे बजेट ओलांडलेले नाही. ') + (near.length ? '८०% पेक्षा जास्त वापर: ' + near.map(([name]) => name).join(', ') + '. ' : '') + 'तपशील: ' + detail : (over.length ? 'Over budget this month: ' + over.map(([name]) => name).join(', ') + '. ' : 'No category is over budget this month. ') + (near.length ? 'Near limit (80%+): ' + near.map(([name]) => name).join(', ') + '. ' : '') + 'Details: ' + detail;
    return { answer, context };
  }

  const selected = transactions.filter((item) => item.date >= range.start && item.date <= range.end);
  const totals = sum(selected);
  if (intent === 'expense') return {
    answer: isHindi ? periodLabel + ' आपका कुल खर्च ' + formatMoney(totals.expense, currency) + ' है।' : isMarathi ? periodLabel + ' तुमचा एकूण खर्च ' + formatMoney(totals.expense, currency) + ' आहे.' : 'Your total expenses for ' + periodLabel + ' are ' + formatMoney(totals.expense, currency) + '.',
    context,
  };
  if (intent === 'income') return {
    answer: isHindi ? periodLabel + ' आपकी कुल आय ' + formatMoney(totals.income, currency) + ' है।' : isMarathi ? periodLabel + ' तुमचे एकूण उत्पन्न ' + formatMoney(totals.income, currency) + ' आहे.' : 'Your total income for ' + periodLabel + ' is ' + formatMoney(totals.income, currency) + '.',
    context,
  };
  if (intent === 'balance') {
    const net = totals.income - totals.expense;
    return {
      answer: isHindi ? periodLabel + ' आपकी आय और खर्च का अंतर ' + formatMoney(net, currency) + ' है।' : isMarathi ? periodLabel + ' तुमचे उत्पन्न आणि खर्च यातील फरक ' + formatMoney(net, currency) + ' आहे.' : 'Your income minus expenses for ' + periodLabel + ' is ' + formatMoney(net, currency) + '.',
      context,
    };
  }
  const categoryTotals = new Map<string, number>();
  selected.filter((item) => item.type === 'expense').forEach((item) => categoryTotals.set(item.category, (categoryTotals.get(item.category) ?? 0) + item.amountPaise));
  const ranked = Array.from(categoryTotals.entries()).sort((a, b) => b[1] - a[1]);
  return {
    answer: ranked.length
      ? (isHindi ? periodLabel + ' सबसे ज्यादा खर्च ' + ranked[0][0] + ' में हुआ: ' + formatMoney(ranked[0][1], currency) + '।' : isMarathi ? periodLabel + ' सर्वाधिक खर्च ' + ranked[0][0] + ' या श्रेणीत झाला: ' + formatMoney(ranked[0][1], currency) + '.' : 'Your highest spending category for ' + periodLabel + ' is ' + ranked[0][0] + ' (' + formatMoney(ranked[0][1], currency) + ').')
      : (isHindi ? periodLabel + ' कोई खर्च दर्ज नहीं है।' : isMarathi ? periodLabel + ' कोणताही खर्च नोंदवलेला नाही.' : 'No expenses are recorded for ' + periodLabel + '.'),
    context,
  };
}
