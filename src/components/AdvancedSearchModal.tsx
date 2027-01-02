import { useMemo, useState } from 'react';
import { ArrowRight, ExternalLink, Search, X } from 'lucide-react';
import {
  computeAll12Bhavas,
  detectClassicalYogas,
  generateTop10AstroWebsiteAnalyses,
} from '../data/top10AstroSites';
import { evaluateTop50Questions } from '../data/top50Questions';
import { ASTROLOGY_FORUMS, TRENDING_ASTROLOGERS } from '../data/trendingAstrologers';
import type { CalculatedChart, Language } from '../types/astro';

export type SearchDomain = 'all' | 'questions' | 'portals' | 'bhavas' | 'yogas' | 'experts' | 'forums';

export interface SearchHit {
  id: string;
  domain: Exclude<SearchDomain, 'all'>;
  domainLabel: string;
  title: string;
  snippet: string;
  meta: string;
  url?: string;
}

interface AdvancedSearchModalProps {
  open: boolean;
  onClose: () => void;
  chart: CalculatedChart;
  lang: Language;
  onJumpToSection?: (target: 'report-top50' | 'report-top10' | 'report-bhavas' | 'report-yogas' | 'experts' | 'forums', query?: string) => void;
}

export function AdvancedSearchModal({
  open,
  onClose,
  chart,
  lang,
  onJumpToSection,
}: AdvancedSearchModalProps) {
  const [query, setQuery] = useState('');
  const [domain, setDomain] = useState<SearchDomain>('all');

  const index = useMemo<SearchHit[]>(() => {
    const questions = evaluateTop50Questions(chart).map((q) => ({
      id: `q-${q.id}`,
      domain: 'questions' as const,
      domainLabel: 'Top 50 Question',
      title: `Q${q.id}: ${q.questionEn}`,
      snippet: q.answerEn,
      meta: `${q.score}/100 · ${q.windowLabel} · ${q.referencePortal}`,
    }));

    const portals = generateTop10AstroWebsiteAnalyses(chart, lang).map((p) => ({
      id: `portal-${p.rank}`,
      domain: 'portals' as const,
      domainLabel: 'Top 10 Astro Site',
      title: `#${p.rank} ${p.siteName}`,
      snippet: p.findingEn,
      meta: `${p.score}/100 · ${p.keyMetricLabel}: ${p.keyMetricValue}`,
    }));

    const bhavas = computeAll12Bhavas(chart, lang).map((b) => ({
      id: `bhava-${b.houseNumber}`,
      domain: 'bhavas' as const,
      domainLabel: '12 Bhavas',
      title: b.themeEn,
      snippet: b.meaningEn,
      meta: `Strength ${b.score}/100 · ${b.savBindus} SAV bindus`,
    }));

    const yogas = detectClassicalYogas(chart).map((y) => ({
      id: `yoga-${y.id}`,
      domain: 'yogas' as const,
      domainLabel: 'Yoga & Dosha',
      title: `${y.nameEn} (${y.strengthLabelEn})`,
      snippet: y.descriptionEn,
      meta: y.category.toUpperCase(),
    }));

    const experts = TRENDING_ASTROLOGERS.map((a) => ({
      id: `exp-${a.id}`,
      domain: 'experts' as const,
      domainLabel: 'Trending Astrologer',
      title: a.name,
      snippet: `${a.latestFocus2026} ${a.keyTakeawayEn}`,
      meta: `${a.region} · ${a.interviewFormat}`,
      url: a.referenceUrl,
    }));

    const forums = ASTROLOGY_FORUMS.map((f) => ({
      id: `forum-${f.id}`,
      domain: 'forums' as const,
      domainLabel: 'Forum / Community',
      title: f.name,
      snippet: `${f.bestFor} Active: ${f.activeTopics2026.join(', ')}`,
      meta: `${f.platform} · ${f.handle}`,
      url: f.referenceUrl,
    }));

    return [...questions, ...portals, ...bhavas, ...yogas, ...experts, ...forums];
  }, [chart, lang]);

  const results = useMemo(() => {
    const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return index.filter((hit) => {
      if (domain !== 'all' && hit.domain !== domain) return false;
      if (tokens.length === 0) return true;
      const hay = `${hit.title} ${hit.snippet} ${hit.meta} ${hit.domainLabel}`.toLowerCase();
      return tokens.every((tok) => hay.includes(tok));
    });
  }, [index, query, domain]);

  if (!open) return null;

  const handleOpenHit = (hit: SearchHit) => {
    if (!onJumpToSection) return;
    if (hit.domain === 'questions') onJumpToSection('report-top50', query);
    else if (hit.domain === 'portals') onJumpToSection('report-top10');
    else if (hit.domain === 'bhavas') onJumpToSection('report-bhavas');
    else if (hit.domain === 'yogas') onJumpToSection('report-yogas');
    else if (hit.domain === 'experts') onJumpToSection('experts');
    else if (hit.domain === 'forums') onJumpToSection('forums');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-start justify-center p-3 sm:p-6 pt-10 sm:pt-16 no-print"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Advanced Search"
    >
      <div
        className="w-full max-w-3xl bg-white border border-[#DADCE0] rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[84vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Header */}
        <div className="p-4 sm:p-5 border-b border-[#E8EAED] space-y-3 bg-[#F8F9FA]">
          <div className="flex items-center gap-3">
            <Search className="w-5 h-5 text-[#1A73E8] shrink-0" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Advanced Search: marriage, career, Saturn, JHora, Shelvi, Gajakesari, Q27, overseas..."
              className="flex-1 bg-transparent text-sm sm:text-base text-[#202124] placeholder:text-[#5F6368] focus:outline-none"
            />
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-[#E8EAED] text-[#5F6368]"
              aria-label="Close Advanced Search"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {([
              ['all', `All (${index.length})`],
              ['questions', '50 Questions'],
              ['portals', 'Top 10 Sites'],
              ['bhavas', '12 Bhavas'],
              ['yogas', 'Yogas'],
              ['experts', 'Astrologers'],
              ['forums', 'Forums'],
            ] as const).map(([key, label]) => (
              <button
                type="button"
                key={key}
                onClick={() => setDomain(key)}
                className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  domain === key
                    ? 'bg-[#1A73E8] text-white font-semibold'
                    : 'bg-white border border-[#DADCE0] text-[#3C4043] hover:bg-[#E8EAED]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto divide-y divide-[#E8EAED]">
          {results.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#5F6368]">
              No matches for “{query}”. Try words like <strong>marriage</strong>, <strong>career</strong>, <strong>wealth</strong>, <strong>Rahu</strong>, <strong>Reddit</strong>, or <strong>Shelvi</strong>.
            </div>
          ) : (
            results.slice(0, 60).map((hit) =>
              hit.url ? (
                <a
                  key={hit.id}
                  href={hit.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full px-5 py-3.5 text-left hover:bg-[#F8F9FA] transition-colors flex items-start justify-between gap-4"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="text-[11px] font-medium text-[#1A73E8]">
                      {hit.domainLabel} · <span className="text-[#5F6368] font-mono tabular-nums">{hit.meta}</span>
                    </p>
                    <p className="text-sm font-semibold text-[#202124] leading-snug">{hit.title}</p>
                    <p className="text-xs text-[#5F6368] line-clamp-2 leading-relaxed">{hit.snippet}</p>
                  </div>
                  <ExternalLink className="w-4 h-4 shrink-0 text-[#5F6368] mt-2" />
                </a>
              ) : (
                <button
                  type="button"
                  key={hit.id}
                  onClick={() => handleOpenHit(hit)}
                  className="w-full px-5 py-3.5 text-left hover:bg-[#F8F9FA] transition-colors flex items-start justify-between gap-4"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="text-[11px] font-medium text-[#1A73E8]">
                      {hit.domainLabel} · <span className="text-[#5F6368] font-mono tabular-nums">{hit.meta}</span>
                    </p>
                    <p className="text-sm font-semibold text-[#202124] leading-snug">{hit.title}</p>
                    <p className="text-xs text-[#5F6368] line-clamp-2 leading-relaxed">{hit.snippet}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 shrink-0 text-[#5F6368] mt-2" />
                </button>
              )
            )
          )}
        </div>

        <div className="px-5 py-2.5 bg-[#F8F9FA] border-t border-[#E8EAED] text-[11px] text-[#5F6368] flex items-center justify-between">
          <span>Showing {Math.min(results.length, 60)} of {results.length} matching records across {chart.profile.name}’s chart & live references.</span>
          <span>Esc / Click outside to close</span>
        </div>
      </div>
    </div>
  );
}
