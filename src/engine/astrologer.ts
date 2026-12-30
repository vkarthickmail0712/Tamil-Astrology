import { NAKSHATRAS, PLANETS, RASIS } from '../data/constants';
import { getPlanetSnapshotForDate } from './ephemeris';
import { getSaturnPhaseForRasi } from './panchangam';
import type { CalculatedChart, PlanetKey, PlanetPosition } from '../types/astro';

export interface PlanetInsight {
  key: PlanetKey;
  functionalRoleEn: string;
  functionalRoleTa: string;
  roleTone: 'yogakaraka' | 'benefic' | 'neutral' | 'challenging';
  strengthScore: number; // 1..5
  houseNumber: number;
  houseCategoryEn: string;
  houseCategoryTa: string;
  verdictEn: string;
  verdictTa: string;
  guidanceEn: string;
  guidanceTa: string;
  remedyEn: string;
  remedyTa: string;
  sloka: string;
  templeEn: string;
  templeTa: string;
}

export interface DetectedYoga {
  id: string;
  nameEn: string;
  nameTa: string;
  tone: 'auspicious' | 'mixed';
  descEn: string;
  descTa: string;
}

export interface LifeDomainForecast {
  careerEn: string;
  careerTa: string;
  wealthEn: string;
  wealthTa: string;
  marriageEn: string;
  marriageTa: string;
  healthEn: string;
  healthTa: string;
  propertyEducationEn: string;
  propertyEducationTa: string;
  transitDasaOutlookEn: string;
  transitDasaOutlookTa: string;
  remediesActionPlanEn: string[];
  remediesActionPlanTa: string[];
}

export interface AstrologerReport {
  headlineEn: string;
  headlineTa: string;
  summaryEn: string;
  summaryTa: string;
  lagnaLordKey: PlanetKey;
  lagnaLordHouse: number;
  dominantPlanet: PlanetKey;
  challengingPlanet: PlanetKey;
  activeTransitNoteEn: string;
  activeTransitNoteTa: string;
  yogas: DetectedYoga[];
  planetInsights: PlanetInsight[];
  strengthsEn: string[];
  strengthsTa: string[];
  watchAreasEn: string[];
  watchAreasTa: string[];
  lifeDomains: LifeDomainForecast;
}

// Traditional functional Yoga Karaka & key benefic lords by Ascendant (0=Aries..11=Pisces)
const FUNCTIONAL_MAP: Record<number, {
  yogakaraka?: PlanetKey;
  benefics: PlanetKey[];
  malefics: PlanetKey[];
}> = {
  0: { benefics: ['sun', 'jupiter', 'mars'], malefics: ['mercury', 'saturn'] },
  1: { yogakaraka: 'saturn', benefics: ['saturn', 'mercury', 'venus'], malefics: ['jupiter', 'moon'] },
  2: { benefics: ['venus', 'mercury', 'saturn'], malefics: ['mars', 'jupiter'] },
  3: { yogakaraka: 'mars', benefics: ['mars', 'jupiter', 'moon'], malefics: ['venus', 'mercury'] },
  4: { yogakaraka: 'mars', benefics: ['mars', 'sun', 'jupiter'], malefics: ['mercury', 'venus'] },
  5: { benefics: ['venus', 'mercury'], malefics: ['mars', 'moon', 'jupiter'] },
  6: { yogakaraka: 'saturn', benefics: ['saturn', 'venus', 'mercury'], malefics: ['jupiter', 'mars', 'sun'] },
  7: { benefics: ['jupiter', 'moon', 'sun'], malefics: ['mercury', 'venus'] },
  8: { benefics: ['sun', 'mars', 'jupiter'], malefics: ['venus', 'mercury'] },
  9: { yogakaraka: 'venus', benefics: ['venus', 'mercury', 'saturn'], malefics: ['mars', 'jupiter', 'moon'] },
  10: { yogakaraka: 'venus', benefics: ['venus', 'saturn', 'mars'], malefics: ['jupiter', 'moon'] },
  11: { benefics: ['moon', 'mars', 'jupiter'], malefics: ['sun', 'venus', 'saturn'] },
};

const HOUSE_MEANINGS: Record<number, { catEn: string; catTa: string; focusEn: string; focusTa: string }> = {
  1: { catEn: 'Kendra · Self', catTa: 'கேந்திரம் · லக்னம்', focusEn: 'identity, vitality, temperament, and life direction', focusTa: 'தன்னம்பிக்கை, ஆரோக்கியம் மற்றும் வாழ்க்கைப் பாதை' },
  2: { catEn: 'Dhana · Wealth', catTa: 'தன ஸ்தானம்', focusEn: 'accumulated savings, family lineage, and speech', focusTa: 'குடும்பம், தன வரவு மற்றும் வாக்கு வன்மை' },
  3: { catEn: 'Upachaya · Courage', catTa: 'உபஜெயம் · தைரியம்', focusEn: 'initiative, siblings, communication, and self-effort', focusTa: 'முயற்சி, சகோதரர் மற்றும் திறமைகள்' },
  4: { catEn: 'Kendra · Home', catTa: 'கேந்திரம் · சுகம்', focusEn: 'emotional peace, mother, vehicles, and property', focusTa: 'மன அமைதி, தாயார், வீடு மற்றும் வாகனம்' },
  5: { catEn: 'Trikona · Fortune', catTa: 'திரிகோணம் · பூர்வபுண்ணியம்', focusEn: 'wisdom, education, creativity, and children', focusTa: 'கல்வி, ஞானம், படைப்பாற்றல் மற்றும் சந்ததி' },
  6: { catEn: 'Dusthana · Service', catTa: 'உபஜெயம் · ருண/ரோகம்', focusEn: 'daily work discipline, loans, competition, and recovery', focusTa: 'உழைப்பு, கடன் மேலாண்மை மற்றும் போட்டி வெற்றி' },
  7: { catEn: 'Kendra · Union', catTa: 'கேந்திரம் · களத்திரம்', focusEn: 'marriage, business partnerships, and public life', focusTa: 'திருமணம், கூட்டாண்மை மற்றும் சமூகத் தொடர்பு' },
  8: { catEn: 'Dusthana · Depth', catTa: 'மறைவு · ஆயுள்/மாற்றம்', focusEn: 'longevity, research, transformation, and sudden shifts', focusTa: 'ஆயுள், ஆராய்ச்சி மற்றும் திடீர் மாற்றங்கள்' },
  9: { catEn: 'Trikona · Dharma', catTa: 'திரிகோணம் · பாக்கியம்', focusEn: 'fortune, mentors, father, and higher purpose', focusTa: 'பாக்கியம், தந்தை, குரு அருள் மற்றும் தர்மம்' },
  10: { catEn: 'Kendra · Karma', catTa: 'கேந்திரம் · தொழில்', focusEn: 'career authority, reputation, and concrete achievements', focusTa: 'தொழில் உயர்வு, பதவி மற்றும் சமூகப் புகழ்' },
  11: { catEn: 'Upachaya · Gains', catTa: 'உபஜெயம் · லாபம்', focusEn: 'income growth, networks, and fulfillment of goals', focusTa: 'லாபம், வருமான வளர்ச்சி மற்றும் நண்பர்கள்' },
  12: { catEn: 'Dusthana · Moksha', catTa: 'விரய ஸ்தானம்', focusEn: 'expenses, foreign connections, rest, and spirituality', focusTa: 'வெளிநாடு, விரயம், ஓய்வு மற்றும் ஆன்மிகம்' },
};

const REMEDY_BOOK: Record<PlanetKey, {
  remedyEn: string;
  remedyTa: string;
  sloka: string;
  templeEn: string;
  templeTa: string;
}> = {
  sun: {
    remedyEn: 'Offer morning water (Arghyam) to the rising sun and practise disciplined consistency on Sundays.',
    remedyTa: 'ஞாயிற்றுக்கிழமைகளில் சூரிய நமஸ்காரம் மற்றும் கோதுமை தானம் செய்வது நன்று.',
    sloka: 'Om Hraam Hreem Hraum Sah Suryaya Namah',
    templeEn: 'Suriyanar Koil',
    templeTa: 'சூரியனார் கோவில்',
  },
  moon: {
    remedyEn: 'Prioritize calm sleep, drink clean water, and offer white flowers on Mondays or Pournami.',
    remedyTa: 'திங்கள் மற்றும் பௌர்ணமி அன்று அமைதியான தியானம், அன்னதானம் சிறந்தது.',
    sloka: 'Om Shraam Shreem Shraum Sah Chandraya Namah',
    templeEn: 'Thingalur Kailasanathar',
    templeTa: 'திங்களூர் கைலாசநாதர்',
  },
  mars: {
    remedyEn: 'Channel energy into physical exercise and offer prayers to Lord Murugan on Tuesdays.',
    remedyTa: 'செவ்வாய்க்கிழமைகளில் முருகப் பெருமான் வழிபாடும் பொறுமையும் சிறப்பு.',
    sloka: 'Om Kraam Kreem Kraum Sah Bhaumaya Namah',
    templeEn: 'Vaitheeswaran Koil',
    templeTa: 'வைத்தீஸ்வரன் கோவில்',
  },
  mercury: {
    remedyEn: 'Read daily, mentor younger students, and offer green gram or prayers to Vishnu on Wednesdays.',
    remedyTa: 'புதன்கிழமைகளில் பெருமாள் வழிபாடும் கல்வி உதவியும் நன்மை தரும்.',
    sloka: 'Om Braam Breem Braum Sah Budhaya Namah',
    templeEn: 'Thiruvenkadu Budhan',
    templeTa: 'திருவெண்காடு புதன்',
  },
  jupiter: {
    remedyEn: 'Respect teachers/elders and light a ghee lamp on Thursdays while studying sacred wisdom.',
    remedyTa: 'வியாழக்கிழமைகளில் குரு/தட்சிணாமூர்த்தி வழிபாடும் நெய்தீபமும் சிறந்தது.',
    sloka: 'Om Graam Greem Graum Sah Gurave Namah',
    templeEn: 'Alangudi Guru Temple',
    templeTa: 'ஆலங்குடி குரு தலம்',
  },
  venus: {
    remedyEn: 'Cultivate harmony at home, appreciate music/arts, and offer jasmine/lamps on Fridays.',
    remedyTa: 'வெள்ளிக்கிழமைகளில் மகாலட்சுமி வழிபாடும் இல்லற ஒற்றுமையும் நன்று.',
    sloka: 'Om Draam Dreem Draum Sah Shukraya Namah',
    templeEn: 'Kanjanur Agniswarar',
    templeTa: 'கஞ்சனூர் சுக்கிரன்',
  },
  saturn: {
    remedyEn: 'Serve elders or workers patiently and light a sesame oil lamp on Saturdays.',
    remedyTa: 'சனிக்கிழமைகளில் எள் தீபம் ஏற்றி முதியோருக்கு உதவுவது மிகச் சிறந்தது.',
    sloka: 'Om Praam Preem Praum Sah Shanaischaraya Namah',
    templeEn: 'Thirunallar Saneeswaran',
    templeTa: 'திருநள்ளாறு சனீஸ்வரன்',
  },
  rahu: {
    remedyEn: 'Keep promises transparent, avoid speculation, and worship Goddess Durga during Rahu Kalam.',
    remedyTa: 'ராகு காலத்தில் துர்க்கை வழிபாடும் தெளிவான நிதி ஒழுங்கும் பாதுகாக்கும்.',
    sloka: 'Om Bhraam Bhreem Bhraum Sah Rahave Namah',
    templeEn: 'Thirunageswaram Rahu',
    templeTa: 'திருநாகேஸ்வரம் ராகு',
  },
  ketu: {
    remedyEn: 'Spend quiet time in reflection/meditation and pray to Lord Vinayagar for clarity.',
    remedyTa: 'விநாயகர் வழிபாடும் அமைதியான தியானமும் தடைகளை நீக்கும்.',
    sloka: 'Om Sraam Sreem Sraum Sah Ketave Namah',
    templeEn: 'Keezhaperumpallam Ketu',
    templeTa: 'கீழப்பெரும்பள்ளம் கேது',
  },
};

function computePlanetScore(pos: PlanetPosition, sav: number, isYogaKaraka: boolean, isBenefic: boolean): number {
  let s = 3;
  if (pos.dignity === 'exalted') s += 1.6;
  else if (pos.dignity === 'own') s += 1.2;
  else if (pos.dignity === 'friendly') s += 0.5;
  else if (pos.dignity === 'enemy') s -= 0.5;
  else if (pos.dignity === 'debilitated') s -= 1.1;

  const h = pos.bhavaIndex + 1;
  if ([1, 4, 5, 7, 9, 10, 11].includes(h)) s += 0.4;
  else if ([6, 8, 12].includes(h)) s -= 0.5;

  if (sav >= 31) s += 0.4;
  else if (sav <= 24) s -= 0.4;

  if (isYogaKaraka) s += 0.5;
  else if (isBenefic) s += 0.2;
  if (pos.isCombust) s -= 0.5;

  return Math.max(1, Math.min(5, Math.round(s)));
}

export function detectClassicalYogas(chart: CalculatedChart): DetectedYoga[] {
  const byKey = new Map(chart.planets.map((p) => [p.key, p]));
  const sun = byKey.get('sun')!;
  const moon = byKey.get('moon')!;
  const mars = byKey.get('mars')!;
  const mercury = byKey.get('mercury')!;
  const jupiter = byKey.get('jupiter')!;
  const venus = byKey.get('venus')!;
  const saturn = byKey.get('saturn')!;
  const lagnaRasi = chart.lagna.rasiIndex;

  const yogas: DetectedYoga[] = [];

  // 1. Gajakesari Yoga (Jupiter in 1, 4, 7, 10 from Moon)
  const jupFromMoon = ((jupiter.rasiIndex - moon.rasiIndex + 12) % 12) + 1;
  if ([1, 4, 7, 10].includes(jupFromMoon)) {
    yogas.push({
      id: 'gajakesari',
      nameEn: 'Gajakesari Yoga',
      nameTa: 'கஜகேசரி யோகம்',
      tone: 'auspicious',
      descEn: `Jupiter in House ${jupFromMoon} from Moon grants dignity, resilience, wise counsel, and lasting respect.`,
      descTa: `சந்திரனில் இருந்து ${jupFromMoon}-ஆம் இடத்தில் குரு அமைந்துள்ளதால் ஞானம், புகழ் மற்றும் நிலைத்தன்மை கிட்டும்.`,
    });
  }

  // 2. Budhaditya Yoga (Sun + Mercury same sign)
  if (sun.rasiIndex === mercury.rasiIndex) {
    yogas.push({
      id: 'budhaditya',
      nameEn: 'Budhaditya Yoga',
      nameTa: 'புதாதித்ய யோகம்',
      tone: 'auspicious',
      descEn: `Sun and Mercury unite in ${RASIS[sun.rasiIndex].sanskrit} (${HOUSE_MEANINGS[sun.bhavaIndex + 1].catEn}), sharpening analytical judgment and leadership.`,
      descTa: `${RASIS[sun.rasiIndex].ta} ராசியில் சூரியன்–புதன் இணைவதால் நுண்ணறிவும் நிர்வாகத் திறனும் வளரும்.`,
    });
  }

  // 3. Chandra-Mangala Yoga (Moon + Mars conjunction or 7th aspect)
  const marsFromMoon = ((mars.rasiIndex - moon.rasiIndex + 12) % 12) + 1;
  if (marsFromMoon === 1 || marsFromMoon === 7) {
    yogas.push({
      id: 'chandra-mangala',
      nameEn: 'Chandra–Mangala Yoga',
      nameTa: 'சந்திர–மங்கள யோகம்',
      tone: 'auspicious',
      descEn: 'Moon and Mars align across the chart, energizing enterprise, property instincts, and independent earning.',
      descTa: 'சந்திரன்–செவ்வாய் தொடர்பு உழைப்பால் செல்வ சேர்க்கையையும் துணிச்சலையும் அளிக்கும்.',
    });
  }

  // 4. Pancha Mahapurusha Yogas (Mars/Mercury/Jupiter/Venus/Saturn in own/exalted sign in Kendra 1,4,7,10)
  const kendraCheck: Array<[PlanetPosition, string, string, string, string]> = [
    [mars, 'Ruchaka Yoga', 'ருசக யோகம்', 'courage, physical drive, and strategic command', 'தைரியம், ஆற்றல் மற்றும் தலைமைப் பண்பு'],
    [mercury, 'Bhadra Yoga', 'பத்ர யோகம்', 'scholarship, eloquence, and sharp commercial acumen', 'புத்திசாலித்தனம், பேச்சுத் திறன் மற்றும் வணிக வளர்ச்சி'],
    [jupiter, 'Hamsa Yoga', 'ஹம்ச யோகம்', 'spiritual ethics, noble reputation, and natural fortune', 'தர்மம், குரு அருள் மற்றும் உயர்ந்த மதிப்பு'],
    [venus, 'Malavya Yoga', 'மாளவ்ய யோகம்', 'artistic grace, domestic comfort, and material harmony', 'கலை உணர்வு, சுகபோகம் மற்றும் குடும்ப ஒற்றுமை'],
    [saturn, 'Sasa Yoga', 'சச யோகம்', 'enduring authority, patience, and organizational mastery', 'நீண்டகாலப் பதவி, ஒழுக்கம் மற்றும் உழைப்புப் பலன்'],
  ];
  for (const [p, en, ta, descEn, descTa] of kendraCheck) {
    const h = p.bhavaIndex + 1;
    if ([1, 4, 7, 10].includes(h) && (p.dignity === 'own' || p.dignity === 'exalted')) {
      yogas.push({
        id: `mahapurusha-${p.key}`,
        nameEn: `${en} (Mahapurusha)`,
        nameTa: en ? ta : ta,
        tone: 'auspicious',
        descEn: `${PLANETS[p.key].en} dignified in Kendra House ${h} bestows ${descEn}.`,
        descTa: `${PLANETS[p.key].tamilName} கேந்திர (${h}-ஆம்) வீட்டில் பலம் பெற்று ${descTa} தருகிறது.`,
      });
    }
  }

  // 5. Dharma-Karmadhipathi Yoga (9th lord & 10th lord conjunct or exchanging signs)
  const lord9 = RASIS[(lagnaRasi + 8) % 12].lord;
  const lord10 = RASIS[(lagnaRasi + 9) % 12].lord;
  const p9 = byKey.get(lord9);
  const p10 = byKey.get(lord10);
  if (p9 && p10 && lord9 !== lord10 && (p9.rasiIndex === p10.rasiIndex || Math.abs(p9.rasiIndex - p10.rasiIndex) === 6)) {
    yogas.push({
      id: 'dharma-karma',
      nameEn: 'Dharma–Karmadhipathi Yoga',
      nameTa: 'தர்ம–கர்மாதிபதி யோகம்',
      tone: 'auspicious',
      descEn: 'The 9th lord of fortune and 10th lord of career interact directly, linking purpose with public achievement.',
      descTa: 'பாக்கியாதிபதியும் (9) தொழிலதிபதியும் (10) தொடர்பு பெறுவதால் உயர் தொழில் முன்னேற்றம் உண்டாகும்.',
    });
  }

  // 6. Dhana & Lakshmi Yoga (2nd & 11th or 5th & 9th lords connected)
  const lord2 = RASIS[(lagnaRasi + 1) % 12].lord;
  const lord5 = RASIS[(lagnaRasi + 4) % 12].lord;
  const lord11 = RASIS[(lagnaRasi + 10) % 12].lord;
  const p2 = byKey.get(lord2);
  const p5 = byKey.get(lord5);
  const p11 = byKey.get(lord11);
  if (p2 && p11 && (p2.rasiIndex === p11.rasiIndex || [2, 11].includes(p2.bhavaIndex + 1) && [2, 11].includes(p11.bhavaIndex + 1))) {
    yogas.push({
      id: 'dhana-yoga',
      nameEn: 'Dhana Prosperity Yoga',
      nameTa: 'தன விருத்தி யோகம்',
      tone: 'auspicious',
      descEn: 'The 2nd and 11th wealth lords strengthen income channels, savings stability, and multi-source accumulation.',
      descTa: '2 மற்றும் 11-ஆம் அதிபதிகள் பலம் பெற்றிருப்பதால் நிலையான வருமானம் மற்றும் செல்வ வளர்ச்சி உண்டாகும்.',
    });
  }
  if (p5 && p9 && p5.key !== p9.key && p5.rasiIndex === p9.rasiIndex) {
    yogas.push({
      id: 'lakshmi-trikona',
      nameEn: 'Trikona Lakshmi Yoga',
      nameTa: 'திரிகோண லட்சுமி யோகம்',
      tone: 'auspicious',
      descEn: 'Union of the 5th intelligence lord and 9th fortune lord brings timely grace, wise mentors, and multi-generational goodwill.',
      descTa: '5 மற்றும் 9-ஆம் அதிபதிகள் இணைவதால் பாக்கியம், கல்வி மற்றும் தெய்வ அருள் கூடும்.',
    });
  }

  // 7. Adhi Yoga (Jupiter, Venus, or Mercury occupying 6, 7, 8 from Moon)
  const adhiBenefics = [mercury, jupiter, venus].filter((p) =>
    [6, 7, 8].includes(((p.rasiIndex - moon.rasiIndex + 12) % 12) + 1)
  );
  if (adhiBenefics.length >= 2) {
    yogas.push({
      id: 'adhi-yoga',
      nameEn: 'Adhi Yoga (Leadership & Comfort)',
      nameTa: 'அதி யோகம்',
      tone: 'auspicious',
      descEn: `${adhiBenefics.map((b) => PLANETS[b.key].en).join(' & ')} flanking houses 6–8 from Moon elevate trust, leadership, and crisis immunity.`,
      descTa: `சந்திரனில் இருந்து 6, 7, 8-ஆம் இடங்களில் சுப கிரகங்கள் அமைவதால் தலைமைப் பண்பும் பாதுகாப்பும் கிட்டும்.`,
    });
  }

  // 8. Amala Yoga (Natural benefic in 10th from Lagna or Moon)
  const amalaPlanet = [jupiter, venus, mercury].find(
    (p) => p.bhavaIndex + 1 === 10 || ((p.rasiIndex - moon.rasiIndex + 12) % 12) + 1 === 10
  );
  if (amalaPlanet) {
    yogas.push({
      id: 'amala-yoga',
      nameEn: 'Amala Kirti Yoga',
      nameTa: 'அமல கீர்த்தி யோகம்',
      tone: 'auspicious',
      descEn: `${PLANETS[amalaPlanet.key].en} in the 10th house of action grants ethical reputation, clean achievements, and lasting public honour.`,
      descTa: `10-ஆம் இடத்தில் சுபர் ${PLANETS[amalaPlanet.key].tamilName} இருப்பதால் நேர்மையான புகழும் தொழில் உயர்வும் கிட்டும்.`,
    });
  }

  // 9. Neecha Bhanga Raja Yoga (Debilitated planet whose sign lord sits in a Kendra)
  const debilitatedPlanets = chart.planets.filter((p) => p.dignity === 'debilitated');
  for (const dp of debilitatedPlanets) {
    const signLordPos = byKey.get(RASIS[dp.rasiIndex].lord);
    if (signLordPos && ([1, 4, 7, 10].includes(signLordPos.bhavaIndex + 1) || [1, 4, 7, 10].includes(((signLordPos.rasiIndex - moon.rasiIndex + 12) % 12) + 1))) {
      yogas.push({
        id: `neecha-bhanga-${dp.key}`,
        nameEn: `Neecha Bhanga Raja Yoga (${PLANETS[dp.key].shortEn})`,
        nameTa: `நீசபங்க ராஜயோகம் (${PLANETS[dp.key].tamilName})`,
        tone: 'auspicious',
        descEn: `${PLANETS[dp.key].en}'s debilitation is cancelled by its sign dispositor in a Kendra, turning early struggle into remarkable recovery.`,
        descTa: `${PLANETS[dp.key].tamilName} நீசம் பெற்றாலும் அதன் ராசி அதிபதி கேந்திரத்தில் உள்ளதால் நீசபங்க ராஜயோகம் செயல்படுகிறது.`,
      });
    }
  }

  // 10. Vipareeta Raja Yoga (Lords of 6, 8, 12 placed in Dusthanas 6, 8, 12)
  const dusthanaHouses = [6, 8, 12];
  const vipareetaCount = [5, 7, 11].filter((idx) => {
    const lKey = RASIS[(lagnaRasi + idx) % 12].lord;
    const lp = byKey.get(lKey);
    return lp && dusthanaHouses.includes(lp.bhavaIndex + 1);
  }).length;
  if (vipareetaCount >= 1) {
    yogas.push({
      id: 'vipareeta-raja',
      nameEn: 'Vipareeta Raja Yoga',
      nameTa: 'விபரீத ராஜயோகம்',
      tone: 'auspicious',
      descEn: 'Dusthana lords stationed inside Dusthana houses convert competitive obstacles and sudden turns into breakthroughs.',
      descTa: 'மறைவு ஸ்தான அதிபதிகள் மறைவு வீடுகளில் இருப்பதால் தடைகளைத் தாண்டி எதிர்பாராத வெற்றி கிட்டும்.',
    });
  }

  if (yogas.length === 0) {
    yogas.push({
      id: 'balanced-chart',
      nameEn: 'Balanced Graha Distribution',
      nameTa: 'சமநிலைக் கிரக அமைப்பு',
      tone: 'mixed',
      descEn: 'Planets distribute evenly without extreme afflictions, emphasizing steady Dasa-based timing and consistent habits.',
      descTa: 'கிரகங்கள் சமநிலையில் அமைந்துள்ளதால், நடப்பு திசை–புத்திக்கு ஏற்ப சீரான வளர்ச்சி கிடைக்கும்.',
    });
  }

  return yogas;
}

export function generateAstrologerReport(chart: CalculatedChart): AstrologerReport {
  const lagnaRasi = chart.lagna.rasiIndex;
  const lagnaLordKey = RASIS[lagnaRasi].lord;
  const funcRule = FUNCTIONAL_MAP[lagnaRasi];

  const planetInsights: PlanetInsight[] = chart.planets.map((pos) => {
    const key = pos.key as PlanetKey;
    const house = pos.bhavaIndex + 1;
    const hInfo = HOUSE_MEANINGS[house];
    const sav = chart.ashtakavarga.totals[pos.rasiIndex];
    const isYogaKaraka = funcRule.yogakaraka === key;
    const isBenefic = funcRule.benefics.includes(key);
    const isMalefic = funcRule.malefics.includes(key);

    const roleTone: PlanetInsight['roleTone'] = isYogaKaraka
      ? 'yogakaraka'
      : isBenefic
      ? 'benefic'
      : isMalefic
      ? 'challenging'
      : 'neutral';

    const functionalRoleEn = isYogaKaraka
      ? 'Yoga Karaka (Premier Benefic)'
      : isBenefic
      ? 'Functional Benefic'
      : isMalefic
      ? 'Functional Challenger'
      : 'Neutral Guide';
    const functionalRoleTa = isYogaKaraka
      ? 'ராஜயோக காரகன்'
      : isBenefic
      ? 'சுப கிரகம் (லக்னப்படி)'
      : isMalefic
      ? 'கவனத்திற்குரிய கிரகம்'
      : 'சமநிலைக் கிரகம்';

    const strengthScore = computePlanetScore(pos, sav, isYogaKaraka, isBenefic);
    const digWordEn =
      pos.dignity === 'exalted'
        ? 'exalted'
        : pos.dignity === 'own'
        ? 'in its own sign'
        : pos.dignity === 'friendly'
        ? 'in a friendly sign'
        : pos.dignity === 'debilitated'
        ? 'debilitated (needs mindful support)'
        : pos.dignity === 'enemy'
        ? 'in a challenging sign'
        : 'neutral';
    const digWordTa =
      pos.dignity === 'exalted'
        ? 'உச்சம் பெற்று'
        : pos.dignity === 'own'
        ? 'ஆட்சி பெற்று'
        : pos.dignity === 'friendly'
        ? 'நட்பு வீட்டில்'
        : pos.dignity === 'debilitated'
        ? 'நீசம் பெற்று'
        : pos.dignity === 'enemy'
        ? 'பகை வீட்டில்'
        : 'சம நிலையில்';

    const verdictEn = `${PLANETS[key].en} is ${digWordEn} in House ${house} (${RASIS[pos.rasiIndex].sanskrit}), ${NAKSHATRAS[pos.nakshatraIndex].en} Pada ${pos.pada}${pos.isRetrograde ? ' (Retrograde)' : ''}${pos.isCombust ? ' (Combust)' : ''}. With ${sav} Sarvashtakavarga bindus here, it strongly shapes ${hInfo.focusEn}.`;
    const verdictTa = `${PLANETS[key].tamilName} ${house}-ஆம் வீடான ${RASIS[pos.rasiIndex].ta} ராசியில் (${NAKSHATRAS[pos.nakshatraIndex].ta} பாதம் ${pos.pada}) ${digWordTa} உள்ளது (${sav} பரல்கள்). இது ${hInfo.focusTa} ஆகியவற்றை நேரடியாக இயக்குகிறது.`;

    const guidanceEn =
      strengthScore >= 4
        ? `Leverage ${PLANETS[key].shortEn} periods to commit to long-term goals around ${hInfo.focusEn.split(',')[0]}.`
        : strengthScore === 3
        ? `Steady habits unlock balanced outcomes in House ${house}; avoid rushing decisions during tense transits.`
        : `Treat House ${house} themes with patience, written planning, and the traditional remedy below.`;

    const guidanceTa =
      strengthScore >= 4
        ? `${PLANETS[key].tamilName} திசை/புத்தி காலங்களில் ${hInfo.focusTa.split(',')[0]} சார்ந்த பெரிய முடிவுகளைத் தைரியமாக எடுக்கலாம்.`
        : strengthScore === 3
        ? `${house}-ஆம் வீட்டு விஷயங்களில் நிதானமும் தொடர் முயற்சியும் நல்ல பலனைக் கொடுக்கும்.`
        : `${house}-ஆம் வீட்டு விஷயங்களில் அவசரப்படாமல் பரிகாரமும் திட்டமிடலும் கடைப்பிடிக்கவும்.`;

    const rb = REMEDY_BOOK[key];

    return {
      key,
      functionalRoleEn,
      functionalRoleTa,
      roleTone,
      strengthScore,
      houseNumber: house,
      houseCategoryEn: hInfo.catEn,
      houseCategoryTa: hInfo.catTa,
      verdictEn,
      verdictTa,
      guidanceEn,
      guidanceTa,
      remedyEn: rb.remedyEn,
      remedyTa: rb.remedyTa,
      sloka: rb.sloka,
      templeEn: rb.templeEn,
      templeTa: rb.templeTa,
    };
  });

  const sortedByStrength = [...planetInsights].sort((a, b) => b.strengthScore - a.strengthScore);
  const dominantPlanet = sortedByStrength[0].key;
  const challengingPlanet = sortedByStrength[sortedByStrength.length - 1].key;
  const lagnaLordObj = chart.planets.find((p) => p.key === lagnaLordKey)!;
  const lagnaLordHouse = lagnaLordObj.bhavaIndex + 1;

  const yogas = detectClassicalYogas(chart);
  const todayIso = new Date().toISOString().slice(0, 10);
  const sky = getPlanetSnapshotForDate(todayIso, chart.ayanamsaSystem);
  const liveGuruRasi = sky.planets.find((p) => p.key === 'jupiter')?.rasiIndex ?? 4;
  const liveSatRasi = sky.planets.find((p) => p.key === 'saturn')?.rasiIndex ?? 11;

  const satPhase = getSaturnPhaseForRasi(chart.moonRasiIndex, liveSatRasi);
  const guruHouse = ((liveGuruRasi - chart.moonRasiIndex + 12) % 12) + 1;
  const guruGood = [2, 5, 7, 9, 11].includes(guruHouse);

  const currentMd =
    chart.mahadasas.find((m) => Date.now() >= m.start.getTime() && Date.now() <= m.end.getTime()) ||
    chart.mahadasas[0];
  const currentBh =
    currentMd.bhuktis.find((b) => Date.now() >= b.start.getTime() && Date.now() <= b.end.getTime()) ||
    currentMd.bhuktis[0];

  const headlineEn = `${RASIS[lagnaRasi].sanskrit} Ascendant · ${RASIS[chart.moonRasiIndex].sanskrit} Moon · ${PLANETS[dominantPlanet].shortEn}-Led Chart`;
  const headlineTa = `${RASIS[lagnaRasi].ta} லக்னம் · ${RASIS[chart.moonRasiIndex].ta} ராசி · ${PLANETS[dominantPlanet].tamilName} பலம் மிக்க ஜாதகம்`;

  const summaryEn = `As a ${RASIS[lagnaRasi].en} Lagna native, your chart is anchored by ${PLANETS[lagnaLordKey].en} placed in House ${lagnaLordHouse} (${HOUSE_MEANINGS[lagnaLordHouse].catEn}). Your strongest planetary ally is ${PLANETS[dominantPlanet].en}, while ${PLANETS[challengingPlanet].en} invites patience and steady discipline. You are currently navigating ${PLANETS[currentMd.lord].en}–${PLANETS[currentBh.lord].en} period alongside ${satPhase.tagEn}.`;
  const summaryTa = `${RASIS[lagnaRasi].ta} லக்னத்தில் பிறந்த உங்கள் ஜாதகத்தில், லக்னாதிபதி ${PLANETS[lagnaLordKey].tamilName} ${lagnaLordHouse}-ஆம் வீட்டில் அமைந்துள்ளது. மிகவும் வலிமையான கிரகம் ${PLANETS[dominantPlanet].tamilName}; ${PLANETS[challengingPlanet].tamilName} விஷயங்களில் நிதானம் தேவை. தற்போது ${PLANETS[currentMd.lord].tamilName} திசை ${PLANETS[currentBh.lord].tamilName} புத்தி மற்றும் ${satPhase.tagTa} நடைபெறுகிறது.`;

  const activeTransitNoteEn = `Guru transits ${RASIS[liveGuruRasi].en} (House ${guruHouse} from Moon — ${guruGood ? 'supportive Guru Bala for growth' : 'reflective consolidation phase'}), while Sani transits ${RASIS[liveSatRasi].en} (${satPhase.tagEn}).`;
  const activeTransitNoteTa = `குரு ${RASIS[liveGuruRasi].ta} (${guruHouse}-ஆம் இடம் — ${guruGood ? 'குரு பலம் உண்டு' : 'திட்டமிட்டு செயல்படும் காலம்'}) மற்றும் ${RASIS[liveSatRasi].ta} ராசியில் சனி (${satPhase.tagTa}).`;

  const strengthsEn = sortedByStrength.slice(0, 3).map(
    (p) => `${PLANETS[p.key].en} in House ${p.houseNumber} (${p.strengthScore}/5) — supports ${HOUSE_MEANINGS[p.houseNumber].focusEn.split(',')[0]}.`
  );
  const strengthsTa = sortedByStrength.slice(0, 3).map(
    (p) => `${PLANETS[p.key].tamilName} ${p.houseNumber}-ஆம் வீடு (${p.strengthScore}/5) — ${HOUSE_MEANINGS[p.houseNumber].focusTa.split(',')[0]} பலம்.`
  );
  const watchAreasEn = [...sortedByStrength].reverse().slice(0, 2).map(
    (p) => `${PLANETS[p.key].en} in House ${p.houseNumber} (${p.strengthScore}/5) — ${p.remedyEn}`
  );
  const watchAreasTa = [...sortedByStrength].reverse().slice(0, 2).map(
    (p) => `${PLANETS[p.key].tamilName} ${p.houseNumber}-ஆம் வீடு (${p.strengthScore}/5) — ${p.remedyTa}`
  );

  // Bespoke House-by-House Life Domain Forecasts
  const lordOf = (house1: number) => RASIS[(lagnaRasi + house1 - 1) % 12].lord;
  const occIn = (house1: number) =>
    chart.planets.filter((p) => p.bhavaIndex + 1 === house1).map((p) => PLANETS[p.key].en);
  const occInTa = (house1: number) =>
    chart.planets.filter((p) => p.bhavaIndex + 1 === house1).map((p) => PLANETS[p.key].tamilName);
  const insightOf = (k: PlanetKey) => planetInsights.find((i) => i.key === k)!;

  const l10 = insightOf(lordOf(10));
  const h10Sav = chart.ashtakavarga.totals[(lagnaRasi + 9) % 12];
  const h10Occ = occIn(10);
  const careerEn = `10th Career Lord ${PLANETS[l10.key].en} occupies House ${l10.houseNumber} (${l10.strengthScore}/5) with ${h10Sav} SAV bindus in the 10th house${h10Occ.length ? ` alongside ${h10Occ.join(', ')}` : ''}. Authority grows best through structured long-term execution.`;
  const careerTa = `10-ஆம் தொழில் அதிபதி ${PLANETS[l10.key].tamilName} ${l10.houseNumber}-ஆம் வீட்டில் (${l10.strengthScore}/5) உள்ளது; 10-ஆம் வீட்டில் ${h10Sav} பரல்கள்${occInTa(10).length ? ` மற்றும் ${occInTa(10).join(', ')}` : ''}. ஒழுங்கான உழைப்பு பதவி உயர்வைத் தரும்.`;

  const l2 = insightOf(lordOf(2));
  const l11 = insightOf(lordOf(11));
  const wealthEn = `Dhana Lord (2nd) ${PLANETS[l2.key].en} in House ${l2.houseNumber} and Labha Lord (11th) ${PLANETS[l11.key].en} in House ${l11.houseNumber} shape cashflow. Peak savings momentum aligns with ${PLANETS[l2.strengthScore >= l11.strengthScore ? l2.key : l11.key].en} Bhukti windows.`;
  const wealthTa = `தன அதிபதி (2) ${PLANETS[l2.key].tamilName} ${l2.houseNumber}-ஆம் வீட்டிலும் லாபாதிபதி (11) ${PLANETS[l11.key].tamilName} ${l11.houseNumber}-ஆம் வீட்டிலும் உள்ளனர். நிதி நிலை படிப்படியாக உயரும்.`;

  const l7 = insightOf(lordOf(7));
  const h7Occ = occIn(7);
  const marriageEn = `7th Partnership Lord ${PLANETS[l7.key].en} sits in House ${l7.houseNumber}${h7Occ.length ? ` with ${h7Occ.join(', ')} in 7th` : ''}. ${chart.chevvaiDosham.reasonEn} Prioritize Rajju & Papasamyam alignment for marriage.`;
  const marriageTa = `7-ஆம் களத்திர அதிபதி ${PLANETS[l7.key].tamilName} ${l7.houseNumber}-ஆம் வீட்டில்${occInTa(7).length ? ` (7-ல் ${occInTa(7).join(', ')})` : ''} உள்ளது. ${chart.chevvaiDosham.reasonTa}`;

  const l6 = insightOf(lordOf(6));
  const healthEn = `Lagna Lord ${PLANETS[lagnaLordKey].en} (${insightOf(lagnaLordKey).strengthScore}/5) vs 6th Wellness Lord ${PLANETS[l6.key].en} (H${l6.houseNumber}) governs vitality. Consistent sleep routines and weekly ${PLANETS[challengingPlanet].en} discipline protect stamina.`;
  const healthTa = `லக்னாதிபதி ${PLANETS[lagnaLordKey].tamilName} மற்றும் 6-ஆம் அதிபதி ${PLANETS[l6.key].tamilName} (${l6.houseNumber}-ஆம் வீடு) நலத்தை இயக்குகின்றனர். சீரான உறக்கமும் உணவு ஒழுங்கும் ஆற்றலைக் காக்கும்.`;

  const l4 = insightOf(lordOf(4));
  const l5 = insightOf(lordOf(5));
  const propertyEducationEn = `4th Sukha Lord ${PLANETS[l4.key].en} (H${l4.houseNumber}) governs real estate & vehicles while 5th Vidya Lord ${PLANETS[l5.key].en} (H${l5.houseNumber}) blesses education, certifications, and children’s milestones.`;
  const propertyEducationTa = `4-ஆம் சுக அதிபதி ${PLANETS[l4.key].tamilName} (${l4.houseNumber}-ஆம் வீடு) வீடு–வாகன யோகத்தையும், 5-ஆம் பூர்வபுண்ணிய அதிபதி ${PLANETS[l5.key].tamilName} (${l5.houseNumber}-ஆம் வீடு) கல்வி மற்றும் சந்ததி வளர்ச்சியையும் தருகின்றனர்.`;

  const lifeDomains: LifeDomainForecast = {
    careerEn,
    careerTa,
    wealthEn,
    wealthTa,
    marriageEn,
    marriageTa,
    healthEn,
    healthTa,
    propertyEducationEn,
    propertyEducationTa,
    transitDasaOutlookEn: `${summaryEn} ${activeTransitNoteEn}`,
    transitDasaOutlookTa: `${summaryTa} ${activeTransitNoteTa}`,
    remediesActionPlanEn: [
      insightOf(lagnaLordKey).remedyEn,
      insightOf(currentMd.lord).remedyEn,
      insightOf(challengingPlanet).remedyEn,
    ],
    remediesActionPlanTa: [
      insightOf(lagnaLordKey).remedyTa,
      insightOf(currentMd.lord).remedyTa,
      insightOf(challengingPlanet).remedyTa,
    ],
  };

  return {
    headlineEn,
    headlineTa,
    summaryEn,
    summaryTa,
    lagnaLordKey,
    lagnaLordHouse,
    dominantPlanet,
    challengingPlanet,
    activeTransitNoteEn,
    activeTransitNoteTa,
    yogas,
    planetInsights,
    strengthsEn,
    strengthsTa,
    watchAreasEn,
    watchAreasTa,
    lifeDomains,
  };
}
