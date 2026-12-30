import { NAKSHATRAS, PLANETS, RASIS } from './constants';
import { TEMPLE_LIBRARY, type TemplePlace } from './parigaram';
import type { CalculatedChart, PlanetKey, PlanetPosition } from '../types/astro';

export type NadiLineageId = 'agastya' | 'siva' | 'kakabhujandar' | 'bhrigu';
export type ThumbMotifId = 'sangu' | 'chakram' | 'thamarai' | 'mayil' | 'villi' | 'vel';

export interface NadiLineageMeta {
  id: NadiLineageId;
  nameEn: string;
  nameTa: string;
  sageEn: string;
  sageTa: string;
  originEn: string;
  originTa: string;
  focusEn: string;
  focusTa: string;
}

export interface ThumbMotifMeta {
  id: ThumbMotifId;
  nameEn: string;
  nameTa: string;
  rekhaTypeEn: string;
  rekhaTypeTa: string;
  rulingElementEn: string;
  rulingElementTa: string;
  bundlePrefix: string;
  traitEn: string;
  traitTa: string;
}

export interface KandamReading {
  kandamNo: number;
  code: string;
  titleEn: string;
  titleTa: string;
  domainEn: string;
  domainTa: string;
  olaiVerseTa: string;
  readingEn: string;
  readingTa: string;
  anchorLabelEn: string;
  anchorLabelTa: string;
  remedyEn: string;
  remedyTa: string;
  temple: TemplePlace;
}

export const NADI_LINEAGES: NadiLineageMeta[] = [
  {
    id: 'agastya',
    nameEn: 'Agastya Maha Nadi',
    nameTa: 'அகத்தியர் மகா நாடி',
    sageEn: 'Maharishi Agastya',
    sageTa: 'அகத்திய மாமுனிவர்',
    originEn: 'Vaitheeswaran Koil · Tamil Siddha Tradition',
    originTa: 'வைத்தீஸ்வரன் கோயில் · தமிழ் சித்தர் மரபு',
    focusEn: 'Balances destiny with clear, practical life-stage guidance and temple remedies.',
    focusTa: 'கர்ம வினைகளையும் எதிர்கால வாழ்க்கைப் பாதையையும் தெளிவாகக் கூறும் முதன்மை நாடி.',
  },
  {
    id: 'siva',
    nameEn: 'Siva Nadi (Vasishta)',
    nameTa: 'சிவ நாடி (வசிஷ்டர்)',
    sageEn: 'Lord Shiva & Parvati Dialogue',
    sageTa: 'சிவ–பார்வதி உரையாடல்',
    originEn: 'Chidambaram & Vaitheeswaran Archives',
    originTa: 'சிதம்பரம் & வைத்தீஸ்வரன் சுவடிகள்',
    focusEn: 'Focuses on deep soul purpose, marital grace, and Shiva-Shakti pariharams.',
    focusTa: 'ஆன்மிக நோக்கம், இல்லற இன்பம் மற்றும் சிவ–சக்தி பரிகாரங்களை விளக்கும் சுவடி.',
  },
  {
    id: 'kakabhujandar',
    nameEn: 'Kaka Bhujandar Nadi',
    nameTa: 'காகபுஜண்டர் நாடி',
    sageEn: 'Siddhar Kaka Bhujandar',
    sageTa: 'காகபுஜண்டர் சித்தர்',
    originEn: 'Thanjavur–Kumbakonam Siddha Sampradaya',
    originTa: 'தஞ்சாவூர்–கும்பகோணம் சித்தர் மரபு',
    focusEn: 'Renowned for exact turning-point ages, health diagnostics, and longevity protection.',
    focusTa: 'வாழ்வின் முக்கியத் திருப்ப வயதுகள், உடல்நலம் மற்றும் ஆயுள் காப்பைக் கூறும் நாடி.',
  },
  {
    id: 'bhrigu',
    nameEn: 'Bhrigu Nandi Nadi',
    nameTa: 'பிருகு நந்தி நாடி',
    sageEn: 'Maharishi Bhrigu',
    sageTa: 'பிருகு மகரிஷி',
    originEn: 'Pan-Indian Planetary Progression System',
    originTa: 'கிரகச் சேர்க்கை & நந்தி நாடி முறை',
    focusEn: 'Reads Jupiter (Jeeva) and Saturn (Karma) links across directional trines.',
    focusTa: 'குரு (ஜீவன்) மற்றும் சனி (கர்மம்) ஆகியவற்றின் கோணத் தொடர்பால் பலன் கூறும் முறை.',
  },
];

export const THUMB_MOTIFS: ThumbMotifMeta[] = [
  {
    id: 'sangu',
    nameEn: 'Valampuri Sangu (Conch)',
    nameTa: 'வலம்புரி சங்கு ரேகை',
    rekhaTypeEn: 'Spiral Whorl · Rightward',
    rekhaTypeTa: 'சுழல் ரேகை · வலம்புரி',
    rulingElementEn: 'Akasha / Moon',
    rulingElementTa: 'ஆகாயம் / சந்திரன்',
    bundlePrefix: 'SG',
    traitEn: 'Intuitive speaker, principled mind, strong inner Dharma.',
    traitTa: 'நுண்ணறிவு, வாக்கு வன்மை மற்றும் தர்ம சிந்தனை கொண்ட அமைப்பு.',
  },
  {
    id: 'chakram',
    nameEn: 'Sudarshana Chakram (Wheel)',
    nameTa: 'சுதர்சன சக்கர ரேகை',
    rekhaTypeEn: 'Concentric Circle',
    rekhaTypeTa: 'வட்டச் சுழல் ரேகை',
    rulingElementEn: 'Agni / Sun',
    rulingElementTa: 'நெருப்பு / சூரியன்',
    bundlePrefix: 'CK',
    traitEn: 'Executive authority, strategic vision, natural protector.',
    traitTa: 'தலைமைப் பொறுப்பு, தொலைநோக்கு மற்றும் பாதுகாப்புத் திறன்.',
  },
  {
    id: 'thamarai',
    nameEn: 'Padma Thamarai (Lotus)',
    nameTa: 'பத்ம தாமரை ரேகை',
    rekhaTypeEn: 'Petal Arch',
    rekhaTypeTa: 'இதழ் வில் ரேகை',
    rulingElementEn: 'Water / Venus',
    rulingElementTa: 'நீர் / சுக்கிரன்',
    bundlePrefix: 'TM',
    traitEn: 'Graceful diplomat, artistic eye, peaceful family wealth.',
    traitTa: 'கலை நயம், இனிமையான பண்பு மற்றும் குடும்ப சுபிக்ஷம்.',
  },
  {
    id: 'mayil',
    nameEn: 'Mayil (Peacock Feather)',
    nameTa: 'மயில் தோகை ரேகை',
    rekhaTypeEn: 'Tented Loop',
    rekhaTypeTa: 'தோகை வளைய ரேகை',
    rulingElementEn: 'Air / Mercury',
    rulingElementTa: 'காற்று / புதன்',
    bundlePrefix: 'MY',
    traitEn: 'Multi-skilled scholar, persuasive communicator, adaptable traveler.',
    traitTa: 'பன்முகத் திறன், கல்வி ஆர்வம் மற்றும் சாதுர்யப் பேச்சு.',
  },
  {
    id: 'villi',
    nameEn: 'Kodanda Villi (Bow Loop)',
    nameTa: 'கோதண்ட வில் ரேகை',
    rekhaTypeEn: 'Double Ulnar Loop',
    rekhaTypeTa: 'இரட்டை வில் ரேகை',
    rulingElementEn: 'Earth / Saturn',
    rulingElementTa: 'நிலம் / சனி',
    bundlePrefix: 'VL',
    traitEn: 'Patient builder, resilient in adversity, steady mid-life rise.',
    traitTa: 'பொறுமையான உழைப்பு, எதையும் தாங்கும் வலிமை மற்றும் நடுத்தர வயது உயர்வு.',
  },
  {
    id: 'vel',
    nameEn: 'Sakthi Vel (Spear Point)',
    nameTa: 'சக்தி வேல் ரேகை',
    rekhaTypeEn: 'Composite Peak',
    rekhaTypeTa: 'கூர்முனை ரேகை',
    rulingElementEn: 'Fire / Mars',
    rulingElementTa: 'நெருப்பு / செவ்வாய்',
    bundlePrefix: 'SV',
    traitEn: 'Fearless problem-solver, pioneer in craft, tech, or land.',
    traitTa: 'துணிச்சலான முடிவு, புதிய துறை வெற்றி மற்றும் நில–புல யோகம்.',
  },
];

export function deriveDefaultThumbMotif(chart: CalculatedChart): ThumbMotifId {
  const order: ThumbMotifId[] = ['sangu', 'chakram', 'thamarai', 'mayil', 'villi', 'vel'];
  return order[(chart.lagna.rasiIndex + chart.moonNakshatraIndex) % order.length];
}

export function buildBundleCode(
  chart: CalculatedChart,
  lineage: NadiLineageId,
  motif: ThumbMotifId
): string {
  const mMeta = THUMB_MOTIFS.find((m) => m.id === motif) || THUMB_MOTIFS[0];
  const linCode = lineage.slice(0, 2).toUpperCase();
  const leafNum = ((chart.moonNakshatraIndex * 4 + chart.moonPada + chart.lagna.rasiIndex * 3) % 108) + 1;
  return `${linCode}-${mMeta.bundlePrefix}-${String(leafNum).padStart(3, '0')}`;
}

export interface NadiVerificationCue {
  id: string;
  questionEn: string;
  questionTa: string;
  answerEn: string;
  answerTa: string;
}

export function getNadiVerificationCues(chart: CalculatedChart, motif: ThumbMotifId): NadiVerificationCue[] {
  const lagna = RASIS[chart.lagna.rasiIndex];
  const moon = RASIS[chart.moonRasiIndex];
  const star = NAKSHATRAS[chart.moonNakshatraIndex];
  const sun = chart.planets[0];
  const mars = chart.planets[2];
  const jup = chart.planets[4];
  const sat = chart.planets[6];
  const mMeta = THUMB_MOTIFS.find((m) => m.id === motif) || THUMB_MOTIFS[0];

  return [
    {
      id: 'thumb',
      questionEn: `Does the seeker carry ${mMeta.nameEn} impressions on their ${chart.profile.gender === 'female' ? 'Left' : 'Right'} Thumb?`,
      questionTa: `ஜாதகர் ${chart.profile.gender === 'female' ? 'இடது' : 'வலது'} பெருவிரலில் ${mMeta.nameTa} அமைப்பு உள்ளதா?`,
      answerEn: `Yes · ${mMeta.rekhaTypeEn} (${mMeta.rulingElementEn})`,
      answerTa: `ஆம் · ${mMeta.rekhaTypeTa} (${mMeta.rulingElementTa})`,
    },
    {
      id: 'star',
      questionEn: `Is the birth Moon placed in ${star.en} (${moon.en}) Pada ${chart.moonPada} with ${lagna.en} rising?`,
      questionTa: `ஜென்ம நட்சத்திரம் ${star.ta} (${chart.moonPada}-ம் பாதம்), ${moon.ta} ராசி, ${lagna.ta} லக்னமா?`,
      answerEn: `Confirmed · Bundle Index ${(chart.moonNakshatraIndex % 9) + 1} / 9`,
      answerTa: `உறுதி · சுவடி வரிசை ${(chart.moonNakshatraIndex % 9) + 1} / 9`,
    },
    {
      id: 'parents',
      questionEn: `Does the paternal axis show Sun in ${RASIS[sun.rasiIndex].en} (House ${sun.bhavaIndex + 1}) and steady elder respect?`,
      questionTa: `சூரியன் ${RASIS[sun.rasiIndex].ta} (${sun.bhavaIndex + 1}-ம் இடம்) நிலை பித்ரு வழிகாட்டலைக் காட்டுகிறதா?`,
      answerEn: `Dignity: ${sun.dignity} · Self-made leadership streak`,
      answerTa: `நிலை: ${sun.dignity} · சுய முயற்சிப் பண்பு`,
    },
    {
      id: 'karma',
      questionEn: `Does ${PLANETS.jupiter.en} in ${RASIS[jup.rasiIndex].en} and ${PLANETS.saturn.en} in ${RASIS[sat.rasiIndex].en} align with key shifts?`,
      questionTa: `${PLANETS.jupiter.tamilName} ${RASIS[jup.rasiIndex].ta} & ${PLANETS.saturn.tamilName} ${RASIS[sat.rasiIndex].ta} முக்கியத் திருப்பங்களைக் குறிக்கிறதா?`,
      answerEn: `Guru H${jup.bhavaIndex + 1} · Sani H${sat.bhavaIndex + 1} (Bhrigu–Nandi link)`,
      answerTa: `குரு ${jup.bhavaIndex + 1}-ம் வீடு · சனி ${sat.bhavaIndex + 1}-ம் வீடு`,
    },
    {
      id: 'dosha',
      questionEn: `Should Mars (${RASIS[mars.rasiIndex].en}, H${mars.bhavaIndex + 1}) & nodal balance be honoured via temple seva?`,
      questionTa: `செவ்வாய் (${RASIS[mars.rasiIndex].ta}) & ராகு–கேது அமைப்புக்கு தல வழிபாடு உள்ளதா?`,
      answerEn: chart.chevvaiDosham.hasDosham ? 'Vaitheeswaran Koil worship recommended' : 'Standard auspicious lamp & Murugan grace',
      answerTa: chart.chevvaiDosham.hasDosham ? 'வைத்தீஸ்வரன் கோயில் வழிபாடு பரிந்துரை' : 'வழக்கமான தீபம் & முருக வழிபாடு சிறப்பு',
    },
  ];
}

function formatPlanetsInHouse(chart: CalculatedChart, houseNo: number): PlanetPosition[] {
  return chart.planets.filter((p) => p.bhavaIndex + 1 === houseNo);
}

function describePlanets(list: PlanetPosition[], isTa: boolean): string {
  if (list.length === 0) {
    return isTa ? 'நேரடி கிரக இருப்பின்றி அதிபதி பார்வையால் இயங்குகிறது' : 'Clear house governed directly by its Rasi lord & Jupiter/Saturn aspects';
  }
  return list
    .map((p) => (isTa ? `${PLANETS[p.key].tamilName} (${p.dignity})` : `${PLANETS[p.key].en} (${p.dignity})`))
    .join(', ');
}

export function buildAllKandams(
  chart: CalculatedChart,
  lineage: NadiLineageId,
  motif: ThumbMotifId
): KandamReading[] {
  const lagna = RASIS[chart.lagna.rasiIndex];
  const moon = RASIS[chart.moonRasiIndex];
  const star = NAKSHATRAS[chart.moonNakshatraIndex];
  const motifMeta = THUMB_MOTIFS.find((m) => m.id === motif) || THUMB_MOTIFS[0];
  const lineageMeta = NADI_LINEAGES.find((l) => l.id === lineage) || NADI_LINEAGES[0];

  const now = Date.now();
  const activeMd =
    chart.mahadasas.find((m) => now >= m.start.getTime() && now <= m.end.getTime()) || chart.mahadasas[0];

  const h = (n: number) => {
    const rIdx = (chart.lagna.rasiIndex + n - 1) % 12;
    const lordKey = RASIS[rIdx].lord;
    const lordPos = chart.planets.find((p) => p.key === lordKey) || chart.planets[0];
    const occupants = formatPlanetsInHouse(chart, n);
    return { rasi: RASIS[rIdx], lordKey, lordPos, occupants };
  };

  const h1 = h(1);
  const h2 = h(2);
  const h3 = h(3);
  const h4 = h(4);
  const h5 = h(5);
  const h6 = h(6);
  const h7 = h(7);
  const h8 = h(8);
  const h9 = h(9);
  const h10 = h(10);
  const h11 = h(11);
  const h12 = h(12);

  return [
    {
      kandamNo: 1,
      code: '01 · General',
      titleEn: 'First Kandam — General Life & Destiny Overview',
      titleTa: 'முதல் காண்டம் — பொது பலன் & வாழ்க்கைப் பாதை',
      domainEn: 'Lagna · Personality · Life Curve',
      domainTa: 'லக்னம் · குணநலன் · வாழ்க்கைச் சுருக்கம்',
      olaiVerseTa: `${lagna.ta} லக்னம் ${star.ta} நட்சத்திரம் கொண்ட ஜாதகரே, ${motifMeta.nameTa} ரேகையுடன் ${lineageMeta.nameTa} உரைப்பது: ${PLANETS[h1.lordKey].tamilName} அருளால் உழைப்பே உயர்வு தரும்; நடுத்தர வயதிற்குப் பின் நிலைத்த புகழ் கிட்டும்.`,
      readingEn: `Born under ${lagna.en} Lagna and ${star.en} Pada ${chart.moonPada} (${motifMeta.nameEn}), the palm leaf notes self-built dignity. Lagna Lord ${PLANETS[h1.lordKey].en} resides in House ${h1.lordPos.bhavaIndex + 1} (${RASIS[h1.lordPos.rasiIndex].en}), shaping steady growth during ${PLANETS[activeMd.lord].en} Mahadasa.`,
      readingTa: `${lagna.ta} லக்னம், ${star.ta} நட்சத்திரம் ${chart.moonPada}-ம் பாதத்தில் பிறந்த உங்களுக்கு லக்னாதிபதி ${PLANETS[h1.lordKey].tamilName} ${h1.lordPos.bhavaIndex + 1}-ம் வீட்டில் உள்ளார். தற்போதைய ${PLANETS[activeMd.lord].tamilName} திசை சீரான முன்னேற்றத்தைத் தரும்.`,
      anchorLabelEn: `Lagna Lord ${PLANETS[h1.lordKey].en} in H${h1.lordPos.bhavaIndex + 1} · ${describePlanets(h1.occupants, false)}`,
      anchorLabelTa: `லக்னாதிபதி ${PLANETS[h1.lordKey].tamilName} (${h1.lordPos.bhavaIndex + 1}-ம் இடம்) · ${describePlanets(h1.occupants, true)}`,
      remedyEn: 'Visit Vaitheeswaran Koil once a year and keep morning gratitude prayer before starting tasks.',
      remedyTa: 'ஆண்டுக்கொரு முறை வைத்தீஸ்வரன் கோயில் தரிசனம் செய்து காலை வழிபாட்டுடன் பணிகளைத் தொடங்கவும்.',
      temple: TEMPLE_LIBRARY.vaitheeswaran,
    },
    {
      kandamNo: 2,
      code: '02 · Wealth & Speech',
      titleEn: 'Second Kandam — Family, Savings & Speech Power',
      titleTa: 'இரண்டாம் காண்டம் — தனம், குடும்பம் & வாக்கு',
      domainEn: 'Wealth · Family Lineage · Voice',
      domainTa: 'தனம் · குடும்பம் · வாக்கு வன்மை',
      olaiVerseTa: `இரண்டாம் வீடு ${h2.rasi.ta} அதிபதி ${PLANETS[h2.lordKey].tamilName} நின்றிட, சொல்லின் வலிமையால் பொருள் சேரும்; குடும்பப் பெரியோர் ஆசியால் சேமிப்பு பெருகும்.`,
      readingEn: `House 2 falls in ${h2.rasi.en} with lord ${PLANETS[h2.lordKey].en} in House ${h2.lordPos.bhavaIndex + 1}. Wealth accumulates steadily after early family responsibilities, especially when speech remains calm and transparent.`,
      readingTa: `2-ம் வீடு ${h2.rasi.ta} அதிபதி ${PLANETS[h2.lordKey].tamilName} ${h2.lordPos.bhavaIndex + 1}-ம் வீட்டில் இருப்பதால் இனிமையான பேச்சாலும் குடும்ப ஒத்துழைப்பாலும் தன வரவு நிலைக்கும்.`,
      anchorLabelEn: `2nd Lord ${PLANETS[h2.lordKey].en} in H${h2.lordPos.bhavaIndex + 1} · ${describePlanets(h2.occupants, false)}`,
      anchorLabelTa: `2-ம் அதிபதி ${PLANETS[h2.lordKey].tamilName} (${h2.lordPos.bhavaIndex + 1}-ம் இடம்) · ${describePlanets(h2.occupants, true)}`,
      remedyEn: 'Recite Thiruppavai or Kanakadhara on Fridays and maintain tidy household accounts.',
      remedyTa: 'வெள்ளிக்கிழமைகளில் திருப்பாவை அல்லது கனகதாரா ஸ்தோத்திரம் பாராயணம் செய்யவும்.',
      temple: TEMPLE_LIBRARY.kanjanur,
    },
    {
      kandamNo: 3,
      code: '03 · Siblings & Courage',
      titleEn: 'Third Kandam — Siblings, Courage & Short Journeys',
      titleTa: 'மூன்றாம் காண்டம் — சகோதரம், தைரியம் & முயற்சி',
      domainEn: 'Brothers/Sisters · Initiative · Communication',
      domainTa: 'சகோதர உறவு · வீரியம் · தொடர்பு',
      olaiVerseTa: `மூன்றாம் இடத்து ${h3.rasi.ta} வீரியம் காட்ட, இளையோர் துணையும் எழுத்து–தொடர்பு திறனும் வெற்றியைக் கூட்டும்; செவ்வாய் வழிபாடு துணிவு தரும்.`,
      readingEn: `House 3 (${h3.rasi.en}) indicates initiative through writing, communication, and measured risk. Keep sibling bonds cordial with lord ${PLANETS[h3.lordKey].en} stationed in House ${h3.lordPos.bhavaIndex + 1}.`,
      readingTa: `3-ம் இடம் ${h3.rasi.ta} அதிபதி ${PLANETS[h3.lordKey].tamilName} ${h3.lordPos.bhavaIndex + 1}-ம் இடத்தில் உள்ளதால் உங்கள் முயற்சியும் எழுத்து–பேச்சுத் திறனும் வெற்றியைத் தரும்.`,
      anchorLabelEn: `3rd Lord ${PLANETS[h3.lordKey].en} in H${h3.lordPos.bhavaIndex + 1} · ${describePlanets(h3.occupants, false)}`,
      anchorLabelTa: `3-ம் அதிபதி ${PLANETS[h3.lordKey].tamilName} (${h3.lordPos.bhavaIndex + 1}-ம் இடம்) · ${describePlanets(h3.occupants, true)}`,
      remedyEn: 'Offer Tuesdays to Lord Murugan and avoid harsh arguments with siblings.',
      remedyTa: 'செவ்வாய்க்கிழமைகளில் முருகப் பெருமானை வழிபட்டு சகோதரர்களிடம் இணக்கம் காக்கவும்.',
      temple: TEMPLE_LIBRARY.palani,
    },
    {
      kandamNo: 4,
      code: '04 · Mother, Home & Vehicles',
      titleEn: 'Fourth Kandam — Mother, Land, Home & Vehicles',
      titleTa: 'நான்காம் காண்டம் — தாயார், வீடு, நிலம் & வாகனம்',
      domainEn: 'Property · Peace of Mind · Maternal Grace',
      domainTa: 'தாயார் நலம் · சொத்து · வாகன சுகம்',
      olaiVerseTa: `நான்காம் இடத்து ${h4.rasi.ta} அதிபதி ${PLANETS[h4.lordKey].tamilName} அருளால் அன்னை ஆசியும் நில–புலச் சேர்க்கையும் காலம்தோறும் கைகூடும்; வாகனப் பயணத்தில் நிதானம் நன்று.`,
      readingEn: `House 4 (${h4.rasi.en}) is governed by ${PLANETS[h4.lordKey].en} in House ${h4.lordPos.bhavaIndex + 1}. Property ownership and comfortable residence mature smoothly after thorough document review.`,
      readingTa: `4-ம் வீடு ${h4.rasi.ta} அதிபதி ${PLANETS[h4.lordKey].tamilName} ${h4.lordPos.bhavaIndex + 1}-ம் இடத்தில் உள்ளதால் தாயாரின் ஆசியும் வீடு–வாகன வசதியும் படிப்படியாக அமையும்.`,
      anchorLabelEn: `4th Lord ${PLANETS[h4.lordKey].en} in H${h4.lordPos.bhavaIndex + 1} · ${describePlanets(h4.occupants, false)}`,
      anchorLabelTa: `4-ம் அதிபதி ${PLANETS[h4.lordKey].tamilName} (${h4.lordPos.bhavaIndex + 1}-ம் இடம்) · ${describePlanets(h4.occupants, true)}`,
      remedyEn: 'Respect elders and light a Monday lamp facing North-East for household peace.',
      remedyTa: 'திங்கட்கிழமை வடகிழக்கு நோக்கி நெய் தீபம் ஏற்றி தாயாரின் ஆசி பெறவும்.',
      temple: TEMPLE_LIBRARY.thingalur,
    },
    {
      kandamNo: 5,
      code: '05 · Children & Wisdom',
      titleEn: 'Fifth Kandam — Progeny, Creativity & Purva Punya',
      titleTa: 'ஐந்தாம் காண்டம் — புத்திர பாக்கியம் & பூர்வ புண்ணியம்',
      domainEn: 'Children · Speculation · Ancestral Merit',
      domainTa: 'குழந்தைகள் · பூர்வ புண்ணியம் · அறிவு',
      olaiVerseTa: `பூர்வ புண்ணிய ஐந்தாம் வீடு ${h5.rasi.ta} ஒளிர, குலதெய்வ அருளால் சந்ததி சிறக்கும்; குரு பலத்தால் புத்தி கூர்மை பெருகும்.`,
      readingEn: `House 5 (${h5.rasi.en}) shows Purva Punya merit carried forward. With lord ${PLANETS[h5.lordKey].en} in House ${h5.lordPos.bhavaIndex + 1}, creative teaching, mentoring, and children bring lasting joy.`,
      readingTa: `பூர்வ புண்ணிய 5-ம் வீடு ${h5.rasi.ta} அதிபதி ${PLANETS[h5.lordKey].tamilName} ${h5.lordPos.bhavaIndex + 1}-ம் இடத்தில் இருப்பதால் குலதெய்வ அருளும் புத்திர வளமும் சிறப்புறும்.`,
      anchorLabelEn: `5th Lord ${PLANETS[h5.lordKey].en} in H${h5.lordPos.bhavaIndex + 1} · ${describePlanets(h5.occupants, false)}`,
      anchorLabelTa: `5-ம் அதிபதி ${PLANETS[h5.lordKey].tamilName} (${h5.lordPos.bhavaIndex + 1}-ம் இடம்) · ${describePlanets(h5.occupants, true)}`,
      remedyEn: 'Offer yellow flowers to Lord Dakshinamurthy on Thursdays and sponsor a child’s books.',
      remedyTa: 'வியாழக்கிழமைகளில் தட்சிணாமூர்த்திக்கு மஞ்சள் மலர் சாற்றி கல்வி தானம் செய்யவும்.',
      temple: TEMPLE_LIBRARY.alangudi,
    },
    {
      kandamNo: 6,
      code: '06 · Health, Debts & Rivals',
      titleEn: 'Sixth Kandam — Vitality, Legal Clearance & Loan Relief',
      titleTa: 'ஆறாம் காண்டம் — ரோகம், ருணம் & சத்ரு நிவர்த்தி',
      domainEn: 'Immunity · Loans · Competitive Success',
      domainTa: 'ஆரோக்கியம் · கடன் தீர்வு · வெற்றி',
      olaiVerseTa: `ஆறாம் வீடு ${h6.rasi.ta} வழியே வரும் கடன்–பிணி யாவும் ஒழுங்குமுறை வாழ்வாலும் ${PLANETS[h6.lordKey].tamilName} சாந்தியாலும் விலகும்.`,
      readingEn: `House 6 (${h6.rasi.en}) highlights daily discipline and overcoming competition. Lord ${PLANETS[h6.lordKey].en} in House ${h6.lordPos.bhavaIndex + 1} favours structured debt repayment and consistent sleep/diet.`,
      readingTa: `6-ம் வீடு ${h6.rasi.ta} அதிபதி ${PLANETS[h6.lordKey].tamilName} ${h6.lordPos.bhavaIndex + 1}-ம் இடத்தில் உள்ளதால் ஒழுங்கான உணவு–உறக்கத்தால் நோயின்றி கடன்களை அடைக்க முடியும்.`,
      anchorLabelEn: `6th Lord ${PLANETS[h6.lordKey].en} in H${h6.lordPos.bhavaIndex + 1} · ${describePlanets(h6.occupants, false)}`,
      anchorLabelTa: `6-ம் அதிபதி ${PLANETS[h6.lordKey].tamilName} (${h6.lordPos.bhavaIndex + 1}-ம் இடம்) · ${describePlanets(h6.occupants, true)}`,
      remedyEn: 'Recite Aditya Hrudayam on Sundays and clear small debts systematically on Tuesdays.',
      remedyTa: 'ஞாயிற்றுக்கிழமை ஆதித்ய ஹ்ருதயம் ஓதி, செவ்வாய்க்கிழமைகளில் கடன் அடைக்கத் தொடங்கவும்.',
      temple: TEMPLE_LIBRARY.thirupathi,
    },
    {
      kandamNo: 7,
      code: '07 · Marriage & Partnership',
      titleEn: 'Seventh Kandam — Marriage, Spouse & Business Allies',
      titleTa: 'ஏழாம் காண்டம் — திருமணம், வாழ்க்கைத் துணை & கூட்டணி',
      domainEn: 'Kalatra Bhava · Harmony · Contracts',
      domainTa: 'களத்திர பாவம் · இல்லறம் · கூட்டாண்மை',
      olaiVerseTa: `களத்திர ஏழாம் வீடு ${h7.rasi.ta} அதிபதி ${PLANETS[h7.lordKey].tamilName} இணைய, புரிதலும் விட்டுக்கொடுக்கும் பண்பும் இல்லறத்தைக் கோயிலாக்கும்.`,
      readingEn: `House 7 (${h7.rasi.en}) defines life partnership and public contracts. Lord ${PLANETS[h7.lordKey].en} sits in House ${h7.lordPos.bhavaIndex + 1}. ${chart.chevvaiDosham.hasDosham ? 'Porutham verification and patience in partner selection bring lasting harmony.' : 'Balanced temperament supports mutual respect and shared prosperity.'}`,
      readingTa: `7-ம் களத்திர வீடு ${h7.rasi.ta} அதிபதி ${PLANETS[h7.lordKey].tamilName} ${h7.lordPos.bhavaIndex + 1}-ம் இடத்தில் உள்ளார். ${chart.chevvaiDosham.hasDosham ? 'பொருத்தம் பார்த்துப் பொறுமையுடன் திருமணம் முடிப்பது மிகச் சிறந்தது.' : 'பரஸ்பர புரிதலால் இனிய இல்லற வாழ்வு அமையும்.'}`,
      anchorLabelEn: `7th Lord ${PLANETS[h7.lordKey].en} in H${h7.lordPos.bhavaIndex + 1} · ${describePlanets(h7.occupants, false)}`,
      anchorLabelTa: `7-ம் அதிபதி ${PLANETS[h7.lordKey].tamilName} (${h7.lordPos.bhavaIndex + 1}-ம் இடம்) · ${describePlanets(h7.occupants, true)}`,
      remedyEn: 'Pray together at Srivilliputhur Andal or Srirangam before finalizing wedding dates.',
      remedyTa: 'திருமணத் தேதி குறிக்கும் முன் ஸ்ரீவில்லிபுத்தூர் ஆண்டாள் அல்லது ஸ்ரீரங்கம் தரிசனம் செய்யவும்.',
      temple: TEMPLE_LIBRARY.srivilliputhur,
    },
    {
      kandamNo: 8,
      code: '08 · Longevity & Transitions',
      titleEn: 'Eighth Kandam — Ayush (Longevity) & Hidden Turning Points',
      titleTa: 'எட்டாம் காண்டம் — ஆயுள், ஆரோக்கியக் காப்பு & திருப்பம்',
      domainEn: 'Longevity · Transformation · Resilience',
      domainTa: 'ஆயுள் பலம் · மாற்றம் · பாதுகாப்பு',
      olaiVerseTa: `ஆயுள் ஸ்தானம் எட்டாம் வீடு ${h8.rasi.ta} காக்க, திருக்கடையூர் அமிர்தகடேஸ்வரர் அருளால் தீர்க்காயுளும் திடீர் நெருக்கடிகளிலிருந்து மீட்சியும் கிட்டும்.`,
      readingEn: `House 8 (${h8.rasi.en}) governs deep transformations, insurance/inheritance, and longevity. Lord ${PLANETS[h8.lordKey].en} in House ${h8.lordPos.bhavaIndex + 1} advises calm driving and steady health checkups during Saturn transits.`,
      readingTa: `8-ம் ஆயுள் வீடு ${h8.rasi.ta} அதிபதி ${PLANETS[h8.lordKey].tamilName} ${h8.lordPos.bhavaIndex + 1}-ம் இடத்தில் இருப்பதால் அஷ்டம காலங்களில் கவனமான பயணமும் ஆரோக்கியப் பராமரிப்பும் பாதுகாப்பு தரும்.`,
      anchorLabelEn: `8th Lord ${PLANETS[h8.lordKey].en} in H${h8.lordPos.bhavaIndex + 1} · ${describePlanets(h8.occupants, false)}`,
      anchorLabelTa: `8-ம் அதிபதி ${PLANETS[h8.lordKey].tamilName} (${h8.lordPos.bhavaIndex + 1}-ம் இடம்) · ${describePlanets(h8.occupants, true)}`,
      remedyEn: 'Perform Maha Mrityunjaya japa on birth-star Mondays and offer sesame lamps on Saturdays.',
      remedyTa: 'ஜென்ம நட்சத்திர நாளில் மகா மிருத்யுஞ்ஜய ஜபமும் சனிக்கிழமை எள் தீபமும் ஏற்றவும்.',
      temple: TEMPLE_LIBRARY.thirukadaiyur,
    },
    {
      kandamNo: 9,
      code: '09 · Father, Luck & Dharma',
      titleEn: 'Ninth Kandam — Bhagyam (Fortune), Father & Pilgrimages',
      titleTa: 'ஒன்பதாம் காண்டம் — பாக்கியம், தந்தை & தெய்வ அருள்',
      domainEn: 'Fortune · Mentors · Higher Learning',
      domainTa: 'பாக்கியம் · தந்தை · புனிதப் பயணம்',
      olaiVerseTa: `பாக்கிய ஸ்தானம் ${h9.rasi.ta} செழிக்க, தந்தை ஆசியும் பெரியோர் வழிகாட்டலும் உயர்கல்வி மற்றும் புனிதத் தல யாத்திரைகளைக் கூட்டும்.`,
      readingEn: `House 9 (${h9.rasi.en}) is the pillar of Bhagyam. With lord ${PLANETS[h9.lordKey].en} in House ${h9.lordPos.bhavaIndex + 1}, blessings multiply through ethical conduct, gratitude to father/gurus, and temple pilgrimages.`,
      readingTa: `9-ம் பாக்கிய ஸ்தானம் ${h9.rasi.ta} அதிபதி ${PLANETS[h9.lordKey].tamilName} ${h9.lordPos.bhavaIndex + 1}-ம் இடத்தில் உள்ளதால் தந்தை–குருமார்களின் ஆசியால் வாழ்வில் பாக்கியம் பெருகும்.`,
      anchorLabelEn: `9th Lord ${PLANETS[h9.lordKey].en} in H${h9.lordPos.bhavaIndex + 1} · ${describePlanets(h9.occupants, false)}`,
      anchorLabelTa: `9-ம் அதிபதி ${PLANETS[h9.lordKey].tamilName} (${h9.lordPos.bhavaIndex + 1}-ம் இடம்) · ${describePlanets(h9.occupants, true)}`,
      remedyEn: 'Serve teachers/elders sincerely and undertake annual pilgrimages on auspicious Thursdays.',
      remedyTa: 'ஆசிரியர்–பெரியோர்களைப் போற்றி வியாழக்கிழமைகளில் குரு/சிவத் தல தரிசனம் செய்யவும்.',
      temple: TEMPLE_LIBRARY.thanjavur,
    },
    {
      kandamNo: 10,
      code: '10 · Career & Status',
      titleEn: 'Tenth Kandam — Karma, Profession & Social Honour',
      titleTa: 'பத்தாம் காண்டம் — தொழில், உத்தியோகம் & கௌரவம்',
      domainEn: 'Career · Vocation · Authority',
      domainTa: 'தொழில் · பதவி உயர்வு · புகழ்',
      olaiVerseTa: `கர்ம ஸ்தானம் பத்தாம் வீடு ${h10.rasi.ta} வழியே, நேர்மையும் திறமையும் கொண்ட உழைப்பிற்கு அரசாங்க/நிறுவன அங்கீகாரமும் பதவி உயர்வும் தப்பாது கிட்டும்.`,
      readingEn: `House 10 (${h10.rasi.en}) defines profession and public reputation. Lord ${PLANETS[h10.lordKey].en} placed in House ${h10.lordPos.bhavaIndex + 1} indicates durable authority earned through mastery and reliability.`,
      readingTa: `10-ம் கர்ம ஸ்தானம் ${h10.rasi.ta} அதிபதி ${PLANETS[h10.lordKey].tamilName} ${h10.lordPos.bhavaIndex + 1}-ம் இடத்தில் உள்ளதால் நேர்மையான உழைப்பால் உயர்ந்த பதவியும் சமூக மரியாதையும் கிடைக்கும்.`,
      anchorLabelEn: `10th Lord ${PLANETS[h10.lordKey].en} in H${h10.lordPos.bhavaIndex + 1} · ${describePlanets(h10.occupants, false)}`,
      anchorLabelTa: `10-ம் அதிபதி ${PLANETS[h10.lordKey].tamilName} (${h10.lordPos.bhavaIndex + 1}-ம் இடம்) · ${describePlanets(h10.occupants, true)}`,
      remedyEn: 'Visit Swamimalai or Suriyanar Koil before major career promotions or business launches.',
      remedyTa: 'புதிய தொழில் அல்லது பதவி உயர்வுக்கு முன் சுவாமிமலை அல்லது சூரியனார் கோயில் வழிபடவும்.',
      temple: TEMPLE_LIBRARY.swamimalai,
    },
    {
      kandamNo: 11,
      code: '11 · Gains & Fulfillment',
      titleEn: 'Eleventh Kandam — Labham (Gains), Networks & Milestones',
      titleTa: 'பதினொன்றாம் காண்டம் — லாபம், நண்பர்கள் & நிறைவு',
      domainEn: 'Income · Elder Siblings · Desires Fulfilled',
      domainTa: 'லாபம் · நட்பு வட்டம் · ஆசைகள் நிறைவேறுதல்',
      olaiVerseTa: `லாப ஸ்தானம் பதினொன்றாம் வீடு ${h11.rasi.ta} வலுவடைய, நல்லோர் நட்பும் இரண்டாம் வருமான வழியும் வாழ்வில் மன நிறைவைத் தரும்.`,
      readingEn: `House 11 (${h11.rasi.en}) governs long-term gains and supportive alliances. With lord ${PLANETS[h11.lordKey].en} in House ${h11.lordPos.bhavaIndex + 1}, collaborative ventures and steady savings bear fruit.`,
      readingTa: `11-ம் லாப ஸ்தானம் ${h11.rasi.ta} அதிபதி ${PLANETS[h11.lordKey].tamilName} ${h11.lordPos.bhavaIndex + 1}-ம் இடத்தில் உள்ளதால் நல்ல நட்பாலும் கூட்டு முயற்சியாலும் பலன் கிடைக்கும்.`,
      anchorLabelEn: `11th Lord ${PLANETS[h11.lordKey].en} in H${h11.lordPos.bhavaIndex + 1} · ${describePlanets(h11.occupants, false)}`,
      anchorLabelTa: `11-ம் அதிபதி ${PLANETS[h11.lordKey].tamilName} (${h11.lordPos.bhavaIndex + 1}-ம் இடம்) · ${describePlanets(h11.occupants, true)}`,
      remedyEn: 'Dedicate a modest share of gains to drinking water or anna dhanam charity.',
      remedyTa: 'வருமானத்தில் சிறு பகுதியை அன்னதானம் அல்லது குடிநீர் சேவைக்கு வழங்கவும்.',
      temple: TEMPLE_LIBRARY.madurai,
    },
    {
      kandamNo: 12,
      code: '12 · Foreign & Moksha',
      titleEn: 'Twelfth Kandam — Foreign Travel, Expenditure & Liberation',
      titleTa: 'பன்னிரண்டாம் காண்டம் — வெளிநாட்டுப் பயணம், சுப விரயம் & மோட்சம்',
      domainEn: 'Travel · Rest · Spiritual Liberation',
      domainTa: 'வெளிநாடு · சுபச் செலவு · மோட்ச சிந்தனை',
      olaiVerseTa: `விரய–மோட்ச ஸ்தானம் பன்னிரண்டாம் வீடு ${h12.rasi.ta} தூயதாகிட, சுப விரயங்களும் வெளிநாட்டு/புனித யாத்திரைகளும் ஆன்ம அமைதியைத் தரும்.`,
      readingEn: `House 12 (${h12.rasi.en}) channels expenses into auspicious investments (education, home, charity) rather than waste. Lord ${PLANETS[h12.lordKey].en} in House ${h12.lordPos.bhavaIndex + 1} favours peaceful sleep and distant pilgrimages.`,
      readingTa: `12-ம் விரய–மோட்ச வீடு ${h12.rasi.ta} அதிபதி ${PLANETS[h12.lordKey].tamilName} ${h12.lordPos.bhavaIndex + 1}-ம் இடத்தில் உள்ளதால் சுபச் செலவுகள், வெளிநாட்டு வாய்ப்பு மற்றும் தியான அமைதி கிடைக்கும்.`,
      anchorLabelEn: `12th Lord ${PLANETS[h12.lordKey].en} in H${h12.lordPos.bhavaIndex + 1} · ${describePlanets(h12.occupants, false)}`,
      anchorLabelTa: `12-ம் அதிபதி ${PLANETS[h12.lordKey].tamilName} (${h12.lordPos.bhavaIndex + 1}-ம் இடம்) · ${describePlanets(h12.occupants, true)}`,
      remedyEn: 'Practice 10 minutes of quiet evening meditation and visit Chidambaram or Rameswaram once.',
      remedyTa: 'மாலை வேளையில் 10 நிமிட அமைதித் தியானம் செய்து சிதம்பரம் அல்லது இராமேஸ்வரம் தரிசிக்கவும்.',
      temple: TEMPLE_LIBRARY.chidambaram,
    },
    {
      kandamNo: 13,
      code: '13 · Santhi Kandam',
      titleEn: 'Santhi Kandam — Past-Birth Karma & Specific Shanti Remedies',
      titleTa: 'சாந்தி காண்டம் (13) — பூர்வ ஜென்ம வினை & பரிகார விதிகள்',
      domainEn: 'Karmic Healing · Dosha Neutralization · Temple Seva',
      domainTa: 'கர்ம வினைத் தீர்வு · தோஷ நிவர்த்தி · தல சேவை',
      olaiVerseTa: `பூர்வ ஜென்மக் கர்மப் பிணைப்புகளை அறுக்க, ${moon.ta} ராசியினருக்கு அன்னதானமும் குலதெய்வ–நவக்கிரக சாந்தி பூஜையும் வழி திறக்கும்.`,
      readingEn: `In Nadi tradition, the 13th Santhi Kandam resolves lingering karmic friction. For ${moon.en} Moon (${chart.nagaDosham.hasDosham ? 'with Naga axis active' : 'balanced nodal axis'}), sincere temple anna dhanam and feeding stray animals dissolves blockages swiftly.`,
      readingTa: `நாடி மரபில் 13-ம் சாந்தி காண்டம் பூர்வ வினைத் தடைகளை நீக்கும் வழியைக் கூறுகிறது. ${moon.ta} ராசிக்கு ஏழைகளுக்கு அன்னதானமும் ${chart.nagaDosham.hasDosham ? 'திருநாகேஸ்வரம் / காளஹஸ்தி வழிபாடும்' : 'நவக்கிரக தீப வழிபாடும்'} மிகுந்த சாந்தி தரும்.`,
      anchorLabelEn: `${chart.nagaDosham.hasDosham ? 'Rahu–Ketu Shanti advised' : 'Nodal Harmony'} · SAV ${chart.ashtakavarga.totals[chart.lagna.rasiIndex]} bindus in Lagna`,
      anchorLabelTa: `${chart.nagaDosham.hasDosham ? 'நாக தோஷ சாந்தி பரிந்துரை' : 'ராகு–கேது சமநிலை'} · லக்ன பரல்கள் ${chart.ashtakavarga.totals[chart.lagna.rasiIndex]}`,
      remedyEn: 'Perform simple food donation (Anna Dhanam) on an Amavasai or birth-star day and light nine lamps.',
      remedyTa: 'அமாவாசை அல்லது ஜென்ம நட்சத்திர நாளில் அன்னதானம் செய்து நவக்கிரக தீபம் ஏற்றவும்.',
      temple: chart.nagaDosham.hasDosham ? TEMPLE_LIBRARY.thirunageswaram : TEMPLE_LIBRARY.rameswaram,
    },
    {
      kandamNo: 14,
      code: '14 · Diksha Kandam',
      titleEn: 'Diksha Kandam — Spiritual Shield (Raksha) & Mantra Initiation',
      titleTa: 'தீட்சை காண்டம் (14) — ரக்ஷை, மந்திர உபதேசம் & ஆன்மக் கவசம்',
      domainEn: 'Mantra Shield · Daily Sadhana · Inner Peace',
      domainTa: 'ரக்ஷை கவசம் · தினசரி ஜபம் · மன உறுதி',
      olaiVerseTa: `சகல தடைகளையும் விலக்கும் தீட்சை மொழி: ஓம் அகத்தீசாய நமஹ · ஓம் நமசிவாய என நாள்தோறும் ஜபித்து வர, இல்லத்தில் மங்களம் நிலைக்கும்.`,
      readingEn: `The 14th Diksha Kandam prescribes a gentle protective mantra rather than fear. Pair consistent honesty with 11 daily chants of your Ishta Devata mantra and Saturday oil charity for calm resilience.`,
      readingTa: `14-ம் தீட்சை காண்டம் அச்சத்தை நீக்கி மன உறுதியை வளர்க்கும் மந்திரக் கவசத்தைத் தருகிறது. தினமும் 11 முறை இஷ்ட தெய்வ மந்திரம் ஓதி சனிக்கிழமைகளில் எளிய தானம் செய்யவும்.`,
      anchorLabelEn: `Ishta Lineage: ${lineageMeta.nameEn} · Active Dasa: ${PLANETS[activeMd.lord].en}`,
      anchorLabelTa: `சுவடி மரபு: ${lineageMeta.nameTa} · தசாநாதன்: ${PLANETS[activeMd.lord].tamilName}`,
      remedyEn: 'Chant "Om Agastheeswaraya Namah" 11 times each morning while lighting a brass ghee lamp.',
      remedyTa: 'தினமும் காலை நெய் தீபம் ஏற்றி "ஓம் அகத்தீசாய நமஹ" என 11 முறை தியானிக்கவும்.',
      temple: TEMPLE_LIBRARY.thirunallar,
    },
  ];
}
