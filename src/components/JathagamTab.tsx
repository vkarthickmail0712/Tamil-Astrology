import { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Download,
  Edit3,
  FileUp,
  Film,
  Layers,
  LayoutGrid,
  Plus,
  Printer,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import {
  LIFE_ASPECTS,
  NAKSHATRAS,
  PLANETS,
  RASIS,
} from '../data/constants';
import {
  DIGNITY_MULTI,
  JATHAGAM_SUBTABS,
  NAKSHATRA_MULTI,
  PLANET_MULTI,
  RASI_MULTI,
} from '../data/i18n';
import { formatDegrees, formatTob12 } from '../engine/ephemeris';
import { JathagamFlowChart } from './AstroFlowChart';
import { FamousAstroReport, type ReportSectionKey } from './FamousAstroReport';
import { JathagamFrameworkExplainer } from './JathagamFrameworkExplainer';
import type { JathagamModalMode } from './JathagamModal';
import { PersonJathagamDirectory } from './PersonJathagamDirectory';
import { PlanetaryClusteringCard } from './PlanetaryClusteringCard';
import { ProAstroMatrices } from './ProAstroMatrices';
import { ReportTimelineAccordion } from './ReportTimelineAccordion';
import { SolarSystemExplorer } from './SolarSystemExplorer';
import { SouthIndianChart } from './SouthIndianChart';
import { TamilJathagamKatam } from './TamilJathagamKatam';
import type {
  AyanamsaSystem,
  BirthProfile,
  CalculatedChart,
  Language,
  LifeAspectKey,
  NodeType,
} from '../types/astro';

interface JathagamTabProps {
  lang: Language;
  profiles: BirthProfile[];
  activeProfileId: string;
  onSelectProfile: (id: string) => void;
  onUpdateProfile: (profile: BirthProfile) => void;
  onDeleteProfile: (id: string) => void;
  onOpenProfileModal: (mode: JathagamModalMode, profileToEdit?: BirthProfile) => void;
  activeChart: CalculatedChart;
  ayanamsa: AyanamsaSystem;
  onChangeAyanamsa: (a: AyanamsaSystem) => void;
  nodeType: NodeType;
  onChangeNodeType: (n: NodeType) => void;
  onOpenPdfBook: () => void;
  onOpenAiReport?: () => void;
  subView?: 'report' | 'overview' | 'solar' | 'katam' | 'dasa' | 'directory' | 'frameworks';
  onChangeSubView?: (v: 'report' | 'overview' | 'solar' | 'katam' | 'dasa' | 'directory' | 'frameworks') => void;
  onOpenAdvancedSearch?: () => void;
  reportSection?: ReportSectionKey;
  onChangeReportSection?: (s: ReportSectionKey) => void;
  top50SearchQuery?: string;
}

const DIGNITY_LABELS: Record<string, { en: string; ta: string }> = {
  exalted: { en: 'Exalted', ta: 'உச்சம்' },
  own: { en: 'Own Sign', ta: 'ஆட்சி' },
  friendly: { en: 'Friendly', ta: 'நட்பு' },
  neutral: { en: 'Neutral', ta: 'சமம்' },
  enemy: { en: 'Enemy', ta: 'பகை' },
  debilitated: { en: 'Debilitated', ta: 'நீசம்' },
};

function fmtDateShort(d: Date): string {
  return d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
}

export function JathagamTab({
  lang,
  profiles,
  activeProfileId,
  onSelectProfile,
  onUpdateProfile,
  onDeleteProfile,
  onOpenProfileModal,
  activeChart,
  ayanamsa,
  onChangeAyanamsa,
  nodeType,
  onChangeNodeType,
  onOpenPdfBook,
  onOpenAiReport,
  subView: controlledSubView,
  onChangeSubView,
  onOpenAdvancedSearch,
  reportSection,
  onChangeReportSection,
  top50SearchQuery,
}: JathagamTabProps) {
  const [internalSubView, setInternalSubView] = useState<'report' | 'overview' | 'solar' | 'katam' | 'dasa' | 'directory' | 'frameworks'>('report');
  const subView = controlledSubView ?? internalSubView;
  const setSubView = (v: 'report' | 'overview' | 'solar' | 'katam' | 'dasa' | 'directory' | 'frameworks') => {
    setInternalSubView(v);
    onChangeSubView?.(v);
  };
  const [chartMode, setChartMode] = useState<'rasi' | 'navamsa' | 'bhava' | 'ashtakavarga'>('rasi');
  const [selectedRasi, setSelectedRasi] = useState<number | null>(null);
  const [aspectFilter, setAspectFilter] = useState<LifeAspectKey | 'all'>('all');
  const [expandedMd, setExpandedMd] = useState<number | null>(null);
  const [expandedBhukti, setExpandedBhukti] = useState<string | null>(null);

  const [aiReading, setAiReading] = useState<string>('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const currentMdIndex = useMemo(() => {
    const now = Date.now();
    const idx = activeChart.mahadasas.findIndex(
      (md) => now >= md.start.getTime() && now <= md.end.getTime()
    );
    return idx >= 0 ? idx : 0;
  }, [activeChart.mahadasas]);

  const effectiveExpandedMd = expandedMd === null ? currentMdIndex : expandedMd;

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(activeChart.profile, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeChart.profile.name.replace(/\s+/g, '_')}_jathagam.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleGenerateAiReading = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const md = activeChart.mahadasas[currentMdIndex];
      const now = Date.now();
      const bh = md?.bhuktis.find((b) => now >= b.start.getTime() && now <= b.end.getTime()) || md?.bhuktis[0];
      const resp = await fetch('/api/astro/guidance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: lang,
          contextType: 'dasa',
          payload: {
            name: activeChart.profile.name,
            lagna: RASIS[activeChart.lagna.rasiIndex].en,
            moonRasi: RASIS[activeChart.moonRasiIndex].en,
            nakshatra: `${NAKSHATRAS[activeChart.moonNakshatraIndex].en} Pada ${activeChart.moonPada}`,
            currentMahadasa: md ? `${md.lord} (${fmtDateShort(md.start)} - ${fmtDateShort(md.end)}, score ${md.score})` : 'N/A',
            currentBhukti: bh ? `${bh.lord} (${fmtDateShort(bh.start)} - ${fmtDateShort(bh.end)}, score ${bh.score})` : 'N/A',
            chevvaiDosham: activeChart.chevvaiDosham.reasonEn,
            nagaDosham: activeChart.nagaDosham.reasonEn,
            focusAspect: aspectFilter,
          },
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Unable to generate guidance.');
      setAiReading(data.guidance || '');
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : 'Unable to generate guidance.');
    } finally {
      setAiLoading(false);
    }
  };

  const allPositions = [activeChart.lagna, ...activeChart.planets];

  return (
    <div className="space-y-8 pb-10 print-container">
      {/* Profile Switcher & Actions Bar */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E6E1D7] pb-6 no-print">
        <div className="flex flex-wrap items-end gap-2.5 min-w-0 w-full lg:w-auto">
          <div className="flex flex-col min-w-0 w-full sm:w-auto">
            <label htmlFor="profile-switcher" className="text-[11px] font-medium text-[#7B766C]">
              {lang === 'ta' ? 'தேர்ந்தெடுக்கப்பட்ட ஜாதகம்' : 'Active Birth Profile'}
            </label>
            <select
              id="profile-switcher"
              value={activeProfileId}
              onChange={(e) => {
                onSelectProfile(e.target.value);
                setAiReading('');
                setExpandedMd(null);
              }}
              className="mt-1 min-h-[44px] min-w-0 w-full sm:w-auto max-w-full pr-8 pl-3 text-sm font-semibold bg-white border border-[#D3CCBE] rounded-lg text-[#1B1A17] truncate"
            >
              {profiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.dob} · {p.place})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => onOpenProfileModal('edit', activeChart.profile)}
            className="min-h-[44px] px-3.5 inline-flex items-center gap-1.5 text-xs font-medium bg-white border border-[#D3CCBE] text-[#1B1A17] rounded-lg hover:bg-[#F3F0EA] transition-colors whitespace-nowrap"
          >
            <Edit3 className="w-3.5 h-3.5 text-[#9A6719]" />
            {lang === 'ta' ? 'திருத்து' : 'Edit Profile'}
          </button>

          <button
            type="button"
            onClick={() => onOpenProfileModal('template', activeChart.profile)}
            className="min-h-[44px] px-3.5 inline-flex items-center gap-1.5 text-xs font-medium bg-white border border-[#D3CCBE] text-[#1B1A17] rounded-lg hover:bg-[#F3F0EA] transition-colors whitespace-nowrap"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-[#9E2A2B]" />
            {lang === 'ta' ? 'திருமணப் படிவம்' : 'Matrimony'}
          </button>

          <button
            type="button"
            onClick={() => onOpenProfileModal('form')}
            className="min-h-[44px] px-4 inline-flex items-center gap-1.5 text-xs font-medium bg-[#9E2A2B] text-white rounded-lg hover:bg-[#7D1E1F] transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            {lang === 'ta' ? 'புதிய ஜாதகம்' : 'New Profile'}
          </button>

          <button
            type="button"
            onClick={() => onOpenProfileModal('upload')}
            className="min-h-[44px] px-4 inline-flex items-center gap-1.5 text-xs font-medium bg-white border border-[#D3CCBE] text-[#1B1A17] rounded-lg hover:bg-[#F3F0EA] transition-colors whitespace-nowrap"
          >
            <FileUp className="w-4 h-4" />
            {lang === 'ta' ? 'பதிவேற்று' : 'Upload'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-0.5 p-1 bg-[#F3F0EA] rounded-lg border border-[#E6E1D7]">
            <button
              type="button"
              onClick={() => onChangeAyanamsa('lahiri')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                ayanamsa === 'lahiri' ? 'bg-white text-[#1B1A17] shadow-sm' : 'text-[#5C5850]'
              }`}
            >
              {lang === 'ta' ? 'திருக்கணிதம்' : 'Lahiri'}
            </button>
            <button
              type="button"
              onClick={() => onChangeAyanamsa('vakya')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                ayanamsa === 'vakya' ? 'bg-white text-[#1B1A17] shadow-sm' : 'text-[#5C5850]'
              }`}
            >
              {lang === 'ta' ? 'வாக்கியம்' : 'Vakya'}
            </button>
          </div>

          <div className="flex items-center gap-0.5 p-1 bg-[#F3F0EA] rounded-lg border border-[#E6E1D7]">
            <button
              type="button"
              onClick={() => onChangeNodeType('mean')}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                nodeType === 'mean' ? 'bg-white text-[#1B1A17] shadow-sm' : 'text-[#5C5850]'
              }`}
            >
              {lang === 'ta' ? 'சராசரி ராகு' : 'Mean Node'}
            </button>
            <button
              type="button"
              onClick={() => onChangeNodeType('true')}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                nodeType === 'true' ? 'bg-white text-[#1B1A17] shadow-sm' : 'text-[#5C5850]'
              }`}
            >
              {lang === 'ta' ? 'உண்மை ராகு' : 'True Node'}
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportJson}
            className="min-h-[40px] px-3 inline-flex items-center gap-1.5 text-xs font-medium bg-white border border-[#E6E1D7] rounded-lg hover:bg-[#F3F0EA]"
            title="Export JSON"
          >
            <Download className="w-3.5 h-3.5" />
            JSON
          </button>
          {onOpenAiReport && (
            <button
              type="button"
              onClick={onOpenAiReport}
              className="min-h-[40px] px-3.5 inline-flex items-center gap-1.5 text-xs font-semibold bg-[#1F6B48] text-white rounded-lg hover:bg-[#175237] whitespace-nowrap"
              title="Open Kathagam Rasi Palan, Voice & Video Report"
            >
              <Film className="w-3.5 h-3.5" />
              {lang === 'ta' ? 'குரல் & வீடியோ அறிக்கை' : 'Voice & Video Report'}
            </button>
          )}
          <button
            type="button"
            onClick={onOpenPdfBook}
            className="min-h-[40px] px-3.5 inline-flex items-center gap-1.5 text-xs font-semibold bg-[#9E2A2B] text-white rounded-lg hover:bg-[#7D1E1F] whitespace-nowrap"
            title="Open Complete Birth Chart PDF Book"
          >
            <Printer className="w-3.5 h-3.5" />
            {lang === 'ta' ? 'முழு PDF' : 'Complete PDF'}
          </button>
        </div>
      </section>

      {/* Clean Sub-View Navigation for Detailed Views */}
      <nav className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 no-print" aria-label="Jathagam views">
        {([
          ['report', JATHAGAM_SUBTABS.report[lang]],
          ['overview', JATHAGAM_SUBTABS.overview[lang]],
          ['directory', `${JATHAGAM_SUBTABS.directory[lang]} (${profiles.length})`],
          ['solar', JATHAGAM_SUBTABS.solar[lang]],
          ['katam', JATHAGAM_SUBTABS.katam[lang]],
          ['dasa', JATHAGAM_SUBTABS.dasa[lang]],
          ['frameworks', JATHAGAM_SUBTABS.frameworks[lang]],
        ] as const).map(([key, label]) => (
          <button
            type="button"
            key={key}
            onClick={() => setSubView(key)}
            className={`px-4 py-2.5 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 min-h-[42px] inline-flex items-center gap-1.5 transition-colors ${
              subView === key
                ? 'bg-[#1A73E8] text-white'
                : 'bg-white border border-[#DADCE0] text-[#3C4043] hover:bg-[#F1F3F4]'
            }`}
          >
            {key === 'directory' && <Users className="w-3.5 h-3.5" />}
            {key === 'frameworks' && <Layers className="w-3.5 h-3.5" />}
            {label}
          </button>
        ))}
      </nav>

      {/* Famous Astrology Site Report Generation */}
      {subView === 'report' && (
        <FamousAstroReport
          chart={activeChart}
          lang={lang}
          onOpenAdvancedSearch={onOpenAdvancedSearch}
          activeSection={reportSection}
          onChangeSection={onChangeReportSection}
          top50SearchQuery={top50SearchQuery}
        />
      )}

      {/* Saved Persons Jathagam Directory & Editable Form */}
      {subView === 'directory' && (
        <PersonJathagamDirectory
          lang={lang}
          profiles={profiles}
          activeProfileId={activeProfileId}
          ayanamsa={ayanamsa}
          nodeType={nodeType}
          onSelectProfile={(id) => {
            onSelectProfile(id);
            setAiReading('');
            setExpandedMd(null);
          }}
          onUpdateProfile={onUpdateProfile}
          onDeleteProfile={onDeleteProfile}
          onOpenNewModal={(mode, profileToEdit) => onOpenProfileModal(mode, profileToEdit)}
          onOpenChartOverview={() => setSubView('overview')}
        />
      )}

      {/* Interactive Flow Chart (always crisp on Overview) */}
      {subView === 'overview' && (
        <JathagamFlowChart
          chart={activeChart}
          lang={lang}
          onJumpToView={(target) => setSubView(target)}
        />
      )}

      {/* Frameworks Visual Images & Video Explainer */}
      {subView === 'frameworks' && (
        <JathagamFrameworkExplainer lang={lang} activeChart={activeChart} />
      )}

      {/* Key Birth Summary Strip */}
      {subView !== 'katam' && subView !== 'directory' && subView !== 'frameworks' && subView !== 'report' && (
      <section className="grid grid-cols-2 md:grid-cols-5 gap-4 bg-white border border-[#E6E1D7] rounded-2xl p-5 sm:p-6">
        <SummaryItem
          label={lang === 'ta' ? 'ஜென்ம ராசி' : 'Janma Rasi'}
          value={RASI_MULTI[lang][activeChart.moonRasiIndex]}
        />
        <SummaryItem
          label={lang === 'ta' ? 'நட்சத்திரம் & பாதம்' : 'Nakshatra & Pada'}
          value={`${NAKSHATRA_MULTI[lang][activeChart.moonNakshatraIndex]} · ${activeChart.moonPada}`}
        />
        <SummaryItem
          label={lang === 'ta' ? 'லக்னம்' : 'Lagna (Ascendant)'}
          value={`${RASI_MULTI[lang][activeChart.lagna.rasiIndex]} (${formatDegrees(activeChart.lagna.degreeInRasi)})`}
        />
        <SummaryItem
          label={lang === 'ta' ? 'பிறப்பு திசை இருப்பு' : 'Dasa Balance at Birth'}
          value={`${PLANET_MULTI[activeChart.dasaBalance.lord][lang]} ${activeChart.dasaBalance.years}y ${activeChart.dasaBalance.months}m ${activeChart.dasaBalance.days}d`}
          mono
        />
        <div className="flex items-start justify-between">
          <SummaryItem
            label={lang === 'ta' ? 'பாப சாம்யம்' : 'Papasamyam'}
            value={`${activeChart.papasamyamPoints} pts`}
            mono
          />
          {profiles.length > 1 && (
            <button
              type="button"
              onClick={() => onDeleteProfile(activeChart.profile.id)}
              className="p-2 text-[#7B766C] hover:text-[#9E2A2B] transition-colors no-print"
              title={lang === 'ta' ? 'நீக்கு' : 'Delete profile'}
              aria-label="Delete profile"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </section>
      )}

      {/* Dedicated Solar System Orbital Explorer */}
      {subView === 'solar' && (
        <SolarSystemExplorer chart={activeChart} lang={lang} onOpenPdfBook={onOpenPdfBook} />
      )}

      {/* Dedicated General Tamil Jathagam Katam (Filled / Blank Skeleton / Manual Builder) */}
      {subView === 'katam' && (
        <TamilJathagamKatam chart={activeChart} lang={lang} />
      )}

      {/* South Indian Chart + Planetary Positions Table */}
      {subView === 'overview' && (
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        <div className="xl:col-span-5 bg-white border border-[#E6E1D7] rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-1 p-1 bg-[#F3F0EA] rounded-lg overflow-x-auto no-scrollbar">
            {([
              ['rasi', 'Rasi (D-1)', 'ராசி'],
              ['navamsa', 'Navamsa (D-9)', 'நவாம்சம்'],
              ['bhava', 'Bhava', 'பாவகம்'],
              ['ashtakavarga', 'Ashtakavarga', 'அஷ்டகவர்க்கம்'],
            ] as const).map(([m, en, ta]) => (
              <button
                type="button"
                key={m}
                onClick={() => setChartMode(m)}
                className={`flex-1 px-2.5 py-2 text-xs font-medium rounded-md whitespace-nowrap transition-colors min-h-[38px] ${
                  chartMode === m ? 'bg-white text-[#1B1A17] shadow-sm' : 'text-[#5C5850]'
                }`}
              >
                {lang === 'ta' ? ta : en}
              </button>
            ))}
          </div>

          <SouthIndianChart
            chart={activeChart}
            mode={chartMode}
            lang={lang}
            selectedRasi={selectedRasi}
            onSelectRasi={(r) => setSelectedRasi(r === selectedRasi ? null : r)}
          />

          <p className="text-xs text-[#7B766C] text-center">
            {lang === 'ta'
              ? '(வ) வக்ரம் · (அ) அஸ்தமனம் · மூலைக் கோடு: லக்னம்'
              : '(R) Retrograde · (C) Combust · Diagonal mark: Lagna'}
          </p>

          {selectedRasi !== null && (
            <div className="pt-3 border-t border-[#E6E1D7] text-xs text-[#5C5850]">
              <span className="font-semibold text-[#1B1A17]">
                {lang === 'ta' ? RASIS[selectedRasi].ta : RASIS[selectedRasi].en}
              </span>
              {' · '}
              {lang === 'ta' ? 'அதிபதி' : 'Lord'}: {lang === 'ta' ? PLANETS[RASIS[selectedRasi].lord].tamilName : PLANETS[RASIS[selectedRasi].lord].en}
              {' · '}
              {lang === 'ta' ? 'பரல்கள்' : 'Bindus'}: <span className="font-mono tabular-nums font-semibold">{activeChart.ashtakavarga.totals[selectedRasi]}</span>
            </div>
          )}
        </div>

        <div className="xl:col-span-7 space-y-6">
          <div className="bg-white border border-[#E6E1D7] rounded-2xl overflow-x-auto">
            <div className="px-6 py-4 border-b border-[#E6E1D7] flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-[#1B1A17]">
                {lang === 'ta' ? 'கிரக நிலை அட்டவணை (நிரயன)' : 'Planetary Positions (Sidereal)'}
              </h2>
              <span className="text-xs font-mono tabular-nums text-[#7B766C]">
                {activeChart.profile.dob} · {formatTob12(activeChart.profile.tob)}
              </span>
            </div>
            <table className="w-full text-left text-sm min-w-[600px]">
              <thead>
                <tr className="border-b border-[#E6E1D7] bg-[#FAF9F6] text-xs font-medium text-[#7B766C]">
                  <th className="py-3 px-5">{lang === 'ta' ? 'கிரகம்' : 'Graha'}</th>
                  <th className="py-3 px-3">{lang === 'ta' ? 'ராசி' : 'Rasi'}</th>
                  <th className="py-3 px-3">{lang === 'ta' ? 'பாகை' : 'Degree'}</th>
                  <th className="py-3 px-3">{lang === 'ta' ? 'நட்சத்திரம் (பாதம்)' : 'Nakshatra (Pada)'}</th>
                  <th className="py-3 px-3">{lang === 'ta' ? 'நிலை' : 'Dignity'}</th>
                  <th className="py-3 px-5 text-right">{lang === 'ta' ? 'வீடு' : 'House'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE4]">
                {allPositions.map((pos) => {
                  const meta = PLANETS[pos.key];
                  const dig = DIGNITY_LABELS[pos.dignity];
                  return (
                    <tr key={pos.key} className="hover:bg-[#FAF9F6]/60">
                      <td className="py-3 px-5 font-semibold" style={{ color: meta.color }}>
                        {PLANET_MULTI[pos.key][lang]}
                        {pos.isRetrograde && (
                          <span className="ml-1.5 text-[11px] text-[#9E2A2B] font-normal">
                            {lang === 'ta' ? 'வக்ரம்' : 'Retro'}
                          </span>
                        )}
                        {pos.isCombust && (
                          <span className="ml-1.5 text-[11px] text-[#9A6719] font-normal">
                            {lang === 'ta' ? 'அஸ்தமனம்' : 'Combust'}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-[#1B1A17]">
                        {RASI_MULTI[lang][pos.rasiIndex]}
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums text-xs text-[#1B1A17]">
                        {formatDegrees(pos.degreeInRasi)}
                      </td>
                      <td className="py-3 px-3 text-[#5C5850]">
                        {NAKSHATRA_MULTI[lang][pos.nakshatraIndex]} ({pos.pada})
                      </td>
                      <td className="py-3 px-3 text-xs text-[#5C5850]">
                        {pos.key === 'lagna' ? '—' : DIGNITY_MULTI[pos.dignity]?.[lang] || dig.en}
                      </td>
                      <td className="py-3 px-5 text-right font-mono tabular-nums text-xs font-semibold text-[#1B1A17]">
                        {pos.bhavaIndex + 1}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Dosham Audit Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white border border-[#E6E1D7] rounded-xl p-5">
              <p className="text-xs font-medium text-[#7B766C]">
                {lang === 'ta' ? 'செவ்வாய் தோஷ ஆய்வு' : 'Chevvai (Kuja) Dosham'}
              </p>
              <p
                className={`mt-1 text-sm font-semibold ${
                  activeChart.chevvaiDosham.hasDosham ? 'text-[#9E2A2B]' : 'text-[#1F6B48]'
                }`}
              >
                {activeChart.chevvaiDosham.hasDosham
                  ? lang === 'ta'
                    ? 'தோஷம் உள்ளது'
                    : 'Active Dosham'
                  : activeChart.chevvaiDosham.cancelled
                  ? lang === 'ta'
                    ? 'தோஷ நிவர்த்தி'
                    : 'Mitigated / Cancelled'
                  : lang === 'ta'
                  ? 'தோஷம் இல்லை'
                  : 'Clear'}
              </p>
              <p className="mt-1 text-xs text-[#5C5850]">
                {lang === 'ta' ? activeChart.chevvaiDosham.reasonTa : activeChart.chevvaiDosham.reasonEn}
              </p>
            </div>

            <div className="bg-white border border-[#E6E1D7] rounded-xl p-5">
              <p className="text-xs font-medium text-[#7B766C]">
                {lang === 'ta' ? 'ராகு–கேது / நாகதோஷம்' : 'Rahu–Ketu / Nagadosham'}
              </p>
              <p
                className={`mt-1 text-sm font-semibold ${
                  activeChart.nagaDosham.hasDosham ? 'text-[#9A6719]' : 'text-[#1F6B48]'
                }`}
              >
                {activeChart.nagaDosham.hasDosham
                  ? lang === 'ta'
                    ? 'நாகதோஷ அமைப்பு'
                    : 'Axis Present'
                  : lang === 'ta'
                  ? 'தோஷம் இல்லை'
                  : 'Clear'}
              </p>
              <p className="mt-1 text-xs text-[#5C5850]">
                {lang === 'ta' ? activeChart.nagaDosham.reasonTa : activeChart.nagaDosham.reasonEn}
              </p>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Planetary Clustering & Stellium Insights + Pro Astro Matrices */}
      {subView === 'overview' && (
        <>
          <PlanetaryClusteringCard chart={activeChart} lang={lang} />
          <ProAstroMatrices chart={activeChart} lang={lang} />
        </>
      )}

      {/* 80-Year Vimsottari Dasa Forecast Engine */}
      {(subView === 'overview' || subView === 'dasa') && (
      <section className="bg-white border border-[#E6E1D7] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E6E1D7] pb-5">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1B1A17]">
              {lang === 'ta' ? '80 ஆண்டு வாழ்க்கை பலன் (விம்சோத்தரி தசா–புத்தி)' : '80-Year Life Forecast (Vimsottari Dasa)'}
            </h2>
            <p className="text-sm text-[#5C5850] mt-1">
              {lang === 'ta'
                ? 'மகாதிசை → புத்தி → அந்தரம் கால அட்டவணை மற்றும் 2026–2027 கோச்சார இணைப்பு.'
                : 'Mahadasa → Bhukti → Pratyantardasa timeline overlaid with 2026–2027 Gocharam transits.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleGenerateAiReading}
            disabled={aiLoading}
            className="min-h-[44px] px-4 inline-flex items-center gap-2 text-xs font-medium bg-[#1B1A17] text-white rounded-lg hover:bg-[#33312C] whitespace-nowrap disabled:opacity-60 no-print"
          >
            <Sparkles className="w-4 h-4" />
            {aiLoading
              ? lang === 'ta'
                ? 'கணிக்கிறது...'
                : 'Synthesizing...'
              : lang === 'ta'
              ? 'தற்போதைய திசை விளக்கம்'
              : 'Explain Current Dasa'}
          </button>
        </div>

        {/* AI Guidance Output */}
        {aiError && (
          <p className="text-sm text-[#9E2A2B] bg-[#9E2A2B]/[0.04] border border-[#9E2A2B]/25 rounded-xl px-4 py-3">
            {aiError}
          </p>
        )}
        {aiReading && (
          <div className="bg-[#FAF7F1] border border-[#D3CCBE] rounded-xl p-5 space-y-2">
            <p className="text-xs font-semibold text-[#9A6719]">
              {lang === 'ta' ? 'திருக்கணித பலன் சுருக்கம்' : 'Personalized Dasa & Transit Synthesis'}
            </p>
            <div className="text-sm text-[#1B1A17] leading-relaxed whitespace-pre-line">
              {aiReading}
            </div>
          </div>
        )}

        {/* 6 Life Aspect Filter Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setAspectFilter('all')}
            className={`px-3 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 min-h-[40px] ${
              aspectFilter === 'all' ? 'bg-[#9E2A2B] text-white' : 'bg-[#F3F0EA] text-[#5C5850]'
            }`}
          >
            {lang === 'ta' ? 'அனைத்து அம்சங்கள்' : 'All 6 Aspects'}
          </button>
          {LIFE_ASPECTS.map((asp) => (
            <button
              type="button"
              key={asp.key}
              onClick={() => setAspectFilter(asp.key)}
              className={`px-3 py-2 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 min-h-[40px] ${
                aspectFilter === asp.key ? 'bg-[#9E2A2B] text-white' : 'bg-[#F3F0EA] text-[#5C5850]'
              }`}
            >
              {lang === 'ta' ? asp.ta : asp.en}
            </button>
          ))}
        </div>

        {/* Mahadasa Horizontal Strength Timeline Bar */}
        <div className="flex w-full h-9 rounded-lg overflow-hidden border border-[#E6E1D7]">
          {activeChart.mahadasas.map((md, idx) => {
            const pct = (md.durationYears / 80) * 100;
            const isNow = idx === currentMdIndex;
            const bg = isNow
              ? 'bg-[#9E2A2B] text-white'
              : md.score >= 70
              ? 'bg-[#1F6B48]/20 text-[#1B1A17]'
              : md.score >= 55
              ? 'bg-[#9A6719]/20 text-[#1B1A17]'
              : 'bg-[#F3F0EA] text-[#5C5850]';
            return (
              <button
                type="button"
                key={`${md.lord}-${idx}`}
                onClick={() => setExpandedMd(idx)}
                style={{ width: `${Math.max(pct, 4)}%` }}
                className={`text-[11px] font-semibold flex items-center justify-center border-r border-white/60 transition-opacity hover:opacity-85 ${bg}`}
                title={`${PLANETS[md.lord].en} (${fmtDateShort(md.start)} – ${fmtDateShort(md.end)})`}
              >
                <span className="truncate px-1">
                  {lang === 'ta' ? PLANETS[md.lord].shortTa : PLANETS[md.lord].shortEn}
                </span>
              </button>
            );
          })}
        </div>

        {/* Expandable Mahadasa -> Bhukti -> Pratyantardasa Accordion */}
        <div className="divide-y divide-[#E6E1D7] border border-[#E6E1D7] rounded-xl overflow-hidden">
          {activeChart.mahadasas.map((md, mdIdx) => {
            const isOpen = effectiveExpandedMd === mdIdx;
            const isCurrent = mdIdx === currentMdIndex;
            const ratingVal =
              aspectFilter === 'all'
                ? Math.round(md.score / 20)
                : md.aspects[aspectFilter];

            return (
              <div key={`${md.lord}-${mdIdx}`}>
                <button
                  type="button"
                  onClick={() => setExpandedMd(isOpen ? -1 : mdIdx)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 hover:bg-[#FAF9F6] transition-colors text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {isOpen ? (
                      <ChevronDown className="w-4 h-4 text-[#7B766C] shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-[#7B766C] shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p className="text-sm sm:text-base font-semibold text-[#1B1A17] truncate">
                        {lang === 'ta'
                          ? `${PLANETS[md.lord].tamilName} மகாதிசை`
                          : `${PLANETS[md.lord].en} Mahadasa`}
                        {isCurrent && (
                          <span className="ml-2 text-xs font-medium text-[#9E2A2B]">
                            · {lang === 'ta' ? 'நடப்பு' : 'Current'}
                          </span>
                        )}
                      </p>
                      <p className="text-xs font-mono tabular-nums text-[#7B766C]">
                        {fmtDateShort(md.start)} — {fmtDateShort(md.end)} · {md.durationYears} yrs
                        {md.isBirthBalance ? (lang === 'ta' ? ' (திசை இருப்பு)' : ' (Birth Balance)') : ''}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-mono tabular-nums text-sm font-semibold text-[#1B1A17]">
                      {ratingVal}/5
                    </span>
                    <span className="block text-[11px] text-[#7B766C]">
                      {aspectFilter === 'all'
                        ? lang === 'ta'
                          ? 'வலிமை'
                          : 'Overall'
                        : lang === 'ta'
                        ? LIFE_ASPECTS.find((a) => a.key === aspectFilter)?.ta
                        : LIFE_ASPECTS.find((a) => a.key === aspectFilter)?.en}
                    </span>
                  </div>
                </button>

                {isOpen && (
                  <div className="bg-[#FAF9F6] border-t border-[#E6E1D7] divide-y divide-[#EFECE4]">
                    {md.bhuktis.map((bh, bIdx) => {
                      const bKey = `${mdIdx}-${bIdx}`;
                      const bOpen = expandedBhukti === bKey;
                      const bRating = aspectFilter === 'all' ? Math.round(bh.score / 20) : bh.aspects[aspectFilter];
                      return (
                        <div key={bKey} className="px-5 sm:px-8 py-3.5">
                          <button
                            type="button"
                            onClick={() => setExpandedBhukti(bOpen ? null : bKey)}
                            className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left"
                          >
                            <div>
                              <p className="text-sm font-semibold text-[#1B1A17]">
                                {lang === 'ta'
                                  ? `${PLANETS[md.lord].tamilName} / ${PLANETS[bh.lord].tamilName} புத்தி`
                                  : `${PLANETS[md.lord].shortEn} – ${PLANETS[bh.lord].shortEn} Bhukti`}
                              </p>
                              <p className="text-xs text-[#5C5850] mt-0.5">
                                {lang === 'ta' ? bh.summaryTa : bh.summaryEn}
                              </p>
                            </div>
                            <div className="flex items-center gap-4 shrink-0 font-mono tabular-nums text-xs">
                              <span className="text-[#7B766C]">
                                {fmtDateShort(bh.start)} – {fmtDateShort(bh.end)}
                              </span>
                              <span
                                className={`font-semibold ${
                                  bRating >= 4
                                    ? 'text-[#1F6B48]'
                                    : bRating <= 2
                                    ? 'text-[#9E2A2B]'
                                    : 'text-[#9A6719]'
                                }`}
                              >
                                {bRating}/5
                              </span>
                            </div>
                          </button>

                          {bOpen && bh.pratyantardasas.length > 0 && (
                            <div className="mt-3 pt-3 border-t border-[#E6E1D7] grid grid-cols-1 sm:grid-cols-3 gap-2">
                              {bh.pratyantardasas.map((pr, pIdx) => (
                                <div key={pIdx} className="text-xs flex items-center justify-between gap-2 bg-white border border-[#E6E1D7] rounded-md px-2.5 py-1.5">
                                  <span className="font-medium text-[#1B1A17]">
                                    {lang === 'ta' ? PLANETS[pr.lord].shortTa : PLANETS[pr.lord].shortEn}
                                  </span>
                                  <span className="font-mono tabular-nums text-[11px] text-[#7B766C]">
                                    {fmtDateShort(pr.start)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
      )}

      {subView === 'dasa' && (
        <ReportTimelineAccordion chart={activeChart} lang={lang} />
      )}
    </div>
  );
}

function SummaryItem({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="min-w-0">
      <span className="block text-[11px] font-medium text-[#7B766C]">{label}</span>
      <span
        title={value}
        className={`block mt-1 text-sm font-semibold text-[#1B1A17] truncate ${mono ? 'font-mono tabular-nums' : ''}`}
      >
        {value}
      </span>
    </div>
  );
}
