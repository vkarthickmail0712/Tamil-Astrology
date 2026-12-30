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

export interface PreMarriageParigaramStep {
  id: string;
  severity: 'mandatory_caution' | 'recommended' | 'auspicious';
  appliesTo: 'bride' | 'groom' | 'both';
  titleEn: string;
  titleTa: string;
  triggerEn: string;
  triggerTa: string;
  templeEn: string;
  templeTa: string;
  ritualEn: string;
  ritualTa: string;
  timingEn: string;
  timingTa: string;
  mantraEn: string;
  mantraTa: string;
  mapsQuery: string;
}

export function evaluatePreMarriageParigaram(
  result: PoruthamResult,
  brideChart?: CalculatedChart | null,
  groomChart?: CalculatedChart | null
): PreMarriageParigaramStep[] {
  const steps: PreMarriageParigaramStep[] = [];

  // 1. Chevvai Dosham (Kuja / Mangal Dosham)
  const bChevvai = brideChart?.chevvaiDosham.hasDosham ?? false;
  const gChevvai = groomChart?.chevvaiDosham.hasDosham ?? false;
  if (!result.chevvaiCompatible || bChevvai || gChevvai) {
    steps.push({
      id: 'pari-chevvai',
      severity: !result.chevvaiCompatible ? 'mandatory_caution' : 'recommended',
      appliesTo: bChevvai && !gChevvai ? 'bride' : !bChevvai && gChevvai ? 'groom' : 'both',
      titleEn: 'Chevvai Dosha Shanti & Angaraka Parigaram',
      titleTa: 'செவ்வாய் தோஷ சாந்தி & அங்காரக பரிகாரம்',
      triggerEn: !result.chevvaiCompatible
        ? 'Chevvai Dosham imbalance between Bride and Groom charts (2nd, 4th, 7th, 8th, or 12th Mars placement).'
        : 'Chevvai Dosham is mutually balanced, yet pre-marital Subramanya & Angaraka worship secures harmony.',
      triggerTa: !result.chevvaiCompatible
        ? 'மணமக்கள் ஜாதகத்தில் செவ்வாய் தோஷ வேறுபாடு (2, 4, 7, 8, 12-ம் இடம்) உள்ளது.'
        : 'இரு ஜாதகத்திலும் செவ்வாய் தோஷம் சமமாக இருப்பினும் திருமணத்திற்கு முன் வழிபாடு நலம் தரும்.',
      templeEn: 'Vaitheeswaran Koil (Vaitheeswaran & Selva Muthukumaraswamy) or Thiruchengode Murugan',
      templeTa: 'வைத்தீஸ்வரன் கோயில் (அங்காரகன் & செல்வமுத்துக்குமாரசாமி) அல்லது திருச்செங்கோடு',
      ritualEn: 'Perform Angaraka Abhishekam on Tuesday, offer red hibiscus & red tuvar dal (துவரம் பருப்பு) to needy, and conduct Chevvai Shanti Homam before Muhurtham.',
      ritualTa: 'செவ்வாய்க்கிழமையில் அங்காரகருக்கு செவ்வரளி அர்ச்சனை, துவரம் பருப்பு தானம் மற்றும் திருமணத்திற்கு முன் செவ்வாய் சாந்தி ஹோமம் செய்யவும்.',
      timingEn: '45 to 21 days before marriage on Shukla Paksha Tuesday',
      timingTa: 'திருமணத்திற்கு 21–45 நாட்களுக்கு முன் வளர்பிறை செவ்வாய்க்கிழமை',
      mantraEn: 'Om Bhoomiputraya Vidmahe Lohitangaya Dhimahi Tanno Bhaumaha Prachodayat (108x)',
      mantraTa: 'ஓம் பூமிபுத்ராய வித்மஹே லோஹிதாங்காய தீமஹி தன்னோ பௌமஹ் ப்ரசோதயாத் (108 முறை)',
      mapsQuery: 'Vaitheeswaran Koil Tamil Nadu',
    });
  }

  // 2. Rahu-Ketu / Nagadosham
  const bNaga = brideChart?.nagaDosham.hasDosham ?? false;
  const gNaga = groomChart?.nagaDosham.hasDosham ?? false;
  if (!result.nagaCompatible || bNaga || gNaga) {
    steps.push({
      id: 'pari-naga',
      severity: !result.nagaCompatible ? 'mandatory_caution' : 'recommended',
      appliesTo: bNaga && !gNaga ? 'bride' : !bNaga && gNaga ? 'groom' : 'both',
      titleEn: 'Rahu–Ketu Sarpa Shanti & Nagadosha Parigaram',
      titleTa: 'ராகு–கேது சர்ப்ப சாந்தி & நாகதோஷ பரிகாரம்',
      triggerEn: !result.nagaCompatible
        ? 'Rahu–Ketu axis difference detected in 1st, 2nd, 5th, 7th, or 8th house.'
        : 'Rahu–Ketu nodal presence noted; Sarpa Shanti clears progeny & marital delays.',
      triggerTa: !result.nagaCompatible
        ? 'ஜாதகத்தில் 1, 2, 5, 7 அல்லது 8-ம் இடங்களில் ராகு–கேது நாகதோஷ நிலை உள்ளது.'
        : 'இரு ஜாதக ராகு–கேது சமநிலைக்கும் சந்ததி நலனுக்கும் சர்ப்ப சாந்தி உகந்தது.',
      templeEn: 'Sri Kalahasti Temple (AP) & Thirunageswaram Naganathaswamy (TN)',
      templeTa: 'ஸ்ரீ காளஹஸ்தி திருத்தலம் & திருநாகேஸ்வரம் நாகநாதசுவாமி கோயில்',
      ritualEn: 'Perform Rahu–Ketu Sarpa Dosha Pooja during Rahu Kalam, offer milk abhishekam to Nagaraja, and donate black gram (உளுந்து) & horse gram (கொள்ளு).',
      ritualTa: 'ராகு காலத்தில் ஸ்ரீ காளஹஸ்தி அல்லது திருநாகேஸ்வரத்தில் பால் அபிஷேகம், சர்ப்ப சாந்தி பூஜை மற்றும் உளுந்து/கொள்ளு தானம் செய்யவும்.',
      timingEn: 'Sunday or Tuesday Rahu Kalam (2–6 weeks before wedding)',
      timingTa: 'திருமணத்திற்கு 2–6 வாரம் முன் ஞாயிறு அல்லது செவ்வாய் ராகு காலம்',
      mantraEn: 'Om Bhram Bhreem Bhroum Sah Rahave Namah · Om Sram Sreem Sroum Sah Ketave Namah (108x)',
      mantraTa: 'ஓம் ராகவே நமஹ · ஓம் கேதவே நமஹ (தினமும் 108 முறை பாராயணம்)',
      mapsQuery: 'Thirunageswaram Rahu Temple Tamil Nadu',
    });
  }

  // 3. Dasa Sandhi Caution
  if (result.dasaSandhi.hasSandhi) {
    steps.push({
      id: 'pari-dasasandhi',
      severity: 'mandatory_caution',
      appliesTo: 'both',
      titleEn: 'Dasa Sandhi Shanti & Navagraha Homam',
      titleTa: 'தசா சந்தி சாந்தி & நவக்கிரக ஹோமம்',
      triggerEn: result.dasaSandhi.noteEn,
      triggerTa: result.dasaSandhi.noteTa,
      templeEn: 'Suryanar Koil & Thirunallar Darbaranyeswarar Temple',
      templeTa: 'சூரியனார் கோயில் & திருநள்ளாறு தர்ப்பாரண்யேஸ்வரர் ஆலயம்',
      ritualEn: 'Jointly conduct Navagraha Shanti Homam + Mrityunjaya Japam for the transitioning Mahadasa lords before setting the final wedding date.',
      ritualTa: 'மகாதிசை மாறும் கிரகங்களுக்கான நவக்கிரக சாந்தி ஹோமம் மற்றும் மிருத்யுஞ்சய ஜெபம் செய்து திருமண முகூர்த்தம் நிச்சயிக்கவும்.',
      timingEn: 'Shukla Paksha Thursday or Sunday before engagement / Muhurtham',
      timingTa: 'நிச்சயதார்த்தம் அல்லது முகூர்த்தத்திற்கு முன் வளர்பிறை வியாழன்/ஞாயிறு',
      mantraEn: 'Om Tryambakam Yajamahe Sugandhim Pushtivardhanam (11 or 108x)',
      mantraTa: 'ஓம் த்ர்யம்பகம் யஜாமஹே சுகந்திம் புஷ்டிவர்த்தனம் (11 அல்லது 108 முறை)',
      mapsQuery: 'Thirunallar Saneeswaran Temple Tamil Nadu',
    });
  }

  // 4. Rajju / Vedhai / Rasi / Ganam / Dinam mismatches
  const rasiItem = result.items.find((i) => i.id === 'rasi');
  const adhiItem = result.items.find((i) => i.id === 'rasi_adhipathi');
  const dinamItem = result.items.find((i) => i.id === 'dinam');
  const ganamItem = result.items.find((i) => i.id === 'ganam');

  if (!result.rajjuSafe || !result.vedhaiSafe) {
    steps.push({
      id: 'pari-rajju-vedhai',
      severity: 'mandatory_caution',
      appliesTo: 'both',
      titleEn: 'Rajju / Vedhai Vedic Scholar Audit & Swayamvara Parvati Homam',
      titleTa: 'ரஜ்ஜு / வேதை தோஷ ஆய்வு & சுயம்வர பார்வதி ஹோமம்',
      triggerEn: !result.rajjuSafe
        ? `Same Rajju group (${result.rajjuGroupEn}) is a strict classical contraindication.`
        : 'Mutual Vedhai star pair detected — examine Lagna, 7th Lord & Navamsa strength first.',
      triggerTa: !result.rajjuSafe
        ? `ஒரே ரஜ்ஜு (${result.rajjuGroupTa}) என்பது மரபுப்படி மிக முக்கியத் தடையாகும்.`
        : 'வேதை நட்சத்திர இணை இருப்பதால் 7-ம் அதிபதி மற்றும் நவாம்ச பலத்தை முதலில் உறுதி செய்க.',
      templeEn: 'Thirumanancheri Kalyanasundareswarar Temple & Kumbakonam Adi Kumbeswarar',
      templeTa: 'திருமணஞ்சேரி கல்யாணசுந்தரேஸ்வரர் & கும்பகோணம் ஆதி கும்பேஸ்வரர்',
      ritualEn: 'Consult a senior Jyotisha Acharya before proceeding; if elders verify overriding Lagna/7th strength, perform Uma Maheshwara & Ayushya Homam.',
      ritualTa: 'மூத்த ஜோதிடரிடம் லக்ன-நவாம்ச பலம் பரிசீலித்து, ஒப்புதல் இருப்பின் உமாமகேஸ்வர & ஆயுஷ்ய ஹோமம் செய்யவும்.',
      timingEn: 'Before formal engagement (Nischayathartham)',
      timingTa: 'நிச்சயதார்த்தத்திற்கு முன்பாகவே',
      mantraEn: 'Swayamvara Parvati Moola Mantram + Uma Maheshwara Slokam',
      mantraTa: 'சுயம்வர பார்வதி மூல மந்திரம் + உமா மகேஸ்வர ஸ்தோத்திரம்',
      mapsQuery: 'Thirumanancheri Temple Tamil Nadu',
    });
  } else if (
    rasiItem?.status !== 'match' ||
    adhiItem?.status === 'mismatch' ||
    dinamItem?.status !== 'match' ||
    ganamItem?.status === 'mismatch'
  ) {
    steps.push({
      id: 'pari-star-rasi',
      severity: 'recommended',
      appliesTo: 'both',
      titleEn: 'Rasi & Nakshatra Harmony (Thirumanancheri & Janma Star Pooja)',
      titleTa: 'ராசி & நட்சத்திர ஒற்றுமைப் பரிகாரம் (திருமணஞ்சேரி வழிபாடு)',
      triggerEn: 'Minor Porutham variance in Rasi, Rasi Adhipathi, Dinam, or Ganam compatibility.',
      triggerTa: 'ராசி, ராசி அதிபதி, தினம் அல்லது கணப் பொருத்தத்தில் சிறிய வேறுபாடு உள்ளது.',
      templeEn: 'Thirumanancheri Udvaha Nathar Temple (Mayiladuthurai)',
      templeTa: 'திருமணஞ்சேரி கல்யாணசுந்தரேஸ்வரர் திருக்கோயில்',
      ritualEn: 'Perform Archana on respective Janma Nakshatras, offer two garlands at Thirumanancheri, and wear blessed turmeric/kumkum.',
      ritualTa: 'மணமக்கள் அவரவர் ஜென்ம நட்சத்திர நாளில் கோயில் அர்ச்சனையும், திருமணஞ்சேரியில் மாலை மாற்றும் பிரார்த்தனையும் செய்யவும்.',
      timingEn: 'On Bride & Groom Janma Nakshatra days prior to wedding',
      timingTa: 'திருமணத்திற்கு முன் அவரவர் ஜென்ம நட்சத்திர தினங்களில்',
      mantraEn: 'Om Namah Shivaya · Tiruppugazh / Kalyana Ashtakam recitation',
      mantraTa: 'ஓம் நமசிவாய · திருப்புகழ் & கல்யாண அஷ்டகம் பாராயணம்',
      mapsQuery: 'Thirumanancheri Temple Mayiladuthurai',
    });
  }

  // 5. Papasamyam Balance
  if (result.papasamyam && !result.papasamyam.balanced) {
    steps.push({
      id: 'pari-papasamyam',
      severity: 'recommended',
      appliesTo: 'groom',
      titleEn: 'Papasamyam Equalizer & Saturn Sesame Lamp Parigaram',
      titleTa: 'பாப சாம்ய சமநிலை & சனி எள் தீப பரிகாரம்',
      triggerEn: `Groom Papasamyam points (${result.papasamyam.groomPoints}) are lower than Bride (${result.papasamyam.bridePoints}).`,
      triggerTa: `மணமகன் பாப புள்ளிகள் (${result.papasamyam.groomPoints}) மணமகளை (${result.papasamyam.bridePoints}) விடக் குறைவாக உள்ளன.`,
      templeEn: 'Thirunallar Saneeswaran Sannidhi & Local Shiva-Parvati Temple',
      templeTa: 'திருநள்ளாறு சனீஸ்வரன் சந்நிதி & உள்ளூர் சிவன் கோயில்',
      ritualEn: 'Groom lights sesame oil (நல்லெண்ணெய்) lamps on 9 consecutive Saturdays and performs Vishnu Sahasranama Parayanam + Anna Danam.',
      ritualTa: 'மணமகன் தொடர்ந்து 9 சனிக்கிழமைகளில் எள் தீபம் ஏற்றி, விஷ்ணு சஹஸ்ரநாம பாராயணம் மற்றும் அன்னதானம் செய்யவும்.',
      timingEn: '9 Saturdays leading up to wedding week',
      timingTa: 'திருமணத்திற்கு முந்தைய 9 சனிக்கிழமைகளில்',
      mantraEn: 'Om Sham Shanicharaya Namah & Vishnu Sahasranamam',
      mantraTa: 'ஓம் சம் சனீஸ்வராய நமஹ & விஷ்ணு சஹஸ்ரநாமம்',
      mapsQuery: 'Thirunallar Saneeswaran Temple',
    });
  }

  // 6. Universal Pre-Marriage Kula Deivam & Pillaiyar Blessing (Always included)
  steps.push({
    id: 'pari-kuladeivam',
    severity: 'auspicious',
    appliesTo: 'both',
    titleEn: 'Kula Deivam Pongal, Pitru Tarpanam & Pillaiyar Sankalpa',
    titleTa: 'குலதெய்வம் பொங்கல், முன்னோர் ஆசி & பிள்ளையார் சங்கல்பம்',
    triggerEn: 'Essential Tamil traditional foundation before printing wedding invitations (Lagana Patrika).',
    triggerTa: 'திருமணப் பத்திரிகை அச்சிடுவதற்கு முன் செய்ய வேண்டிய பாரம்பரியப் பூஜை.',
    templeEn: 'Bride & Groom Family Kula Deivam Temples + Karpaga Vinayagar (Pillayarpatti)',
    templeTa: 'மணமக்கள் குடும்ப குலதெய்வக் கோயில்கள் & பிள்ளையார்பட்டி கற்பக விநாயகர்',
    ritualEn: 'Offer Pongal & Abhishekam at respective Kula Deivam shrines, receive elders’ Sumangali blessings, and keep the first invitation at Pillaiyar Sannidhi.',
    ritualTa: 'இரு குடும்ப குலதெய்வக் கோயில்களில் பொங்கல் வைத்து வழிபட்டு, முதல் பத்திரிகையை விநாயகர் சந்நிதியில் வைத்து ஆசி பெறவும்.',
    timingEn: 'Before Lagna Patrika printing & 7 days prior to marriage',
    timingTa: 'முகூர்த்தக் கால் & பத்திரிகை வாசிப்பிற்கு முன்னதாக',
    mantraEn: 'Om Gam Ganapataye Namah · Kula Deivam Family Invocation',
    mantraTa: 'ஓம் கம் கணபதயே நமஹ · குலதெய்வ வழிபாடு',
    mapsQuery: 'Pillayarpatti Karpaga Vinayagar Temple Tamil Nadu',
  });

  return steps;
}

export interface BestStarMatchItem {
  candidateRasi: number;
  candidateNakshatra: number;
  starCount: number;
  rasiCount: number;
  score: number;
  verdict: PoruthamResult['verdict'];
  matchedMandatory: boolean;
  rasiStatus: PoruthamItem['status'];
  dinamOk: boolean;
  ganamOk: boolean;
  yoniOk: boolean;
  mahendramOk: boolean;
  streeOk: boolean;
  reasonEn: string;
  reasonTa: string;
}

export interface BestMatchPlanSummary {
  role: 'bride_seeking_groom' | 'groom_seeking_bride';
  subjectName: string;
  subjectRasi: number;
  subjectNakshatra: number;
  topRasiIndices: number[];
  topMatches: BestStarMatchItem[];
  doshamGuidanceEn: string;
  doshamGuidanceTa: string;
}

export function computeBestMatchesForPerson(params: {
  role: 'bride_seeking_groom' | 'groom_seeking_bride';
  subjectName: string;
  subjectRasi: number;
  subjectNakshatra: number;
  subjectChart?: CalculatedChart | null;
}): BestMatchPlanSummary {
  const { role, subjectName, subjectRasi, subjectNakshatra, subjectChart } = params;
  const seenPairs = new Set<string>();
  const allMatches: BestStarMatchItem[] = [];

  for (let star = 0; star < 27; star++) {
    // Collect distinct Rasis this star spans across padas 1..4
    const rasiSet = new Set<number>();
    for (let pada = 1; pada <= 4; pada++) {
      rasiSet.add(getNakshatraRasiIndex(star, pada));
    }

    for (const candRasi of rasiSet) {
      const key = `${star}-${candRasi}`;
      if (seenPairs.has(key)) continue;
      seenPairs.add(key);

      const res = evaluatePorutham(
        role === 'bride_seeking_groom'
          ? {
              brideName: subjectName,
              groomName: 'Match',
              brideRasi: subjectRasi,
              brideNakshatra: subjectNakshatra,
              groomRasi: candRasi,
              groomNakshatra: star,
            }
          : {
              brideName: 'Match',
              groomName: subjectName,
              brideRasi: candRasi,
              brideNakshatra: star,
              groomRasi: subjectRasi,
              groomNakshatra: subjectNakshatra,
            }
      );

      // Strict classical filter: Rajju & Vedhai MUST be safe
      if (!res.rajjuSafe || !res.vedhaiSafe) continue;

      const dinamOk = res.items.find((i) => i.id === 'dinam')?.status === 'match';
      const ganamOk = res.items.find((i) => i.id === 'ganam')?.status === 'match';
      const yoniOk = res.items.find((i) => i.id === 'yoni')?.status === 'match';
      const mahendramOk = res.items.find((i) => i.id === 'mahendram')?.status === 'match';
      const streeOk = res.items.find((i) => i.id === 'stree_deerkham')?.status === 'match';
      const rasiStatus = res.items.find((i) => i.id === 'rasi')?.status || 'partial';

      const highlightsEn: string[] = [];
      const highlightsTa: string[] = [];
      if (dinamOk) { highlightsEn.push('Dinam'); highlightsTa.push('தினம்'); }
      if (ganamOk) { highlightsEn.push('Ganam'); highlightsTa.push('கணம்'); }
      if (rasiStatus === 'match') { highlightsEn.push('Rasi'); highlightsTa.push('ராசி'); }
      if (mahendramOk) { highlightsEn.push('Mahendram'); highlightsTa.push('மகேந்திரம்'); }
      if (streeOk) { highlightsEn.push('Stree Deerkham'); highlightsTa.push('ஸ்திரீ தீர்க்கம்'); }

      allMatches.push({
        candidateRasi: candRasi,
        candidateNakshatra: star,
        starCount: res.starCount,
        rasiCount: res.rasiCount,
        score: res.totalScore,
        verdict: res.verdict,
        matchedMandatory: true,
        rasiStatus,
        dinamOk,
        ganamOk,
        yoniOk,
        mahendramOk,
        streeOk,
        reasonEn: `Rajju & Vedhai clear · ${highlightsEn.slice(0, 4).join(', ')}`,
        reasonTa: `ரஜ்ஜு & வேதை சுத்தம் · ${highlightsTa.slice(0, 4).join(', ')}`,
      });
    }
  }

  // Sort best classical pairings: score desc, Rasi match, Dinam+Ganam, starCount > 13
  allMatches.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const aBonuses =
      (a.rasiStatus === 'match' ? 3 : 0) +
      (a.dinamOk ? 2 : 0) +
      (a.ganamOk ? 2 : 0) +
      (a.yoniOk ? 1 : 0) +
      (a.streeOk ? 1 : 0);
    const bBonuses =
      (b.rasiStatus === 'match' ? 3 : 0) +
      (b.dinamOk ? 2 : 0) +
      (b.ganamOk ? 2 : 0) +
      (b.yoniOk ? 1 : 0) +
      (b.streeOk ? 1 : 0);
    if (bBonuses !== aBonuses) return bBonuses - aBonuses;
    return b.starCount - a.starCount;
  });

  // Top distinct Rasis among top scoring matches
  const rasiBestScore = new Map<number, number>();
  for (const m of allMatches) {
    const prev = rasiBestScore.get(m.candidateRasi) ?? 0;
    const weighted = m.score + (m.rasiStatus === 'match' ? 1 : 0);
    if (weighted > prev) rasiBestScore.set(m.candidateRasi, weighted);
  }
  const topRasiIndices = [...rasiBestScore.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([r]) => r);

  const hasChevvai = subjectChart?.chevvaiDosham.hasDosham ?? false;
  const hasNaga = subjectChart?.nagaDosham.hasDosham ?? false;
  let doshamGuidanceEn =
    'Standard Suddha Jathagam (non-Chevvai, non-Naga) matches align cleanly with these stars.';
  let doshamGuidanceTa =
    'சாதாரண சுத்த ஜாதகத்துடன் (தோஷமற்ற) இந்த ராசி–நட்சத்திரங்கள் மிகச் சிறப்பாகப் பொருந்தும்.';

  if (hasChevvai && hasNaga) {
    doshamGuidanceEn =
      'Chart has Chevvai + Nagadosham: prefer partner stars above who also hold Chevvai & Rahu–Ketu balance.';
    doshamGuidanceTa =
      'செவ்வாய் & நாகதோஷம் உள்ளதால் மேற்கண்ட நட்சத்திரங்களில் சம தோஷ ஜாதகத்தைத் தேர்வு செய்க.';
  } else if (hasChevvai) {
    doshamGuidanceEn =
      'Chart carries active Chevvai Dosham: prioritize partner stars above that also carry Chevvai Dosham or classical Jupiter cancellation.';
    doshamGuidanceTa =
      'செவ்வாய் தோஷம் உள்ளதால் மேற்கண்ட நட்சத்திரங்களில் சம செவ்வாய் தோஷ ஜாதகத்திற்கு முன்னுரிமை அளிக்கவும்.';
  } else if (hasNaga) {
    doshamGuidanceEn =
      'Chart carries Rahu–Ketu presence: match with balanced Rahu–Ketu placement or perform Sri Kalahasti Shanti.';
    doshamGuidanceTa =
      'ராகு–கேது தோஷம் உள்ளதால் சம நாகதோஷ ஜாதகம் அல்லது ஸ்ரீ காளஹஸ்தி பரிகாரத்துடன் பொருத்தவும்.';
  }

  return {
    role,
    subjectName,
    subjectRasi,
    subjectNakshatra,
    topRasiIndices,
    topMatches: allMatches.slice(0, 8),
    doshamGuidanceEn,
    doshamGuidanceTa,
  };
}

