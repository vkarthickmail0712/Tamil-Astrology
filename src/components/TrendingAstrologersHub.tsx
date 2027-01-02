import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  ExternalLink,
  MessageSquare,
  RotateCcw,
  Tv,
  Users,
} from 'lucide-react';
import {
  ASTROLOGY_FORUMS,
  INTEREST_QUIZ_QUESTIONS,
  TRENDING_ASTROLOGERS,
} from '../data/trendingAstrologers';
import { getCurrentMahadasa } from '../data/top10AstroSites';
import { PLANET_MULTI, RASI_MULTI } from '../data/i18n';
import type { CalculatedChart, Language } from '../types/astro';

interface TrendingAstrologersHubProps {
  chart: CalculatedChart;
  lang: Language;
  initialSubFilter?: 'all' | 'Pan-India Vedic' | 'Tamil Digital' | 'forums' | 'quiz';
}

export function TrendingAstrologersHub({
  chart,
  lang,
  initialSubFilter = 'all',
}: TrendingAstrologersHubProps) {
  const [regionFilter, setRegionFilter] = useState<'all' | 'Pan-India Vedic' | 'Tamil Digital' | 'forums' | 'quiz'>(
    initialSubFilter
  );
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [quizDone, setQuizDone] = useState(false);

  const { md, bh } = useMemo(() => getCurrentMahadasa(chart), [chart]);

  const handleSelectOption = (questionId: string, optionId: string) => {
    const next = { ...quizAnswers, [questionId]: optionId };
    setQuizAnswers(next);
    if (Object.keys(next).length >= INTEREST_QUIZ_QUESTIONS.length) {
      setQuizDone(true);
    }
  };

  const resetQuiz = () => {
    setQuizAnswers({});
    setQuizDone(false);
  };

  const quizInsight = useMemo(() => {
    const selectedOpts = INTEREST_QUIZ_QUESTIONS.map((q) => {
      const chosenId = quizAnswers[q.id];
      return q.options.find((o) => o.id === chosenId) || null;
    }).filter(Boolean) as Array<(typeof INTEREST_QUIZ_QUESTIONS)[number]['options'][number]>;

    if (selectedOpts.length === 0) return null;

    const focusCounts: Record<string, number> = {};
    const expertCounts: Record<string, number> = {};
    for (const opt of selectedOpts) {
      focusCounts[opt.focusAspect] = (focusCounts[opt.focusAspect] || 0) + 1;
      expertCounts[opt.expertMatchId] = (expertCounts[opt.expertMatchId] || 0) + 1;
    }

    const topFocus = Object.entries(focusCounts).sort((a, b) => b[1] - a[1])[0][0] as
      | 'career'
      | 'wealth'
      | 'marriage'
      | 'health'
      | 'education'
      | 'dasa';
    const topExpertId = Object.entries(expertCounts).sort((a, b) => b[1] - a[1])[0][0];
    const matchedExpert =
      TRENDING_ASTROLOGERS.find((a) => a.id === topExpertId) || TRENDING_ASTROLOGERS[0];

    const aspectKey = topFocus === 'dasa' ? 'career' : topFocus;
    const rating = Math.round((md.aspects[aspectKey] + bh.aspects[aspectKey]) * 10);

    return {
      topFocus,
      rating,
      matchedExpert,
      boosts: selectedOpts.map((o) => o.summaryBoost),
      matchedForums: ASTROLOGY_FORUMS.slice(0, 3),
    };
  }, [quizAnswers, md, bh]);

  const filteredAstrologers = useMemo(() => {
    if (regionFilter === 'forums' || regionFilter === 'quiz') return [];
    if (regionFilter === 'all') return TRENDING_ASTROLOGERS;
    return TRENDING_ASTROLOGERS.filter((a) => a.region === regionFilter);
  }, [regionFilter]);

  return (
    <section className="space-y-8">
      {/* Header & Section Switcher */}
      <div className="bg-white border border-[#DADCE0] rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E8EAED] pb-5">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#1A73E8] inline-flex items-center gap-1.5">
              <Tv className="w-4 h-4" />
              Trending Astrologers, YouTube Interviews, Forums & Personalized Quiz (English References)
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1B1A17]">
              Expert Perspectives & Live Reference Hub
            </h2>
            <p className="text-xs sm:text-sm text-[#5F6368] max-w-3xl">
              Curated 2025–2026 Indian Vedic & Tamil astrologers featured across YouTube interviews, podcasts, and peer-reviewed forums—mapped to {chart.profile.name}’s {RASI_MULTI[lang][chart.moonRasiIndex]} Rasi and running {PLANET_MULTI[md.lord][lang]}–{PLANET_MULTI[bh.lord][lang]} period.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#F1F3F4] rounded-lg border border-[#DADCE0] overflow-x-auto no-scrollbar">
            {([
              ['all', 'All Experts & Forums'],
              ['Pan-India Vedic', 'Pan-India Vedic'],
              ['Tamil Digital', 'Tamil Digital'],
              ['forums', 'Forums (Reddit / JHora)'],
              ['quiz', 'Prediction Quiz'],
            ] as const).map(([key, label]) => (
              <button
                type="button"
                key={key}
                onClick={() => setRegionFilter(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                  regionFilter === key
                    ? 'bg-white text-[#1A73E8] font-semibold shadow-xs'
                    : 'text-[#5F6368] hover:text-[#202124]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Interest Quiz Card (always visible at top on 'all' or 'quiz') */}
        {(regionFilter === 'all' || regionFilter === 'quiz') && (
          <div className="rounded-2xl border border-[#DADCE0] bg-[#F8F9FA] p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#1B1A17] inline-flex items-center gap-2">
                  <Compass className="w-5 h-5 text-[#1A73E8]" />
                  Interactive Prediction Quiz — Customize Your Reading
                </h3>
                <p className="text-xs text-[#5F6368] mt-0.5">
                  Answer 3 quick questions below to update chart predictions, match the right trending astrologer, and filter English references.
                </p>
              </div>
              {Object.keys(quizAnswers).length > 0 && (
                <button
                  type="button"
                  onClick={resetQuiz}
                  className="self-start sm:self-auto px-3 py-1.5 rounded-lg text-xs font-medium border border-[#DADCE0] bg-white text-[#3C4043] hover:bg-[#E8EAED] inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Quiz
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {INTEREST_QUIZ_QUESTIONS.map((q) => {
                const chosen = quizAnswers[q.id];
                return (
                  <div key={q.id} className="space-y-2.5 bg-white border border-[#E8EAED] rounded-xl p-4">
                    <p className="text-xs font-semibold text-[#202124] leading-snug">{q.prompt}</p>
                    <div className="space-y-1.5">
                      {q.options.map((opt) => {
                        const active = chosen === opt.id;
                        return (
                          <button
                            type="button"
                            key={opt.id}
                            onClick={() => handleSelectOption(q.id, opt.id)}
                            className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors border ${
                              active
                                ? 'bg-[#E8F0FE] border-[#1A73E8] text-[#1967D2] font-semibold'
                                : 'bg-[#F8F9FA] border-[#E8EAED] text-[#3C4043] hover:bg-[#F1F3F4]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Live Updated Prediction Output from Quiz */}
            {quizInsight && (
              <div className="rounded-xl border border-[#137333]/30 bg-white p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#137333] inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    {quizDone ? 'Updated Personalized Forecast & Expert Match' : 'Live Preview — Complete all 3 questions'}
                  </p>
                  <span className="font-mono tabular-nums text-xs font-semibold text-[#1A73E8]">
                    {quizInsight.topFocus.toUpperCase()} Strength: {quizInsight.rating}/100
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-[#202124] leading-relaxed">
                  For <strong>{chart.profile.name}</strong> ({RASI_MULTI.en[chart.moonRasiIndex]} Rasi, running {PLANET_MULTI[md.lord].en}–{PLANET_MULTI[bh.lord].en} Bhukti), your current focus aligns best with <strong>{quizInsight.matchedExpert.name}</strong> ({quizInsight.matchedExpert.region} — {quizInsight.matchedExpert.showOrChannel}). Key takeaway: {quizInsight.matchedExpert.keyTakeawayEn}
                </p>

                <ul className="space-y-1 text-xs text-[#3C4043] list-disc pl-5">
                  {quizInsight.boosts.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>

                <div className="pt-2 border-t border-[#E8EAED] flex flex-wrap items-center gap-4 text-xs">
                  <a
                    href={quizInsight.matchedExpert.referenceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-[#1A73E8] hover:underline inline-flex items-center gap-1"
                  >
                    <Tv className="w-3.5 h-3.5" />
                    {quizInsight.matchedExpert.referenceLabel}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  {quizInsight.matchedForums.map((f) => (
                    <a
                      key={f.id}
                      href={f.referenceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#5F6368] hover:text-[#1A73E8] hover:underline inline-flex items-center gap-1"
                    >
                      {f.name}
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Trending Astrologers Grid */}
        {filteredAstrologers.length > 0 && (
          <div className="space-y-4">
            <h3 className="font-display text-lg font-semibold text-[#1B1A17] inline-flex items-center gap-2">
              <Users className="w-5 h-5 text-[#1A73E8]" />
              Trending Astrologers & YouTube / Podcast Interviews ({filteredAstrologers.length})
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredAstrologers.map((expert) => (
                <article
                  key={expert.id}
                  className="rounded-xl border border-[#DADCE0] bg-white p-5 flex flex-col justify-between gap-4 hover:border-[#1A73E8]/50 transition-colors"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-display text-base font-semibold text-[#1B1A17] leading-snug">
                          {expert.name}
                        </h4>
                        <p className="text-[11px] text-[#5F6368] mt-0.5">
                          {expert.region} · {expert.interviewFormat}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs font-medium text-[#1A73E8]">{expert.platform}</p>
                    <p className="text-xs text-[#3C4043] leading-relaxed">{expert.latestFocus2026}</p>
                    <p className="text-xs text-[#5F6368] leading-relaxed">
                      <span className="font-semibold text-[#202124]">Key Insight: </span>
                      {expert.keyTakeawayEn}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#E8EAED] space-y-2">
                    <p className="text-[11px] text-[#5F6368]">
                      Topics: {expert.specialtyTopics.join(' · ')}
                    </p>
                    <a
                      href={expert.referenceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-[#1A73E8] hover:underline inline-flex items-center gap-1"
                    >
                      {expert.referenceLabel}
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Active Astrology Forums & Community Discussions */}
        {(regionFilter === 'all' || regionFilter === 'forums') && (
          <div className="space-y-4 pt-2">
            <h3 className="font-display text-lg font-semibold text-[#1B1A17] inline-flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-[#137333]" />
              Best Vedic Astrology Forums & Technical Communities (English References)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {ASTROLOGY_FORUMS.map((forum) => (
                <article
                  key={forum.id}
                  className="rounded-xl border border-[#DADCE0] bg-[#F8F9FA] p-5 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-semibold text-sm text-[#1B1A17]">{forum.name}</h4>
                        <p className="text-[11px] text-[#5F6368]">{forum.platform} · {forum.handle}</p>
                      </div>
                    </div>
                    <p className="text-xs text-[#3C4043] leading-relaxed">{forum.bestFor}</p>
                    <p className="text-xs text-[#5F6368] leading-relaxed">
                      <span className="font-semibold text-[#202124]">Tip: </span>
                      {forum.keyRuleTip}
                    </p>
                  </div>
                  <div className="pt-2.5 border-t border-[#E8EAED] space-y-2">
                    <p className="text-[11px] text-[#5F6368]">
                      Active threads: {forum.activeTopics2026.join(' · ')}
                    </p>
                    <a
                      href={forum.referenceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-semibold text-[#1A73E8] hover:underline inline-flex items-center gap-1"
                    >
                      Open Community Reference
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
