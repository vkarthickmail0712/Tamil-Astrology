import { useMemo, useState } from 'react';
import { Eye, FileText, Layers, RotateCcw } from 'lucide-react';
import { NAKSHATRAS, PLANETS, RASIS } from '../data/constants';
import { generateAstrologerReport } from '../engine/astrologer';
import { formatDegrees, norm360 } from '../engine/ephemeris';
import type { CalculatedChart, Language, PlanetKey, PlanetPosition } from '../types/astro';

interface SolarSystemExplorerProps {
  chart: CalculatedChart;
  lang: Language;
  onOpenPdfBook?: () => void;
  compact?: boolean;
}

const ORBIT_RADII: Record<PlanetKey, number> = {
  moon: 56,
  mercury: 78,
  venus: 98,
  sun: 118,
  mars: 138,
  rahu: 156,
  ketu: 156,
  jupiter: 176,
  saturn: 196,
};

const TRANSIT_BASELINE_LONGITUDES: Array<{
  key: PlanetKey;
  lon: number;
  retro: boolean;
}> = [
  { key: 'sun', lon: 254.6, retro: false },
  { key: 'moon', lon: 156.2, retro: false },
  { key: 'mars', lon: 127.8, retro: false },
  { key: 'mercury', lon: 249.4, retro: false },
  { key: 'jupiter', lon: 122.4, retro: true },
  { key: 'venus', lon: 215.1, retro: false },
  { key: 'saturn', lon: 344.2, retro: false },
  { key: 'rahu', lon: 298.5, retro: true },
  { key: 'ketu', lon: 118.5, retro: true },
];

function polarToXY(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function getTraditionalAspects(key: PlanetKey): number[] {
  if (key === 'mars') return [4, 7, 8];
  if (key === 'jupiter') return [5, 7, 9];
  if (key === 'saturn') return [3, 7, 10];
  if (key === 'rahu' || key === 'ketu') return [5, 7, 9];
  return [7];
}

export function SolarSystemExplorer({ chart, lang, onOpenPdfBook, compact }: SolarSystemExplorerProps) {
  const [layerMode, setLayerMode] = useState<'natal' | 'transit' | 'overlay'>('natal');
  const [selectedKey, setSelectedKey] = useState<PlanetKey>('jupiter');
  const [showAspects, setShowAspects] = useState(true);

  const report = useMemo(() => generateAstrologerReport(chart), [chart]);
  const insightMap = useMemo(() => new Map(report.planetInsights.map((i) => [i.key, i])), [report]);

  const natalMap = useMemo(() => {
    const map = new Map<PlanetKey, PlanetPosition>();
    for (const p of chart.planets) {
      if (p.key !== 'lagna') map.set(p.key, p);
    }
    return map;
  }, [chart.planets]);

  const transitMap = useMemo(() => {
    const map = new Map<PlanetKey, { lon: number; retro: boolean; rasiIndex: number; nakIndex: number; pada: number }>();
    for (const t of TRANSIT_BASELINE_LONGITUDES) {
      const lon = norm360(t.lon);
      const rasiIndex = Math.floor(lon / 30);
      const nakSize = 360 / 27;
      const nakIndex = Math.floor(lon / nakSize) % 27;
      const pada = Math.floor((lon % nakSize) / (nakSize / 4)) + 1;
      map.set(t.key, { lon, retro: t.retro, rasiIndex, nakIndex, pada });
    }
    return map;
  }, []);

  const selectedNatal = natalMap.get(selectedKey)!;
  const selectedTransit = transitMap.get(selectedKey)!;
  const selectedInsight = insightMap.get(selectedKey)!;
  const activeMeta = PLANETS[selectedKey];
  const activeLon = layerMode === 'transit' ? selectedTransit.lon : selectedNatal.longitude;
  const activeRasi = Math.floor(activeLon / 30);
  const activeAspects = getTraditionalAspects(selectedKey);

  const cx = 250;
  const cy = 250;
  const zodiacOuter = 238;
  const zodiacInner = 212;
  const lagnaStart = polarToXY(cx, cy, 42, chart.lagna.longitude);
  const lagnaEnd = polarToXY(cx, cy, zodiacOuter, chart.lagna.longitude);

  return (
    <section className={`bg-white border border-[#E6E1D7] rounded-2xl ${compact ? 'p-5 sm:p-7' : 'p-6 sm:p-8'} space-y-6`}>
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E6E1D7] pb-5">
        <div>
          <p className="text-xs font-medium text-[#9A6719]">
            {lang === 'ta' ? 'கிளிக் செய்து அறியும் கோள் மண்டலம்' : 'Interactive Solar System · Click & View'}
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#1B1A17]">
            {lang === 'ta' ? 'சூரிய குடும்பக் கோள் நிலை & ஜோதிடப் பார்வை' : 'Solar System Planetary Positions & Insights'}
          </h2>
          <p className="text-sm text-[#5C5850] mt-1">
            {lang === 'ta'
              ? 'எந்தக் கிரகத்தையும் சொடுக்கி அதன் லக்ன பங்கு, பலம், பார்வை மற்றும் பரிகாரத்தைப் பாருங்கள்.'
              : 'Select any orbiting planet to reveal the astrologer’s reading for your Lagna, strength, Drishti aspects, and remedy.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-0.5 p-1 bg-[#F3F0EA] rounded-lg border border-[#E6E1D7]">
            {([
              ['natal', 'Natal', 'பிறப்பு'],
              ['transit', 'Transit 26–27', 'கோச்சாரம்'],
              ['overlay', 'Overlay', 'ஒப்பீடு'],
            ] as const).map(([m, en, ta]) => (
              <button
                type="button"
                key={m}
                onClick={() => setLayerMode(m)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap min-h-[36px] transition-colors ${
                  layerMode === m ? 'bg-white text-[#1B1A17] shadow-sm' : 'text-[#5C5850]'
                }`}
              >
                {lang === 'ta' ? ta : en}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowAspects((s) => !s)}
            className={`min-h-[40px] px-3 inline-flex items-center gap-1.5 text-xs font-medium rounded-lg border transition-colors ${
              showAspects
                ? 'border-[#9E2A2B]/40 bg-[#9E2A2B]/[0.05] text-[#9E2A2B]'
                : 'border-[#E6E1D7] bg-white text-[#5C5850]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            {lang === 'ta' ? 'பார்வை' : 'Drishti'}
          </button>

          {onOpenPdfBook && (
            <button
              type="button"
              onClick={onOpenPdfBook}
              className="min-h-[40px] px-3.5 inline-flex items-center gap-1.5 text-xs font-semibold bg-[#9E2A2B] text-white rounded-lg hover:bg-[#7D1E1F] whitespace-nowrap"
            >
              <FileText className="w-3.5 h-3.5" />
              {lang === 'ta' ? 'PDF புத்தகம்' : 'Birth Chart PDF'}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* Interactive Orbital SVG Wheel */}
        <div className="xl:col-span-6 flex flex-col items-center">
          <div className="w-full max-w-[490px] aspect-square relative">
            <svg viewBox="0 0 500 500" className="w-full h-full select-none" role="img" aria-label="Interactive sidereal solar system wheel">
              <circle cx={cx} cy={cy} r={zodiacOuter} fill="#FAF7F1" stroke="#CFC6B8" strokeWidth="1.5" />
              <circle cx={cx} cy={cy} r={zodiacInner} fill="#FFFFFF" stroke="#DFD8CB" strokeWidth="1" />

              {RASIS.map((r) => {
                const startAngle = r.index * 30;
                const midAngle = startAngle + 15;
                const p1 = polarToXY(cx, cy, 42, startAngle);
                const p2 = polarToXY(cx, cy, zodiacOuter, startAngle);
                const lp = polarToXY(cx, cy, (zodiacOuter + zodiacInner) / 2, midAngle);
                const isActiveRasi = r.index === activeRasi;
                const isAspected =
                  showAspects && activeAspects.some((h) => (activeRasi + h - 1) % 12 === r.index);

                const a1 = ((startAngle - 90) * Math.PI) / 180;
                const a2 = ((startAngle + 30 - 90) * Math.PI) / 180;
                const x1o = cx + zodiacOuter * Math.cos(a1);
                const y1o = cy + zodiacOuter * Math.sin(a1);
                const x2o = cx + zodiacOuter * Math.cos(a2);
                const y2o = cy + zodiacOuter * Math.sin(a2);
                const x2i = cx + zodiacInner * Math.cos(a2);
                const y2i = cy + zodiacInner * Math.sin(a2);
                const x1i = cx + zodiacInner * Math.cos(a1);
                const y1i = cy + zodiacInner * Math.sin(a1);

                const wedgePath = `M ${x1i} ${y1i} L ${x1o} ${y1o} A ${zodiacOuter} ${zodiacOuter} 0 0 1 ${x2o} ${y2o} L ${x2i} ${y2i} A ${zodiacInner} ${zodiacInner} 0 0 0 ${x1i} ${y1i} Z`;

                return (
                  <g key={r.index}>
                    {(isActiveRasi || isAspected) && (
                      <path
                        d={wedgePath}
                        fill={isActiveRasi ? '#9E2A2B' : '#9A6719'}
                        fillOpacity={isActiveRasi ? 0.14 : 0.08}
                      />
                    )}
                    <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#E6E1D7" strokeWidth="0.9" />
                    <text
                      x={lp.x}
                      y={lp.y}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize={lang === 'ta' ? '8.5' : '9.5'}
                      fontWeight={isActiveRasi ? '700' : '500'}
                      fill={isActiveRasi ? '#9E2A2B' : '#5C5850'}
                    >
                      {lang === 'ta' ? r.ta.slice(0, 4) : r.code}
                    </text>
                  </g>
                );
              })}

              {(['moon', 'mercury', 'venus', 'sun', 'mars', 'rahu', 'jupiter', 'saturn'] as PlanetKey[]).map((k) => {
                const isSelectedOrbit = selectedKey === k || (selectedKey === 'ketu' && k === 'rahu');
                return (
                  <circle
                    key={k}
                    cx={cx}
                    cy={cy}
                    r={ORBIT_RADII[k]}
                    fill="none"
                    stroke={isSelectedOrbit ? '#9E2A2B' : '#E6E1D7'}
                    strokeWidth={isSelectedOrbit ? 1.5 : 0.9}
                    strokeDasharray={k === 'rahu' ? '3 3' : undefined}
                    strokeOpacity={isSelectedOrbit ? 0.75 : 0.9}
                  />
                );
              })}

              <line
                x1={lagnaStart.x}
                y1={lagnaStart.y}
                x2={lagnaEnd.x}
                y2={lagnaEnd.y}
                stroke="#9E2A2B"
                strokeWidth="1.25"
                strokeDasharray="4 3"
                strokeOpacity="0.6"
              />
              <text
                x={polarToXY(cx, cy, zodiacOuter + 9, chart.lagna.longitude).x}
                y={polarToXY(cx, cy, zodiacOuter + 9, chart.lagna.longitude).y}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="8.5"
                fontWeight="700"
                fill="#9E2A2B"
              >
                {lang === 'ta' ? 'லக்' : 'Asc'}
              </text>

              {showAspects &&
                activeAspects.map((h) => {
                  const targetMid = ((activeRasi + h - 1) % 12) * 30 + 15;
                  const fromPt = polarToXY(cx, cy, ORBIT_RADII[selectedKey], activeLon);
                  const toPt = polarToXY(cx, cy, zodiacInner - 2, targetMid);
                  return (
                    <line
                      key={h}
                      x1={fromPt.x}
                      y1={fromPt.y}
                      x2={toPt.x}
                      y2={toPt.y}
                      stroke="#9A6719"
                      strokeWidth="1.15"
                      strokeDasharray="3 3"
                      strokeOpacity="0.65"
                    />
                  );
                })}

              <circle cx={cx} cy={cy} r="36" fill="#FAF7F1" stroke="#CFC6B8" strokeWidth="1.2" />
              <circle cx={cx} cy={cy} r="7" fill="#1F6B48" opacity="0.9" />
              <text x={cx} y={cy + 20} textAnchor="middle" fontSize="8.5" fontWeight="600" fill="#5C5850">
                {lang === 'ta' ? 'பூமி' : 'Earth'}
              </text>

              {layerMode === 'overlay' &&
                (Object.keys(ORBIT_RADII) as PlanetKey[]).map((k) => {
                  const nPt = polarToXY(cx, cy, ORBIT_RADII[k], natalMap.get(k)!.longitude);
                  const tPt = polarToXY(cx, cy, ORBIT_RADII[k], transitMap.get(k)!.lon);
                  return (
                    <line
                      key={`line-${k}`}
                      x1={nPt.x}
                      y1={nPt.y}
                      x2={tPt.x}
                      y2={tPt.y}
                      stroke={PLANETS[k].color}
                      strokeWidth="0.9"
                      strokeOpacity="0.35"
                    />
                  );
                })}

              {(layerMode === 'transit' || layerMode === 'overlay') &&
                (Object.keys(ORBIT_RADII) as PlanetKey[]).map((k) => {
                  const t = transitMap.get(k)!;
                  const pt = polarToXY(cx, cy, ORBIT_RADII[k], t.lon);
                  const isSel = selectedKey === k;
                  const isGhost = layerMode === 'overlay';
                  return (
                    <g key={`tr-${k}`} className="cursor-pointer" onClick={() => setSelectedKey(k)}>
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isSel ? 13 : isGhost ? 8.5 : 10.5}
                        fill={isGhost ? '#FFFFFF' : PLANETS[k].color}
                        stroke={PLANETS[k].color}
                        strokeWidth={isSel ? 2.5 : 1.8}
                        strokeDasharray={isGhost ? '2 1' : undefined}
                      />
                      <text
                        x={pt.x}
                        y={pt.y + 0.5}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fontSize={lang === 'ta' ? '7' : '7.5'}
                        fontWeight="700"
                        fill={isGhost ? PLANETS[k].color : '#FFFFFF'}
                      >
                        {lang === 'ta' ? PLANETS[k].shortTa.slice(0, 2) : PLANETS[k].shortEn.slice(0, 2)}
                      </text>
                    </g>
                  );
                })}

              {(layerMode === 'natal' || layerMode === 'overlay') &&
                (Object.keys(ORBIT_RADII) as PlanetKey[]).map((k) => {
                  const p = natalMap.get(k)!;
                  const pt = polarToXY(cx, cy, ORBIT_RADII[k], p.longitude);
                  const isSel = selectedKey === k;
                  return (
                    <g key={`nat-${k}`} className="cursor-pointer" onClick={() => setSelectedKey(k)}>
                      {isSel && (
                        <circle cx={pt.x} cy={pt.y} r="17" fill={PLANETS[k].color} fillOpacity="0.16" />
                      )}
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={isSel ? 13 : 10.5}
                        fill={PLANETS[k].color}
                        stroke="#FFFFFF"
                        strokeWidth="1.5"
                      />
                      <text
                        x={pt.x}
                        y={pt.y + 0.5}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fontSize={lang === 'ta' ? '7' : '7.5'}
                        fontWeight="700"
                        fill="#FFFFFF"
                      >
                        {lang === 'ta' ? PLANETS[k].shortTa.slice(0, 2) : PLANETS[k].shortEn.slice(0, 2)}
                      </text>
                    </g>
                  );
                })}
            </svg>
          </div>
          <p className="mt-2 text-xs text-[#7B766C] text-center">
            {lang === 'ta'
              ? 'நிற வட்டம்: பிறப்பு · வெள்ளை வட்டம்: கோச்சாரம் · சிவப்புக் கோடு: லக்னம்'
              : 'Solid disc: Natal · Outlined ring: Transit · Dashed line: Lagna axis'}
          </p>
        </div>

        {/* Click & View Live Astrologer Insight Inspector */}
        <div className="xl:col-span-6 space-y-5">
          <div className="grid grid-cols-3 sm:grid-cols-5 xl:grid-cols-3 gap-1.5">
            {(Object.keys(ORBIT_RADII) as PlanetKey[]).map((k) => {
              const active = selectedKey === k;
              const meta = PLANETS[k];
              const ins = insightMap.get(k)!;
              return (
                <button
                  type="button"
                  key={k}
                  onClick={() => setSelectedKey(k)}
                  className={`min-h-[46px] px-2.5 py-2 rounded-lg border text-left transition-colors ${
                    active
                      ? 'border-[#1B1A17] bg-[#1B1A17] text-white'
                      : 'border-[#E6E1D7] bg-[#FAF9F6] text-[#1B1A17] hover:bg-[#F3F0EA]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-semibold truncate">
                      {lang === 'ta' ? meta.tamilName : meta.shortEn}
                    </span>
                    <span className={`font-mono tabular-nums text-[10px] ${active ? 'text-white/80' : 'text-[#9A6719]'}`}>
                      {ins.strengthScore}/5
                    </span>
                  </div>
                  <span className={`block text-[10px] font-mono tabular-nums ${active ? 'text-white/70' : 'text-[#7B766C]'}`}>
                    {formatDegrees(layerMode === 'transit' ? transitMap.get(k)!.lon % 30 : natalMap.get(k)!.degreeInRasi)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Personalized Astrologer Planet Reading */}
          <div className="bg-[#FAF7F1] border border-[#DFD8CB] rounded-2xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-[#E6E1D7] pb-3.5">
              <div>
                <p className="text-xs font-medium text-[#7B766C]">
                  {lang === 'ta' ? selectedInsight.functionalRoleTa : selectedInsight.functionalRoleEn}
                  {' · '}
                  {lang === 'ta' ? selectedInsight.houseCategoryTa : selectedInsight.houseCategoryEn}
                </p>
                <h3 className="font-display text-2xl font-semibold mt-0.5" style={{ color: activeMeta.color }}>
                  {lang === 'ta' ? activeMeta.tamilName : activeMeta.en}
                </h3>
              </div>
              <div className="text-right shrink-0">
                <span className="font-mono tabular-nums text-lg font-semibold text-[#1B1A17]">
                  {selectedInsight.strengthScore}/5
                </span>
                {(layerMode === 'transit' ? selectedTransit.retro : selectedNatal.isRetrograde) && (
                  <span className="flex items-center justify-end gap-1 text-[11px] font-medium text-[#9E2A2B]">
                    <RotateCcw className="w-3 h-3" />
                    {lang === 'ta' ? 'வக்ரம்' : 'Retrograde'}
                  </span>
                )}
              </div>
            </div>

            {/* Astrologer Reading */}
            <p className="text-sm text-[#1B1A17] leading-relaxed">
              {lang === 'ta' ? selectedInsight.verdictTa : selectedInsight.verdictEn}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3 text-xs pt-2">
              <DetailCell
                label={lang === 'ta' ? 'ராசி & பாகை' : 'Sign & Degree'}
                value={`${lang === 'ta' ? RASIS[activeRasi].ta : RASIS[activeRasi].sanskrit} · ${formatDegrees(activeLon % 30)}`}
                mono
              />
              <DetailCell
                label={lang === 'ta' ? 'நட்சத்திரம்' : 'Nakshatra (Pada)'}
                value={
                  layerMode === 'transit'
                    ? `${lang === 'ta' ? NAKSHATRAS[selectedTransit.nakIndex].ta : NAKSHATRAS[selectedTransit.nakIndex].en} (${selectedTransit.pada})`
                    : `${lang === 'ta' ? NAKSHATRAS[selectedNatal.nakshatraIndex].ta : NAKSHATRAS[selectedNatal.nakshatraIndex].en} (${selectedNatal.pada})`
                }
              />
              <DetailCell
                label={lang === 'ta' ? 'பார்வை (Drishti)' : 'Aspected Signs'}
                value={activeAspects
                  .map((h) => (lang === 'ta' ? RASIS[(activeRasi + h - 1) % 12].ta : RASIS[(activeRasi + h - 1) % 12].code))
                  .join(', ')}
              />
            </div>

            <div className="pt-3 border-t border-[#E6E1D7] space-y-2 text-xs">
              <p className="text-[#1F6B48] font-medium">
                {lang === 'ta' ? 'ஆலோசனை: ' : 'Astrologer Guidance: '}
                <span className="text-[#1B1A17] font-normal">
                  {lang === 'ta' ? selectedInsight.guidanceTa : selectedInsight.guidanceEn}
                </span>
              </p>
              <p className="text-[#9A6719] font-medium">
                {lang === 'ta' ? 'பரிகாரம் & தலம்: ' : 'Remedy & Temple: '}
                <span className="text-[#5C5850] font-normal">
                  {lang === 'ta'
                    ? `${selectedInsight.remedyTa} (${selectedInsight.templeTa})`
                    : `${selectedInsight.remedyEn} (${selectedInsight.templeEn})`}
                </span>
              </p>
              <p className="italic text-[#7B766C]">{selectedInsight.sloka}</p>
            </div>

            {layerMode === 'overlay' && (
              <div className="pt-2 border-t border-[#E6E1D7] flex items-center gap-2 text-xs text-[#5C5850]">
                <Layers className="w-3.5 h-3.5 text-[#9A6719] shrink-0" />
                <span>
                  {lang === 'ta'
                    ? `பிறப்பு: ${RASIS[selectedNatal.rasiIndex].ta} → கோச்சாரம்: ${RASIS[selectedTransit.rasiIndex].ta}`
                    : `Natal: ${RASIS[selectedNatal.rasiIndex].sanskrit} → Transit: ${RASIS[selectedTransit.rasiIndex].sanskrit}`}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function DetailCell({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <span className="block text-[10px] text-[#7B766C]">{label}</span>
      <span className={`block mt-0.5 font-semibold text-[#1B1A17] ${mono ? 'font-mono tabular-nums' : ''}`}>
        {value}
      </span>
    </div>
  );
}
