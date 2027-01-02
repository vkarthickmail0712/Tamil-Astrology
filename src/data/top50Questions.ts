import { NAKSHATRAS, PLANETS, RASIS } from './constants';
import { formatDegrees } from '../engine/ephemeris';
import { getCurrentMahadasa, getPlanetByKey } from './top10AstroSites';
import type { CalculatedChart, LifeAspectKey, PlanetKey } from '../types/astro';

export type QuestionCategory =
  | 'all'
  | 'identity'
  | 'education'
  | 'career'
  | 'wealth'
  | 'marriage'
  | 'family'
  | 'health'
  | 'dasa_remedy';

export interface GanttBarSegment {
  startYear: number; // e.g. 2026.0
  endYear: number;   // e.g. 2028.5
  phase: 'peak' | 'favorable' | 'caution';
  labelEn: string;
}

export interface EvaluatedQuestion {
  id: number; // 1..50
  category: Exclude<QuestionCategory, 'all'>;
  questionEn: string;
  questionTa: string;
  aspectKey: LifeAspectKey;
  housesUsed: number[];
  primaryPlanet: PlanetKey;
  score: number; // 0..100 computed dynamically from chart
  status: 'favorable' | 'moderate' | 'caution';
  windowLabel: string; // e.g. "2026 – 2028"
  answerEn: string;
  answerTa: string;
  planetaryExplanationEn: string;
  planetaryExplanationTa: string;
  remedyEn: string;
  remedyTa: string;
  ganttSegments: GanttBarSegment[];
  referencePortal: string;
}

export const QUESTION_CATEGORIES: Array<{
  key: QuestionCategory;
  labelEn: string;
  labelTa: string;
  count?: number;
}> = [
  { key: 'all', labelEn: 'All 50 Questions', labelTa: 'அனைத்து 50 கேள்விகள்' },
  { key: 'identity', labelEn: 'Personality & Purpose', labelTa: 'ஆளுமை & நோக்கம்' },
  { key: 'education', labelEn: 'Education & Exams', labelTa: 'கல்வி & தேர்வு' },
  { key: 'career', labelEn: 'Career & Business', labelTa: 'தொழில் & வியாபாரம்' },
  { key: 'wealth', labelEn: 'Wealth & Property', labelTa: 'செல்வம் & சொத்து' },
  { key: 'marriage', labelEn: 'Love & Marriage', labelTa: 'காதல் & திருமணம்' },
  { key: 'family', labelEn: 'Family & Children', labelTa: 'குடும்பம் & குழந்தை' },
  { key: 'health', labelEn: 'Health & Peace', labelTa: 'ஆரோக்கியம் & அமைதி' },
  { key: 'dasa_remedy', labelEn: 'Dasa, Dosha & Remedies', labelTa: 'திசை, தோஷம் & பரிகாரம்' },
];

interface QuestionTemplate {
  id: number;
  category: Exclude<QuestionCategory, 'all'>;
  qEn: string;
  qTa: string;
  aspect: LifeAspectKey;
  houses: number[];
  planet: PlanetKey;
  ref: string;
  remedyEn: string;
  remedyTa: string;
  focusEn: string;
  focusTa: string;
}

const TEMPLATES: QuestionTemplate[] = [
  // 1-6 Personality & Purpose
  { id: 1, category: 'identity', qEn: 'What is my core life purpose and strongest personality trait?', qTa: 'எனது வாழ்க்கை நோக்கம் மற்றும் முக்கிய ஆளுமைப் பண்பு என்ன?', aspect: 'career', houses: [1, 9], planet: 'sun', ref: 'Astro.com / Astro-Vision', focusEn: 'core identity and dharmic path', focusTa: 'ஆளுமை மற்றும் தர்மப் பாதை', remedyEn: 'Offer morning water to the Sun (Surya Arghya) on Sundays.', remedyTa: 'ஞாயிற்றுக்கிழமை காலை சூரிய நமஸ்காரம் செய்யவும்.' },
  { id: 2, category: 'identity', qEn: 'Which hidden talents or strengths should I develop first?', qTa: 'நான் முதலில் வளர்த்துக்கொள்ள வேண்டிய மறைமுகத் திறமைகள் எவை?', aspect: 'education', houses: [1, 3, 5], planet: 'mercury', ref: 'Cafe Astrology', focusEn: 'analytical skill and creative expression', focusTa: 'நுண்ணறிவு மற்றும் படைப்புத் திறன்', remedyEn: 'Keep a weekly reflective journal and practice structured communication.', remedyTa: 'புதன்கிழமை விஷ்ணு சஹஸ்ரநாமம் கேட்கவும்.' },
  { id: 3, category: 'identity', qEn: 'How strong is my emotional resilience and mental focus?', qTa: 'எனது மன உறுதியும் கவனச் சிதறலற்ற தன்மையும் எப்படி உள்ளன?', aspect: 'health', houses: [1, 4], planet: 'moon', ref: 'Prokerala', focusEn: 'emotional poise and Moon sign strength', focusTa: 'மன அமைதி மற்றும் சந்திர பலம்', remedyEn: 'Practice 10 minutes of breathing meditation on Monday evenings.', remedyTa: 'திங்கட்கிழமை சந்திர தியானம் மற்றும் பால் தானம் செய்யவும்.' },
  { id: 4, category: 'identity', qEn: 'Do I have natural leadership and public recognition potential?', qTa: 'எனக்கு இயற்கையான தலைமைப் பண்பும் சமூகப் புகழும் கிடைக்குமா?', aspect: 'career', houses: [1, 10], planet: 'sun', ref: 'AstroSage', focusEn: 'executive presence and social authority', focusTa: 'தலைமை அதிகாரம் மற்றும் புகழ்', remedyEn: 'Respect mentors and lead teams with transparent ethics.', remedyTa: 'பெரியோர் மற்றும் ஆசிரியர் ஆசியைப் பெறவும்.' },
  { id: 5, category: 'identity', qEn: 'What are my karmic lessons from past tendencies?', qTa: 'முற்பிறவி கர்மப் பாடங்கள் மற்றும் நான் கற்க வேண்டியவை எவை?', aspect: 'health', houses: [8, 12], planet: 'ketu', ref: 'Jagannatha Hora', focusEn: 'detachment, mastery, and inner growth', focusTa: 'ஆன்மிக முதிர்ச்சி மற்றும் கர்மப் பாடம்', remedyEn: 'Engage in quiet charitable service without expecting praise.', remedyTa: 'பிரதிபலன் பாராமல் அன்னதானம் செய்யவும்.' },
  { id: 6, category: 'identity', qEn: 'Which lucky directions, colors, and days boost my energy?', qTa: 'எனக்கு அதிர்ஷ்டம் தரும் திசை, நிறம் மற்றும் நாட்கள் எவை?', aspect: 'wealth', houses: [1, 5, 9], planet: 'jupiter', ref: 'Drik Panchang', focusEn: 'elemental alignment and daily Hora timing', focusTa: 'தத்துவச் சமநிலை மற்றும் சுப ஹோரை', remedyEn: 'Schedule key meetings during your ascendant lord’s Hora.', remedyTa: 'லக்னாதிபதி ஹோரையில் முக்கியப் பணிகளைத் தொடங்கவும்.' },

  // 7-12 Education & Exams
  { id: 7, category: 'education', qEn: 'Which field of study or specialization suits my chart best?', qTa: 'எனது ஜாதகத்திற்கு எந்தப் படிப்பு அல்லது துறை சிறந்தது?', aspect: 'education', houses: [4, 5], planet: 'mercury', ref: 'Astro-Vision', focusEn: 'academic aptitude and technical clarity', focusTa: 'கல்வித் தகுதி மற்றும் துறைத் தேர்வு', remedyEn: 'Study core concepts during early morning Brahma Muhurtham.', remedyTa: 'அதிகாலை பிரம்ம முகூர்த்தத்தில் படிப்பது நலம்.' },
  { id: 8, category: 'education', qEn: 'Will I succeed in competitive exams, UPSC, or certifications?', qTa: 'போட்டித் தேர்வுகள் மற்றும் சான்றிதழ் தேர்வுகளில் வெற்றி கிட்டுமா?', aspect: 'education', houses: [5, 6, 10], planet: 'mars', ref: 'AstroSage', focusEn: 'competitive grit and exam ranking momentum', focusTa: 'போட்டி மனப்பான்மை மற்றும் தேர்வு வெற்றி', remedyEn: 'Revise weak topics on Tuesdays and stay consistent with mock tests.', remedyTa: 'செவ்வாய்க்கிழமை முருகனை வழிபட்டுப் பயிற்சி எடுக்கவும்.' },
  { id: 9, category: 'education', qEn: 'When is the best period for higher studies (Masters / PhD)?', qTa: 'உயர்கல்வி (முதுகலை / ஆய்வுப் படிப்பு) தொடங்க உகந்த காலம் எது?', aspect: 'education', houses: [5, 9], planet: 'jupiter', ref: 'Jagannatha Hora', focusEn: 'academic breakthroughs and mentor blessings', focusTa: 'உயர்கல்வி மற்றும் குருவின் அருள்', remedyEn: 'Seek blessings from teachers on Thursdays before applications.', remedyTa: 'வியாழக்கிழமை தட்சிணாமூர்த்தியை வழிபடவும்.' },
  { id: 10, category: 'education', qEn: 'Are there prospects for studying abroad or international scholarships?', qTa: 'வெளிநாட்டில் படிக்கும் வாய்ப்பு மற்றும் உதவித்தொகை கிடைக்குமா?', aspect: 'education', houses: [9, 12], planet: 'rahu', ref: 'GaneshaSpeaks', focusEn: 'foreign campus admission and visa clearance', focusTa: 'வெளிநாட்டுக் கல்வி மற்றும் விசா அனுமதி', remedyEn: 'Prepare documentation thoroughly well ahead of Rahu/Jupiter transitions.', remedyTa: 'விசா மற்றும் ஆவணங்களை முன்கூட்டியே துல்லியமாகத் தயாரிக்கவும்.' },
  { id: 11, category: 'education', qEn: 'Will I pursue research, coding, medicine, law, or management?', qTa: 'ஆராய்ச்சி, தொழில்நுட்பம், மருத்துவம், சட்டம் அல்லது நிர்வாகம் எது சிறக்கும்?', aspect: 'education', houses: [5, 8, 10], planet: 'saturn', ref: 'Prokerala', focusEn: 'analytical stamina and domain mastery', focusTa: 'ஆழமான ஆய்வு மற்றும் தொழில்நுட்ப அறிவு', remedyEn: 'Deep-work practice beats multitasking during Saturn aspects.', remedyTa: 'கவனச்சிதறல் இன்றித் தொடர் பயிற்சி மேற்கொள்ளவும்.' },
  { id: 12, category: 'education', qEn: 'How can I overcome distraction or delays in completing education?', qTa: 'கல்வியில் தாமதம் மற்றும் கவனச்சிதறலை எவ்வாறு நீக்குவது?', aspect: 'education', houses: [4, 5], planet: 'moon', ref: 'Astroyogi', focusEn: 'focus recovery and memory retention', focusTa: 'நினைவாற்றல் மற்றும் படிப்பில் ஆர்வம்', remedyEn: 'Study facing East or North-East in a clutter-free desk.', remedyTa: 'கிழக்கு அல்லது வடகிழக்கு நோக்கி அமர்ந்து படிக்கவும்.' },

  // 13-20 Career & Business
  { id: 13, category: 'career', qEn: 'Am I better suited for a salaried job or independent business?', qTa: 'எனக்கு மாதச் சம்பள வேலையா அல்லது சொந்தத் தொழிலா சிறந்தது?', aspect: 'career', houses: [7, 10], planet: 'saturn', ref: 'AstroSage', focusEn: 'service stability vs entrepreneurial risk', focusTa: 'வேலை ஸ்திரத்தன்மை vs தொழில் வளர்ச்சி', remedyEn: 'Validate business ideas side-by-side before quitting stable income.', remedyTa: 'முதல் கட்டத்தில் பகுதிநேரமாகத் தொழிலைத் தொடங்கிப் பரிசோதிக்கவும்.' },
  { id: 14, category: 'career', qEn: 'When is my next major promotion, hike, or authority jump?', qTa: 'அடுத்த பெரிய பதவி உயர்வு மற்றும் ஊதிய உயர்வு எப்போது கிடைக்கும்?', aspect: 'career', houses: [10, 11], planet: 'jupiter', ref: 'Astroyogi', focusEn: 'salary appraisal and leadership elevation', focusTa: 'பதவி உயர்வு மற்றும் வருமான உயர்வு', remedyEn: 'Document measurable KPI wins prior to review windows.', remedyTa: 'வியாழக்கிழமை மஞ்சள் மலரால் குரு வழிபாடு செய்யவும்.' },
  { id: 15, category: 'career', qEn: 'Is a job change or industry switch favorable in 2026–2028?', qTa: '2026–2028-ல் வேலை மாற்றம் அல்லது துறை மாற்றம் சாதகமாக இருக்குமா?', aspect: 'career', houses: [6, 10], planet: 'mercury', ref: 'GaneshaSpeaks', focusEn: 'transition stability and offer quality', focusTa: 'வேலை மாற்ற நிலைத்தன்மை', remedyEn: 'Avoid signing abrupt job resignations during Mercury retrograde.', remedyTa: 'புத வக்ர காலத்தில் அவசர ராஜினாமா செய்ய வேண்டாம்.' },
  { id: 16, category: 'career', qEn: 'Do I have strong overseas career, onsite, or remote global earnings?', qTa: 'வெளிநாட்டு வேலை, ஆன்சைட் அல்லது உலகளாவிய வருமானம் அமையுமா?', aspect: 'career', houses: [9, 10, 12], planet: 'rahu', ref: 'Astro-Vision', focusEn: 'cross-border contracts and global teams', focusTa: 'வெளிநாட்டுப் பணி மற்றும் அந்நிய செலாவணி', remedyEn: 'Keep passport/certifications updated ahead of nodal transit shifts.', remedyTa: 'பயண ஆவணங்களைத் தயார் நிலையில் வைத்திருக்கவும்.' },
  { id: 17, category: 'career', qEn: 'Are government jobs, PSU, or administrative roles promised?', qTa: 'அரசு வேலை அல்லது நிர்வாக அதிகாரப் பதவி யோகம் உள்ளதா?', aspect: 'career', houses: [1, 9, 10], planet: 'sun', ref: 'AstroSage', focusEn: 'public-sector authority and institutional service', focusTa: 'அரசுப் பதவி மற்றும் அதிகாரம்', remedyEn: 'Build disciplined daily mock routines and honor elders.', remedyTa: 'ஞாயிறு ஆதித்ய ஹிருதயம் பாராயணம் செய்யவும்.' },
  { id: 18, category: 'career', qEn: 'Will business partnerships bring profit or friction?', qTa: 'கூட்டுத் தொழில் லாபம் தருமா அல்லது கருத்து வேறுபாடு ஏற்படுமா?', aspect: 'career', houses: [7, 11], planet: 'venus', ref: 'Clickastro', focusEn: 'partnership contracts and profit sharing', focusTa: 'கூட்டாளி ஒத்துழைப்பு மற்றும் ஒப்பந்தம்', remedyEn: 'Keep written legal equity clauses and transparent audits.', remedyTa: 'கூட்டுத் தொழிலில் எழுத்துப்பூர்வ ஒப்பந்தம் அவசியம்.' },
  { id: 19, category: 'career', qEn: 'What career peak decade defines my lifelong reputation?', qTa: 'வாழ்நாள் புகழையும் உச்சத்தையும் தரும் தொழில் தசாப்தம் எது?', aspect: 'career', houses: [9, 10], planet: 'saturn', ref: 'Jagannatha Hora', focusEn: 'legacy building and senior leadership', focusTa: 'நீண்டகாலப் புகழ் மற்றும் சாதனை', remedyEn: 'Consistency and ethical governance multiply Saturn rewards.', remedyTa: 'சனிக்கிழமை எளியோருக்கு உணவு உதவி செய்யவும்.' },
  { id: 20, category: 'career', qEn: 'How can I neutralize workplace politics or boss conflicts?', qTa: 'பணியிட அரசியல் மற்றும் மேலதிகாரி சிக்கலைத் தவிர்ப்பது எப்படி?', aspect: 'career', houses: [6, 10], planet: 'mars', ref: 'Drik Panchang', focusEn: 'diplomatic balance and conflict resolution', focusTa: 'பணியிட நிதானம் மற்றும் சுமூக உறவு', remedyEn: 'Respond in writing calmly and avoid reactive debates on Rahu Kaalam.', remedyTa: 'ராகு காலத்தில் முக்கிய விவாதங்களைத் தவிர்க்கவும்.' },

  // 21-26 Wealth & Property
  { id: 21, category: 'wealth', qEn: 'When will my financial stability and cashflow improve significantly?', qTa: 'பொருளாதார நிலை மற்றும் பணப்புழக்கம் எப்போது கணிசமாக உயரும்?', aspect: 'wealth', houses: [2, 11], planet: 'jupiter', ref: 'Astroyogi', focusEn: 'income growth and surplus savings', focusTa: 'வருமான உயர்வு மற்றும் சேமிப்பு', remedyEn: 'Automate monthly investments on auspicious waxing-moon days.', remedyTa: 'வளர்பிறை சுப நாளில் சேமிப்பைத் தொடங்கவும்.' },
  { id: 22, category: 'wealth', qEn: 'When is the best time to buy a house, land, or real estate?', qTa: 'சொந்த வீடு, நிலம் அல்லது சொத்து வாங்க சிறந்த காலம் எது?', aspect: 'property', houses: [4, 11], planet: 'mars', ref: 'Astro-Vision', focusEn: 'property registration and Vastu alignment', focusTa: 'வீடு/நிலம் வாங்கும் யோகம்', remedyEn: 'Verify land titles carefully and check Vastu orientation before booking.', remedyTa: 'செவ்வாய்க்கிழமை பூமி பூஜை மற்றும் ஆவணச் சரிபார்ப்பு அவசியம்.' },
  { id: 23, category: 'wealth', qEn: 'When will I purchase or upgrade a vehicle comfortably?', qTa: 'புதிய வாகனம் வாங்கும் அல்லது மாற்றும் யோகம் எப்போது?', aspect: 'property', houses: [4], planet: 'venus', ref: 'Drik Panchang', focusEn: 'comfort asset acquisition and mobility', focusTa: 'வாகன யோகம் மற்றும் சுகம்', remedyEn: 'Avoid vehicle delivery on Kari Naal or Ashtami tithi.', remedyTa: 'கரிநாள் மற்றும் அஷ்டமி தவிர்த்து வாகனம் வாங்கவும்.' },
  { id: 24, category: 'wealth', qEn: 'Will I successfully clear existing loans and debts soon?', qTa: 'தற்போதுள்ள கடன்கள் எப்போது முழுமையாக அடையும்?', aspect: 'wealth', houses: [6, 11], planet: 'saturn', ref: 'Prokerala', focusEn: 'debt reduction and interest relief', focusTa: 'கடன் நிவாரணம் மற்றும் மீட்பு', remedyEn: 'Pay small principal reductions on Tuesdays (Rinamochana timing).', remedyTa: 'செவ்வாய்க்கிழமை கடன் தொகையைச் சிறிய அளவாவது திருப்பிச் செலுத்தவும்.' },
  { id: 25, category: 'wealth', qEn: 'Is stock trading, crypto, or long-term equity safer for me?', qTa: 'பங்குச்சந்தை வர்த்தகமா அல்லது நீண்டகால முதலீடா பாதுகாப்பானது?', aspect: 'wealth', houses: [5, 8, 11], planet: 'mercury', ref: 'AstroSage', focusEn: 'speculative risk vs compounding assets', focusTa: 'முதலீட்டுப் பாதுகாப்பு மற்றும் வளர்ச்சி', remedyEn: 'Avoid high-leverage intraday bets during adverse Rahu/Moon phases.', remedyTa: 'அதிக ஆபத்து கொண்ட ஊக வர்த்தகத்தைத் தவிர்க்கவும்.' },
  { id: 26, category: 'wealth', qEn: 'Are ancestral property gains or inheritance indicated in my chart?', qTa: 'பூர்வீகச் சொத்து அல்லது பரம்பரைச் செல்வம் கிடைக்குமா?', aspect: 'property', houses: [2, 8, 9], planet: 'jupiter', ref: 'Jagannatha Hora', focusEn: 'family estate settlements and lineage gifts', focusTa: 'பூர்வீகச் சொத்து மற்றும் குடும்ப உரிமை', remedyEn: 'Resolve ancestral documentation amicably with elder mediators.', remedyTa: 'குடும்பப் பெரியவர்களின் வழிகாட்டுதலில் சொத்து விவகாரம் பேசவும்.' },

  // 27-34 Love & Marriage
  { id: 27, category: 'marriage', qEn: 'When is the most auspicious marriage timing window for me?', qTa: 'எனக்குத் திருமணம் நடைபெற மிகவும் உகந்த காலம் எது?', aspect: 'marriage', houses: [2, 7, 11], planet: 'venus', ref: 'Clickastro', focusEn: 'Vivaha yogam and transit Guru-Sani link', focusTa: 'திருமண யோகம் மற்றும் குரு பலம்', remedyEn: 'Match charts strictly on Rajju, Papasamyam, and Dasa Sandhi.', remedyTa: 'ரஜ்ஜு, பாப சாம்யம், தசா சந்தி சரிபார்த்துத் திருமணம் நிச்சயிக்கவும்.' },
  { id: 28, category: 'marriage', qEn: 'Is love marriage or arranged marriage stronger in my horoscope?', qTa: 'என் ஜாதகத்தில் காதல் திருமணமா அல்லது நிச்சயிக்கப்பட்ட திருமணமா?', aspect: 'marriage', houses: [5, 7], planet: 'venus', ref: 'AstroSage', focusEn: '5th-7th house romance vs family alliance', focusTa: '5–7-ம் வீட்டு இணைப்பு மற்றும் குடும்பச் சம்மதம்', remedyEn: 'Balance personal choice with elder family blessings for lasting joy.', remedyTa: 'பெற்றோர் ஆசியுடன் எடுக்கும் முடிவு நிலைக்கும்.' },
  { id: 29, category: 'marriage', qEn: 'What nature, profession, and background will my spouse have?', qTa: 'எனது வாழ்க்கைத் துணையின் குணம், தொழில் மற்றும் பின்னணி எப்படி இருக்கும்?', aspect: 'marriage', houses: [7, 10], planet: 'jupiter', ref: 'Astro-Vision', focusEn: 'D-9 Navamsa spouse profile and dignity', focusTa: 'நவாம்சம் வழித் துணையின் தன்மை', remedyEn: 'Examine House 7 in both D-1 Rasi and D-9 Navamsa together.', remedyTa: 'ராசி மற்றும் நவாம்சம் 7-ம் வீட்டை இணைத்துப் பார்க்கவும்.' },
  { id: 30, category: 'marriage', qEn: 'Is there any Chevvai (Kuja) or Naga Dosham affecting marriage?', qTa: 'திருமணத்தைத் தாமதப்படுத்தும் செவ்வாய் அல்லது நாகதோஷம் உள்ளதா?', aspect: 'marriage', houses: [2, 7, 8], planet: 'mars', ref: 'Clickastro', focusEn: 'dosha balance and cancellation check', focusTa: 'தோஷச் சமநிலை மற்றும் நிவர்த்தி', remedyEn: 'Visit Vaitheeswaran Koil / Thirunageswaram remedies if dosham is active.', remedyTa: 'வைத்தீஸ்வரன் கோயில் / திருநாகேஸ்வரம் வழிபாடு நலம்.' },
  { id: 31, category: 'marriage', qEn: 'From which direction or city might my future partner come?', qTa: 'எனது வாழ்க்கைத் துணை எந்தத் திசை அல்லது ஊரிலிருந்து வருவார்?', aspect: 'marriage', houses: [7, 9], planet: 'venus', ref: 'Prokerala', focusEn: '7th lord sign direction and travel arc', focusTa: '7-ம் அதிபதி திசை மற்றும் தூரம்', remedyEn: 'Stay open to profiles matched through extended family and verified portals.', remedyTa: 'குடும்ப நண்பர்கள் மற்றும் நம்பகமான வழிகளில் தேடவும்.' },
  { id: 32, category: 'marriage', qEn: 'How will my marital harmony and communication be after marriage?', qTa: 'திருமணத்திற்குப் பின் தாம்பத்திய ஒற்றுமை எப்படி இருக்கும்?', aspect: 'marriage', houses: [2, 7], planet: 'moon', ref: 'Astroyogi', focusEn: 'mutual empathy and household peace', focusTa: 'பரஸ்பர புரிதல் மற்றும் இல்லற அமைதி', remedyEn: 'Protect evening quality time and avoid ego arguments on Tuesdays.', remedyTa: 'மாதம் ஒருமுறை கோயிலுக்கு இருவரும் இணைந்து செல்லவும்.' },
  { id: 33, category: 'marriage', qEn: 'What pre-marriage Parigaram or homam strengthens our bond?', qTa: 'திருமணத்திற்கு முன் செய்ய வேண்டிய சிறந்த பரிகாரம் மற்றும் ஹோமம் எது?', aspect: 'marriage', houses: [7, 9], planet: 'jupiter', ref: 'Drik Panchang', focusEn: 'pre-marital spiritual cleansing', focusTa: 'திருமண முன் பரிகார வழிபாடு', remedyEn: 'Perform Kula Deivam worship and Ganapathy/Navagraha homam before wedding.', remedyTa: 'குலதெய்வ வழிபாடு மற்றும் நவக்கிரக ஹோமம் செய்யவும்.' },
  { id: 34, category: 'marriage', qEn: 'Are delays in finding a match temporary, and when do they lift?', qTa: 'வரன் அமைய ஏற்படும் தாமதம் எப்போது நீங்கும்?', aspect: 'marriage', houses: [7, 12], planet: 'saturn', ref: 'GaneshaSpeaks', focusEn: 'delay dissolution and transit activation', focusTa: 'தாமத நிவர்த்தி மற்றும் குரு பார்வை', remedyEn: 'Light a ghee lamp on Fridays and offer white sweets to elders.', remedyTa: 'வெள்ளிக்கிழமை நெய் தீபம் ஏற்றி அம்பாளை வழிபடவும்.' },

  // 35-39 Family & Children
  { id: 35, category: 'family', qEn: 'How harmonious is my relationship with parents and relatives?', qTa: 'பெற்றோர் மற்றும் உறவினர்களுடனான எனது உறவு எப்படி இருக்கும்?', aspect: 'marriage', houses: [2, 4, 9], planet: 'moon', ref: 'Astro-Vision', focusEn: 'maternal warmth, paternal respect, kinship', focusTa: 'தாய், தந்தை மற்றும் சுற்றத்தார் ஆதரவு', remedyEn: 'Visit ancestral family temples yearly to strengthen lineage harmony.', remedyTa: 'ஆண்டுதோறும் குலதெய்வக் கோயிலுக்குச் செல்லவும்.' },
  { id: 36, category: 'family', qEn: 'What does my chart indicate about children (Putra Bhagyam)?', qTa: 'குழந்தைப் பாக்கியம் (புத்திர யோகம்) பற்றி எனது ஜாதகம் என்ன சொல்கிறது?', aspect: 'marriage', houses: [5, 9], planet: 'jupiter', ref: 'Prokerala', focusEn: '5th house strength and Jupiter blessings', focusTa: '5-ம் வீட்டு பலம் மற்றும் குரு ஆசி', remedyEn: 'Recite Santana Gopala mantra or offer yellow fruits on Thursdays.', remedyTa: 'வியாழக்கிழமை தட்சிணாமூர்த்திக்கு மஞ்சள் பழம் படைக்கவும்.' },
  { id: 37, category: 'family', qEn: 'Will siblings support my long-term goals and family matters?', qTa: 'சகோதர–சகோதரிகளின் ஆதரவு என் இலக்குகளுக்குக் கிடைக்குமா?', aspect: 'marriage', houses: [3, 11], planet: 'mars', ref: 'AstroSage', focusEn: 'younger and elder sibling alignment', focusTa: 'இளைய மற்றும் மூத்த சகோதர ஆதரவு', remedyEn: 'Keep financial expectations clear and share festival celebrations.', remedyTa: 'பண்டிகை நாட்களில் குடும்ப ஒற்றுமையைப் பேணவும்.' },
  { id: 38, category: 'family', qEn: 'Will I settle near my birthplace or relocate far from family?', qTa: 'பிறந்த ஊரிலேயே இருப்பேனா அல்லது வேறு ஊர்/நாடு செல்வேனா?', aspect: 'property', houses: [4, 12], planet: 'rahu', ref: 'Cafe Astrology', focusEn: 'domestic root vs relocation horizon', focusTa: 'சொந்த ஊர் நிலை vs இடமாற்றம்', remedyEn: 'Maintain weekly calls and digital ties even when living abroad.', remedyTa: 'தொலைவில் இருந்தாலும் குடும்பத் தொடர்பைத் தொடர்ந்து பேணவும்.' },
  { id: 39, category: 'family', qEn: 'Is family business expansion or joint household harmony favored?', qTa: 'குடும்பத் தொழில் விரிவாக்கம் மற்றும் கூட்டுக் குடும்ப ஒற்றுமை சிறக்குமா?', aspect: 'wealth', houses: [2, 4, 10], planet: 'jupiter', ref: 'Clickastro', focusEn: 'generational continuity and shared trust', focusTa: 'தலைமுறைத் தொழில் மற்றும் ஒற்றுமை', remedyEn: 'Define clear roles between family elders and younger generation.', remedyTa: 'தலைமுறைகளுக்கு இடையே பணிப் பகிர்வைத் தெளிவுபடுத்தவும்.' },

  // 40-44 Health & Peace
  { id: 40, category: 'health', qEn: 'Which wellness areas deserve extra preventive care?', qTa: 'எந்த ஆரோக்கியப் பகுதிகளில் முன்னெச்சரிக்கை தேவை?', aspect: 'health', houses: [1, 6, 8], planet: 'saturn', ref: 'Astro-Vision', focusEn: 'constitution balance and preventive checks', focusTa: 'உடல் நல முன்னெச்சரிக்கை மற்றும் பரிசோதனை', remedyEn: 'Schedule annual routine bloodwork and sleep before 11 PM.', remedyTa: 'ஆண்டுதோறும் முழு உடல் பரிசோதனை செய்யவும்.' },
  { id: 41, category: 'health', qEn: 'How can I manage stress, sleep quality, and overthinking?', qTa: 'மன அழுத்தம், தூக்கக் குறைவு மற்றும் அதிக சிந்தனையைக் குறைப்பது எப்படி?', aspect: 'health', houses: [4, 12], planet: 'moon', ref: 'Cafe Astrology', focusEn: 'nervous calm and restorative sleep', focusTa: 'மன அமைதி மற்றும் நல்ல தூக்கம்', remedyEn: 'Limit screen glow 45 minutes before bed and practice slow pranayama.', remedyTa: 'இரவு உறங்கும் முன் பிராணாயாமம் செய்யவும்.' },
  { id: 42, category: 'health', qEn: 'What does my longevity and overall vitality scale look like?', qTa: 'எனது ஆயுள் பலம் மற்றும் உடல் ஆற்றல் அளவு எப்படி உள்ளது?', aspect: 'health', houses: [1, 8], planet: 'saturn', ref: 'Jagannatha Hora', focusEn: 'Ayur strength and steady stamina', focusTa: 'ஆயுள் பலம் மற்றும் ஆரோக்கிய ஆற்றல்', remedyEn: 'Prioritize brisk morning walking and whole-food nutrition.', remedyTa: 'தினசரி நடைப்பயிற்சி மற்றும் சமச்சீர் உணவு பழகவும்.' },
  { id: 43, category: 'health', qEn: 'When should I be extra cautious about travel or driving safety?', qTa: 'பயணம் மற்றும் வாகன ஓட்டுதலில் எப்போது கூடுதல் கவனம் தேவை?', aspect: 'health', houses: [3, 6, 8], planet: 'mars', ref: 'Drik Panchang', focusEn: 'road caution and transit alerts', focusTa: 'பயணப் பாதுகாப்பு மற்றும் கவனம்', remedyEn: 'Avoid rushed night drives during Ashtami or Rahu Kaalam transits.', remedyTa: 'ராகு காலம் மற்றும் இரவு நேர வேகப் பயணத்தைத் தவிர்க்கவும்.' },
  { id: 44, category: 'health', qEn: 'Which spiritual practice brings deepest peace to my mind?', qTa: 'எனது மனத்திற்கு ஆழமான அமைதி தரும் ஆன்மிகப் பயிற்சி எது?', aspect: 'health', houses: [9, 12], planet: 'ketu', ref: 'Prokerala', focusEn: 'sattvic grounding and inner peace', focusTa: 'மனநிம்மதி மற்றும் தியானப் பயிற்சி', remedyEn: 'Dedicate 15 quiet minutes daily to mantra listening or temple visits.', remedyTa: 'தினமும் 15 நிமிடம் மந்திரம் கேட்டுத் தியானம் செய்யவும்.' },

  // 45-50 Dasa, Doshas & Remedies
  { id: 45, category: 'dasa_remedy', qEn: 'How favorable is my current Mahadasa & Bhukti period?', qTa: 'எனது தற்போதைய மகாதிசை மற்றும் புத்தி காலம் எவ்வளவு சாதகம்?', aspect: 'career', houses: [1, 9, 10], planet: 'jupiter', ref: 'Jagannatha Hora', focusEn: 'active planetary period potency', focusTa: 'நடப்பு தசா–புத்தி பலன்', remedyEn: 'Align big goals with your running Bhukti lord’s strengths.', remedyTa: 'நடப்பு புத்திநாதனுக்குரிய வழிபாட்டைச் செய்யவும்.' },
  { id: 46, category: 'dasa_remedy', qEn: 'What impact do 2026–2027 Guru & Sani transits have on my Rasi?', qTa: '2026–2027 குரு மற்றும் சனி பெயர்ச்சி எனது ராசிக்கு என்ன பலன் தரும்?', aspect: 'wealth', houses: [1, 2, 11], planet: 'saturn', ref: 'Drik Panchang', focusEn: 'Gocharam transits from Moon sign', focusTa: 'கோச்சார குரு–சனி சஞ்சாரப் பலன்', remedyEn: 'Track upcoming transit dates via the Transit Video Studio.', remedyTa: 'கோச்சாரப் பெயர்ச்சி வீடியோவில் கால அட்டவணையைக் காண்க.' },
  { id: 47, category: 'dasa_remedy', qEn: 'Is Sade Sati (Ezharaai Sani) or Ashtama Sani affecting me now?', qTa: 'எனக்குத் தற்போது ஏழரை சனி அல்லது அஷ்டம சனி நடக்கிறதா?', aspect: 'health', houses: [1, 8, 12], planet: 'saturn', ref: 'AstroSage', focusEn: 'Saturn Gocharam distance from Moon', focusTa: 'சந்திரனிலிருந்து சனியின் நிலை', remedyEn: 'Offer sesame oil lamp on Saturdays and practice patient consistency.', remedyTa: 'சனிக்கிழமை எள் தீபம் ஏற்றிச் சனி பகவானை வழிபடவும்.' },
  { id: 48, category: 'dasa_remedy', qEn: 'Which Navagraha temple pilgrimage is most beneficial for me?', qTa: 'எனக்கு மிகவும் பலன் தரும் நவக்கிரகத் திருத்தலம் எது?', aspect: 'health', houses: [9, 12], planet: 'jupiter', ref: 'Clickastro', focusEn: 'remedial pilgrimage alignment', focusTa: 'பரிகாரத் தல வழிபாடு', remedyEn: 'Open Parigaram & Temple Maps under Explore for exact routes.', remedyTa: 'மேலும் → பரிகாரம் & தலங்கள் பகுதியில் கோயில் வழிகளைக் காண்க.' },
  { id: 49, category: 'dasa_remedy', qEn: 'Should I wear a gemstone, mantra, or charity-based remedy?', qTa: 'ரத்தினக் கல் அணிய வேண்டுமா அல்லது மந்திர/தானப் பரிகாரம் போதுமா?', aspect: 'wealth', houses: [1, 5, 9], planet: 'jupiter', ref: 'GaneshaSpeaks', focusEn: 'safe non-invasive Vedic remedies', focusTa: 'பாதுகாப்பான வேதப் பரிகார முறை', remedyEn: 'Prefer mantra, charity, and temple prayer first before any gemstone.', remedyTa: 'கல் அணிவதற்கு முன் மந்திரமும் தானமும் முதலில் செய்யவும்.' },
  { id: 50, category: 'dasa_remedy', qEn: 'What is my top priority action roadmap for the next 10 years?', qTa: 'அடுத்த 10 ஆண்டுகளுக்கான எனது முக்கிய செயல் திட்டம் என்ன?', aspect: 'career', houses: [1, 9, 10, 11], planet: 'jupiter', ref: 'Astro-Vision / JHora', focusEn: 'decade-long strategic life timeline', focusTa: '10-ஆண்டு வாழ்க்கை வளர்ச்சித் திட்டம்', remedyEn: 'Review your peak Gantt segments every 6 months and stay adaptable.', remedyTa: 'ஒவ்வொரு 6 மாதமும் Gantt வரைபடத்தை மதிப்பீடு செய்து செயல்படவும்.' },
];

export function evaluateTop50Questions(chart: CalculatedChart): EvaluatedQuestion[] {
  const { md, bh } = getCurrentMahadasa(chart);
  const startYear = 2026;
  const lagnaName = RASIS[chart.lagna.rasiIndex].en;
  const lagnaTa = RASIS[chart.lagna.rasiIndex].ta;

  return TEMPLATES.map((tpl) => {
    const planetPos = getPlanetByKey(chart, tpl.planet);
    const houseSavs = tpl.houses.map((h) => chart.ashtakavarga.totals[(chart.lagna.rasiIndex + h - 1) % 12]);
    const avgSav = houseSavs.reduce((a, b) => a + b, 0) / houseSavs.length;

    const digBonus: Record<string, number> = {
      exalted: 16, own: 12, friendly: 6, neutral: 0, enemy: -6, debilitated: -11,
    };

    const aspectAvg = (md.aspects[tpl.aspect] + bh.aspects[tpl.aspect]) / 2; // 1..5
    let score = Math.round(52 + aspectAvg * 6.5 + (digBonus[planetPos.dignity] ?? 0) + (avgSav - 27) * 1.1);
    if (planetPos.isCombust) score -= 4;
    if (planetPos.isRetrograde) score += 2;
    if (tpl.id === 30 && chart.chevvaiDosham.hasDosham) score -= 12;
    if (tpl.id === 30 && chart.nagaDosham.hasDosham) score -= 6;
    score = Math.max(38, Math.min(96, score));

    const status: EvaluatedQuestion['status'] =
      score >= 74 ? 'favorable' : score >= 58 ? 'moderate' : 'caution';

    // Build realistic 10-year Gantt timeline bars (2026..2035) driven by chart's Mahadasas/Bhuktis
    const segments: GanttBarSegment[] = [];
    for (let y = startYear; y < startYear + 10; y += 2) {
      const midT = Date.UTC(y + 1, 0, 1);
      const yMd = chart.mahadasas.find((m) => midT >= m.start.getTime() && midT <= m.end.getTime()) || md;
      const yBh = yMd.bhuktis.find((b) => midT >= b.start.getTime() && midT <= b.end.getTime()) || bh;
      const windowScore = (yMd.aspects[tpl.aspect] + yBh.aspects[tpl.aspect]) * 10 + (digBonus[planetPos.dignity] ?? 0) * 0.6;
      const phase: GanttBarSegment['phase'] =
        windowScore >= 72 ? 'peak' : windowScore >= 54 ? 'favorable' : 'caution';

      const endYear = Math.min(startYear + 10, y + 2);
      segments.push({
        startYear: y,
        endYear,
        phase,
        labelEn: `${PLANETS[yMd.lord].shortEn}/${PLANETS[yBh.lord].shortEn}`,
      });
    }

    const bestSeg = segments.find((s) => s.phase === 'peak') || segments.find((s) => s.phase === 'favorable') || segments[0];
    const windowLabel = `${Math.floor(bestSeg.startYear)} – ${Math.floor(bestSeg.endYear)}`;

    const hText = tpl.houses.map((h) => `H${h}`).join(', ');
    const statusWordEn = status === 'favorable' ? 'strongly supportive' : status === 'moderate' ? 'steadily progressive' : 'calling for careful pacing';
    const statusWordTa = status === 'favorable' ? 'மிகவும் சாதகமாக' : status === 'moderate' ? 'சீரான வளர்ச்சியுடன்' : 'கவனமாகச் செயல்பட வேண்டியதாக';

    const planetStateEn = [
      planetPos.dignity,
      planetPos.isRetrograde ? 'Retrograde' : null,
      planetPos.isCombust ? 'Combust' : null,
    ].filter(Boolean).join(', ');
    const planetStateTa = [
      planetPos.dignity,
      planetPos.isRetrograde ? 'வக்ரம்' : null,
      planetPos.isCombust ? 'அஸ்தமனம்' : null,
    ].filter(Boolean).join(', ');

    const houseLordDetailsEn = tpl.houses.map((h) => {
      const rIdx = (chart.lagna.rasiIndex + h - 1) % 12;
      const lordKey = RASIS[rIdx].lord;
      const lPos = getPlanetByKey(chart, lordKey);
      const sav = chart.ashtakavarga.totals[rIdx];
      return `H${h} (${RASIS[rIdx].en}, ${sav} SAV) → lord ${PLANETS[lordKey].shortEn} in H${lPos.bhavaIndex + 1} (${RASIS[lPos.rasiIndex].code}, ${lPos.dignity})`;
    }).join(' · ');

    const houseLordDetailsTa = tpl.houses.map((h) => {
      const rIdx = (chart.lagna.rasiIndex + h - 1) % 12;
      const lordKey = RASIS[rIdx].lord;
      const lPos = getPlanetByKey(chart, lordKey);
      const sav = chart.ashtakavarga.totals[rIdx];
      return `${h}-ம் வீடு (${RASIS[rIdx].ta}, ${sav} பரல்) → அதிபதி ${PLANETS[lordKey].shortTa} ${lPos.bhavaIndex + 1}-ம் வீட்டில்`;
    }).join(' · ');

    const planetaryExplanationEn = `${PLANETS[tpl.planet].en} at ${formatDegrees(planetPos.degreeInRasi)} in ${RASIS[planetPos.rasiIndex].en} (H${planetPos.bhavaIndex + 1}, ${NAKSHATRAS[planetPos.nakshatraIndex].en} Pada ${planetPos.pada}, D-9 ${RASIS[planetPos.navamsaIndex].en}; ${planetStateEn}). House Lords: ${houseLordDetailsEn}. Running Dasa: ${PLANETS[md.lord].shortEn}–${PLANETS[bh.lord].shortEn} (${md.aspects[tpl.aspect]}/5 MD, ${bh.aspects[tpl.aspect]}/5 BH).`;

    const planetaryExplanationTa = `${PLANETS[tpl.planet].tamilName} ${RASIS[planetPos.rasiIndex].ta} ராசியில் ${formatDegrees(planetPos.degreeInRasi)} (${planetPos.bhavaIndex + 1}-ம் வீடு, ${NAKSHATRAS[planetPos.nakshatraIndex].ta} பாதம் ${planetPos.pada}, நவாம்சம் ${RASIS[planetPos.navamsaIndex].ta}; ${planetStateTa}). வீட்டு அதிபதிகள்: ${houseLordDetailsTa}. நடப்பு திசை: ${PLANETS[md.lord].shortTa}–${PLANETS[bh.lord].shortTa} (${md.aspects[tpl.aspect]}/5).`;

    return {
      id: tpl.id,
      category: tpl.category,
      questionEn: tpl.qEn,
      questionTa: tpl.qTa,
      aspectKey: tpl.aspect,
      housesUsed: tpl.houses,
      primaryPlanet: tpl.planet,
      score,
      status,
      windowLabel,
      answerEn: `Based on your ${lagnaName} Lagna (${hText}; avg ${Math.round(avgSav)} SAV bindus) and ${PLANETS[tpl.planet].en} in House ${planetPos.bhavaIndex + 1} (${planetPos.dignity}), outlook for ${tpl.focusEn} is ${statusWordEn} (${score}/100). Strongest activation window appears around ${windowLabel}.`,
      answerTa: `உங்கள் ${lagnaTa} லக்னம் (${hText}; சராசரி ${Math.round(avgSav)} பரல்கள்) மற்றும் ${planetPos.bhavaIndex + 1}-ம் வீட்டில் உள்ள ${PLANETS[tpl.planet].tamilName} அடிப்படையில், ${tpl.focusTa} ${statusWordTa} (${score}/100) உள்ளது. முக்கிய காலம்: ${windowLabel}.`,
      planetaryExplanationEn,
      planetaryExplanationTa,
      remedyEn: tpl.remedyEn,
      remedyTa: tpl.remedyTa,
      ganttSegments: segments,
      referencePortal: tpl.ref,
    };
  });
}
