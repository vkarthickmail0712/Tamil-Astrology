import type { Language } from '../types/astro';

export interface LanguageOption {
  code: Language;
  nativeLabel: string;
  englishName: string;
  shortTag: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', nativeLabel: 'English', englishName: 'English', shortTag: 'EN' },
  { code: 'ta', nativeLabel: 'தமிழ்', englishName: 'Tamil', shortTag: 'தமிழ்' },
  { code: 'hi', nativeLabel: 'हिन्दी', englishName: 'Hindi', shortTag: 'हिन्दी' },
  { code: 'te', nativeLabel: 'తెలుగు', englishName: 'Telugu', shortTag: 'తెలుగు' },
  { code: 'ml', nativeLabel: 'മലയാളം', englishName: 'Malayalam', shortTag: 'മലയാളം' },
  { code: 'sa', nativeLabel: 'संस्कृतम्', englishName: 'Sanskrit', shortTag: 'संस्कृत' },
];

export const BRAND_NAME: Record<Language, string> = {
  en: 'Velayutham Astro',
  ta: 'வேலாயுதம் ஆஸ்ட்ரோ',
  hi: 'वेलायुधम एस्ट्रो',
  te: 'వేలాయుధం ఆస్ట్రో',
  ml: 'വേലായുധം ആസ്ട്രോ',
  sa: 'वेलायुधम् ज्योतिषम्',
};

export const NAV_LABELS: Record<'home' | 'jathagam' | 'calendar' | 'porutham' | 'explore', Record<Language, string>> = {
  home: { en: 'Home', ta: 'முகப்பு', hi: 'होम', te: 'హోమ్', ml: 'ഹോം', sa: 'मुख्यम्' },
  jathagam: { en: 'Jathagam', ta: 'ஜாதகம்', hi: 'कुण्डली', te: 'జాతకం', ml: 'ജാതകം', sa: 'जातकम्' },
  calendar: { en: 'Calendar', ta: 'நாள்காட்டி', hi: 'पंचांग', te: 'పంచాంగం', ml: 'പഞ്ചാംഗം', sa: 'पञ्चाङ्गम्' },
  porutham: { en: 'Porutham', ta: 'பொருத்தம்', hi: 'मिलान', te: 'పొంతన', ml: 'പൊരുത്തം', sa: 'मेलनम्' },
  explore: { en: 'Explore', ta: 'மேலும்', hi: 'अन्वेषण', te: 'మరిన్ని', ml: 'കൂടുതൽ', sa: 'अधिकम्' },
};

export const HORIZON_LABELS: Record<'today' | 'week' | 'month' | 'quarter' | 'half' | 'year', Record<Language, string>> = {
  today: { en: 'Today', ta: 'இன்று', hi: 'आज', te: 'ఈరోజు', ml: 'ഇന്ന്', sa: 'अद्य' },
  week: { en: 'Week', ta: 'வாரம்', hi: 'सप्ताह', te: 'వారం', ml: 'ആഴ്ച', sa: 'सप्ताहः' },
  month: { en: 'Monthly', ta: 'மாதம்', hi: 'मासिक', te: 'మాసికం', ml: 'മാസം', sa: 'मासिकम्' },
  quarter: { en: 'Quarterly', ta: 'காலாண்டு', hi: 'त्रैमासिक', te: 'త్రైమాసికం', ml: 'ത്രൈമാസം', sa: 'त्रैमासिकम्' },
  half: { en: 'Half-Yearly', ta: 'அரையாண்டு', hi: 'अर्धवार्षिक', te: 'అర్ధవార్షికం', ml: 'അർദ്ധവാർഷികം', sa: 'अर्धवार्षिकम्' },
  year: { en: 'Yearly', ta: 'ஆண்டு', hi: 'वार्षिक', te: 'వార్షికం', ml: 'വാർഷികം', sa: 'वार्षिकम्' },
};

export const RASI_MULTI: Record<Language, string[]> = {
  en: ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'],
  ta: ['மேஷம்', 'ரிஷபம்', 'மிதுனம்', 'கடகம்', 'சிம்மம்', 'கன்னி', 'துலாம்', 'விருச்சிகம்', 'தனுசு', 'மகரம்', 'கும்பம்', 'மீனம்'],
  hi: ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन'],
  te: ['మేషం', 'వృషభం', 'మిథునం', 'కర్కాటకం', 'సింహం', 'కన్య', 'తుల', 'వృశ్చికం', 'ధనుస్సు', 'మకరం', 'కుంభం', 'మీనం'],
  ml: ['മേടം', 'ഇടവം', 'മിഥുനം', 'കർക്കിടകം', 'ചിങ്ങം', 'കന്നി', 'തുലാം', 'വൃശ്ചികം', 'ധനു', 'മകരം', 'കുംഭം', 'മീനം'],
  sa: ['मेषः', 'वृषभः', 'मिथुनम्', 'कर्कः', 'सिंहः', 'कन्या', 'तुला', 'वृश्चिकः', 'धनुः', 'मकरः', 'कुम्भः', 'मीनः'],
};

export const FOOTER_COPY: Record<Language, string> = {
  en: 'Velayutham Astro · Traditional Sidereal Thirukkanitha & Vakya Astrology',
  ta: 'வேலாயுதம் ஆஸ்ட்ரோ · பாரம்பரிய திருக்கணிதம் & வாக்கிய பஞ்சாங்கம்',
  hi: 'वेलायुधम एस्ट्रो · पारंपरिक निरयन ज्योतिष एवं पंचांग',
  te: 'వేలాయుధం ఆస్ట్రో · సంప్రదాయ తిరుక్కణిత & వాక్య జ్యోతిష్యం',
  ml: 'വേലായുധം ആസ്ട്രോ · പരമ്പരാഗത തിരുക്കണിത & വാക്യ ജ്യോതിഷം',
  sa: 'वेलायुधम् ज्योतिषम् · पारम्परिकं निरयनपञ्चाङ्गम्',
};

export const EXPLORE_SUBTABS: Record<'parigaram' | 'nadi' | 'systems' | 'vastu' | 'academy' | 'utilities' | 'faqs' | 'contact', Record<Language, string>> = {
  parigaram: { en: 'Parigaram & Temples', ta: 'பரிகாரம் & தலங்கள்', hi: 'परिहार एवं मंदिर', te: 'పరిహారం & ఆలయాలు', ml: 'പരിഹാരം & ക്ഷേത്രങ്ങൾ', sa: 'परिहारः मन्दिराणि' },
  nadi: { en: 'Nadi Josiyam', ta: 'நாடி ஜோதிடம்', hi: 'नाड़ी ज्योतिष', te: 'నాడీ జ్యోతిష్యం', ml: 'നാഡി ജ്യോതിഷം', sa: 'नाडीज्योतिषम्' },
  systems: { en: 'World Systems & Research', ta: 'உலக முறைகள் & ஆய்வு', hi: 'विश्व पद्धतियाँ', te: 'ప్రపంచ పద్ధతులు', ml: 'ലോക ജ്യോതിഷം', sa: 'ज्योतिषपद्धतयः' },
  vastu: { en: 'Vastu Mandala', ta: 'வாஸ்து மண்டலம்', hi: 'वास्तु मण्डल', te: 'వాస్తు మండలం', ml: 'വാസ്തു മണ്ഡലം', sa: 'वास्तुमण्डलम्' },
  academy: { en: 'Academy & Visual Atlas', ta: 'அகாடமி & வரைபடம்', hi: 'अकादमी', te: 'అకాడమీ', ml: 'അക്കാदമി', sa: 'विद्यापीठम्' },
  utilities: { en: 'Utilities & Settings', ta: 'பயன்பாடு & அமைப்பு', hi: 'उपयोगिताएँ', te: 'వినియోగాలు', ml: 'സേവനങ്ങൾ', sa: 'उपकरणानि' },
  faqs: { en: 'FAQs', ta: 'கேள்வி–பதில்', hi: 'प्रश्नोत्तर', te: 'ప్రశ్నలు', ml: 'ചോദ്യങ്ങൾ', sa: 'प्रश्नोत्तराणि' },
  contact: { en: 'Contact', ta: 'தொடர்பு', hi: 'संपर्क', te: 'సంప్రదింపు', ml: 'ബന്ധപ്പെടുക', sa: 'सम्पर्कः' },
};
