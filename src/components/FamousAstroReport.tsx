import { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  Clock,
  Compass,
  FileCheck2,
  GanttChartSquare,
  Globe,
  Heart,
  Layers,
  MapPin,
  Pause,
  Printer,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Tv,
  Users,
  Volume2,
} from 'lucide-react';
import { NAKSHATRAS, PLANETS, RASIS } from '../data/constants';
import {
  DIGNITY_MULTI,
  NAKSHATRA_MULTI,
  PLANET_MULTI,
  RASI_MULTI,
  REPORT_UI,
  SPEECH_LOCALES,
} from '../data/i18n';
import {
  computeAll12Bhavas,
  computeElementAndModality,
  detectClassicalYogas,
  generateTop10AstroWebsiteAnalyses,
  getCurrentMahadasa,
} from '../data/top10AstroSites';
import { formatDegrees, formatTob12 } from '../engine/ephemeris';
import { JathagamProjectMatrix } from './JathagamProjectMatrix';
import { SouthIndianChart } from './SouthIndianChart';
import { Top50QuestionsGantt } from './Top50QuestionsGantt';
import { TrendingAstrologersHub } from './TrendingAstrologersHub';
import type { CalculatedChart, Language } from '../types/astro';

export type ReportSectionKey =
  | 'all'
  | 'foundations'
  | 'bhavas'
  | 'yogas'
  | 'top10'
  | 'top50'
  | 'roadmap'
  | 'experts';

interface FamousAstroReportProps {
  chart: CalculatedChart;
  lang: Language;
  onOpenAdvancedSearch?: () => void;
  activeSection?: ReportSectionKey;
  onChangeSection?: (s: ReportSectionKey) => void;
  top50SearchQuery?: string;
}

export function FamousAstroReport({
  chart,
  lang,
  onOpenAdvancedSearch,
  activeSection: controlledSection,
  onChangeSection,
  top50SearchQuery = '',
}: FamousAstroReportProps) {
  const isTa = lang === 'ta';
  const [internalSection, setInternalSection] = useState<ReportSectionKey>('all');
  const section = controlledSection ?? internalSection;
  const setSection = (s: ReportSectionKey) => {
    setInternalSection(s);
    onChangeSection?.(s);
  };
  const [isSpeaking, setIsSpeaking] = useState(false);

  const lagnaRasi = RASIS[chart.lagna.rasiIndex];
  const moonRasi = RASIS[chart.moonRasiIndex];
  const lagnaLord = PLANETS[lagnaRasi.lord];
  const moonNak = NAKSHATRAS[chart.moonNakshatraIndex];
  const { md, bh } = useMemo(() => getCurrentMahadasa(chart), [chart]);
  const savTotal = useMemo(
    () => chart.ashtakavarga.totals.reduce((a, b) => a + b, 0),
    [chart.ashtakavarga.totals]
  );
  const { elements, modalities } = useMemo(() => computeElementAndModality(chart), [chart]);
  const bhavas = useMemo(() => computeAll12Bhavas(chart, lang), [chart, lang]);
  const yogas = useMemo(() => detectClassicalYogas(chart), [chart]);
  const top10Sites = useMemo(
    () => generateTop10AstroWebsiteAnalyses(chart, lang),
    [chart, lang]
  );

  const h2 = chart.planets.find((p) => p.bhavaIndex === 1);
  const avgPortalScore = useMemo(
    () => Math.round(top10Sites.reduce((acc, s) => acc + s.score, 0) / top10Sites.length),
    [top10Sites]
  );

  const allPositions = [chart.lagna, ...chart.planets];

  // 12-Hour formatted birth time with AM/PM
  const formattedTob12 = useMemo(() => formatTob12(chart.profile.tob), [chart.profile.tob]);

  const handleToggleVoice = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const text = isTa
      ? `${chart.profile.name} முழு ஜாதக அறிக்கை. பிறந்த நேரம் ${formattedTob12}. லக்னம் ${RASI_MULTI.ta[chart.lagna.rasiIndex]}. ராசி ${RASI_MULTI.ta[chart.moonRasiIndex]}. நட்சத்திரம் ${NAKSHATRA_MULTI.ta[chart.moonNakshatraIndex]} பாதம் ${chart.moonPada}. நடப்பு மகாதிசை ${PLANET_MULTI[md.lord].ta}, புத்தி ${PLANET_MULTI[bh.lord].ta}. சிறந்த 10 ஜோதிட தளங்களின் சராசரி பலம் ${avgPortalScore} சதவீதம்.`
      : `Comprehensive birth chart report for ${chart.profile.name}, born at ${formattedTob12}. Lagna is ${RASI_MULTI.en[chart.lagna.rasiIndex]}. Moon Rasi is ${RASI_MULTI.en[chart.moonRasiIndex]}, Nakshatra ${NAKSHATRA_MULTI.en[chart.moonNakshatraIndex]} Pada ${chart.moonPada}. Active period is ${PLANET_MULTI[md.lord].en} Mahadasa and ${PLANET_MULTI[bh.lord].en} Bhukti. Average Top 10 Astrology Portal score is ${avgPortalScore} out of 100.`;

    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = SPEECH_LOCALES[lang] || 'en-IN';
    utter.rate = 0.98;
    utter.onend = () => setIsSpeaking(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
    setIsSpeaking(true);
  };

  const show = (key: Exclude<ReportSectionKey, 'all'>) =>
    section === 'all' || section === key;

  return (
    <div className="space-y-8">
      {/* Executive Header & Profile Overview Banner */}
      <section className="bg-white border border-[#DADCE0] rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5 border-b border-[#E8EAED] pb-6">
          <div className="space-y-2 min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1A73E8]">
              <Award className="w-4 h-4 shrink-0" />
              <span>{REPORT_UI.bannerKicker[lang]}</span>
              <span aria-hidden="true" className="text-[#BDC1C6]">·</span>
              <span className="text-[#5F6368] font-normal">
                {isTa ? '12-மணி நேர வடிவம் & துல்லிய கணிதம்' : '12-Hour Sidereal & Vedic Computation'}
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1B1A17] tracking-tight text-balance">
              {chart.profile.name} — {REPORT_UI.comprehensiveTitle[lang]}
            </h1>

            {/* Unboxed Metadata Line with 12h Time and Geographic Coordinates */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-[#5F6368] font-mono tabular-nums">
              <span className="inline-flex items-center gap-1 text-[#202124] font-medium font-sans">
                <Calendar className="w-3.5 h-3.5 text-[#1A73E8]" />
                {chart.profile.dob}
              </span>
              <span aria-hidden="true" className="text-[#BDC1C6]">·</span>
              <span className="inline-flex items-center gap-1 text-[#1A73E8] font-semibold">
                <Clock className="w-3.5 h-3.5 text-[#1A73E8]" />
                {formattedTob12}
              </span>
              <span aria-hidden="true" className="text-[#BDC1C6]">·</span>
              <span className="inline-flex items-center gap-1 font-sans text-[#3C4043]">
                <MapPin className="w-3.5 h-3.5 text-[#5F6368]" />
                {chart.profile.place} ({chart.profile.lat.toFixed(2)}°N, {chart.profile.lon.toFixed(2)}°E)
              </span>
              <span aria-hidden="true" className="text-[#BDC1C6]">·</span>
              <span className="text-[#5F6368]">
                {chart.ayanamsaSystem.toUpperCase()} ({chart.ayanamsaDegrees.toFixed(2)}°) · {chart.nodeType} node
              </span>
            </div>

            {/* Executive Quick Stats Strip */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#3C4043] pt-1">
              <span className="font-semibold text-[#1A73E8]">
                Top 10 Benchmark: {avgPortalScore}/100
              </span>
              <span aria-hidden="true" className="text-[#BDC1C6]">·</span>
              <span className={chart.chevvaiDosham.hasDosham ? 'text-[#C5221F] font-semibold' : 'text-[#137333] font-semibold'}>
                {chart.chevvaiDosham.hasDosham
                  ? isTa ? 'செவ்வாய் தோஷம் உண்டு' : 'Chevvai Dosham Active'
                  : isTa ? 'சுத்த ஜாதகம்' : 'Suddha Jathagam (Clear)'}
              </span>
              <span aria-hidden="true" className="text-[#BDC1C6]">·</span>
              <span>
                {PLANET_MULTI[md.lord][lang]}–{PLANET_MULTI[bh.lord][lang]} ({bh.score}/100)
              </span>
              <span aria-hidden="true" className="text-[#BDC1C6]">·</span>
              <span className="font-mono tabular-nums">
                SAV: {savTotal} bindus
              </span>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">
            {onOpenAdvancedSearch && (
              <button
                type="button"
                onClick={onOpenAdvancedSearch}
                className="min-h-[40px] px-3.5 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] hover:bg-[#E8EAED] text-[#202124] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                title="Search across 50 questions, Yogas, Bhavas, and Astrologers"
              >
                <Search className="w-3.5 h-3.5 text-[#1A73E8]" />
                Advanced Search
              </button>
            )}
            <button
              type="button"
              onClick={handleToggleVoice}
              className={`min-h-[40px] px-3.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                isSpeaking
                  ? 'bg-[#C5221F] border-[#C5221F] text-white shadow-sm'
                  : 'bg-white border-[#DADCE0] text-[#202124] hover:bg-[#F8F9FA]'
              }`}
            >
              {isSpeaking ? <Pause className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-[#1A73E8]" />}
              {isSpeaking ? REPORT_UI.stopVoiceBtn[lang] : REPORT_UI.voiceBtn[lang]}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[40px] px-3.5 rounded-lg bg-[#1A73E8] hover:bg-[#1557B0] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shadow-sm transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              {REPORT_UI.printBtn[lang]}
            </button>
          </div>
        </div>

        {/* Section Filter / Segmented Jump Bar */}
        <nav className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 no-print" aria-label="Birth chart report sections">
          {([
            ['all', 'Full Report (All Sections)', Layers],
            ['foundations', REPORT_UI.tabFoundations[lang], Sparkles],
            ['bhavas', REPORT_UI.tabPlanetsBhavas[lang], BookOpen],
            ['yogas', REPORT_UI.tabYogasDosha[lang], Heart],
            ['top10', REPORT_UI.tabTop10[lang], Globe],
            ['top50', REPORT_UI.tabTop50[lang], GanttChartSquare],
            ['roadmap', REPORT_UI.tabRoadmap[lang], Shield],
            ['experts', 'Astrologers, Forums & Quiz', Tv],
          ] as const).map(([key, label, Icon]) => (
            <button
              type="button"
              key={key}
              onClick={() => setSection(key)}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors ${
                section === key
                  ? 'bg-[#1A73E8] text-white font-semibold shadow-sm'
                  : 'bg-[#F8F9FA] border border-[#DADCE0] text-[#3C4043] hover:bg-[#E8EAED]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </nav>

        {/* SECTION 1: Foundations, Elemental Balance & Charts */}
        {show('foundations') && (
          <div className="space-y-6 pt-1">
            {/* 4 Essential Core Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-xl border border-[#DADCE0] bg-[#F8F9FA] p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#1A73E8]">
                    {isTa ? 'லக்னம் & அதிபதி' : 'Lagna & Lord'}
                  </span>
                  <Compass className="w-3.5 h-3.5 text-[#1A73E8]" />
                </div>
                <p className="text-base font-bold text-[#202124]">
                  {RASI_MULTI[lang][chart.lagna.rasiIndex]}
                </p>
                <p className="text-xs font-mono tabular-nums text-[#3C4043]">
                  {formatDegrees(chart.lagna.degreeInRasi)} ({lagnaLord.en})
                </p>
                <p className="text-[11px] text-[#5F6368] pt-0.5">
                  Navamsa: {RASI_MULTI[lang][chart.lagna.navamsaIndex]}
                </p>
              </div>

              <div className="rounded-xl border border-[#DADCE0] bg-[#F8F9FA] p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#137333]">
                    {isTa ? 'ராசி & நட்சத்திரம்' : 'Janma Rasi & Star'}
                  </span>
                  <Star className="w-3.5 h-3.5 text-[#137333]" />
                </div>
                <p className="text-base font-bold text-[#202124]">
                  {RASI_MULTI[lang][chart.moonRasiIndex]}
                </p>
                <p className="text-xs text-[#3C4043]">
                  {NAKSHATRA_MULTI[lang][chart.moonNakshatraIndex]} · Pada {chart.moonPada}
                </p>
                <p className="text-[11px] text-[#5F6368] pt-0.5">
                  Ganam: {moonNak.ganam} · Rajju: {moonNak.rajju}
                </p>
              </div>

              <div className="rounded-xl border border-[#DADCE0] bg-[#F8F9FA] p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#B06000]">
                    {isTa ? 'திசை இருப்பு & காலம்' : 'Dasa Balance & Phase'}
                  </span>
                  <Clock className="w-3.5 h-3.5 text-[#B06000]" />
                </div>
                <p className="text-base font-bold text-[#202124]">
                  {PLANET_MULTI[chart.dasaBalance.lord][lang]}
                </p>
                <p className="text-xs font-mono tabular-nums text-[#3C4043]">
                  {chart.dasaBalance.years}y {chart.dasaBalance.months}m {chart.dasaBalance.days}d at birth
                </p>
                <p className="text-[11px] text-[#5F6368] pt-0.5">
                  Now: {PLANET_MULTI[md.lord][lang]}–{PLANET_MULTI[bh.lord][lang]}
                </p>
              </div>

              <div className="rounded-xl border border-[#DADCE0] bg-[#F8F9FA] p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#5F6368]">
                    {isTa ? 'தத்துவம் & சமநிலை' : 'Elements & Modality'}
                  </span>
                  <Sparkles className="w-3.5 h-3.5 text-[#5F6368]" />
                </div>
                <p className="text-sm font-semibold text-[#202124] font-mono tabular-nums">
                  Fire:{elements.fire} · Earth:{elements.earth}
                </p>
                <p className="text-xs font-mono tabular-nums text-[#3C4043]">
                  Air:{elements.air} · Water:{elements.water}
                </p>
                <p className="text-[11px] text-[#5F6368] font-mono tabular-nums pt-0.5">
                  Chara:{modalities.movable} · Sthira:{modalities.fixed} · Ubhaya:{modalities.dual}
                </p>
              </div>
            </div>

            {/* Side-by-side D-1 Rasi & D-9 Navamsa Traditional Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <p className="text-xs font-semibold text-[#202124]">
                    {isTa ? 'ராசி கட்டம் (D-1 Rasi Chart)' : `D-1 Rasi Chart (${RASI_MULTI[lang][chart.lagna.rasiIndex]} Lagna)`}
                  </p>
                  <span className="text-[11px] text-[#5F6368] font-mono tabular-nums">
                    Lagna {formatDegrees(chart.lagna.degreeInRasi)}
                  </span>
                </div>
                <SouthIndianChart chart={chart} mode="rasi" lang={lang} />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <p className="text-xs font-semibold text-[#202124]">
                    {isTa ? 'நவாம்ச கட்டம் (D-9 Navamsa Chart)' : `D-9 Navamsa Chart (${RASI_MULTI[lang][chart.lagna.navamsaIndex]} Navamsa Lagna)`}
                  </p>
                  <span className="text-[11px] text-[#5F6368]">
                    Dharmic & Spousal Potency
                  </span>
                </div>
                <SouthIndianChart chart={chart} mode="navamsa" lang={lang} />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* SECTION 2: Complete 10-Graha Table & All 12 Bhavas Analysis */}
      {show('bhavas') && (
        <section className="bg-white border border-[#DADCE0] rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="border-b border-[#E8EAED] pb-4">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1B1A17]">
              {REPORT_UI.tabPlanetsBhavas[lang]}
            </h2>
            <p className="text-xs sm:text-sm text-[#5F6368] mt-1">
              Sidereal planetary coordinates, Navamsa (D-9) harmonics, combustion/retrograde indicators, SAV bindus, and comprehensive 12-house meanings.
            </p>
          </div>

          {/* Graha Positions Table */}
          <div className="overflow-x-auto border border-[#DADCE0] rounded-xl shadow-xs">
            <table className="w-full text-left text-xs sm:text-sm min-w-[740px]">
              <thead>
                <tr className="bg-[#F8F9FA] border-b border-[#DADCE0] text-[11px] font-semibold text-[#5F6368]">
                  <th className="py-3 px-4">Graha</th>
                  <th className="py-3 px-3">D-1 Rasi</th>
                  <th className="py-3 px-3">Degree</th>
                  <th className="py-3 px-3">Nakshatra (Pada)</th>
                  <th className="py-3 px-3">D-9 Navamsa</th>
                  <th className="py-3 px-3">Dignity</th>
                  <th className="py-3 px-3 text-center">House</th>
                  <th className="py-3 px-4 text-right">SAV Bindus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EAED]">
                {allPositions.map((pos) => {
                  const meta = PLANETS[pos.key];
                  const bindus = chart.ashtakavarga.totals[pos.rasiIndex];
                  return (
                    <tr key={pos.key} className="hover:bg-[#F8F9FA]/70 transition-colors">
                      <td className="py-2.5 px-4 font-semibold inline-flex items-center gap-1.5" style={{ color: meta.color }}>
                        <span>{PLANET_MULTI[pos.key][lang]}</span>
                        {pos.isRetrograde && (
                          <span className="text-[10px] text-[#C5221F] font-mono font-semibold" title="Vakra / Retrograde">
                            (R)
                          </span>
                        )}
                        {pos.isCombust && (
                          <span className="text-[10px] text-[#B06000] font-mono font-semibold" title="Asthamana / Combust">
                            (C)
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-[#202124]">{RASI_MULTI[lang][pos.rasiIndex]}</td>
                      <td className="py-2.5 px-3 font-mono tabular-nums text-[#202124]">{formatDegrees(pos.degreeInRasi)}</td>
                      <td className="py-2.5 px-3 text-[#5F6368]">
                        {NAKSHATRA_MULTI[lang][pos.nakshatraIndex]} ({pos.pada})
                      </td>
                      <td className="py-2.5 px-3 text-[#3C4043]">{RASI_MULTI[lang][pos.navamsaIndex]}</td>
                      <td className="py-2.5 px-3 text-[#5F6368]">
                        {pos.key === 'lagna' ? '—' : DIGNITY_MULTI[pos.dignity]?.[lang] || pos.dignity}
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono tabular-nums font-semibold text-[#202124]">
                        H{pos.bhavaIndex + 1}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-[#1A73E8]">
                        {bindus}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* All 12 Bhavas Detailed Cards */}
          <div className="space-y-3 pt-2">
            <h3 className="font-display text-base font-semibold text-[#1B1A17]">
              {isTa ? '12 பாவகங்களின் விரிவான விளக்கம் & பலம்' : 'Comprehensive 12 Bhava (House) Strength & Meanings'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {bhavas.map((b) => {
                const barColor =
                  b.score >= 76 ? 'bg-[#137333]' : b.score >= 60 ? 'bg-[#1A73E8]' : 'bg-[#E37400]';
                const lordName = PLANET_MULTI[b.lordKey][lang];
                const occupantsText = b.occupants.length
                  ? b.occupants.map((k) => PLANET_MULTI[k][lang]).join(', ')
                  : isTa ? 'கிரகங்கள் இல்லை (சுப பார்வை)' : 'None (Lord / aspect influence)';

                return (
                  <div key={b.houseNumber} className="rounded-xl border border-[#E8EAED] bg-[#F8F9FA] p-4 space-y-2.5 hover:border-[#DADCE0] transition-colors">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-semibold text-[#1A73E8] uppercase tracking-wider">
                          House {b.houseNumber} · {RASI_MULTI[lang][b.rasiIndex]}
                        </span>
                        <h4 className="text-xs sm:text-sm font-semibold text-[#202124] leading-snug">
                          {isTa ? b.themeTa : b.themeEn}
                        </h4>
                      </div>
                      <span className="font-mono tabular-nums text-xs font-semibold text-[#1A73E8] shrink-0">
                        {b.score}%
                      </span>
                    </div>

                    <div className="w-full h-1.5 bg-[#E8EAED] rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${barColor}`} style={{ width: `${b.score}%` }} />
                    </div>

                    <div className="text-[11px] text-[#5F6368] font-mono tabular-nums space-y-0.5">
                      <p>
                        Lord: <span className="text-[#202124] font-medium">{lordName}</span> in H{b.lordHouse} ({b.lordDignity})
                      </p>
                      <p>
                        Occupants: <span className="text-[#202124]">{occupantsText}</span> · SAV: <span className="font-semibold text-[#1A73E8]">{b.savBindus}</span>
                      </p>
                    </div>

                    <p className="text-xs text-[#5F6368] leading-relaxed pt-1 border-t border-[#E8EAED]">
                      {isTa ? b.meaningTa : b.meaningEn}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 3: Classical Yogas, Dosha Audit, Family & Marriage */}
      {show('yogas') && (
        <section className="bg-white border border-[#DADCE0] rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="border-b border-[#E8EAED] pb-4">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1B1A17] inline-flex items-center gap-2">
              <Heart className="w-5 h-5 text-[#C5221F]" />
              {REPORT_UI.tabYogasDosha[lang]}
            </h2>
            <p className="text-xs sm:text-sm text-[#5F6368] mt-1">
              Classical Raja and Dhana Yogas, Pancha Mahapurusha Yogas, Chevvai and Naga Dosha audits, Sade Sati phases, and marriage/family lineage factors.
            </p>
          </div>

          {/* Yogas Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {yogas.map((y) => {
              const isDosha = y.category === 'dosha';
              const tone = isDosha
                ? y.active ? 'text-[#C5221F]' : 'text-[#137333]'
                : y.active ? 'text-[#137333]' : 'text-[#5F6368]';
              const planetsText = y.planetsInvolved.length
                ? y.planetsInvolved.map((p) => PLANET_MULTI[p][lang]).join(' + ')
                : '';

              return (
                <div key={y.id} className="rounded-xl border border-[#E8EAED] bg-[#F8F9FA] p-4 space-y-2 hover:border-[#DADCE0] transition-colors">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-xs sm:text-sm font-semibold text-[#202124] leading-snug">
                      {isTa ? y.nameTa : y.nameEn}
                    </h4>
                    {y.active ? (
                      <ShieldCheck className="w-4 h-4 text-[#137333] shrink-0" />
                    ) : (
                      <span className="text-[10px] text-[#5F6368] shrink-0">Inactive</span>
                    )}
                  </div>

                  <p className={`text-[11px] font-semibold ${tone}`}>
                    {isTa ? y.strengthLabelTa : y.strengthLabelEn}
                  </p>

                  {planetsText && (
                    <p className="text-[11px] text-[#1A73E8] font-medium">
                      {planetsText}
                    </p>
                  )}

                  <p className="text-xs text-[#5F6368] leading-relaxed">
                    {isTa ? y.descriptionTa : y.descriptionEn}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Family, Lineage & Marriage Compatibility Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="rounded-xl border border-[#DADCE0] bg-white p-5 space-y-2">
              <h4 className="text-sm font-semibold text-[#202124] inline-flex items-center gap-2">
                <Users className="w-4 h-4 text-[#1A73E8]" />
                {isTa ? 'குடும்பம், சொந்தங்கள் & குலவிருத்தி (2, 4, 9-ம் வீடு)' : 'Family, Relatives & Ancestral Lineage (H2, H4, H9)'}
              </h4>
              <p className="text-xs sm:text-sm text-[#5F6368] leading-relaxed">
                {isTa
                  ? `குடும்ப ஸ்தானமான 2-ம் வீடு ${h2 ? PLANET_MULTI[h2.key].ta : 'சுப பார்வை'} தாக்கத்திலும், 4-ம் வீடு தாய் மற்றும் வீட்டு சுகத்திலும், 9-ம் வீடு குலதெய்வ ஆசியிலும் அமைகிறது.`
                  : `House 2 (Family & Speech) influenced by ${h2 ? PLANETS[h2.key].en : 'chart lordship'}, House 4 (Mother & Property), and House 9 (Paternal & Kula Deivam blessings) collectively define kinship stability and generational wealth.`}
              </p>
            </div>

            <div className="rounded-xl border border-[#DADCE0] bg-white p-5 space-y-2">
              <h4 className="text-sm font-semibold text-[#202124] inline-flex items-center gap-2">
                <Heart className="w-4 h-4 text-[#C5221F]" />
                {isTa ? 'திருமண ஜாதகத் தகவல் & தோஷ ஆய்வு (7-ம் வீடு)' : 'Marriage Horoscope & Dosha Audit (H7)'}
              </h4>
              <p className="text-xs sm:text-sm text-[#5F6368] leading-relaxed">
                {isTa ? chart.chevvaiDosham.reasonTa : chart.chevvaiDosham.reasonEn}. {isTa ? chart.nagaDosham.reasonTa : chart.nagaDosham.reasonEn}. Papasamyam weight: <strong className="font-mono tabular-nums text-[#202124]">{chart.papasamyamPoints} pts</strong>.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* SECTION 4: Top 10 Astrology Websites Benchmark Analysis */}
      {show('top10') && (
        <section className="bg-white border border-[#DADCE0] rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#E8EAED] pb-4">
            <div>
              <p className="text-xs font-semibold text-[#1A73E8] inline-flex items-center gap-1.5">
                <Globe className="w-4 h-4" />
                Top 10 Global & Indian Astrology Portal Methodology Comparison
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#1B1A17] mt-1">
                {REPORT_UI.tabTop10[lang]} ({chart.profile.name})
              </h2>
            </div>
            <p className="text-xs font-mono tabular-nums text-[#3C4043]">
              Composite Benchmark: <strong className="text-[#1A73E8] text-sm">{avgPortalScore}/100</strong>
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {top10Sites.map((site) => {
              const scoreColor =
                site.score >= 76 ? 'text-[#137333]' : site.score >= 60 ? 'text-[#1A73E8]' : 'text-[#B06000]';
              const barColor =
                site.score >= 76 ? 'bg-[#137333]' : site.score >= 60 ? 'bg-[#1A73E8]' : 'bg-[#E37400]';

              return (
                <article
                  key={site.rank}
                  className="rounded-xl border border-[#DADCE0] bg-[#F8F9FA] p-5 space-y-3 flex flex-col justify-between hover:border-[#BDC1C6] transition-colors"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-display text-base font-bold text-[#202124]">
                          {String(site.rank).padStart(2, '0')}. {site.siteName}
                        </h3>
                        <p className="text-[11px] text-[#5F6368]">
                          {site.regionStyle} · {isTa ? site.focusDomainTa : site.focusDomainEn}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className={`font-mono tabular-nums text-lg font-bold ${scoreColor}`}>
                          {site.score}
                        </span>
                        <span className="block text-[10px] text-[#5F6368]">
                          {isTa ? site.gradeTa : site.gradeEn}
                        </span>
                      </div>
                    </div>

                    <div className="w-full h-1.5 bg-[#E8EAED] rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${barColor}`} style={{ width: `${site.score}%` }} />
                    </div>

                    <p className="text-xs font-mono tabular-nums text-[#202124]">
                      {site.keyMetricLabel}: <strong className="text-[#1A73E8]">{site.keyMetricValue}</strong>
                    </p>
                    <p className="text-xs text-[#3C4043] leading-relaxed">
                      {isTa ? site.findingTa : site.findingEn}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-[#E8EAED] space-y-1 text-[11px] text-[#5F6368]">
                    <p>Parameters: {site.parameters.join(' · ')}</p>
                    <p className="text-[#137333] font-medium">Tip: {isTa ? site.actionTipTa : site.actionTipEn}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* SECTION 5: Top 50 Questions & Interactive 10-Year Timeline Gantt Chart */}
      {show('top50') && (
        <Top50QuestionsGantt
          chart={chart}
          lang={lang}
          initialQuery={top50SearchQuery}
        />
      )}

      {/* SECTION 6: 5-Year Study, Job & Future Prediction Roadmap Matrix */}
      {show('roadmap') && <JathagamProjectMatrix chart={chart} lang={lang} />}

      {/* SECTION 7: Trending Astrologers, YouTube Interviews, Forums & Interactive Quiz */}
      {show('experts') && <TrendingAstrologersHub chart={chart} lang={lang} />}
    </div>
  );
}
