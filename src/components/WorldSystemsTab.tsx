import { useMemo, useState } from 'react';
import {
  BookOpen,
  Compass,
  ExternalLink,
  Globe2,
  Layers,
  Loader2,
  Search,
  Sparkles,
  Youtube,
} from 'lucide-react';
import { NAKSHATRAS, PLANETS, RASIS } from '../data/constants';
import {
  ASTRO_RESOURCES,
  RESOURCE_CATEGORIES,
  type ResourceCategory,
} from '../data/resources';
import { getPanchangamForDate } from '../engine/panchangam';
import {
  computeChineseZodiac,
  computeHellenisticSect,
  computeJaiminiKarakas,
  computeKpSubLords,
  computeNumerologyTriad,
  computeTarabala,
  computeThaiAstrology,
  computeWesternTropical,
} from '../engine/worldAstro';
import { AcademyTab } from './AcademyTab';
import { JathagamFrameworkExplainer } from './JathagamFrameworkExplainer';
import { NorthIndianChart } from './NorthIndianChart';
import { SouthIndianChart } from './SouthIndianChart';
import type { CalculatedChart, Language } from '../types/astro';

interface WorldSystemsTabProps {
  lang: Language;
  activeChart: CalculatedChart;
  selectedDateIso: string;
}

type SystemSubTab = 'traditions' | 'frameworks' | 'predictions' | 'research' | 'academy';
type TraditionKey = 'tamil' | 'hindi' | 'sanskrit' | 'western' | 'chinese' | 'thai' | 'hellenistic';

interface ResearchSource {
  title: string;
  url: string;
}

const LAL_KITAB_REMEDIES: Record<number, { en: string; ta: string }> = {
  1: { en: 'Respect elders and keep water in a copper vessel near the morning altar.', ta: 'பெரியோர்களை மதித்து, காலை வழிபாட்டில் செம்பு பாத்திரத்தில் நீர் வைக்கவும்.' },
  2: { en: 'Offer food grains in charity on Thursdays and keep home treasury tidy.', ta: 'வியாழக்கிழமைகளில் தானியம் தானம் செய்து, இல்லத்தின் பணப் பெட்டியை தூய்மையாக வைக்கவும்.' },
  3: { en: 'Maintain harmony with siblings and avoid harsh words on Tuesdays.', ta: 'சகோதரர்களுடன் இணக்கமாக இருந்து, செவ்வாய்க்கிழமைகளில் கடுமையான சொற்களை தவிர்க்கவும்.' },
  4: { en: 'Honour your mother and keep the north-east corner bright and clutter-free.', ta: 'தாயாரைப் போற்றி, வடகிழக்கு மூலையை ஒளியுடன் சுத்தமாக வைத்திருக்கவும்.' },
  5: { en: 'Mentor younger students and feed birds with grains on Wednesdays.', ta: 'இளம் மாணவர்களுக்கு வழிகாட்டி, புதன்கிழமைகளில் பறவைகளுக்கு தானியம் அளிக்கவும்.' },
  6: { en: 'Feed stray dogs or cows respectfully and stay consistent with daily routines.', ta: 'பசு அல்லது நாய்களுக்கு உணவு அளித்து, தினசரி பழக்கங்களில் ஒழுங்கு கடைப்பிடிக்கவும்.' },
  7: { en: 'Keep silver cleanly in your wallet and practice patience in partnerships.', ta: 'வெள்ளிப் பொருளை தூய்மையாக வைத்து, உறவுகளில் பொறுமையை கடைப்பிடிக்கவும்.' },
  8: { en: 'Donate sesame or blankets on Saturdays and avoid risky speculation.', ta: 'சனிக்கிழமைகளில் எள் அல்லது போர்வை தானம் செய்து, அதிக ஆபத்துள்ள முதலீடுகளை தவிர்க்கவும்.' },
  9: { en: 'Visit ancestral temples and seek blessings from teachers before major starts.', ta: 'குலதெய்வம் மற்றும் குருமார்களின் ஆசியைப் பெற்று முக்கிய பணிகளைத் தொடங்கவும்.' },
  10: { en: 'Maintain transparent ethics at work and offer light at dusk regularly.', ta: 'தொழிலில் நேர்மையைப் பின்பற்றி, மாலை நேரத்தில் விளக்கேற்றவும்.' },
  11: { en: 'Share a small portion of income toward education or clean drinking water.', ta: 'வருமானத்தின் ஒரு பகுதியை கல்வி அல்லது குடிநீர் உதவிக்கு வழங்கவும்.' },
  12: { en: 'Prioritize restful sleep, meditation, and quiet evening charity.', ta: 'நல்ல உறக்கம், தியானம் மற்றும் அமைதியான தான தர்மங்களை கடைப்பிடிக்கவும்.' },
};

const RESEARCH_TOPICS = [
  { labelEn: 'Guru Peyarchi 2027 insights', labelTa: 'குருப் பெயர்ச்சி 2027 ஆய்வு', q: 'Jupiter Guru Peyarchi 2026 2027 Cancer Leo Vedic astrology consensus remedies' },
  { labelEn: 'Sani in Meena & Mesha', labelTa: 'சனி மீனம் & மேஷம்', q: 'Saturn Sani Peyarchi Meena Pisces Mesha Aries 2027 Sade Sati Ashtama analysis' },
  { labelEn: 'KP Sub-Lord prediction method', labelTa: 'KP உப-அதிபதி முறை', q: 'KP Krishnamurti Paddhati Sub-Lord prediction techniques explained by astrologers' },
  { labelEn: 'Rahu–Ketu Makara/Kataka axis', labelTa: 'ராகு–கேது மகரம்/கடகம்', q: 'Rahu in Capricorn Ketu in Cancer 2026 2027 transit predictions YouTube Jyotish' },
  { labelEn: 'Vastu main door remedies', labelTa: 'வாஸ்து தலைவாசல் பரிகாரம்', q: 'Vastu Shastra main entrance remedies without demolition' },
  { labelEn: 'Lal Kitab vs Parashari', labelTa: 'லால் கிதாப் & பராசரி', q: 'Lal Kitab simple remedies vs classical Parashari Jyotisha comparison' },
];

export function WorldSystemsTab({ lang, activeChart, selectedDateIso }: WorldSystemsTabProps) {
  const isTa = lang === 'ta';
  const [subTab, setSubTab] = useState<SystemSubTab>('traditions');
  const [tradition, setTradition] = useState<TraditionKey>('tamil');

  const [query, setQuery] = useState('');
  const [researchLoading, setResearchLoading] = useState(false);
  const [researchError, setResearchError] = useState<string | null>(null);
  const [researchResult, setResearchResult] = useState<{ summary: string; sources: ResearchSource[] } | null>(null);
  const [resourceCategory, setResourceCategory] = useState<ResourceCategory>('all');
  const [resourceSearch, setResourceSearch] = useState('');

  const kpRows = useMemo(() => computeKpSubLords(activeChart), [activeChart]);
  const jaiminiKarakas = useMemo(() => computeJaiminiKarakas(activeChart), [activeChart]);
  const western = useMemo(() => computeWesternTropical(activeChart), [activeChart]);
  const chinese = useMemo(() => computeChineseZodiac(activeChart.profile.dob), [activeChart.profile.dob]);
  const thai = useMemo(() => computeThaiAstrology(activeChart.profile.dob), [activeChart.profile.dob]);
  const hellenistic = useMemo(() => computeHellenisticSect(activeChart), [activeChart]);
  const numerology = useMemo(
    () => computeNumerologyTriad(activeChart.profile.name, activeChart.profile.dob),
    [activeChart.profile.name, activeChart.profile.dob]
  );
  const todayPanchangam = useMemo(() => getPanchangamForDate(selectedDateIso), [selectedDateIso]);
  const tarabala = useMemo(
    () => computeTarabala(activeChart.moonNakshatraIndex, todayPanchangam.nakshatraIndex),
    [activeChart.moonNakshatraIndex, todayPanchangam.nakshatraIndex]
  );

  const isChandrashtamam = todayPanchangam.chandrashtamamRasi === activeChart.moonRasiIndex;

  const filteredResources = useMemo(() => {
    const q = resourceSearch.trim().toLowerCase();
    return ASTRO_RESOURCES.filter((r) => {
      if (resourceCategory !== 'all' && r.category !== resourceCategory) return false;
      if (!q) return true;
      return (
        r.titleEn.toLowerCase().includes(q) ||
        r.titleTa.toLowerCase().includes(q) ||
        r.authorEn.toLowerCase().includes(q) ||
        r.descEn.toLowerCase().includes(q) ||
        r.descTa.toLowerCase().includes(q) ||
        r.kind.toLowerCase().includes(q)
      );
    });
  }, [resourceCategory, resourceSearch]);

  const activeMdLord = useMemo(() => {
    const now = Date.now();
    const md =
      activeChart.mahadasas.find((m) => now >= m.start.getTime() && now <= m.end.getTime()) ||
      activeChart.mahadasas[0];
    return md?.lord || 'sun';
  }, [activeChart.mahadasas]);

  const activeMdHouse = useMemo(() => {
    const pos = activeChart.planets.find((p) => p.key === activeMdLord);
    return (pos?.bhavaIndex ?? 0) + 1;
  }, [activeChart.planets, activeMdLord]);

  const runResearch = async (topicQuery: string) => {
    const trimmed = topicQuery.trim();
    if (!trimmed) return;
    setQuery(trimmed);
    setResearchLoading(true);
    setResearchError(null);
    try {
      const resp = await fetch('/api/astro/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: trimmed,
          language: lang,
          chartContext: {
            rasi: RASIS[activeChart.moonRasiIndex].en,
            nakshatra: NAKSHATRAS[activeChart.moonNakshatraIndex].en,
            lagna: RASIS[activeChart.lagna.rasiIndex].en,
          },
        }),
      });
      const json = await resp.json();
      if (!resp.ok) throw new Error(json.error || 'Research request failed.');
      setResearchResult({
        summary: json.summary || '',
        sources: Array.isArray(json.sources) ? json.sources : [],
      });
    } catch (err: unknown) {
      setResearchError(err instanceof Error ? err.message : 'Unable to synthesize sources.');
    } finally {
      setResearchLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <section className="border-b border-[#E6E1D7] pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#9A6719]">
            {activeChart.profile.name} · {isTa ? RASIS[activeChart.moonRasiIndex].ta : RASIS[activeChart.moonRasiIndex].en}
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#1B1A17]">
            {isTa
              ? 'உலக ஜோதிட முறைகள் & ஆய்வு மையம்'
              : 'World Astrology Systems & Research Hub'}
          </h1>
          <p className="mt-2 text-sm text-[#5C5850] max-w-2xl">
            {isTa
              ? 'தமிழ், இந்தி, சமஸ்கிருதம், மேற்கத்திய, சீன, தாய்லாந்து ஜோதிட முறைகள் மற்றும் KP, ஜைமினி, YouTube ஆய்வுச் சுருக்கம்.'
              : 'Compare your birth chart across Tamil, Hindi, Sanskrit, Western, Chinese, Thai, and Hellenistic traditions — plus KP Sub-Lords, Tarabala, Numerology, and grounded YouTube/web research.'}
          </p>
        </div>

        <nav className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1" aria-label="Systems sections">
          {([
            ['traditions', 'Traditions', 'முறைகள்', Globe2],
            ['frameworks', 'Frameworks · Img & Video', 'ஜாதக முறைகள் · படம் & வீடியோ', Layers],
            ['predictions', 'Prediction Systems', 'கணிப்பு முறை', Compass],
            ['research', 'YouTube & Sources', 'ஆய்வு & YouTube', Youtube],
            ['academy', 'Academy', 'பயிற்சி', BookOpen],
          ] as const).map(([key, en, ta, Icon]) => (
            <button
              type="button"
              key={key}
              onClick={() => setSubTab(key)}
              className={`min-h-[42px] px-3.5 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                subTab === key
                  ? 'bg-[#1B1A17] text-white'
                  : 'bg-white border border-[#E6E1D7] text-[#5C5850] hover:bg-[#F3F0EA]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {isTa ? ta : en}
            </button>
          ))}
        </nav>
      </section>

      {/* TRADITIONS SWITCHER */}
      {subTab === 'traditions' && (
        <section className="space-y-6">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {([
              ['tamil', 'Tamil (South Indian)', 'தமிழ் (தென்னிந்திய)'],
              ['hindi', 'Hindi (North Indian)', 'இந்தி (வடஇந்திய)'],
              ['sanskrit', 'Sanskrit (Jaimini)', 'சமஸ்கிருதம் (ஜைமினி)'],
              ['western', 'Western Tropical', 'மேற்கத்திய முறை'],
              ['chinese', 'Chinese Zodiac & BaZi', 'சீன ஜோதிடம்'],
              ['thai', 'Thai Guardian', 'தாய்லாந்து முறை'],
              ['hellenistic', 'Hellenistic / Persian', 'கிரேக்க / பாரசீக'],
            ] as const).map(([key, en, ta]) => (
              <button
                type="button"
                key={key}
                onClick={() => setTradition(key)}
                className={`min-h-[40px] px-3.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                  tradition === key
                    ? 'bg-[#9E2A2B] text-white'
                    : 'bg-[#F3F0EA] text-[#5C5850] hover:text-[#1B1A17]'
                }`}
              >
                {isTa ? ta : en}
              </button>
            ))}
          </div>

          <div className="bg-white border border-[#E6E1D7] rounded-2xl p-5 sm:p-8">
            {tradition === 'tamil' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-5">
                  <SouthIndianChart chart={activeChart} mode="rasi" lang={lang} />
                </div>
                <div className="lg:col-span-7 space-y-4">
                  <h2 className="font-display text-2xl font-semibold text-[#1B1A17]">
                    {isTa ? 'தமிழ் தென்னிந்திய ராசி கட்டம்' : 'Tamil South Indian Square Chart'}
                  </h2>
                  <p className="text-sm text-[#5C5850] leading-relaxed">
                    {isTa
                      ? 'நிலையான ராசி கட்டங்களில் கிரகங்கள் கடிகாரத் திசையில் (மேஷம் → மீனம்) குறிக்கப்படுகின்றன. திருக்கணித & வாக்கிய பஞ்சாங்க மரபில் லக்னம் மூலைக் கோட்டால் காட்டப்படுகிறது.'
                      : 'Fixed zodiac squares run clockwise from Mesham (Aries) to Meenam (Pisces). Used across Tamil Nadu, Kerala, and South India with diagonal Lagna marker and Vimsottari Dasa.'}
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                    <MetricBox label={isTa ? 'ராசி' : 'Janma Rasi'} value={isTa ? RASIS[activeChart.moonRasiIndex].ta : RASIS[activeChart.moonRasiIndex].en} />
                    <MetricBox label={isTa ? 'நட்சத்திரம்' : 'Star'} value={isTa ? NAKSHATRAS[activeChart.moonNakshatraIndex].ta : NAKSHATRAS[activeChart.moonNakshatraIndex].en} />
                    <MetricBox label={isTa ? 'லக்னம்' : 'Lagna'} value={isTa ? RASIS[activeChart.lagna.rasiIndex].ta : RASIS[activeChart.lagna.rasiIndex].en} />
                  </div>
                </div>
              </div>
            )}

            {tradition === 'hindi' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-5">
                  <NorthIndianChart chart={activeChart} script="hindi" />
                </div>
                <div className="lg:col-span-7 space-y-4">
                  <h2 className="font-display text-2xl font-semibold text-[#1B1A17]">
                    {isTa ? 'வடஇந்திய வைரக் கட்டம் (लग्न कुण्डली)' : 'Hindi North Indian Diamond Kundali (लग्न कुण्डली)'}
                  </h2>
                  <p className="text-sm text-[#5C5850] leading-relaxed">
                    {isTa
                      ? 'மேல் நடுக் கட்டம் எப்போதும் 1-வது பாவகம் (லக்னம்). ராசி எண்கள் 1–12 கடிகார எதிர்த்திசையில் நகர்கின்றன.'
                      : 'The top center diamond always represents the 1st House (Lagna). Zodiac sign numbers (1–12) rotate counter-clockwise around fixed houses — standard across Hindi-speaking Jyotisha traditions.'}
                  </p>
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <MetricBox label="लग्न / Lagna" value={RASIS[activeChart.lagna.rasiIndex].sanskrit} />
                    <MetricBox label="अयनांश / Ayanamsa" value={`${activeChart.ayanamsaDegrees.toFixed(2)}°`} mono />
                  </div>
                </div>
              </div>
            )}

            {tradition === 'sanskrit' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-5 space-y-3">
                  <NorthIndianChart chart={activeChart} script="sanskrit" />
                  <p className="text-xs text-[#7B766C] text-center">
                    {isTa ? 'சமஸ்கிருத ஜோதிஷ & ஜைமினி 7 காரகங்கள்' : 'Sanskrit Jyotisha Kundali · Jaimini 7-Karaka System'}
                  </p>
                </div>
                <div className="lg:col-span-7 space-y-4">
                  <h2 className="font-display text-2xl font-semibold text-[#1B1A17]">
                    {isTa ? 'ஜைமினி சர காரகங்கள் (ज्योतिष)' : 'Classical Sanskrit & Jaimini Karakas'}
                  </h2>
                  <div className="border border-[#E6E1D7] rounded-xl overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm min-w-[460px]">
                      <thead className="bg-[#FAF9F6] border-b border-[#E6E1D7] text-[#7B766C]">
                        <tr>
                          <th className="py-2.5 px-4">Karaka</th>
                          <th className="py-2.5 px-3">{isTa ? 'கிரகம்' : 'Graha'}</th>
                          <th className="py-2.5 px-3 text-right">{isTa ? 'பாகை' : 'Deg'}</th>
                          <th className="py-2.5 px-4">{isTa ? 'பொருள்' : 'Signification'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EFECE4]">
                        {jaiminiKarakas.map((k) => (
                          <tr key={k.code}>
                            <td className="py-2.5 px-4">
                              <span className="font-semibold text-[#1B1A17]">{k.code}</span>
                              <span className="text-[#7B766C] ml-1.5">{k.nameSa}</span>
                            </td>
                            <td className="py-2.5 px-3 font-medium" style={{ color: PLANETS[k.planet].color }}>
                              {isTa ? PLANETS[k.planet].tamilName : PLANETS[k.planet].en}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono tabular-nums">{k.degreeInRasi.toFixed(2)}°</td>
                            <td className="py-2.5 px-4 text-[#5C5850]">{isTa ? k.meaningTa : k.meaningEn}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {tradition === 'western' && (
              <div className="space-y-6">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#1B1A17]">
                    {isTa ? 'மேற்கத்திய சாயன ஜோதிடம் (Tropical)' : 'Western Tropical Astrology'}
                  </h2>
                  <p className="text-sm text-[#5C5850] mt-1">
                    {isTa
                      ? `அயனாம்சம் (+${activeChart.ayanamsaDegrees.toFixed(2)}°) கூட்டப்பட்டு கணிக்கப்பட்ட சாயன ராசிகள்.`
                      : `Calculated in the seasonal Tropical zodiac (Sidereal + ${activeChart.ayanamsaDegrees.toFixed(2)}° Ayanamsa).`}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <MetricBox label="Sun Sign (Core Self)" value={western.sunSign} />
                  <MetricBox label="Moon Sign (Emotions)" value={western.moonSign} />
                  <MetricBox label="Rising / Ascendant" value={western.risingSign} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-[#1B1A17]">
                      {isTa ? 'பஞ்சபூத சமநிலை (4 Elements)' : 'Elemental Balance (7 Classical Planets)'}
                    </h3>
                    {(['Fire', 'Earth', 'Air', 'Water'] as const).map((el) => (
                      <div key={el} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-medium text-[#5C5850]">{el}</span>
                          <span className="font-mono tabular-nums font-semibold">{western.elements[el]} / 7</span>
                        </div>
                        <div className="h-2 bg-[#F3F0EA] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#9A6719] rounded-full"
                            style={{ width: `${(western.elements[el] / 7) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-[#1B1A17]">
                      {isTa ? 'முக்கிய கிரக கோணங்கள் (Aspects)' : 'Major Ptolemaic Aspects'}
                    </h3>
                    <div className="divide-y divide-[#EFECE4] border border-[#E6E1D7] rounded-xl overflow-hidden">
                      {western.aspects.map((asp, i) => (
                        <div key={i} className="px-4 py-2.5 flex items-center justify-between text-xs">
                          <span className="font-medium text-[#1B1A17]">
                            {PLANETS[asp.a].shortEn} — {PLANETS[asp.b].shortEn}
                          </span>
                          <span className="text-[#5C5850]">{asp.aspect}</span>
                          <span className="font-mono tabular-nums text-[#7B766C]">orb {asp.orb}°</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tradition === 'chinese' && (
              <div className="space-y-5">
                <h2 className="font-display text-2xl font-semibold text-[#1B1A17]">
                  {isTa ? 'சீன ராசி & BaZi மூலகம்' : 'Chinese Zodiac & BaZi Element'}
                </h2>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <MetricBox label={isTa ? 'சீன விலங்கு ராசி' : 'Zodiac Animal'} value={isTa ? `${chinese.animalTa} (${chinese.animalEn})` : chinese.animalEn} />
                  <MetricBox label={isTa ? 'மூலகம் (Element)' : 'Year Element'} value={isTa ? `${chinese.elementTa} (${chinese.elementEn})` : chinese.elementEn} />
                  <MetricBox label="Yin / Yang" value={chinese.polarity} />
                  <MetricBox label={isTa ? 'அதிர்ஷ்ட நிறம்' : 'Lucky Colour'} value={chinese.luckyColor} />
                </div>
                <p className="text-sm text-[#5C5850] leading-relaxed">
                  {isTa ? `இயல்பு: ${chinese.traitsTa}.` : `Core traits: ${chinese.traitsEn}.`}{' '}
                  {isTa
                    ? 'பிப்ரவரி 4 தொடக்க எல்லையைக் கருத்தில் கொண்டு சந்திர ஆண்டு கணக்கிடப்பட்டுள்ளது.'
                    : 'Computed using the traditional Lunar New Year early-February boundary.'}
                </p>
              </div>
            )}

            {tradition === 'thai' && (
              <div className="space-y-5">
                <h2 className="font-display text-2xl font-semibold text-[#1B1A17]">
                  {isTa ? 'தாய்லாந்து பிறப்புக் கிழமை ஜோதிடம்' : 'Thai Day-Guardian Astrology'}
                </h2>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <MetricBox label="Birth Weekday" value={thai.day} />
                  <MetricBox label="Guardian Deity" value={thai.guardian} />
                  <MetricBox label="Auspicious Colour" value={thai.color} />
                  <MetricBox label="Benefic Direction" value={thai.dir} />
                </div>
                <p className="text-sm text-[#5C5850]">
                  {isTa
                    ? 'தாய்லாந்து பாரம்பரியத்தில் பிறந்த கிழமைக்குரிய கிரகக் காவலரும், அதிர்ஷ்ட நிறமும், திசையும் முதன்மையாகப் பார்க்கப்படுகின்றன.'
                    : 'Thai Hora astrology emphasizes the weekday ruling deity, matching robe/amulet colour, and auspicious compass direction for weekly harmony.'}
                </p>
              </div>
            )}

            {tradition === 'hellenistic' && (
              <div className="space-y-5">
                <h2 className="font-display text-2xl font-semibold text-[#1B1A17]">
                  {isTa ? 'கிரேக்க / பாரசீக பகல்–இரவு பிரிவு (Sect)' : 'Hellenistic & Persian Sect Analysis'}
                </h2>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <MetricBox label="Chart Sect" value={isTa ? hellenistic.sectTa : hellenistic.sect} />
                  <MetricBox label="Sect Benefic" value={hellenistic.sectBenefic} />
                  <MetricBox label="Sect Malefic" value={hellenistic.sectMalefic} />
                  <MetricBox label="Chart Ruler" value={hellenistic.chartRuler} />
                </div>
                <div className="bg-[#FAF9F6] border border-[#E6E1D7] rounded-xl p-4 text-sm text-[#5C5850]">
                  <span className="font-semibold text-[#1B1A17]">
                    {isTa ? 'குண இயல்பு (Temperament): ' : 'Classical Temperament: '}
                  </span>
                  {hellenistic.temperament}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* PREDICTION SYSTEMS */}
      {subTab === 'predictions' && (
        <section className="space-y-8">
          {/* Tarabala + Numerology Triad + Lal Kitab Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="bg-white border border-[#E6E1D7] rounded-2xl p-6 space-y-3">
              <p className="text-xs font-medium text-[#7B766C]">
                {isTa ? 'இன்றைய தாரா பலன் & சந்திராஷ்டமம்' : 'Daily Tarabala & Chandrabala'}
              </p>
              <p className={`font-display text-2xl font-semibold ${tarabala.auspicious ? 'text-[#1F6B48]' : 'text-[#9E2A2B]'}`}>
                {isTa ? tarabala.nameTa : tarabala.nameEn}
                <span className="ml-2 text-xs font-mono tabular-nums text-[#7B766C]">(#{tarabala.count}/27)</span>
              </p>
              <p className="text-xs text-[#5C5850] leading-relaxed">{tarabala.note}</p>
              <p className={`text-xs font-semibold pt-2 border-t border-[#EFECE4] ${isChandrashtamam ? 'text-[#9E2A2B]' : 'text-[#1F6B48]'}`}>
                {isChandrashtamam
                  ? isTa
                    ? 'இன்று சந்திராஷ்டமம் — அமைதியாகச் செயல்படவும்.'
                    : 'Chandrashtamam active today — avoid major launches.'
                  : isTa
                  ? 'சந்திராஷ்டமம் இல்லை — சாதகமான நாள்.'
                  : 'No Chandrashtamam — steady lunar flow today.'}
              </p>
            </div>

            <div className="bg-white border border-[#E6E1D7] rounded-2xl p-6 space-y-3">
              <p className="text-xs font-medium text-[#7B766C]">
                {isTa ? 'எண் கணித முக்கோணம் (Pythagorean)' : 'Pythagorean Numerology Triad'}
              </p>
              <div className="grid grid-cols-3 gap-2 pt-1">
                <div className="bg-[#FAF9F6] border border-[#E6E1D7] rounded-xl p-3 text-center">
                  <span className="block text-2xl font-mono font-semibold text-[#9E2A2B]">{numerology.lifePath}</span>
                  <span className="text-[11px] text-[#7B766C]">Life Path</span>
                </div>
                <div className="bg-[#FAF9F6] border border-[#E6E1D7] rounded-xl p-3 text-center">
                  <span className="block text-2xl font-mono font-semibold text-[#1B1A17]">{numerology.expression}</span>
                  <span className="text-[11px] text-[#7B766C]">Destiny</span>
                </div>
                <div className="bg-[#FAF9F6] border border-[#E6E1D7] rounded-xl p-3 text-center">
                  <span className="block text-2xl font-mono font-semibold text-[#9A6719]">{numerology.soulUrge}</span>
                  <span className="text-[11px] text-[#7B766C]">Soul Urge</span>
                </div>
              </div>
              <p className="text-xs text-[#5C5850]">
                {isTa
                  ? 'பிறந்த தேதி மற்றும் பெயர் எழுத்துக்களின் அடிப்படையில் கணிக்கப்பட்டது.'
                  : 'Calculated from your full name and birth date including Master Numbers 11/22/33.'}
              </p>
            </div>

            <div className="bg-white border border-[#E6E1D7] rounded-2xl p-6 space-y-3">
              <p className="text-xs font-medium text-[#7B766C]">
                {isTa ? 'லால் கிதாப் எளிய பரிகாரம்' : 'Lal Kitab House-Based Remedy'}
              </p>
              <p className="font-display text-lg font-semibold text-[#1B1A17]">
                {isTa
                  ? `${PLANETS[activeMdLord].tamilName} · வீடு ${activeMdHouse}`
                  : `Active Dasa Lord ${PLANETS[activeMdLord].en} · House ${activeMdHouse}`}
              </p>
              <p className="text-xs text-[#5C5850] leading-relaxed">
                {isTa ? LAL_KITAB_REMEDIES[activeMdHouse].ta : LAL_KITAB_REMEDIES[activeMdHouse].en}
              </p>
            </div>
          </div>

          {/* KP Sub-Lord Table */}
          <div className="bg-white border border-[#E6E1D7] rounded-2xl overflow-x-auto">
            <div className="px-6 py-4 border-b border-[#E6E1D7]">
              <h2 className="font-display text-xl font-semibold text-[#1B1A17]">
                {isTa
                  ? 'KP (கிருஷ்ணமூர்த்தி பத்ததி) நட்சத்திர & உப-அதிபதி அட்டவணை'
                  : 'KP (Krishnamurti Paddhati) Sign, Star & Sub-Lord Table'}
              </h2>
              <p className="text-xs text-[#7B766C] mt-0.5">
                {isTa
                  ? 'ஒவ்வொரு கிரகமும் நின்ற நட்சத்திர மற்றும் உப-அதிபதி மூலம் துல்லியமான நிகழ்வு நேரம் கணிக்கப்படுகிறது.'
                  : 'Exact Vimsottari proportional subdivision inside each 13°20′ Nakshatra.'}
              </p>
            </div>
            <table className="w-full text-left text-sm min-w-[560px]">
              <thead className="bg-[#FAF9F6] border-b border-[#E6E1D7] text-xs font-medium text-[#7B766C]">
                <tr>
                  <th className="py-3 px-5">{isTa ? 'கிரகம்' : 'Body'}</th>
                  <th className="py-3 px-3">{isTa ? 'நிரயன பாகை' : 'Sidereal Deg'}</th>
                  <th className="py-3 px-3">{isTa ? 'ராசி அதிபதி' : 'Sign Lord'}</th>
                  <th className="py-3 px-3">{isTa ? 'நட்சத்திர அதிபதி' : 'Star Lord'}</th>
                  <th className="py-3 px-5">{isTa ? 'உப-அதிபதி (Sub-Lord)' : 'Sub-Lord'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE4]">
                {kpRows.map((row) => (
                  <tr key={row.body} className="hover:bg-[#FAF9F6]/60">
                    <td className="py-3 px-5 font-semibold" style={{ color: PLANETS[row.body].color }}>
                      {isTa ? PLANETS[row.body].tamilName : PLANETS[row.body].en}
                    </td>
                    <td className="py-3 px-3 font-mono tabular-nums text-xs">
                      {row.siderealLon.toFixed(2)}°
                    </td>
                    <td className="py-3 px-3 text-[#5C5850]">
                      {isTa ? PLANETS[row.signLord].tamilName : PLANETS[row.signLord].en}
                    </td>
                    <td className="py-3 px-3 text-[#1B1A17] font-medium">
                      {isTa ? PLANETS[row.starLord].tamilName : PLANETS[row.starLord].en}
                    </td>
                    <td className="py-3 px-5 font-semibold text-[#9E2A2B]">
                      {isTa ? PLANETS[row.subLord].tamilName : PLANETS[row.subLord].en}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* YOUTUBE & SOURCE-GROUNDED RESEARCH */}
      {subTab === 'research' && (
        <section className="space-y-6">
          <div className="bg-white border border-[#E6E1D7] rounded-2xl p-6 sm:p-8 space-y-5">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#1B1A17]">
                {isTa
                  ? 'YouTube & ஜோதிட ஆதாரத் தொகுப்பு ஆய்வு'
                  : 'YouTube & Web-Grounded Prediction Synthesizer'}
              </h2>
              <p className="text-sm text-[#5C5850] mt-1">
                {isTa
                  ? 'பிரபல ஜோதிட வீடியோக்கள், பஞ்சாங்க கட்டுரைகள் மற்றும் பல்வேறு கணிப்பு முறைகளைத் தேடி சுருக்கமான ஆய்வு அறிக்கை பெறுங்கள்.'
                  : 'Search and synthesize consensus views from classical astrology sources, YouTube astrologer analyses, and transit articles tailored to your Rasi and Nakshatra.'}
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void runResearch(query);
              }}
              className="flex flex-col sm:flex-row gap-3"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#7B766C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={
                    isTa
                      ? 'எ.கா: குருப் பெயர்ச்சி 2027, KP முறை, வாஸ்து பரிகாரம்...'
                      : 'Ask any astrology system, transit, or YouTube prediction topic...'
                  }
                  className="w-full min-h-[46px] pl-10 pr-4 text-sm bg-[#FAF9F6] border border-[#D3CCBE] rounded-xl"
                />
              </div>
              <button
                type="submit"
                disabled={researchLoading || !query.trim()}
                className="min-h-[46px] px-6 text-sm font-semibold bg-[#9E2A2B] text-white rounded-xl hover:bg-[#7D1E1F] inline-flex items-center justify-center gap-2 disabled:opacity-60 whitespace-nowrap"
              >
                {researchLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                {isTa ? 'ஆய்வு செய்' : 'Synthesize Sources'}
              </button>
            </form>

            <div className="flex flex-wrap gap-2">
              {RESEARCH_TOPICS.map((t) => (
                <button
                  key={t.q}
                  type="button"
                  onClick={() => void runResearch(t.q)}
                  className="px-3 py-2 text-xs font-medium bg-[#F3F0EA] text-[#1B1A17] rounded-lg hover:bg-[#E6E1D7] transition-colors"
                >
                  {isTa ? t.labelTa : t.labelEn}
                </button>
              ))}
            </div>

            {researchError && (
              <div className="px-4 py-3 rounded-xl border border-[#9E2A2B]/30 bg-[#9E2A2B]/[0.05] text-sm text-[#9E2A2B]">
                {researchError}
              </div>
            )}

            {researchResult && (
              <div className="pt-4 border-t border-[#E6E1D7] space-y-4">
                <div className="bg-[#FAF7F1] border border-[#D3CCBE] rounded-xl p-5 text-sm text-[#1B1A17] leading-relaxed whitespace-pre-line">
                  {researchResult.summary}
                </div>

                {researchResult.sources.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#7B766C]">
                      {isTa ? 'ஆதார இணைப்புகள்' : 'Referenced Sources'}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {researchResult.sources.map((src, i) => (
                        <a
                          key={i}
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-3 rounded-xl border border-[#E6E1D7] bg-white hover:bg-[#FAF9F6] flex items-center justify-between gap-3 text-xs font-medium text-[#1B1A17]"
                        >
                          <span className="truncate">{src.title || src.url}</span>
                          <ExternalLink className="w-3.5 h-3.5 text-[#9E2A2B] shrink-0" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-2">
                  <a
                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(query || 'Tamil Vedic astrology 2027 transit')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#9E2A2B] hover:underline"
                  >
                    <Youtube className="w-4 h-4" />
                    {isTa ? 'YouTube-இல் தொடர்புடைய வீடியோக்களைக் காண →' : 'Explore matching videos on YouTube →'}
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Curated References, YouTube Channels & Study Library */}
          <div className="bg-white border border-[#E6E1D7] rounded-2xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E6E1D7] pb-5">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#1B1A17]">
                  {isTa
                    ? 'YouTube சேனல்கள், நூல்கள் & ஆய்வு ஆதாரத் தொகுப்பு'
                    : 'Curated YouTube Channels, Books & Reference Library'}
                </h3>
                <p className="text-sm text-[#5C5850] mt-1">
                  {isTa
                    ? `${ASTRO_RESOURCES.length} சரிபார்க்கப்பட்ட தமிழ், KP, வாஸ்து, சமஸ்கிருதம், மேற்கத்திய, சீன & தாய்லாந்து ஆதாரங்கள்.`
                    : `${ASTRO_RESOURCES.length} verified links spanning Tamil, KP, Vastu, Sanskrit/Hindi, Western, Hellenistic, Chinese, Thai & Ephemeris classics.`}
                </p>
              </div>
              <div className="relative w-full lg:w-72">
                <Search className="w-4 h-4 text-[#7B766C] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={resourceSearch}
                  onChange={(e) => setResourceSearch(e.target.value)}
                  placeholder={isTa ? 'ஆதாரம் தேடவும்...' : 'Filter channels, books, sites...'}
                  className="w-full min-h-[42px] pl-9 pr-3 text-xs sm:text-sm bg-[#FAF9F6] border border-[#D3CCBE] rounded-lg"
                />
              </div>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {RESOURCE_CATEGORIES.map((cat) => (
                <button
                  type="button"
                  key={cat.key}
                  onClick={() => setResourceCategory(cat.key)}
                  className={`min-h-[38px] px-3.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                    resourceCategory === cat.key
                      ? 'bg-[#1B1A17] text-white'
                      : 'bg-[#F3F0EA] text-[#5C5850] hover:text-[#1B1A17]'
                  }`}
                >
                  {isTa ? cat.ta : cat.en}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredResources.map((item) => {
                const isVideo = item.kind === 'youtube' || item.kind === 'playlist';
                const kindLabel =
                  item.kind === 'youtube'
                    ? isTa ? 'YouTube சேனல்' : 'YouTube Channel'
                    : item.kind === 'playlist'
                    ? isTa ? 'YouTube தொகுப்பு' : 'YouTube Series'
                    : item.kind === 'book'
                    ? isTa ? 'மூல நூல்' : 'Classic Text'
                    : item.kind === 'library'
                    ? isTa ? 'ஆய்வு நூலகம்' : 'Digital Library'
                    : item.kind === 'software'
                    ? isTa ? 'கணிப்பு மென்பொருள்' : 'Ephemeris Engine'
                    : isTa ? 'இணையதளம்' : 'Reference Portal';

                return (
                  <a
                    key={item.id}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group p-5 rounded-xl border border-[#E6E1D7] bg-[#FAF9F6]/60 hover:bg-white hover:border-[#9A6719] transition-colors flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-medium">
                        <span className={isVideo ? 'text-[#9E2A2B] inline-flex items-center gap-1' : 'text-[#9A6719]'}>
                          {isVideo && <Youtube className="w-3.5 h-3.5 shrink-0" />}
                          {kindLabel}
                        </span>
                        <span className="font-mono text-[#7B766C]">{item.langTag}</span>
                      </div>
                      <h4 className="text-sm sm:text-base font-semibold text-[#1B1A17] group-hover:text-[#9E2A2B] transition-colors leading-snug">
                        {isTa ? item.titleTa : item.titleEn}
                      </h4>
                      <p className="text-xs text-[#5C5850] leading-relaxed">
                        {isTa ? item.descTa : item.descEn}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#EFECE4] text-xs">
                      <span className="text-[#7B766C] truncate">{item.authorEn}</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#1B1A17] group-hover:text-[#9E2A2B] shrink-0">
                        {isTa ? 'திற' : 'Open'}
                        <ExternalLink className="w-3 h-3" />
                      </span>
                    </div>
                  </a>
                );
              })}
            </div>

            {filteredResources.length === 0 && (
              <p className="text-sm text-[#7B766C] text-center py-6">
                {isTa ? 'தேடலுக்குப் பொருந்தும் ஆதாரங்கள் இல்லை.' : 'No resources match that filter yet.'}
              </p>
            )}
          </div>
        </section>
      )}

      {/* ALL JATHAGAM FRAMEWORKS IMAGE & VIDEO GUIDE */}
      {subTab === 'frameworks' && (
        <JathagamFrameworkExplainer lang={lang} activeChart={activeChart} />
      )}

      {/* EMBEDDED ACADEMY */}
      {subTab === 'academy' && <AcademyTab lang={lang} activeChart={activeChart} />}
    </div>
  );
}

function MetricBox({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="bg-[#FAF9F6] border border-[#E6E1D7] rounded-xl p-4">
      <p className="text-[11px] font-medium text-[#7B766C]">{label}</p>
      <p className={`mt-1 text-sm sm:text-base font-semibold text-[#1B1A17] ${mono ? 'font-mono tabular-nums' : ''}`}>
        {value}
      </p>
    </div>
  );
}
