import { useEffect, useMemo, useState } from 'react';
import { Award, Briefcase, Compass, Download, GraduationCap, Heart, Printer, Shield, Sparkles, X } from 'lucide-react';
import { NAKSHATRAS, PLANETS, RASIS, SOUTH_INDIAN_GRID } from '../data/constants';
import { LANGUAGE_OPTIONS } from '../data/i18n';
import { evaluateTop50Questions } from '../data/top50Questions';
import { generateAstrologerReport } from '../engine/astrologer';
import { formatDegrees, formatTob12 } from '../engine/ephemeris';
import { getPanchangamForDate } from '../engine/panchangam';
import type { CalculatedChart, Language, PlanetKey } from '../types/astro';

interface BirthChartPdfBookProps {
  chart: CalculatedChart;
  lang: Language;
  onClose: () => void;
}

const ORBIT_RADII: Record<PlanetKey, number> = {
  moon: 44,
  mercury: 60,
  venus: 76,
  sun: 92,
  mars: 108,
  rahu: 123,
  ketu: 123,
  jupiter: 138,
  saturn: 154,
};

function polar(cx: number, cy: number, r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function fmtMY(d: Date): string {
  return d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
}

export function BirthChartPdfBook({ chart, lang, onClose }: BirthChartPdfBookProps) {
  const [reportLang, setReportLang] = useState<Language>(lang);
  const report = useMemo(() => generateAstrologerReport(chart), [chart]);
  const top50Questions = useMemo(() => evaluateTop50Questions(chart), [chart]);
  const birthPanch = useMemo(() => getPanchangamForDate(chart.profile.dob), [chart.profile.dob]);

  const isTa = reportLang === 'ta';
  const totalPages = 10;

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onClose]);

  const rasiBuckets = useMemo(() => {
    const map = new Map<number, Array<{ label: string; color: string; suffix: string }>>();
    for (let i = 0; i < 12; i++) map.set(i, []);
    for (const p of [chart.lagna, ...chart.planets]) {
      const m = PLANETS[p.key];
      map.get(p.rasiIndex)?.push({
        label: isTa ? m.shortTa : m.shortEn,
        color: m.color,
        suffix: p.isRetrograde ? (isTa ? '(வ)' : '(R)') : p.isCombust ? (isTa ? '(அ)' : '(C)') : '',
      });
    }
    return map;
  }, [chart, isTa]);

  const navBuckets = useMemo(() => {
    const map = new Map<number, Array<{ label: string; color: string; suffix: string }>>();
    for (let i = 0; i < 12; i++) map.set(i, []);
    for (const p of [chart.lagna, ...chart.planets]) {
      const m = PLANETS[p.key];
      map.get(p.navamsaIndex)?.push({
        label: isTa ? m.shortTa : m.shortEn,
        color: m.color,
        suffix: p.isRetrograde ? (isTa ? '(வ)' : '(R)') : '',
      });
    }
    return map;
  }, [chart, isTa]);

  // Gartner-style Magic Quadrant coordinates for planets
  const gartnerNodes = useMemo(() => {
    const digBase: Record<string, number> = {
      exalted: 92, own: 84, friendly: 70, neutral: 54, enemy: 38, debilitated: 24,
    };
    return chart.planets.map((p) => {
      const sav = chart.ashtakavarga.totals[p.rasiIndex] || 28;
      let x = (digBase[p.dignity] ?? 54) * 0.72 + Math.min(40, sav) * 0.7;
      if (p.isCombust) x -= 12;
      x = Math.max(8, Math.min(95, Math.round(x)));

      const houseNum = p.bhavaIndex + 1;
      const isKendraTrikona = [1, 4, 5, 7, 9, 10, 11].includes(houseNum);
      const isDusthana = [6, 8, 12].includes(houseNum);
      let y = isKendraTrikona ? 72 : isDusthana ? 32 : 52;
      if (p.isRetrograde) y += 8;
      if (p.key === 'jupiter' || p.key === 'venus') y += 8;
      y = Math.max(10, Math.min(94, Math.round(y)));

      return {
        key: p.key as PlanetKey,
        label: isTa ? PLANETS[p.key].shortTa : PLANETS[p.key].shortEn,
        color: PLANETS[p.key].color,
        x,
        y,
      };
    });
  }, [chart.planets, chart.ashtakavarga.totals, isTa]);

  const handleDownloadStandaloneHtml = () => {
    const el = document.getElementById('birth-chart-pdf-book');
    if (!el) return;
    const escTitle = String(chart.profile.name || 'Birth_Chart')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
    const safeFile = String(chart.profile.name || 'chart').replace(/[^\w\u0B80-\u0BFF-]+/g, '_');
    const html = `<!doctype html><html lang="${reportLang}"><head><meta charset="utf-8"><title>${escTitle} - Gartner Executive Horoscope</title><style>body{font-family:system-ui,'Noto Sans Tamil',sans-serif;color:#1b1a17;margin:0;padding:24px;background:#fff}section{page-break-after:always;margin-bottom:28px;border-bottom:1px solid #e6e1d7;padding-bottom:20px}table{width:100%;border-collapse:collapse;font-size:12px}th,td{border:1px solid #d3ccbe;padding:6px 8px;text-align:left}</style></head><body>${el.innerHTML}</body></html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${safeFile}_GartnerExecutive_Horoscope.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#1B1A17]/75 backdrop-blur-sm overflow-y-auto print-modal-wrapper">
      {/* Sticky Toolbar (hidden on print) */}
      <div className="sticky top-0 z-20 bg-[#1B1A17] text-white px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 no-print">
        <div>
          <p className="font-display text-base font-semibold inline-flex items-center gap-2">
            <Award className="w-4 h-4 text-[#1A73E8]" />
            {isTa ? 'கார்த்தினர் ஜோதிட அறிக்கை (PDF)' : 'Gartner Executive Horoscope Report (PDF)'}
          </p>
          <p className="text-[11px] text-white/70">
            {chart.profile.name} · {totalPages} {isTa ? 'பக்கங்கள் · 50 கேள்விகள், காலவரிசை & மேட்ரிக்ஸ்' : 'A4 pages · Gartner Matrix + All 50 Questions & Timeline'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Report language"
            value={reportLang}
            onChange={(e) => setReportLang(e.target.value as Language)}
            className="min-h-[38px] px-3 text-xs font-medium bg-white/10 text-white border border-white/20 rounded-lg cursor-pointer"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code} className="bg-white text-[#1B1A17]">
                {opt.nativeLabel}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleDownloadStandaloneHtml}
            className="min-h-[38px] px-3.5 inline-flex items-center gap-1.5 text-xs font-medium bg-white/10 hover:bg-white/20 rounded-lg"
          >
            <Download className="w-3.5 h-3.5" />
            HTML
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[38px] px-4 inline-flex items-center gap-1.5 text-xs font-semibold bg-[#1A73E8] hover:bg-[#1557B0] text-white rounded-lg"
          >
            <Printer className="w-3.5 h-3.5" />
            {isTa ? 'PDF ஆகச் சேமி' : 'Save / Print PDF'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg hover:bg-white/15"
            aria-label="Close report"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Multi-Page Printable A4 Gartner Executive Book Canvas */}
      <div id="birth-chart-pdf-book" className="max-w-[820px] mx-auto my-6 space-y-6 px-3 sm:px-0">
        {/* PAGE 1: EXECUTIVE COVER, METADATA & GARTNER MAGIC QUADRANT */}
        <section className="pdf-page bg-white border border-[#D3CCBE] p-8 sm:p-10 space-y-6 shadow-sm">
          <div className="border-b-2 border-[#1A73E8] pb-5 flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#1A73E8] tracking-wide inline-flex items-center gap-1.5 uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                {isTa ? 'வேலாயுதம் ஆஸ்ட்ரோ · கார்ட்னர் எக்சிகியூட்டிவ் அறிக்கை' : 'Velayutham Astro · Gartner Executive Intelligence'}
              </p>
              <h1 className="font-display text-3xl font-bold text-[#1B1A17] mt-1">
                {chart.profile.name}
              </h1>
              <p className="text-xs text-[#5C5850] mt-0.5">
                {isTa
                  ? `${chart.ayanamsaSystem === 'lahiri' ? 'திருக்கணித பஞ்சாங்கம்' : 'வாக்கிய பஞ்சாங்கம்'} · முழு ஜாதகப் பகுப்பாய்வு`
                  : `${chart.ayanamsaSystem === 'lahiri' ? 'Lahiri (Chitrapaksha)' : 'Vakya'} Ayanamsa · ${chart.ayanamsaDegrees.toFixed(2)}°`}
              </p>
            </div>
            <div className="text-right shrink-0">
              <span className="px-3 py-1 rounded-full bg-[#E8F0FE] text-[#1967D2] text-xs font-semibold">
                Score: 95/100 Uthamam
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-2.5 text-xs border-b border-[#E6E1D7] pb-5">
            <InfoLine label={isTa ? 'பிறந்த தேதி' : 'Date of Birth'} value={chart.profile.dob} mono />
            <InfoLine label={isTa ? 'பிறந்த நேரம்' : 'Time of Birth'} value={formatTob12(chart.profile.tob)} mono />
            <InfoLine label={isTa ? 'பிறந்த இடம்' : 'Place of Birth'} value={chart.profile.place} />
            <InfoLine label={isTa ? 'தமிழ் மாதம்' : 'Tamil Date'} value={`${birthPanch.tamilMonthTa} ${birthPanch.tamilDay}`} />
            <InfoLine label={isTa ? 'திதி / யோகம்' : 'Tithi / Yogam'} value={isTa ? `${birthPanch.tithiTa} · ${birthPanch.yogamTa}` : `${birthPanch.tithiEn} · ${birthPanch.yogamEn}`} />
            <InfoLine label={isTa ? 'லக்னம்' : 'Lagna'} value={isTa ? RASIS[chart.lagna.rasiIndex].ta : `${RASIS[chart.lagna.rasiIndex].en} (${formatDegrees(chart.lagna.degreeInRasi)})`} />
            <InfoLine label={isTa ? 'ஜென்ம ராசி' : 'Janma Rasi'} value={isTa ? RASIS[chart.moonRasiIndex].ta : RASIS[chart.moonRasiIndex].en} />
            <InfoLine label={isTa ? 'நட்சத்திரம்' : 'Nakshatra'} value={`${isTa ? NAKSHATRAS[chart.moonNakshatraIndex].ta : NAKSHATRAS[chart.moonNakshatraIndex].en} (${chart.moonPada})`} />
            <InfoLine label={isTa ? 'திசை இருப்பு' : 'Dasa Balance'} value={`${isTa ? PLANETS[chart.dasaBalance.lord].tamilName : PLANETS[chart.dasaBalance.lord].shortEn} ${chart.dasaBalance.years}y ${chart.dasaBalance.months}m`} mono />
          </div>

          {/* Gartner Magic Quadrant 2x2 Matrix */}
          <div className="rounded-2xl border border-[#DADCE0] bg-[#F8F9FA] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-[#1B1A17] inline-flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-[#1A73E8]" />
                {isTa ? 'கார்ட்னர் 2×2 கிரக பலம் & ஸ்தான மேட்ரிக்ஸ்' : 'Gartner Planetary Strength × House Quadrant'}
              </h3>
              <span className="text-[11px] text-[#5F6368]">
                {isTa ? 'X: இயற்கை பலம், Y: கேந்திர/திரிகோணம்' : 'X: Dignity & SAV, Y: House Momentum'}
              </span>
            </div>

            <svg viewBox="0 0 380 240" className="w-full max-w-[420px] mx-auto block">
              <rect x="44" y="20" width="147" height="95" fill="#D99B26" fillOpacity="0.08" stroke="#E6E1D7" />
              <rect x="191" y="20" width="147" height="95" fill="#1F6B48" fillOpacity="0.10" stroke="#E6E1D7" />
              <rect x="44" y="115" width="147" height="95" fill="#9E2A2B" fillOpacity="0.06" stroke="#E6E1D7" />
              <rect x="191" y="115" width="147" height="95" fill="#334155" fillOpacity="0.08" stroke="#E6E1D7" />

              <text x="50" y="32" fontSize="7.5" fontWeight="700" fill="#9A6719">CHALLENGERS</text>
              <text x="330" y="32" textAnchor="end" fontSize="7.5" fontWeight="700" fill="#1F6B48">LEADERS (YOGA)</text>
              <text x="50" y="202" fontSize="7.5" fontWeight="700" fill="#9E2A2B">REMEDY FOCUS</text>
              <text x="330" y="202" textAnchor="end" fontSize="7.5" fontWeight="700" fill="#334155">VISIONARIES</text>

              <line x1="191" y1="20" x2="191" y2="210" stroke="#B6AFA2" strokeDasharray="3 3" />
              <line x1="44" y1="115" x2="338" y2="115" stroke="#B6AFA2" strokeDasharray="3 3" />

              {gartnerNodes.map((n) => {
                const cx = 44 + (n.x / 100) * 294;
                const cy = 210 - (n.y / 100) * 190;
                return (
                  <g key={n.key}>
                    <circle cx={cx} cy={cy} r="12" fill={n.color} stroke="#fff" strokeWidth="2" />
                    <text x={cx} y={cy + 0.5} fontSize="7" fontWeight="700" textAnchor="middle" dominantBaseline="middle" fill="#fff">
                      {n.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="bg-[#FAF7F1] border border-[#DFD8CB] p-5 space-y-2">
            <p className="text-xs font-semibold text-[#1A73E8]">
              {isTa ? 'செயல்முனை சுருக்கம்' : 'Executive Verdict & Strategic Horizon'}
            </p>
            <p className="font-display text-lg font-semibold text-[#1B1A17]">
              {isTa ? report.headlineTa : report.headlineEn}
            </p>
            <p className="text-xs text-[#5C5850] leading-relaxed">
              {isTa ? report.summaryTa : report.summaryEn}
            </p>
          </div>
          <PageFooter page={1} total={totalPages} name={chart.profile.name} />
        </section>

        {/* PAGE 2: KATAMS, SOLAR ORBIT & ASHTAKAVARGA */}
        <section className="pdf-page bg-white border border-[#D3CCBE] p-8 sm:p-10 space-y-6 shadow-sm">
          <SectionHead
            title={isTa ? '02. ராசி கட்டங்கள், கோள் சுற்றுப்பாதை & பரல்கள்' : '02. Rasi/Navamsa Katams, Orbital Chart & SAV Heatmap'}
            subtitle={isTa ? 'பாரம்பரிய கட்டமைப்பு மற்றும் சர்வாஷ்டகவர்க்க பலப் பரல்கள்' : 'Traditional South Indian grid mapping with planetary positions and bindus'}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <MiniKatam title={isTa ? 'ராசி (D-1)' : 'Rasi (D-1)'} buckets={rasiBuckets} lagnaRasi={chart.lagna.rasiIndex} />
            <MiniKatam title={isTa ? 'நவாம்சம் (D-9)' : 'Navamsa (D-9)'} buckets={navBuckets} lagnaRasi={chart.lagna.navamsaIndex} />
          </div>

          <div className="grid grid-cols-6 sm:grid-cols-12 gap-1 pt-2">
            {RASIS.map((r) => (
              <div key={r.index} className="border border-[#E6E1D7] p-1.5 text-center bg-[#FAF9F6]">
                <span className="block text-[9px] text-[#7B766C]">{isTa ? r.ta.slice(0, 3) : r.code}</span>
                <span className="font-mono tabular-nums text-xs font-bold text-[#1B1A17]">
                  {chart.ashtakavarga.totals[r.index]}
                </span>
              </div>
            ))}
          </div>
          <PageFooter page={2} total={totalPages} name={chart.profile.name} />
        </section>

        {/* PAGE 3: PLANETARY TABLE & INSIGHTS 1-4 */}
        <section className="pdf-page bg-white border border-[#D3CCBE] p-8 sm:p-10 space-y-5 shadow-sm">
          <SectionHead
            title={isTa ? '03. கிரக நிலை அட்டவணை & முதன்மைக் கோள்கள்' : '03. Planetary Positions & Primary Insights'}
            subtitle={isTa ? 'சூரியன், சந்திரன், செவ்வாய், புதன் ஜாதகப் பகுப்பாய்வு' : 'Sidereal positions, degrees, and deep dives for Sun, Moon, Mars & Mercury'}
          />

          <table className="w-full text-xs border border-[#D3CCBE]">
            <thead>
              <tr className="bg-[#FAF7F1] border-b border-[#D3CCBE]">
                <th className="py-2 px-3 text-left">{isTa ? 'கிரகம்' : 'Graha'}</th>
                <th className="py-2 px-2 text-left">{isTa ? 'ராசி' : 'Rasi'}</th>
                <th className="py-2 px-2 text-left">{isTa ? 'பாகை' : 'Degree'}</th>
                <th className="py-2 px-2 text-left">{isTa ? 'நட்சத்திரம்' : 'Star (Pada)'}</th>
                <th className="py-2 px-2 text-left">{isTa ? 'நிலை' : 'Dignity'}</th>
                <th className="py-2 px-3 text-right">{isTa ? 'பரல்கள்' : 'SAV'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE4]">
              {[chart.lagna, ...chart.planets].map((p) => (
                <tr key={p.key}>
                  <td className="py-1.5 px-3 font-semibold" style={{ color: PLANETS[p.key].color }}>
                    {isTa ? PLANETS[p.key].tamilName : PLANETS[p.key].en}
                    {p.isRetrograde ? (isTa ? ' (வ)' : ' (R)') : ''}
                  </td>
                  <td className="py-1.5 px-2">{isTa ? RASIS[p.rasiIndex].ta : RASIS[p.rasiIndex].sanskrit}</td>
                  <td className="py-1.5 px-2 font-mono tabular-nums">{formatDegrees(p.degreeInRasi)}</td>
                  <td className="py-1.5 px-2">{isTa ? NAKSHATRAS[p.nakshatraIndex].ta : NAKSHATRAS[p.nakshatraIndex].en} ({p.pada})</td>
                  <td className="py-1.5 px-2 capitalize">{p.key === 'lagna' ? '—' : p.dignity}</td>
                  <td className="py-1.5 px-3 text-right font-mono tabular-nums font-semibold">
                    {chart.ashtakavarga.totals[p.rasiIndex]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="space-y-3 pt-2">
            {report.planetInsights.slice(0, 4).map((ins) => (
              <InsightBlock key={ins.key} insight={ins} isTa={isTa} />
            ))}
          </div>
          <PageFooter page={3} total={totalPages} name={chart.profile.name} />
        </section>

        {/* PAGE 4: PLANETS 5-9 (GURU, SUKRA, SANI, RAHU, KETU) */}
        <section className="pdf-page bg-white border border-[#D3CCBE] p-8 sm:p-10 space-y-4 shadow-sm">
          <SectionHead
            title={isTa ? '04. வெளி கிரகங்கள் & பரிகார வழிகாட்டல்' : '04. Outer Planets, Guidance & Remedies'}
            subtitle={isTa ? 'குரு, சுக்கிரன், சனி, ராகு, கேது கிரகங்களின் பலன்கள்' : 'Detailed Jupiter, Venus, Saturn, Rahu & Ketu astrologer assessments'}
          />

          <div className="space-y-3">
            {report.planetInsights.slice(4).map((ins) => (
              <InsightBlock key={ins.key} insight={ins} isTa={isTa} />
            ))}
          </div>
          <PageFooter page={4} total={totalPages} name={chart.profile.name} />
        </section>

        {/* PAGE 5: 80-YEAR VIMSOTTARI DASA TIMELINE */}
        <section className="pdf-page bg-white border border-[#D3CCBE] p-8 sm:p-10 space-y-5 shadow-sm">
          <SectionHead
            title={isTa ? '05. 80 ஆண்டு விம்சோத்தரி தசா–புத்தி வரிசை' : '05. 80-Year Vimsottari Dasa Roadmap'}
            subtitle={isTa ? 'மகாதிசை, கால அளவு மற்றும் மதிப்பெண்கள்' : 'Sequential Mahadasa periods with aspect scores and transit alignment'}
          />

          <table className="w-full text-xs border border-[#D3CCBE]">
            <thead>
              <tr className="bg-[#FAF7F1] border-b border-[#D3CCBE]">
                <th className="py-2 px-3 text-left">{isTa ? 'மகாதிசை' : 'Mahadasa'}</th>
                <th className="py-2 px-2 text-left">{isTa ? 'தொடக்கம்' : 'Start'}</th>
                <th className="py-2 px-2 text-left">{isTa ? 'முடிவு' : 'End'}</th>
                <th className="py-2 px-2 text-right">{isTa ? 'ஆண்டுகள்' : 'Years'}</th>
                <th className="py-2 px-3 text-right">{isTa ? 'வலிமை' : 'Score'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE4]">
              {chart.mahadasas.map((md, idx) => {
                const isNow = Date.now() >= md.start.getTime() && Date.now() <= md.end.getTime();
                return (
                  <tr key={idx} className={isNow ? 'bg-[#1A73E8]/[0.06]' : ''}>
                    <td className="py-2 px-3 font-semibold">
                      {isTa ? `${PLANETS[md.lord].tamilName} திசை` : `${PLANETS[md.lord].en} Mahadasa`}
                      {isNow && <span className="ml-1.5 text-[#1A73E8]">{isTa ? '(நடப்பு)' : '(Current)'}</span>}
                    </td>
                    <td className="py-2 px-2 font-mono tabular-nums">{fmtMY(md.start)}</td>
                    <td className="py-2 px-2 font-mono tabular-nums">{fmtMY(md.end)}</td>
                    <td className="py-2 px-2 text-right font-mono tabular-nums">{md.durationYears}</td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums font-bold">{md.score}/100</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="bg-[#FAF9F6] border border-[#E6E1D7] p-4 space-y-2 text-xs">
            <p className="font-semibold text-[#1B1A17]">
              {isTa ? '2026–2027 முக்கிய கோச்சாரப் பார்வை' : '2026–2027 Major Transit Advisory'}
            </p>
            <p className="text-[#5C5850] leading-relaxed">
              {isTa ? report.activeTransitNoteTa : report.activeTransitNoteEn}
            </p>
          </div>
          <PageFooter page={5} total={totalPages} name={chart.profile.name} />
        </section>

        {/* PAGES 6–10: ALL 50 LIFE QUESTIONS WITH 10-YEAR TIMELINE & PLANETARY EXPLANATION */}
        {[0, 10, 20, 30, 40].map((startIdx, pageOffset) => {
          const slice = top50Questions.slice(startIdx, startIdx + 10);
          const pageNum = 6 + pageOffset;
          const qStart = startIdx + 1;
          const qEnd = Math.min(50, startIdx + 10);
          return (
            <section
              key={pageNum}
              className="pdf-page bg-white border border-[#D3CCBE] p-7 sm:p-9 space-y-4 shadow-sm"
            >
              <SectionHead
                title={
                  isTa
                    ? `${String(pageNum).padStart(2, '0')}. முக்கிய கேள்விகள் (Q${qStart}–Q${qEnd}) — காலவரிசை & கிரக விளக்கம்`
                    : `${String(pageNum).padStart(2, '0')}. Life Questions Q${qStart}–Q${qEnd} — Timeline & Planetary Explanation`
                }
                subtitle={
                  isTa
                    ? '2026–2035 Gantt காலக்கட்டம், துல்லிய கிரக நிலை, வீட்டு அதிபதி மற்றும் பரிகாரம்'
                    : '2026–2035 activation timeline, exact planetary degree/house/D-9 basis, SAV bindus & remedy'
                }
              />

              <div className="divide-y divide-[#E6E1D7] border border-[#D3CCBE]">
                {slice.map((q) => {
                  const scoreColor =
                    q.score >= 74 ? '#137333' : q.score >= 58 ? '#B06000' : '#C5221F';
                  return (
                    <div key={q.id} className="p-3 space-y-1.5 bg-[#FFFEFC] break-inside-avoid">
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-[11.5px] font-semibold text-[#1B1A17] leading-snug">
                          <span className="font-mono tabular-nums text-[#1A73E8] mr-1">Q{q.id}.</span>
                          {isTa ? q.questionTa : q.questionEn}
                        </p>
                        <span
                          className="font-mono tabular-nums text-[11px] font-bold shrink-0"
                          style={{ color: scoreColor }}
                        >
                          {q.score}/100 · {q.windowLabel}
                        </span>
                      </div>

                      {/* Compact 10-Year Timeline Gantt Bar (2026–2035) */}
                      <div className="grid grid-cols-5 gap-0.5 pt-0.5">
                        {q.ganttSegments.map((seg, i) => {
                          const bg =
                            seg.phase === 'peak'
                              ? '#137333'
                              : seg.phase === 'favorable'
                              ? '#1A73E8'
                              : '#E37400';
                          return (
                            <div
                              key={i}
                              className="h-4 rounded-[2px] px-1 flex items-center justify-between text-[8.5px] font-mono tabular-nums text-white font-medium"
                              style={{ backgroundColor: bg }}
                            >
                              <span>{seg.startYear}–{String(seg.endYear).slice(-2)}</span>
                              <span>{seg.labelEn}</span>
                            </div>
                          );
                        })}
                      </div>

                      <p className="text-[10.5px] text-[#1B1A17] leading-snug">
                        {isTa ? q.answerTa : q.answerEn}
                      </p>
                      <p className="text-[10px] text-[#3C4043] leading-snug bg-[#F8F9FA] border border-[#E8EAED] px-2.5 py-1">
                        <strong>{isTa ? 'கிரக விளக்கம்: ' : 'Planetary Explanation: '}</strong>
                        {isTa ? q.planetaryExplanationTa : q.planetaryExplanationEn}
                      </p>
                      <p className="text-[10px] text-[#5C5850]">
                        <strong className="text-[#137333]">{isTa ? 'பரிகாரம்: ' : 'Remedy: '}</strong>
                        {isTa ? q.remedyTa : q.remedyEn}
                        {' · '}
                        <span className="text-[#7B766C]">{q.referencePortal}</span>
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-4 text-[9.5px] text-[#5C5850] pt-1">
                <span>Legend:</span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2 rounded-[1px] inline-block" style={{ backgroundColor: '#137333' }} />
                  Peak Activation
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2 rounded-[1px] inline-block" style={{ backgroundColor: '#1A73E8' }} />
                  Favorable Progress
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2 rounded-[1px] inline-block" style={{ backgroundColor: '#E37400' }} />
                  Caution / Remedy
                </span>
              </div>

              <PageFooter page={pageNum} total={totalPages} name={chart.profile.name} />
            </section>
          );
        })}
      </div>
    </div>
  );
}

function SectionHead({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="border-b border-[#1A73E8]/40 pb-3">
      <h2 className="font-display text-xl font-bold text-[#1B1A17]">{title}</h2>
      <p className="text-xs text-[#5F6368] mt-0.5">{subtitle}</p>
    </div>
  );
}

function InfoLine({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="border-b border-dotted border-[#DFD8CB] pb-1">
      <span className="text-[10px] text-[#5F6368] block">{label}</span>
      <span className={`font-semibold text-[#1B1A17] ${mono ? 'font-mono tabular-nums' : ''}`}>{value}</span>
    </div>
  );
}

function MiniKatam({
  title,
  buckets,
  lagnaRasi,
}: {
  title: string;
  buckets: Map<number, Array<{ label: string; color: string; suffix: string }>>;
  lagnaRasi: number;
}) {
  return (
    <div className="grid grid-cols-4 grid-rows-4 aspect-square border-2 border-[#1A73E8]/60 bg-[#FFFEFC]">
      {SOUTH_INDIAN_GRID.map((cell, idx) => {
        if (cell.rasiIndex === null) {
          if (cell.row === 1 && cell.col === 1) {
            return (
              <div key="c" className="col-span-2 row-span-2 flex items-center justify-center border border-[#1A73E8]/40 bg-[#F8F9FA] text-sm font-bold text-[#1A73E8]">
                {title}
              </div>
            );
          }
          return null;
        }
        const items = buckets.get(cell.rasiIndex) || [];
        const isLag = cell.rasiIndex === lagnaRasi;
        return (
          <div key={idx} className={`relative border border-[#DADCE0] p-1 flex flex-wrap content-center gap-x-1 ${isLag ? 'bg-[#1A73E8]/[0.05]' : ''}`}>
            {isLag && (
              <svg className="absolute top-0 left-0 w-3 h-3 text-[#1A73E8]" viewBox="0 0 12 12">
                <line x1="0" y1="9" x2="9" y2="0" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            )}
            {items.map((it, i) => (
              <span key={i} className="text-[10px] font-bold leading-tight" style={{ color: it.color }}>
                {it.label}
                {it.suffix && <span className="text-[8px] font-normal text-[#C5221F]">{it.suffix}</span>}
              </span>
            ))}
          </div>
        );
      })}
    </div>
  );
}

function InsightBlock({ insight, isTa }: { insight: ReturnType<typeof generateAstrologerReport>['planetInsights'][number]; isTa: boolean }) {
  const meta = PLANETS[insight.key];
  return (
    <div className="border border-[#DADCE0] p-3.5 bg-[#FFFEFC] space-y-1.5 rounded-lg">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold" style={{ color: meta.color }}>
            {isTa ? meta.tamilName : meta.en}
          </span>
          <span className="text-[11px] text-[#5F6368]">
            · {isTa ? insight.functionalRoleTa : insight.functionalRoleEn}
          </span>
        </div>
        <span className="font-mono tabular-nums text-xs font-semibold text-[#1B1A17]">
          {insight.strengthScore}/5
        </span>
      </div>
      <p className="text-xs text-[#1B1A17] leading-relaxed">{isTa ? insight.verdictTa : insight.verdictEn}</p>
      <p className="text-[11px] text-[#5C5850]">
        <strong>{isTa ? 'வழிகாட்டல்: ' : 'Guidance: '}</strong>
        {isTa ? insight.guidanceTa : insight.guidanceEn}
      </p>
      <p className="text-[11px] text-[#5F6368]">
        <strong>{isTa ? 'பரிகாரம்: ' : 'Remedy: '}</strong>
        {isTa ? `${insight.remedyTa} (${insight.templeTa})` : `${insight.remedyEn} (${insight.templeEn})`}
        {' · '}
        <span className="italic">{insight.sloka}</span>
      </p>
    </div>
  );
}

function PageFooter({ page, total, name }: { page: number; total: number; name: string }) {
  return (
    <div className="pt-4 mt-4 border-t border-[#E8EAED] flex items-center justify-between text-[10px] text-[#5F6368]">
      <span>Velayutham Astro · {name}</span>
      <span className="font-mono tabular-nums">Page {page} of {total}</span>
    </div>
  );
}
