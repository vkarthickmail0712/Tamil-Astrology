import { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Download,
  GanttChartSquare,
  Pause,
  Search,
  Volume2,
} from 'lucide-react';
import { pickLang, PLANET_MULTI, SPEECH_LOCALES } from '../data/i18n';
import {
  evaluateTop50Questions,
  QUESTION_CATEGORIES,
  type EvaluatedQuestion,
  type QuestionCategory,
} from '../data/top50Questions';
import type { CalculatedChart, Language } from '../types/astro';

interface Top50QuestionsGanttProps {
  chart: CalculatedChart;
  lang: Language;
  initialQuery?: string;
}

type HorizonSpan = 10 | 5;

export function Top50QuestionsGantt({
  chart,
  lang,
  initialQuery = '',
}: Top50QuestionsGanttProps) {
  const isTa = lang === 'ta';
  const [category, setCategory] = useState<QuestionCategory>('all');
  const [search, setSearch] = useState(initialQuery);
  const [horizon, setHorizon] = useState<HorizonSpan>(10);
  const [statusFilter, setStatusFilter] = useState<'all' | 'favorable' | 'moderate' | 'caution'>('all');
  const [expandedId, setExpandedId] = useState<number | null>(1);
  const [expandAll, setExpandAll] = useState(false);
  const [speakingId, setSpeakingId] = useState<number | null>(null);

  const allQuestions = useMemo(() => evaluateTop50Questions(chart), [chart]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allQuestions.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.questionEn.toLowerCase().includes(q) ||
        item.questionTa.toLowerCase().includes(q) ||
        item.answerEn.toLowerCase().includes(q) ||
        item.referencePortal.toLowerCase().includes(q) ||
        item.primaryPlanet.toLowerCase().includes(q) ||
        String(item.id) === q
      );
    });
  }, [allQuestions, category, statusFilter, search]);

  const years = useMemo(
    () => Array.from({ length: horizon }, (_, i) => 2026 + i),
    [horizon]
  );

  const counts = useMemo(() => {
    const fav = allQuestions.filter((q) => q.status === 'favorable').length;
    const mod = allQuestions.filter((q) => q.status === 'moderate').length;
    const cau = allQuestions.filter((q) => q.status === 'caution').length;
    return { fav, mod, cau };
  }, [allQuestions]);

  const handleSpeak = (q: EvaluatedQuestion) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speakingId === q.id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    const text = isTa
      ? `கேள்வி ${q.id}. ${q.questionTa} ${q.answerTa} பரிகாரம்: ${q.remedyTa}`
      : `Question ${q.id}. ${q.questionEn} ${q.answerEn} Guidance: ${q.remedyEn}`;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = SPEECH_LOCALES[lang] || 'en-IN';
    utter.rate = 0.98;
    utter.onend = () => setSpeakingId(null);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
    setSpeakingId(q.id);
  };

  const handleExportCsv = () => {
    const header = ['ID', 'Category', 'Question', 'Score', 'Status', 'Peak Window', 'Primary Planet', 'Houses', 'Portal Reference', 'Answer', 'Remedy'];
    const rows = allQuestions.map((q) => [
      q.id,
      q.category,
      `"${q.questionEn.replace(/"/g, '""')}"`,
      q.score,
      q.status,
      q.windowLabel,
      q.primaryPlanet,
      `"${q.housesUsed.map((h) => `H${h}`).join(' ')}"`,
      `"${q.referencePortal}"`,
      `"${q.answerEn.replace(/"/g, '""')}"`,
      `"${q.remedyEn.replace(/"/g, '""')}"`,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${chart.profile.name.replace(/\s+/g, '_')}_Top50_Questions_Gantt.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const minYear = 2026;
  const maxYear = 2026 + horizon;

  return (
    <section className="space-y-6 bg-white border border-[#DADCE0] rounded-2xl p-5 sm:p-7">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E8EAED] pb-5">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#1A73E8] inline-flex items-center gap-1.5">
            <GanttChartSquare className="w-4 h-4" />
            {pickLang(lang, {
              en: 'Top 50 Life Questions · Interactive Timeline Gantt Chart',
              ta: 'முக்கிய 50 வாழ்க்கைக் கேள்விகள் · காலவரிசை Gantt வரைபடம்',
              hi: 'शीर्ष 50 जीवन प्रश्न · समय-रेखा Gantt चार्ट',
              te: 'టాప్ 50 జీవిత ప్రశ్నలు · టైమ్‌లైన్ Gantt చార్ట్',
              ml: 'പ്രധാന 50 ചോദ്യങ്ങൾ · ടൈംലൈൻ Gantt ചാർട്ട്',
              kn: 'ಪ್ರಮುಖ 50 ಪ್ರಶ್ನೆಗಳು · Gantt ಕಾಲರೇಖೆ',
              sa: 'प्रमुख-५०-प्रश्नाः · कालरेखाचित्रम्',
            })}
          </p>
          <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#1B1A17]">
            {chart.profile.name} — 50-Question Prediction Matrix ({minYear}–{maxYear - 1})
          </h3>
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#5F6368] font-mono tabular-nums">
            <span className="text-[#137333] font-semibold">{counts.fav} Favorable</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#B06000] font-semibold">{counts.mod} Moderate</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#C5221F] font-semibold">{counts.cau} Caution</span>
            <span aria-hidden="true">·</span>
            <span>Showing {filtered.length} of 50</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          {/* Horizon zoom toggle */}
          <div className="flex items-center gap-0.5 p-1 bg-[#F1F3F4] rounded-lg border border-[#DADCE0]">
            {([5, 10] as const).map((span) => (
              <button
                type="button"
                key={span}
                onClick={() => setHorizon(span)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  horizon === span ? 'bg-white text-[#1A73E8] shadow-xs' : 'text-[#5F6368] hover:text-[#202124]'
                }`}
              >
                {span}Y ({2026}–{2026 + span - 1})
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setExpandAll((prev) => !prev)}
            className="min-h-[38px] px-3.5 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] hover:bg-[#E8EAED] text-[#202124] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            {expandAll
              ? isTa ? 'அனைத்தும் சுருக்கு' : 'Collapse All'
              : isTa ? 'அனைத்து 50 விரிவாக்கு' : 'Expand All 50'}
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="min-h-[38px] px-3.5 rounded-lg bg-[#1A73E8] hover:bg-[#1557B0] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Search + Status Filter Row */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between no-print">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#5F6368] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              isTa
                ? 'கேள்வி, எண் (1–50), கிரகம் தேடவும்...'
                : 'Search question, #1–50, planet, or portal...'
            }
            className="w-full min-h-[40px] pl-9 pr-3 text-xs sm:text-sm bg-[#F8F9FA] border border-[#DADCE0] rounded-lg text-[#202124] focus:outline-none focus:ring-2 focus:ring-[#1A73E8]/40"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#F1F3F4] rounded-lg border border-[#DADCE0] overflow-x-auto no-scrollbar">
          {([
            ['all', 'All'],
            ['favorable', 'Favorable'],
            ['moderate', 'Moderate'],
            ['caution', 'Caution'],
          ] as const).map(([key, label]) => (
            <button
              type="button"
              key={key}
              onClick={() => setStatusFilter(key)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                statusFilter === key ? 'bg-white text-[#202124] shadow-xs font-semibold' : 'text-[#5F6368]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Category Filter Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 no-print">
        {QUESTION_CATEGORIES.map((cat) => (
          <button
            type="button"
            key={cat.key}
            onClick={() => setCategory(cat.key)}
            className={`min-h-[36px] px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              category === cat.key
                ? 'bg-[#1A73E8] text-white font-semibold'
                : 'bg-[#F8F9FA] border border-[#DADCE0] text-[#3C4043] hover:bg-[#E8EAED]'
            }`}
          >
            {isTa ? cat.labelTa : cat.labelEn}
          </button>
        ))}
      </div>

      {/* Gantt Legend */}
      <div className="flex flex-wrap items-center gap-5 text-xs text-[#5F6368]">
        <span className="inline-flex items-center gap-2">
          <span className="w-4 h-2.5 rounded-sm bg-[#137333]" aria-hidden="true" />
          Peak / Strong Activation
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-4 h-2.5 rounded-sm bg-[#1A73E8]" aria-hidden="true" />
          Steady Favorable Progress
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-4 h-2.5 rounded-sm bg-[#E37400]" aria-hidden="true" />
          Careful Pacing / Remedy
        </span>
      </div>

      {/* Interactive Gantt Chart Table */}
      <div className="border border-[#DADCE0] rounded-xl overflow-x-auto">
        <div className="min-w-[820px]">
          {/* Sticky Header */}
          <div className="grid grid-cols-12 bg-[#F8F9FA] border-b border-[#DADCE0] text-[11px] font-semibold text-[#5F6368]">
            <div className="col-span-5 px-4 py-3 border-r border-[#E8EAED]">
              # · Question & Reference
            </div>
            <div className="col-span-1 px-2 py-3 text-center border-r border-[#E8EAED]">
              Score
            </div>
            <div className="col-span-6 grid" style={{ gridTemplateColumns: `repeat(${years.length}, minmax(0, 1fr))` }}>
              {years.map((yr) => (
                <div
                  key={yr}
                  className="px-1 py-3 text-center font-mono tabular-nums border-r last:border-r-0 border-[#E8EAED]"
                >
                  {yr}
                </div>
              ))}
            </div>
          </div>

          {/* Rows */}
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#5F6368]">
              No matching questions found. Try clearing your search filter.
            </div>
          ) : (
            <div className="divide-y divide-[#E8EAED]">
              {filtered.map((q) => {
                const isOpen = expandAll || expandedId === q.id;
                const scoreColor =
                  q.score >= 74 ? 'text-[#137333]' : q.score >= 58 ? 'text-[#B06000]' : 'text-[#C5221F]';

                return (
                  <div key={q.id} className="bg-white hover:bg-[#F8F9FA]/70 transition-colors">
                    <button
                      type="button"
                      onClick={() => {
                        if (expandAll) {
                          setExpandAll(false);
                          setExpandedId(q.id);
                        } else {
                          setExpandedId(expandedId === q.id ? null : q.id);
                        }
                      }}
                      className="w-full grid grid-cols-12 items-center text-left"
                    >
                      {/* Question & Meta */}
                      <div className="col-span-5 px-4 py-3 border-r border-[#E8EAED] flex items-start gap-2 min-w-0">
                        {isOpen ? (
                          <ChevronDown className="w-4 h-4 text-[#1A73E8] shrink-0 mt-0.5" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-[#5F6368] shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <p className="text-xs sm:text-[13px] font-medium text-[#202124] leading-snug line-clamp-2">
                            <span className="font-mono tabular-nums text-[#5F6368] mr-1.5">Q{q.id}.</span>
                            {isTa ? q.questionTa : q.questionEn}
                          </p>
                          <p className="text-[11px] text-[#5F6368] mt-0.5 truncate">
                            {PLANET_MULTI[q.primaryPlanet][lang]} · {q.housesUsed.map((h) => `H${h}`).join('/')} · {q.windowLabel}
                          </p>
                        </div>
                      </div>

                      {/* Score */}
                      <div className="col-span-1 px-2 py-3 text-center border-r border-[#E8EAED]">
                        <span className={`font-mono tabular-nums text-xs sm:text-sm font-semibold ${scoreColor}`}>
                          {q.score}
                        </span>
                        <span className="block text-[10px] text-[#5F6368]">/100</span>
                      </div>

                      {/* Timeline Gantt Bars */}
                      <div className="col-span-6 relative h-11 flex items-center px-0">
                        {/* Background grid lines */}
                        <div
                          className="absolute inset-0 grid pointer-events-none"
                          style={{ gridTemplateColumns: `repeat(${years.length}, minmax(0, 1fr))` }}
                        >
                          {years.map((yr) => (
                            <div key={yr} className="border-r last:border-r-0 border-[#F1F3F4]" />
                          ))}
                        </div>

                        {/* Bar segments */}
                        <div className="relative w-full h-6">
                          {q.ganttSegments.map((seg, idx) => {
                            if (seg.startYear >= maxYear) return null;
                            const s = Math.max(minYear, seg.startYear);
                            const e = Math.min(maxYear, seg.endYear);
                            const leftPct = ((s - minYear) / horizon) * 100;
                            const widthPct = ((e - s) / horizon) * 100;
                            const barClass =
                              seg.phase === 'peak'
                                ? 'bg-[#137333] text-white'
                                : seg.phase === 'favorable'
                                ? 'bg-[#1A73E8] text-white'
                                : 'bg-[#E37400] text-white';

                            return (
                              <div
                                key={idx}
                                style={{
                                  left: `calc(${leftPct}% + 2px)`,
                                  width: `calc(${widthPct}% - 4px)`,
                                }}
                                className={`absolute top-0 bottom-0 rounded-md flex items-center justify-center px-1 text-[10px] font-mono tabular-nums font-medium overflow-hidden ${barClass}`}
                                title={`${s}–${e}: ${seg.labelEn} (${seg.phase})`}
                              >
                                <span className="truncate">{seg.labelEn}</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </button>

                    {/* Expanded Answer Drawer */}
                    {isOpen && (
                      <div className="px-6 py-4 bg-[#F8F9FA] border-t border-[#E8EAED] space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="space-y-2 max-w-3xl">
                            <p className="text-xs sm:text-sm text-[#202124] leading-relaxed">
                              {isTa ? q.answerTa : q.answerEn}
                            </p>
                            <div className="rounded-lg border border-[#DADCE0] bg-white px-3.5 py-2.5 text-xs text-[#3C4043] leading-relaxed">
                              <span className="font-semibold text-[#1A73E8]">
                                {isTa ? 'கிரக & பாவ விளக்கம்: ' : 'Planetary Explanation: '}
                              </span>
                              {isTa ? q.planetaryExplanationTa : q.planetaryExplanationEn}
                            </div>
                            <p className="text-xs text-[#3C4043]">
                              <span className="font-semibold text-[#137333]">
                                {isTa ? 'பரிகாரம் / வழிகாட்டல்: ' : 'Recommended Action / Remedy: '}
                              </span>
                              {isTa ? q.remedyTa : q.remedyEn}
                            </p>
                            <p className="text-[11px] text-[#5F6368]">
                              Reference benchmark: {q.referencePortal} · Best window: {q.windowLabel}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={(ev) => {
                              ev.stopPropagation();
                              handleSpeak(q);
                            }}
                            className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 shrink-0 transition-colors ${
                              speakingId === q.id
                                ? 'bg-[#C5221F] border-[#C5221F] text-white'
                                : 'bg-white border-[#DADCE0] text-[#202124] hover:bg-[#E8EAED]'
                            }`}
                          >
                            {speakingId === q.id ? <Pause className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-[#1A73E8]" />}
                            {speakingId === q.id ? 'Stop' : 'Voice Read'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
