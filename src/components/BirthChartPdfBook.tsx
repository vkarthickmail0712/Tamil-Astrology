import { useEffect, useMemo, useState } from 'react';
import { Download, Printer, X } from 'lucide-react';
import { NAKSHATRAS, PLANETS, RASIS, SOUTH_INDIAN_GRID } from '../data/constants';
import { generateAstrologerReport } from '../engine/astrologer';
import { formatDegrees } from '../engine/ephemeris';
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
  const birthPanch = useMemo(() => getPanchangamForDate(chart.profile.dob), [chart.profile.dob]);

  const isTa = reportLang === 'ta';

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

  const handleDownloadStandaloneHtml = () => {
    const el = document.getElementById('birth-chart-pdf-book');
    if (!el) return;
    const escTitle = String(chart.profile.name || 'Birth_Chart')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
    const safeFile = String(chart.profile.name || 'chart').replace(/[^\w\u0B80-\u0BFF-]+/g, '_');
    const html = `<!doctype html><html lang="${reportLang}"><head><meta charset="utf-8"><title>${escTitle} - Birth Chart Report</title><style>body{font-family:system-ui,'Noto Sans Tamil',sans-serif;color:#1b1a17;margin:0;padding:24px;background:#fff}section{page-break-after:always;margin-bottom:28px;border-bottom:1px solid #e6e1d7;padding-bottom:20px}table{width:100%;border-collapse:collapse;font-size:12px}th,td{border:1px solid #d3ccbe;padding:6px 8px;text-align:left}</style></head><body>${el.innerHTML}</body></html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${safeFile}_VelayuthamAstro_BirthChart.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#1B1A17]/75 backdrop-blur-sm overflow-y-auto print-modal-wrapper">
      {/* Sticky Toolbar (hidden on print) */}
      <div className="sticky top-0 z-20 bg-[#1B1A17] text-white px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 no-print">
        <div>
          <p className="font-display text-base font-semibold">
            {isTa ? 'முழு ஜாதகப் புத்தகம் (PDF)' : 'Complete Birth Chart PDF Book'}
          </p>
          <p className="text-[11px] text-white/70">
            {chart.profile.name} · 5 {isTa ? 'பக்கங்கள் · கிரக ஆய்வுடன்' : 'A4 pages · Planetary Insights included'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex bg-white/10 rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => setReportLang('en')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md ${reportLang === 'en' ? 'bg-white text-[#1B1A17]' : 'text-white/80'}`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setReportLang('ta')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md ${reportLang === 'ta' ? 'bg-white text-[#1B1A17]' : 'text-white/80'}`}
            >
              தமிழ்
            </button>
          </div>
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
            className="min-h-[38px] px-4 inline-flex items-center gap-1.5 text-xs font-semibold bg-[#9E2A2B] hover:bg-[#7D1E1F] text-white rounded-lg"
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

      {/* Multi-Page Printable A4 Book Canvas */}
      <div id="birth-chart-pdf-book" className="max-w-[820px] mx-auto my-6 space-y-6 px-3 sm:px-0">
        {/* PAGE 1: COVER, BIRTH METADATA, KATAMS & EXECUTIVE VERDICT */}
        <section className="pdf-page bg-white border border-[#D3CCBE] p-8 sm:p-10 space-y-6 shadow-sm">
          <div className="text-center border-b-2 border-[#8E7B60] pb-5 space-y-1">
            <p className="text-xs font-semibold text-[#9E2A2B] tracking-wide">
              {isTa ? 'உ · ஸ்ரீ குருபியோ நமஹ · சுபம்' : 'Velayutham Astro · Sidereal Horoscope & Planetary Analysis'}
            </p>
            <h1 className="font-display text-3xl font-bold text-[#1B1A17]">
              {chart.profile.name}
            </h1>
            <p className="text-xs text-[#5C5850]">
              {isTa
                ? `${chart.ayanamsaSystem === 'lahiri' ? 'திருக்கணித பஞ்சாங்கம்' : 'வாக்கிய பஞ்சாங்கம்'} · முழு ஜாதகக் குறிப்பு`
                : `${chart.ayanamsaSystem === 'lahiri' ? 'Lahiri (Chitrapaksha) Ayanamsa' : 'Vakya Panchangam'} · ${chart.ayanamsaDegrees.toFixed(2)}°`}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-2.5 text-xs border-b border-[#E6E1D7] pb-5">
            <InfoLine label={isTa ? 'பிறந்த தேதி' : 'Date of Birth'} value={chart.profile.dob} mono />
            <InfoLine label={isTa ? 'பிறந்த நேரம்' : 'Time of Birth'} value={chart.profile.tob} mono />
            <InfoLine label={isTa ? 'பிறந்த இடம்' : 'Place of Birth'} value={chart.profile.place} />
            <InfoLine label={isTa ? 'தமிழ் மாதம்' : 'Tamil Date'} value={`${birthPanch.tamilMonthTa} ${birthPanch.tamilDay}`} />
            <InfoLine label={isTa ? 'திதி / யோகம்' : 'Tithi / Yogam'} value={isTa ? `${birthPanch.tithiTa} · ${birthPanch.yogamTa}` : `${birthPanch.tithiEn} · ${birthPanch.yogamEn}`} />
            <InfoLine label={isTa ? 'லக்னம்' : 'Lagna'} value={isTa ? RASIS[chart.lagna.rasiIndex].ta : `${RASIS[chart.lagna.rasiIndex].en} (${formatDegrees(chart.lagna.degreeInRasi)})`} />
            <InfoLine label={isTa ? 'ஜென்ம ராசி' : 'Janma Rasi'} value={isTa ? RASIS[chart.moonRasiIndex].ta : RASIS[chart.moonRasiIndex].en} />
            <InfoLine label={isTa ? 'நட்சத்திரம்' : 'Nakshatra'} value={`${isTa ? NAKSHATRAS[chart.moonNakshatraIndex].ta : NAKSHATRAS[chart.moonNakshatraIndex].en} (${chart.moonPada})`} />
            <InfoLine label={isTa ? 'திசை இருப்பு' : 'Dasa Balance'} value={`${isTa ? PLANETS[chart.dasaBalance.lord].tamilName : PLANETS[chart.dasaBalance.lord].shortEn} ${chart.dasaBalance.years}y ${chart.dasaBalance.months}m`} mono />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <MiniKatam title={isTa ? 'ராசி (D-1)' : 'Rasi (D-1)'} buckets={rasiBuckets} lagnaRasi={chart.lagna.rasiIndex} />
            <MiniKatam title={isTa ? 'நவாம்சம் (D-9)' : 'Navamsa (D-9)'} buckets={navBuckets} lagnaRasi={chart.lagna.navamsaIndex} />
          </div>

          <div className="bg-[#FAF7F1] border border-[#DFD8CB] p-5 space-y-2">
            <p className="text-xs font-semibold text-[#9A6719]">
              {isTa ? 'ஜோதிடர் சுருக்கப் பார்வை' : 'Astrologer Executive Summary'}
            </p>
            <p className="font-display text-lg font-semibold text-[#1B1A17]">
              {isTa ? report.headlineTa : report.headlineEn}
            </p>
            <p className="text-xs text-[#5C5850] leading-relaxed">
              {isTa ? report.summaryTa : report.summaryEn}
            </p>
            <p className="text-xs text-[#1B1A17] pt-1 font-medium">
              {isTa ? report.activeTransitNoteTa : report.activeTransitNoteEn}
            </p>
          </div>
          <PageFooter page={1} total={5} name={chart.profile.name} />
        </section>

        {/* PAGE 2: SOLAR SYSTEM WHEEL + PLANETARY TABLE + ASHTAKAVARGA */}
        <section className="pdf-page bg-white border border-[#D3CCBE] p-8 sm:p-10 space-y-6 shadow-sm">
          <SectionHead
            title={isTa ? '02. சூரிய குடும்பக் கோள் நிலை & கிரக சாரம்' : '02. Sidereal Solar System & Planetary Table'}
            subtitle={isTa ? 'நிரயன பாகைகள், நட்சத்திர பாதங்கள் மற்றும் சர்வாஷ்டகவர்க்க பரல்கள்' : 'Exact sidereal longitudes, Nakshatra Padas, and Sarvashtakavarga bindus'}
          />

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <svg viewBox="0 0 360 360" className="w-64 h-64 shrink-0">
              <circle cx="180" cy="180" r="168" fill="#FAF7F1" stroke="#CFC6B8" strokeWidth="1.2" />
              <circle cx="180" cy="180" r="158" fill="#FFFFFF" stroke="#E6E1D7" strokeWidth="0.8" />
              {RASIS.map((r) => {
                const a = r.index * 30;
                const p1 = polar(180, 180, 28, a);
                const p2 = polar(180, 180, 168, a);
                const lp = polar(180, 180, 163, a + 15);
                return (
                  <g key={r.index}>
                    <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#EFECE4" strokeWidth="0.8" />
                    <text x={lp.x} y={lp.y} fontSize="6.5" textAnchor="middle" dominantBaseline="middle" fill="#7B766C">
                      {isTa ? r.ta.slice(0, 3) : r.code}
                    </text>
                  </g>
                );
              })}
              {(['moon', 'mercury', 'venus', 'sun', 'mars', 'rahu', 'jupiter', 'saturn'] as PlanetKey[]).map((k) => (
                <circle key={k} cx="180" cy="180" r={ORBIT_RADII[k]} fill="none" stroke="#E6E1D7" strokeWidth="0.8" />
              ))}
              <circle cx="180" cy="180" r="5" fill="#1F6B48" />
              {chart.planets.map((p) => {
                const k = p.key as PlanetKey;
                const pt = polar(180, 180, ORBIT_RADII[k], p.longitude);
                return (
                  <g key={k}>
                    <circle cx={pt.x} cy={pt.y} r="8" fill={PLANETS[k].color} stroke="#fff" strokeWidth="1" />
                    <text x={pt.x} y={pt.y + 0.5} fontSize="5.5" fontWeight="700" textAnchor="middle" dominantBaseline="middle" fill="#fff">
                      {isTa ? PLANETS[k].shortTa.slice(0, 2) : PLANETS[k].shortEn.slice(0, 2)}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="flex-1 w-full space-y-2 text-xs">
              <p className="font-semibold text-[#1B1A17]">
                {isTa ? 'முக்கிய பலங்கள் & கவனம்' : 'Key Strengths & Watch Areas'}
              </p>
              <ul className="space-y-1 text-[#1F6B48]">
                {(isTa ? report.strengthsTa : report.strengthsEn).map((s, i) => (
                  <li key={i}>• {s}</li>
                ))}
              </ul>
              <ul className="space-y-1 text-[#9E2A2B] pt-2">
                {(isTa ? report.watchAreasTa : report.watchAreasEn).map((s, i) => (
                  <li key={i}>• {s}</li>
                ))}
              </ul>
            </div>
          </div>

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
          <PageFooter page={2} total={5} name={chart.profile.name} />
        </section>

        {/* PAGE 3: YOGAS, DOSHAMS & PLANETS 1-4 */}
        <section className="pdf-page bg-white border border-[#D3CCBE] p-8 sm:p-10 space-y-5 shadow-sm">
          <SectionHead
            title={isTa ? '03. யோகங்கள், தோஷ ஆய்வு & கிரக பலன்கள் (பகுதி 1)' : '03. Classical Yogas & Planetary Insights (Part I)'}
            subtitle={isTa ? 'சூரியன், சந்திரன், செவ்வாய், புதன் ஆகியவற்றின் விரிவான ஜோதிடப் பார்வை' : 'Detected Yogas, Dosham balance, and deep insights for Sun, Moon, Mars & Mercury'}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {report.yogas.map((y) => (
              <div key={y.id} className="border border-[#DFD8CB] bg-[#FAF7F1] p-3.5">
                <p className={`text-xs font-bold ${y.tone === 'auspicious' ? 'text-[#1F6B48]' : 'text-[#9A6719]'}`}>
                  {isTa ? y.nameTa : y.nameEn}
                </p>
                <p className="text-[11px] text-[#5C5850] mt-1 leading-relaxed">{isTa ? y.descTa : y.descEn}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-3 text-xs border-y border-[#E6E1D7] py-3">
            <div>
              <span className="text-[#7B766C] block">{isTa ? 'செவ்வாய் தோஷம்' : 'Chevvai Dosham'}</span>
              <strong className={chart.chevvaiDosham.hasDosham ? 'text-[#9E2A2B]' : 'text-[#1F6B48]'}>
                {chart.chevvaiDosham.hasDosham ? (isTa ? 'உள்ளது' : 'Active') : isTa ? 'இல்லை / நிவர்த்தி' : 'Clear / Mitigated'}
              </strong>
            </div>
            <div>
              <span className="text-[#7B766C] block">{isTa ? 'நாகதோஷம்' : 'Nagadosham'}</span>
              <strong className={chart.nagaDosham.hasDosham ? 'text-[#9A6719]' : 'text-[#1F6B48]'}>
                {chart.nagaDosham.hasDosham ? (isTa ? 'அமைப்பு உண்டு' : 'Axis Present') : isTa ? 'இல்லை' : 'Clear'}
              </strong>
            </div>
            <div>
              <span className="text-[#7B766C] block">{isTa ? 'பாப சாம்யம்' : 'Papasamyam'}</span>
              <strong className="font-mono tabular-nums">{chart.papasamyamPoints} pts</strong>
            </div>
          </div>

          <div className="space-y-3.5">
            {report.planetInsights.slice(0, 4).map((ins) => (
              <InsightBlock key={ins.key} insight={ins} isTa={isTa} />
            ))}
          </div>
          <PageFooter page={3} total={5} name={chart.profile.name} />
        </section>

        {/* PAGE 4: PLANETS 5-9 (JUPITER, VENUS, SATURN, RAHU, KETU) */}
        <section className="pdf-page bg-white border border-[#D3CCBE] p-8 sm:p-10 space-y-4 shadow-sm">
          <SectionHead
            title={isTa ? '04. கிரக பலன்கள் & பரிகாரங்கள் (பகுதி 2)' : '04. Planetary Insights & Remedies (Part II)'}
            subtitle={isTa ? 'குரு, சுக்கிரன், சனி, ராகு, கேது ஆகியவற்றின் விரிவான வழிகாட்டல்' : 'Individual astrologer analysis, practical guidance, beeja slokas & remedies'}
          />

          <div className="space-y-3.5">
            {report.planetInsights.slice(4).map((ins) => (
              <InsightBlock key={ins.key} insight={ins} isTa={isTa} />
            ))}
          </div>
          <PageFooter page={4} total={5} name={chart.profile.name} />
        </section>

        {/* PAGE 5: 80-YEAR VIMSOTTARI DASA TIMELINE */}
        <section className="pdf-page bg-white border border-[#D3CCBE] p-8 sm:p-10 space-y-5 shadow-sm">
          <SectionHead
            title={isTa ? '05. 80 ஆண்டு விம்சோத்தரி தசா–புத்தி அட்டவணை' : '05. 80-Year Vimsottari Dasa Timeline'}
            subtitle={isTa ? 'மகாதிசை, கால அளவு மற்றும் முக்கியப் பலன்கள்' : 'Sequential Mahadasa cycles sliced from birth with strength scores'}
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
                  <tr key={idx} className={isNow ? 'bg-[#9E2A2B]/[0.06]' : ''}>
                    <td className="py-2 px-3 font-semibold">
                      {isTa ? `${PLANETS[md.lord].tamilName} திசை` : `${PLANETS[md.lord].en} Mahadasa`}
                      {isNow && <span className="ml-1.5 text-[#9E2A2B]">{isTa ? '(நடப்பு)' : '(Current)'}</span>}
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

          <p className="text-[11px] text-[#7B766C] leading-relaxed pt-4 border-t border-[#E6E1D7]">
            {isTa
              ? 'குறிப்பு: இந்த அறிக்கை பாரம்பரிய திருக்கணித/வாக்கிய ஜோதிடக் கணக்கீடுகளின் அடிப்படையில் வழிகாட்டலுக்காக உருவாக்கப்பட்டது. சுப காரியங்களுக்கு நேரில் அனுபவமுள்ள ஜோதிடரை ஆலோசிப்பது சிறந்தது.'
              : 'Note: This report is prepared from classical sidereal astronomical calculations for reflective guidance and family reference. For major ceremonial muhurthams, consult your family astrologer.'}
          </p>
          <PageFooter page={5} total={5} name={chart.profile.name} />
        </section>
      </div>
    </div>
  );
}

function SectionHead({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="border-b border-[#8E7B60]/50 pb-3">
      <h2 className="font-display text-xl font-bold text-[#1B1A17]">{title}</h2>
      <p className="text-xs text-[#7B766C] mt-0.5">{subtitle}</p>
    </div>
  );
}

function InfoLine({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="border-b border-dotted border-[#DFD8CB] pb-1">
      <span className="text-[10px] text-[#7B766C] block">{label}</span>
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
    <div className="grid grid-cols-4 grid-rows-4 aspect-square border-2 border-[#7A664C] bg-[#FFFEFC]">
      {SOUTH_INDIAN_GRID.map((cell, idx) => {
        if (cell.rasiIndex === null) {
          if (cell.row === 1 && cell.col === 1) {
            return (
              <div key="c" className="col-span-2 row-span-2 flex items-center justify-center border border-[#7A664C]/40 bg-[#FAF7F1] text-sm font-bold text-[#9E2A2B]">
                {title}
              </div>
            );
          }
          return null;
        }
        const items = buckets.get(cell.rasiIndex) || [];
        const isLag = cell.rasiIndex === lagnaRasi;
        return (
          <div key={idx} className={`relative border border-[#8E7B60]/60 p-1 flex flex-wrap content-center gap-x-1 ${isLag ? 'bg-[#9E2A2B]/[0.04]' : ''}`}>
            {isLag && (
              <svg className="absolute top-0 left-0 w-3 h-3 text-[#9E2A2B]" viewBox="0 0 12 12">
                <line x1="0" y1="9" x2="9" y2="0" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            )}
            {items.map((it, i) => (
              <span key={i} className="text-[10px] font-bold leading-tight" style={{ color: it.color }}>
                {it.label}
                {it.suffix && <span className="text-[8px] font-normal text-[#9E2A2B]">{it.suffix}</span>}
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
    <div className="border border-[#E6E1D7] p-3.5 bg-[#FFFEFC] space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold" style={{ color: meta.color }}>
            {isTa ? meta.tamilName : meta.en}
          </span>
          <span className="text-[11px] text-[#7B766C]">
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
      <p className="text-[11px] text-[#7B766C]">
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
    <div className="pt-4 mt-4 border-t border-[#EFECE4] flex items-center justify-between text-[10px] text-[#7B766C]">
      <span>Velayutham Astro · {name}</span>
      <span className="font-mono tabular-nums">Page {page} of {total}</span>
    </div>
  );
}
