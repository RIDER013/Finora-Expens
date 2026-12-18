import React from 'react';

type Language = 'en' | 'hi' | 'mr';

const words: Record<Exclude<Language, 'en'>, Record<string, string>> = {
  hi: {
    'Home':'होम','Activity':'गतिविधि','Budget':'बजट','Reports':'रिपोर्ट','Add transaction':'लेन-देन जोड़ें',
    'Total Balance':'कुल बैलेंस','TOTAL INCOME':'कुल आय','TOTAL EXPENSES':'कुल खर्च','Money received':'प्राप्त धन','Money spent':'खर्च किया गया धन',
    'Spending Overview':'खर्च का विवरण','View all ›':'सभी देखें ›','Recent Transactions':'हाल के लेन-देन','View All ›':'सभी देखें ›',
    'No expenses recorded this month.':'इस महीने कोई खर्च दर्ज नहीं है।','No transactions yet':'अभी तक कोई लेन-देन नहीं','No records yet':'अभी तक कोई रिकॉर्ड नहीं',
    'Your Reports':'आपकी रिपोर्ट','Report date range':'रिपोर्ट की तारीख सीमा','Choose custom dates':'कस्टम तारीखें चुनें','Use monthly cycle':'मासिक अवधि इस्तेमाल करें',
    'From':'से','To':'तक','Report Period':'रिपोर्ट अवधि','Total Income':'कुल आय','Total Expenses':'कुल खर्च',
    'Export PDF':'PDF निर्यात करें','Export CSV':'CSV निर्यात करें','Generating PDF...':'PDF बनाया जा रहा है...','Exporting CSV...':'CSV निर्यात हो रहा है...',
    '6-Month Income vs Expense Trend':'6 महीने की आय बनाम खर्च प्रवृत्ति','Income':'आय','Expense':'खर्च','Top 3 Spending Categories':'शीर्ष 3 खर्च श्रेणियां',
    'No expense data for this month.':'इस महीने खर्च का डेटा नहीं है।','Full Category Breakdown':'श्रेणी के अनुसार पूरा विवरण','Expenses':'खर्च','No records for this type in the selected month.':'चुने हुए महीने में इस प्रकार का कोई रिकॉर्ड नहीं है।',
    'Appearance & Preferences':'दिखावट और प्राथमिकताएं','PERSONALIZE':'व्यक्तिगत बनाएं','Your Name':'आपका नाम','Enter your name':'अपना नाम दर्ज करें',
    'Month starts on':'महीना शुरू होता है','Running balance in History':'इतिहास में रनिंग बैलेंस','Show balance after each transaction':'हर लेन-देन के बाद बैलेंस दिखाएं',
    'Theme Mode':'थीम मोड','Day (Light)':'लाइट','Dark':'डार्क','System':'सिस्टम','Currency':'मुद्रा','Number Grouping':'संख्या प्रारूप',
    'Indian (12,34,567.00)':'भारतीय (12,34,567.00)','International (1,234,567.00)':'अंतरराष्ट्रीय (1,234,567.00)','App Language':'ऐप की भाषा',
    'Manage Categories':'श्रेणियां प्रबंधित करें','New category name...':'नई श्रेणी का नाम...','Add':'जोड़ें','Expense Categories':'खर्च श्रेणियां','Income Categories':'आय श्रेणियां',
    'Backup & Restore':'बैकअप और पुनर्स्थापित करें','Data Backup & Restore':'डेटा बैकअप और पुनर्स्थापना','Export Backup':'बैकअप निर्यात करें','Restore JSON':'JSON पुनर्स्थापित करें',
    'Import Transactions CSV':'लेन-देन CSV आयात करें','Danger Zone':'खतरे का क्षेत्र','Clear All Data':'सारा डेटा मिटाएं','Privacy & About':'गोपनीयता और जानकारी',
    'Cancel':'रद्द करें','Save':'सहेजें','Delete':'हटाएं','Edit':'संपादित करें','Search':'खोजें','All':'सभी','Today':'आज','Yesterday':'कल',
    'Transactions':'लेन-देन','Transaction History':'लेन-देन इतिहास','Records':'रिकॉर्ड','Filter':'फ़िल्टर','Search transactions':'लेन-देन खोजें',
    'Date':'तारीख','Category':'श्रेणी','Amount':'राशि','Note':'नोट','Method':'तरीका','Type':'प्रकार','Save Transaction':'लेन-देन सहेजें',
    'Update Transaction':'लेन-देन अपडेट करें','Add Transaction':'लेन-देन जोड़ें','Select Category':'श्रेणी चुनें','Select Date':'तारीख चुनें',
    'Set Budget':'बजट सेट करें','Monthly Budget Amount':'मासिक बजट राशि','Edit Budget':'बजट संपादित करें','On track':'सही चल रहा है','Warning':'चेतावनी','Exceeded':'सीमा पार',
    'No budget set':'कोई बजट सेट नहीं','Assistant':'सहायक','Type a message...':'संदेश लिखें...','Send':'भेजें','Clear chat':'चैट साफ करें',
    'Confirm':'पुष्टि करें','Confirm Restore':'पुनर्स्थापना की पुष्टि करें','Import Transactions':'लेन-देन आयात करें','Clear All':'सब मिटाएं',
    'Last backup:':'अंतिम बैकअप:','Never':'कभी नहीं','Backup reminder: It has been 30 days or more since your last backup. Please export a backup.':'बैकअप रिमाइंडर: पिछले बैकअप को 30 दिन या अधिक हो गए हैं। कृपया बैकअप निर्यात करें।',
  },
  mr: {
    'Home':'मुख्यपृष्ठ','Activity':'व्यवहार','Budget':'बजेट','Reports':'अहवाल','Add transaction':'व्यवहार जोडा',
    'Total Balance':'एकूण शिल्लक','TOTAL INCOME':'एकूण उत्पन्न','TOTAL EXPENSES':'एकूण खर्च','Money received':'मिळालेले पैसे','Money spent':'खर्च झालेले पैसे',
    'Spending Overview':'खर्चाचा आढावा','View all ›':'सर्व पहा ›','Recent Transactions':'अलीकडील व्यवहार','View All ›':'सर्व पहा ›',
    'No expenses recorded this month.':'या महिन्यात खर्च नोंदवलेला नाही.','No transactions yet':'अजून व्यवहार नाहीत','No records yet':'अजून नोंदी नाहीत',
    'Your Reports':'तुमचे अहवाल','Report date range':'अहवालाची तारीख मर्यादा','Choose custom dates':'कस्टम तारखा निवडा','Use monthly cycle':'मासिक कालावधी वापरा',
    'From':'पासून','To':'पर्यंत','Report Period':'अहवाल कालावधी','Total Income':'एकूण उत्पन्न','Total Expenses':'एकूण खर्च',
    'Export PDF':'PDF निर्यात करा','Export CSV':'CSV निर्यात करा','Generating PDF...':'PDF तयार होत आहे...','Exporting CSV...':'CSV निर्यात होत आहे...',
    '6-Month Income vs Expense Trend':'६ महिन्यांचा उत्पन्न आणि खर्चाचा कल','Income':'उत्पन्न','Expense':'खर्च','Top 3 Spending Categories':'सर्वाधिक खर्चाच्या ३ श्रेणी',
    'No expense data for this month.':'या महिन्याचा खर्च डेटा उपलब्ध नाही.','Full Category Breakdown':'श्रेणीनुसार संपूर्ण तपशील','Expenses':'खर्च','No records for this type in the selected month.':'निवडलेल्या महिन्यात या प्रकारच्या नोंदी नाहीत.',
    'Appearance & Preferences':'दिसणे आणि प्राधान्ये','PERSONALIZE':'वैयक्तिक करा','Your Name':'तुमचे नाव','Enter your name':'तुमचे नाव लिहा',
    'Month starts on':'महिना सुरू होण्याचा दिवस','Running balance in History':'इतिहासात चालू शिल्लक','Show balance after each transaction':'प्रत्येक व्यवहारानंतर शिल्लक दाखवा',
    'Theme Mode':'थीम मोड','Day (Light)':'दिवसा (लाइट)','Dark':'डार्क','System':'सिस्टम','Currency':'चलन','Number Grouping':'संख्या पद्धत',
    'Indian (12,34,567.00)':'भारतीय (12,34,567.00)','International (1,234,567.00)':'आंतरराष्ट्रीय (1,234,567.00)','App Language':'अॅपची भाषा',
    'Manage Categories':'श्रेणी व्यवस्थापन','New category name...':'नवीन श्रेणीचे नाव...','Add':'जोडा','Expense Categories':'खर्चाच्या श्रेणी','Income Categories':'उत्पन्नाच्या श्रेणी',
    'Backup & Restore':'बॅकअप आणि पुनर्संचयित','Data Backup & Restore':'डेटाचा बॅकअप आणि पुनर्संचयित','Export Backup':'बॅकअप निर्यात करा','Restore JSON':'JSON पुनर्संचयित करा',
    'Import Transactions CSV':'CSV व्यवहार आयात करा','Danger Zone':'धोक्याचा विभाग','Clear All Data':'सर्व डेटा पुसून टाका','Privacy & About':'गोपनीयता आणि माहिती',
    'Cancel':'रद्द करा','Save':'जतन करा','Delete':'हटवा','Edit':'संपादित करा','Search':'शोधा','All':'सर्व','Today':'आज','Yesterday':'काल',
    'Transactions':'व्यवहार','Transaction History':'व्यवहार इतिहास','Records':'नोंदी','Filter':'फिल्टर','Search transactions':'व्यवहार शोधा',
    'Date':'तारीख','Category':'श्रेणी','Amount':'रक्कम','Note':'नोंद','Method':'पद्धत','Type':'प्रकार','Save Transaction':'व्यवहार जतन करा',
    'Update Transaction':'व्यवहार अपडेट करा','Add Transaction':'व्यवहार जोडा','Select Category':'श्रेणी निवडा','Select Date':'तारीख निवडा',
    'Set Budget':'बजेट सेट करा','Monthly Budget Amount':'मासिक बजेट रक्कम','Edit Budget':'बजेट संपादित करा','On track':'योग्य स्थितीत','Warning':'सूचना','Exceeded':'मर्यादा ओलांडली',
    'No budget set':'बजेट सेट केलेले नाही','Assistant':'सहाय्यक','Type a message...':'संदेश लिहा...','Send':'पाठवा','Clear chat':'चॅट साफ करा',
    'Confirm':'पुष्टी करा','Confirm Restore':'पुनर्संचयित करण्याची पुष्टी करा','Import Transactions':'व्यवहार आयात करा','Clear All':'सर्व पुसून टाका',
    'Last backup:':'शेवटचा बॅकअप:','Never':'कधीच नाही','Backup reminder: It has been 30 days or more since your last backup. Please export a backup.':'बॅकअप सूचना: शेवटच्या बॅकअपला ३० किंवा अधिक दिवस झाले आहेत. कृपया बॅकअप निर्यात करा.',
  },
};

function translateText(text: string, language: Language): string {
  if (language === 'en') return text;
  const dictionary = words[language];
  const trimmed = text.trim();
  if (!trimmed) return text;
  const translated = dictionary[trimmed];
  if (translated) return text.replace(trimmed, translated);
  return text;
}

function localizeNode(node: React.ReactNode, language: Language): React.ReactNode {
  if (typeof node === 'string') return translateText(node, language);
  if (Array.isArray(node)) return node.map((child, index) => <React.Fragment key={index}>{localizeNode(child, language)}</React.Fragment>);
  if (!React.isValidElement(node)) return node;
  const element = node as React.ReactElement<any>;
  const props: Record<string, any> = { ...element.props };
  if (props.children !== undefined) props.children = localizeNode(props.children as React.ReactNode, language);
  for (const key of ['placeholder', 'title', 'aria-label']) {
    if (typeof props[key] === 'string') props[key] = translateText(props[key] as string, language);
  }
  return React.cloneElement(element, props);
}

export const Localized: React.FC<{ language: Language; children: React.ReactNode }> = ({ language, children }) => (
  <>{localizeNode(children, language)}</>
);
