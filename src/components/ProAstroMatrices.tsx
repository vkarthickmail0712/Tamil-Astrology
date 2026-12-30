import { useMemo, useState } from 'react';
import { BarChart3, CircleDot, Grid3X3, Sparkles, Table2 } from 'lucide-react';
import { PLANETS, RASIS } from '../data/constants';
import { formatDegrees, norm180 } from '../engine/ephemeris';
import type { CalculatedChart, Language, PlanetKey } from '../types/astro';

interface ProAstroMatricesProps {
  chart: CalculatedChart;
  lang: Language;
}

type ShapeView = 'wheel' | 'east' | 'north';
type MatrixTab = 'all' | 'gartner' | 'wheel' | 'aspect_grid' | 'ashtakavarga';

const PLANET_SYMBOLS: Record<PlanetKey | 'lagna', string> = {
  lagna: 'Asc',
  sun: '☉',
  moon: '☽',
  mars: '♂',
  mercury: '☿',
  jupiter: '♃',
  venus: '♀',
  saturn: '♄',
  rahu: '☊',
  ketu: '☋',
};

const ELEMENT_COLORS = [
  '#9E2A2B', // Aries Fire
  '#1F6B48', // Taurus Earth
  '#9A6719', // Gemini Air
  '#2F4858', // Cancer Water
];

const ASPECT_RULES: Array<{
  angle: number;
  orb: number;
  sym: string;
  nameEn: string;
  nameTa: string;
  color: string;
  bgClass: string;
}> = [
  { angle: 0, orb: 8, sym: '☌', nameEn: 'Conj', nameTa: 'சேர்க்கை', color: '#9A6719', bgClass: 'bg-[#9A6719]/15 text-[#9A6719]' },
  { angle: 60, orb: 5, sym: '⚹', nameEn: 'Sext', nameTa: 'சஷ்ட', color: '#1F6B48', bgClass: 'bg-[#1F6B48]/12 text-[#1F6B48]' },
  { angle: 90, orb: 6, sym: '□', nameEn: 'Sq', nameTa: 'சதுர', color: '#9E2A2B', bgClass: 'bg-[#9E2A2B]/14 text-[#9E2A2B]' },
  { angle: 120, orb: 7, sym: '△', nameEn: 'Trine', nameTa: 'திரிகோண', color: '#1F6B48', bgClass: 'bg-[#1F6B48]/18 text-[#1F6B48]' },
  { angle: 180, orb: 7, sym: '☍', nameEn: 'Opp', nameTa: 'சமசப்த', color: '#9E2A2B', bgClass: 'bg-[#9E2A2B]/18 text-[#9E2A2B]' },
];

export function ProAstroMatrices({ chart, lang }: ProAstroMatricesProps) {
  const isTa = lang === 'ta';
  const [matrixTab, setMatrixTab] = useState<MatrixTab>('all');
  const [shapeView, setShapeView] = useState<ShapeView>('wheel');
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetKey>('sun');

  // 1. Gartner-style Magic Quadrant Coordinates (X = Natal Dignity + SAV Strength, Y = House/Transit Momentum)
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

      const quadrant =
        x >= 50 && y >= 50
          ? isTa ? 'யோக காரகத் தலைமை (Leaders)' : 'Leaders · Strong & Placed'
          : x < 50 && y >= 50
          ? isTa ? 'வளர்ச்சித் திறன் (Challengers)' : 'Challengers · Active House'
          : x >= 50 && y < 50
          ? isTa ? 'மறைமுகப் பலம் (Visionaries)' : 'Visionaries · Deep Reserve'
          : isTa ? 'பரிகாரக் கவனம் (Focus Needed)' : 'Remedy Focus Area';

      return {
        key: p.key as PlanetKey,
        label: isTa ? PLANETS[p.key].shortTa : PLANETS[p.key].shortEn,
        fullName: isTa ? PLANETS[p.key].tamilName : PLANETS[p.key].en,
        sym: PLANET_SYMBOLS[p.key],
        color: PLANETS[p.key].color,
        x,
        y,
        rasi: isTa ? RASIS[p.rasiIndex].ta : RASIS[p.rasiIndex].en,
        house: houseNum,
        dignity: p.dignity,
        quadrant,
      };
    });
  }, [chart.planets, chart.ashtakavarga.totals, isTa]);

  // 2. Pairwise Western + Vedic Aspect Grid & Circular Chords
  const aspectMatrix = useMemo(() => {
    const chords: Array<{ from: PlanetKey; to: PlanetKey; deg1: number; deg2: number; color: string; sym: string }> = [];
    const table: Record<string, { sym: string; orb: number; color: string; bgClass: string; name: string } | null> = {};

    for (let i = 0; i < chart.planets.length; i++) {
      for (let j = 0; j < chart.planets.length; j++) {
        if (i === j) continue;
        const p1 = chart.planets[i];
        const p2 = chart.planets[j];
        const sep = Math.abs(norm180(p1.longitude - p2.longitude));
        let found: (typeof ASPECT_RULES)[number] | null = null;
        let orbVal = 0;
        for (const r of ASPECT_RULES) {
          const diff = Math.abs(sep - r.angle);
          if (diff <= r.orb) {
            found = r;
            orbVal = diff;
            break;
          }
        }
        table[`${p1.key}-${p2.key}`] = found
          ? { sym: found.sym, orb: Number(orbVal.toFixed(1)), color: found.color, bgClass: found.bgClass, name: isTa ? found.nameTa : found.nameEn }
          : null;
        if (i < j && found && found.angle > 0) {
          chords.push({
            from: p1.key as PlanetKey,
            to: p2.key as PlanetKey,
            deg1: p1.longitude,
            deg2: p2.longitude,
            color: found.color,
            sym: found.sym,
          });
        }
      }
    }
    return { chords, table };
  }, [chart.planets, isTa]);

  // 3. Modality (Chara/Sthira/Ubhaya) x Element (Fire/Earth/Air/Water) Cross-Tab
  const modalityElementCrossTab = useMemo(() => {
    const modNames = [
      { key: 0, en: 'Movable (Chara)', ta: 'சரம்' },
      { key: 1, en: 'Fixed (Sthira)', ta: 'ஸ்திரம்' },
      { key: 2, en: 'Dual (Ubhaya)', ta: 'உபயம்' },
    ];
    const elemNames = [
      { key: 0, en: 'Fire', ta: 'நெருப்பு' },
      { key: 1, en: 'Earth', ta: 'நிலம்' },
      { key: 2, en: 'Air', ta: 'காற்று' },
      { key: 3, en: 'Water', ta: 'நீர்' },
    ];
    return { modNames, elemNames };
  }, []);

  const selectedGartnerNode = gartnerNodes.find((n) => n.key === selectedPlanet) || gartnerNodes[0];

  const showGartner = matrixTab === 'all' || matrixTab === 'gartner';
  const showWheel = matrixTab === 'all' || matrixTab === 'wheel';
  const showAspectGrid = matrixTab === 'all' || matrixTab === 'aspect_grid';
  const showAshtakavarga = matrixTab === 'all' || matrixTab === 'ashtakavarga';

  return (
    <section className="space-y-6 bg-white border border-[#E6E1D7] rounded-2xl p-5 sm:p-7">
      {/* Header + Filter Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#EFECE4] pb-5">
        <div>
          <p className="text-xs font-medium text-[#9A6719]">
            {isTa
              ? 'கார்ட்னர் 2×2 மேட்ரிக்ஸ் · 360° வட்டக் கட்டம் · அஷ்டகவர்க்க வெப்ப அட்டவணை'
              : 'Gartner Magic Quadrant · 360° Natal Wheel · 9×9 Aspect Grid · Ashtakavarga Heatmap'}
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#1B1A17]">
            {isTa
              ? 'மேம்பட்ட ஜோதிட வரைபடங்கள், வடிவங்கள் & வண்ண அட்டவணைகள்'
              : 'Pro Chart Shapes, Gartner Quadrant & Color Matrices'}
          </h2>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {([
            ['all', 'All Visuals', 'அனைத்தும்', Sparkles],
            ['gartner', 'Gartner Quadrant', 'கார்ட்னர் கட்டம்', BarChart3],
            ['wheel', '360° & Regional Shapes', '360° & வடிவங்கள்', CircleDot],
            ['aspect_grid', '9×9 Aspect Matrix', 'பார்வை மேட்ரிக்ஸ்', Grid3X3],
            ['ashtakavarga', 'SAV & Element Table', 'பரல் அட்டவணை', Table2],
          ] as const).map(([key, en, ta, Icon]) => (
            <button
              type="button"
              key={key}
              onClick={() => setMatrixTab(key)}
              className={`min-h-[38px] px-3 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                matrixTab === key
                  ? 'bg-[#1B1A17] text-white'
                  : 'bg-[#FAF9F6] border border-[#E6E1D7] text-[#5C5850] hover:text-[#1B1A17]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {isTa ? ta : en}
            </button>
          ))}
        </div>
      </div>

      {/* ROW 1: GARTNER 2x2 QUADRANT + FAMOUS ONLINE 360° CIRCULAR NATAL WHEEL / REGIONAL SHAPES */}
      {(showGartner || showWheel) && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
          {/* 1. Gartner-Style Planetary Quadrant Matrix */}
          {showGartner && (
            <div className={`${showWheel ? 'xl:col-span-6' : 'xl:col-span-12'} bg-[#FAF9F6] border border-[#E6E1D7] rounded-2xl p-5 space-y-4`}>
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg font-semibold text-[#1B1A17]">
                    {isTa ? 'கிரக பலம் & ஸ்தான கார்ட்னர் மேட்ரிக்ஸ்' : 'Planetary Strength × House Quadrant (Gartner Style)'}
                  </h3>
                  <p className="text-[11px] text-[#7B766C]">
                    {isTa ? 'கிரகத்தைக் கிளிக் செய்து முழு விவரம் காண்க' : 'Click any plotted planet node to inspect quadrant classification'}
                  </p>
                </div>
              </div>

              <svg viewBox="0 0 380 300" className="w-full max-w-[460px] mx-auto block" role="img" aria-label="Gartner quadrant matrix">
                {/* 4 Colored Quadrant Zones */}
                <rect x="44" y="20" width="154" height="120" fill="#D99B26" fillOpacity="0.10" stroke="#E6E1D7" />
                <rect x="198" y="20" width="154" height="120" fill="#1F6B48" fillOpacity="0.12" stroke="#E6E1D7" />
                <rect x="44" y="140" width="154" height="120" fill="#9E2A2B" fillOpacity="0.08" stroke="#E6E1D7" />
                <rect x="198" y="140" width="154" height="120" fill="#334155" fillOpacity="0.09" stroke="#E6E1D7" />

                {/* Quadrant Headers */}
                <text x="52" y="34" fontSize="8.5" fontWeight="700" fill="#9A6719">CHALLENGERS</text>
                <text x="344" y="34" textAnchor="end" fontSize="8.5" fontWeight="700" fill="#1F6B48">LEADERS (YOGA)</text>
                <text x="52" y="252" fontSize="8.5" fontWeight="700" fill="#9E2A2B">REMEDY FOCUS</text>
                <text x="344" y="252" textAnchor="end" fontSize="8.5" fontWeight="700" fill="#334155">VISIONARIES</text>

                {/* Axes */}
                <line x1="198" y1="20" x2="198" y2="260" stroke="#B6AFA2" strokeDasharray="3 3" />
                <line x1="44" y1="140" x2="352" y2="140" stroke="#B6AFA2" strokeDasharray="3 3" />
                <text x="198" y="282" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#5C5850">
                  {isTa ? 'இயற்கை பலம் & அஷ்டகவர்க்கம் (X) →' : 'Natal Dignity & SAV Strength (X) →'}
                </text>
                <text x="16" y="140" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#5C5850" transform="rotate(-90 16 140)">
                  {isTa ? 'கேந்திர / திரிகோண ஸ்தானம் (Y) →' : 'House & Transit Alignment (Y) →'}
                </text>

                {/* Plotted Planet Dots */}
                {gartnerNodes.map((n) => {
                  const cx = 44 + (n.x / 100) * 308;
                  const cy = 260 - (n.y / 100) * 240;
                  const isSel = n.key === selectedGartnerNode.key;
                  return (
                    <g
                      key={n.key}
                      onClick={() => setSelectedPlanet(n.key)}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isSel ? 13 : 10}
                        fill={n.color}
                        fillOpacity={isSel ? 1 : 0.88}
                        stroke={isSel ? '#1B1A17' : '#FFFFFF'}
                        strokeWidth={isSel ? 2.5 : 1.5}
                      />
                      <text
                        x={cx}
                        y={cy + 3.5}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="700"
                        fill="#FFFFFF"
                      >
                        {n.sym}
                      </text>
                      <text
                        x={cx}
                        y={cy - 14}
                        textAnchor="middle"
                        fontSize="8"
                        fontWeight="700"
                        fill="#1B1A17"
                      >
                        {n.label}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Selected Node Readout */}
              <div className="bg-white border border-[#E6E1D7] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className="w-6 h-6 rounded-full inline-flex items-center justify-center text-white font-bold text-xs"
                    style={{ backgroundColor: selectedGartnerNode.color }}
                  >
                    {selectedGartnerNode.sym}
                  </span>
                  <span className="font-semibold text-[#1B1A17]">{selectedGartnerNode.fullName}</span>
                  <span className="text-[#5C5850]">
                    · {selectedGartnerNode.rasi} · H{selectedGartnerNode.house}
                  </span>
                </div>
                <span className="font-semibold text-[#9E2A2B]">{selectedGartnerNode.quadrant}</span>
              </div>
            </div>
          )}

          {/* 2. Famous Astro Online 360° Natal Circular Wheel + East Indian + North Indian */}
          {showWheel && (
            <div className={`${showGartner ? 'xl:col-span-6' : 'xl:col-span-12'} bg-[#FAF9F6] border border-[#E6E1D7] rounded-2xl p-5 space-y-4`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-[#1B1A17]">
                  {isTa ? '360° வட்ட ஜாதகம் & பிராந்திய வடிவங்கள்' : '360° Natal Wheel & Regional Chart Shapes'}
                </h3>
                <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-[#E6E1D7]">
                  {([
                    ['wheel', '360° Wheel', '360° சக்கரம்'],
                    ['east', 'East Indian', 'கிழக்கு சக்கரம்'],
                    ['north', 'North Diamond', 'வடக்கு வைரம்'],
                  ] as const).map(([id, en, ta]) => (
                    <button
                      type="button"
                      key={id}
                      onClick={() => setShapeView(id)}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded ${
                        shapeView === id ? 'bg-[#9E2A2B] text-white' : 'text-[#5C5850]'
                      }`}
                    >
                      {isTa ? ta : en}
                    </button>
                  ))}
                </div>
              </div>

              {shapeView === 'wheel' && (
                <div className="space-y-3">
                  <svg viewBox="0 0 340 340" className="w-full max-w-[330px] mx-auto block" role="img" aria-label="360 degree astrological wheel">
                    {/* 12 Colored Zodiac Sectors */}
                    {Array.from({ length: 12 }, (_, rIdx) => {
                      const a1 = ((rIdx * 30 - 90) * Math.PI) / 180;
                      const a2 = (((rIdx + 1) * 30 - 90) * Math.PI) / 180;
                      const rOut = 152;
                      const rMid = 122;
                      const cx = 170;
                      const cy = 170;
                      const x1o = cx + rOut * Math.cos(a1);
                      const y1o = cy + rOut * Math.sin(a1);
                      const x2o = cx + rOut * Math.cos(a2);
                      const y2o = cy + rOut * Math.sin(a2);
                      const x1m = cx + rMid * Math.cos(a1);
                      const y1m = cy + rMid * Math.sin(a1);
                      const x2m = cx + rMid * Math.cos(a2);
                      const y2m = cy + rMid * Math.sin(a2);
                      const aMid = (a1 + a2) / 2;
                      const tx = cx + 137 * Math.cos(aMid);
                      const ty = cy + 137 * Math.sin(aMid);
                      return (
                        <g key={rIdx}>
                          <path
                            d={`M ${x1m} ${y1m} L ${x1o} ${y1o} A ${rOut} ${rOut} 0 0 1 ${x2o} ${y2o} L ${x2m} ${y2m} A ${rMid} ${rMid} 0 0 0 ${x1m} ${y1m} Z`}
                            fill={ELEMENT_COLORS[rIdx % 4]}
                            fillOpacity="0.14"
                            stroke="#D3CCBE"
                            strokeWidth="1"
                          />
                          <text
                            x={tx}
                            y={ty}
                            textAnchor="middle"
                            dominantBaseline="middle"
                            fontSize="8.5"
                            fontWeight="700"
                            fill={ELEMENT_COLORS[rIdx % 4]}
                          >
                            {(isTa ? RASIS[rIdx].ta : RASIS[rIdx].sanskrit).slice(0, 4)}
                          </text>
                        </g>
                      );
                    })}

                    {/* Inner Circles */}
                    <circle cx="170" cy="170" r="122" fill="#FFFFFF" stroke="#D3CCBE" />
                    <circle cx="170" cy="170" r="82" fill="#FAF9F6" stroke="#E6E1D7" />

                    {/* Aspect Chords inside inner circle */}
                    {aspectMatrix.chords.map((c, idx) => {
                      const a1 = ((c.deg1 - 90) * Math.PI) / 180;
                      const a2 = ((c.deg2 - 90) * Math.PI) / 180;
                      return (
                        <line
                          key={idx}
                          x1={170 + 78 * Math.cos(a1)}
                          y1={170 + 78 * Math.sin(a1)}
                          x2={170 + 78 * Math.cos(a2)}
                          y2={170 + 78 * Math.sin(a2)}
                          stroke={c.color}
                          strokeOpacity="0.55"
                          strokeWidth="1.2"
                          strokeDasharray={c.sym === '□' || c.sym === '☍' ? '3 2' : undefined}
                        />
                      );
                    })}

                    {/* Plotted Planets + Lagna on Wheel Ring */}
                    {[chart.lagna, ...chart.planets].map((p, idx) => {
                      const ang = ((p.longitude - 90) * Math.PI) / 180;
                      const rPos = idx % 2 === 0 ? 105 : 93;
                      const px = 170 + rPos * Math.cos(ang);
                      const py = 170 + rPos * Math.sin(ang);
                      const col = PLANETS[p.key].color;
                      return (
                        <g key={p.key}>
                          <line
                            x1={170 + 120 * Math.cos(ang)}
                            y1={170 + 120 * Math.sin(ang)}
                            x2={170 + 82 * Math.cos(ang)}
                            y2={170 + 82 * Math.sin(ang)}
                            stroke={col}
                            strokeOpacity="0.35"
                            strokeWidth="1"
                          />
                          <circle cx={px} cy={py} r="9" fill="#FFFFFF" stroke={col} strokeWidth="1.5" />
                          <text x={px} y={py + 3} textAnchor="middle" fontSize="8.5" fontWeight="700" fill={col}>
                            {PLANET_SYMBOLS[p.key]}
                          </text>
                        </g>
                      );
                    })}

                    <text x="170" y="166" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1B1A17">
                      {isTa ? RASIS[chart.lagna.rasiIndex].ta : RASIS[chart.lagna.rasiIndex].en}
                    </text>
                    <text x="170" y="179" textAnchor="middle" fontSize="8" fill="#7B766C">
                      {formatDegrees(chart.lagna.degreeInRasi)}
                    </text>
                  </svg>

                  <div className="flex flex-wrap justify-center gap-3 text-[11px] text-[#5C5850]">
                    <span className="inline-flex items-center gap-1"><span className="w-2.5 h-0.5 bg-[#1F6B48]" /> △ Trine / ⚹ Sext</span>
                    <span className="inline-flex items-center gap-1"><span className="w-2.5 h-0.5 bg-[#9E2A2B]" /> □ Square / ☍ Opp</span>
                    <span className="inline-flex items-center gap-1"><span className="w-2.5 h-0.5 bg-[#9A6719]" /> ☌ Conjunction</span>
                  </div>
                </div>
              )}

              {shapeView === 'east' && (
                <div className="grid grid-cols-3 grid-rows-3 border-2 border-[#C7BFAE] bg-white rounded-xl overflow-hidden max-w-[330px] mx-auto aspect-square text-[10px]">
                  {[
                    [11], [0, 1], [2],
                    [9, 10], null, [3, 4],
                    [8], [6, 7], [5],
                  ].map((rasiGroup, cellIdx) => {
                    if (!rasiGroup) {
                      return (
                        <div key={cellIdx} className="border border-[#E6E1D7] bg-[#FAF7F1] flex flex-col items-center justify-center p-2 text-center">
                          <span className="font-display font-semibold text-[#9E2A2B] text-xs">
                            {isTa ? 'கிழக்கு சக்கரம்' : 'East Chakra'}
                          </span>
                          <span className="text-[10px] text-[#7B766C] mt-0.5">
                            {isTa ? RASIS[chart.lagna.rasiIndex].ta : RASIS[chart.lagna.rasiIndex].en}
                          </span>
                        </div>
                      );
                    }
                    const items = [chart.lagna, ...chart.planets].filter((p) => rasiGroup.includes(p.rasiIndex));
                    return (
                      <div key={cellIdx} className="border border-[#E6E1D7] p-1.5 flex flex-col justify-between">
                        <span className="text-[9px] text-[#7B766C] font-medium">
                          {rasiGroup.map((r) => (isTa ? RASIS[r].ta.slice(0, 3) : RASIS[r].en.slice(0, 3))).join('/')}
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {items.map((p) => (
                            <span key={p.key} className="font-semibold" style={{ color: PLANETS[p.key].color }}>
                              {isTa ? PLANETS[p.key].shortTa : PLANETS[p.key].shortEn}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {shapeView === 'north' && (
                <svg viewBox="0 0 320 320" className="w-full max-w-[330px] mx-auto block bg-white border border-[#C7BFAE] rounded-xl">
                  <rect x="8" y="8" width="304" height="304" fill="#FAF9F6" stroke="#C7BFAE" strokeWidth="1.5" />
                  <line x1="8" y1="8" x2="312" y2="312" stroke="#D3CCBE" />
                  <line x1="312" y1="8" x2="8" y2="312" stroke="#D3CCBE" />
                  <polygon points="160,8 312,160 160,312 8,160" fill="none" stroke="#9A6719" strokeWidth="1.5" />
                  {[
                    [160, 82], [95, 42], [44, 92], [86, 160],
                    [44, 228], [95, 282], [160, 236], [225, 282],
                    [276, 228], [234, 160], [276, 92], [225, 42],
                  ].map(([cx, cy], hIdx) => {
                    const rIdx = (chart.lagna.rasiIndex + hIdx) % 12;
                    const occ = chart.planets.filter((p) => p.bhavaIndex === hIdx);
                    return (
                      <g key={hIdx}>
                        <text x={cx} y={cy - 10} textAnchor="middle" fontSize="8" fill="#7B766C">
                          R{rIdx + 1}
                        </text>
                        <text x={cx} y={cy + 6} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1B1A17">
                          {occ.map((o) => PLANET_SYMBOLS[o.key]).join(' ') || (hIdx === 0 ? 'Asc' : '·')}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              )}
            </div>
          )}
        </div>
      )}

      {/* ROW 2: FAMOUS 9x9 ASPECT COLOR MATRIX GRID */}
      {showAspectGrid && (
        <div className="bg-[#FAF9F6] border border-[#E6E1D7] rounded-2xl p-5 space-y-3 overflow-x-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="font-display text-lg font-semibold text-[#1B1A17]">
              {isTa ? '9×9 கிரக பார்வை & சேர்க்கை வண்ண அட்டவணை' : '9×9 Planetary Aspect Color Matrix (Astro-Seek Style)'}
            </h3>
            <span className="text-[11px] text-[#7B766C]">
              {isTa ? 'பாகை வித்தியாசம் (Orb) அடிப்படையில்' : 'Color-coded by exact sidereal orb separation'}
            </span>
          </div>
          <table className="w-full text-center text-[11px] border-collapse min-w-[660px]">
            <thead>
              <tr>
                <th className="p-2 border border-[#E6E1D7] bg-white" />
                {chart.planets.map((p) => (
                  <th key={p.key} className="p-2 border border-[#E6E1D7] bg-white font-semibold" style={{ color: PLANETS[p.key].color }}>
                    {PLANET_SYMBOLS[p.key]} {isTa ? PLANETS[p.key].shortTa : PLANETS[p.key].shortEn}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {chart.planets.map((rowP, rIdx) => (
                <tr key={rowP.key}>
                  <th className="p-2 border border-[#E6E1D7] bg-white text-left font-semibold whitespace-nowrap" style={{ color: PLANETS[rowP.key].color }}>
                    {PLANET_SYMBOLS[rowP.key]} {isTa ? PLANETS[rowP.key].shortTa : PLANETS[rowP.key].shortEn}
                  </th>
                  {chart.planets.map((colP, cIdx) => {
                    if (rIdx === cIdx) {
                      return (
                        <td key={colP.key} className="p-2 border border-[#E6E1D7] bg-[#EFECE4] font-mono text-[#7B766C]">
                          R{rowP.rasiIndex + 1}
                        </td>
                      );
                    }
                    if (cIdx > rIdx) {
                      return <td key={colP.key} className="p-2 border border-[#E6E1D7] bg-white/40" />;
                    }
                    const asp = aspectMatrix.table[`${rowP.key}-${colP.key}`];
                    return (
                      <td
                        key={colP.key}
                        className={`p-1.5 border border-[#E6E1D7] font-mono ${asp ? asp.bgClass : 'bg-white text-[#B8B2A6]'}`}
                        title={asp ? `${asp.name} (${asp.orb}° orb)` : 'No major aspect'}
                      >
                        {asp ? (
                          <div>
                            <span className="text-xs font-bold block leading-none">{asp.sym}</span>
                            <span className="text-[9px]">{asp.orb}°</span>
                          </div>
                        ) : (
                          '·'
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ROW 3: SARVASHTAKAVARGA 12x7 HEATMAP TABLE + ELEMENT/MODALITY QUADRANT MATRIX */}
      {showAshtakavarga && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* SAV 12x7 Color Heatmap */}
          <div className="xl:col-span-8 bg-[#FAF9F6] border border-[#E6E1D7] rounded-2xl p-5 space-y-3 overflow-x-auto">
            <h3 className="font-display text-lg font-semibold text-[#1B1A17]">
              {isTa ? 'சர்வாஷ்டகவர்க்க பரல்கள் வண்ண அட்டவணை (12×7)' : 'Sarvashtakavarga (SAV) 12×7 Color Heatmap Matrix'}
            </h3>
            <table className="w-full text-center text-[11px] border-collapse min-w-[640px]">
              <thead>
                <tr className="bg-white text-[#7B766C]">
                  <th className="p-2 border border-[#E6E1D7] text-left">{isTa ? 'கிரகம்' : 'Planet'}</th>
                  {RASIS.map((r) => (
                    <th key={r.index} className="p-1.5 border border-[#E6E1D7] font-semibold">
                      {(isTa ? r.ta : r.en).slice(0, 3)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'] as const).map((pk) => {
                  const arr = chart.ashtakavarga.byPlanet[pk];
                  return (
                    <tr key={pk}>
                      <th className="p-2 border border-[#E6E1D7] bg-white text-left font-semibold whitespace-nowrap" style={{ color: PLANETS[pk].color }}>
                        {isTa ? PLANETS[pk].shortTa : PLANETS[pk].shortEn}
                      </th>
                      {arr.map((val, rIdx) => {
                        const cellCls =
                          val >= 6
                            ? 'bg-[#1F6B48]/22 text-[#1F6B48] font-bold'
                            : val >= 4
                            ? 'bg-[#9A6719]/12 text-[#1B1A17]'
                            : 'bg-[#9E2A2B]/10 text-[#9E2A2B]';
                        return (
                          <td key={rIdx} className={`p-1.5 border border-[#E6E1D7] font-mono tabular-nums ${cellCls}`}>
                            {val}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
                <tr className="font-bold">
                  <th className="p-2 border border-[#E6E1D7] bg-[#1B1A17] text-white text-left">
                    {isTa ? 'மொத்தம் (SAV)' : 'Total Bindus'}
                  </th>
                  {chart.ashtakavarga.totals.map((tot, rIdx) => {
                    const totCls =
                      tot >= 30
                        ? 'bg-[#1F6B48] text-white'
                        : tot >= 25
                        ? 'bg-[#9A6719] text-white'
                        : 'bg-[#9E2A2B] text-white';
                    return (
                      <td key={rIdx} className={`p-1.5 border border-[#E6E1D7] font-mono tabular-nums ${totCls}`}>
                        {tot}
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>

          {/* Element × Modality Matrix */}
          <div className="xl:col-span-4 bg-[#FAF9F6] border border-[#E6E1D7] rounded-2xl p-5 space-y-3">
            <h3 className="font-display text-lg font-semibold text-[#1B1A17]">
              {isTa ? 'பஞ்சபூத × சர/ஸ்திர மேட்ரிக்ஸ்' : 'Element × Modality Distribution'}
            </h3>
            <table className="w-full text-center text-xs border-collapse bg-white">
              <thead>
                <tr className="text-[#7B766C]">
                  <th className="p-2 border border-[#E6E1D7]" />
                  {modalityElementCrossTab.modNames.map((m) => (
                    <th key={m.key} className="p-2 border border-[#E6E1D7] text-[10px] font-semibold">
                      {isTa ? m.ta : m.en.split(' ')[0]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {modalityElementCrossTab.elemNames.map((el) => (
                  <tr key={el.key}>
                    <th className="p-2 border border-[#E6E1D7] text-left text-[11px] font-semibold" style={{ color: ELEMENT_COLORS[el.key] }}>
                      {isTa ? el.ta : el.en}
                    </th>
                    {modalityElementCrossTab.modNames.map((mod) => {
                      const matching = chart.planets.filter(
                        (p) => p.rasiIndex % 4 === el.key && p.rasiIndex % 3 === mod.key
                      );
                      return (
                        <td
                          key={mod.key}
                          className={`p-2 border border-[#E6E1D7] ${matching.length > 0 ? 'bg-[#FAF7F1]' : ''}`}
                        >
                          {matching.length > 0 ? (
                            <span className="font-semibold text-[11px]">
                              {matching.map((p) => PLANET_SYMBOLS[p.key]).join(' ')}
                            </span>
                          ) : (
                            <span className="text-[#B8B2A6]">—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
