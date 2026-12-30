import { NAKSHATRAS, PLANETS, RASIS } from './constants';
import { formatDegrees, getPlanetSnapshotForDate, type DatePlanetSnapshot } from '../engine/ephemeris';
import {
  getPanchangamForDate,
  getSamvatsaraForTamilStartYear,
  type PanchangamOptions,
} from '../engine/panchangam';
import type { AyanamsaSystem, PanchangamDay } from '../types/astro';

export const PANCHANGAM_BOOK_START_YEAR = 1940;
export const PANCHANGAM_BOOK_END_YEAR = Math.max(2027, new Date().getFullYear());

export type PanchangamBookEditionId =
  | 'vakya'
  | 'thirukkanitha'
  | 'gowri_muhurtham'
  | 'samvatsara_almanac';

export interface PanchangamBookEdition {
  id: PanchangamBookEditionId;
  ayanamsa: AyanamsaSystem;
  titleEn: string;
  titleTa: string;
  traditionEn: string;
  traditionTa: string;
  descriptionEn: string;
  descriptionTa: string;
  badgeEn: string;
  badgeTa: string;
}

export const PANCHANGAM_BOOK_EDITIONS: PanchangamBookEdition[] = [
  {
    id: 'vakya',
    ayanamsa: 'vakya',
    titleEn: 'Tamil Vakya Panchangam (Arcot & Pambu Tradition)',
    titleTa: 'தமிழ் வாக்கியப் பஞ்சாங்கம் (ஆற்காடு & பாம்பு மரபு)',
    traditionEn: 'Classical Surya Siddhanta · Temple Vakya Standard',
    traditionTa: 'சூரிய சித்தாந்த வாக்கிய கணிதம் · திருக்கோயில் மரபு',
    descriptionEn:
      'Complete 12-month Tamil daily almanac using Vakya Surya Siddhanta planetary tables, Pournami/Amavasai, Nalla Neram, Rahu Kalam, and Gowri slots.',
    descriptionTa:
      'வாக்கிய சூரிய சித்தாந்த கணித அடிப்படையில் 12 மாத தினசரி திதி, நட்சத்திரம், பௌர்ணமி, அமாவாசை, நல்ல நேரம் மற்றும் கௌரி பஞ்சாங்க முழு நூல்.',
    badgeEn: 'Vakya · 1940–Now',
    badgeTa: 'வாக்கியம் · 1940–இன்று',
  },
  {
    id: 'thirukkanitha',
    ayanamsa: 'lahiri',
    titleEn: 'Thirukkanitha Siddha Panchangam (Lahiri Chitra Paksha)',
    titleTa: 'திருக்கணிதப் பஞ்சாங்கம் (சித்திரா பட்ச அயனாம்சம்)',
    traditionEn: 'Modern Astronomical Sidereal Ephemeris (23°51′+)',
    traditionTa: 'நவீன வானியல் திருக்கணித அயனாம்சப் பதிப்பு',
    descriptionEn:
      'Precision Drik-sidereal annual volume with sunrise-anchored Tithi, Nakshatra, Yogam, Karanam, and quarterly Graha Sancharam tables.',
    descriptionTa:
      'சூரிய உதய நேரத்திற்குத் துல்லியமாகக் கணிக்கப்பட்ட திதி, நட்சத்திரம், யோகம், கரணம் மற்றும் கிரக சஞ்சார அட்டவணைகள்.',
    badgeEn: 'Thirukkanitha · 1940–Now',
    badgeTa: 'திருக்கணிதம் · 1940–இன்று',
  },
  {
    id: 'gowri_muhurtham',
    ayanamsa: 'vakya',
    titleEn: 'Gowri Panchangam & Subha Muhurtham Compendium',
    titleTa: 'கௌரி பஞ்சாங்கம் & சுப முகூர்த்தக் களஞ்சியம்',
    traditionEn: '8-Slot Daytime & Marriage/Housewarming Reference',
    traditionTa: 'எட்டுப் பிரிவு கௌரி நல்ல நேரம் & முகூர்த்த நூல்',
    descriptionEn:
      'Focused reference for selecting auspicious Amirtham, Uthi, Laabam, Dhanam, and Sugam hours alongside Chandrashtamam cautions.',
    descriptionTa:
      'திருமணம், கிரகப்பிரவேசம் மற்றும் சுப காரியங்களுக்குரிய அமிர்தம், உத்தி, லாபம், தனம் வேளைகள் மற்றும் சந்திராஷ்டம விவரங்கள்.',
    badgeEn: 'Muhurtham · 1940–Now',
    badgeTa: 'முகூர்த்தம் · 1940–இன்று',
  },
  {
    id: 'samvatsara_almanac',
    ayanamsa: 'lahiri',
    titleEn: '60-Samvatsara Chronology & Graha Sancharam Folio',
    titleTa: '60 தமிழ் ஆண்டு & கிரக சஞ்சாரச் சுவடித் தொகுப்பு',
    traditionEn: 'Vikram Samvat · Saka · Kollavarsham · Tamil Cycle',
    traditionTa: 'விக்ரம் சம்வத் · சாலிவாகன சகாப்தம் · கொல்லம் இணைப்பு',
    descriptionEn:
      'Cross-era reference linking the chosen year’s Tamil Samvatsara to Guru, Sani, and Rahu–Ketu transits across all 12 Rasis.',
    descriptionTa:
      'தேர்ந்தெடுக்கப்பட்ட ஆண்டின் தமிழ் வருடப் பெயர், பிற இந்திய காலக்கணக்குகள் மற்றும் குரு–சனி–ராகு–கேது பெயர்ச்சி நிலைகள்.',
    badgeEn: 'Chronology · 1940–Now',
    badgeTa: 'காலச்சுவடி · 1940–இன்று',
  },
];

export interface MonthFolioSummary {
  monthIndex: number; // 1..12
  gregNameEn: string;
  gregNameTa: string;
  tamilMonthsEn: string;
  tamilMonthsTa: string;
  pournamiDates: string[];
  amavasaiDates: string[];
  ekadasiDates: string[];
  pradoshamDates: string[];
  daysCount: number;
}

export interface QuarterlyPlanetSnapshot {
  dateIso: string;
  labelEn: string;
  labelTa: string;
  ayanamsaDeg: number;
  planets: DatePlanetSnapshot[];
}

export interface PanchangamBookSummary {
  year: number;
  edition: PanchangamBookEdition;
  earlyYearSamvatsara: { en: string; ta: string; span: string };
  mainSamvatsara: { en: string; ta: string; span: string };
  vikramSamvatSpan: string;
  sakaYearSpan: string;
  kollamSpan: string;
  tamilNewYearIso: string;
  chithiraiOneDay: PanchangamDay;
  months: MonthFolioSummary[];
  quarterlyPlanets: QuarterlyPlanetSnapshot[];
}

const GREG_MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const GREG_MONTHS_TA = [
  'ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்',
  'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்',
];

const TAMIL_MONTH_PAIRS_EN = [
  'Margazhi / Thai', 'Thai / Maasi', 'Maasi / Panguni', 'Panguni / Chithirai',
  'Chithirai / Vaikasi', 'Vaikasi / Aani', 'Aani / Aadi', 'Aadi / Avani',
  'Avani / Purattasi', 'Purattasi / Aippasi', 'Aippasi / Karthigai', 'Karthigai / Margazhi',
];

const TAMIL_MONTH_PAIRS_TA = [
  'மார்கழி / தை', 'தை / மாசி', 'மாசி / பங்குனி', 'பங்குனி / சித்திரை',
  'சித்திரை / வைகாசி', 'வைகாசி / ஆனி', 'ஆனி / ஆடி', 'ஆடி / ஆவணி',
  'ஆவணி / புரட்டாசி', 'புரட்டாசி / ஐப்பசி', 'ஐப்பசி / கார்த்திகை', 'கார்த்திகை / மார்கழி',
];

export function clampBookYear(year: number): number {
  if (!Number.isFinite(year)) return PANCHANGAM_BOOK_END_YEAR;
  return Math.max(PANCHANGAM_BOOK_START_YEAR, Math.min(PANCHANGAM_BOOK_END_YEAR, Math.trunc(year)));
}

export function getBookYearsDescending(): number[] {
  const years: number[] = [];
  for (let y = PANCHANGAM_BOOK_END_YEAR; y >= PANCHANGAM_BOOK_START_YEAR; y--) {
    years.push(y);
  }
  return years;
}

export function buildMonthFolioDays(
  year: number,
  month1To12: number,
  ayanamsa: AyanamsaSystem,
  options?: Omit<PanchangamOptions, 'ayanamsa'>
): PanchangamDay[] {
  const y = clampBookYear(year);
  const m = Math.max(1, Math.min(12, Math.trunc(month1To12)));
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const out: PanchangamDay[] = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    out.push(getPanchangamForDate(iso, { ...options, ayanamsa }));
  }
  return out;
}

export function buildFullYearPanchangamDays(
  year: number,
  ayanamsa: AyanamsaSystem,
  options?: Omit<PanchangamOptions, 'ayanamsa'>
): PanchangamDay[] {
  const y = clampBookYear(year);
  const all: PanchangamDay[] = [];
  for (let m = 1; m <= 12; m++) {
    all.push(...buildMonthFolioDays(y, m, ayanamsa, options));
  }
  return all;
}

export function buildAnnualBookSummary(
  year: number,
  editionId: PanchangamBookEditionId,
  options?: Omit<PanchangamOptions, 'ayanamsa'>
): PanchangamBookSummary {
  const y = clampBookYear(year);
  const edition = PANCHANGAM_BOOK_EDITIONS.find((e) => e.id === editionId) || PANCHANGAM_BOOK_EDITIONS[0];
  const earlyYearSamvatsara = getSamvatsaraForTamilStartYear(y - 1);
  const mainSamvatsara = getSamvatsaraForTamilStartYear(y);
  const tamilNewYearIso = `${y}-04-14`;
  const chithiraiOneDay = getPanchangamForDate(tamilNewYearIso, { ...options, ayanamsa: edition.ayanamsa });

  const months: MonthFolioSummary[] = [];
  for (let m = 1; m <= 12; m++) {
    const days = buildMonthFolioDays(y, m, edition.ayanamsa, options);
    const pournamiDates: string[] = [];
    const amavasaiDates: string[] = [];
    const ekadasiDates: string[] = [];
    const pradoshamDates: string[] = [];
    for (const day of days) {
      if (day.tithiNumber === 15) pournamiDates.push(day.dateIso);
      if (day.tithiNumber === 30) amavasaiDates.push(day.dateIso);
      if (day.tithiNumber === 11 || day.tithiNumber === 26) ekadasiDates.push(day.dateIso);
      if (day.tithiNumber === 13 || day.tithiNumber === 28) pradoshamDates.push(day.dateIso);
    }
    months.push({
      monthIndex: m,
      gregNameEn: GREG_MONTHS_EN[m - 1],
      gregNameTa: GREG_MONTHS_TA[m - 1],
      tamilMonthsEn: TAMIL_MONTH_PAIRS_EN[m - 1],
      tamilMonthsTa: TAMIL_MONTH_PAIRS_TA[m - 1],
      pournamiDates,
      amavasaiDates,
      ekadasiDates,
      pradoshamDates,
      daysCount: days.length,
    });
  }

  const quarterDates = [
    { dateIso: `${y}-01-15`, labelEn: `Thai Pongal Window (${y}-01-15)`, labelTa: `தைப் பொங்கல் நிலை (${y}-01-15)` },
    { dateIso: `${y}-04-14`, labelEn: `Chithirai 1 New Year (${y}-04-14)`, labelTa: `சித்திரை 1 புத்தாண்டு (${y}-04-14)` },
    { dateIso: `${y}-07-17`, labelEn: `Aadi Dakshinayanam (${y}-07-17)`, labelTa: `ஆடி தட்சிணாயனம் (${y}-07-17)` },
    { dateIso: `${y}-10-18`, labelEn: `Aippasi Tula Sankramanam (${y}-10-18)`, labelTa: `ஐப்பசி துலா மாதம் (${y}-10-18)` },
  ];

  const quarterlyPlanets: QuarterlyPlanetSnapshot[] = quarterDates.map((q) => {
    const snap = getPlanetSnapshotForDate(q.dateIso, edition.ayanamsa);
    return {
      ...q,
      ayanamsaDeg: snap.ayanamsaDeg,
      planets: snap.planets,
    };
  });

  return {
    year: y,
    edition,
    earlyYearSamvatsara,
    mainSamvatsara,
    vikramSamvatSpan: `${y + 56}–${y + 57}`,
    sakaYearSpan: `${y - 79}–${y - 78}`,
    kollamSpan: `${y - 825}–${y - 824}`,
    tamilNewYearIso,
    chithiraiOneDay,
    months,
    quarterlyPlanets,
  };
}

function escapeCsvCell(val: string | number): string {
  const s = String(val ?? '');
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

function escapeHtml(val: string | number): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildBookCsvContent(
  summary: PanchangamBookSummary,
  options?: Omit<PanchangamOptions, 'ayanamsa'>
): string {
  const allDays = buildFullYearPanchangamDays(summary.year, summary.edition.ayanamsa, options);
  const header = [
    'Date (YYYY-MM-DD)',
    'Tamil Samvatsara',
    'Tamil Month (EN)',
    'Tamil Month (TA)',
    'Tamil Day',
    'Paksha',
    'Tithi (EN)',
    'Tithi (TA)',
    'Nakshatra (EN)',
    'Nakshatra (TA)',
    'Yogam',
    'Karanam',
    'Nalla Neram (AM)',
    'Nalla Neram (PM)',
    'Rahu Kalam',
    'Yamagandam',
    'Kuligai',
    'Sunrise',
    'Sunset',
    'Chandrashtamam Rasi',
    'Festivals / Vratam',
  ];

  const rows = allDays.map((d) => [
    d.dateIso,
    d.tamilYearEn,
    d.tamilMonthEn,
    d.tamilMonthTa,
    d.tamilDay,
    d.pakshaEn,
    d.tithiEn,
    d.tithiTa,
    NAKSHATRAS[d.nakshatraIndex].en,
    NAKSHATRAS[d.nakshatraIndex].ta,
    `${d.yogamEn} / ${d.yogamTa}`,
    `${d.karanamEn} / ${d.karanamTa}`,
    d.nallaNeramMorning,
    d.nallaNeramEvening,
    d.rahuKalam,
    d.yamagandam,
    d.kuligai,
    d.sunrise,
    d.sunset,
    `${RASIS[d.chandrashtamamRasi].en} (${RASIS[d.chandrashtamamRasi].ta})`,
    d.festivals.map((f) => `${f.en} (${f.ta})`).join('; ') || '-',
  ]);

  return '\uFEFF' + [header, ...rows].map((r) => r.map(escapeCsvCell).join(',')).join('\n');
}

export function buildBookTxtContent(
  summary: PanchangamBookSummary,
  options?: Omit<PanchangamOptions, 'ayanamsa'>
): string {
  const allDays = buildFullYearPanchangamDays(summary.year, summary.edition.ayanamsa, options);
  const lines: string[] = [
    `VELAYUTHAM ASTRO ARCHIVAL PANCHANGAM BOOK — ${summary.year}`,
    `${summary.edition.titleEn}`,
    `${summary.edition.titleTa}`,
    `Method: ${summary.edition.ayanamsa === 'vakya' ? 'Tamil Vakya Siddhanta' : 'Thirukkanitha (Lahiri)'} | Place: ${options?.place || 'Chennai, IN'}`,
    `Samvatsara: ${summary.earlyYearSamvatsara.en} (${summary.earlyYearSamvatsara.ta}) -> ${summary.mainSamvatsara.en} (${summary.mainSamvatsara.ta})`,
    `Vikram Samvat: ${summary.vikramSamvatSpan} | Saka: ${summary.sakaYearSpan} | Kollavarsham: ${summary.kollamSpan}`,
    '',
    '=== CHAPTER 1: 12-MONTH OVERVIEW (POURNAMI / AMAVASAI) ===',
    ...summary.months.map(
      (m) =>
        `${String(m.monthIndex).padStart(2, '0')}. ${m.gregNameEn} (${m.tamilMonthsEn}) | Pournami: ${m.pournamiDates.join(', ') || '-'} | Amavasai: ${m.amavasaiDates.join(', ') || '-'}`
    ),
    '',
    '=== CHAPTER 2: QUARTERLY GRAHA SANCHARAM ===',
    ...summary.quarterlyPlanets.map(
      (q) =>
        `${q.dateIso} (Ayanamsa ${q.ayanamsaDeg.toFixed(2)}°): ` +
        q.planets.map((p) => `${PLANETS[p.key].en}=${RASIS[p.rasiIndex].en} ${formatDegrees(p.degreeInRasi)}`).join(' | ')
    ),
    '',
    `=== CHAPTER 3: FULL 365/366-DAY DAILY PANCHANGAM (${summary.year}) ===`,
    ...allDays.map(
      (d) =>
        `${d.dateIso} | ${d.tamilMonthEn} ${d.tamilDay} (${d.tamilMonthTa}) | ${d.pakshaEn.split(' ')[0]} ${d.tithiEn} (${d.tithiTa}) | ${NAKSHATRAS[d.nakshatraIndex].en} | Nalla: ${d.nallaNeramMorning} | Rahu: ${d.rahuKalam} | Sun: ${d.sunrise}/${d.sunset}${d.festivals.length ? ` | * ${d.festivals.map((f) => f.en).join(', ')}` : ''}`
    ),
  ];
  return '\uFEFF' + lines.join('\n');
}

export function buildBookHtmlEbook(
  summary: PanchangamBookSummary,
  lang: 'en' | 'ta',
  options?: Omit<PanchangamOptions, 'ayanamsa'>
): string {
  const allDays = buildFullYearPanchangamDays(summary.year, summary.edition.ayanamsa, options);
  const title = `${summary.year} ${lang === 'ta' ? summary.edition.titleTa : summary.edition.titleEn}`;

  const monthRowsHtml = summary.months
    .map(
      (m) => `<tr>
        <td><strong>${escapeHtml(lang === 'ta' ? m.gregNameTa : m.gregNameEn)}</strong><br><small>${escapeHtml(lang === 'ta' ? m.tamilMonthsTa : m.tamilMonthsEn)}</small></td>
        <td>${escapeHtml(m.pournamiDates.join(', ') || '—')}</td>
        <td>${escapeHtml(m.amavasaiDates.join(', ') || '—')}</td>
        <td>${escapeHtml(m.ekadasiDates.join(', ') || '—')}</td>
      </tr>`
    )
    .join('');

  const dailyRowsHtml = allDays
    .map(
      (d) => `<tr>
        <td class="mono">${escapeHtml(d.dateIso)}</td>
        <td>${escapeHtml(lang === 'ta' ? `${d.tamilMonthTa} ${d.tamilDay}` : `${d.tamilMonthEn} ${d.tamilDay}`)}</td>
        <td>${escapeHtml(lang === 'ta' ? `${d.pakshaTa} · ${d.tithiTa}` : `${d.pakshaEn.split(' ')[0]} · ${d.tithiEn}`)}</td>
        <td>${escapeHtml(lang === 'ta' ? NAKSHATRAS[d.nakshatraIndex].ta : NAKSHATRAS[d.nakshatraIndex].en)}</td>
        <td class="mono">${escapeHtml(d.nallaNeramMorning)}</td>
        <td class="mono">${escapeHtml(d.rahuKalam)}</td>
        <td class="mono">${escapeHtml(d.sunrise)} / ${escapeHtml(d.sunset)}</td>
      </tr>`
    )
    .join('');

  return `<!doctype html>
<html lang="${lang === 'ta' ? 'ta' : 'en'}">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(title)}</title>
<style>
  body { font-family: Georgia, "Noto Sans Tamil", serif; background: #FAF7F0; color: #1B1A17; margin: 0; padding: 32px; line-height: 1.55; }
  .book { max-width: 980px; margin: 0 auto; background: #fff; border: 1px solid #DFD6C5; padding: 40px; }
  h1, h2 { color: #9E2A2B; margin-top: 0; }
  .meta { border-top: 1px solid #E6E1D7; border-bottom: 1px solid #E6E1D7; padding: 14px 0; margin: 20px 0; font-size: 13px; color: #5C5850; }
  table { width: 100%; border-collapse: collapse; font-size: 12px; margin: 16px 0 32px; }
  th, td { border-bottom: 1px solid #EFECE4; padding: 7px 8px; text-align: left; }
  th { background: #FAF9F6; color: #5C5850; font-weight: 600; }
  .mono { font-family: ui-monospace, Menlo, monospace; white-space: nowrap; }
  @media print { body { background: #fff; padding: 0; } .book { border: none; padding: 12px; } }
</style>
</head>
<body>
  <div class="book">
    <p style="font-size:12px;color:#9A6719;text-transform:uppercase;letter-spacing:0.08em;">Velayutham Astro · Digital Panchangam Ebook Edition</p>
    <h1>${escapeHtml(title)}</h1>
    <div class="meta">
      <strong>${escapeHtml(lang === 'ta' ? 'தமிழ் ஆண்டு:' : 'Tamil Samvatsara:')}</strong>
      ${escapeHtml(lang === 'ta' ? `${summary.earlyYearSamvatsara.ta} -> ${summary.mainSamvatsara.ta}` : `${summary.earlyYearSamvatsara.en} -> ${summary.mainSamvatsara.en}`)}
      &nbsp;|&nbsp;
      <strong>Vikram Samvat:</strong> ${escapeHtml(summary.vikramSamvatSpan)}
      &nbsp;|&nbsp;
      <strong>Saka:</strong> ${escapeHtml(summary.sakaYearSpan)}
      &nbsp;|&nbsp;
      <strong>Location:</strong> ${escapeHtml(options?.place || 'Chennai, IN')}
    </div>
    <h2>${escapeHtml(lang === 'ta' ? 'அத்தியாயம் 1 · 12 மாத முக்கிய விரதத் தேதிகள்' : 'Chapter 1 · 12-Month Pournami, Amavasai & Ekadasi Index')}</h2>
    <table>
      <thead>
        <tr>
          <th>${escapeHtml(lang === 'ta' ? 'மாதம்' : 'Month')}</th>
          <th>${escapeHtml(lang === 'ta' ? 'பௌர்ணமி' : 'Pournami')}</th>
          <th>${escapeHtml(lang === 'ta' ? 'அமாவாசை' : 'Amavasai')}</th>
          <th>${escapeHtml(lang === 'ta' ? 'ஏகாதசி' : 'Ekadasi')}</th>
        </tr>
      </thead>
      <tbody>${monthRowsHtml}</tbody>
    </table>
    <h2>${escapeHtml(lang === 'ta' ? `அத்தியாயம் 2 · ${summary.year} முழு ஆண்டு தினசரிப் பஞ்சாங்கம்` : `Chapter 2 · Complete Daily Panchangam (${summary.year})`)}</h2>
    <table>
      <thead>
        <tr>
          <th>Date</th>
          <th>${escapeHtml(lang === 'ta' ? 'தமிழ் தேதி' : 'Tamil Date')}</th>
          <th>${escapeHtml(lang === 'ta' ? 'திதி' : 'Tithi')}</th>
          <th>${escapeHtml(lang === 'ta' ? 'நட்சத்திரம்' : 'Nakshatra')}</th>
          <th>${escapeHtml(lang === 'ta' ? 'நல்ல நேரம்' : 'Nalla Neram')}</th>
          <th>${escapeHtml(lang === 'ta' ? 'ராகு காலம்' : 'Rahu Kalam')}</th>
          <th>${escapeHtml(lang === 'ta' ? 'உதயம் / அஸ்தமனம்' : 'Sun Rise/Set')}</th>
        </tr>
      </thead>
      <tbody>${dailyRowsHtml}</tbody>
    </table>
  </div>
</body>
</html>`;
}
