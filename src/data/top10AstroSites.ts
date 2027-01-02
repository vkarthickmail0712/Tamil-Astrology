import { NAKSHATRAS, PLANETS, RASIS } from './constants';
import { DIGNITY_MULTI, NAKSHATRA_MULTI, pickLang, PLANET_MULTI, RASI_MULTI } from './i18n';
import type { CalculatedChart, Language, PlanetKey } from '../types/astro';

export interface Top10SiteAnalysis {
  rank: number;
  siteName: string;
  regionStyle: string;
  focusDomainEn: string;
  focusDomainTa: string;
  score: number; // 0..100 chart strength through this portal's lens
  gradeEn: 'Strong' | 'Balanced' | 'Needs Remedy';
  gradeTa: 'பலமானது' | 'சமநிலை' | 'பரிகாரக் கவனம்';
  keyMetricLabel: string;
  keyMetricValue: string;
  findingEn: string;
  findingTa: string;
  parameters: string[];
  actionTipEn: string;
  actionTipTa: string;
}

export interface YogaFinding {
  id: string;
  nameEn: string;
  nameTa: string;
  category: 'raj' | 'dhana' | 'benefic' | 'dosha';
  active: boolean;
  strengthLabelEn: string;
  strengthLabelTa: string;
  descriptionEn: string;
  descriptionTa: string;
  planetsInvolved: PlanetKey[];
}

export interface BhavaAnalysisItem {
  houseNumber: number; // 1..12
  rasiIndex: number;
  lordKey: PlanetKey;
  lordHouse: number;
  lordDignity: string;
  occupants: PlanetKey[];
  savBindus: number;
  score: number; // 0..100
  themeEn: string;
  themeTa: string;
  meaningEn: string;
  meaningTa: string;
}

const HOUSE_THEMES: Array<{ en: string; ta: string; domainEn: string; domainTa: string }> = [
  { en: 'Self, Body & Vitality (Tanu)', ta: 'லக்னம் — உடல், குணம் & ஆளுமை', domainEn: 'personality, physical constitution, leadership aura, and overall life direction', domainTa: 'ஆளுமை, உடல் நலம், தலைமைத் திறன் மற்றும் வாழ்க்கைப் பாதை' },
  { en: 'Wealth, Family & Speech (Dhana)', ta: 'தனம் — குடும்பம், வாக்கு & சேமிப்பு', domainEn: 'accumulated savings, family lineage bonding, speech eloquence, and food habits', domainTa: 'குடும்ப ஒற்றுமை, பேச்சுத் திறமை மற்றும் சேமிப்பு' },
  { en: 'Siblings, Courage & Skills (Sahaja)', ta: 'சகாயம் — சகோதரம், தைரியம் & முயற்சி', domainEn: 'younger siblings, communication skills, media, short travel, and initiative', domainTa: 'தைரியம், சகோதர ஆதரவு, தகவல் தொடர்பு மற்றும் முயற்சி' },
  { en: 'Home, Mother & Property (Sukha)', ta: 'சுகம் — தாய், வீடு, வாகனம் & மன அமைதி', domainEn: 'mother, immovable property, vehicles, formal education, and emotional peace', domainTa: 'தாயின் நலம், சொந்த வீடு, வாகனம் மற்றும் ஆரம்பக் கல்வி' },
  { en: 'Intelligence, Children & Merit (Putra)', ta: 'பூர்வபுண்ணியம் — கல்வி, குழந்தைகள் & யோகம்', domainEn: 'higher intellect, creativity, children, speculative gains, and past-life merit', domainTa: 'நுண்ணறிவு, குழந்தைகள், கலைத் திறன் மற்றும் அதிர்ஷ்டம்' },
  { en: 'Health, Debts & Service (Roga)', ta: 'ரோகம் — ஆரோக்கியம், கடன் & போட்டி வெற்றி', domainEn: 'daily work ethic, immunity, debt management, legal victories, and service', domainTa: 'நோய் எதிர்ப்பு, கடன் மேலாண்மை, போட்டித் தேர்வு வெற்றி' },
  { en: 'Marriage & Partnerships (Kalatra)', ta: 'களத்திரம் — திருமணம், துணை & கூட்டாளி', domainEn: 'life partner nature, marital harmony, business partnerships, and public trade', domainTa: 'வாழ்க்கைத் துணை, தாம்பத்திய ஒற்றுமை மற்றும் வணிகக் கூட்டு' },
  { en: 'Longevity & Transformation (Ayur)', ta: 'ஆயுள் — மாற்றம், ஆய்வு & மரபுச் செல்வம்', domainEn: 'longevity, occult/research depth, sudden breakthroughs, and inheritance', domainTa: 'ஆயுள் பலம், ஆராய்ச்சி அறிவு, திடீர் மாற்றம் & பூர்வீகச் சொத்து' },
  { en: 'Fortune, Father & Dharma (Bhagya)', ta: 'பாக்கியம் — தந்தை, குரு & உயர்கல்வி', domainEn: 'paternal grace, higher wisdom, long-distance pilgrimage, and righteous luck', domainTa: 'தந்தையின் ஆசி, குரு அருள், வெளிநாட்டுப் பயணம் & உயர்கல்வி' },
  { en: 'Career, Status & Karma (Karma)', ta: 'கர்மம் — தொழில், பதவி & சமூக அந்தஸ்து', domainEn: 'profession, authority, public reputation, executive leadership, and achievements', domainTa: 'வேலை, பதவி உயர்வு, சமூக மதிப்பு மற்றும் தொழில் சாதனை' },
  { en: 'Gains, Network & Desires (Labha)', ta: 'லாபம் — வருமானம், நண்பர்கள் & இலக்கு', domainEn: 'recurring income, influential friends, elder siblings, and fulfillment of goals', domainTa: 'நிலையான வருமானம், மூத்த சகோதரர் & ஆசை நிறைவேற்றம்' },
  { en: 'Expenses, Foreign & Moksha (Vyaya)', ta: 'விரயம் — வெளிநாடு, செலவு & ஆன்மிகம்', domainEn: 'foreign settlement, expenditure control, sleep, charity, and spiritual liberation', domainTa: 'வெளிநாட்டு வாய்ப்பு, செலவுக் கட்டுப்பாடு மற்றும் ஆன்மிகம்' },
];

const DIGNITY_SCORE: Record<string, number> = {
  exalted: 96,
  own: 88,
  friendly: 76,
  neutral: 64,
  enemy: 48,
  debilitated: 34,
};

export function getPlanetByKey(chart: CalculatedChart, key: PlanetKey) {
  return chart.planets.find((p) => p.key === key)!;
}

export function getCurrentMahadasa(chart: CalculatedChart, refDate = new Date()) {
  const t = refDate.getTime();
  const md = chart.mahadasas.find((m) => t >= m.start.getTime() && t <= m.end.getTime()) || chart.mahadasas[0];
  const bh = md.bhuktis.find((b) => t >= b.start.getTime() && t <= b.end.getTime()) || md.bhuktis[0];
  return { md, bh };
}

export function computeElementAndModality(chart: CalculatedChart) {
  const elements = { fire: 0, earth: 0, air: 0, water: 0 };
  const modalities = { movable: 0, fixed: 0, dual: 0 };
  const all = [chart.lagna, ...chart.planets];

  for (const pos of all) {
    const mod = pos.rasiIndex % 4;
    if (mod === 0) elements.fire += 1;
    else if (mod === 1) elements.earth += 1;
    else if (mod === 2) elements.air += 1;
    else elements.water += 1;

    const quality = pos.rasiIndex % 3;
    if (quality === 0) modalities.movable += 1;
    else if (quality === 1) modalities.fixed += 1;
    else modalities.dual += 1;
  }

  return { elements, modalities };
}

export function computeAll12Bhavas(chart: CalculatedChart, lang: Language): BhavaAnalysisItem[] {
  return Array.from({ length: 12 }, (_, hIdx) => {
    const rasiIndex = (chart.lagna.rasiIndex + hIdx) % 12;
    const lordKey = RASIS[rasiIndex].lord;
    const lordPos = getPlanetByKey(chart, lordKey);
    const occupants = chart.planets.filter((p) => p.bhavaIndex === hIdx).map((p) => p.key as PlanetKey);
    const savBindus = chart.ashtakavarga.totals[rasiIndex];

    const baseDig = DIGNITY_SCORE[lordPos.dignity] ?? 64;
    const savAdj = savBindus >= 30 ? 8 : savBindus <= 24 ? -8 : 0;
    const beneficBonus = occupants.some((k) => k === 'jupiter' || k === 'venus' || k === 'mercury') ? 6 : 0;
    const dusthanaPenalty = [5, 7, 11].includes(lordPos.bhavaIndex) ? -7 : 0;
    const score = Math.max(32, Math.min(98, Math.round(baseDig * 0.72 + savBindus * 0.9 + savAdj + beneficBonus + dusthanaPenalty)));

    const meta = HOUSE_THEMES[hIdx];
    const rasiName = RASI_MULTI[lang][rasiIndex];
    const lordName = PLANET_MULTI[lordKey][lang];
    const occNamesEn = occupants.length ? occupants.map((o) => PLANETS[o].en).join(', ') : 'No planets (aspect-guided)';
    const occNamesTa = occupants.length ? occupants.map((o) => PLANETS[o].tamilName).join(', ') : 'கிரகம் இல்லை (பார்வை வழி)';
    const digLabel = DIGNITY_MULTI[lordPos.dignity]?.[lang] || lordPos.dignity;

    return {
      houseNumber: hIdx + 1,
      rasiIndex,
      lordKey,
      lordHouse: lordPos.bhavaIndex + 1,
      lordDignity: digLabel,
      occupants,
      savBindus,
      score,
      themeEn: `H${hIdx + 1}: ${meta.en}`,
      themeTa: `${hIdx + 1}-ம் வீடு: ${meta.ta}`,
      meaningEn: `${RASI_MULTI.en[rasiIndex]} rules ${meta.domainEn}. Lord ${PLANETS[lordKey].en} sits in House ${lordPos.bhavaIndex + 1} (${lordPos.dignity}), supported by ${savBindus} SAV bindus. Occupants: ${occNamesEn}.`,
      meaningTa: `${rasiName} ராசி — ${meta.domainTa}. அதிபதி ${lordName} ${lordPos.bhavaIndex + 1}-ம் வீட்டில் (${digLabel}) அமைந்துள்ளார். பரல்கள்: ${savBindus}. இருப்போர்: ${occNamesTa}.`,
    };
  });
}

export function detectClassicalYogas(chart: CalculatedChart): YogaFinding[] {
  const sun = getPlanetByKey(chart, 'sun');
  const moon = getPlanetByKey(chart, 'moon');
  const mars = getPlanetByKey(chart, 'mars');
  const mercury = getPlanetByKey(chart, 'mercury');
  const jupiter = getPlanetByKey(chart, 'jupiter');
  const venus = getPlanetByKey(chart, 'venus');
  const saturn = getPlanetByKey(chart, 'saturn');
  const rahu = getPlanetByKey(chart, 'rahu');
  const ketu = getPlanetByKey(chart, 'ketu');

  const dist = (a: number, b: number) => ((b - a + 12) % 12) + 1;

  // 1. Gajakesari Yoga (Jupiter in kendra 1,4,7,10 from Moon)
  const jupFromMoon = dist(moon.rasiIndex, jupiter.rasiIndex);
  const hasGajakesari = [1, 4, 7, 10].includes(jupFromMoon);

  // 2. Budhaditya Yoga (Sun + Mercury same sign)
  const hasBudhaditya = sun.rasiIndex === mercury.rasiIndex;

  // 3. Chandra-Mangala Yoga (Moon + Mars conjunct or 7th)
  const marsFromMoon = dist(moon.rasiIndex, mars.rasiIndex);
  const hasChandraMangala = marsFromMoon === 1 || marsFromMoon === 7;

  // 4. Dharma-Karmadhipati Yoga (9th & 10th lords conjunct or mutual exchange / aspect)
  const r9 = (chart.lagna.rasiIndex + 8) % 12;
  const r10 = (chart.lagna.rasiIndex + 9) % 12;
  const l9 = RASIS[r9].lord;
  const l10 = RASIS[r10].lord;
  const p9 = getPlanetByKey(chart, l9);
  const p10 = getPlanetByKey(chart, l10);
  const hasDharmaKarma = l9 === l10 || p9.rasiIndex === p10.rasiIndex || dist(p9.rasiIndex, p10.rasiIndex) === 7;

  // 5. Adhi Yoga (Benefics Mercury/Jupiter/Venus in 6, 7, 8 from Moon)
  const adhiCount = [mercury, jupiter, venus].filter((pl) => [6, 7, 8].includes(dist(moon.rasiIndex, pl.rasiIndex))).length;
  const hasAdhi = adhiCount >= 2;

  // 6. Pancha Mahapurusha check (Mars, Mercury, Jupiter, Venus, Saturn exalted/own in Kendra 1,4,7,10)
  const mahapurushaList = [mars, mercury, jupiter, venus, saturn].filter(
    (pl) => [0, 3, 6, 9].includes(pl.bhavaIndex) && (pl.dignity === 'exalted' || pl.dignity === 'own')
  );
  const hasMahapurusha = mahapurushaList.length > 0;

  // 7. Kaal Sarpa check (all 7 planets strictly between Rahu & Ketu arc)
  const rLong = rahu.longitude;
  const arcCheck = (long: number) => ((long - rLong + 360) % 360) < 180;
  const seven = [sun, moon, mars, mercury, jupiter, venus, saturn];
  const allSideA = seven.every((pl) => arcCheck(pl.longitude));
  const allSideB = seven.every((pl) => !arcCheck(pl.longitude));
  const hasKaalSarpa = allSideA || allSideB;

  // 8. Saturn Sade Sati check (Saturn transiting 12, 1, 2 from Moon in 2026: Pisces = 11)
  const saturnTransit2026 = 11; // Pisces (Meenam) in late 2026
  const sadeHouse = dist(moon.rasiIndex, saturnTransit2026);
  const hasSadeSati = sadeHouse === 12 || sadeHouse === 1 || sadeHouse === 2;

  return [
    {
      id: 'gajakesari',
      nameEn: 'Gajakesari Yoga',
      nameTa: 'கஜகேசரி யோகம்',
      category: 'raj',
      active: hasGajakesari,
      strengthLabelEn: hasGajakesari ? 'Active · Strong' : 'Not Formed',
      strengthLabelTa: hasGajakesari ? 'உள்ளது · பலமானது' : 'இல்லை',
      descriptionEn: hasGajakesari
        ? `Jupiter sits in the ${jupFromMoon}th house from Moon, granting lasting wisdom, respected counsel, financial stability, and resilient fortune.`
        : `Jupiter is ${jupFromMoon}th from Moon. Strength comes through Jupiter's Bhava placement (House ${jupiter.bhavaIndex + 1}).`,
      descriptionTa: hasGajakesari
        ? `சந்திரனிலிருந்து ${jupFromMoon}-ம் இடத்தில் குரு இருப்பதால் புகழ், ஞானம் மற்றும் நீண்டகாலச் செல்வம் கிட்டும்.`
        : `சந்திரனிலிருந்து குரு ${jupFromMoon}-ம் இடத்தில் உள்ளார். குரு ${jupiter.bhavaIndex + 1}-ம் வீட்டில் இருந்து அருள் தருகிறார்.`,
      planetsInvolved: ['jupiter', 'moon'],
    },
    {
      id: 'budhaditya',
      nameEn: 'Budhaditya Yoga',
      nameTa: 'புதாதித்ய யோகம்',
      category: 'dhana',
      active: hasBudhaditya,
      strengthLabelEn: hasBudhaditya ? (mercury.isCombust ? 'Active (Combust)' : 'Active · Sharp') : 'Separated',
      strengthLabelTa: hasBudhaditya ? (mercury.isCombust ? 'உள்ளது (அஸ்தமனம்)' : 'உள்ளது · சிறப்பு') : 'இல்லை',
      descriptionEn: hasBudhaditya
        ? `Sun and Mercury unite in ${RASI_MULTI.en[sun.rasiIndex]} (House ${sun.bhavaIndex + 1}), sharpening analytical intelligence, speech, and executive skill.`
        : 'Sun and Mercury occupy separate signs, allowing independent expression of authority (Sun) and intellect (Mercury).',
      descriptionTa: hasBudhaditya
        ? `சூரியனும் புதனும் ${RASI_MULTI.ta[sun.rasiIndex]} ராசியில் இணைந்துள்ளதால் கூர்மையான அறிவு, பேச்சுத் திறன் மற்றும் நிர்வாக ஆற்றல் சிறக்கும்.`
        : 'சூரியனும் புதனும் வெவ்வேறு ராசிகளில் உள்ளனர்; தலைமை மற்றும் அறிவு தனித்தனியே இயங்கும்.',
      planetsInvolved: ['sun', 'mercury'],
    },
    {
      id: 'chandra_mangala',
      nameEn: 'Chandra–Mangala Yoga',
      nameTa: 'சந்திர–மங்கள யோகம்',
      category: 'dhana',
      active: hasChandraMangala,
      strengthLabelEn: hasChandraMangala ? 'Active · Wealth Drive' : 'Not Formed',
      strengthLabelTa: hasChandraMangala ? 'உள்ளது · தன யோகம்' : 'இல்லை',
      descriptionEn: hasChandraMangala
        ? `Moon and Mars align in 1–7 axis, energizing entrepreneurial drive, real estate potential, and quick decision-making.`
        : 'Balanced separation between emotional Moon and fiery Mars keeps financial impulses calm and measured.',
      descriptionTa: hasChandraMangala
        ? 'சந்திரன்–செவ்வாய் சேர்க்கை/பார்வையால் சொத்து சேர்க்கை, துணிச்சலான தொழில் முயற்சி மற்றும் வருமான வளர்ச்சி உண்டாகும்.'
        : 'சந்திரனும் செவ்வாயும் தனித்தனியே இருப்பதால் நிதி முடிவுகளில் நிதானம் இருக்கும்.',
      planetsInvolved: ['moon', 'mars'],
    },
    {
      id: 'dharma_karma',
      nameEn: 'Dharma–Karmadhipati Yoga',
      nameTa: 'தர்ம–கர்மாதிபதி யோகம்',
      category: 'raj',
      active: hasDharmaKarma,
      strengthLabelEn: hasDharmaKarma ? 'Active · Raja Yoga' : 'Partial Link',
      strengthLabelTa: hasDharmaKarma ? 'உள்ளது · ராஜ யோகம்' : 'பகுதி அளவு',
      descriptionEn: hasDharmaKarma
        ? `9th lord (${PLANETS[l9].en}) and 10th lord (${PLANETS[l10].en}) link directly, elevating career purpose, honor, and institutional authority.`
        : `9th lord (${PLANETS[l9].en}, H${p9.bhavaIndex + 1}) and 10th lord (${PLANETS[l10].en}, H${p10.bhavaIndex + 1}) operate through separate phases.`,
      descriptionTa: hasDharmaKarma
        ? `9-ம் அதிபதி (${PLANETS[l9].tamilName}) மற்றும் 10-ம் அதிபதி (${PLANETS[l10].tamilName}) இணைப்பால் உயர்ந்த பதவி மற்றும் தர்ம வழியில் புகழ் கிட்டும்.`
        : `9-ம் அதிபதி (${PLANETS[l9].tamilName}) மற்றும் 10-ம் அதிபதி (${PLANETS[l10].tamilName}) தனித்தனி திசைகளில் பலன் தருவார்கள்.`,
      planetsInvolved: [l9, l10],
    },
    {
      id: 'adhi',
      nameEn: 'Chandra Adhi Yoga',
      nameTa: 'சந்திர அதி யோகம்',
      category: 'benefic',
      active: hasAdhi,
      strengthLabelEn: hasAdhi ? `Active (${adhiCount}/3 Benefics)` : `${adhiCount}/3 Benefics`,
      strengthLabelTa: hasAdhi ? `உள்ளது (${adhiCount}/3 சுபர்கள்)` : `${adhiCount}/3 சுபர்கள்`,
      descriptionEn: hasAdhi
        ? `${adhiCount} natural benefics occupy 6th/7th/8th from Moon, offering resilience, refined manners, and leadership support.`
        : 'Supportive benefic distribution strengthens specific houses directly rather than through the Adhi formation.',
      descriptionTa: hasAdhi
        ? `சந்திரனிலிருந்து 6,7,8-ல் ${adhiCount} சுப கிரகங்கள் இருப்பதால் எதிரிகளை வெல்லும் சக்தியும் நல்வாழ்வும் கிட்டும்.`
        : 'சுப கிரகங்கள் நேரடியாக அவரவர் வீடுகளுக்குப் பலம் தருகின்றன.',
      planetsInvolved: ['mercury', 'jupiter', 'venus'],
    },
    {
      id: 'mahapurusha',
      nameEn: 'Pancha Mahapurusha Yoga',
      nameTa: 'பஞ்ச மகாபுருஷ யோகம்',
      category: 'raj',
      active: hasMahapurusha,
      strengthLabelEn: hasMahapurusha ? mahapurushaList.map((p) => PLANETS[p.key].shortEn).join(', ') : 'None Exact',
      strengthLabelTa: hasMahapurusha ? mahapurushaList.map((p) => PLANETS[p.key].shortTa).join(', ') : 'இல்லை',
      descriptionEn: hasMahapurusha
        ? `Strong Kendra dignity formed by ${mahapurushaList.map((p) => PLANETS[p.key].en).join(', ')} in own/exalted sign—signifying distinctive eminence.`
        : 'No single planet forms a pure Mahapurusha Kendra yoga; collective Ashtakavarga strength guides progress.',
      descriptionTa: hasMahapurusha
        ? `${mahapurushaList.map((p) => PLANETS[p.key].tamilName).join(', ')} ஆட்சி/உச்சமாக கேந்திரத்தில் அமைந்துள்ளதால் தனித்துவமான தலைமை யோகம்.`
        : 'தனிப்பட்ட மகாபுருஷ யோகம் இல்லை; கூட்டு அஷ்டகவர்க்கப் பலமே வழிகாட்டுகிறது.',
      planetsInvolved: hasMahapurusha ? (mahapurushaList.map((p) => p.key) as PlanetKey[]) : ['jupiter'],
    },
    {
      id: 'kaal_sarpa',
      nameEn: 'Kala Sarpa / Nodal Axis',
      nameTa: 'காலசர்ப்ப / ராகு-கேது நிலை',
      category: 'dosha',
      active: hasKaalSarpa,
      strengthLabelEn: hasKaalSarpa ? 'Check Remedy' : 'Clear (Free)',
      strengthLabelTa: hasKaalSarpa ? 'கவனம் / பரிகாரம்' : 'இல்லை (சுத்தம்)',
      descriptionEn: hasKaalSarpa
        ? 'All seven classical planets fall on one hemisphere of the Rahu–Ketu nodal axis; karmic breakthroughs follow steady spiritual discipline.'
        : 'Planets are freely distributed across both sides of the Rahu–Ketu axis — no Kala Sarpa Dosha present.',
      descriptionTa: hasKaalSarpa
        ? 'அனைத்து 7 கிரகங்களும் ராகு–கேது அச்சிற்கு ஒரு பக்கமே உள்ளன. நாக வழிபாடு மற்றும் நிதானம் நன்மை தரும்.'
        : 'கிரகங்கள் ராகு–கேது அச்சிற்கு இரு பக்கமும் உள்ளதால் காலசர்ப்ப தோஷம் இல்லை.',
      planetsInvolved: ['rahu', 'ketu'],
    },
    {
      id: 'sade_sati',
      nameEn: 'Sade Sati (Ezharaai Sani 2026)',
      nameTa: 'ஏழரை சனி ஆய்வு (2026)',
      category: 'dosha',
      active: hasSadeSati,
      strengthLabelEn: hasSadeSati ? `Phase ${sadeHouse === 12 ? '1 (Rising)' : sadeHouse === 1 ? '2 (Peak)' : '3 (Setting)'}` : 'Clear in 2026',
      strengthLabelTa: hasSadeSati ? `கட்டம் ${sadeHouse === 12 ? '1 (விரய)' : sadeHouse === 1 ? '2 (ஜென்ம)' : '3 (பாத)'}` : '2026-ல் இல்லை',
      descriptionEn: hasSadeSati
        ? `Transit Saturn in Pisces (Meenam) sits in the ${sadeHouse === 12 ? '12th' : sadeHouse === 1 ? '1st' : '2nd'} house from Moon. Patience, disciplined habits, and Saturday charity soften pressure.`
        : `Transit Saturn in Pisces sits ${sadeHouse}th from Moon — free from Sade Sati pressure in 2026.`,
      descriptionTa: hasSadeSati
        ? `மீன சனி உங்கள் ராசியிலிருந்து ${sadeHouse === 12 ? '12-ம்' : sadeHouse === 1 ? '1-ம் (ஜென்ம)' : '2-ம்'} இடத்தில் சஞ்சரிப்பதால் நிதானமும் சனிக்கிழமை வழிபாடும் அவசியம்.`
        : `மீன சனி உங்கள் ராசியிலிருந்து ${sadeHouse}-ம் இடத்தில் உள்ளார் — 2026-ல் ஏழரை சனி இல்லை.`,
      planetsInvolved: ['saturn', 'moon'],
    },
  ];
}

export function generateTop10AstroWebsiteAnalyses(chart: CalculatedChart, lang: Language): Top10SiteAnalysis[] {
  const { md, bh } = getCurrentMahadasa(chart);
  const savTotal = chart.ashtakavarga.totals.reduce((a, b) => a + b, 0);
  const savAvg = Math.round(savTotal / 12);
  const h10Sav = chart.ashtakavarga.totals[(chart.lagna.rasiIndex + 9) % 12];
  const h7Sav = chart.ashtakavarga.totals[(chart.lagna.rasiIndex + 6) % 12];
  const h11Sav = chart.ashtakavarga.totals[(chart.lagna.rasiIndex + 10) % 12];
  const moonNak = NAKSHATRAS[chart.moonNakshatraIndex];
  const yogas = detectClassicalYogas(chart);
  const activeYogasCount = yogas.filter((y) => y.category !== 'dosha' && y.active).length;
  const { elements, modalities } = computeElementAndModality(chart);
  const dominantElement = Object.entries(elements).sort((a, b) => b[1] - a[1])[0][0];
  const dominantModality = Object.entries(modalities).sort((a, b) => b[1] - a[1])[0][0];
  const retroCount = chart.planets.filter((p) => p.isRetrograde).length;
  const combustCount = chart.planets.filter((p) => p.isCombust).length;
  const exaltedCount = chart.planets.filter((p) => p.dignity === 'exalted' || p.dignity === 'own').length;
  const lagnaName = RASI_MULTI[lang][chart.lagna.rasiIndex];
  const moonName = RASI_MULTI[lang][chart.moonRasiIndex];
  const nakName = NAKSHATRA_MULTI[lang][chart.moonNakshatraIndex];

  const toGrade = (s: number): { gradeEn: Top10SiteAnalysis['gradeEn']; gradeTa: Top10SiteAnalysis['gradeTa'] } =>
    s >= 76
      ? { gradeEn: 'Strong', gradeTa: 'பலமானது' }
      : s >= 60
      ? { gradeEn: 'Balanced', gradeTa: 'சமநிலை' }
      : { gradeEn: 'Needs Remedy', gradeTa: 'பரிகாரக் கவனம்' };

  const raw: Array<Omit<Top10SiteAnalysis, 'gradeEn' | 'gradeTa'>> = [
    {
      rank: 1,
      siteName: 'Astro-Vision / FuturePoint',
      regionStyle: 'Kerala & Pan-India Life Report',
      focusDomainEn: 'Full Life Report, Shadvarga & Bhava Strength',
      focusDomainTa: 'முழு வாழ்க்கை அறிக்கை, ஷட்வர்க்கம் & பாவ பலம்',
      score: Math.min(96, Math.max(58, Math.round(md.score * 0.6 + savAvg * 1.1))),
      keyMetricLabel: pickLang(lang, { en: 'Lagna / SAV Avg', ta: 'லக்னம் / பரல் சராசரி', hi: 'लग्न / बल', te: 'లగ్నం / బలం', ml: 'ലഗ്നം / ശക്തി', kn: 'ಲಗ್ನ / ಬಲ', sa: 'लग्नम् / बलम्' }),
      keyMetricValue: `${lagnaName} · ${savAvg}/ra`,
      findingEn: `Strong D-1 to D-9 structural alignment under ${RASI_MULTI.en[chart.lagna.rasiIndex]} Lagna. ${activeYogasCount} major auspicious yogas enhance long-term milestones in career and family stability.`,
      findingTa: `${lagnaName} லக்னத்தின் கீழ் ராசி மற்றும் நவாம்சம் வலுவாக உள்ளன. ${activeYogasCount} சுப யோகங்கள் குடும்பம் மற்றும் தொழில் வளர்ச்சியை உறுதி செய்கின்றன.`,
      parameters: ['D-1 Rasi', 'D-9 Navamsa', 'Bhava Bala', 'Life Periods'],
      actionTipEn: 'Prioritize decisions during your strongest Mahadasa/Bhukti windows listed in the 50-question Gantt chart.',
      actionTipTa: 'முக்கிய முடிவுகளை தசா–புத்தி பலமான காலங்களில் எடுப்பது சிறந்த பலன் தரும்.',
    },
    {
      rank: 2,
      siteName: 'Drik Panchang',
      regionStyle: 'Precision Sidereal Panchangam',
      focusDomainEn: 'Ayanamsa, Nakshatra Pada, Hora & Muhurtham',
      focusDomainTa: 'அயனாம்சம், நட்சத்திர பாதம் & முகூர்த்த கணிதம்',
      score: Math.min(95, 76 + (chart.ayanamsaSystem === 'lahiri' ? 8 : 5)),
      keyMetricLabel: 'Ayanamsa',
      keyMetricValue: `${chart.ayanamsaSystem.toUpperCase()} ${chart.ayanamsaDegrees.toFixed(2)}°`,
      findingEn: `Computed via ${chart.ayanamsaSystem.toUpperCase()} sidereal ephemeris (${chart.nodeType} nodes). Birth star ${NAKSHATRA_MULTI.en[chart.moonNakshatraIndex]} Pada ${chart.moonPada} aligns cleanly with classical Muhurtham calendars.`,
      findingTa: `${chart.ayanamsaSystem.toUpperCase()} நிரயன கணிதப்படி (${chart.ayanamsaDegrees.toFixed(2)}°) கணிக்கப்பட்டது. ஜென்ம நட்சத்திரம் ${nakName} பாதம் ${chart.moonPada}.`,
      parameters: ['Lahiri/Vakya', 'JD Ephemeris', 'Mean/True Node', 'Hora & Tithi'],
      actionTipEn: 'Cross-check Chandrashtamam days in the Calendar tab before scheduling contracts or ceremonies.',
      actionTipTa: 'முக்கிய ஒப்பந்தங்களுக்கு முன் நாள்காட்டிப் பகுதியில் சந்திராஷ்டமம் சரிபார்க்கவும்.',
    },
    {
      rank: 3,
      siteName: 'AstroSage Kundli',
      regionStyle: 'North Indian Vedic Portal',
      focusDomainEn: 'Manglik, Kaal Sarpa, Sade Sati & Yogas',
      focusDomainTa: 'மாங்லிக், காலசர்ப்பம், ஏழரை சனி & யோக ஆய்வு',
      score: Math.min(95, Math.max(54, 70 + activeYogasCount * 6 - (chart.chevvaiDosham.hasDosham ? 8 : 0))),
      keyMetricLabel: 'Yogas Active',
      keyMetricValue: `${activeYogasCount}/6 · ${chart.chevvaiDosham.hasDosham ? 'Kuja' : 'Clean'}`,
      findingEn: `Detected ${activeYogasCount} positive classical yogas. Kuja/Manglik status: ${chart.chevvaiDosham.hasDosham ? 'Active' : 'Clear/Mitigated'}. Kaal Sarpa: ${yogas.find((y) => y.id === 'kaal_sarpa')?.active ? 'Present' : 'Clear'}.`,
      findingTa: `${activeYogasCount} சுப யோகங்கள் கண்டறியப்பட்டன. செவ்வாய் தோஷ நிலை: ${chart.chevvaiDosham.hasDosham ? 'உண்டு' : 'இல்லை/நிவர்த்தி'}.`,
      parameters: ['Manglik Audit', 'Kaal Sarpa', 'Sade Sati 2026', 'Vimsottari'],
      actionTipEn: 'Review active dosha mitigation notes inside the Yogas & Marriage section before matchmaking.',
      actionTipTa: 'திருமணப் பொருத்தத்திற்கு முன் யோகம் & தோஷ நிவர்த்திப் பகுதியைச் சரிபார்க்கவும்.',
    },
    {
      rank: 4,
      siteName: 'Prokerala Astrology',
      regionStyle: 'South Indian / Malayalam Precision',
      focusDomainEn: 'Janma Nakshatra, Ganam, Yoni, Rajju & Syllables',
      focusDomainTa: 'நட்சத்திர கணம், யோனி, ரஜ்ஜு & பெயர் எழுத்துக்கள்',
      score: Math.min(94, 72 + (moonNak.ganam === 'deva' ? 12 : moonNak.ganam === 'manushya' ? 8 : 5)),
      keyMetricLabel: 'Ganam / Rajju',
      keyMetricValue: `${moonNak.ganam.toUpperCase()} · ${moonNak.rajju.toUpperCase()}`,
      findingEn: `${moonNak.en} grants ${moonNak.ganam} temperament, ${moonNak.yoni} (${moonNak.yoniGender}) Yoni, and ${moonNak.rajju} Rajju. Auspicious naming syllable for Pada ${chart.moonPada}: "${moonNak.syllables[chart.moonPada - 1]}".`,
      findingTa: `${moonNak.ta} நட்சத்திரம் ${moonNak.ganam} கணம், ${moonNak.yoniTa} யோனி மற்றும் ${moonNak.rajju} ரஜ்ஜுவை வழங்குகிறது. உகந்த பெயர் எழுத்து: "${moonNak.syllablesTa[chart.moonPada - 1]}".`,
      parameters: ['Ganam', 'Yoni', 'Rajju Group', 'Pada Syllables'],
      actionTipEn: 'Use Rajju & Ganam checks strictly when comparing prospective marriage horoscopes.',
      actionTipTa: 'திருமணப் பொருத்தத்தின்போது ரஜ்ஜு மற்றும் கணப் பொருத்தத்தைக் கட்டாயம் சரிபார்க்கவும்.',
    },
    {
      rank: 5,
      siteName: 'Astroyogi',
      regionStyle: 'Modern Guidance & Transit Forecasts',
      focusDomainEn: 'Career, Love, Finance & Live Transit Score',
      focusDomainTa: 'தொழில், காதல், நிதி & கோச்சார மதிப்பீடு',
      score: Math.min(95, Math.max(58, Math.round((bh.score + md.score) / 2))),
      keyMetricLabel: 'Active Bhukti',
      keyMetricValue: `${PLANET_MULTI[md.lord][lang]}-${PLANET_MULTI[bh.lord][lang]} (${bh.score})`,
      findingEn: `Current running ${PLANETS[md.lord].en}–${PLANETS[bh.lord].en} Bhukti scores ${bh.score}/100. Career house (H10) carries ${h10Sav} bindus while Gains house (H11) holds ${h11Sav} bindus.`,
      findingTa: `நடப்பு ${PLANET_MULTI[md.lord].ta}–${PLANET_MULTI[bh.lord].ta} புத்தி மதிப்பெண் ${bh.score}/100. தொழில் (10-ம் வீடு): ${h10Sav} பரல்கள், லாபம் (11-ம் வீடு): ${h11Sav} பரல்கள்.`,
      parameters: ['Dasa Score', 'H10 Career', 'H11 Gains', 'Transit Sync'],
      actionTipEn: 'Align bold career jumps or investments when both Bhukti and annual transit scores exceed 70.',
      actionTipTa: 'புத்தி மற்றும் கோச்சார மதிப்பெண் 70-க்கு மேல் இருக்கும்போது பெரிய முதலீடுகளைச் செய்யவும்.',
    },
    {
      rank: 6,
      siteName: 'GaneshaSpeaks',
      regionStyle: 'Planetary Dignity & Timing Desk',
      focusDomainEn: 'Exaltation, Retrograde & Combustion Audit',
      focusDomainTa: 'உச்சம், வக்ரம் & அஸ்தமன கிரகப் பரிசோதனை',
      score: Math.min(96, Math.max(52, 62 + exaltedCount * 9 - combustCount * 5)),
      keyMetricLabel: 'Strong / Retro / Comb',
      keyMetricValue: `${exaltedCount} / ${retroCount}R / ${combustCount}C`,
      findingEn: `${exaltedCount} planet(s) operate in exalted or own dignity; ${retroCount} planet(s) are retrograde (internalized potency); ${combustCount} planet(s) are combust near the Sun.`,
      findingTa: `${exaltedCount} கிரகங்கள் உச்சம்/ஆட்சியில் பலமாக உள்ளன. ${retroCount} கிரகங்கள் வக்ரத்திலும், ${combustCount} கிரகங்கள் அஸ்தமனத்திலும் உள்ளன.`,
      parameters: ['Own/Exalted', 'Retrograde (R)', 'Combust (C)', 'Remedial Needs'],
      actionTipEn: 'Retrograde planets give delayed but deeply rewarding results; combust planets respond well to mantra charity.',
      actionTipTa: 'வக்ர கிரகங்கள் தாமதமானாலும் உறுதியான வெற்றி தரும்; அஸ்தமன கிரகங்களுக்கு தானம் உதவும்.',
    },
    {
      rank: 7,
      siteName: 'Astro.com (Astrodienst)',
      regionStyle: 'Global Swiss Ephemeris Standard',
      focusDomainEn: 'Longitudes, Houses & Harmonic Cross-Check',
      focusDomainTa: 'துல்லிய பாகை, பாவ சக்கரம் & உலக ஆய்வு',
      score: Math.min(95, 75 + Math.round((chart.ashtakavarga.totals[chart.lagna.rasiIndex] - 24) * 1.2)),
      keyMetricLabel: 'Lagna Longitude',
      keyMetricValue: `${chart.lagna.longitude.toFixed(2)}° Sidereal`,
      findingEn: `High-precision sidereal longitude anchors Ascendant at ${chart.lagna.longitude.toFixed(2)}° (${RASI_MULTI.en[chart.lagna.rasiIndex]}). Ideal for combining Vedic Bhava houses with exact degree aspect orbs.`,
      findingTa: `லக்னத்தின் துல்லிய பாகை ${chart.lagna.longitude.toFixed(2)}° (${lagnaName}). வேத பாவங்களுடன் பாகை பார்வைகளையும் இணைத்து அறிய உதவும்.`,
      parameters: ['360° Longitude', 'Degree Orbs', 'Ascendant Axis', 'Navamsa Shift'],
      actionTipEn: 'Explore the 9×9 Aspect Matrix inside the Overview tab for tight harmonic conjunctions.',
      actionTipTa: 'முழுப் பார்வைப் பகுதியில் 9×9 பார்வை மேட்ரிக்ஸை ஆராய்ந்து துல்லிய சேர்க்கைகளைக் காண்க.',
    },
    {
      rank: 8,
      siteName: 'Cafe Astrology',
      regionStyle: 'Modern Psychological Archetypes',
      focusDomainEn: 'Elemental & Modality Balance Profile',
      focusDomainTa: 'பஞ்சபூதத் தத்துவம் & குணச் சமநிலை',
      score: Math.min(94, 70 + Object.values(elements).filter((v) => v >= 2).length * 6),
      keyMetricLabel: 'Dominant Nature',
      keyMetricValue: `${dominantElement.toUpperCase()} · ${dominantModality.toUpperCase()}`,
      findingEn: `Chart balances Fire (${elements.fire}), Earth (${elements.earth}), Air (${elements.air}), and Water (${elements.water}) with ${dominantModality} modality leading (${modalities.movable} Movable, ${modalities.fixed} Fixed, ${modalities.dual} Dual).`,
      findingTa: `நெருப்பு (${elements.fire}), நிலம் (${elements.earth}), காற்று (${elements.air}), நீர் (${elements.water}) தத்துவச் சமநிலை. தலைமைத் தன்மை: ${dominantModality}.`,
      parameters: ['Fire/Earth/Air/Water', 'Chara/Sthira/Ubhaya', 'Mindset', 'Growth Arc'],
      actionTipEn: 'Ground dominant elemental urges with routine habits from the opposite element for peak emotional clarity.',
      actionTipTa: 'மிகை தத்துவத்தைச் சமப்படுத்த எதிர்த் தத்துவப் பழக்கங்களை (தியானம், நடைப்பயிற்சி) பின்பற்றவும்.',
    },
    {
      rank: 9,
      siteName: 'Jagannatha Hora / VedAstro',
      regionStyle: 'Classical Research & SAV Engine',
      focusDomainEn: 'Sarvashtakavarga Totals & Dasa Chronology',
      focusDomainTa: 'சர்வாஷ்டகவர்க்க பரல்கள் & 80-ஆண்டு தசா வரிசை',
      score: Math.min(97, Math.max(55, Math.round((savTotal / 337) * 78))),
      keyMetricLabel: 'SAV Total Bindus',
      keyMetricValue: `${savTotal} / 337 avg`,
      findingEn: `Total Sarvashtakavarga energy is ${savTotal} bindus (classical baseline: 337). Strongest sign hosts ${Math.max(...chart.ashtakavarga.totals)} bindus — your premier wealth & progress zone.`,
      findingTa: `மொத்த சர்வாஷ்டகவர்க்கப் பரல்கள் ${savTotal} (ஆதார எண்: 337). மிக பலமான ராசி ${Math.max(...chart.ashtakavarga.totals)} பரல்களுடன் உள்ளது.`,
      parameters: ['SAV 12-Sign Sum', 'Bhinnashtaka', 'Dasa Balance', 'Pratyantardasa'],
      actionTipEn: 'Favor launching ventures or buying property during transits across your 30+ bindu signs.',
      actionTipTa: '30-க்கு மேல் பரல்கள் உள்ள ராசியில் குரு/சனி சஞ்சரிக்கும்போது முக்கிய திட்டங்களைத் தொடங்கவும்.',
    },
    {
      rank: 10,
      siteName: 'Clickastro / Matrimony Astro',
      regionStyle: 'Tamil & South Matrimony Benchmark',
      focusDomainEn: 'Papasamyam, Chevvai, Naga & 7th House Fit',
      focusDomainTa: 'பாப சாம்யம், செவ்வாய், நாகதோஷம் & 7-ம் வீடு',
      score: Math.min(96, Math.max(52, 74 + (h7Sav >= 28 ? 10 : -4) - (chart.nagaDosham.hasDosham ? 6 : 0))),
      keyMetricLabel: 'Papasamyam / H7',
      keyMetricValue: `${chart.papasamyamPoints} pts · ${h7Sav} bindus`,
      findingEn: `House 7 (Marriage) carries ${h7Sav} bindus with Papasamyam weight ${chart.papasamyamPoints}. Chevvai: ${chart.chevvaiDosham.hasDosham ? 'Active' : 'Clean'}. Naga Dosham: ${chart.nagaDosham.hasDosham ? 'Active' : 'Clear'}.`,
      findingTa: `களத்திர ஸ்தானமான 7-ம் வீடு ${h7Sav} பரல்களும் பாப சாம்யம் ${chart.papasamyamPoints} புள்ளிகளும் கொண்டுள்ளது. ${moonName} ராசிக்கு ஏற்ற வரனைப் பொருத்தம் பகுதியில் பார்க்கவும்.`,
      parameters: ['Papasamyam', 'Chevvai Dosham', 'Naga Axis', '10-Porutham'],
      actionTipEn: 'Open the Porutham tab for side-by-side Bride & Groom Katam comparison and pre-marriage Parigaram.',
      actionTipTa: 'மணமக்கள் ஜாதகக் கட்ட ஒப்பீடும் திருமண முன் பரிகாரமும் பொருத்தம் பகுதியில் உள்ளன.',
    },
  ];

  return raw.map((item) => ({ ...item, ...toGrade(item.score) }));
}
