import { useMemo } from 'react';
import { LIFE_ASPECTS, PLANETS } from '../data/constants';
import type { CalculatedChart, Language } from '../types/astro';

const ELEMENT_BY_RASI = ['Fire', 'Earth', 'Air', 'Water', 'Fire', 'Earth', 'Air', 'Water', 'Fire', 'Earth', 'Air', 'Water'] as const;

export function AstroVisualCharts({ chart, lang }: { chart: CalculatedChart; lang: Language }) {
  const isTa = lang === 'ta';

  const currentMd = useMemo(() => {
    const now = Date.now();
    return (
      chart.mahadasas.find((m) => now >= m.start.getTime() && now <= m.end.getTime()) ||
      chart.mahadasas[0]
    );
  }, [chart.mahadasas]);

  const radarPoints = useMemo(() => {
    const cx = 130;
    const cy = 120;
    const rMax = 76;
    const values = LIFE_ASPECTS.map((a) => (currentMd ? currentMd.aspects[a.key] : 3));
    const poly = values.map((v, i) => {
      const ang = ((i * 60) - 90) * (Math.PI / 180);
      const r = (Math.max(1, Math.min(5, v)) / 5) * rMax;
      return `${cx + r * Math.cos(ang)},${cy + r * Math.sin(ang)}`;
    });
    const labels = LIFE_ASPECTS.map((a, i) => {
      const ang = ((i * 60) - 90) * (Math.PI / 180);
      return {
        x: cx + (rMax + 24) * Math.cos(ang),
        y: cy + (rMax + 18) * Math.sin(ang),
        label: isTa ? a.ta.split('/')[0] : a.en.split('&')[0].trim(),
        score: values[i],
      };
    });
    return { cx, cy, rMax, poly: poly.join(' '), labels };
  }, [currentMd, isTa]);

  const elements = useMemo(() => {
    const counts = { Fire: 0, Earth: 0, Air: 0, Water: 0 };
    for (const p of chart.planets) counts[ELEMENT_BY_RASI[p.rasiIndex]] += 1;
    const total = chart.planets.length || 9;
    const defs = [
      { key: 'Fire', label: isTa ? 'நெருப்பு' : 'Fire', count: counts.Fire, color: '#9E2A2B' },
      { key: 'Earth', label: isTa ? 'நிலம்' : 'Earth', count: counts.Earth, color: '#1F6B48' },
      { key: 'Air', label: isTa ? 'காற்று' : 'Air', count: counts.Air, color: '#9A6719' },
      { key: 'Water', label: isTa ? 'நீர்' : 'Water', count: counts.Water, color: '#334155' },
    ];
    let offset = 0;
    const circumference = 2 * Math.PI * 46;
    return defs.map((d) => {
      const frac = d.count / total;
      const dash = frac * circumference;
      const seg = { ...d, dash, offset: -offset, circumference };
      offset += dash;
      return seg;
    });
  }, [chart.planets, isTa]);

  const planetStrengths = useMemo(() => {
    const scoreMap: Record<string, number> = {
      exalted: 96,
      own: 86,
      friendly: 72,
      neutral: 56,
      enemy: 42,
      debilitated: 30,
    };
    return chart.planets.map((p) => {
      let score = scoreMap[p.dignity] ?? 55;
      if (p.isCombust) score = Math.max(20, score - 14);
      if (p.isRetrograde) score = Math.min(98, score + 6);
      return {
        key: p.key,
        name: isTa ? PLANETS[p.key].tamilName : PLANETS[p.key].shortEn,
        score,
        color: PLANETS[p.key].color,
      };
    });
  }, [chart.planets, isTa]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {/* 1. 6-Life-Aspect Radar Chart */}
      <div className="bg-[#FAF9F6] border border-[#E6E1D7] rounded-2xl p-4 flex flex-col items-center">
        <p className="text-xs font-semibold text-[#1B1A17] self-start mb-1">
          {isTa ? '6 வாழ்க்கை அம்சங்கள்' : '6 Life Aspects Radar'}
        </p>
        <svg viewBox="0 0 260 240" className="w-full max-w-[260px]">
          {[0.2, 0.4, 0.6, 0.8, 1].map((f) => {
            const pts = Array.from({ length: 6 }, (_, i) => {
              const ang = ((i * 60) - 90) * (Math.PI / 180);
              return `${radarPoints.cx + radarPoints.rMax * f * Math.cos(ang)},${radarPoints.cy + radarPoints.rMax * f * Math.sin(ang)}`;
            }).join(' ');
            return <polygon key={f} points={pts} fill="none" stroke="#E6E1D7" strokeWidth="1" />;
          })}
          {Array.from({ length: 6 }, (_, i) => {
            const ang = ((i * 60) - 90) * (Math.PI / 180);
            return (
              <line
                key={i}
                x1={radarPoints.cx}
                y1={radarPoints.cy}
                x2={radarPoints.cx + radarPoints.rMax * Math.cos(ang)}
                y2={radarPoints.cy + radarPoints.rMax * Math.sin(ang)}
                stroke="#E6E1D7"
                strokeWidth="1"
              />
            );
          })}
          <polygon points={radarPoints.poly} fill="#9E2A2B" fillOpacity="0.22" stroke="#9E2A2B" strokeWidth="2" />
          {radarPoints.labels.map((l, i) => (
            <text key={i} x={l.x} y={l.y} textAnchor="middle" dominantBaseline="middle" fontSize="9.5" fontWeight="600" fill="#1B1A17">
              {l.label} ({l.score})
            </text>
          ))}
        </svg>
      </div>

      {/* 2. Elemental Balance Donut Chart */}
      <div className="bg-[#FAF9F6] border border-[#E6E1D7] rounded-2xl p-4 flex flex-col items-center justify-between">
        <p className="text-xs font-semibold text-[#1B1A17] self-start mb-1">
          {isTa ? 'பஞ்சபூத சமநிலை' : 'Elemental Balance'}
        </p>
        <svg viewBox="0 0 130 130" className="w-32 h-32">
          <g transform="rotate(-90 65 65)">
            {elements.map((seg) => (
              <circle
                key={seg.key}
                cx="65"
                cy="65"
                r="46"
                fill="none"
                stroke={seg.color}
                strokeWidth="16"
                strokeDasharray={`${seg.dash} ${seg.circumference - seg.dash}`}
                strokeDashoffset={seg.offset}
              />
            ))}
          </g>
          <text x="65" y="63" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1B1A17">9</text>
          <text x="65" y="77" textAnchor="middle" fontSize="8.5" fill="#7B766C">{isTa ? 'கிரகம்' : 'Grahas'}</text>
        </svg>
        <div className="grid grid-cols-2 gap-x-5 gap-y-1.5 text-[11px] w-full pt-2">
          {elements.map((e) => (
            <div key={e.key} className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[#5C5850]">
                <span className="w-2.5 h-2.5 rounded-xs" style={{ backgroundColor: e.color }} />
                {e.label}
              </span>
              <span className="font-mono font-semibold text-[#1B1A17]">{e.count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Planetary Strength Meters */}
      <div className="bg-[#FAF9F6] border border-[#E6E1D7] rounded-2xl p-4 space-y-2">
        <p className="text-xs font-semibold text-[#1B1A17] mb-2">
          {isTa ? '9 கிரக பல அளவீடு' : '9-Planet Strength Index'}
        </p>
        <div className="space-y-1.5">
          {planetStrengths.map((ps) => (
            <div key={ps.key} className="flex items-center gap-2 text-[11px]">
              <span className="w-11 font-semibold truncate text-[#1B1A17]">{ps.name}</span>
              <div className="flex-1 h-2 bg-[#E6E1D7] rounded-full overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${ps.score}%`, backgroundColor: ps.color }} />
              </div>
              <span className="w-7 text-right font-mono tabular-nums text-[#5C5850]">{ps.score}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
