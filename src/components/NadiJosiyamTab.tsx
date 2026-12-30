import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Fingerprint,
  Loader2,
  MapPin,
  Navigation,
  ScrollText,
  Sparkles,
} from 'lucide-react';
import { NAKSHATRAS, PLANETS, RASIS } from '../data/constants';
import {
  buildAllKandams,
  buildBundleCode,
  deriveDefaultThumbMotif,
  getNadiVerificationCues,
  NADI_LINEAGES,
  THUMB_MOTIFS,
  type NadiLineageId,
  type ThumbMotifId,
} from '../data/nadiJosiyam';
import { mapsDirectionsUrl, mapsSearchUrl } from '../data/parigaram';
import type { CalculatedChart, Language } from '../types/astro';

interface NadiJosiyamTabProps {
  lang: Language;
  activeChart: CalculatedChart;
}

interface AiNadiResult {
  olaiVerseTa: string;
  bundleSummary: string;
  karmicLesson: string;
  upcomingShift: string;
  remedySteps: string[];
}

function ThumbGlyph({ id, className = 'w-6 h-6' }: { id: ThumbMotifId; className?: string }) {
  // Bespoke sacred fingerprint motif SVG (zero external icon pack dependency)
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      {id === 'sangu' && (
        <>
          <path d="M16 5c5.5 0 9.5 4.2 9.5 9.8 0 6-4.5 11.2-9.5 12.2-5-1-8.5-5.6-8.5-10.5 0-4.2 3.2-7.5 7.2-7.5 3.3 0 5.8 2.4 5.8 5.4 0 2.6-2 4.6-4.4 4.6-2 0-3.4-1.5-3.4-3.3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </>
      )}
      {id === 'chakram' && (
        <>
          <circle cx="16" cy="16" r="10.5" stroke="currentColor" strokeWidth="1.6" />
          <circle cx="16" cy="16" r="6.5" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 2" />
          <circle cx="16" cy="16" r="2.2" fill="currentColor" />
        </>
      )}
      {id === 'thamarai' && (
        <>
          <path d="M16 6c3.2 4 4.2 8.2 0 13-4.2-4.8-3.2-9 0-13Z" stroke="currentColor" strokeWidth="1.6" />
          <path d="M16 19c-4.5-.8-8-3.6-9.2-7.5 3.8.2 6.8 2 9.2 7.5Z" stroke="currentColor" strokeWidth="1.5" />
          <path d="M16 19c4.5-.8 8-3.6 9.2-7.5-3.8.2-6.8 2 9.2 7.5Z" stroke="currentColor" strokeWidth="1.5" />
          <path d="M8 23.5c2.8-1 5.2-1.5 8-1.5s5.2.5 8 1.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </>
      )}
      {id === 'mayil' && (
        <>
          <path d="M16 25c-4.5 0-8.2-3.4-8.2-7.8 0-4.6 3.7-9.7 8.2-11.7 4.5 2 8.2 7.1 8.2 11.7 0 4.4-3.7 7.8-8.2 7.8Z" stroke="currentColor" strokeWidth="1.6" />
          <path d="M16 22c-2.5 0-4.5-1.9-4.5-4.3 0-2.5 2-5.1 4.5-6.2 2.5 1.1 4.5 3.7 4.5 6.2 0 2.4-2 4.3-4.5 4.3Z" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="16" cy="17.5" r="1.8" fill="currentColor" />
        </>
      )}
      {id === 'villi' && (
        <>
          <path d="M7 23c1.5-8 5-13 9-13s7.5 5 9 13" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M10.5 23.5c1.2-5.4 3.2-8.8 5.5-8.8s4.3 3.4 5.5 8.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M13.5 24c.6-2.8 1.5-4.4 2.5-4.4s1.9 1.6 2.5 4.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </>
      )}
      {id === 'vel' && (
        <>
          <path d="M16 4.5 21 15l-5 4-5-4 5-10.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M16 19v8.5M12 24.5h8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

export function NadiJosiyamTab({ lang, activeChart }: NadiJosiyamTabProps) {
  const isTa = lang === 'ta';
  const [lineage, setLineage] = useState<NadiLineageId>('agastya');
  const [motif, setMotif] = useState<ThumbMotifId>(() => deriveDefaultThumbMotif(activeChart));
  const [selectedKandam, setSelectedKandam] = useState<number>(1);
  const [confirmedCues, setConfirmedCues] = useState<Record<string, boolean>>({});
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiNadi, setAiNadi] = useState<AiNadiResult | null>(null);

  useEffect(() => {
    setMotif(deriveDefaultThumbMotif(activeChart));
    setConfirmedCues({});
    setAiNadi(null);
    setAiError(null);
  }, [activeChart.profile.id, activeChart.lagna.rasiIndex, activeChart.moonNakshatraIndex]);

  const bundleCode = useMemo(() => buildBundleCode(activeChart, lineage, motif), [activeChart, lineage, motif]);
  const verificationCues = useMemo(() => getNadiVerificationCues(activeChart, motif), [activeChart, motif]);
  const kandams = useMemo(() => buildAllKandams(activeChart, lineage, motif), [activeChart, lineage, motif]);

  const activeKandam = kandams.find((k) => k.kandamNo === selectedKandam) || kandams[0];
  const activeLineageMeta = NADI_LINEAGES.find((l) => l.id === lineage) || NADI_LINEAGES[0];
  const activeMotifMeta = THUMB_MOTIFS.find((m) => m.id === motif) || THUMB_MOTIFS[0];
  const confirmedCount = verificationCues.filter((c) => confirmedCues[c.id] !== false).length;

  const synthesizeNadiWithAi = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const resp = await fetch('/api/astro/nadi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: lang,
          lineage: activeLineageMeta.nameEn,
          thumbMotif: activeMotifMeta.nameEn,
          bundleCode,
          kandamNo: activeKandam.kandamNo,
          kandamTitle: activeKandam.titleEn,
          chartSummary: {
            name: activeChart.profile.name,
            gender: activeChart.profile.gender,
            dob: activeChart.profile.dob,
            lagna: RASIS[activeChart.lagna.rasiIndex].en,
            moonRasi: RASIS[activeChart.moonRasiIndex].en,
            nakshatra: `${NAKSHATRAS[activeChart.moonNakshatraIndex].en} Pada ${activeChart.moonPada}`,
            chevvaiDosham: activeChart.chevvaiDosham.hasDosham,
            nagaDosham: activeChart.nagaDosham.hasDosham,
            planets: activeChart.planets.map((p) => ({
              planet: p.key,
              rasi: RASIS[p.rasiIndex].en,
              house: p.bhavaIndex + 1,
              dignity: p.dignity,
            })),
          },
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Nadi synthesis failed.');
      setAiNadi(data.reading as AiNadiResult);
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : 'Unable to generate AI Nadi reading right now.');
    } finally {
      setAiLoading(false);
    }
  };

  const downloadOlaiTxt = () => {
    const lines = [
      `VELAYUTHAM ASTRO — NADI JOSIYAM PALM-LEAF RECORD (${bundleCode})`,
      `Seeker: ${activeChart.profile.name} | DOB: ${activeChart.profile.dob} | Place: ${activeChart.profile.place}`,
      `Lineage: ${activeLineageMeta.nameEn} (${activeLineageMeta.nameTa})`,
      `Thumb Motif: ${activeMotifMeta.nameEn} (${activeMotifMeta.nameTa})`,
      `Lagna: ${RASIS[activeChart.lagna.rasiIndex].en} | Moon Rasi: ${RASIS[activeChart.moonRasiIndex].en} | Star: ${NAKSHATRAS[activeChart.moonNakshatraIndex].en} Pada ${activeChart.moonPada}`,
      '',
      ...kandams.flatMap((k) => [
        `=== ${k.kandamNo}. ${k.titleEn} / ${k.titleTa} ===`,
        `Olai Verse (Tamil): ${k.olaiVerseTa}`,
        `Reading (EN): ${k.readingEn}`,
        `Reading (TA): ${k.readingTa}`,
        `Anchor: ${k.anchorLabelEn}`,
        `Remedy: ${k.remedyEn} | Shrine: ${k.temple.nameEn} (${mapsSearchUrl(k.temple.mapsQuery)})`,
        '',
      ]),
    ];
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeFile = String(activeChart.profile.name || 'nadi').replace(/[^\w\u0B80-\u0BFF-]+/g, '_');
    a.href = url;
    a.download = `${safeFile}_Nadi_Josiyam_${bundleCode}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-10 pb-8">
      {/* Archival Nadi Header */}
      <section className="bg-white border border-[#E6E1D7] rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#9A6719] font-medium">
            <span>{isTa ? 'நாடி ஜோதிட ஓலைச்சுவடி மையம்' : 'Palm-Leaf Olai-Chuvadi Desk'}</span>
            <span aria-hidden="true">·</span>
            <span>{isTa ? activeLineageMeta.originTa : activeLineageMeta.originEn}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-semibold text-[#1B1A17] leading-tight [text-wrap:balance]">
            {isTa
              ? 'நாடி ஜோதிடம் — பன்னிரு காண்ட & சாந்தி–தீட்சை சுவடிகள்'
              : 'Nadi Josiyam — 14-Kandam Palm-Leaf Archive & Guide'}
          </h1>
          <p className="text-sm text-[#5C5850] leading-relaxed">
            {isTa
              ? 'பெருவிரல் ரேகை வகை, அகத்தியர்–சிவ–காகபுஜண்டர் சுவடி மரபு மற்றும் உங்கள் ஜாதகக் கட்டத்தின் அடிப்படையில் 14 காண்ட ஓலைப் பாடல்கள், பரிகாரங்கள் மற்றும் திருத்தல வழிகாட்டல்.'
              : 'Select thumb-impression motif and Siddha lineage to inspect your matched bundle code, 5-step Vaitheeswaran verification cues, and all 14 traditional Kandam chapters tailored to your active birth chart.'}
          </p>
        </div>

        <div className="shrink-0 bg-[#FAF9F6] border border-[#E6E1D7] rounded-xl p-5 min-w-[250px] space-y-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] font-medium text-[#7B766C]">
              {isTa ? 'சுவடி கட்டு எண்' : 'Matched Bundle Code'}
            </span>
            <span className="font-mono tabular-nums text-sm font-semibold text-[#9E2A2B]">
              {bundleCode}
            </span>
          </div>
          <div className="text-xs text-[#5C5850] space-y-1 border-t border-[#EFECE4] pt-2.5">
            <p>
              <strong className="text-[#1B1A17]">{activeChart.profile.name}</strong>
              {' · '}
              {isTa
                ? activeChart.profile.gender === 'female' ? 'இடது பெருவிரல்' : 'வலது பெருவிரல்'
                : activeChart.profile.gender === 'female' ? 'Left Thumb Rule' : 'Right Thumb Rule'}
            </p>
            <p className="font-mono tabular-nums text-[11px]">
              {isTa
                ? `${RASIS[activeChart.lagna.rasiIndex].ta} லக்னம் · ${NAKSHATRAS[activeChart.moonNakshatraIndex].ta} ${activeChart.moonPada}`
                : `${RASIS[activeChart.lagna.rasiIndex].en} Lagna · ${NAKSHATRAS[activeChart.moonNakshatraIndex].en} Pada ${activeChart.moonPada}`}
            </p>
          </div>
          <button
            type="button"
            onClick={downloadOlaiTxt}
            className="w-full min-h-[40px] px-3.5 rounded-lg border border-[#D3CCBE] bg-white hover:bg-[#F3F0EA] text-xs font-semibold text-[#1B1A17] inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-[#9E2A2B]" />
            {isTa ? '14 காண்டச் சுவடியைச் சேமி' : 'Download 14-Kandam Record'}
          </button>
        </div>
      </section>

      {/* Step 1: Lineage & Thumb Rekha Matcher */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 bg-white border border-[#E6E1D7] rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#1B1A17] inline-flex items-center gap-2">
            <ScrollText className="w-4 h-4 text-[#9E2A2B]" />
            {isTa ? '1. நாடி மரபைத் தேர்வு செய்க' : '1. Choose Nadi Lineage'}
          </h2>
          <div className="space-y-2">
            {NADI_LINEAGES.map((lin) => {
              const active = lin.id === lineage;
              return (
                <button
                  type="button"
                  key={lin.id}
                  onClick={() => setLineage(lin.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-colors ${
                    active
                      ? 'border-[#9E2A2B] bg-[#9E2A2B]/[0.05]'
                      : 'border-[#E6E1D7] bg-[#FAF9F6] hover:bg-[#F3F0EA]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-sm font-semibold ${active ? 'text-[#9E2A2B]' : 'text-[#1B1A17]'}`}>
                      {isTa ? lin.nameTa : lin.nameEn}
                    </span>
                    <span className="text-[11px] text-[#7B766C] whitespace-nowrap">
                      {isTa ? lin.sageTa : lin.sageEn}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#5C5850] leading-relaxed">
                    {isTa ? lin.focusTa : lin.focusEn}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E6E1D7] rounded-2xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="font-display text-xl font-semibold text-[#1B1A17] inline-flex items-center gap-2">
              <Fingerprint className="w-4 h-4 text-[#9A6719]" />
              {isTa ? '2. பெருவிரல் ரேகை அமைப்பு' : '2. Thumbprint Rekha Classifier'}
            </h2>
            <span className="text-xs text-[#7B766C]">
              {isTa ? 'ஜாதகத்தின் படி பரிந்துரைக்கப்பட்டது' : 'Auto-matched from Lagna & Moon Star'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {THUMB_MOTIFS.map((m) => {
              const active = m.id === motif;
              return (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => setMotif(m.id)}
                  className={`text-left p-3.5 rounded-xl border transition-colors flex flex-col justify-between gap-2 ${
                    active
                      ? 'border-[#9E2A2B] bg-[#9E2A2B] text-white'
                      : 'border-[#E6E1D7] bg-[#FAF9F6] text-[#1B1A17] hover:bg-[#F3F0EA]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <ThumbGlyph id={m.id} className="w-6 h-6 shrink-0" />
                    <span className={`text-[10px] font-mono ${active ? 'text-white/80' : 'text-[#7B766C]'}`}>
                      {m.bundlePrefix}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs font-semibold leading-snug">{isTa ? m.nameTa : m.nameEn}</p>
                    <p className={`text-[11px] mt-0.5 ${active ? 'text-white/80' : 'text-[#5C5850]'}`}>
                      {isTa ? m.rekhaTypeTa : m.rekhaTypeEn}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Interactive 5-Question Olai Verification Check */}
          <div className="pt-3 border-t border-[#EFECE4] space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-[#1B1A17]">
                {isTa
                  ? `வைத்தீஸ்வரன் கோயில் சுவடி உறுதிச் சோதனை (${confirmedCount}/5 உறுதி)`
                  : `Traditional Palm-Leaf Verification Cues (${confirmedCount}/5 Confirmed)`}
              </h3>
            </div>
            <div className="grid grid-cols-1 gap-2">
              {verificationCues.map((cue) => {
                const confirmed = confirmedCues[cue.id] !== false;
                return (
                  <button
                    type="button"
                    key={cue.id}
                    onClick={() =>
                      setConfirmedCues((prev) => ({ ...prev, [cue.id]: !(prev[cue.id] !== false) }))
                    }
                    className="w-full text-left px-3.5 py-2.5 rounded-xl border border-[#EFECE4] bg-[#FAF9F6] hover:bg-[#F3F0EA] flex items-start justify-between gap-3 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#1B1A17]">
                        {isTa ? cue.questionTa : cue.questionEn}
                      </p>
                      <p className="text-[11px] text-[#7B766C] mt-0.5">
                        {isTa ? cue.answerTa : cue.answerEn}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 inline-flex items-center gap-1 text-[11px] font-semibold whitespace-nowrap ${
                        confirmed ? 'text-[#1F6B48]' : 'text-[#9A6719]'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {confirmed ? (isTa ? 'சரி' : 'Match') : isTa ? 'பார்க்க' : 'Review'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Step 2: 14-Kandam Interactive Palm-Leaf Shelf & Reader */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1B1A17]">
              {isTa ? '3. பதினான்கு காண்ட ஓலைச்சுவடிப் பலன்கள்' : '3. Fourteen Kandam Palm-Leaf Chapters'}
            </h2>
            <p className="text-xs text-[#7B766C] mt-1">
              {isTa
                ? '1 முதல் 12 வாழ்க்கை காண்டங்கள் மற்றும் 13-ம் சாந்தி, 14-ம் தீட்சை காண்டத்தைத் தேர்வு செய்து வாசிக்கவும்.'
                : 'Select any chapter (1st General through 12th Moksha, plus 13th Santhi & 14th Diksha) to read the verse and chart breakdown.'}
            </p>
          </div>
          <button
            type="button"
            onClick={synthesizeNadiWithAi}
            disabled={aiLoading}
            className="self-start sm:self-auto min-h-[40px] px-4 rounded-lg bg-[#9E2A2B] hover:bg-[#7D1E1F] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap transition-colors"
          >
            {aiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            {aiLoading
              ? isTa ? 'சுவடி உரை உருவாகிறது...' : 'Synthesizing Kandam...'
              : isTa ? `${activeKandam.kandamNo}-ம் காண்ட AI விளக்கம்` : `AI Nadi Insight · Kandam ${activeKandam.kandamNo}`}
          </button>
        </div>

        {/* 14-Kandam Selector Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {kandams.map((k) => {
            const active = k.kandamNo === selectedKandam;
            return (
              <button
                type="button"
                key={k.kandamNo}
                onClick={() => {
                  setSelectedKandam(k.kandamNo);
                  setAiNadi(null);
                  setAiError(null);
                }}
                className={`px-3 py-2.5 rounded-xl border text-left transition-colors min-h-[54px] ${
                  active
                    ? 'border-[#9E2A2B] bg-[#9E2A2B] text-white'
                    : 'border-[#E6E1D7] bg-white text-[#1B1A17] hover:bg-[#F3F0EA]'
                }`}
              >
                <span className={`block text-[10px] font-mono tabular-nums ${active ? 'text-white/80' : 'text-[#9A6719]'}`}>
                  {k.code}
                </span>
                <span className="block text-xs font-semibold truncate mt-0.5">
                  {isTa ? k.titleTa.split('—')[0].trim() : k.titleEn.split('—')[0].trim()}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Kandam Reading Sheet */}
        <article className="bg-white border border-[#E6E1D7] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-5 border-b border-[#EFECE4]">
            <div>
              <p className="text-xs font-medium text-[#9A6719]">
                {isTa ? activeKandam.domainTa : activeKandam.domainEn}
                {' · '}
                {bundleCode}
              </p>
              <h3 className="mt-1 font-display text-2xl font-semibold text-[#1B1A17]">
                {isTa ? activeKandam.titleTa : activeKandam.titleEn}
              </h3>
            </div>
            <span className="text-xs font-mono tabular-nums text-[#5C5850] bg-[#FAF9F6] border border-[#EFECE4] rounded-lg px-3 py-1.5 self-start">
              {isTa ? activeKandam.anchorLabelTa : activeKandam.anchorLabelEn}
            </span>
          </div>

          {/* Archival Palm-Leaf Olai Verse Box */}
          <div className="rounded-xl border border-[#DFD3BA] bg-[#FBF6EA] p-5 space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A6719]">
              {isTa ? 'ஓலைச்சுவடிப் பாடல் (சுவடி உரை)' : 'Olai-Chuvadi Palm-Leaf Verse (Tamil Script)'}
            </p>
            <p className="font-display italic text-base sm:text-lg text-[#2C2111] leading-relaxed">
              “{activeKandam.olaiVerseTa}”
            </p>
          </div>

          {/* Main Bilingual Interpretation + Remedy Temple */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-4">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[#7B766C] mb-1.5">
                  {isTa ? 'விரிவான ஜாதக விளக்கம்' : 'Chart-Anchored Kandam Interpretation'}
                </h4>
                <p className="text-sm sm:text-base text-[#1B1A17] leading-relaxed">
                  {isTa ? activeKandam.readingTa : activeKandam.readingEn}
                </p>
                {!isTa && (
                  <p className="mt-2.5 text-xs text-[#5C5850] leading-relaxed">
                    {activeKandam.readingTa}
                  </p>
                )}
              </div>

              <div className="bg-[#FAF9F6] border border-[#EFECE4] rounded-xl p-4 space-y-1.5">
                <p className="text-xs font-semibold text-[#1F6B48]">
                  {isTa ? 'பரிந்துரைக்கப்பட்ட நாடிப் பரிகாரம்' : 'Prescribed Nadi Remedy'}
                </p>
                <p className="text-xs sm:text-sm text-[#5C5850] leading-relaxed">
                  {isTa ? activeKandam.remedyTa : activeKandam.remedyEn}
                </p>
              </div>
            </div>

            <div className="lg:col-span-5 bg-[#FAF9F6] border border-[#E6E1D7] rounded-xl p-5 space-y-3">
              <p className="text-xs font-semibold text-[#9E2A2B] inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                {isTa ? 'இந்தக் காண்டத்திற்கான பரிகாரத் தலம்' : 'Recommended Nadi Shrine for This Kandam'}
              </p>
              <div>
                <h4 className="font-display text-lg font-semibold text-[#1B1A17]">
                  {isTa ? activeKandam.temple.nameTa : activeKandam.temple.nameEn}
                </h4>
                <p className="text-xs text-[#7B766C]">
                  {isTa ? activeKandam.temple.townTa : activeKandam.temple.townEn}
                </p>
              </div>
              <p className="text-xs text-[#5C5850] leading-relaxed">
                {isTa ? activeKandam.temple.reasonTa : activeKandam.temple.reasonEn}
              </p>
              <p className="text-[11px] font-mono text-[#7B766C]">
                {activeKandam.temple.timings}
              </p>
              <div className="flex items-center gap-2 pt-2 border-t border-[#E6E1D7]">
                <a
                  href={mapsSearchUrl(activeKandam.temple.mapsQuery)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-h-[38px] px-3 inline-flex items-center justify-center gap-1.5 text-xs font-semibold border border-[#D3CCBE] bg-white hover:bg-[#F3F0EA] text-[#1B1A17] rounded-lg transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-[#9E2A2B]" />
                  {isTa ? 'Google Maps' : 'Open Maps'}
                </a>
                <a
                  href={mapsDirectionsUrl(activeKandam.temple.mapsQuery)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[38px] px-3 inline-flex items-center justify-center gap-1.5 text-xs font-semibold bg-[#9E2A2B] hover:bg-[#7D1E1F] text-white rounded-lg transition-colors"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  {isTa ? 'வழி' : 'Directions'}
                </a>
              </div>
            </div>
          </div>

          {/* Optional Generative AI Deep Nadi Synthesis Output */}
          {aiError && (
            <p className="text-xs text-[#9E2A2B] bg-[#9E2A2B]/[0.06] border border-[#9E2A2B]/25 rounded-xl px-4 py-3">
              {aiError}
            </p>
          )}
          {aiNadi && (
            <div className="border-t border-[#E6E1D7] pt-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-display text-lg font-semibold text-[#1B1A17] inline-flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#9A6719]" />
                  {isTa
                    ? `AI விரிவான நாடி சுவடி ஆய்வு (காண்டம் ${activeKandam.kandamNo})`
                    : `AI Deep Nadi Synthesis · Kandam ${activeKandam.kandamNo}`}
                </h4>
              </div>
              <p className="text-sm italic text-[#9A6719]">“{aiNadi.olaiVerseTa}”</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="bg-[#FAF9F6] border border-[#EFECE4] rounded-xl p-4 space-y-1">
                  <strong className="text-[#1B1A17] block">{isTa ? 'சுவடி சுருக்கம்' : 'Kandam Summary'}</strong>
                  <p className="text-[#5C5850] leading-relaxed">{aiNadi.bundleSummary}</p>
                </div>
                <div className="bg-[#FAF9F6] border border-[#EFECE4] rounded-xl p-4 space-y-1">
                  <strong className="text-[#1B1A17] block">{isTa ? 'கர்மப் பாடம்' : 'Karmic Pattern'}</strong>
                  <p className="text-[#5C5850] leading-relaxed">{aiNadi.karmicLesson}</p>
                </div>
                <div className="bg-[#FAF9F6] border border-[#EFECE4] rounded-xl p-4 space-y-1">
                  <strong className="text-[#1B1A17] block">{isTa ? 'வரவிருக்கும் மாற்றம்' : 'Upcoming Window'}</strong>
                  <p className="text-[#5C5850] leading-relaxed">{aiNadi.upcomingShift}</p>
                </div>
              </div>
              {aiNadi.remedySteps.length > 0 && (
                <ul className="space-y-1 text-xs text-[#5C5850]">
                  {aiNadi.remedySteps.map((step, i) => (
                    <li key={i}>• {step}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </article>
      </section>
    </div>
  );
}
