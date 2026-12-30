import { useMemo, useState } from 'react';
import {
  Activity,
  ChevronDown,
  ChevronRight,
  GanttChartSquare,
  Grid,
  Layers,
} from 'lucide-react';
import { NAKSHATRAS, PLANETS, RASIS } from '../data/constants';
import {
  getPanchangamForDate,
  getRasiPalanPrediction,
  getUserPanchangamInsights,
  TRANSIT_EVENTS_2026_2027,
  type PanchangamOptions,
} from '../engine/panchangam';
import type { CalculatedChart, Language } from '../types/astro';

interface ReportTimelineAccordionProps {
  chart: CalculatedChart;
  lang: Language;
}

type DrillMode = 'full_tree' | 'quarter' | 'month' | 'week';
type ChartViewMode = 'trajectory' | 'gantt' | 'heatmap';

const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_TA = ['ஜன', 'பிப்', 'மார்', 'ஏப்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆக', 'செப்', 'அக்', 'நவ', 'டிச'];

const YEARS = [2026, 2027, 2028];

interface WeekBucket {
  id: string;
  weekNum: number;
  labelEn: string;
  labelTa: string;
  days: string[]; // YYYY-MM-DD
}

function getWeeksForMonth(year: number, month1To12: number): WeekBucket[] {
  const daysInMonth = new Date(Date.UTC(year, month1To12, 0)).getUTCDate();
  const buckets: WeekBucket[] = [];
  let w = 1;
  for (let start = 1; start <= daysInMonth; start += 7) {
    const end = Math.min(daysInMonth, start + 6);
    const days: string[] = [];
    for (let d = start; d <= end; d++) {
      days.push(`${year}-${String(month1To12).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
    }
    buckets.push({
      id: `${year}-${month1To12}-w${w}`,
      weekNum: w,
      labelEn: `Week ${w} (${String(start).padStart(2, '0')}–${String(end).padStart(2, '0')})`,
      labelTa: `வாரம் ${w} (${String(start).padStart(2, '0')}–${String(end).padStart(2, '0')})`,
      days,
    });
    w++;
  }
  return buckets;
}

function smoothPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx.toFixed(1)} ${p0.y.toFixed(1)}, ${cx.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

export function ReportTimelineAccordion({ chart, lang }: ReportTimelineAccordionProps) {
  const isTa = lang === 'ta';
  const [chartView, setChartView] = useState<ChartViewMode>('trajectory');
  const [drillMode, setDrillMode] = useState<DrillMode>('full_tree');
  const [activeYear, setActiveYear] = useState<number>(2026);
  const [focusMonth, setFocusMonth] = useState<number>(12); // 1..12
  const [openYears, setOpenYears] = useState<Record<number, boolean>>({ 2026: true });
  const [openHalves, setOpenHalves] = useState<Record<string, boolean>>({ '2026-H2': true });
  const [openQuarters, setOpenQuarters] = useState<Record<string, boolean>>({ '2026-Q4': true });
  const [openMonths, setOpenMonths] = useState<Record<string, boolean>>({ '2026-12': true });
  const [openWeeks, setOpenWeeks] = useState<Record<string, boolean>>({ '2026-12-w5': true });
  const [selectedDayIso, setSelectedDayIso] = useState<string>('2026-12-30');

  const panchangamOpts: PanchangamOptions = useMemo(
    () => ({
      ayanamsa: chart.ayanamsaSystem,
      lat: chart.profile.lat,
      lon: chart.profile.lon,
      tzOffset: chart.profile.tzOffset,
      place: chart.profile.place,
    }),
    [
      chart.ayanamsaSystem,
      chart.profile.lat,
      chart.profile.lon,
      chart.profile.tzOffset,
      chart.profile.place,
    ]
  );

  const toggle = (setter: React.Dispatch<React.SetStateAction<Record<string, boolean>>>, key: string) => {
    setter((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const getActiveDasaTag = (iso: string) => {
    const t = Date.parse(`${iso}T00:00:00Z`);
    const md = chart.mahadasas.find((m) => t >= m.start.getTime() && t <= m.end.getTime()) || chart.mahadasas[0];
    const bh = md.bhuktis.find((b) => t >= b.start.getTime() && t <= b.end.getTime()) || md.bhuktis[0];
    return {
      mdLord: isTa ? PLANETS[md.lord].tamilName : PLANETS[md.lord].shortEn,
      bhLord: isTa ? PLANETS[bh.lord].shortTa : PLANETS[bh.lord].shortEn,
      mdKey: md.lord,
      bhKey: bh.lord,
      score: bh.score,
    };
  };

  // Monthly trajectory series (Jan..Dec for activeYear)
  const monthlySeries = useMemo(() => {
    return Array.from({ length: 12 }, (_, idx) => {
      const m = idx + 1;
      const midIso = `${activeYear}-${String(m).padStart(2, '0')}-15`;
      const dTag = getActiveDasaTag(midIso);
      const palan = getRasiPalanPrediction(chart.moonRasiIndex, 'monthly', midIso);
      const palanPct = Math.round((palan.rating / 5) * 100);
      const transits = TRANSIT_EVENTS_2026_2027.filter((e) =>
        e.dateIso.startsWith(`${activeYear}-${String(m).padStart(2, '0')}`)
      );
      return {
        month: m,
        label: isTa ? MONTHS_TA[idx] : MONTHS_EN[idx],
        dasaScore: dTag.score,
        palanScore: palanPct,
        palanRating: palan.rating,
        mdLord: dTag.mdLord,
        bhLord: dTag.bhLord,
        transits,
      };
    });
  }, [activeYear, chart, isTa]);

  // Gantt swimlanes for activeYear (Bhuktis overlapping activeYear)
  const ganttRows = useMemo(() => {
    const yStart = Date.UTC(activeYear, 0, 1);
    const yEnd = Date.UTC(activeYear, 11, 31, 23, 59, 59);
    const span = yEnd - yStart;
    const rows: Array<{
      id: string;
      label: string;
      startPct: number;
      widthPct: number;
      score: number;
      rangeText: string;
    }> = [];

    chart.mahadasas.forEach((md) => {
      md.bhuktis.forEach((bh, idx) => {
        const s = Math.max(yStart, bh.start.getTime());
        const e = Math.min(yEnd, bh.end.getTime());
        if (e > s) {
          const startPct = ((s - yStart) / span) * 100;
          const widthPct = Math.max(4, ((e - s) / span) * 100);
          rows.push({
            id: `${md.lord}-${bh.lord}-${idx}`,
            label: isTa
              ? `${PLANETS[md.lord].shortTa}/${PLANETS[bh.lord].shortTa}`
              : `${PLANETS[md.lord].shortEn}–${PLANETS[bh.lord].shortEn}`,
            startPct,
            widthPct,
            score: bh.score,
            rangeText: `${new Date(s).toISOString().slice(0, 7)} → ${new Date(e).toISOString().slice(0, 7)}`,
          });
        }
      });
    });
    return rows;
  }, [activeYear, chart.mahadasas, isTa]);

  // Daily Matrix Heatmap for focusMonth in activeYear
  const heatmapDays = useMemo(() => {
    const count = new Date(Date.UTC(activeYear, focusMonth, 0)).getUTCDate();
    return Array.from({ length: count }, (_, i) => {
      const d = i + 1;
      const iso = `${activeYear}-${String(focusMonth).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const p = getPanchangamForDate(iso, panchangamOpts);
      const ins = getUserPanchangamInsights(p, chart);
      return { day: d, iso, p, ins };
    });
  }, [activeYear, focusMonth, panchangamOpts, chart]);

  const jumpAccordionToMonth = (year: number, month1To12: number) => {
    const half = month1To12 <= 6 ? 1 : 2;
    const q = Math.ceil(month1To12 / 3);
    setFocusMonth(month1To12);
    setOpenYears((p) => ({ ...p, [year]: true }));
    setOpenHalves((p) => ({ ...p, [`${year}-H${half}`]: true }));
    setOpenQuarters((p) => ({ ...p, [`${year}-Q${q}`]: true }));
    setOpenMonths((p) => ({ ...p, [`${year}-${month1To12}`]: true }));
  };

  // SVG chart coordinates (460 x 175)
  const svgW = 460;
  const svgH = 166;
  const padL = 28;
  const padR = 14;
  const padT = 16;
  const padB = 26;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const dasaPts = monthlySeries.map((pt, i) => ({
    x: padL + (i / 11) * plotW,
    y: padT + (1 - pt.dasaScore / 100) * plotH,
  }));
  const palanPts = monthlySeries.map((pt, i) => ({
    x: padL + (i / 11) * plotW,
    y: padT + (1 - pt.palanScore / 100) * plotH,
  }));

  const dasaPath = smoothPath(dasaPts);
  const palanPath = smoothPath(palanPts);
  const dasaArea = dasaPts.length
    ? `${dasaPath} L ${dasaPts[dasaPts.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${dasaPts[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
    : '';

  const activeFocusData = monthlySeries[focusMonth - 1] || monthlySeries[0];

  const renderDailyRows = (days: string[]) => (
    <div className="divide-y divide-[#EFECE4] bg-white border-t border-[#E6E1D7]">
      {days.map((iso) => {
        const p = getPanchangamForDate(iso, panchangamOpts);
        const ins = getUserPanchangamInsights(p, chart);
        const isSel = selectedDayIso === iso;
        return (
          <div key={iso} className="px-3 py-2 text-[11px]">
            <button
              type="button"
              onClick={() => setSelectedDayIso(isSel ? '' : iso)}
              className="w-full flex items-center justify-between gap-2 text-left hover:text-[#9E2A2B]"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono tabular-nums font-semibold text-[#1B1A17] shrink-0">
                  {iso.slice(5)}
                </span>
                <span className="text-[#7B766C] truncate">
                  {isTa ? `${p.tamilMonthTa} ${p.tamilDay}` : `${p.tamilMonthEn} ${p.tamilDay}`}
                  {' · '}
                  {isTa ? p.tithiTa : p.tithiEn}
                  {' · '}
                  {isTa ? NAKSHATRAS[p.nakshatraIndex].ta : NAKSHATRAS[p.nakshatraIndex].en}
                </span>
              </div>
              <span
                className={`font-semibold whitespace-nowrap shrink-0 ${
                  ins.isChandrashtamam
                    ? 'text-[#9E2A2B]'
                    : ins.taraGood
                    ? 'text-[#1F6B48]'
                    : 'text-[#9A6719]'
                }`}
              >
                {isTa ? ins.taraTa.split(' ')[0] : ins.taraEn}
              </span>
            </button>

            {isSel && (
              <div className="mt-2 pt-2 border-t border-[#EFECE4] grid grid-cols-2 gap-1.5 text-[11px] text-[#5C5850]">
                <span>
                  <strong className="text-[#1B1A17]">{isTa ? 'நல்ல நேரம்:' : 'Nalla:'}</strong>{' '}
                  <span className="font-mono text-[#1F6B48]">{p.nallaNeramMorning}</span>
                </span>
                <span>
                  <strong className="text-[#1B1A17]">{isTa ? 'ராகு:' : 'Rahu:'}</strong>{' '}
                  <span className="font-mono text-[#9E2A2B]">{p.rahuKalam}</span>
                </span>
                <span>
                  <strong className="text-[#1B1A17]">{isTa ? 'சந்திர பலன்:' : 'Moon H:'}</strong>{' '}
                  House {ins.chandrabalaHouse}
                </span>
                <span>
                  <strong className="text-[#1B1A17]">{isTa ? 'நிலை:' : 'Verdict:'}</strong>{' '}
                  {isTa ? ins.suitabilityTa : ins.suitabilityEn}
                </span>
                <p className="col-span-2 text-[#5C5850] leading-snug">
                  {isTa ? ins.noteTa : ins.noteEn}
                </p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  const renderWeekRows = (year: number, month1To12: number) => {
    const weeks = getWeeksForMonth(year, month1To12);
    return (
      <div className="divide-y divide-[#EFECE4] bg-[#FAF9F6]">
        {weeks.map((wk) => {
          const wOpen = Boolean(openWeeks[wk.id]);
          const wkMid = wk.days[Math.min(2, wk.days.length - 1)];
          const wkPalan = getRasiPalanPrediction(chart.moonRasiIndex, 'weekly', wkMid);
          return (
            <div key={wk.id}>
              <button
                type="button"
                onClick={() => toggle(setOpenWeeks, wk.id)}
                className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#F3F0EA] text-xs"
              >
                <span className="inline-flex items-center gap-1.5 font-medium text-[#1B1A17] min-w-0">
                  {wOpen ? (
                    <ChevronDown className="w-3.5 h-3.5 text-[#9E2A2B] shrink-0" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-[#7B766C] shrink-0" />
                  )}
                  <span className="truncate">{isTa ? wk.labelTa : wk.labelEn}</span>
                </span>
                <span className="font-mono text-[11px] text-[#1F6B48] shrink-0">
                  {wkPalan.rating}/5 · {wk.days.length}d
                </span>
              </button>
              {wOpen && renderDailyRows(wk.days)}
            </div>
          );
        })}
      </div>
    );
  };

  const renderMonthRows = (year: number, months: number[]) => (
    <div className="divide-y divide-[#E6E1D7]">
      {months.map((m) => {
        const mKey = `${year}-${m}`;
        const mOpen = Boolean(openMonths[mKey]);
        const midIso = `${year}-${String(m).padStart(2, '0')}-15`;
        const palan = getRasiPalanPrediction(chart.moonRasiIndex, 'monthly', midIso);
        const eventsCount = TRANSIT_EVENTS_2026_2027.filter((e) =>
          e.dateIso.startsWith(`${year}-${String(m).padStart(2, '0')}`)
        ).length;
        return (
          <div key={mKey}>
            <button
              type="button"
              onClick={() => toggle(setOpenMonths, mKey)}
              className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-[#FAF7F1] text-xs bg-white"
            >
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#1B1A17]">
                {mOpen ? (
                  <ChevronDown className="w-3.5 h-3.5 text-[#9E2A2B] shrink-0" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-[#7B766C] shrink-0" />
                )}
                {isTa ? `${MONTHS_TA[m - 1]} ${year}` : `${MONTHS_EN[m - 1]} ${year}`}
              </span>
              <span className="font-mono text-[11px] text-[#9A6719] shrink-0">
                {palan.rating}/5{eventsCount > 0 ? ` · ${eventsCount} transit` : ''}
              </span>
            </button>
            {mOpen && renderWeekRows(year, m)}
          </div>
        );
      })}
    </div>
  );

  const renderQuarterRows = (year: number, quarters: number[]) => (
    <div className="divide-y divide-[#E6E1D7]">
      {quarters.map((q) => {
        const qKey = `${year}-Q${q}`;
        const qOpen = Boolean(openQuarters[qKey]);
        const mStart = (q - 1) * 3 + 1;
        const months = [mStart, mStart + 1, mStart + 2];
        const dasaTag = getActiveDasaTag(`${year}-${String(mStart).padStart(2, '0')}-15`);
        return (
          <div key={qKey}>
            <button
              type="button"
              onClick={() => toggle(setOpenQuarters, qKey)}
              className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left bg-[#FAF9F6] hover:bg-[#F3F0EA] text-xs"
            >
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#1B1A17]">
                {qOpen ? (
                  <ChevronDown className="w-3.5 h-3.5 text-[#9E2A2B] shrink-0" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-[#7B766C] shrink-0" />
                )}
                Q{q} ({isTa ? `${MONTHS_TA[mStart - 1]}–${MONTHS_TA[mStart + 1]}` : `${MONTHS_EN[mStart - 1]}–${MONTHS_EN[mStart + 1]}`})
              </span>
              <span className="font-mono text-[11px] text-[#5C5850]">
                {dasaTag.mdLord}/{dasaTag.bhLord} · {dasaTag.score}%
              </span>
            </button>
            {qOpen && renderMonthRows(year, months)}
          </div>
        );
      })}
    </div>
  );

  return (
    <aside className="bg-[#FAF9F6] border border-[#E6E1D7] rounded-2xl p-4 sm:p-5 space-y-4">
      {/* Header + Interactive Timeline Chart Suite Switcher */}
      <div className="space-y-3 border-b border-[#E6E1D7] pb-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-lg font-semibold text-[#1B1A17] inline-flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#9E2A2B]" />
            {isTa ? 'கால வரைபடங்கள் & படிநிலை வரிசை' : 'Timeline Charts & Drill-Down'}
          </h3>
          <div className="flex items-center gap-1">
            {YEARS.map((y) => (
              <button
                type="button"
                key={y}
                onClick={() => setActiveYear(y)}
                className={`px-2 py-1 text-[11px] font-mono rounded ${
                  activeYear === y ? 'bg-[#9E2A2B] text-white' : 'bg-white border border-[#E6E1D7] text-[#5C5850]'
                }`}
              >
                {y}
              </button>
            ))}
          </div>
        </div>

        {/* 3 Best Graphical Timeline Chart Modes */}
        <div className="flex sm:grid sm:grid-cols-3 gap-1 p-1 bg-white rounded-xl border border-[#E6E1D7] overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setChartView('trajectory')}
            className={`px-3 sm:px-2 py-1.5 text-[11px] font-semibold rounded-lg inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 ${
              chartView === 'trajectory' ? 'bg-[#1B1A17] text-white' : 'text-[#5C5850] hover:text-[#1B1A17]'
            }`}
          >
            <Activity className="w-3.5 h-3.5 shrink-0" />
            {isTa ? 'போக்கு வரைபடம்' : 'Trajectory Curve'}
          </button>
          <button
            type="button"
            onClick={() => setChartView('gantt')}
            className={`px-3 sm:px-2 py-1.5 text-[11px] font-semibold rounded-lg inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 ${
              chartView === 'gantt' ? 'bg-[#1B1A17] text-white' : 'text-[#5C5850] hover:text-[#1B1A17]'
            }`}
          >
            <GanttChartSquare className="w-3.5 h-3.5 shrink-0" />
            {isTa ? 'காலப்பாதை (Gantt)' : 'Dasa Gantt'}
          </button>
          <button
            type="button"
            onClick={() => setChartView('heatmap')}
            className={`px-3 sm:px-2 py-1.5 text-[11px] font-semibold rounded-lg inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 ${
              chartView === 'heatmap' ? 'bg-[#1B1A17] text-white' : 'text-[#5C5850] hover:text-[#1B1A17]'
            }`}
          >
            <Grid className="w-3.5 h-3.5 shrink-0" />
            {isTa ? 'தினசரி வெப்ப அட்டை' : 'Day Matrix'}
          </button>
        </div>

        {/* Graphical Timeline Chart Canvas */}
        <div className="bg-white border border-[#E6E1D7] rounded-xl p-3 space-y-2.5">
          {chartView === 'trajectory' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#5C5850]">
                <div className="flex items-center gap-3">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-0.5 bg-[#9E2A2B] inline-block" />
                    {isTa ? 'தசா பலன் (%)' : 'Dasa Strength'}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-0.5 bg-[#1F6B48] inline-block border-b border-dashed border-[#1F6B48]" />
                    {isTa ? 'ராசி பலன்' : 'Rasi Palan'}
                  </span>
                </div>
                <span className="font-mono text-[#9A6719]">
                  {activeYear} · {isTa ? RASIS[chart.moonRasiIndex].ta : RASIS[chart.moonRasiIndex].en}
                </span>
              </div>

              <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto overflow-visible">
                <defs>
                  <linearGradient id="dasaFillGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#9E2A2B" stopOpacity="0.20" />
                    <stop offset="100%" stopColor="#9E2A2B" stopOpacity="0.01" />
                  </linearGradient>
                </defs>
                {[25, 50, 75, 100].map((v) => {
                  const y = padT + (1 - v / 100) * plotH;
                  return (
                    <g key={v}>
                      <line x1={padL} y1={y} x2={svgW - padR} y2={y} stroke="#EFECE4" strokeWidth="1" />
                      <text x={4} y={y + 3} fontSize="8.5" fill="#7B766C" fontFamily="IBM Plex Mono, monospace">
                        {v}
                      </text>
                    </g>
                  );
                })}

                {dasaArea && <path d={dasaArea} fill="url(#dasaFillGrad)" />}
                {palanPath && (
                  <path
                    d={palanPath}
                    fill="none"
                    stroke="#1F6B48"
                    strokeWidth="1.75"
                    strokeDasharray="4 3"
                  />
                )}
                {dasaPath && (
                  <path d={dasaPath} fill="none" stroke="#9E2A2B" strokeWidth="2.2" />
                )}

                {monthlySeries.map((pt, i) => {
                  const dp = dasaPts[i];
                  const isSel = pt.month === focusMonth;
                  return (
                    <g
                      key={pt.month}
                      className="cursor-pointer"
                      onClick={() => jumpAccordionToMonth(activeYear, pt.month)}
                    >
                      {pt.transits.length > 0 && (
                        <polygon
                          points={`${dp.x},6 ${dp.x + 3.5},10 ${dp.x},14 ${dp.x - 3.5},10`}
                          fill="#9A6719"
                        />
                      )}
                      <circle
                        cx={dp.x}
                        cy={dp.y}
                        r={isSel ? 5 : 3.2}
                        fill={isSel ? '#9E2A2B' : '#FFFFFF'}
                        stroke="#9E2A2B"
                        strokeWidth="1.8"
                      />
                      <text
                        x={dp.x}
                        y={svgH - 7}
                        textAnchor="middle"
                        fontSize="9"
                        fontWeight={isSel ? '700' : '500'}
                        fill={isSel ? '#9E2A2B' : '#7B766C'}
                      >
                        {pt.label}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {activeFocusData && (
                <div className="pt-2 border-t border-[#EFECE4] flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="font-semibold text-[#1B1A17]">
                    {activeFocusData.label} {activeYear}:{' '}
                    <span className="text-[#9E2A2B]">
                      {activeFocusData.mdLord}/{activeFocusData.bhLord} ({activeFocusData.dasaScore}%)
                    </span>
                  </span>
                  <span className="font-mono text-[#1F6B48]">
                    {isTa ? 'ராசி பலன்:' : 'Rasi Palan:'} {activeFocusData.palanRating}/5
                    {activeFocusData.transits.length > 0
                      ? ` · ${activeFocusData.transits.length} ${isTa ? 'பெயர்ச்சி' : 'Transit'}`
                      : ''}
                  </span>
                </div>
              )}
            </>
          )}

          {chartView === 'gantt' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-[10px] font-mono text-[#7B766C]">
                <span>{isTa ? `${activeYear} புத்தி & காலாண்டு காலப்பாதை` : `${activeYear} Bhukti & Quarter Swimlanes`}</span>
                <span>Jan — Jun — Dec</span>
              </div>

              {/* Quarter Track */}
              <div className="grid grid-cols-4 gap-1">
                {[1, 2, 3, 4].map((q) => {
                  const midM = (q - 1) * 3 + 2;
                  const tag = getActiveDasaTag(`${activeYear}-${String(midM).padStart(2, '0')}-15`);
                  return (
                    <button
                      type="button"
                      key={q}
                      onClick={() => jumpAccordionToMonth(activeYear, midM)}
                      className={`py-1.5 px-2 rounded text-[10px] font-semibold text-center border transition-colors ${
                        tag.score >= 70
                          ? 'bg-[#1F6B48]/12 border-[#1F6B48]/30 text-[#1F6B48]'
                          : tag.score >= 55
                          ? 'bg-[#9A6719]/12 border-[#9A6719]/30 text-[#9A6719]'
                          : 'bg-[#FAF9F6] border-[#E6E1D7] text-[#5C5850]'
                      }`}
                    >
                      Q{q} · {tag.score}%
                    </button>
                  );
                })}
              </div>

              {/* Bhukti Swimlanes */}
              <div className="space-y-1.5">
                {ganttRows.map((row) => (
                  <div key={row.id} className="space-y-0.5">
                    <div className="flex justify-between text-[10px]">
                      <span className="font-semibold text-[#1B1A17]">{row.label}</span>
                      <span className="font-mono text-[#7B766C]">
                        {row.rangeText} ({row.score}%)
                      </span>
                    </div>
                    <div className="w-full h-3 bg-[#F3F0EA] rounded-full relative overflow-hidden">
                      <div
                        style={{ left: `${row.startPct}%`, width: `${row.widthPct}%` }}
                        className={`absolute top-0 bottom-0 rounded-full ${
                          row.score >= 70
                            ? 'bg-[#1F6B48]'
                            : row.score >= 55
                            ? 'bg-[#9A6719]'
                            : 'bg-[#9E2A2B]'
                        }`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {chartView === 'heatmap' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[#1B1A17]">
                  {isTa ? `${MONTHS_TA[focusMonth - 1]} ${activeYear} — தினசரி பலன்` : `${MONTHS_EN[focusMonth - 1]} ${activeYear} Daily Matrix`}
                </span>
                <select
                  value={focusMonth}
                  onChange={(e) => jumpAccordionToMonth(activeYear, Number(e.target.value))}
                  className="px-2 py-1 text-[11px] bg-[#FAF9F6] border border-[#D3CCBE] rounded-md"
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                    <option key={m} value={m}>
                      {isTa ? MONTHS_TA[m - 1] : MONTHS_EN[m - 1]} {activeYear}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-7 gap-1">
                {heatmapDays.map((hd) => {
                  const isSel = selectedDayIso === hd.iso;
                  const cls = hd.ins.isChandrashtamam
                    ? 'bg-[#9E2A2B]/15 border-[#9E2A2B]/40 text-[#9E2A2B]'
                    : hd.ins.taraGood && hd.ins.chandrabalaGood
                    ? 'bg-[#1F6B48]/20 border-[#1F6B48]/40 text-[#1F6B48]'
                    : hd.ins.taraGood
                    ? 'bg-[#9A6719]/15 border-[#9A6719]/35 text-[#9A6719]'
                    : 'bg-[#FAF9F6] border-[#E6E1D7] text-[#5C5850]';
                  return (
                    <button
                      type="button"
                      key={hd.iso}
                      onClick={() => setSelectedDayIso(hd.iso)}
                      title={`${hd.iso} · ${hd.ins.taraEn} · Moon H${hd.ins.chandrabalaHouse}`}
                      className={`py-1.5 rounded border text-[11px] font-mono tabular-nums font-semibold transition-all ${cls} ${
                        isSel ? 'ring-2 ring-[#1B1A17]' : ''
                      }`}
                    >
                      {hd.day}
                    </button>
                  );
                })}
              </div>

              {selectedDayIso.startsWith(`${activeYear}-${String(focusMonth).padStart(2, '0')}`) && (() => {
                const match = heatmapDays.find((h) => h.iso === selectedDayIso);
                if (!match) return null;
                return (
                  <div className="p-2.5 rounded-lg bg-[#FAF9F6] border border-[#E6E1D7] text-[11px] space-y-1">
                    <div className="flex items-center justify-between font-semibold text-[#1B1A17]">
                      <span>{match.iso} · {isTa ? match.p.tithiTa : match.p.tithiEn}</span>
                      <span className="text-[#1F6B48]">{match.p.nallaNeramMorning}</span>
                    </div>
                    <p className="text-[#5C5850]">
                      {isTa ? match.ins.noteTa : match.ins.noteEn}
                    </p>
                  </div>
                );
              })()}
            </div>
          )}
        </div>

        {/* Direct Drill-Down Grouping Toggle */}
        <div className="flex flex-wrap items-center gap-1 pt-0.5">
          {([
            ['full_tree', 'Year → Day', 'ஆண்டு → நாள்'],
            ['quarter', 'Quarters', 'காலாண்டு'],
            ['month', 'Months', 'மாதம்'],
            ['week', 'Weeks', 'வாரம்'],
          ] as const).map(([key, en, ta]) => (
            <button
              type="button"
              key={key}
              onClick={() => setDrillMode(key)}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-md ${
                drillMode === key ? 'bg-[#1B1A17] text-white' : 'bg-white border border-[#E6E1D7] text-[#5C5850]'
              }`}
            >
              {isTa ? ta : en}
            </button>
          ))}
        </div>
      </div>

      {/* Line Accordion Container */}
      <div className="border border-[#E6E1D7] rounded-xl overflow-hidden bg-white divide-y divide-[#E6E1D7]">
        {drillMode === 'full_tree' &&
          YEARS.map((year) => {
            const yOpen = Boolean(openYears[year]);
            const yDasa = getActiveDasaTag(`${year}-06-15`);
            return (
              <div key={year}>
                <button
                  type="button"
                  onClick={() => setOpenYears((p) => ({ ...p, [year]: !p[year] }))}
                  className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left bg-[#F3F0EA]/70 hover:bg-[#EFECE4]"
                >
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#1B1A17]">
                    {yOpen ? (
                      <ChevronDown className="w-4 h-4 text-[#9E2A2B]" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-[#7B766C]" />
                    )}
                    <span className="font-mono">{year}</span>
                    <span className="text-xs font-normal text-[#5C5850]">
                      · {yDasa.mdLord}–{yDasa.bhLord}
                    </span>
                  </span>
                  <span className="font-mono text-xs font-semibold text-[#1F6B48]">{yDasa.score}/100</span>
                </button>

                {yOpen && (
                  <div className="divide-y divide-[#E6E1D7]">
                    {[
                      { h: 1, en: 'H1 · Jan – Jun', ta: 'H1 · ஜனவரி – ஜூன்', qs: [1, 2] },
                      { h: 2, en: 'H2 · Jul – Dec', ta: 'H2 · ஜூலை – டிசம்பர்', qs: [3, 4] },
                    ].map(({ h, en, ta, qs }) => {
                      const hKey = `${year}-H${h}`;
                      const hOpen = Boolean(openHalves[hKey]);
                      return (
                        <div key={hKey}>
                          <button
                            type="button"
                            onClick={() => toggle(setOpenHalves, hKey)}
                            className="w-full px-4 py-2.5 flex items-center justify-between gap-2 text-left bg-white hover:bg-[#FAF7F1] text-xs font-semibold"
                          >
                            <span className="inline-flex items-center gap-1.5 text-[#1B1A17]">
                              {hOpen ? (
                                <ChevronDown className="w-3.5 h-3.5 text-[#9E2A2B]" />
                              ) : (
                                <ChevronRight className="w-3.5 h-3.5 text-[#7B766C]" />
                              )}
                              {isTa ? ta : en}
                            </span>
                            <span className="font-mono text-[11px] text-[#7B766C]">Q{qs[0]}–Q{qs[1]}</span>
                          </button>
                          {hOpen && renderQuarterRows(year, qs)}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

        {drillMode === 'quarter' && renderQuarterRows(activeYear, [1, 2, 3, 4])}

        {drillMode === 'month' && renderMonthRows(activeYear, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])}

        {drillMode === 'week' && (
          <div className="divide-y divide-[#E6E1D7]">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((m) => (
              <div key={m}>
                <div className="px-3.5 py-2 bg-[#F3F0EA]/60 text-[11px] font-semibold text-[#7B766C]">
                  {isTa ? `${MONTHS_TA[m - 1]} ${activeYear}` : `${MONTHS_EN[m - 1]} ${activeYear}`}
                </div>
                {renderWeekRows(activeYear, m)}
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
