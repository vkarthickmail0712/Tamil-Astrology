import { DASA_YEARS, NAKSHATRAS, PLANETS, RASIS, VIMSOTTARI_ORDER } from '../data/constants';
import { norm180, norm360 } from './ephemeris';
import type { CalculatedChart, PlanetKey } from '../types/astro';

// Devanagari labels for Hindi & Sanskrit Kundali views
export const HINDI_RASIS = [
  'मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या',
  'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुम्भ', 'मीन',
];

export const SANSKRIT_RASIS = [
  'मेषः', 'वृषभः', 'मिथुनम्', 'कर्कः', 'सिंहः', 'कन्या',
  'तुला', 'वृश्चिकः', 'धनुः', 'मकरः', 'कुम्भः', 'मीनः',
];

export const HINDI_PLANETS: Record<PlanetKey | 'lagna', string> = {
  lagna: 'लग्न',
  sun: 'सूर्य',
  moon: 'चन्द्र',
  mars: 'मंगल',
  mercury: 'बुध',
  jupiter: 'गुरु',
  venus: 'शुक्र',
  saturn: 'शनि',
  rahu: 'राहु',
  ketu: 'केतु',
};

export interface KpRow {
  body: PlanetKey | 'lagna';
  siderealLon: number;
  rasiIndex: number;
  signLord: PlanetKey;
  starLord: PlanetKey;
  subLord: PlanetKey;
}

/**
 * Exact KP (Krishnamurti Paddhati) Star Lord -> Sub Lord subdivision across each 13°20' Nakshatra.
 */
export function computeKpSubLords(chart: CalculatedChart): KpRow[] {
  const nakSize = 360 / 27; // 13.333333°
  const calcRow = (body: PlanetKey | 'lagna', lon: number): KpRow => {
    const nLon = norm360(lon);
    const rasiIndex = Math.floor(nLon / 30);
    const signLord = RASIS[rasiIndex].lord;
    const nakIdx = Math.floor(nLon / nakSize) % 27;
    const starLord = NAKSHATRAS[nakIdx].lord;
    const degInNak = nLon % nakSize;

    // Sub-lord sequence starts from the Star Lord itself in Vimsottari order
    const startIdx = VIMSOTTARI_ORDER.indexOf(starLord);
    let cursor = 0;
    let subLord: PlanetKey = starLord;
    for (let i = 0; i < 9; i++) {
      const candidate = VIMSOTTARI_ORDER[(startIdx + i) % 9];
      const span = (nakSize * DASA_YEARS[candidate]) / 120;
      if (degInNak <= cursor + span + 1e-9) {
        subLord = candidate;
        break;
      }
      cursor += span;
    }

    return { body, siderealLon: nLon, rasiIndex, signLord, starLord, subLord };
  };

  return [
    calcRow('lagna', chart.lagna.longitude),
    ...chart.planets.map((p) => calcRow(p.key as PlanetKey, p.longitude)),
  ];
}

export interface JaiminiKaraka {
  code: string;
  nameEn: string;
  nameSa: string;
  planet: PlanetKey;
  degreeInRasi: number;
  meaningEn: string;
  meaningTa: string;
}

export function computeJaiminiKarakas(chart: CalculatedChart): JaiminiKaraka[] {
  // Classical 7-Karaka scheme (Sun through Saturn sorted descending by degree in sign)
  const seven = chart.planets
    .filter((p) => p.key !== 'rahu' && p.key !== 'ketu')
    .sort((a, b) => b.degreeInRasi - a.degreeInRasi);

  const defs = [
    ['AK', 'Atmakaraka', 'आत्मकारकः', 'Soul purpose & central life lesson', 'ஆன்ம நோக்கம் மற்றும் வாழ்க்கைப் பாடம்'],
    ['AmK', 'Amatyakaraka', 'अमात्यकारकः', 'Career, counsel & public achievement', 'தொழில் மற்றும் உயர் பதவி'],
    ['BK', 'Bhratrukaraka', 'भ्रातृकारकः', 'Siblings, mentors & courage', 'சகோதரர் மற்றும் குரு வழிகாட்டல்'],
    ['MK', 'Matrukaraka', 'मातृकारकः', 'Mother, home & inner peace', 'தாயார், இல்லம் மற்றும் மன அமைதி'],
    ['PK', 'Putrakaraka', 'पुत्रकारकः', 'Children, creativity & intellect', 'சந்ததி மற்றும் படைப்பாற்றல்'],
    ['GK', 'Gnatikaraka', 'ज्ञातिकारकः', 'Obstacles, resilience & health care', 'தடைகளை வெல்லும் திறன் மற்றும் நலம்'],
    ['DK', 'Darakaraka', 'दारकारकः', 'Spouse, partnerships & harmony', 'வாழ்க்கைத்துணை மற்றும் கூட்டாண்மை'],
  ];

  return seven.map((p, i) => ({
    code: defs[i][0],
    nameEn: defs[i][1],
    nameSa: defs[i][2],
    planet: p.key as PlanetKey,
    degreeInRasi: p.degreeInRasi,
    meaningEn: defs[i][3],
    meaningTa: defs[i][4],
  }));
}

export interface WesternSummary {
  sunSign: string;
  moonSign: string;
  risingSign: string;
  elements: Record<'Fire' | 'Earth' | 'Air' | 'Water', number>;
  aspects: Array<{ a: PlanetKey; b: PlanetKey; aspect: string; orb: number }>;
}

const ELEMENT_BY_RASI: Array<'Fire' | 'Earth' | 'Air' | 'Water'> = [
  'Fire', 'Earth', 'Air', 'Water',
  'Fire', 'Earth', 'Air', 'Water',
  'Fire', 'Earth', 'Air', 'Water',
];

export function computeWesternTropical(chart: CalculatedChart): WesternSummary {
  const trop = (sid: number) => norm360(sid + chart.ayanamsaDegrees);
  const rasiName = (sid: number) => RASIS[Math.floor(trop(sid) / 30)].en;

  const elements: Record<'Fire' | 'Earth' | 'Air' | 'Water', number> = {
    Fire: 0, Earth: 0, Air: 0, Water: 0,
  };
  const seven = chart.planets.filter((p) => p.key !== 'rahu' && p.key !== 'ketu');
  for (const p of seven) {
    const rIdx = Math.floor(trop(p.longitude) / 30);
    elements[ELEMENT_BY_RASI[rIdx]] += 1;
  }

  const aspectTargets = [
    { name: 'Conjunction (0°)', angle: 0, orb: 8 },
    { name: 'Sextile (60°)', angle: 60, orb: 6 },
    { name: 'Square (90°)', angle: 90, orb: 7 },
    { name: 'Trine (120°)', angle: 120, orb: 7 },
    { name: 'Opposition (180°)', angle: 180, orb: 8 },
  ];

  const aspects: WesternSummary['aspects'] = [];
  for (let i = 0; i < seven.length; i++) {
    for (let j = i + 1; j < seven.length; j++) {
      const diff = Math.abs(norm180(trop(seven[i].longitude) - trop(seven[j].longitude)));
      for (const target of aspectTargets) {
        const orb = Math.abs(diff - target.angle);
        if (orb <= target.orb) {
          aspects.push({
            a: seven[i].key as PlanetKey,
            b: seven[j].key as PlanetKey,
            aspect: target.name,
            orb: Math.round(orb * 10) / 10,
          });
          break;
        }
      }
    }
  }

  return {
    sunSign: rasiName(chart.planets[0].longitude),
    moonSign: rasiName(chart.planets[1].longitude),
    risingSign: rasiName(chart.lagna.longitude),
    elements,
    aspects: aspects.slice(0, 8),
  };
}

export interface ChineseZodiacInfo {
  animalEn: string;
  animalTa: string;
  elementEn: string;
  elementTa: string;
  polarity: 'Yang' | 'Yin';
  luckyColor: string;
  traitsEn: string;
  traitsTa: string;
}

const CHINESE_ANIMALS: Array<[string, string, string, string]> = [
  ['Rat', 'எலி', 'Resourceful, observant, quick-thinking', 'புத்திசாலித்தனம் மற்றும் சூழ்நிலை அறிவு'],
  ['Ox', 'எருது', 'Dependable, patient, disciplined', 'பொறுமை, உழைப்பு மற்றும் உறுதி'],
  ['Tiger', 'புலி', 'Courageous, energetic, pioneering', 'தைரியம் மற்றும் தலைமைப் பண்பு'],
  ['Rabbit', 'முயல்', 'Diplomatic, artistic, calm', 'அமைதி, கலை உணர்வு மற்றும் நயமான பேச்சு'],
  ['Dragon', 'டிராகன்', 'Visionary, charismatic, ambitious', 'உயர் லட்சியம் மற்றும் செல்வாக்கு'],
  ['Snake', 'பாம்பு', 'Intuitive, strategic, reflective', 'ஆழமான சிந்தனை மற்றும் உள்ளுணர்வு'],
  ['Horse', 'குதிரை', 'Independent, agile, expressive', 'சுதந்திர மனப்பான்மை மற்றும் வேகம்'],
  ['Goat', 'ஆடு', 'Empathetic, creative, gentle', 'படைப்பாற்றல் மற்றும் அன்பு'],
  ['Monkey', 'குரங்கு', 'Inventive, witty, versatile', 'நுண்ணறிவு மற்றும் பன்முகத் திறன்'],
  ['Rooster', 'சேவல்', 'Precise, punctual, confident', 'ஒழுக்கம் மற்றும் நேர்மை'],
  ['Dog', 'நாய்', 'Loyal, protective, principled', 'விசுவாசம் மற்றும் நேர்மை'],
  ['Pig', 'பன்றி', 'Generous, peaceful, grounded', 'தாராள மனம் மற்றும் சமநிலை'],
];

const CHINESE_ELEMENTS: Array<[string, string]> = [
  ['Wood', 'மரம்'], ['Fire', 'நெருப்பு'], ['Earth', 'நிலம்'], ['Metal', 'உலோகம்'], ['Water', 'நீர்'],
];

export function computeChineseZodiac(dob: string): ChineseZodiacInfo {
  const parts = String(dob || '').split('-').map(Number);
  const y = Number.isFinite(parts[0]) && parts[0] > 0 ? parts[0] : 1990;
  const m = Number.isFinite(parts[1]) && parts[1] >= 1 && parts[1] <= 12 ? parts[1] : 1;
  const d = Number.isFinite(parts[2]) && parts[2] >= 1 && parts[2] <= 31 ? parts[2] : 1;
  // Adjust if born before early Feb Lunar New Year boundary
  const effYear = m === 1 || (m === 2 && d < 4) ? y - 1 : y;
  const animalIdx = ((effYear - 4) % 12 + 12) % 12;
  const stemIdx = ((effYear - 4) % 10 + 10) % 10;
  const elIdx = Math.floor(stemIdx / 2);
  const polarity: 'Yang' | 'Yin' = stemIdx % 2 === 0 ? 'Yang' : 'Yin';
  const colors = ['Emerald Green', 'Vermilion Red', 'Ochre Gold', 'Ivory Silver', 'Deep Navy'];

  return {
    animalEn: CHINESE_ANIMALS[animalIdx][0],
    animalTa: CHINESE_ANIMALS[animalIdx][1],
    elementEn: CHINESE_ELEMENTS[elIdx][0],
    elementTa: CHINESE_ELEMENTS[elIdx][1],
    polarity,
    luckyColor: colors[elIdx],
    traitsEn: CHINESE_ANIMALS[animalIdx][2],
    traitsTa: CHINESE_ANIMALS[animalIdx][3],
  };
}

export function computeThaiAstrology(dob: string) {
  const parts = String(dob || '').split('-').map(Number);
  const y = Number.isFinite(parts[0]) && parts[0] > 0 ? parts[0] : 1990;
  const m = Number.isFinite(parts[1]) && parts[1] >= 1 && parts[1] <= 12 ? parts[1] : 1;
  const d = Number.isFinite(parts[2]) && parts[2] >= 1 && parts[2] <= 31 ? parts[2] : 1;
  const rawDay = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const weekday = Number.isFinite(rawDay) && rawDay >= 0 && rawDay <= 6 ? rawDay : 0;
  const table = [
    { day: 'Sunday (Wan Athit)', guardian: 'Phra Athit (Sun)', color: 'Red', dir: 'North-East' },
    { day: 'Monday (Wan Chan)', guardian: 'Phra Chan (Moon)', color: 'Yellow / Cream', dir: 'East' },
    { day: 'Tuesday (Wan Angkhan)', guardian: 'Phra Angkhan (Mars)', color: 'Soft Pink', dir: 'South-East' },
    { day: 'Wednesday (Wan Phut)', guardian: 'Phra Phut (Mercury)', color: 'Green', dir: 'South' },
    { day: 'Thursday (Wan Phruehat)', guardian: 'Phra Phruehat (Jupiter)', color: 'Saffron Orange', dir: 'West' },
    { day: 'Friday (Wan Suk)', guardian: 'Phra Suk (Venus)', color: 'Light Blue', dir: 'North' },
    { day: 'Saturday (Wan Sao)', guardian: 'Phra Sao (Saturn)', color: 'Deep Violet / Black', dir: 'South-West' },
  ];
  return table[weekday];
}

export function computeHellenisticSect(chart: CalculatedChart) {
  const sunHouse = chart.planets[0].bhavaIndex + 1;
  // Houses 7..12 are above horizon (Diurnal Day chart)
  const isDayChart = sunHouse >= 7 && sunHouse <= 12;
  const lagnaLord = RASIS[chart.lagna.rasiIndex].lord;
  return {
    sect: isDayChart ? 'Diurnal (Day Chart)' : 'Nocturnal (Night Chart)',
    sectTa: isDayChart ? 'பகல் ஜாதகம் (Diurnal)' : 'இரவு ஜாதகம் (Nocturnal)',
    sectBenefic: isDayChart ? 'Jupiter' : 'Venus',
    sectMalefic: isDayChart ? 'Saturn' : 'Mars',
    chartRuler: PLANETS[lagnaLord].en,
    temperament:
      chart.moonRasiIndex % 4 === 0
        ? 'Choleric (Action & Drive)'
        : chart.moonRasiIndex % 4 === 1
        ? 'Melancholic (Structured & Practical)'
        : chart.moonRasiIndex % 4 === 2
        ? 'Sanguine (Curious & Social)'
        : 'Phlegmatic (Empathetic & Reflective)',
  };
}

export function computeTarabala(janmaNakshatra: number, todayNakshatra: number) {
  const count = ((todayNakshatra - janmaNakshatra + 27) % 27) + 1;
  const taraIdx = (count - 1) % 9;
  const names: Array<[string, string, boolean, string]> = [
    ['Janma', 'ஜென்ம தாரை', false, 'Take calm care of health and routine.'],
    ['Sampat', 'சம்பத் தாரை', true, 'Favourable for wealth, purchases & meetings.'],
    ['Vipat', 'விபத் தாரை', false, 'Avoid rushed risks or speculative moves.'],
    ['Kshema', 'க்ஷேம தாரை', true, 'Well-being, peace & supportive outcomes.'],
    ['Pratyak', 'பிரத்யக் தாரை', false, 'Minor delays; finish existing tasks calmly.'],
    ['Sadhana', 'சாதன தாரை', true, 'Strong execution & achievement day.'],
    ['Naidhana', 'நைதன தாரை', false, 'Rest, prayer, and avoid major launches.'],
    ['Mitra', 'மித்ர தாரை', true, 'Friendly alliances, collaboration & harmony.'],
    ['Parama Mitra', 'பரம மித்ர தாரை', true, 'Highly auspicious for important starts.'],
  ];
  const t = names[taraIdx];
  return { count, nameEn: t[0], nameTa: t[1], auspicious: t[2], note: t[3] };
}

export function computeNumerologyTriad(name: string, dob: string) {
  const reduce = (n: number): number => {
    if (!Number.isFinite(n) || n <= 0) return 1;
    let x = Math.floor(Math.abs(n));
    while (x > 9 && x !== 11 && x !== 22 && x !== 33) {
      x = String(x).split('').reduce((a, b) => a + Number(b), 0);
    }
    return x || 1;
  };
  const digits = String(dob || '').replace(/\D/g, '').split('').map(Number);
  const lifePath = digits.length > 0 ? reduce(digits.reduce((a, b) => a + b, 0)) : 1;

  const pyth: Record<string, number> = {
    A: 1, J: 1, S: 1, B: 2, K: 2, T: 2, C: 3, L: 3, U: 3,
    D: 4, M: 4, V: 4, E: 5, N: 5, W: 5, F: 6, O: 6, X: 6,
    G: 7, P: 7, Y: 7, H: 8, Q: 8, Z: 8, I: 9, R: 9,
  };
  const vowels = new Set(['A', 'E', 'I', 'O', 'U']);
  const safeName = String(name || '');
  const clean = safeName.toUpperCase().replace(/[^A-Z]/g, '');
  let exprSum = 0;
  let soulSum = 0;
  if (clean.length > 0) {
    for (const ch of clean) {
      const val = pyth[ch] || 0;
      exprSum += val;
      if (vowels.has(ch)) soulSum += val;
    }
  } else {
    // Support Tamil/Devanagari/non-Latin names via deterministic Unicode code-point reduction
    const trimmed = safeName.trim();
    for (let i = 0; i < trimmed.length; i++) {
      const cp = (trimmed.codePointAt(i) || 1) % 9;
      const val = cp === 0 ? 9 : cp;
      exprSum += val;
      if (i % 2 === 0) soulSum += val;
    }
  }
  return {
    lifePath,
    expression: reduce(exprSum || lifePath),
    soulUrge: reduce(soulSum || lifePath),
  };
}
