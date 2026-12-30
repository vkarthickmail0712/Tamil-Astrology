import { useState } from 'react';
import { Compass, Orbit, Sparkles, Star } from 'lucide-react';
import { NAKSHATRAS, PLANETS, RASIS, SOUTH_INDIAN_GRID } from '../data/constants';
import type { Language, PlanetKey } from '../types/astro';

interface AcademyVisualAtlasProps {
  lang: Language;
}

type AtlasSection = 'planets' | 'rasis' | 'stars' | 'houses';

interface PlanetGuide {
  exalted: number | null;
  own: number[];
  debilitated: number | null;
  aspects: number[];
  natureEn: string;
  natureTa: string;
  dayEn: string;
  dayTa: string;
  elementEn: string;
  elementTa: string;
  governsEn: string;
  governsTa: string;
  strongEffectEn: string;
  strongEffectTa: string;
  weakEffectEn: string;
  weakEffectTa: string;
  houseHighlightsEn: string;
  houseHighlightsTa: string;
}

const PLANET_GUIDE: Record<PlanetKey, PlanetGuide> = {
  sun: {
    exalted: 0, own: [4], debilitated: 6, aspects: [7],
    natureEn: 'Natural Sattvic / Royal', natureTa: 'ஆன்மகாரகன் · ராஜ கிரகம்',
    dayEn: 'Sunday', dayTa: 'ஞாயிறு', elementEn: 'Fire', elementTa: 'நெருப்பு',
    governsEn: 'Soul, father, authority, leadership, government, vitality & eyesight.',
    governsTa: 'ஆன்மா, தந்தை, அதிகாரம், தலைமை, அரசு தொடர்பு, ஆரோக்கியம் மற்றும் கண்கள்.',
    strongEffectEn: 'Confident presence, clear purpose, leadership respect, steady vitality.',
    strongEffectTa: 'தன்னம்பிக்கை, தலைமைப் பண்பு, சமூக மரியாதை மற்றும் நல்ல உடல் ஆற்றல்.',
    weakEffectEn: 'Self-doubt, tension with authority figures, or energy burnout.',
    weakEffectTa: 'தயக்கம், மேலதிகாரிகளுடன் கருத்து வேறுபாடு அல்லது சோர்வு.',
    houseHighlightsEn: 'Shines strongly in 10th (Digbala), 1st, 9th & 11th houses for leadership and honour.',
    houseHighlightsTa: '10-ஆம் வீட்டில் திக்பலம்; 1, 9, 11-ஆம் வீடுகளில் உயர்ந்த புகழும் அதிகாரமும் தரும்.',
  },
  moon: {
    exalted: 1, own: [3], debilitated: 7, aspects: [7],
    natureEn: 'Natural Benefic (Waxing)', natureTa: 'மனோகாரகன் · வளர்பிறை சுபர்',
    dayEn: 'Monday', dayTa: 'திங்கள்', elementEn: 'Water', elementTa: 'நீர்',
    governsEn: 'Mind, emotions, mother, home comfort, liquids, public popularity & sleep.',
    governsTa: 'மனம், உணர்வுகள், தாயார், இல்ல சுகம், நீர், மக்கள் செல்வாக்கு மற்றும் தூக்கம்.',
    strongEffectEn: 'Emotional calm, empathy, intuitive wisdom, nurturing family bonds.',
    strongEffectTa: 'மன அமைதி, அன்பு, உள்ளுணர்வு மற்றும் குடும்ப ஒற்றுமை.',
    weakEffectEn: 'Overthinking, mood swings, restless sleep, sensitivity to stress.',
    weakEffectTa: 'அதிக சிந்தனை, மன அலைச்சல், தூக்கமின்மை.',
    houseHighlightsEn: 'Strongest in 4th (Digbala), 1st, 2nd, 7th & 11th houses for peace and warmth.',
    houseHighlightsTa: '4-ஆம் வீட்டில் திக்பலம்; 1, 2, 7, 11-ஆம் வீடுகளில் குடும்ப சுகம் மற்றும் அமைதி தரும்.',
  },
  mars: {
    exalted: 9, own: [0, 7], debilitated: 3, aspects: [4, 7, 8],
    natureEn: 'Action & Energy Graha', natureTa: 'பூமிகாரகன் · வீர கிரகம்',
    dayEn: 'Tuesday', dayTa: 'செவ்வாய்', elementEn: 'Fire', elementTa: 'நெருப்பு',
    governsEn: 'Courage, siblings, landed property, engineering, sports, surgery & drive.',
    governsTa: 'தைரியம், சகோதரர்கள், பூமி/சொத்து, பொறியியல், விளையாட்டு மற்றும் செயல் வேகம்.',
    strongEffectEn: 'Decisive courage, technical brilliance, property gains, athletic stamina.',
    strongEffectTa: 'துணிவு, நிலம்/வீடு சேர்க்கை, தொழில்நுட்பத் திறமை மற்றும் உடல் வலிமை.',
    weakEffectEn: 'Impatience, sharp speech, impulsive anger, minor injuries.',
    weakEffectTa: 'அவசரம், கோபம், வாக்குவாதம் மற்றும் சிறு காயங்கள்.',
    houseHighlightsEn: 'Digbala in 10th; excels in 3rd, 6th, 10th & 11th (Upachaya houses) for victory.',
    houseHighlightsTa: '10-ஆம் வீட்டில் திக்பலம்; 3, 6, 10, 11-ஆம் வீடுகளில் விடாமுயற்சி மற்றும் வெற்றி தரும்.',
  },
  mercury: {
    exalted: 5, own: [2, 5], debilitated: 11, aspects: [7],
    natureEn: 'Intellect & Speech Graha', natureTa: 'வித்யாகாரகன் · அறிவு கிரகம்',
    dayEn: 'Wednesday', dayTa: 'புதன்', elementEn: 'Earth', elementTa: 'நிலம்',
    governsEn: 'Intelligence, speech, mathematics, trade, writing, software & humour.',
    governsTa: 'புத்திசாலித்தனம், பேச்சு, கணிதம், வணிகம், எழுத்து, கணினி மற்றும் நகைச்சுவை.',
    strongEffectEn: 'Sharp analysis, persuasive speech, business acumen, quick learning.',
    strongEffectTa: 'கூர்மையான அறிவு, நயமான பேச்சு, வியாபார வெற்றி மற்றும் விரைவான கல்வி.',
    weakEffectEn: 'Nervous scatter, miscommunication, over-analyzing small choices.',
    weakEffectTa: 'மனத் தடுமாற்றம், தகவல் குழப்பம் மற்றும் அதிக யோசனை.',
    houseHighlightsEn: 'Digbala in 1st; thrives in 1st, 4th, 5th, 9th & 10th for education and commerce.',
    houseHighlightsTa: '1-ஆம் வீட்டில் திக்பலம்; 4, 5, 9, 10-ஆம் வீடுகளில் கல்வி மற்றும் வணிக மேன்மை தரும்.',
  },
  jupiter: {
    exalted: 3, own: [8, 11], debilitated: 9, aspects: [5, 7, 9],
    natureEn: 'Greatest Natural Benefic', natureTa: 'குரு · முழுமையான சுபர்',
    dayEn: 'Thursday', dayTa: 'வியாழன்', elementEn: 'Ether / Space', elementTa: 'ஆகாயம்',
    governsEn: 'Wisdom, dharma, wealth, children, teachers, higher learning & grace.',
    governsTa: 'ஞானம், தர்மம், செல்வம், குழந்தைகள், ஆசிரியர்கள், உயர்கல்வி மற்றும் அருள்.',
    strongEffectEn: 'Optimism, wise judgement, steady prosperity, respected mentorship.',
    strongEffectTa: 'நல்ல சிந்தனை, செல்வ வளர்ச்சி, புத்திர பாக்கியம் மற்றும் உயர்ந்த மரியாதை.',
    weakEffectEn: 'Over-trusting nature, postponed goals, excess comfort or weight.',
    weakEffectTa: 'அதிக நம்பிக்கை, காலதாமதம் அல்லது சோம்பேறித்தனம்.',
    houseHighlightsEn: 'Digbala in 1st; 5th, 7th & 9th aspects purify and protect every chart house they touch.',
    houseHighlightsTa: '1-ஆம் வீட்டில் திக்பலம்; குரு பார்க்கக் கோடி நன்மை (5, 7, 9-ஆம் பார்வைகள் சுப பலன்).',
  },
  venus: {
    exalted: 11, own: [1, 6], debilitated: 5, aspects: [7],
    natureEn: 'Natural Benefic (Arts & Love)', natureTa: 'சுக்கிரன் · களத்திரகாரகன்',
    dayEn: 'Friday', dayTa: 'வெள்ளி', elementEn: 'Water', elementTa: 'நீர்',
    governsEn: 'Marriage, love, luxury, vehicles, music, design, diplomacy & wealth comfort.',
    governsTa: 'திருமணம், அன்பு, கலை, இசை, வாகனம், ஆடம்பரம் மற்றும் குடும்ப சுகம்.',
    strongEffectEn: 'Harmonious relationships, refined taste, artistic success, graceful prosperity.',
    strongEffectTa: 'மகிழ்ச்சியான திருமண வாழ்வு, கலைத்திறன், வாகனம் மற்றும் சுகமான செல்வம்.',
    weakEffectEn: 'Indecision, romantic expectations, overspending on comforts.',
    weakEffectTa: 'உறவுகளில் எதிர்பார்ப்பு, அதிக செலவு அல்லது தயக்கம்.',
    houseHighlightsEn: 'Digbala in 4th; thrives in 1st, 2nd, 4th, 5th, 9th & 12th for grace and abundance.',
    houseHighlightsTa: '4-ஆம் வீட்டில் திக்பலம்; 1, 2, 4, 5, 9, 12-ஆம் வீடுகளில் சுகமும் வளமும் தரும்.',
  },
  saturn: {
    exalted: 6, own: [9, 10], debilitated: 0, aspects: [3, 7, 10],
    natureEn: 'Karmic Teacher & Discipline', natureTa: 'ஆயுள்காரகன் · கர்ம கிரகம்',
    dayEn: 'Saturday', dayTa: 'சனி', elementEn: 'Air', elementTa: 'காற்று',
    governsEn: 'Patience, endurance, career duty, justice, longevity, labour & structure.',
    governsTa: 'பொறுமை, உழைப்பு, தொழில் ஒழுக்கம், நீதி, ஆயுள் மற்றும் நிலைத்தன்மை.',
    strongEffectEn: 'Lasting mastery, unshakeable perseverance, fair leadership, solid legacy.',
    strongEffectTa: 'நீடித்த வெற்றி, கடும் உழைப்பின் பலன், நேர்மை மற்றும் நிலையான வளர்ச்சி.',
    weakEffectEn: 'Delays, heavy duty, stiffness, pessimism until lessons mature.',
    weakEffectTa: 'தாமதம், பணிச் சுமை, சோர்வு — ஆனால் பொறுமையே வெற்றியைத் தரும்.',
    houseHighlightsEn: 'Digbala in 7th; excels in 3rd, 6th, 10th & 11th houses bringing late-blooming mastery.',
    houseHighlightsTa: '7-ஆம் வீட்டில் திக்பலம்; 3, 6, 10, 11-ஆம் வீடுகளில் நிலையான உயர்ந்த வெற்றி தரும்.',
  },
  rahu: {
    exalted: 1, own: [], debilitated: 7, aspects: [5, 7, 9],
    natureEn: 'North Node (Shadow Amplifier)', natureTa: 'சாயா கிரகம் · மாயை/வெளிநாடு',
    dayEn: 'Saturday / Rahu Kalam', dayTa: 'ராகு காலம்', elementEn: 'Air', elementTa: 'காற்று',
    governsEn: 'Ambition, foreign lands, technology, innovation, research & sudden breakthroughs.',
    governsTa: 'வெளிநாடு, நவீன தொழில்நுட்பம், ஆராய்ச்சி, புதிய சிந்தனை மற்றும் திடீர் உயர்வு.',
    strongEffectEn: 'Visionary ambition, cross-cultural success, breakthroughs in modern fields.',
    strongEffectTa: 'புதிய தொழில்நுட்ப வெற்றி, வெளிநாட்டு யோகம் மற்றும் பெரும் லட்சியம்.',
    weakEffectEn: 'Illusion, restless craving, sudden detours when ethics slip.',
    weakEffectTa: 'குழப்பம், அவசர ஆசை, நிலையற்ற சிந்தனை.',
    houseHighlightsEn: 'Often rewards 3rd, 6th, 10th & 11th houses with unconventional career leaps.',
    houseHighlightsTa: '3, 6, 10, 11-ஆம் வீடுகளில் எதிர்பாராத பெரிய வெற்றியும் வளர்ச்சியும் தரும்.',
  },
  ketu: {
    exalted: 7, own: [], debilitated: 1, aspects: [5, 7, 9],
    natureEn: 'South Node (Moksha & Insight)', natureTa: 'ஞானகாரகன் · மோட்ச கிரகம்',
    dayEn: 'Tuesday / Thursday', dayTa: 'செவ்வாய் / வியாழன்', elementEn: 'Fire / Ether', elementTa: 'நெருப்பு / ஆகாயம்',
    governsEn: 'Spirituality, detachment, deep intuition, astrology, healing & ancestral wisdom.',
    governsTa: 'ஆன்மிகம், ஞானம், உள்ளுணர்வு, ஜோதிடம், மருத்துவம் மற்றும் முக்தி.',
    strongEffectEn: 'Laser focus, research genius, calm detachment, intuitive spiritual gift.',
    strongEffectTa: 'ஆழமான ஆராய்ச்சித் திறன், ஆன்மிக அறிவு மற்றும் அமைதியான மனம்.',
    weakEffectEn: 'Feeling misunderstood, drifting interest in material goals.',
    weakEffectTa: 'உலக விஷயங்களில் பற்றின்மை அல்லது தனிமை உணர்வு.',
    houseHighlightsEn: 'Shines powerfully in 12th (Moksha), 9th, 8th (occult insight) & 3rd houses.',
    houseHighlightsTa: '12-ஆம் வீடு (மோட்சம்), 9 மற்றும் 8-ஆம் வீடுகளில் ஆழமான ஞானம் தரும்.',
  },
};

const RASI_QUALITY = ['Movable (Chara)', 'Fixed (Sthira)', 'Dual (Dwiswabhava)'];
const RASI_QUALITY_TA = ['சர ராசி (இயக்கம்)', 'ஸ்திர ராசி (நிலைத்த)', 'உபய ராசி (இரட்டை)'];
const RASI_BODY_EN = [
  'Head & Face', 'Throat & Neck', 'Shoulders & Arms', 'Chest & Heart',
  'Upper Belly & Spine', 'Lower Belly & Digestion', 'Kidneys & Lower Back', 'Pelvis & Hidden Organs',
  'Thighs & Hips', 'Knees & Bones', 'Calves & Ankles', 'Feet & Sleep',
];
const RASI_BODY_TA = [
  'தலை & முகம்', 'கழுத்து & குரல்வளை', 'தோள் & கைகள்', 'மார்பு & இதயம்',
  'வயிற்றுப் பகுதி & முதுகு', 'அடிவயிறு & செரிமானம்', 'சிறுநீரகம் & இடுப்பு', 'ரகசிய உறுப்புகள்',
  'தொடைப் பகுதி', 'முழங்கால் & எலும்பு', 'கணுக்கால்', 'பாதங்கள் & தூக்கம்',
];

const HOUSES_INFO: Array<{
  num: number;
  nameEn: string;
  nameTa: string;
  group: 'kendra' | 'trikona' | 'upachaya' | 'dusthana';
  descEn: string;
  descTa: string;
}> = [
  { num: 1, nameEn: 'Tanu (Self & Body)', nameTa: 'லக்னம் (தனு பாவம்)', group: 'trikona', descEn: 'Personality, health, physical vitality, outlook & life direction.', descTa: 'உடல் நலம், குணாதிசயம், தோற்றம் மற்றும் வாழ்க்கைப் பாதை.' },
  { num: 2, nameEn: 'Dhana (Wealth & Speech)', nameTa: 'தன பாவம் (குடும்பம்)', group: 'kendra', descEn: 'Saved wealth, family lineage, voice, food & early schooling.', descTa: 'சேமிப்பு, குடும்பம், வாக்கு வன்மை மற்றும் ஆரம்ப கல்வி.' },
  { num: 3, nameEn: 'Sahaja (Courage)', nameTa: 'தைரிய பாவம் (சகோதரம்)', group: 'upachaya', descEn: 'Siblings, bravery, short travel, media, writing & self-effort.', descTa: 'இளைய சகோதரர், தைரியம், எழுத்து மற்றும் முயற்சி.' },
  { num: 4, nameEn: 'Sukha (Home & Mother)', nameTa: 'சுக பாவம் (தாயார்)', group: 'kendra', descEn: 'Mother, peace of mind, house, land, vehicles & formal education.', descTa: 'தாயார், மன அமைதி, வீடு, வாகனம் மற்றும் கல்வி.' },
  { num: 5, nameEn: 'Putra (Intellect & Kids)', nameTa: 'புத்திர பாவம் (பூர்வபுண்ணியம்)', group: 'trikona', descEn: 'Children, creativity, past-life merit, mantra & romance.', descTa: 'குழந்தைகள், பூர்வ புண்ணியம், படைப்பாற்றல் மற்றும் ஞானம்.' },
  { num: 6, nameEn: 'Ripu (Service & Health)', nameTa: 'ருண ரோக சத்ரு பாவம்', group: 'dusthana', descEn: 'Daily work, debt, healing, competition & overcoming obstacles.', descTa: 'உடல் நலம், கடன், போட்டி மற்றும் எதிரிகளை வெல்லுதல்.' },
  { num: 7, nameEn: 'Kalatra (Spouse)', nameTa: 'களத்திர பாவம் (திருமணம்)', group: 'kendra', descEn: 'Marriage, business partners, public interaction & foreign ties.', descTa: 'திருமணம், வாழ்க்கைத் துணை மற்றும் கூட்டாண்மை.' },
  { num: 8, nameEn: 'Ayur (Longevity)', nameTa: 'ஆயுள் பாவம் (மாற்றம்)', group: 'dusthana', descEn: 'Longevity, transformation, research, inheritance & mysticism.', descTa: 'ஆயுள், ஆராய்ச்சி, திடீர் மாற்றம் மற்றும் மறைந்த அறிவு.' },
  { num: 9, nameEn: 'Bhagya (Fortune)', nameTa: 'பாக்கிய பாவம் (தர்மம்)', group: 'trikona', descEn: 'Luck, father, guru, higher wisdom, dharma & long journeys.', descTa: 'அதிர்ஷ்டம், தந்தை, குரு, தர்மம் மற்றும் நீண்ட பயணம்.' },
  { num: 10, nameEn: 'Karma (Career)', nameTa: 'கர்ம பாவம் (தொழில்)', group: 'kendra', descEn: 'Profession, reputation, leadership, social impact & duty.', descTa: 'தொழில், புகழ், பதவி மற்றும் சமூகப் பொறுப்பு.' },
  { num: 11, nameEn: 'Labha (Gains)', nameTa: 'லாப பாவம் (வருமானம்)', group: 'upachaya', descEn: 'Income, fulfilled wishes, elder siblings, networks & allies.', descTa: 'வருமானம், விருப்பப் பூர்த்தி, நண்பர்கள் மற்றும் லாபம்.' },
  { num: 12, nameEn: 'Vyaya (Expenses/Moksha)', nameTa: 'விரய பாவம் (மோட்சம்)', group: 'dusthana', descEn: 'Foreign settlement, sleep, charity, letting go & spiritual liberation.', descTa: 'வெளிநாடு, செலவு, தானம், நித்திரை மற்றும் மோட்சம்.' },
];

const ELEMENT_FILL: Record<string, string> = {
  Fire: '#9E2A2B',
  Earth: '#1F6B48',
  Air: '#9A6719',
  Water: '#334155',
};

export function AcademyVisualAtlas({ lang }: AcademyVisualAtlasProps) {
  const isTa = lang === 'ta';
  const [section, setSection] = useState<AtlasSection>('planets');
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetKey>('jupiter');
  const [selectedRasi, setSelectedRasi] = useState<number>(0);
  const [selectedStar, setSelectedStar] = useState<number>(0);

  const pGuide = PLANET_GUIDE[selectedPlanet];
  const pMeta = PLANETS[selectedPlanet];
  const rasi = RASIS[selectedRasi];
  const star = NAKSHATRAS[selectedStar];

  // Which 2–3 Nakshatras fall inside the selected 30° Rasi
  const rasiStartDeg = selectedRasi * 30;
  const rasiEndDeg = rasiStartDeg + 30;
  const starsInRasi = NAKSHATRAS.filter((n) => {
    const nStart = n.index * (360 / 27);
    const nEnd = nStart + 360 / 27;
    return nEnd > rasiStartDeg + 0.01 && nStart < rasiEndDeg - 0.01;
  });

  const starStartDeg = selectedStar * (360 / 27);
  const starEndDeg = starStartDeg + 360 / 27;

  return (
    <section className="bg-white border border-[#E6E1D7] rounded-2xl p-5 sm:p-8 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E6E1D7] pb-5">
        <div>
          <p className="text-xs font-medium text-[#9A6719]">
            {isTa ? 'காட்சிப் படங்களுடன் ஜோதிட விளக்கம்' : 'Visual Interactive Chart Explorer'}
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#1B1A17]">
            {isTa
              ? '9 கிரகங்கள், 12 ராசிகள் & 27 நட்சத்திரங்கள் வரைபடம்'
              : 'Graha, Rasi, Star & House Visual Atlas'}
          </h2>
          <p className="text-sm text-[#5C5850] mt-1">
            {isTa
              ? 'ஒவ்வொரு கிரகத்தின் உச்சம்/ஆட்சி/நீசம், ராசிச் சக்கரம் மற்றும் நட்சத்திர பாதங்களை கிளிக் செய்து எளிதாகக் கற்கலாம்.'
              : 'Click any planet, zodiac wedge, birth star, or house to inspect its visual chart placement, strength, and real-life meaning.'}
          </p>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {([
            ['planets', '9 Planets', '9 கிரகங்கள்', Orbit],
            ['rasis', '12 Rasis Wheel', '12 ராசி சக்கரம்', Compass],
            ['stars', '27 Stars', '27 நட்சத்திரம்', Star],
            ['houses', '12 Houses Map', '12 பாவகங்கள்', Sparkles],
          ] as const).map(([key, en, ta, Icon]) => (
            <button
              type="button"
              key={key}
              onClick={() => setSection(key)}
              className={`min-h-[40px] px-3.5 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                section === key
                  ? 'bg-[#9E2A2B] text-white'
                  : 'bg-[#F3F0EA] text-[#5C5850] hover:text-[#1B1A17]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {isTa ? ta : en}
            </button>
          ))}
        </div>
      </div>

      {/* 1. PLANETARY POSITIONS & DIGNITY KATAM */}
      {section === 'planets' && (
        <div className="space-y-6">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {(['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu'] as PlanetKey[]).map((pk) => {
              const active = selectedPlanet === pk;
              return (
                <button
                  type="button"
                  key={pk}
                  onClick={() => setSelectedPlanet(pk)}
                  className={`min-h-[40px] px-3.5 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 border transition-colors ${
                    active
                      ? 'bg-[#1B1A17] text-white border-[#1B1A17]'
                      : 'bg-[#FAF9F6] text-[#1B1A17] border-[#E6E1D7] hover:border-[#9A6719]'
                  }`}
                >
                  {isTa ? PLANETS[pk].tamilName : PLANETS[pk].en.split(' ')[0]}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Visual 4x4 South Indian Dignity Chart */}
            <div className="lg:col-span-5 space-y-3">
              <div className="grid grid-cols-4 border-2 border-[#8E7B60] bg-[#FFFEFC] aspect-square">
                {SOUTH_INDIAN_GRID.map((cell, cellIdx) => {
                  const rIdx = cell.rasiIndex;
                  if (rIdx === null) {
                    if (cellIdx === 5) {
                      return (
                        <div
                          key="center"
                          className="col-span-2 row-span-2 flex flex-col items-center justify-center p-3 text-center border border-[#E6E1D7] bg-[#FAF7F1]"
                        >
                          <p className="text-lg sm:text-xl font-display font-semibold" style={{ color: pMeta.color }}>
                            {isTa ? pMeta.tamilName : pMeta.en.split(' ')[0]}
                          </p>
                          <p className="text-[11px] text-[#7B766C] mt-1">
                            {isTa ? `தசை: ${pMeta.dasaYears} ஆண்டு` : `Dasa: ${pMeta.dasaYears} yrs`}
                          </p>
                          <p className="text-[11px] font-mono text-[#5C5850] mt-2">
                            {isTa ? 'பார்வை: ' : 'Aspects: '}
                            {pGuide.aspects.map((a) => `${a}th`).join(', ')}
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }

                  const isExalted = pGuide.exalted === rIdx;
                  const isOwn = pGuide.own.includes(rIdx);
                  const isDebil = pGuide.debilitated === rIdx;
                  const bg = isExalted
                    ? 'bg-[#1F6B48]/15 border-[#1F6B48]/40'
                    : isDebil
                    ? 'bg-[#9E2A2B]/15 border-[#9E2A2B]/40'
                    : isOwn
                    ? 'bg-[#9A6719]/15 border-[#9A6719]/40'
                    : 'bg-white border-[#E6E1D7]';

                  return (
                    <div
                      key={rIdx}
                      className={`p-1.5 sm:p-2 border flex flex-col justify-between text-[10px] sm:text-xs ${bg}`}
                    >
                      <span className="font-medium text-[#5C5850] truncate">
                        {isTa ? RASIS[rIdx].ta : RASIS[rIdx].code}
                      </span>
                      <span
                        className={`font-semibold leading-tight ${
                          isExalted
                            ? 'text-[#1F6B48]'
                            : isDebil
                            ? 'text-[#9E2A2B]'
                            : isOwn
                            ? 'text-[#9A6719]'
                            : 'text-transparent'
                        }`}
                      >
                        {isExalted
                          ? isTa ? 'உச்சம்' : 'Exalted'
                          : isDebil
                          ? isTa ? 'நீசம்' : 'Debil.'
                          : isOwn
                          ? isTa ? 'ஆட்சி' : 'Own'
                          : '·'}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] text-[#5C5850]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-xs bg-[#1F6B48]/25 border border-[#1F6B48]/50" />
                  {isTa ? 'உச்சம் (மிக வலு)' : 'Exalted (Peak)'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-xs bg-[#9A6719]/25 border border-[#9A6719]/50" />
                  {isTa ? 'ஆட்சி (சொந்த வீடு)' : 'Own Sign'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-xs bg-[#9E2A2B]/25 border border-[#9E2A2B]/50" />
                  {isTa ? 'நீசம் (மென்மை)' : 'Debilitated'}
                </span>
              </div>
            </div>

            {/* Grand Structured Planet Explanation Card */}
            <div className="lg:col-span-7 space-y-5">
              <div>
                <p className="text-xs font-medium text-[#7B766C]">
                  {isTa ? pGuide.natureTa : pGuide.natureEn} · {isTa ? pGuide.dayTa : pGuide.dayEn} · {isTa ? pGuide.elementTa : pGuide.elementEn}
                </p>
                <h3 className="mt-1 font-display text-2xl sm:text-3xl font-semibold" style={{ color: pMeta.color }}>
                  {isTa ? pMeta.tamilName : pMeta.en}
                </h3>
              </div>

              <div className="bg-[#FAF9F6] border border-[#E6E1D7] rounded-xl p-4 space-y-1">
                <p className="text-xs font-semibold text-[#1B1A17]">
                  {isTa ? 'முக்கிய காரகத்துவம் (ஆளும் துறைகள்)' : 'What This Planet Governs (Karakatva)'}
                </p>
                <p className="text-sm text-[#5C5850] leading-relaxed">
                  {isTa ? pGuide.governsTa : pGuide.governsEn}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="border border-[#1F6B48]/25 bg-[#1F6B48]/[0.04] rounded-xl p-4 space-y-1">
                  <p className="text-xs font-semibold text-[#1F6B48]">
                    {isTa ? 'வலுவாக இருந்தால் (சுப பலன்)' : 'When Strong / Well-Placed'}
                  </p>
                  <p className="text-xs sm:text-sm text-[#5C5850] leading-relaxed">
                    {isTa ? pGuide.strongEffectTa : pGuide.strongEffectEn}
                  </p>
                </div>
                <div className="border border-[#9E2A2B]/25 bg-[#9E2A2B]/[0.04] rounded-xl p-4 space-y-1">
                  <p className="text-xs font-semibold text-[#9E2A2B]">
                    {isTa ? 'பலவீனமாக இருந்தால் (கவனம்)' : 'When Afflicted / Challenged'}
                  </p>
                  <p className="text-xs sm:text-sm text-[#5C5850] leading-relaxed">
                    {isTa ? pGuide.weakEffectTa : pGuide.weakEffectEn}
                  </p>
                </div>
              </div>

              <div className="border border-[#E6E1D7] bg-[#FAF7F1] rounded-xl p-4 space-y-1">
                <p className="text-xs font-semibold text-[#9A6719]">
                  {isTa ? 'சிறந்த பாவக நிலைகள் & திக்பலம்' : 'Best House Placements & Digbala'}
                </p>
                <p className="text-xs sm:text-sm text-[#1B1A17] leading-relaxed">
                  {isTa ? pGuide.houseHighlightsTa : pGuide.houseHighlightsEn}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. INTERACTIVE 12 RASIS ZODIAC WHEEL */}
      {section === 'rasis' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 flex justify-center">
            <svg viewBox="0 0 360 360" className="w-full max-w-[360px]">
              <circle cx="180" cy="180" r="168" fill="#FAF9F6" stroke="#D3CCBE" strokeWidth="1.5" />
              {RASIS.map((r) => {
                const startAngle = ((r.index * 30) - 90) * (Math.PI / 180);
                const endAngle = (((r.index + 1) * 30) - 90) * (Math.PI / 180);
                const midAngle = (((r.index + 0.5) * 30) - 90) * (Math.PI / 180);
                const x1 = 180 + 162 * Math.cos(startAngle);
                const y1 = 180 + 162 * Math.sin(startAngle);
                const x2 = 180 + 162 * Math.cos(endAngle);
                const y2 = 180 + 162 * Math.sin(endAngle);
                const ix1 = 180 + 78 * Math.cos(endAngle);
                const iy1 = 180 + 78 * Math.sin(endAngle);
                const ix2 = 180 + 78 * Math.cos(startAngle);
                const iy2 = 180 + 78 * Math.sin(startAngle);
                const lx = 180 + 122 * Math.cos(midAngle);
                const ly = 180 + 122 * Math.sin(midAngle);
                const active = selectedRasi === r.index;
                const elColor = ELEMENT_FILL[r.elementEn] || '#5C5850';

                const d = `M ${x1} ${y1} A 162 162 0 0 1 ${x2} ${y2} L ${ix1} ${iy1} A 78 78 0 0 0 ${ix2} ${iy2} Z`;

                return (
                  <g
                    key={r.index}
                    onClick={() => setSelectedRasi(r.index)}
                    className="cursor-pointer"
                  >
                    <path
                      d={d}
                      fill={active ? elColor : '#FFFFFF'}
                      fillOpacity={active ? 0.92 : 1}
                      stroke="#D3CCBE"
                      strokeWidth={active ? 2 : 1}
                    />
                    <text
                      x={lx}
                      y={ly - 5}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill={active ? '#FFFFFF' : '#1B1A17'}
                    >
                      {isTa ? r.ta.slice(0, 5) : r.code}
                    </text>
                    <text
                      x={lx}
                      y={ly + 9}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize="8.5"
                      fill={active ? '#F3F0EA' : elColor}
                    >
                      {r.index * 30}°
                    </text>
                  </g>
                );
              })}
              <circle cx="180" cy="180" r="74" fill="#FAF7F1" stroke="#D3CCBE" strokeWidth="1.2" />
              <text x="180" y="172" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1B1A17">
                {isTa ? rasi.ta : rasi.sanskrit}
              </text>
              <text x="180" y="191" textAnchor="middle" fontSize="11" fill="#7B766C">
                {isTa ? rasi.elementTa : rasi.elementEn} · {rasi.index * 30}°–{(rasi.index + 1) * 30}°
              </text>
            </svg>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div>
              <p className="text-xs font-mono text-[#9A6719]">
                Rasi #{rasi.index + 1} · {rasi.index * 30}°–{(rasi.index + 1) * 30}°
              </p>
              <h3 className="mt-1 font-display text-3xl font-semibold text-[#1B1A17]">
                {isTa ? `${rasi.ta} (${rasi.sanskrit})` : `${rasi.en} · ${rasi.sanskrit}`}
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <AtlasMetric label={isTa ? 'ராசி அதிபதி' : 'Ruling Planet'} value={isTa ? PLANETS[rasi.lord].tamilName : PLANETS[rasi.lord].en} />
              <AtlasMetric label={isTa ? 'பஞ்சபூத தத்துவம்' : 'Element'} value={isTa ? rasi.elementTa : rasi.elementEn} />
              <AtlasMetric label={isTa ? 'இயக்கம் / குணம்' : 'Quality / Modality'} value={isTa ? RASI_QUALITY_TA[rasi.index % 3] : RASI_QUALITY[rasi.index % 3]} />
              <AtlasMetric label={isTa ? 'திசை & நிறம்' : 'Direction & Colour'} value={`${isTa ? rasi.directionTa : rasi.directionEn} · ${isTa ? rasi.colorTa : rasi.colorEn}`} />
              <AtlasMetric label={isTa ? 'உடல் பகுதி' : 'Body Region'} value={isTa ? RASI_BODY_TA[rasi.index] : RASI_BODY_EN[rasi.index]} />
              <AtlasMetric label={isTa ? 'அதிர்ஷ்ட எண்' : 'Lucky Numbers'} value={rasi.luckyNumber} mono />
            </div>

            <div className="bg-[#FAF9F6] border border-[#E6E1D7] rounded-xl p-4 space-y-2">
              <p className="text-xs font-semibold text-[#1B1A17]">
                {isTa ? 'இந்த ராசியில் உள்ள நட்சத்திரங்கள் (2¼ நட்சத்திரம்)' : 'Stars (Nakshatras) inside this 30° Rasi'}
              </p>
              <div className="flex flex-wrap gap-2">
                {starsInRasi.map((st) => (
                  <button
                    type="button"
                    key={st.index}
                    onClick={() => {
                      setSelectedStar(st.index);
                      setSection('stars');
                    }}
                    className="px-3 py-1.5 text-xs font-medium bg-white border border-[#D3CCBE] rounded-lg hover:border-[#9E2A2B]"
                  >
                    {isTa ? st.ta : st.en} · {isTa ? PLANETS[st.lord].shortTa : PLANETS[st.lord].shortEn}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. 27 NAKSHATRAS (STARS) VISUAL SELECTOR & PADA CARD */}
      {section === 'stars' && (
        <div className="space-y-6">
          <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-9 gap-2">
            {NAKSHATRAS.map((n) => {
              const active = selectedStar === n.index;
              return (
                <button
                  type="button"
                  key={n.index}
                  onClick={() => setSelectedStar(n.index)}
                  className={`p-2 rounded-lg border text-left transition-colors ${
                    active
                      ? 'bg-[#1B1A17] text-white border-[#1B1A17]'
                      : 'bg-[#FAF9F6] border-[#E6E1D7] text-[#1B1A17] hover:border-[#9A6719]'
                  }`}
                >
                  <span className={`block text-[10px] font-mono ${active ? 'text-[#E6E1D7]' : 'text-[#7B766C]'}`}>
                    #{n.index + 1}
                  </span>
                  <span className="block text-[11px] font-semibold truncate">
                    {isTa ? n.ta : n.en}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="bg-[#FAF7F1] border border-[#D3CCBE] rounded-2xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E6E1D7] pb-4">
              <div>
                <p className="text-xs font-mono text-[#9A6719]">
                  Star #{star.index + 1}/27 · {starStartDeg.toFixed(1)}°–{starEndDeg.toFixed(1)}° (13°20′ span)
                </p>
                <h3 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#1B1A17]">
                  {isTa ? `${star.ta} (${star.en})` : star.en}
                </h3>
              </div>
              <div className="text-xs font-semibold text-[#9E2A2B]">
                {isTa ? 'நட்சத்திர அதிபதி: ' : 'Dasa Lord: '}
                {isTa ? PLANETS[star.lord].tamilName : PLANETS[star.lord].en}
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <AtlasMetric label={isTa ? 'கணம் (இயல்பு)' : 'Gana (Nature)'} value={star.ganam.toUpperCase()} />
              <AtlasMetric label={isTa ? 'யோனி (உயிரியல்)' : 'Yoni Symbol'} value={`${isTa ? star.yoniTa : star.yoni} (${star.yoniGender})`} />
              <AtlasMetric label={isTa ? 'ரஜ்ஜு பிரிவு' : 'Rajju Group'} value={star.rajju.toUpperCase()} />
              <AtlasMetric label={isTa ? 'ஆரம்ப திசை ஆண்டு' : 'Mahadasa Years'} value={`${PLANETS[star.lord].dasaYears} yrs`} mono />
            </div>

            <div>
              <p className="text-xs font-semibold text-[#1B1A17] mb-2.5">
                {isTa ? '4 பாத எழுத்துக்கள் (குழந்தை பெயர் வைப்பதற்கான முதல் எழுத்து)' : '4 Pada Syllables (3°20′ each · Baby Naming Letters)'}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[0, 1, 2, 3].map((pi) => (
                  <div key={pi} className="bg-white border border-[#E6E1D7] rounded-xl p-3.5 text-center">
                    <span className="text-[11px] font-mono text-[#7B766C]">
                      {isTa ? `பாதம் ${pi + 1}` : `Pada ${pi + 1}`}
                    </span>
                    <p className="mt-1 text-lg font-display font-semibold text-[#9E2A2B]">
                      {isTa ? star.syllablesTa[pi] : star.syllables[pi]}
                    </p>
                    <p className="text-[11px] text-[#7B766C]">
                      {isTa ? star.syllables[pi] : star.syllablesTa[pi]}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. 12 HOUSES (BHAVAS) VISUAL LIFE MAP */}
      {section === 'houses' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {HOUSES_INFO.map((h) => {
            const accent =
              h.group === 'trikona'
                ? 'border-[#1F6B48]/35 bg-[#1F6B48]/[0.04]'
                : h.group === 'kendra'
                ? 'border-[#9A6719]/35 bg-[#9A6719]/[0.04]'
                : h.group === 'dusthana'
                ? 'border-[#9E2A2B]/25 bg-[#9E2A2B]/[0.03]'
                : 'border-[#E6E1D7] bg-[#FAF9F6]';
            const groupLabel =
              h.group === 'trikona'
                ? isTa ? 'திரிகோணம் (அதிர்ஷ்டம்)' : 'Trikona (Grace)'
                : h.group === 'kendra'
                ? isTa ? 'கேந்திரம் (தூண்)' : 'Kendra (Pillar)'
                : h.group === 'dusthana'
                ? isTa ? 'துஸ்தானம் (சவால்/ஆழம்)' : 'Dusthana (Growth)'
                : isTa ? 'உபசயம் (வளர்ச்சி)' : 'Upachaya (Rising)';
            return (
              <div key={h.num} className={`p-5 rounded-xl border space-y-2 ${accent}`}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-semibold text-[#1B1A17]">
                    {isTa ? `${h.num}-ஆம் வீடு` : `House ${h.num}`}
                  </span>
                  <span className="text-[11px] font-medium text-[#7B766C]">{groupLabel}</span>
                </div>
                <h3 className="text-sm sm:text-base font-semibold text-[#1B1A17]">
                  {isTa ? h.nameTa : h.nameEn}
                </h3>
                <p className="text-xs text-[#5C5850] leading-relaxed">
                  {isTa ? h.descTa : h.descEn}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function AtlasMetric({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="bg-white border border-[#E6E1D7] rounded-xl p-3.5">
      <p className="text-[11px] font-medium text-[#7B766C]">{label}</p>
      <p className={`mt-1 text-xs sm:text-sm font-semibold text-[#1B1A17] ${mono ? 'font-mono tabular-nums' : ''}`}>
        {value}
      </p>
    </div>
  );
}
