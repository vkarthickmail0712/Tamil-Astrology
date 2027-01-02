import type { Language, LifeAspectKey, PlanetKey } from '../types/astro';

export interface LanguageOption {
  code: Language;
  nativeLabel: string;
  englishName: string;
  shortTag: string;
  speechLocale: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', nativeLabel: 'English', englishName: 'English', shortTag: 'EN', speechLocale: 'en-IN' },
  { code: 'ta', nativeLabel: 'தமிழ்', englishName: 'Tamil', shortTag: 'தமிழ்', speechLocale: 'ta-IN' },
  { code: 'hi', nativeLabel: 'हिन्दी', englishName: 'Hindi', shortTag: 'हिन्दी', speechLocale: 'hi-IN' },
  { code: 'te', nativeLabel: 'తెలుగు', englishName: 'Telugu', shortTag: 'తెలుగు', speechLocale: 'te-IN' },
  { code: 'ml', nativeLabel: 'മലയാളം', englishName: 'Malayalam', shortTag: 'മലയാളം', speechLocale: 'ml-IN' },
  { code: 'kn', nativeLabel: 'ಕನ್ನಡ', englishName: 'Kannada', shortTag: 'ಕನ್ನಡ', speechLocale: 'kn-IN' },
  { code: 'sa', nativeLabel: 'संस्कृतम्', englishName: 'Sanskrit', shortTag: 'संस्कृत', speechLocale: 'sa-IN' },
];

export const SPEECH_LOCALES: Record<Language, string> = {
  en: 'en-IN',
  ta: 'ta-IN',
  hi: 'hi-IN',
  te: 'te-IN',
  ml: 'ml-IN',
  kn: 'kn-IN',
  sa: 'sa-IN',
};

export function pickLang(lang: Language, map: Partial<Record<Language, string>> & { en: string }): string {
  return map[lang] || map.en;
}

export const BRAND_NAME: Record<Language, string> = {
  en: 'Velayutham Astro',
  ta: 'வேலாயுதம் ஆஸ்ட்ரோ',
  hi: 'वेलायुधम एस्ट्रो',
  te: 'వేలాయుధం ఆస్ట్రో',
  ml: 'വേലായുധം ആസ്ട്രോ',
  kn: 'ವೇಲಾಯುಧಂ ಆಸ್ಟ್ರೋ',
  sa: 'वेलायुधम् ज्योतिषम्',
};

export const NAV_LABELS: Record<'home' | 'jathagam' | 'calendar' | 'porutham' | 'explore', Record<Language, string>> = {
  home: { en: 'Home', ta: 'முகப்பு', hi: 'होम', te: 'హోమ్', ml: 'ഹോം', kn: 'ಮುಖಪುಟ', sa: 'मुख्यम्' },
  jathagam: { en: 'Jathagam', ta: 'ஜாதகம்', hi: 'कुण्डली', te: 'జాతకం', ml: 'ജാതകം', kn: 'ಜಾತಕ', sa: 'जातकम्' },
  calendar: { en: 'Calendar', ta: 'நாள்காட்டி', hi: 'पंचांग', te: 'పంచాంగం', ml: 'പഞ്ചാംഗം', kn: 'ಪಂಚಾಂಗ', sa: 'पञ्चाङ्गम्' },
  porutham: { en: 'Porutham', ta: 'பொருத்தம்', hi: 'मिलान', te: 'పొంతన', ml: 'പൊരുത്തം', kn: 'ಹೊಂದಾಣಿಕೆ', sa: 'मेलनम्' },
  explore: { en: 'Explore', ta: 'மேலும்', hi: 'अन्वेषण', te: 'మరిన్ని', ml: 'കൂടുതൽ', kn: 'ಹೆಚ್ಚು', sa: 'अधिकम्' },
};

export const HORIZON_LABELS: Record<'today' | 'week' | 'month' | 'quarter' | 'half' | 'year', Record<Language, string>> = {
  today: { en: 'Today', ta: 'இன்று', hi: 'आज', te: 'ఈరోజు', ml: 'ഇന്ന്', kn: 'ಇಂದು', sa: 'अद्य' },
  week: { en: 'Week', ta: 'வாரம்', hi: 'सप्ताह', te: 'వారం', ml: 'ആഴ്ച', kn: 'ವಾರ', sa: 'सप्ताहः' },
  month: { en: 'Monthly', ta: 'மாதம்', hi: 'मासिक', te: 'మాసికం', ml: 'മാസം', kn: 'ಮಾಸಿಕ', sa: 'मासिकम्' },
  quarter: { en: 'Quarterly', ta: 'காலாண்டு', hi: 'त्रैमासिक', te: 'త్రైమాసికం', ml: 'ത്രൈമാസം', kn: 'ತ್ರೈಮಾಸಿಕ', sa: 'त्रैमासिकम्' },
  half: { en: 'Half-Yearly', ta: 'அரையாண்டு', hi: 'अर्धवार्षिक', te: 'అర్ధవార్షికం', ml: 'അർദ്ധവാർഷികം', kn: 'ಅರ್ಧವಾರ್ಷಿಕ', sa: 'अर्धवार्षिकम्' },
  year: { en: 'Yearly', ta: 'ஆண்டு', hi: 'वार्षिक', te: 'వార్షికం', ml: 'വാർഷികം', kn: 'ವಾರ್ಷಿಕ', sa: 'वार्षिकम्' },
};

export const RASI_MULTI: Record<Language, string[]> = {
  en: ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'],
  ta: ['மேஷம்', 'ரிஷபம்', 'மிதுனம்', 'கடகம்', 'சிம்மம்', 'கன்னி', 'துலாம்', 'விருச்சிகம்', 'தனுசு', 'மகரம்', 'கும்பம்', 'மீனம்'],
  hi: ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन'],
  te: ['మేషం', 'వృషభం', 'మిథునం', 'కర్కాటకం', 'సింహం', 'కన్య', 'తుల', 'వృశ్చికం', 'ధనుస్సు', 'మకరం', 'కుంభం', 'మీనం'],
  ml: ['മേടം', 'ഇടവം', 'മിഥുനം', 'കർക്കിടകം', 'ചിങ്ങം', 'കന്നി', 'തുലാം', 'വൃശ്ചികം', 'ധനു', 'മകരം', 'കുംഭം', 'മീനം'],
  kn: ['ಮೇಷ', 'ವೃಷಭ', 'ಮಿಥುನ', 'ಕರ್ಕಾಟಕ', 'ಸಿಂಹ', 'ಕನ್ಯಾ', 'ತುಲಾ', 'ವೃಶ್ಚಿಕ', 'ಧನುಸ್ಸು', 'ಮಕರ', 'ಕುಂಭ', 'ಮೀನ'],
  sa: ['मेषः', 'वृषभः', 'मिथुनम्', 'कर्कः', 'सिंहः', 'कन्या', 'तुला', 'वृश्चिकः', 'धनुः', 'मकरः', 'कुम्भः', 'मीनः'],
};

export const NAKSHATRA_MULTI: Record<Language, string[]> = {
  en: ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashirsha', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'],
  ta: ['அஸ்வினி', 'பரணி', 'கார்த்திகை', 'ரோகிணி', 'மிருகசீரிஷம்', 'திருவாதிரை', 'புனர்பூசம்', 'பூசம்', 'ஆயில்யம்', 'மகம்', 'பூரம்', 'உத்திரம்', 'ஹஸ்தம்', 'சித்திரை', 'சுவாதி', 'விசாகம்', 'அனுஷம்', 'கேட்டை', 'மூலம்', 'பூராடம்', 'உத்திராடம்', 'திருவோணம்', 'அவிட்டம்', 'சதயம்', 'பூரட்டாதி', 'உத்திரட்டாதி', 'ரேவதி'],
  hi: ['अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा', 'पुनर्वसु', 'पुष्य', 'आश्लेषा', 'मघा', 'पूर्वाफाल्गुनी', 'उत्तराफाल्गुनी', 'हस्त', 'चित्रा', 'स्वाती', 'विशाखा', 'अनुराधा', 'ज्येष्ठा', 'मूल', 'पूर्वाषाढ़ा', 'उत्तराषाढ़ा', 'श्रवण', 'धनिष्ठा', 'शतभिषा', 'पूर्वाभाद्रपद', 'उत्तराभाद्रपद', 'रेवती'],
  te: ['అశ్విని', 'భరణి', 'కృత్తిక', 'రోహిణి', 'మృగశిర', 'ఆర్ద్ర', 'పునర్వసు', 'పుష్యమి', 'ఆశ్లేష', 'మఘ', 'పుబ్బ', 'ఉత్తర', 'హస్త', 'చిత్త', 'స్వాతి', 'విశాఖ', 'అనురాధ', 'జ్యేష్ఠ', 'మూల', 'పూర్వాషాఢ', 'ఉత్తరాషాఢ', 'శ్రవణం', 'ధనిష్ఠ', 'శతభిషం', 'పూర్వాభాద్ర', 'ఉత్తరాభాద్ర', 'రేవతి'],
  ml: ['അശ്വതി', 'ഭരണി', 'കാർത്തിക', 'രോഹിണി', 'മകയിരം', 'തിരുവാതിര', 'പുണർതം', 'പൂയം', 'ആയില്യം', 'മകം', 'പൂരം', 'ഉത്രം', 'അത്തം', 'ചിത്തിര', 'ചോതി', 'വിശാഖം', 'അനിഴം', 'തൃക്കേട്ട', 'മൂലം', 'പൂരാടം', 'ഉത്രാടം', 'തിരുവോണം', 'അവിട്ടം', 'ചതയം', 'പൂരുരുട്ടാതി', 'ഉത്രട്ടാതി', 'രേവതി'],
  kn: ['ಅಶ್ವಿನಿ', 'ಭರಣಿ', 'ಕೃತ್ತಿಕಾ', 'ರೋಹಿಣಿ', 'ಮೃಗಶಿರ', 'ಆರ್ದ್ರಾ', 'ಪುನರ್ವಸು', 'ಪುಷ್ಯ', 'ಆಶ್ಲೇಷ', 'ಮಘಾ', 'ಪುಬ್ಬಾ', 'ಉತ್ತರಾ', 'ಹಸ್ತಾ', 'ಚಿತ್ರಾ', 'ಸ್ವಾತಿ', 'ವಿಶಾಖಾ', 'ಅನುರಾಧಾ', 'ಜ್ಯೇಷ್ಠಾ', 'ಮೂಲಾ', 'ಪೂರ್ವಾಷಾಢ', 'ಉತ್ತರಾಷಾಢ', 'ಶ್ರವಣ', 'ಧನಿಷ್ಠಾ', 'ಶತಭಿಷ', 'ಪೂರ್ವಾಭಾದ್ರ', 'ಉತ್ತರಾಭಾದ್ರ', 'ರೇವತಿ'],
  sa: ['अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशीर्षम्', 'आर्द्रा', 'पुनर्वसुः', 'पुष्यः', 'आश्लेषा', 'मघा', 'पूर्वफाल्गुनी', 'उत्तरफाल्गुनी', 'हस्तः', 'चित्रा', 'स्वाती', 'विशाखा', 'अनुराधा', 'ज्येष्ठा', 'मूलम्', 'पूर्वाषाढ़ा', 'उत्तराषाढ़ा', 'श्रवणम्', 'धनिष्ठा', 'शतभिषक्', 'पूर्वभाद्रपदा', 'उत्तरभाद्रपदा', 'रेवती'],
};

export const PLANET_MULTI: Record<PlanetKey | 'lagna', Record<Language, string>> = {
  lagna: { en: 'Lagna', ta: 'லக்னம்', hi: 'लग्न', te: 'లగ్నం', ml: 'ലഗ്നം', kn: 'ಲಗ್ನ', sa: 'लग्नम्' },
  sun: { en: 'Sun', ta: 'சூரியன்', hi: 'सूर्य', te: 'సూర్యుడు', ml: 'സൂര്യൻ', kn: 'ಸೂರ್ಯ', sa: 'सूर्यः' },
  moon: { en: 'Moon', ta: 'சந்திரன்', hi: 'चन्द्र', te: 'చంద్రుడు', ml: 'ചന്ദ്രൻ', kn: 'ಚಂದ್ರ', sa: 'चन्द्रः' },
  mars: { en: 'Mars', ta: 'செவ்வாய்', hi: 'मंगल', te: 'కుజుడు', ml: 'ചൊവ്വ', kn: 'ಮಂಗಳ', sa: 'मङ्गलः' },
  mercury: { en: 'Mercury', ta: 'புதன்', hi: 'बुध', te: 'బుధుడు', ml: 'ബുധൻ', kn: 'ಬುಧ', sa: 'बुधः' },
  jupiter: { en: 'Jupiter', ta: 'குரு', hi: 'गुरु', te: 'గురువు', ml: 'വ്യാഴം', kn: 'ಗುರು', sa: 'बृहस्पतिः' },
  venus: { en: 'Venus', ta: 'சுக்கிரன்', hi: 'शुक्र', te: 'శుక్రుడు', ml: 'ശുക്രൻ', kn: 'ಶುಕ್ರ', sa: 'शुक्रः' },
  saturn: { en: 'Saturn', ta: 'சனி', hi: 'शनि', te: 'శని', ml: 'ശനി', kn: 'ಶನಿ', sa: 'शनिः' },
  rahu: { en: 'Rahu', ta: 'ராகு', hi: 'राहु', te: 'రాహువు', ml: 'രാഹു', kn: 'ರಾಹು', sa: 'राहुः' },
  ketu: { en: 'Ketu', ta: 'கேது', hi: 'केतु', te: 'కేతువు', ml: 'കേതു', kn: 'ಕೇತು', sa: 'केतुः' },
};

export const DIGNITY_MULTI: Record<string, Record<Language, string>> = {
  exalted: { en: 'Exalted', ta: 'உச்சம்', hi: 'उच्च', te: 'ఉచ్చ', ml: 'ഉച്ചം', kn: 'ಉಚ್ಚ', sa: 'उच्चम्' },
  own: { en: 'Own Sign', ta: 'ஆட்சி', hi: 'स्वराशि', te: 'స్వక్షేత్రం', ml: 'സ്വക്ഷേത്രം', kn: 'ಸ್ವಕ್ಷೇತ್ರ', sa: 'स्वक्षेत्रम्' },
  friendly: { en: 'Friendly', ta: 'நட்பு', hi: 'मित्र', te: 'మిత్ర', ml: 'മിത്രം', kn: 'ಮಿತ್ರ', sa: 'मित्रम्' },
  neutral: { en: 'Neutral', ta: 'சமம்', hi: 'सम', te: 'సమ', ml: 'സമം', kn: 'ಸಮ', sa: 'समम्' },
  enemy: { en: 'Enemy', ta: 'பகை', hi: 'शत्रु', te: 'శత్రు', ml: 'ശത്രു', kn: 'ಶತ್ರು', sa: 'शत्रुः' },
  debilitated: { en: 'Debilitated', ta: 'நீசம்', hi: 'नीच', te: 'నీచ', ml: 'നീചം', kn: 'ನೀಚ', sa: 'नीचम्' },
};

export const ASPECT_MULTI: Record<LifeAspectKey, Record<Language, string>> = {
  career: { en: 'Career & Business', ta: 'தொழில் & வியாபாரம்', hi: 'करियर एवं व्यापार', te: 'ఉద్యోగం & వ్యాపారం', ml: 'തൊഴിൽ & ബിസിനസ്', kn: 'ವೃತ್ತಿ ಮತ್ತು ವ್ಯಾಪಾರ', sa: 'वृत्तिः व्यवसायश्च' },
  wealth: { en: 'Wealth & Finance', ta: 'பொருளாதாரம் & செல்வம்', hi: 'धन एवं वित्त', te: 'ధనం & ఆర్థికం', ml: 'ധനം & സാമ്പത്തികം', kn: 'ಧನ ಮತ್ತು ಹಣಕಾಸು', sa: 'धनम् वित्तञ्च' },
  marriage: { en: 'Marriage & Family', ta: 'திருமணம் & குடும்பம்', hi: 'विवाह एवं परिवार', te: 'వివాహం & కుటుంబం', ml: 'വിവാഹം & കുടുംബം', kn: 'ವಿವಾಹ ಮತ್ತು ಕುಟುಂಬ', sa: 'विवाहः कुटुम्बञ्च' },
  health: { en: 'Health & Longevity', ta: 'ஆரோக்கியம் & ஆயுள்', hi: 'स्वास्थ्य एवं आयु', te: 'ఆరోగ్యం & ఆయుష్షు', ml: 'ആരോഗ്യം & ആയുസ്സ്', kn: 'ಆರೋಗ್ಯ ಮತ್ತು ಆಯುಷ್ಯ', sa: 'स्वास्थ्यम् आयुश्च' },
  property: { en: 'Property & Vehicles', ta: 'சொத்து & வாகனம்', hi: 'संपत्ति एवं वाहन', te: 'ఆస్తి & వాహనాలు', ml: 'സ്വത്ത് & വാഹനം', kn: 'ಆಸ್ತಿ ಮತ್ತು ವಾಹನ', sa: 'सम्पत्तिः वाहनञ्च' },
  education: { en: 'Education & Travel', ta: 'கல்வி & வெளிநாடு', hi: 'शिक्षा एवं विदेश', te: 'విద్య & విదేశీయానం', ml: 'വിദ്യാഭ്യാസം & യാത്ര', kn: 'ಶಿಕ್ಷಣ ಮತ್ತು ಪ್ರಯಾಣ', sa: 'शिक्षा विदेशयात्रा' },
};

export const FOOTER_COPY: Record<Language, string> = {
  en: 'Velayutham Astro · Traditional Sidereal Thirukkanitha & Vakya Astrology',
  ta: 'வேலாயுதம் ஆஸ்ட்ரோ · பாரம்பரிய திருக்கணிதம் & வாக்கிய பஞ்சாங்கம்',
  hi: 'वेलायुधम एस्ट्रो · पारंपरिक निरयन ज्योतिष एवं पंचांग',
  te: 'వేలాయుధం ఆస్ట్రో · సంప్రదాయ తిరుక్కణిత & వాక్య జ్యోతిష్యం',
  ml: 'വേലായുധം ആസ്ട്രോ · പരമ്പരാഗത തിരുക്കണിത & വാക്യ ജ്യോതിഷം',
  kn: 'ವೇಲಾಯುಧಂ ಆಸ್ಟ್ರೋ · ಸಾಂಪ್ರದಾಯಿಕ ತಿರುಕ್ಕಣಿತ ಮತ್ತು ವಾಕ್ಯ ಜ್ಯೋತಿಷ್ಯ',
  sa: 'वेलायुधम् ज्योतिषम् · पारम्परिकं निरयनपञ्चाङ्गम्',
};

export const EXPLORE_SUBTABS: Record<'parigaram' | 'nadi' | 'systems' | 'vastu' | 'academy' | 'utilities' | 'faqs' | 'contact', Record<Language, string>> = {
  parigaram: { en: 'Parigaram & Temples', ta: 'பரிகாரம் & தலங்கள்', hi: 'परिहार एवं मंदिर', te: 'పరిహారం & ఆలయాలు', ml: 'പരിഹാരം & ക്ഷേത്രങ്ങൾ', kn: 'ಪರಿಹಾರ ಮತ್ತು ದೇವಾಲಯಗಳು', sa: 'परिहारः मन्दिराणि' },
  nadi: { en: 'Nadi Josiyam', ta: 'நாடி ஜோதிடம்', hi: 'नाड़ी ज्योतिष', te: 'నాడీ జ్యోతిష్యం', ml: 'നാഡി ജ്യോതിഷം', kn: 'ನಾಡಿ ಜ್ಯೋತಿಷ್ಯ', sa: 'नाडीज्योतिषम्' },
  systems: { en: 'World Systems & Research', ta: 'உலக முறைகள் & ஆய்வு', hi: 'विश्व पद्धतियाँ', te: 'ప్రపంచ పద్ధతులు', ml: 'ലോക ജ്യോതിഷം', kn: 'ವಿಶ್ವ ಪದ್ಧತಿಗಳು', sa: 'ज्योतिषपद्धतयः' },
  vastu: { en: 'Vastu Mandala', ta: 'வாஸ்து மண்டலம்', hi: 'वास्तु मण्डल', te: 'వాస్తు మండలం', ml: 'വാസ്തു മണ്ഡലം', kn: 'ವಾಸ್ತು ಮಂಡಲ', sa: 'वास्तुमण्डलम्' },
  academy: { en: 'Academy & Visual Atlas', ta: 'அகாடமி & வரைபடம்', hi: 'अकादमी', te: 'అకాడమీ', ml: 'അക്കാदമി', kn: 'ಅಕಾಡೆಮಿ', sa: 'विद्यापीठम्' },
  utilities: { en: 'Utilities & Settings', ta: 'பயன்பாடு & அமைப்பு', hi: 'उपयोगिताएँ', te: 'వినియోగాలు', ml: 'സേവനങ്ങൾ', kn: 'ಸೇವೆಗಳು', sa: 'उपकरणानि' },
  faqs: { en: 'FAQs', ta: 'கேள்வி–பதில்', hi: 'प्रश्नोत्तर', te: 'ప్రశ్నలు', ml: 'ചോദ്യങ്ങൾ', kn: 'ಪ್ರಶ್ನೋತ್ತರ', sa: 'प्रश्नोत्तराणि' },
  contact: { en: 'Contact', ta: 'தொடர்பு', hi: 'संपर्क', te: 'సంప్రదింపు', ml: 'ബന്ധപ്പെടുക', kn: 'ಸಂಪರ್ಕಿಸಿ', sa: 'सम्पर्कः' },
};

export const JATHAGAM_SUBTABS: Record<'report' | 'overview' | 'directory' | 'solar' | 'katam' | 'dasa' | 'frameworks', Record<Language, string>> = {
  report: { en: 'Detailed Birth Report', ta: 'ஜாதக முழு அறிக்கை', hi: 'विस्तृत कुण्डली रिपोर्ट', te: 'పూర్తి జాతక నివేదిక', ml: 'വിശദമായ ജാതക റിപ്പോർട്ട്', kn: 'ವಿವರವಾದ ಜಾತಕ ವರದಿ', sa: 'विस्तृतजातकप्रतिवेदनम्' },
  overview: { en: 'Overview & Charts', ta: 'முழுப் பார்வை', hi: 'सारांश एवं चक्र', te: 'సారాంశం & చక్రాలు', ml: 'ചുരുക്കം & ചക്രങ്ങൾ', kn: 'ಸಾರಾಂಶ ಮತ್ತು ಚಕ್ರಗಳು', sa: 'सारांशः चक्राणि च' },
  directory: { en: 'People & Edit', ta: 'நபர்கள் பட்டியல்', hi: 'प्रोफ़ाइल सूची', te: 'వ్యక్తుల జాబితా', ml: 'വ്യക്തികളുടെ പട്ടിക', kn: 'ವ್ಯಕ್ತಿಗಳ ಪಟ್ಟಿ', sa: 'व्यक्तिसूची' },
  solar: { en: 'Solar System', ta: 'கோள் மண்டலம்', hi: 'सौरमण्डल', te: 'సౌరమండలం', ml: 'സൗരയൂഥം', kn: 'ಸೌರಮಂಡಲ', sa: 'सौरमण्डलम्' },
  katam: { en: 'Tamil Katam', ta: 'தமிழ் ஜாதகக் கட்டம்', hi: 'दक्षिण भारतीय चक्र', te: 'దక్షిణ భారత చక్రం', ml: 'ജാതകക്കട്ടം', kn: 'ದಕ್ಷಿಣ ಭಾರತ ಚಕ್ರ', sa: 'दक्षिणभारतीयचक्रम्' },
  dasa: { en: '80-Year Dasa', ta: '80 ஆண்டு திசை', hi: '80-वर्षीय दशा', te: '80 ఏళ్ల దశలు', ml: '80 വർഷ ദശ', kn: '80 ವರ್ಷದ ದಶಾ', sa: '८०-वर्षीयदशा' },
  frameworks: { en: 'Frameworks (Video)', ta: 'ஜாதக முறைகள்', hi: 'ज्योतिष पद्धतियाँ', te: 'జ్యోతిష్య పద్ధతులు', ml: 'ജ്യോതിഷ രീതികൾ', kn: 'ಜ್ಯೋತಿಷ್ಯ ಕ್ರಮಗಳು', sa: 'ज्योतिषविधयः' },
};

export const THEME_LABELS: Record<'alabaster' | 'parchment' | 'midnight', Record<Language, string>> = {
  alabaster: { en: 'Google', ta: 'கற்றல்', hi: 'लाइट', te: 'లైట్', ml: 'ലൈറ്റ്', kn: 'ಲೈಟ್', sa: 'प्रकाशः' },
  parchment: { en: 'Warm', ta: 'ஓலை', hi: 'ताड़पत्र', te: 'తాళపత్రం', ml: 'താളിയോല', kn: 'ತಾಳೆಗರಿ', sa: 'ताडपत्रम्' },
  midnight: { en: 'Dark', ta: 'இரவு', hi: 'डार्क', te: 'డార్క్', ml: 'ഡാർക്ക്', kn: 'ಡಾರ್ಕ್', sa: 'रात्रिः' },
};

export const REPORT_UI: Record<string, Record<Language, string>> = {
  bannerKicker: {
    en: 'Multi-Portal Detailed Birth Chart Report',
    ta: 'முழுமையான பிரபல ஜோதிட தள ஜாதக அறிக்கை',
    hi: 'बहु-पोर्टल विस्तृत जन्म कुण्डली रिपोर्ट',
    te: 'సమగ్ర జ్యోతిష్య పోర్టల్ జాతక నివేదిక',
    ml: 'സമഗ്ര ജ്യോതിഷ പോർട്ടൽ ജാതക റിപ്പോർട്ട്',
    kn: 'ಸಮಗ್ರ ಜ್ಯೋತಿಷ್ಯ ಪೋರ್ಟಲ್ ಜಾತಕ ವರದಿ',
    sa: 'बहु-पद्धति विस्तृतजातकप्रतिवेदनम्',
  },
  comprehensiveTitle: {
    en: 'Comprehensive Birth Chart Analysis',
    ta: 'முழு ஜாதகக் கணிப்பு & ஆய்வு',
    hi: 'संपूर्ण जन्म कुण्डली विश्लेषण',
    te: 'సమగ్ర జన్మ జాతక విశ్లేషణ',
    ml: 'സമ്പൂർണ്ണ ജാതക വിശകലനം',
    kn: 'ಸಂಪೂರ್ಣ ಜನ್ಮ ಜಾತಕ ವಿಶ್ಲೇಷಣೆ',
    sa: 'सम्पूर्णजन्मकुण्डलीविश्लेषणम्',
  },
  tabFoundations: {
    en: 'Foundations & Charts',
    ta: 'அடிப்படை & கட்டம்',
    hi: 'आधार एवं चक्र',
    te: 'మూలాలు & చక్రాలు',
    ml: 'അടിസ്ഥാനം & ചക്രം',
    kn: 'ಮೂಲಗಳು ಮತ್ತು ಚಕ್ರ',
    sa: 'आधारः चक्राणि',
  },
  tabPlanetsBhavas: {
    en: 'Planets & 12 Bhavas',
    ta: 'கிரகம் & 12 பாவங்கள்',
    hi: 'ग्रह एवं 12 भाव',
    te: 'గ్రహాలు & 12 భావాలు',
    ml: 'ഗ്രഹങ്ങൾ & 12 ഭാവങ്ങൾ',
    kn: 'ಗ್ರಹಗಳು ಮತ್ತು 12 ಭಾವಗಳು',
    sa: 'ग्रहाः द्वादशभावाश्च',
  },
  tabYogasDosha: {
    en: 'Yogas, Family & Marriage',
    ta: 'யோகம், குடும்பம் & திருமணம்',
    hi: 'योग, परिवार एवं विवाह',
    te: 'యోగాలు, కుటుంబం & వివాహం',
    ml: 'യോഗം, കുടുംബം & വിവാഹം',
    kn: 'ಯೋಗ, ಕುಟುಂಬ ಮತ್ತು ವಿವಾಹ',
    sa: 'योगाः कुटुम्बं विवाहः',
  },
  tabTop10: {
    en: 'Top 10 Astro Websites',
    ta: 'சிறந்த 10 ஜோதிட தள ஆய்வு',
    hi: 'शीर्ष 10 ज्योतिष वेबसाइट',
    te: 'టాప్ 10 జ్యోతిష్య సైట్లు',
    ml: 'മികച്ച 10 ജ്യോതിഷ സൈറ്റുകൾ',
    kn: 'ಟಾಪ್ 10 ಜ್ಯೋತಿಷ್ಯ ತಾಣಗಳು',
    sa: 'प्रमुख-१०-ज्योतिषविश्लेषणम्',
  },
  tabTop50: {
    en: 'Top 50 Questions & Gantt',
    ta: '50 கேள்விகள் & Gantt வரைபடம்',
    hi: '50 प्रश्न एवं Gantt चार्ट',
    te: '50 ప్రశ్నలు & Gantt చార్ట్',
    ml: '50 ചോദ്യങ്ങളും Gantt ചാർട്ടും',
    kn: '50 ಪ್ರಶ್ನೆಗಳು ಮತ್ತು Gantt ನಕ್ಷೆ',
    sa: '५०-प्रश्नाः कालरेखाचित्रम्',
  },
  tabRoadmap: {
    en: '5-Year Study & Job Matrix',
    ta: '5 ஆண்டு கல்வி & தொழில்',
    hi: '5-वर्षीय शिक्षा एवं करियर',
    te: '5 ఏళ్ల విద్య & ఉద్యోగం',
    ml: '5 വർഷ പഠനവും തൊഴിലും',
    kn: '5 ವರ್ಷಗಳ ಶಿಕ್ಷಣ ಮತ್ತು ವೃತ್ತಿ',
    sa: 'पञ्चवर्षीयशिक्षावृत्तिः',
  },
  printBtn: {
    en: 'Print Report',
    ta: 'அச்சிடு',
    hi: 'प्रिंट करें',
    te: 'ప్రింట్',
    ml: 'പ്രിന്റ്',
    kn: 'ಮುದ್ರಿಸಿ',
    sa: 'मुद्रणम्',
  },
  voiceBtn: {
    en: 'Read Summary',
    ta: 'குரல் சுருக்கம்',
    hi: 'सारांश सुनें',
    te: 'సారాంశం వినండి',
    ml: 'ശബ്ദ സംഗ്രഹം',
    kn: 'ಧ್ವನಿ ಸಾರಾಂಶ',
    sa: 'ध्वनिसारांशः',
  },
  stopVoiceBtn: {
    en: 'Stop Audio',
    ta: 'நிறுத்து',
    hi: 'रोकें',
    te: 'ఆపండి',
    ml: 'നിർത്തുക',
    kn: 'ನಿಲ್ಲಿಸಿ',
    sa: 'विरमतु',
  },
};
