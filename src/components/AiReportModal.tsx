import { useEffect, useMemo, useState } from 'react';
import {
  FileSpreadsheet,
  FileText,
  FileType,
  Film,
  Loader2,
  Printer,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { NAKSHATRAS, PLANETS, RASIS } from '../data/constants';
import { generateAstrologerReport } from '../engine/astrologer';
import { formatTob12, getPlanetSnapshotForDate } from '../engine/ephemeris';
import { getRasiPalanPrediction, getSaturnPhaseForRasi } from '../engine/panchangam';
import type { CalculatedChart, Language } from '../types/astro';
import { AstroBrandMark } from './AstroBrandMark';
import { AstroVisualCharts } from './AstroVisualCharts';
import { ReportMediaBriefing } from './ReportMediaBriefing';
import { ReportTimelineAccordion } from './ReportTimelineAccordion';
import { SouthIndianChart } from './SouthIndianChart';

interface AiReportPayload {
  title: string;
  executiveSummary: string;
  careerWealth: string;
  marriageFamily: string;
  healthVitality: string;
  propertyEducation: string;
  transitDasaOutlook: string;
  remediesActionPlan: string[];
}

interface AiReportModalProps {
  open: boolean;
  chart: CalculatedChart;
  lang: Language;
  selectedDateIso?: string;
  onClose: () => void;
}

const REPORT_PALAN_HORIZONS: Array<{
  key: 'daily' | 'weekly' | 'monthly' | 'newyear' | 'guru' | 'sani' | 'rahu';
  en: string;
  ta: string;
}> = [
  { key: 'daily', en: 'Today', ta: 'இன்று' },
  { key: 'weekly', en: 'Weekly', ta: 'வாரம்' },
  { key: 'monthly', en: 'Monthly', ta: 'மாதம்' },
  { key: 'guru', en: 'Guru', ta: 'குரு' },
  { key: 'sani', en: 'Sani', ta: 'சனி' },
  { key: 'rahu', en: 'Rahu–Ketu', ta: 'ராகு–கேது' },
];

function downloadBlob(content: BlobPart, mime: string, filename: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function AiReportModal({
  open,
  chart,
  lang,
  selectedDateIso,
  onClose,
}: AiReportModalProps) {
  const isTa = lang === 'ta';
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aiReport, setAiReport] = useState<AiReportPayload | null>(null);
  const [layoutMode, setLayoutMode] = useState<'split' | 'media' | 'timeline' | 'report'>('split');
  const [palanHorizon, setPalanHorizon] = useState<'daily' | 'weekly' | 'monthly' | 'newyear' | 'guru' | 'sani' | 'rahu'>('daily');

  const refDate = selectedDateIso || '2026-12-30';

  useEffect(() => {
    setAiReport(null);
    setError(null);
  }, [chart.profile.id, lang]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const baseReport = useMemo(() => generateAstrologerReport(chart), [chart]);
  const rasiPalan = useMemo(
    () => getRasiPalanPrediction(chart.moonRasiIndex, palanHorizon, refDate),
    [chart.moonRasiIndex, palanHorizon, refDate]
  );
  const sky = useMemo(
    () => getPlanetSnapshotForDate(refDate, chart.ayanamsaSystem),
    [refDate, chart.ayanamsaSystem]
  );
  const saturnRasi = sky.planets.find((p) => p.key === 'saturn')?.rasiIndex ?? 11;
  const saturnPhase = useMemo(
    () => getSaturnPhaseForRasi(chart.moonRasiIndex, saturnRasi),
    [chart.moonRasiIndex, saturnRasi]
  );

  if (!open) return null;

  const safeName = chart.profile.name.replace(/\s+/g, '_');

  const activeReport: AiReportPayload = aiReport || {
    title: isTa
      ? `${chart.profile.name} — வேலாயுதம் ஆஸ்ட்ரோ முழுப் பலன் அறிக்கை`
      : `${chart.profile.name} — Velayutham Astro Predictive Report`,
    executiveSummary: isTa ? baseReport.summaryTa : baseReport.summaryEn,
    careerWealth: isTa
      ? `${baseReport.lifeDomains.careerTa}\n\n${baseReport.lifeDomains.wealthTa}`
      : `${baseReport.lifeDomains.careerEn}\n\n${baseReport.lifeDomains.wealthEn}`,
    marriageFamily: isTa ? baseReport.lifeDomains.marriageTa : baseReport.lifeDomains.marriageEn,
    healthVitality: isTa ? baseReport.lifeDomains.healthTa : baseReport.lifeDomains.healthEn,
    propertyEducation: isTa ? baseReport.lifeDomains.propertyEducationTa : baseReport.lifeDomains.propertyEducationEn,
    transitDasaOutlook: isTa ? baseReport.lifeDomains.transitDasaOutlookTa : baseReport.lifeDomains.transitDasaOutlookEn,
    remediesActionPlan: isTa ? baseReport.lifeDomains.remediesActionPlanTa : baseReport.lifeDomains.remediesActionPlanEn,
  };

  const generateWithAi = async () => {
    setLoading(true);
    setError(null);
    try {
      const now = Date.now();
      const md =
        chart.mahadasas.find((m) => now >= m.start.getTime() && now <= m.end.getTime()) ||
        chart.mahadasas[0];
      const resp = await fetch('/api/astro/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: lang,
          chartSummary: {
            name: chart.profile.name,
            dob: chart.profile.dob,
            tob: chart.profile.tob,
            place: chart.profile.place,
            lagna: RASIS[chart.lagna.rasiIndex].en,
            moonRasi: RASIS[chart.moonRasiIndex].en,
            nakshatra: `${NAKSHATRAS[chart.moonNakshatraIndex].en} Pada ${chart.moonPada}`,
            activeMahadasa: md ? `${md.lord} (score ${md.score}/100)` : 'N/A',
            chevvaiDosham: chart.chevvaiDosham.reasonEn,
            nagaDosham: chart.nagaDosham.reasonEn,
            planets: chart.planets.map((p) => ({
              planet: p.key,
              rasi: RASIS[p.rasiIndex].en,
              house: p.bhavaIndex + 1,
              degree: Number(p.degreeInRasi.toFixed(2)),
              dignity: p.dignity,
              retrograde: p.isRetrograde,
            })),
          },
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'AI generation failed.');
      setAiReport(data.report as AiReportPayload);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to generate AI report right now.');
    } finally {
      setLoading(false);
    }
  };

  // UTF-8 BOM CSV (Excel-safe Tamil!)
  const exportExcelCsv = () => {
    const rows: string[][] = [
      ['Section', 'Details'],
      ['Title', activeReport.title],
      ['Name', chart.profile.name],
      ['Date of Birth', chart.profile.dob],
      ['Time of Birth', formatTob12(chart.profile.tob)],
      ['Place', chart.profile.place],
      ['Janma Rasi', RASIS[chart.moonRasiIndex].en],
      ['Nakshatra', `${NAKSHATRAS[chart.moonNakshatraIndex].en} Pada ${chart.moonPada}`],
      ['Lagna', RASIS[chart.lagna.rasiIndex].en],
      ['Dasa Balance', `${PLANETS[chart.dasaBalance.lord].en} ${chart.dasaBalance.years}y ${chart.dasaBalance.months}m ${chart.dasaBalance.days}d`],
      ['Kathagam Rasi Palan', `${isTa ? rasiPalan.ta : rasiPalan.en} (Rating ${rasiPalan.rating}/5)`],
      ['Executive Summary', activeReport.executiveSummary],
      ['Career & Wealth', activeReport.careerWealth],
      ['Marriage & Family', activeReport.marriageFamily],
      ['Health & Vitality', activeReport.healthVitality],
      ['Property & Education', activeReport.propertyEducation],
      ['Transit & Dasa Outlook', activeReport.transitDasaOutlook],
      ['Remedies', activeReport.remediesActionPlan.join(' | ')],
      [],
      ['Planet', 'Rasi (D-1)', 'Degree', 'House', 'Navamsa (D-9)', 'Dignity', 'Retrograde'],
      ...[chart.lagna, ...chart.planets].map((p) => [
        isTa ? PLANETS[p.key].tamilName : PLANETS[p.key].en,
        isTa ? RASIS[p.rasiIndex].ta : RASIS[p.rasiIndex].en,
        `${p.degreeInRasi.toFixed(2)}`,
        `${p.bhavaIndex + 1}`,
        isTa ? RASIS[p.navamsaIndex].ta : RASIS[p.navamsaIndex].en,
        p.dignity,
        p.isRetrograde ? 'Yes' : 'No',
      ]),
    ];
    const csvCell = (val: unknown) => {
      const s = String(val ?? '');
      const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const csv = '\uFEFF' + rows.map((r) => r.map(csvCell).join(',')).join('\n');
    downloadBlob(csv, 'text/csv;charset=utf-8;', `${safeName}_Astro_Report.csv`);
  };

  // Word .DOC (HTML Word document with UTF-8 Tamil font support & escaped text)
  const exportWordDoc = () => {
    const esc = (val: unknown) =>
      String(val ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    const html = `<!doctype html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>${esc(activeReport.title)}</title>
<style>
  body { font-family: "Noto Sans Tamil", "Segoe UI", Arial, sans-serif; color: #1B1A17; line-height: 1.6; }
  h1 { color: #9E2A2B; border-bottom: 2px solid #9A6719; padding-bottom: 6px; }
  h2 { color: #9A6719; margin-top: 18px; }
  table { border-collapse: collapse; width: 100%; margin-top: 10px; }
  th, td { border: 1px solid #D3CCBE; padding: 6px 8px; text-align: left; font-size: 12px; }
  th { background: #F3F0EA; }
</style></head>
<body>
  <h1>${esc(activeReport.title)}</h1>
  <p><b>DOB:</b> ${esc(chart.profile.dob)} &nbsp;|&nbsp; <b>TOB:</b> ${esc(formatTob12(chart.profile.tob))} &nbsp;|&nbsp; <b>Place:</b> ${esc(chart.profile.place)}</p>
  <p><b>Janma Rasi:</b> ${esc(RASIS[chart.moonRasiIndex].en)} (${esc(RASIS[chart.moonRasiIndex].ta)}) &nbsp;|&nbsp; <b>Star:</b> ${esc(NAKSHATRAS[chart.moonNakshatraIndex].en)} Pada ${esc(chart.moonPada)} &nbsp;|&nbsp; <b>Lagna:</b> ${esc(RASIS[chart.lagna.rasiIndex].en)}</p>
  <h2>Kathagam Rasi Palan (${esc(RASIS[chart.moonRasiIndex].en)})</h2>
  <p>${esc(isTa ? rasiPalan.ta : rasiPalan.en)} (Rating: ${esc(rasiPalan.rating)}/5)</p>
  <h2>Executive Summary</h2><p>${esc(activeReport.executiveSummary)}</p>
  <h2>Career &amp; Wealth</h2><p>${esc(activeReport.careerWealth)}</p>
  <h2>Marriage &amp; Family</h2><p>${esc(activeReport.marriageFamily)}</p>
  <h2>Health &amp; Vitality</h2><p>${esc(activeReport.healthVitality)}</p>
  <h2>Property &amp; Education</h2><p>${esc(activeReport.propertyEducation)}</p>
  <h2>Transit &amp; Dasa Outlook (2026–2027)</h2><p>${esc(activeReport.transitDasaOutlook)}</p>
  <h2>Remedies &amp; Action Plan</h2><ul>${activeReport.remediesActionPlan.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
  <h2>Kathagam Planetary Placements</h2>
  <table><tr><th>Planet</th><th>Rasi</th><th>Degree</th><th>House</th><th>Navamsa</th><th>Dignity</th></tr>
  ${[chart.lagna, ...chart.planets].map((p) => `<tr><td>${esc(PLANETS[p.key].en)}</td><td>${esc(RASIS[p.rasiIndex].en)}</td><td>${esc(p.degreeInRasi.toFixed(2))}°</td><td>${esc(p.bhavaIndex + 1)}</td><td>${esc(RASIS[p.navamsaIndex].en)}</td><td>${esc(p.dignity)}</td></tr>`).join('')}
  </table>
</body></html>`;
    downloadBlob('\uFEFF' + html, 'application/msword;charset=utf-8', `${safeName}_Astro_Report.doc`);
  };

  const handlePrintPdf = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-[#1B1A17]/65 backdrop-blur-xs print-modal-wrapper"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-report-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-6xl max-h-[94vh] bg-[#FAF9F6] border border-[#D3CCBE] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Sticky Modal Header with Export + Voice/Video Actions */}
        <div className="px-5 sm:px-7 py-4 bg-white border-b border-[#E6E1D7] flex flex-wrap items-center justify-between gap-3 no-print shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <AstroBrandMark className="w-8 h-8 shrink-0" />
            <div className="min-w-0">
              <h2 id="ai-report-title" className="font-display text-lg sm:text-xl font-semibold text-[#1B1A17] truncate">
                {isTa ? 'முழு ஜாதகக் கட்டகம், ராசி பலன் & அறிக்கை' : 'Kathagam Rasi Palan & Predictive Report'}
              </h2>
              <p className="text-[11px] text-[#7B766C] truncate">
                {chart.profile.name} · Voice · Video · Timeline Charts · Excel · DOC · PDF
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setLayoutMode(layoutMode === 'media' ? 'split' : 'media')}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors ${
                layoutMode === 'media'
                  ? 'bg-[#1F6B48] border-[#1F6B48] text-white'
                  : 'border-[#1F6B48]/40 bg-[#1F6B48]/10 text-[#1F6B48] hover:bg-[#1F6B48]/18'
              }`}
            >
              <Volume2 className="w-3.5 h-3.5" />
              <Film className="w-3.5 h-3.5" />
              {isTa ? 'குரல் & வீடியோ' : 'Voice & Video'}
            </button>
            <button
              type="button"
              onClick={() => void generateWithAi()}
              disabled={loading}
              className="min-h-[38px] px-3.5 rounded-lg bg-[#9E2A2B] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#7D1E1F] disabled:opacity-60"
            >
              {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              {loading ? (isTa ? 'கணிக்கிறது...' : 'Generating...') : (isTa ? 'AI விரிவான பலன்' : 'Generate AI Insights')}
            </button>
            <button
              type="button"
              onClick={exportExcelCsv}
              className="min-h-[38px] px-3 rounded-lg border border-[#D3CCBE] bg-white text-[#1F6B48] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#F3F0EA]"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Excel
            </button>
            <button
              type="button"
              onClick={exportWordDoc}
              className="min-h-[38px] px-3 rounded-lg border border-[#D3CCBE] bg-white text-[#1B1A17] text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#F3F0EA]"
            >
              <FileType className="w-3.5 h-3.5" />
              DOC
            </button>
            <button
              type="button"
              onClick={handlePrintPdf}
              className="min-h-[38px] px-3 rounded-lg bg-[#1B1A17] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-[#33312C]"
            >
              <Printer className="w-3.5 h-3.5" />
              PDF / Print
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-w-[38px] min-h-[38px] rounded-lg flex items-center justify-center text-[#5C5850] hover:bg-[#F3F0EA]"
              aria-label="Close report modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Layout Switcher */}
        <div className="px-5 sm:px-7 py-2.5 bg-[#FAF9F6] border-b border-[#E6E1D7] flex flex-wrap items-center justify-between gap-3 no-print shrink-0">
          <span className="text-[11px] font-medium text-[#7B766C]">
            {isTa
              ? 'அறிக்கை, கட்டகம், குரல்/வீடியோ & கால வரைபடக் காட்சிகள்'
              : 'Report + Kathagam Rasi Palan · Voice & Video · Timeline Chart Views'}
          </span>
          <div className="flex flex-wrap items-center gap-1 bg-white p-1 rounded-lg border border-[#E6E1D7]">
            {([
              ['split', 'Report + Timeline Charts', 'அறிக்கை + கால வரைபடம்'],
              ['media', 'Voice & Video Studio', 'குரல் & வீடியோ'],
              ['timeline', 'Timeline Charts Full View', 'கால வரைபடம் மட்டும்'],
              ['report', 'Print Report + Kathagam', 'அறிக்கை & கட்டகம்'],
            ] as const).map(([key, en, ta]) => (
              <button
                type="button"
                key={key}
                onClick={() => setLayoutMode(key)}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded whitespace-nowrap ${
                  layoutMode === key ? 'bg-[#1B1A17] text-white' : 'text-[#5C5850] hover:text-[#1B1A17]'
                }`}
              >
                {isTa ? ta : en}
              </button>
            ))}
          </div>
        </div>

        {/* Modal Body */}
        <div id="birth-chart-pdf-book" className="flex-1 overflow-y-auto p-5 sm:p-8 bg-white">
          {error && (
            <div className="mb-5 p-3 rounded-xl border border-[#9E2A2B]/30 bg-[#9E2A2B]/[0.05] text-xs text-[#9E2A2B] no-print">
              {error}
            </div>
          )}

          {layoutMode === 'media' ? (
            <ReportMediaBriefing
              chart={chart}
              lang={lang}
              selectedDateIso={refDate}
              reportOverrides={activeReport}
            />
          ) : (
            <div
              className={`grid grid-cols-1 gap-7 items-start ${
                layoutMode === 'split' ? 'lg:grid-cols-12' : ''
              }`}
            >
              {layoutMode !== 'timeline' && (
                <div className={`${layoutMode === 'split' ? 'lg:col-span-7' : ''} space-y-7`}>
                  {/* Cover Header */}
                  <div className="border-b-2 border-[#9A6719] pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#9A6719] inline-flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5" />
                        {isTa ? 'வேலாயுதம் ஆஸ்ட்ரோ · அதிகாரப்பூர்வ அறிக்கை' : 'Velayutham Astro · Formal Consultation Report'}
                      </p>
                      <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#1B1A17]">
                        {activeReport.title}
                      </h1>
                      <p className="text-xs text-[#5C5850]">
                        {chart.profile.dob} · {formatTob12(chart.profile.tob)} · {chart.profile.place} ·{' '}
                        {isTa ? RASIS[chart.moonRasiIndex].ta : RASIS[chart.moonRasiIndex].en} ·{' '}
                        {isTa ? NAKSHATRAS[chart.moonNakshatraIndex].ta : NAKSHATRAS[chart.moonNakshatraIndex].en} ({chart.moonPada})
                        {chart.profile.gothram ? ` · ${chart.profile.gothram}` : ''}
                      </p>
                    </div>
                    {aiReport && (
                      <span className="text-[11px] font-semibold text-[#1F6B48]">
                        {isTa ? '✓ AI மூலம் விரிவாக்கப்பட்டது' : '✓ Enhanced with Generative AI'}
                      </span>
                    )}
                  </div>

                  {/* Person's Kathagam (Rasi D-1 & Navamsa D-9) + Personalized Rasi Palan */}
                  <section className="bg-[#FAF9F6] border border-[#E6E1D7] rounded-2xl p-5 space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#E6E1D7] pb-3">
                      <div>
                        <p className="text-xs font-semibold text-[#9A6719]">
                          {isTa ? 'ஜாதகரின் கட்டகம் & ராசி பலன்' : `${chart.profile.name}’s Kathagam & Rasi Palan`}
                        </p>
                        <h3 className="font-display text-lg font-semibold text-[#1B1A17]">
                          {isTa
                            ? `${RASIS[chart.moonRasiIndex].ta} ராசி (${NAKSHATRAS[chart.moonNakshatraIndex].ta}) · ${RASIS[chart.lagna.rasiIndex].ta} லக்னம்`
                            : `${RASIS[chart.moonRasiIndex].en} Moon · ${RASIS[chart.lagna.rasiIndex].en} Lagna`}
                        </h3>
                      </div>
                      <span className="text-xs font-semibold text-[#9E2A2B]">
                        {isTa ? saturnPhase.tagTa : saturnPhase.tagEn}
                      </span>
                    </div>

                    {/* Side-by-side Rasi (D-1) & Navamsa (D-9) Kathagams */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <SouthIndianChart chart={chart} mode="rasi" lang={lang} />
                      <SouthIndianChart chart={chart} mode="navamsa" lang={lang} />
                    </div>

                    {/* Personalized Rasi Palan Horizon Tabs & Verdict */}
                    <div className="bg-white border border-[#E6E1D7] rounded-xl p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#1B1A17]">
                          {isTa
                            ? `${RASIS[chart.moonRasiIndex].ta} தனிப்பட்ட ராசி பலன்`
                            : `Personalized ${RASIS[chart.moonRasiIndex].en} Rasi Palan`}
                        </span>
                        <div className="flex flex-wrap gap-1 no-print">
                          {REPORT_PALAN_HORIZONS.map((h) => (
                            <button
                              type="button"
                              key={h.key}
                              onClick={() => setPalanHorizon(h.key)}
                              className={`px-2 py-1 text-[11px] font-medium rounded-md ${
                                palanHorizon === h.key
                                  ? 'bg-[#9E2A2B] text-white'
                                  : 'bg-[#FAF9F6] text-[#5C5850] hover:bg-[#F3F0EA]'
                              }`}
                            >
                              {isTa ? h.ta : h.en}
                            </button>
                          ))}
                        </div>
                      </div>

                      <p className="text-sm text-[#1B1A17] leading-relaxed">
                        {isTa ? rasiPalan.ta : rasiPalan.en}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#5C5850] pt-2 border-t border-[#EFECE4]">
                        <span>
                          <strong className="text-[#1B1A17]">{isTa ? 'மதிப்பீடு:' : 'Rating:'}</strong>{' '}
                          <span className="font-mono font-semibold text-[#1F6B48]">{rasiPalan.rating}/5</span>
                        </span>
                        <span>
                          <strong className="text-[#1B1A17]">{isTa ? 'நிறம்:' : 'Colour:'}</strong>{' '}
                          {isTa ? RASIS[chart.moonRasiIndex].colorTa : RASIS[chart.moonRasiIndex].colorEn}
                        </span>
                        <span>
                          <strong className="text-[#1B1A17]">{isTa ? 'அதிர்ஷ்ட எண்:' : 'Lucky No:'}</strong>{' '}
                          <span className="font-mono">{RASIS[chart.moonRasiIndex].luckyNumber}</span>
                        </span>
                        <span>
                          <strong className="text-[#1B1A17]">{isTa ? 'திசை:' : 'Direction:'}</strong>{' '}
                          {isTa ? RASIS[chart.moonRasiIndex].directionTa : RASIS[chart.moonRasiIndex].directionEn}
                        </span>
                      </div>
                    </div>
                  </section>

                  {/* Visual Charts Trio */}
                  <AstroVisualCharts chart={chart} lang={lang} />

                  {/* Narrative Report Sections */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <ReportSection title={isTa ? 'முதன்மைச் சுருக்கம்' : 'Executive Summary'} body={activeReport.executiveSummary} spanFull />
                    <ReportSection title={isTa ? 'தொழில் & பொருளாதாரம்' : 'Career & Wealth'} body={activeReport.careerWealth} />
                    <ReportSection title={isTa ? 'திருமணம் & குடும்பம்' : 'Marriage & Family'} body={activeReport.marriageFamily} />
                    <ReportSection title={isTa ? 'ஆரோக்கியம் & ஆற்றல்' : 'Health & Vitality'} body={activeReport.healthVitality} />
                    <ReportSection title={isTa ? 'சொத்து, வாகனம் & கல்வி' : 'Property, Vehicles & Education'} body={activeReport.propertyEducation} />
                    <ReportSection title={isTa ? 'தசா–புத்தி & 2026–2027 பெயர்ச்சி' : 'Dasa & 2026–2027 Transit Outlook'} body={activeReport.transitDasaOutlook} spanFull />
                  </div>

                  <div className="bg-[#FAF7F1] border border-[#D3CCBE] rounded-2xl p-5 space-y-2.5">
                    <h3 className="font-display text-lg font-semibold text-[#9A6719]">
                      {isTa ? 'பரிந்துரைக்கப்படும் எளிய பரிகாரங்கள் & செயல் திட்டம்' : 'Practical Remedies & Action Plan'}
                    </h3>
                    <ul className="space-y-1.5 text-sm text-[#1B1A17]">
                      {activeReport.remediesActionPlan.map((step, i) => (
                        <li key={i} className="flex gap-2.5">
                          <span className="font-mono font-semibold text-[#9E2A2B]">0{i + 1}.</span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {layoutMode !== 'report' && (
                <div className={`${layoutMode === 'split' ? 'lg:col-span-5' : ''} no-print`}>
                  <ReportTimelineAccordion chart={chart} lang={lang} />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ReportSection({ title, body, spanFull }: { title: string; body: string; spanFull?: boolean }) {
  return (
    <div className={`p-5 rounded-2xl border border-[#E6E1D7] bg-[#FAF9F6] space-y-2 ${spanFull ? 'md:col-span-2' : ''}`}>
      <h3 className="font-display text-lg font-semibold text-[#1B1A17]">{title}</h3>
      <p className="text-sm text-[#5C5850] leading-relaxed whitespace-pre-line">{body}</p>
    </div>
  );
}
