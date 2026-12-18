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


Object.assign(words.hi, {
  'Track your Mony':'अपना पैसा ट्रैक करें','Hello':'नमस्ते','Settings':'सेटिंग्स','Previous month':'पिछला महीना','Next month':'अगला महीना',
  'spent':'खर्च हुआ','Showing':'दिखा रहे हैं','transactions':'लेन-देन','Income':'आय','Expenses':'खर्च','Category total':'श्रेणी का कुल',
  'matching record':'मिलता-जुलता रिकॉर्ड','No transactions found':'कोई लेन-देन नहीं मिला','Try adjusting your search or filters.':'अपनी खोज या फ़िल्टर बदलकर देखें।',
  'Recurring':'आवर्ती','Balance:':'शेष राशि:','Edit transaction':'लेन-देन संपादित करें','Delete transaction':'लेन-देन हटाएं',
  'Delete Transaction':'लेन-देन हटाएं','Close':'बंद करें','Keep':'रखें','Delete only this':'केवल इसे हटाएं','This & future':'यह और आगे के लेन-देन',
  'RIDER • MONEY ACTIVITY':'RIDER • पैसों का हिसाब','Search, filter and manage every transaction.':'हर लेन-देन खोजें, फ़िल्टर करें और प्रबंधित करें।',
  'Search note, category, method, date or amount...':'नोट, श्रेणी, तरीका, तारीख या राशि खोजें...',
  'All':'सभी','Today':'आज','Yesterday':'कल','Date':'तारीख','Payment Method':'भुगतान का तरीका','Choose Category':'श्रेणी चुनें',
  'Enter Amount':'राशि दर्ज करें','Expense':'खर्च','Add note (optional)...':'नोट जोड़ें (वैकल्पिक)...','Repeat transaction':'लेन-देन दोहराएं',
  'Does not repeat':'दोहराएं नहीं','Daily':'रोज़ाना','Weekly':'साप्ताहिक','Every 2 weeks':'हर 2 सप्ताह','Monthly':'मासिक','Every 2 months':'हर 2 महीने',
  'Custom interval':'कस्टम अंतराल','Repeat every (1–365 days)':'हर (1–365 दिन) में दोहराएं','Edit Transaction':'लेन-देन संपादित करें',
  'Please enter an amount.':'कृपया राशि दर्ज करें।','Amount must be greater than 0.':'राशि 0 से अधिक होनी चाहिए।','Amount can have at most 2 decimal places.':'राशि में अधिकतम 2 दशमलव अंक हो सकते हैं।',
  'Overall Budget':'कुल बजट','used':'इस्तेमाल हुआ','Budget Alerts':'बजट अलर्ट','budget exceeded':'बजट सीमा पार','80% or more used':'80% या अधिक इस्तेमाल हुआ',
  'Category Budgets':'श्रेणी के बजट','Edit':'संपादित करें','Set':'सेट करें','Exceeded':'सीमा पार','Warning':'चेतावनी','On track':'सही स्थिति में',
  'Set Budget':'बजट सेट करें','Monthly Budget Amount':'मासिक बजट राशि','Cancel':'रद्द करें','Save Budget':'बजट सहेजें',
  'RIDER • PERSONALIZE':'RIDER • व्यक्तिगत बनाएं','Settings & Preferences':'सेटिंग्स और प्राथमिकताएं','Make the app work the way you like.':'ऐप को अपनी पसंद के अनुसार बनाएं।',
  'Personal finance dashboard':'व्यक्तिगत वित्त डैशबोर्ड','LOCAL & PRIVATE':'डिवाइस पर सुरक्षित','Saved transactions':'सहेजे गए लेन-देन','Your categories':'आपकी श्रेणियां',
  'Month starts on':'महीना शुरू होने का दिन','Show running balance in transaction history':'लेन-देन इतिहास में शेष राशि दिखाएं',
  'Manage Categories':'श्रेणियां प्रबंधित करें','New category name...':'नई श्रेणी का नाम...','Expense Categories':'खर्च की श्रेणियां','Income Categories':'आय की श्रेणियां',
  'Rename expense category':'खर्च श्रेणी का नाम बदलें','Rename income category':'आय श्रेणी का नाम बदलें','Save category':'श्रेणी सहेजें','Edit category':'श्रेणी संपादित करें','Delete category':'श्रेणी हटाएं',
  'Data Backup & Restore':'डेटा बैकअप और पुनर्स्थापना','Export your complete transaction history and budgets to JSON, or restore from a backup file.':'अपने सभी लेन-देन और बजट का JSON बैकअप बनाएं या बैकअप फ़ाइल से पुनर्स्थापित करें।',
  'Export Backup':'बैकअप निर्यात करें','Restore JSON':'JSON पुनर्स्थापित करें','Import Transactions CSV':'लेन-देन CSV आयात करें','Danger Zone':'खतरे का क्षेत्र',
  'Permanently erase all transactions, categories, and settings from device storage.':'डिवाइस से सभी लेन-देन, श्रेणियां और सेटिंग्स हमेशा के लिए मिटाएं।',
  'Clear All Data':'सारा डेटा मिटाएं','Privacy & About':'गोपनीयता और जानकारी','operates 100% locally on your device. No permissions required, no cloud syncing, and zero telemetry. All your financial data stays strictly on your device.':'पूरी तरह आपके डिवाइस पर काम करता है। किसी अनुमति, क्लाउड सिंक या ट्रैकिंग की जरूरत नहीं। आपका वित्तीय डेटा केवल आपके डिवाइस पर रहता है।',
  'Clear All Data?':'सारा डेटा मिटाएं?','Restore Backup?':'बैकअप पुनर्स्थापित करें?','Import CSV Transactions?':'CSV लेन-देन आयात करें?',
  'This will permanently delete all your transactions and budgets. This action cannot be undone.':'इससे आपके सभी लेन-देन और बजट हमेशा के लिए हट जाएंगे। इसे वापस नहीं किया जा सकता।',
  'This will replace your current data with the backup file contents. Are you sure you want to proceed?':'इससे आपका मौजूदा डेटा बैकअप फ़ाइल से बदल जाएगा। क्या आप आगे बढ़ना चाहते हैं?',
  'Confirm Restore':'पुनर्स्थापना की पुष्टि करें','Import Transactions':'लेन-देन आयात करें','Clear All':'सब मिटाएं',
  'Budget':'बजट','Reports':'रिपोर्ट','Activity':'गतिविधि','Add':'जोड़ें','Save':'सहेजें','Delete':'हटाएं','Search':'खोजें',
  'Report date range':'रिपोर्ट की तारीख सीमा','Choose custom dates':'कस्टम तारीखें चुनें','Use monthly cycle':'मासिक अवधि इस्तेमाल करें',
  'Report Period':'रिपोर्ट अवधि','Export PDF':'PDF निर्यात करें','Export CSV':'CSV निर्यात करें','Generating PDF...':'PDF बनाया जा रहा है...','Exporting CSV...':'CSV निर्यात हो रहा है...',
  '6-Month Income vs Expense Trend':'6 महीने की आय और खर्च का रुझान','Top 3 Spending Categories':'सबसे अधिक खर्च वाली 3 श्रेणियां',
  'No expense data for this month.':'इस महीने खर्च का डेटा नहीं है।','Full Category Breakdown':'श्रेणी के अनुसार पूरा विवरण','No records for this type in the selected month.':'चुने हुए महीने में इस प्रकार का कोई रिकॉर्ड नहीं है।',
  'of total expenses':'कुल खर्च में से','Breakdown transaction type':'लेन-देन का प्रकार','No expenses recorded this month.':'इस महीने कोई खर्च दर्ज नहीं है।',
  'Backup reminder: It has been 30 days or more since your last backup. Please export a backup.':'बैकअप सूचना: पिछले बैकअप को 30 या अधिक दिन हो गए हैं। कृपया बैकअप निर्यात करें।',
});
Object.assign(words.mr, {
  'Track your Mony':'तुमचे पैसे ट्रॅक करा','Hello':'नमस्कार','Settings':'सेटिंग्ज','Previous month':'मागील महिना','Next month':'पुढील महिना',
  'spent':'खर्च झाला','Showing':'दाखवत आहे','transactions':'व्यवहार','Income':'उत्पन्न','Expenses':'खर्च','Category total':'श्रेणीची एकूण रक्कम',
  'matching record':'जुळणारी नोंद','No transactions found':'व्यवहार सापडले नाहीत','Try adjusting your search or filters.':'तुमचा शोध किंवा फिल्टर बदलून पाहा.',
  'Recurring':'पुनरावर्ती','Balance:':'शिल्लक:','Edit transaction':'व्यवहार संपादित करा','Delete transaction':'व्यवहार हटवा',
  'Delete Transaction':'व्यवहार हटवा','Close':'बंद करा','Keep':'ठेवा','Delete only this':'फक्त हाच हटवा','This & future':'हा आणि पुढील व्यवहार',
  'RIDER • MONEY ACTIVITY':'RIDER • पैशांचा व्यवहार','Search, filter and manage every transaction.':'प्रत्येक व्यवहार शोधा, फिल्टर करा आणि व्यवस्थापित करा.',
  'Search note, category, method, date or amount...':'नोंद, श्रेणी, पद्धत, तारीख किंवा रक्कम शोधा...',
  'All':'सर्व','Today':'आज','Yesterday':'काल','Date':'तारीख','Payment Method':'पेमेंटची पद्धत','Choose Category':'श्रेणी निवडा',
  'Enter Amount':'रक्कम भरा','Expense':'खर्च','Add note (optional)...':'नोंद जोडा (ऐच्छिक)...','Repeat transaction':'व्यवहार पुन्हा करा',
  'Does not repeat':'पुन्हा करू नका','Daily':'दररोज','Weekly':'दर आठवड्याला','Every 2 weeks':'दर 2 आठवड्यांनी','Monthly':'दर महिन्याला','Every 2 months':'दर 2 महिन्यांनी',
  'Custom interval':'कस्टम अंतर','Repeat every (1–365 days)':'दर (1–365 दिवसांनी) पुन्हा करा','Edit Transaction':'व्यवहार संपादित करा',
  'Please enter an amount.':'कृपया रक्कम भरा.','Amount must be greater than 0.':'रक्कम 0 पेक्षा जास्त असावी.','Amount can have at most 2 decimal places.':'रक्कमेत जास्तीत जास्त 2 दशांश अंक असू शकतात.',
  'Overall Budget':'एकूण बजेट','used':'वापरले','Budget Alerts':'बजेट सूचना','budget exceeded':'बजेट मर्यादा ओलांडली','80% or more used':'80% किंवा अधिक वापरले',
  'Category Budgets':'श्रेणीनुसार बजेट','Edit':'संपादित करा','Set':'सेट करा','Exceeded':'मर्यादा ओलांडली','Warning':'सूचना','On track':'योग्य स्थितीत',
  'Set Budget':'बजेट सेट करा','Monthly Budget Amount':'मासिक बजेट रक्कम','Cancel':'रद्द करा','Save Budget':'बजेट जतन करा',
  'RIDER • PERSONALIZE':'RIDER • वैयक्तिक सेटिंग्ज','Settings & Preferences':'सेटिंग्ज आणि प्राधान्ये','Make the app work the way you like.':'ॲप तुमच्या आवडीनुसार वापरा.',
  'Personal finance dashboard':'वैयक्तिक आर्थिक डॅशबोर्ड','LOCAL & PRIVATE':'डिव्हाइसवर सुरक्षित','Saved transactions':'जतन केलेले व्यवहार','Your categories':'तुमच्या श्रेणी',
  'Month starts on':'महिना सुरू होण्याचा दिवस','Show running balance in transaction history':'व्यवहार इतिहासात शिल्लक दाखवा',
  'Manage Categories':'श्रेणी व्यवस्थापन','New category name...':'नवीन श्रेणीचे नाव...','Expense Categories':'खर्चाच्या श्रेणी','Income Categories':'उत्पन्नाच्या श्रेणी',
  'Rename expense category':'खर्चाच्या श्रेणीचे नाव बदला','Rename income category':'उत्पन्नाच्या श्रेणीचे नाव बदला','Save category':'श्रेणी जतन करा','Edit category':'श्रेणी संपादित करा','Delete category':'श्रेणी हटवा',
  'Data Backup & Restore':'डेटाचा बॅकअप आणि पुनर्संचयित','Export your complete transaction history and budgets to JSON, or restore from a backup file.':'तुमच्या सर्व व्यवहारांचा आणि बजेटचा JSON बॅकअप घ्या किंवा बॅकअप फाइलमधून पुनर्संचयित करा.',
  'Export Backup':'बॅकअप निर्यात करा','Restore JSON':'JSON पुनर्संचयित करा','Import Transactions CSV':'CSV व्यवहार आयात करा','Danger Zone':'धोक्याचा विभाग',
  'Permanently erase all transactions, categories, and settings from device storage.':'डिव्हाइसवरील सर्व व्यवहार, श्रेणी आणि सेटिंग्ज कायमच्या पुसून टाका.',
  'Clear All Data':'सर्व डेटा पुसून टाका','Privacy & About':'गोपनीयता आणि माहिती','operates 100% locally on your device. No permissions required, no cloud syncing, and zero telemetry. All your financial data stays strictly on your device.':'पूर्णपणे तुमच्या डिव्हाइसवर चालते. कोणत्याही परवानगीची, क्लाउड सिंकची किंवा ट्रॅकिंगची गरज नाही. तुमचा आर्थिक डेटा फक्त तुमच्या डिव्हाइसवर राहतो.',
  'Clear All Data?':'सर्व डेटा पुसून टाकायचा?','Restore Backup?':'बॅकअप पुनर्संचयित करायचा?','Import CSV Transactions?':'CSV व्यवहार आयात करायचे?',
  'This will permanently delete all your transactions and budgets. This action cannot be undone.':'यामुळे तुमचे सर्व व्यवहार आणि बजेट कायमचे हटवले जातील. ही कृती पूर्ववत करता येणार नाही.',
  'This will replace your current data with the backup file contents. Are you sure you want to proceed?':'यामुळे सध्याचा डेटा बॅकअप फाइलमधील डेटाने बदलला जाईल. तुम्हाला पुढे जायचे आहे का?',
  'Confirm Restore':'पुनर्संचयित करण्याची पुष्टी','Import Transactions':'व्यवहार आयात करा','Clear All':'सर्व पुसून टाका',
  'Budget':'बजेट','Reports':'अहवाल','Activity':'व्यवहार','Add':'जोडा','Save':'जतन करा','Delete':'हटवा','Search':'शोधा',
  'Report date range':'अहवालाची तारीख मर्यादा','Choose custom dates':'कस्टम तारखा निवडा','Use monthly cycle':'मासिक कालावधी वापरा',
  'Report Period':'अहवाल कालावधी','Export PDF':'PDF निर्यात करा','Export CSV':'CSV निर्यात करा','Generating PDF...':'PDF तयार होत आहे...','Exporting CSV...':'CSV निर्यात होत आहे...',
  '6-Month Income vs Expense Trend':'6 महिन्यांचा उत्पन्न आणि खर्चाचा कल','Top 3 Spending Categories':'सर्वाधिक खर्चाच्या 3 श्रेणी',
  'No expense data for this month.':'या महिन्याचा खर्च डेटा उपलब्ध नाही.','Full Category Breakdown':'श्रेणीनुसार संपूर्ण तपशील','No records for this type in the selected month.':'निवडलेल्या महिन्यात या प्रकारच्या नोंदी नाहीत.',
  'of total expenses':'एकूण खर्चापैकी','Breakdown transaction type':'व्यवहाराचा प्रकार','No expenses recorded this month.':'या महिन्यात खर्च नोंदवलेला नाही.',
  'Backup reminder: It has been 30 days or more since your last backup. Please export a backup.':'बॅकअप सूचना: शेवटच्या बॅकअपला 30 किंवा अधिक दिवस झाले आहेत. कृपया बॅकअप निर्यात करा.',
});


Object.assign(words.hi, {
  'All Types':'सभी प्रकार','All Categories':'सभी श्रेणियां','Choose whether to delete only this occurrence or stop the recurring series. This action cannot be undone.':'चुनें कि केवल यह व्यवहार हटाना है या पूरी पुनरावृत्ति रोकनी है। यह कार्रवाई पूर्ववत नहीं की जा सकती।',
  'Delete series':'पूरी श्रृंखला हटाएं','Add transaction':'लेन-देन जोड़ें','Custom interval (days)':'कस्टम अंतराल (दिन)','Due transactions are added automatically when you open the app. Duplicate dates are checked.':'ऐप खोलने पर देय व्यवहार अपने आप जोड़े जाते हैं। एक ही तारीख की दोहराई गई नोंद रोकी जाती है।',
  '✦ Expense':'✦ खर्च','● Income':'● आय','Understand income, expenses and spending trends.':'आय, खर्च और खर्च के रुझान समझें।','RIDER • FINANCIAL INSIGHTS':'RIDER • वित्तीय जानकारी',
  'Your Reports':'आपकी रिपोर्ट','From':'से','To':'तक','Previous Month':'पिछला महीना','Next Month':'अगला महीना',
  'Day (Light)':'दिन (लाइट)','Dark':'डार्क','System':'सिस्टम','English':'अंग्रेज़ी','Hindi':'हिंदी','Marathi':'मराठी',
  'LOCAL & PRIVATE':'डिवाइस पर सुरक्षित','Personal finance dashboard':'व्यक्तिगत वित्त डैशबोर्ड','Saved transactions':'सहेजे गए लेन-देन','Your categories':'आपकी श्रेणियां',
  'Cash':'नकद','Card':'कार्ड','Bank':'बैंक','Food':'भोजन','Transport':'यातायात','Bills':'बिल','Shopping':'खरीदारी','Health':'स्वास्थ्य','Education':'शिक्षा','Rent':'किराया','Entertainment':'मनोरंजन','Salary':'वेतन','Business':'व्यवसाय','Gift':'उपहार','Other':'अन्य',
  'income':'आय','expense':'खर्च','RIDER • PERSONALIZE':'RIDER • व्यक्तिगत बनाएं',
  'Settings & Preferences':'सेटिंग्स और प्राथमिकताएं','Appearance & Preferences':'दिखावट और प्राथमिकताएं','Theme Mode':'थीम मोड','Currency':'मुद्रा','Number Grouping':'संख्या प्रारूप','App Language':'ऐप की भाषा',
  'Indian (12,34,567.00)':'भारतीय (12,34,567.00)','International (1,234,567.00)':'अंतरराष्ट्रीय (1,234,567.00)',
  'Privacy & About':'गोपनीयता और जानकारी','Track your Mony v1.0.0':'अपना पैसा ट्रैक करें v1.0.0',
});
Object.assign(words.mr, {
  'All Types':'सर्व प्रकार','All Categories':'सर्व श्रेणी','Choose whether to delete only this occurrence or stop the recurring series. This action cannot be undone.':'फक्त हा व्यवहार हटवायचा की संपूर्ण पुनरावृत्ती थांबवायची ते निवडा. ही कृती पूर्ववत करता येणार नाही.',
  'Delete series':'संपूर्ण मालिका हटवा','Add transaction':'व्यवहार जोडा','Custom interval (days)':'कस्टम अंतर (दिवस)','Due transactions are added automatically when you open the app. Duplicate dates are checked.':'ॲप उघडल्यावर देय व्यवहार आपोआप जोडले जातात. एकाच तारखेची पुनरावृत्ती तपासली जाते.',
  '✦ Expense':'✦ खर्च','● Income':'● उत्पन्न','Understand income, expenses and spending trends.':'उत्पन्न, खर्च आणि खर्चाचे कल समजून घ्या.','RIDER • FINANCIAL INSIGHTS':'RIDER • आर्थिक माहिती',
  'Your Reports':'तुमचे अहवाल','From':'पासून','To':'पर्यंत','Previous Month':'मागील महिना','Next Month':'पुढील महिना',
  'Day (Light)':'दिवस (लाइट)','Dark':'डार्क','System':'सिस्टम','English':'इंग्रजी','Hindi':'हिंदी','Marathi':'मराठी',
  'LOCAL & PRIVATE':'डिव्हाइसवर सुरक्षित','Personal finance dashboard':'वैयक्तिक आर्थिक डॅशबोर्ड','Saved transactions':'जतन केलेले व्यवहार','Your categories':'तुमच्या श्रेणी',
  'Cash':'रोख','Card':'कार्ड','Bank':'बँक','Food':'अन्न','Transport':'प्रवास','Bills':'बिले','Shopping':'खरेदी','Health':'आरोग्य','Education':'शिक्षण','Rent':'भाडे','Entertainment':'मनोरंजन','Salary':'पगार','Business':'व्यवसाय','Gift':'भेट','Other':'इतर',
  'income':'उत्पन्न','expense':'खर्च','RIDER • PERSONALIZE':'RIDER • वैयक्तिक सेटिंग्ज',
  'Settings & Preferences':'सेटिंग्ज आणि प्राधान्ये','Appearance & Preferences':'दिसणे आणि प्राधान्ये','Theme Mode':'थीम मोड','Currency':'चलन','Number Grouping':'संख्या पद्धत','App Language':'ॲपची भाषा',
  'Indian (12,34,567.00)':'भारतीय (12,34,567.00)','International (1,234,567.00)':'आंतरराष्ट्रीय (1,234,567.00)',
  'Privacy & About':'गोपनीयता आणि माहिती','Track your Mony v1.0.0':'तुमचे पैसे ट्रॅक करा v1.0.0',
});


Object.assign(words.hi, {
  'Enter a unique category name.':'श्रेणी का अलग नाम दर्ज करें।','Category updated.':'श्रेणी अपडेट हो गई।','Could not read CSV file.':'CSV फ़ाइल पढ़ी नहीं जा सकी।','Data restored successfully!':'डेटा सफलतापूर्वक पुनर्स्थापित हुआ!',
  'Could not save changes on this device. Check available storage and try again.':'इस डिवाइस पर बदलाव सहेजे नहीं जा सके। उपलब्ध स्टोरेज जांचें और फिर प्रयास करें।',
  'Enter your name':'अपना नाम दर्ज करें','Show running balance in transaction history':'लेन-देन इतिहास में रनिंग बैलेंस दिखाएं','Rename expense category':'खर्च श्रेणी का नाम बदलें','Rename income category':'आय श्रेणी का नाम बदलें',
  'Filter by category':'श्रेणी के अनुसार फ़िल्टर करें','Edit transaction':'लेन-देन संपादित करें','Delete transaction':'लेन-देन हटाएं','Go back':'वापस जाएं','Close assistant':'सहायक बंद करें','Send message':'संदेश भेजें',
  'Assistant chat':'सहायक चैट','Review and confirm below. Nothing is saved without your approval.':'नीचे जांचकर पुष्टि करें। आपकी अनुमति के बिना कुछ भी सेव नहीं होगा।',
  'Hi! Ask me about your expenses or budget.':'नमस्ते! अपने खर्च या बजट के बारे में पूछें।','Confirm action':'कार्रवाई की पुष्टि करें','Action cancelled.':'कार्रवाई रद्द कर दी गई।',
  'Confirmed. The action was applied.':'पुष्टि हो गई। कार्रवाई लागू कर दी गई।','No transaction was found to delete.':'हटाने के लिए कोई लेन-देन नहीं मिला।','RECOMMENDED QUESTIONS':'सुझाए गए सवाल',
  'Type a message...':'संदेश लिखें...','Local smart engine • App data':'स्थानीय स्मार्ट इंजन • ऐप डेटा','Clear chat history?':'चैट इतिहास साफ़ करें?',
  'Your transactions will stay safe.':'आपके लेन-देन सुरक्षित रहेंगे।','Send message':'संदेश भेजें','Close assistant':'सहायक बंद करें',
  '₹ — INR (Indian Rupee)':'₹ — INR (भारतीय रुपया)','$ — USD (US Dollar)':'$ — USD (अमेरिकी डॉलर)','€ — EUR (Euro)':'€ — EUR (यूरो)','£ — GBP (British Pound)':'£ — GBP (ब्रिटिश पाउंड)',
  '¥ — JPY (Japanese Yen)':'¥ — JPY (जापानी येन)','د.إ — AED (UAE Dirham)':'د.إ — AED (यूएई दिरहम)','C$ — CAD (Canadian Dollar)':'C$ — CAD (कनाडाई डॉलर)',
  'A$ — AUD (Australian Dollar)':'A$ — AUD (ऑस्ट्रेलियाई डॉलर)','CHF — Swiss Franc':'CHF — स्विस फ़्रैंक','S$ — SGD (Singapore Dollar)':'S$ — SGD (सिंगापुर डॉलर)',
  'English':'अंग्रेज़ी','Hindi':'हिंदी','Marathi':'मराठी',
});
Object.assign(words.mr, {
  'Enter a unique category name.':'श्रेणीचे वेगळे नाव लिहा.','Category updated.':'श्रेणी अपडेट झाली.','Could not read CSV file.':'CSV फाइल वाचता आली नाही.','Data restored successfully!':'डेटा यशस्वीपणे पुनर्संचयित झाला!',
  'Could not save changes on this device. Check available storage and try again.':'या डिव्हाइसवर बदल जतन करता आले नाहीत. उपलब्ध स्टोरेज तपासून पुन्हा प्रयत्न करा.',
  'Enter your name':'तुमचे नाव लिहा','Show running balance in transaction history':'व्यवहार इतिहासात चालू शिल्लक दाखवा','Rename expense category':'खर्चाच्या श्रेणीचे नाव बदला','Rename income category':'उत्पन्नाच्या श्रेणीचे नाव बदला',
  'Filter by category':'श्रेणीनुसार फिल्टर करा','Edit transaction':'व्यवहार संपादित करा','Delete transaction':'व्यवहार हटवा','Go back':'मागे जा','Close assistant':'सहाय्यक बंद करा','Send message':'संदेश पाठवा',
  'Assistant chat':'सहाय्यक चॅट','Review and confirm below. Nothing is saved without your approval.':'खाली तपासून पुष्टी करा. तुमच्या परवानगीशिवाय काहीही जतन होणार नाही.',
  'Hi! Ask me about your expenses or budget.':'नमस्कार! तुमच्या खर्चाबद्दल किंवा बजेटबद्दल विचारा.','Confirm action':'कृतीची पुष्टी करा','Action cancelled.':'कृती रद्द केली.',
  'Confirmed. The action was applied.':'पुष्टी झाली. कृती लागू केली.','No transaction was found to delete.':'हटवण्यासाठी व्यवहार सापडला नाही.','RECOMMENDED QUESTIONS':'सुचवलेले प्रश्न',
  'Type a message...':'संदेश लिहा...','Local smart engine • App data':'स्थानिक स्मार्ट इंजिन • ॲप डेटा','Clear chat history?':'चॅट इतिहास साफ करायचा?',
  'Your transactions will stay safe.':'तुमचे व्यवहार सुरक्षित राहतील.','Send message':'संदेश पाठवा','Close assistant':'सहाय्यक बंद करा',
  '₹ — INR (Indian Rupee)':'₹ — INR (भारतीय रुपया)','$ — USD (US Dollar)':'$ — USD (अमेरिकन डॉलर)','€ — EUR (Euro)':'€ — EUR (युरो)','£ — GBP (British Pound)':'£ — GBP (ब्रिटिश पाउंड)',
  '¥ — JPY (Japanese Yen)':'¥ — JPY (जपानी येन)','د.إ — AED (UAE Dirham)':'د.إ — AED (यूएई दिरहम)','C$ — CAD (Canadian Dollar)':'C$ — CAD (कॅनेडियन डॉलर)',
  'A$ — AUD (Australian Dollar)':'A$ — AUD (ऑस्ट्रेलियन डॉलर)','CHF — Swiss Franc':'CHF — स्विस फ्रँक','S$ — SGD (Singapore Dollar)':'S$ — SGD (सिंगापूर डॉलर)',
  'English':'इंग्रजी','Hindi':'हिंदी','Marathi':'मराठी',
});


Object.assign(words.hi, {
  'records':'रिकॉर्ड','matching records':'मिलते-जुलते रिकॉर्ड','Delete series':'पूरी श्रृंखला हटाएं','This & future':'यह और आगे के लेन-देन',
  'Month start day':'महीना शुरू होने का दिन','Bottom Navigation':'नीचे का नेविगेशन','Open Assistant':'सहायक खोलें','Add transaction':'लेन-देन जोड़ें',
  'Go back':'वापस जाएं','Previous Month':'पिछला महीना','Next Month':'अगला महीना','Filter by category':'श्रेणी के अनुसार फ़िल्टर करें',
  'Edit transaction':'लेन-देन संपादित करें','Delete transaction':'लेन-देन हटाएं','Breakdown transaction type':'लेन-देन का प्रकार',
});
Object.assign(words.mr, {
  'records':'नोंदी','matching records':'जुळणाऱ्या नोंदी','Delete series':'संपूर्ण मालिका हटवा','This & future':'हा आणि पुढील व्यवहार',
  'Month start day':'महिना सुरू होण्याचा दिवस','Bottom Navigation':'खालचे नेव्हिगेशन','Open Assistant':'सहाय्यक उघडा','Add transaction':'व्यवहार जोडा',
  'Go back':'मागे जा','Previous Month':'मागील महिना','Next Month':'पुढील महिना','Filter by category':'श्रेणीनुसार फिल्टर करा',
  'Edit transaction':'व्यवहार संपादित करा','Delete transaction':'व्यवहार हटवा','Breakdown transaction type':'व्यवहाराचा प्रकार',
});



Object.assign(words.hi, {
  'ready to import':'आयात के लिए तैयार','duplicates skipped':'डुप्लिकेट छोड़े गए','invalid rows skipped':'अमान्य पंक्तियां छोड़ी गईं','Imported':'आयात किए गए',
  'CSV has no transaction rows.':'CSV में लेन-देन की पंक्तियां नहीं हैं।','Required columns: Type, Amount, Category and Date.':'ज़रूरी कॉलम: Type, Amount, Category और Date।',
  'Could not read this CSV file.':'यह CSV फ़ाइल पढ़ी नहीं जा सकी।','Backup shared successfully':'बैकअप सफलतापूर्वक साझा हुआ','Backup downloaded successfully':'बैकअप डाउनलोड हुआ',
  'Failed to export backup':'बैकअप निर्यात नहीं हो सका','Invalid backup file':'बैकअप फ़ाइल अमान्य है','Invalid JSON format':'JSON प्रारूप अमान्य है',
  'Invalid backup structure (missing transactions or budgets)':'बैकअप संरचना अमान्य है (लेन-देन या बजट मौजूद नहीं हैं)','Backup settings are missing or invalid.':'बैकअप सेटिंग्स मौजूद नहीं हैं या अमान्य हैं।',
  'Failed to write restored data to storage':'पुनर्स्थापित डेटा स्टोरेज में सेव नहीं हो सका','Data restored successfully:':'डेटा सफलतापूर्वक पुनर्स्थापित हुआ:','imported':'आयात किए गए','skipped':'छोड़े गए',
  'PDF shared successfully':'PDF सफलतापूर्वक साझा हुआ','PDF downloaded successfully':'PDF डाउनलोड हुआ','Failed to export PDF':'PDF निर्यात नहीं हो सका',
  'CSV shared successfully':'CSV सफलतापूर्वक साझा हुआ','CSV downloaded successfully':'CSV डाउनलोड हुआ','Failed to export CSV':'CSV निर्यात नहीं हो सका',
});
Object.assign(words.mr, {
  'ready to import':'आयातासाठी तयार','duplicates skipped':'डुप्लिकेट वगळले','invalid rows skipped':'अवैध ओळी वगळल्या','Imported':'आयात केले',
  'CSV has no transaction rows.':'CSV मध्ये व्यवहाराच्या ओळी नाहीत.','Required columns: Type, Amount, Category and Date.':'आवश्यक कॉलम: Type, Amount, Category आणि Date.',
  'Could not read this CSV file.':'ही CSV फाइल वाचता आली नाही.','Backup shared successfully':'बॅकअप यशस्वीपणे शेअर झाला','Backup downloaded successfully':'बॅकअप डाउनलोड झाला',
  'Failed to export backup':'बॅकअप निर्यात करता आला नाही','Invalid backup file':'बॅकअप फाइल अवैध आहे','Invalid JSON format':'JSON स्वरूप अवैध आहे',
  'Invalid backup structure (missing transactions or budgets)':'बॅकअपची रचना अवैध आहे (व्यवहार किंवा बजेट उपलब्ध नाहीत)','Backup settings are missing or invalid.':'बॅकअप सेटिंग्ज उपलब्ध नाहीत किंवा अवैध आहेत.',
  'Failed to write restored data to storage':'पुनर्संचयित डेटा स्टोरेजमध्ये जतन करता आला नाही','Data restored successfully:':'डेटा यशस्वीपणे पुनर्संचयित झाला:','imported':'आयात केले','skipped':'वगळले',
  'PDF shared successfully':'PDF यशस्वीपणे शेअर झाला','PDF downloaded successfully':'PDF डाउनलोड झाला','Failed to export PDF':'PDF निर्यात करता आला नाही',
  'CSV shared successfully':'CSV यशस्वीपणे शेअर झाला','CSV downloaded successfully':'CSV डाउनलोड झाला','Failed to export CSV':'CSV निर्यात करता आला नाही',
});


function translateText(text: string, language: Language): string {
  if (language === 'en') return text;
  const dictionary = words[language];
  let result = text;
  const entries = Object.entries(dictionary).sort((a, b) => b[0].length - a[0].length);
  for (const [source, target] of entries) {
    let cursor = 0;
    while (cursor < result.length) {
      const index = result.indexOf(source, cursor);
      if (index < 0) break;
      const before = index > 0 ? result[index - 1] : '';
      const afterIndex = index + source.length;
      const after = afterIndex < result.length ? result[afterIndex] : '';
      const isLetter = (value: string) => /[A-Za-z]/.test(value);
      if (!isLetter(before) && !isLetter(after)) {
        result = result.slice(0, index) + target + result.slice(afterIndex);
        cursor = index + target.length;
      } else {
        cursor = afterIndex;
      }
    }
  }
  return result;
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
