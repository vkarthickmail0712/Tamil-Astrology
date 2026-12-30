import { GANAM_LABELS, NAKSHATRAS, RAJJU_LABELS, RASIS } from '../data/constants';
import { getNakshatraRasiIndex, PLANET_FRIENDS } from './ephemeris';
import type { CalculatedChart, PoruthamItem, PoruthamResult } from '../types/astro';

// Classical mutual Vedhai affliction pairs (0-indexed Nakshatras)
const VEDHAI_PAIRS: Array<[number, number]> = [
  [0, 17],  // Ashwini - Kettai
  [1, 16],  // Bharani - Anusham
  [2, 15],  // Krittika - Visagam
  [3, 14],  // Rohini - Swathi
  [5, 21],  // Thiruvathirai - Thiruvonam
  [6, 20],  // Punarpoosam - Uthiradam
  [7, 19],  // Poosam - Pooradam
  [8, 18],  // Ayilyam - Moolam
  [9, 26],  // Magam - Revathi
  [10, 25], // Pooram - Uthirattathi
  [11, 24], // Uthiram - Poorattathi
  [12, 23], // Hastham - Sathayam
  [4, 13],  // Mrigashirsha - Chithirai (also with Avittam)
  [4, 22],  // Mrigashirsha - Avittam
  [13, 22], // Chithirai - Avittam
];

const YONI_ENEMIES: Array<[string, string]> = [
  ['Cow', 'Tiger'],
  ['Elephant', 'Lion'],
  ['Horse', 'Buffalo'],
  ['Dog', 'Deer'],
  ['Rat', 'Cat'],
  ['Serpent', 'Mongoose'],
  ['Monkey', 'Goat'],
];

// Classical Vasya Rasi lookup (Bride Rasi -> Groom Vasya Rasis)
const VASYA_MAP: Record<number, number[]> = {
  0: [4, 7],
  1: [3, 6],
  2: [5],
  3: [7, 8],
  4: [6],
  5: [2, 11],
  6: [9, 5],
  7: [3],
  8: [11],
  9: [0, 10],
  10: [0],
  11: [9],
};

function isVedhai(a: number, b: number): boolean {
  return VEDHAI_PAIRS.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

function isYoniEnemy(a: string, b: string): boolean {
  return YONI_ENEMIES.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

export interface PoruthamInput {
  brideName: string;
  groomName: string;
  brideRasi: number;
  brideNakshatra: number;
  groomRasi: number;
  groomNakshatra: number;
  brideGothram?: string;
  groomGothram?: string;
  brideChart?: CalculatedChart | null;
  groomChart?: CalculatedChart | null;
}

export function evaluatePorutham(input: PoruthamInput): PoruthamResult {
  const { brideNakshatra: bStar, groomNakshatra: gStar, brideRasi, groomRasi } = input;
  const bInfo = NAKSHATRAS[bStar];
  const gInfo = NAKSHATRAS[gStar];

  // Count strictly from Bride's star to Groom's star (1..27 inclusive)
  const starCount = ((gStar - bStar + 27) % 27) + 1;
  const rasiCount = ((groomRasi - brideRasi + 12) % 12) + 1;

  // 1. Dinam (Eka Nakshatra exception for Rohini 3, Thiruvathirai 5, Poosam 7, Magam 9, Visagam 15, Thiruvonam 21, Uthirattathi 25, Revathi 26)
  const EKA_NAKSHATRA_OK = [3, 5, 7, 9, 15, 21, 25, 26];
  const dinamRem = starCount % 9;
  const dinamOk = [2, 4, 6, 8, 0].includes(dinamRem) || (bStar === gStar && EKA_NAKSHATRA_OK.includes(bStar));
  const dinamPartial = bStar === gStar && !EKA_NAKSHATRA_OK.includes(bStar);

  // 2. Ganam
  const ganamMatch =
    bInfo.ganam === gInfo.ganam ||
    (bInfo.ganam === 'deva' && gInfo.ganam === 'manushya') ||
    (bInfo.ganam === 'manushya' && gInfo.ganam === 'deva' && starCount > 13);
  const ganamPartial = !ganamMatch && bInfo.ganam !== 'rakshasa' && gInfo.ganam === 'manushya';

  // 3. Mahendram
  const mahendramOk = [4, 7, 10, 13, 16, 19, 22, 25].includes(starCount);

  // 4. Stree Deerkham
  const streeStatus: PoruthamItem['status'] = starCount > 13 ? 'match' : starCount > 9 ? 'partial' : 'mismatch';

  // 5. Yoni
  const yoniEnemy = isYoniEnemy(bInfo.yoni, gInfo.yoni);
  const yoniSame = bInfo.yoni === gInfo.yoni;
  const yoniStatus: PoruthamItem['status'] = yoniEnemy ? 'mismatch' : yoniSame || (bInfo.yoniGender === 'F' && gInfo.yoniGender === 'M') ? 'match' : 'partial';

  // 6 & 7. Rasi + Rasi Adhipathi (compute Lord friendship early for Shadashtaka/Dwirdwadasa Pariharam)
  const rasiLordB = RASIS[brideRasi].lord;
  const rasiLordG = RASIS[groomRasi].lord;
  const rasiLordSame = rasiLordB === rasiLordG;
  const bFriends = PLANET_FRIENDS[rasiLordB].friends;
  const gFriends = PLANET_FRIENDS[rasiLordG].friends;
  const bEnemies = PLANET_FRIENDS[rasiLordB].enemies;
  const gEnemies = PLANET_FRIENDS[rasiLordG].enemies;
  let adhiStatus: PoruthamItem['status'] = 'partial';
  if (rasiLordSame || (bFriends.includes(rasiLordG) && gFriends.includes(rasiLordB))) adhiStatus = 'match';
  else if (bEnemies.includes(rasiLordG) && gEnemies.includes(rasiLordB)) adhiStatus = 'mismatch';

  const rasiOk = rasiCount >= 7 || rasiCount === 1 || rasiLordSame;
  const rasiBad = (rasiCount === 6 || rasiCount === 8 || rasiCount === 2 || rasiCount === 12) && !rasiLordSame && adhiStatus !== 'match';

  // 8. Vasya
  const vasyaOk = (VASYA_MAP[brideRasi] || []).includes(groomRasi) || (VASYA_MAP[groomRasi] || []).includes(brideRasi);

  // 9. Rajju (Mandatory)
  const rajjuSafe = bInfo.rajju !== gInfo.rajju;

  // 10. Vedhai (Mandatory)
  const vedhaiSafe = !isVedhai(bStar, gStar);

  const items: PoruthamItem[] = [
    {
      id: 'dinam',
      nameEn: 'Dinam',
      nameTa: 'தினம்',
      domainEn: 'Health & daily harmony',
      domainTa: 'ஆரோக்கியம் மற்றும் அன்றாட ஒற்றுமை',
      priority: 'high',
      status: dinamOk ? 'match' : dinamPartial ? 'partial' : 'mismatch',
      score: dinamOk ? 1 : dinamPartial ? 0.5 : 0,
      detailEn: `Star count ${starCount} (mod 9 = ${dinamRem}). ${dinamOk ? 'Auspicious.' : 'Weak daily alignment.'}`,
      detailTa: `நட்சத்திர எண்ணிக்கை ${starCount} (மீதி ${dinamRem}). ${dinamOk ? 'பொருத்தம் உண்டு.' : 'பொருத்தம் குறைவு.'}`,
    },
    {
      id: 'ganam',
      nameEn: 'Ganam',
      nameTa: 'கணம்',
      domainEn: 'Temperament & lifestyle',
      domainTa: 'குண நலன்கள் மற்றும் மனப்பான்மை',
      priority: 'high',
      status: ganamMatch ? 'match' : ganamPartial ? 'partial' : 'mismatch',
      score: ganamMatch ? 1 : ganamPartial ? 0.5 : 0,
      detailEn: `${GANAM_LABELS[bInfo.ganam].en} (Bride) × ${GANAM_LABELS[gInfo.ganam].en} (Groom).`,
      detailTa: `${GANAM_LABELS[bInfo.ganam].ta} (பெண்) × ${GANAM_LABELS[gInfo.ganam].ta} (ஆண்).`,
    },
    {
      id: 'mahendram',
      nameEn: 'Mahendram',
      nameTa: 'மகேந்திரம்',
      domainEn: 'Progeny & family growth',
      domainTa: 'சந்ததி விருத்தி மற்றும் வளர்ச்சி',
      priority: 'supporting',
      status: mahendramOk ? 'match' : 'mismatch',
      score: mahendramOk ? 1 : 0,
      detailEn: `Star count ${starCount}. ${mahendramOk ? 'Favourable for progeny.' : 'Standard; non-mandatory.'}`,
      detailTa: `எண்ணிக்கை ${starCount}. ${mahendramOk ? 'நலம் தரும்.' : 'கட்டாயமில்லை.'}`,
    },
    {
      id: 'stree_deerkham',
      nameEn: 'Stree Deerkham',
      nameTa: 'ஸ்திரீ தீர்க்கம்',
      domainEn: 'Bride well-being & prosperity',
      domainTa: 'பெண்ணின் சுபிட்சம் மற்றும் வளம்',
      priority: 'supporting',
      status: streeStatus,
      score: streeStatus === 'match' ? 1 : streeStatus === 'partial' ? 0.5 : 0,
      detailEn: `Star count ${starCount}. ${starCount > 13 ? 'Uthamam (>13).' : starCount > 9 ? 'Madhyamam (10–13).' : 'Below 10.'}`,
      detailTa: `எண்ணிக்கை ${starCount}. ${starCount > 13 ? 'உத்தமம் (>13).' : starCount > 9 ? 'மத்திமம் (10–13).' : '10-க்குள் உள்ளது.'}`,
    },
    {
      id: 'yoni',
      nameEn: 'Yoni',
      nameTa: 'யோனி',
      domainEn: 'Physical & emotional affinity',
      domainTa: 'உடல் மற்றும் மன நெருக்கம்',
      priority: 'high',
      status: yoniStatus,
      score: yoniStatus === 'match' ? 1 : yoniStatus === 'partial' ? 0.5 : 0,
      detailEn: `${bInfo.yoni} × ${gInfo.yoni}. ${yoniEnemy ? 'Enemy pair flagged.' : 'Compatible pairing.'}`,
      detailTa: `${bInfo.yoniTa} × ${gInfo.yoniTa}. ${yoniEnemy ? 'பகை யோனி.' : 'சாதகமான யோனி.'}`,
    },
    {
      id: 'rasi',
      nameEn: 'Rasi',
      nameTa: 'ராசி',
      domainEn: 'Lineage & family harmony',
      domainTa: 'வம்ச விருத்தி மற்றும் குடும்ப ஒற்றுமை',
      priority: 'high',
      status: rasiOk ? 'match' : rasiBad ? 'mismatch' : 'partial',
      score: rasiOk ? 1 : rasiBad ? 0 : 0.5,
      detailEn: `Bride→Groom Rasi count is ${rasiCount}${rasiLordSame ? ' (same lord exception)' : ''}.`,
      detailTa: `பெண்ணில் இருந்து ஆண் ராசி ${rasiCount}-வது வீடு${rasiLordSame ? ' (ஒரே அதிபதி விதிவிலக்கு)' : ''}.`,
    },
    {
      id: 'rasi_adhipathi',
      nameEn: 'Rasi Adhipathi',
      nameTa: 'ராசி அதிபதி',
      domainEn: 'Mutual understanding',
      domainTa: 'பரஸ்பர புரிதல்',
      priority: 'supporting',
      status: adhiStatus,
      score: adhiStatus === 'match' ? 1 : adhiStatus === 'partial' ? 0.5 : 0,
      detailEn: `${rasiLordB.toUpperCase()} × ${rasiLordG.toUpperCase()}.`,
      detailTa: `${RASIS[brideRasi].ta} அதிபதி × ${RASIS[groomRasi].ta} அதிபதி.`,
    },
    {
      id: 'vasya',
      nameEn: 'Vasya',
      nameTa: 'வசியம்',
      domainEn: 'Mutual attraction',
      domainTa: 'பரஸ்பர ஈர்ப்பு',
      priority: 'supporting',
      status: vasyaOk ? 'match' : 'mismatch',
      score: vasyaOk ? 1 : 0,
      detailEn: vasyaOk ? 'Classical Vasya attraction present.' : 'No direct Vasya link.',
      detailTa: vasyaOk ? 'வசிய பொருத்தம் உள்ளது.' : 'நேரடி வசியம் இல்லை.',
    },
    {
      id: 'rajju',
      nameEn: 'Rajju',
      nameTa: 'ரஜ்ஜு',
      domainEn: 'Longevity of marriage',
      domainTa: 'மாங்கல்ய பலம் (கட்டாயம்)',
      priority: 'mandatory',
      status: rajjuSafe ? 'match' : 'mismatch',
      score: rajjuSafe ? 1 : 0,
      detailEn: `${RAJJU_LABELS[bInfo.rajju].en} × ${RAJJU_LABELS[gInfo.rajju].en}. ${rajjuSafe ? 'Distinct groups (Safe).' : 'Same Rajju group — Dealbreaker.'}`,
      detailTa: `${RAJJU_LABELS[bInfo.rajju].ta} × ${RAJJU_LABELS[gInfo.rajju].ta}. ${rajjuSafe ? 'வேறு ரஜ்ஜு (பாதுகாப்பானது).' : 'ஒரே ரஜ்ஜு — தவிர்க்க வேண்டும்.'}`,
    },
    {
      id: 'vedhai',
      nameEn: 'Vedhai',
      nameTa: 'வேதை',
      domainEn: 'Absence of obstruction',
      domainTa: 'தடையின்மை (கட்டாயம்)',
      priority: 'mandatory',
      status: vedhaiSafe ? 'match' : 'mismatch',
      score: vedhaiSafe ? 1 : 0,
      detailEn: vedhaiSafe ? 'No mutual Vedhai affliction.' : 'Mutual Vedhai star pair — Dealbreaker.',
      detailTa: vedhaiSafe ? 'வேதை தோஷம் இல்லை.' : 'வேதை நட்சத்திரங்கள் — தவிர்க்க வேண்டும்.',
    },
  ];

  const totalScore = Math.round(items.reduce((sum, i) => sum + i.score, 0) * 10) / 10;

  // Deep Horoscope checks when charts are available
  let chevvaiCompatible = true;
  let chevvaiNoteEn = 'Enter full birth details for Lagna/Moon/Venus Chevvai Dosham audit.';
  let chevvaiNoteTa = 'லக்னம்/சந்திரன்/சுக்கிரன் செவ்வாய் தோஷ ஆய்வுக்காக முழு பிறப்பு விவரங்களை வழங்கவும்.';
  let nagaCompatible = true;
  let nagaNoteEn = 'Enter full birth details for Rahu–Ketu / Nagadosham verification.';
  let nagaNoteTa = 'ராகு–கேது / நாகதோஷ ஆய்வுக்கு முழு பிறப்பு விவரங்களை வழங்கவும்.';
  let papasamyam: PoruthamResult['papasamyam'] = null;

  if (input.brideChart && input.groomChart) {
    const bc = input.brideChart.chevvaiDosham;
    const gc = input.groomChart.chevvaiDosham;
    chevvaiCompatible = bc.hasDosham === gc.hasDosham;
    chevvaiNoteEn = chevvaiCompatible
      ? bc.hasDosham
        ? 'Both charts carry Chevvai Dosham — mutually balanced.'
        : 'Both charts are free from active Chevvai Dosham.'
      : `Mismatch: Bride (${bc.hasDosham ? 'Active' : 'Clear'}) vs Groom (${gc.hasDosham ? 'Active' : 'Clear'}). Consult astrologer for cancellation nuances.`;
    chevvaiNoteTa = chevvaiCompatible
      ? bc.hasDosham
        ? 'இரு ஜாதகத்திலும் செவ்வாய் தோஷம் உள்ளதால் சமநிலை உள்ளது.'
        : 'இரு ஜாதகத்திலும் செவ்வாய் தோஷம் இல்லை.'
      : `தோஷ வேறுபாடு: பெண் (${bc.hasDosham ? 'உண்டு' : 'இல்லை'}) / ஆண் (${gc.hasDosham ? 'உண்டு' : 'இல்லை'}).`;

    const bn = input.brideChart.nagaDosham;
    const gn = input.groomChart.nagaDosham;
    nagaCompatible = bn.hasDosham === gn.hasDosham || (!bn.hasDosham && !gn.hasDosham);
    nagaNoteEn = nagaCompatible
      ? bn.hasDosham
        ? 'Both charts show Rahu–Ketu axis — balanced.'
        : 'No Nagadosham in either Lagna chart.'
      : `One chart shows Rahu/Ketu in houses ${bn.hasDosham ? bn.houses.join(',') : gn.houses.join(',')}.`;
    nagaNoteTa = nagaCompatible
      ? bn.hasDosham
        ? 'இரு ஜாதகத்திலும் ராகு–கேது தோஷ சமநிலை உள்ளது.'
        : 'நாகதோஷம் இல்லை.'
      : `ஒரு ஜாதகத்தில் ${bn.hasDosham ? bn.houses.join(',') : gn.houses.join(',')} ஆம் வீட்டில் ராகு/கேது.`;

    const bp = input.brideChart.papasamyamPoints;
    const gp = input.groomChart.papasamyamPoints;
    papasamyam = {
      bridePoints: bp,
      groomPoints: gp,
      balanced: gp >= bp - 1.5, // traditional rule: groom >= bride or closely matched
    };
  }

  // Dasa Sandhi check (Mahadasa transitions within 1 year of each other in next 15 years)
  let dasaSandhi: PoruthamResult['dasaSandhi'] = {
    checked: false,
    hasSandhi: false,
    noteEn: 'Provide full birth profiles to check Mahadasa transition overlap (Dasa Sandhi).',
    noteTa: 'தசா சந்தி ஆய்விற்கு முழு பிறப்பு விவரங்களை வழங்கவும்.',
  };

  if (input.brideChart && input.groomChart) {
    const now = Date.now();
    const horizon = now + 15 * 365.2425 * 24 * 3600 * 1000;
    const bChanges = input.brideChart.mahadasas.map((m) => m.end).filter((d) => d.getTime() > now && d.getTime() < horizon);
    const gChanges = input.groomChart.mahadasas.map((m) => m.end).filter((d) => d.getTime() > now && d.getTime() < horizon);
    let overlapPair: [Date, Date] | null = null;
    for (const bd of bChanges) {
      for (const gd of gChanges) {
        if (Math.abs(bd.getTime() - gd.getTime()) <= 365 * 24 * 3600 * 1000) {
          overlapPair = [bd, gd];
          break;
        }
      }
      if (overlapPair) break;
    }
    const fmt = (d: Date) => d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
    dasaSandhi = {
      checked: true,
      hasSandhi: Boolean(overlapPair),
      brideNextChange: bChanges[0] ? fmt(bChanges[0]) : undefined,
      groomNextChange: gChanges[0] ? fmt(gChanges[0]) : undefined,
      noteEn: overlapPair
        ? `Dasa Sandhi caution: Mahadasa changes overlap near ${fmt(overlapPair[0])} & ${fmt(overlapPair[1])}.`
        : 'No Dasa Sandhi overlap detected within the next 15 years.',
      noteTa: overlapPair
        ? `தசா சந்தி கவனம்: ${fmt(overlapPair[0])} மற்றும் ${fmt(overlapPair[1])} அருகில் மகாதிசை மாற்றம்.`
        : 'அடுத்த 15 ஆண்டுகளில் தசா சந்தி இல்லை.',
    };
  }

  // Gothram Sagothra check (standard South Indian matrimony verification)
  const bGoth = (input.brideGothram || input.brideChart?.profile.gothram || '').trim().toLowerCase();
  const gGoth = (input.groomGothram || input.groomChart?.profile.gothram || '').trim().toLowerCase();
  const gothramChecked = Boolean(bGoth && gGoth);
  const gothramCompatible = !gothramChecked || bGoth !== gGoth;
  const gothramNoteEn = !gothramChecked
    ? 'Enter Gothram in Matrimony Template if tradition requires Sagothra screening.'
    : gothramCompatible
    ? 'Distinct Gothram lineages confirmed.'
    : 'Same Gothram (Sagothra) detected — review with family elders.';
  const gothramNoteTa = !gothramChecked
    ? 'கோத்திரம் சேர்க்கப்பட்டால் சகோத்திர சோதனை செய்யப்படும்.'
    : gothramCompatible
    ? 'வேறுபட்ட கோத்திரங்கள் — பொருந்தும்.'
    : 'ஒரே கோத்திரம் (சகோத்திரம்) உள்ளதால் பெரியோர்களுடன் ஆலோசிக்கவும்.';

  let verdict: PoruthamResult['verdict'] = 'madhyamam';
  if (!rajjuSafe || !vedhaiSafe || totalScore < 4.5) verdict = 'athamam';
  else if (totalScore >= 7 && chevvaiCompatible && gothramCompatible) verdict = 'uthamam';

  return {
    brideName: input.brideName,
    groomName: input.groomName,
    brideRasi,
    brideNakshatra: bStar,
    groomRasi,
    groomNakshatra: gStar,
    starCount,
    rasiCount,
    items,
    totalScore,
    rajjuSafe,
    rajjuGroupEn: `${RAJJU_LABELS[bInfo.rajju].en} / ${RAJJU_LABELS[gInfo.rajju].en}`,
    rajjuGroupTa: `${RAJJU_LABELS[bInfo.rajju].ta} / ${RAJJU_LABELS[gInfo.rajju].ta}`,
    vedhaiSafe,
    chevvaiCompatible,
    chevvaiNoteEn,
    chevvaiNoteTa,
    nagaCompatible,
    nagaNoteEn,
    nagaNoteTa,
    papasamyam,
    dasaSandhi,
    gothramChecked,
    gothramCompatible,
    gothramNoteEn,
    gothramNoteTa,
    verdict,
    summaryEn:
      verdict === 'uthamam'
        ? `Strong classical compatibility (${totalScore}/10) with both Rajju and Vedhai cleared.`
        : verdict === 'madhyamam'
        ? `Moderate match (${totalScore}/10). Rajju & Vedhai are clear; review Chevvai/Papasamyam carefully.`
        : `Not recommended under strict classical rules due to ${!rajjuSafe ? 'same Rajju group' : !vedhaiSafe ? 'Vedhai affliction' : 'low overall score'}.`,
    summaryTa:
      verdict === 'uthamam'
        ? `உத்தமப் பொருத்தம் (${totalScore}/10). ரஜ்ஜு மற்றும் வேதை பாதுகாப்பானவை.`
        : verdict === 'madhyamam'
        ? `மத்திமப் பொருத்தம் (${totalScore}/10). ரஜ்ஜு/வேதை சரி; தோஷ சமநிலையைப் பரிசீலிக்கவும்.`
        : `அதமப் பொருத்தம் — ${!rajjuSafe ? 'ஒரே ரஜ்ஜு' : !vedhaiSafe ? 'வேதை தோஷம்' : 'குறைந்த மதிப்பெண்'} காரணமாக தவிர்க்கப் பரிந்துரைக்கப்படுகிறது.`,
  };
}

export interface NamaNakshatraMatch {
  name: string;
  matchedSyllable: string;
  nakshatraIndex: number;
  pada: number;
  rasiIndex: number;
  chaldeanNumber: number;
}

const CHALDEAN_MAP: Record<string, number> = {
  a: 1, i: 1, j: 1, q: 1, y: 1,
  b: 2, k: 2, r: 2,
  c: 3, g: 3, l: 3, s: 3,
  d: 4, m: 4, t: 4,
  e: 5, h: 5, n: 5, x: 5,
  u: 6, v: 6, w: 6,
  o: 7, z: 7,
  f: 8, p: 8,
};

function reduceDigit9(n: number): number {
  let x = Math.abs(Math.floor(n));
  if (x === 0) return 1;
  while (x > 9) {
    let s = 0;
    while (x > 0) {
      s += x % 10;
      x = Math.floor(x / 10);
    }
    x = s;
  }
  return x || 1;
}

export function computeChaldeanNameNumber(name: string): number {
  const clean = String(name || '').trim().toLowerCase();
  if (!clean) return 1;
  let sum = 0;
  for (const ch of clean) {
    if (CHALDEAN_MAP[ch]) {
      sum += CHALDEAN_MAP[ch];
    } else if (/[\u0B80-\u0BFF]/.test(ch)) {
      sum += ((ch.charCodeAt(0) - 0x0b80) % 8) + 1;
    }
  }
  return reduceDigit9(sum || clean.length);
}

// Sorted syllable table from 27 Nakshatras + phonetic Tamil/English aliases
const SYLLABLE_ENTRIES: Array<{ key: string; nak: number; pada: number; label: string }> = (() => {
  const list: Array<{ key: string; nak: number; pada: number; label: string }> = [];
  for (const n of NAKSHATRAS) {
    n.syllables.forEach((syl, idx) => {
      list.push({ key: syl.toLowerCase(), nak: n.index, pada: idx + 1, label: syl });
    });
    n.syllablesTa.forEach((sylTa, idx) => {
      list.push({ key: sylTa.toLowerCase(), nak: n.index, pada: idx + 1, label: sylTa });
    });
  }
  // Common everyday English/Tamil starting sound aliases
  const aliases: Array<[string, number, number, string]> = [
    ['sha', 12, 2, 'Sha'], ['sh', 23, 3, 'Shi'], ['sr', 23, 2, 'Sri'], ['th', 6, 4, 'Th'],
    ['ch', 0, 1, 'Ch'], ['bh', 19, 1, 'Bhu'], ['dh', 19, 2, 'Dha'], ['ph', 19, 3, 'Pha'],
    ['kh', 4, 3, 'Ka'], ['gh', 5, 2, 'Gha'], ['ja', 20, 3, 'Ja'], ['je', 21, 2, 'Je'],
    ['ji', 20, 4, 'Ji'], ['jo', 21, 3, 'Jo'], ['ju', 21, 1, 'Ju'], ['ka', 4, 3, 'Ka'],
    ['ki', 4, 4, 'Ki'], ['ku', 5, 1, 'Ku'], ['ke', 6, 1, 'Ke'], ['ko', 6, 2, 'Ko'],
    ['ra', 13, 3, 'Ra'], ['ri', 13, 4, 'Ri'], ['ru', 14, 1, 'Ru'], ['re', 14, 2, 'Re'],
    ['ro', 14, 3, 'Ro'], ['ma', 9, 1, 'Ma'], ['mi', 9, 2, 'Mi'], ['mu', 9, 3, 'Mu'],
    ['me', 9, 4, 'Me'], ['mo', 10, 1, 'Mo'], ['va', 3, 2, 'Va'], ['vi', 3, 3, 'Vi'],
    ['vu', 3, 4, 'Vu'], ['ve', 4, 1, 'Ve'], ['vo', 4, 2, 'Vo'], ['na', 16, 1, 'Na'],
    ['ni', 16, 2, 'Ni'], ['nu', 16, 3, 'Nu'], ['ne', 16, 4, 'Ne'], ['no', 17, 1, 'No'],
    ['pa', 11, 3, 'Pa'], ['pi', 11, 4, 'Pi'], ['pu', 12, 1, 'Pu'], ['pe', 13, 1, 'Pe'],
    ['po', 13, 2, 'Po'], ['su', 23, 4, 'Su'], ['si', 23, 3, 'Si'], ['sa', 23, 2, 'Sa'],
    ['se', 24, 1, 'Se'], ['so', 24, 2, 'So'], ['de', 26, 1, 'De'], ['di', 8, 1, 'Di'],
    ['du', 25, 1, 'Du'], ['da', 24, 3, 'Da'], ['ha', 6, 3, 'Ha'], ['hi', 6, 4, 'Hi'],
    ['hu', 7, 1, 'Hu'], ['he', 7, 2, 'He'], ['ho', 7, 3, 'Ho'], ['ga', 22, 1, 'Ga'],
    ['gi', 22, 2, 'Gi'], ['gu', 22, 3, 'Gu'], ['ge', 22, 4, 'Ge'], ['go', 23, 1, 'Go'],
    ['ta', 10, 2, 'Ta'], ['ti', 15, 1, 'Ti'], ['tu', 15, 2, 'Tu'], ['te', 15, 3, 'Te'],
    ['to', 15, 4, 'To'], ['la', 0, 4, 'La'], ['li', 1, 1, 'Li'], ['lu', 1, 2, 'Lu'],
    ['le', 1, 3, 'Le'], ['lo', 1, 4, 'Lo'], ['ya', 17, 2, 'Ya'], ['yi', 17, 3, 'Yi'],
    ['yu', 17, 4, 'Yu'], ['ye', 18, 1, 'Ye'], ['yo', 18, 2, 'Yo'],
    ['a', 2, 1, 'A'], ['e', 2, 4, 'E'], ['i', 2, 2, 'I'], ['o', 3, 1, 'O'], ['u', 2, 3, 'U'],
  ];
  for (const [key, nak, pada, label] of aliases) {
    list.push({ key, nak, pada, label });
  }
  return list.sort((a, b) => b.key.length - a.key.length);
})();

export function resolveNamaNakshatraFromName(name: string): NamaNakshatraMatch {
  const clean = String(name || '').trim() || 'A';
  const lower = clean.toLowerCase();
  const match = SYLLABLE_ENTRIES.find((entry) => lower.startsWith(entry.key));
  const nak = match ? match.nak : ((clean.charCodeAt(0) + clean.length * 3) % 27);
  const pada = match ? match.pada : ((clean.length % 4) + 1);
  const rasiIndex = getNakshatraRasiIndex(nak, pada);
  const matchedSyllable = match ? match.label : NAKSHATRAS[nak].syllables[pada - 1];
  return {
    name: clean,
    matchedSyllable,
    nakshatraIndex: nak,
    pada,
    rasiIndex,
    chaldeanNumber: computeChaldeanNameNumber(clean),
  };
}

export interface NamePoruthamSummary {
  bride: NamaNakshatraMatch;
  groom: NamaNakshatraMatch;
  numerologyMatch: 'harmonious' | 'complementary' | 'mindful';
  numerologyScore: number; // 1..10
  combinedNumber: number;
  noteEn: string;
  noteTa: string;
  poruthamByNames: PoruthamResult;
}

const NUMBER_HARMONY: Record<number, number[]> = {
  1: [1, 2, 3, 5, 9],
  2: [1, 2, 3, 5, 7],
  3: [1, 2, 3, 6, 9],
  4: [1, 4, 5, 6, 8],
  5: [1, 2, 4, 5, 6],
  6: [3, 4, 5, 6, 9],
  7: [2, 5, 6, 7],
  8: [4, 5, 6, 8],
  9: [1, 3, 6, 9],
};

export function evaluateNamePorutham(brideName: string, groomName: string): NamePoruthamSummary {
  const bride = resolveNamaNakshatraFromName(brideName);
  const groom = resolveNamaNakshatraFromName(groomName);

  const bNum = bride.chaldeanNumber;
  const gNum = groom.chaldeanNumber;
  const combinedNumber = reduceDigit9(bNum + gNum);

  const bLikesG = NUMBER_HARMONY[bNum]?.includes(gNum);
  const gLikesB = NUMBER_HARMONY[gNum]?.includes(bNum);
  let numerologyMatch: NamePoruthamSummary['numerologyMatch'] = 'mindful';
  let numerologyScore = 6;
  if (bLikesG && gLikesB) {
    numerologyMatch = 'harmonious';
    numerologyScore = 9;
  } else if (bLikesG || gLikesB) {
    numerologyMatch = 'complementary';
    numerologyScore = 8;
  }

  const poruthamByNames = evaluatePorutham({
    brideName: bride.name,
    groomName: groom.name,
    brideRasi: bride.rasiIndex,
    brideNakshatra: bride.nakshatraIndex,
    groomRasi: groom.rasiIndex,
    groomNakshatra: groom.nakshatraIndex,
  });

  const noteEn =
    numerologyMatch === 'harmonious'
      ? `Name vibrations ${bNum} & ${gNum} resonate strongly (compound ${combinedNumber}); phonetic Nama stars ${NAKSHATRAS[bride.nakshatraIndex].en} × ${NAKSHATRAS[groom.nakshatraIndex].en} score ${poruthamByNames.totalScore}/10.`
      : numerologyMatch === 'complementary'
      ? `Balanced name numbers (${bNum} + ${gNum} → ${combinedNumber}). Nama stars ${NAKSHATRAS[bride.nakshatraIndex].en} × ${NAKSHATRAS[groom.nakshatraIndex].en} pair with ${poruthamByNames.totalScore}/10.`
      : `Distinct name frequencies (${bNum} vs ${gNum}; combined ${combinedNumber}) bring contrast — prioritize active communication alongside birth-chart matching.`;

  const noteTa =
    numerologyMatch === 'harmonious'
      ? `பெயர் எண்கள் ${bNum} & ${gNum} (கூட்டு ${combinedNumber}) சிறந்த ஒற்றுமையைத் தருகின்றன; நாம நட்சத்திரப் பொருத்தம் ${poruthamByNames.totalScore}/10.`
      : numerologyMatch === 'complementary'
      ? `சமநிலையான பெயர் எண்கள் (${bNum} + ${gNum} → ${combinedNumber}). நாம நட்சத்திரம் ${NAKSHATRAS[bride.nakshatraIndex].ta} × ${NAKSHATRAS[groom.nakshatraIndex].ta} மதிப்பெண் ${poruthamByNames.totalScore}/10.`
      : `வேறுபட்ட பெயர் அதிர்வுகள் (${bNum} மற்றும் ${gNum}; கூட்டு ${combinedNumber}) என்பதால் பிறந்த நட்சத்திரப் பொருத்தத்திற்கு முன்னுரிமை அளிக்கவும்.`;

  return {
    bride,
    groom,
    numerologyMatch,
    numerologyScore,
    combinedNumber,
    noteEn,
    noteTa,
    poruthamByNames,
  };
}
