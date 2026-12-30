import { HINDI_PLANETS, HINDI_RASIS, SANSKRIT_RASIS } from '../engine/worldAstro';
import type { CalculatedChart } from '../types/astro';

interface NorthIndianChartProps {
  chart: CalculatedChart;
  script: 'hindi' | 'sanskrit';
}

// Center coordinates for each of the 12 fixed houses (1..12) inside a 400x400 diamond chart
const HOUSE_CENTERS: Array<{ x: number; y: number; signX: number; signY: number }> = [
  { x: 200, y: 105, signX: 200, signY: 162 }, // House 1 (Top center diamond)
  { x: 105, y: 55, signX: 105, signY: 85 },   // House 2 (Top-left triangle)
  { x: 52, y: 105, signX: 82, signY: 105 },   // House 3
  { x: 105, y: 200, signX: 160, signY: 200 }, // House 4 (Left diamond)
  { x: 52, y: 295, signX: 82, signY: 295 },   // House 5
  { x: 105, y: 345, signX: 105, signY: 315 }, // House 6
  { x: 200, y: 295, signX: 200, signY: 240 }, // House 7 (Bottom diamond)
  { x: 295, y: 345, signX: 295, signY: 315 }, // House 8
  { x: 348, y: 295, signX: 318, signY: 295 }, // House 9
  { x: 295, y: 200, signX: 240, signY: 200 }, // House 10 (Right diamond)
  { x: 348, y: 105, signX: 318, signY: 105 }, // House 11
  { x: 295, y: 55, signX: 295, signY: 85 },   // House 12
];

export function NorthIndianChart({ chart, script }: NorthIndianChartProps) {
  const lagnaRasi = chart.lagna.rasiIndex;
  const rasiNames = script === 'sanskrit' ? SANSKRIT_RASIS : HINDI_RASIS;

  const byHouse = new Map<number, string[]>();
  for (let h = 1; h <= 12; h++) byHouse.set(h, []);
  byHouse.get(1)?.push(HINDI_PLANETS.lagna);
  for (const p of chart.planets) {
    const h = p.bhavaIndex + 1;
    const tag = `${HINDI_PLANETS[p.key]}${p.isRetrograde ? '(व)' : ''}`;
    byHouse.get(h)?.push(tag);
  }

  return (
    <div className="w-full max-w-[400px] mx-auto">
      <svg viewBox="0 0 400 400" className="w-full aspect-square bg-[#FFFEFC] border-2 border-[#8E7B60]">
        {/* Outer & inner diamonds */}
        <line x1="0" y1="0" x2="400" y2="400" stroke="#8E7B60" strokeWidth="1.2" />
        <line x1="400" y1="0" x2="0" y2="400" stroke="#8E7B60" strokeWidth="1.2" />
        <polygon points="200,0 400,200 200,400 0,200" fill="none" stroke="#8E7B60" strokeWidth="1.4" />

        {HOUSE_CENTERS.map((pos, idx) => {
          const houseNum = idx + 1;
          const rasiIndex = (lagnaRasi + idx) % 12;
          const planets = byHouse.get(houseNum) || [];
          return (
            <g key={houseNum}>
              <text
                x={pos.signX}
                y={pos.signY}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="11"
                fontWeight="600"
                fill="#9A6719"
              >
                {rasiIndex + 1} · {rasiNames[rasiIndex]}
              </text>
              {planets.map((label, pi) => (
                <text
                  key={pi}
                  x={pos.x}
                  y={pos.y + (pi - (planets.length - 1) / 2) * 14}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize="12"
                  fontWeight="700"
                  fill={label === HINDI_PLANETS.lagna ? '#9E2A2B' : '#1B1A17'}
                >
                  {label}
                </text>
              ))}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
