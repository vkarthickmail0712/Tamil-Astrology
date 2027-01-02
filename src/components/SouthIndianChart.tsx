import { PLANETS, RASIS, SOUTH_INDIAN_GRID } from '../data/constants';
import { pickLang, PLANET_MULTI, RASI_MULTI } from '../data/i18n';
import { formatDegrees } from '../engine/ephemeris';
import type { CalculatedChart, Language, PlanetPosition } from '../types/astro';

interface SouthIndianChartProps {
  chart: CalculatedChart;
  mode: 'rasi' | 'navamsa' | 'bhava' | 'ashtakavarga';
  lang: Language;
  selectedRasi?: number | null;
  onSelectRasi?: (rasiIndex: number) => void;
}

export function SouthIndianChart({
  chart,
  mode,
  lang,
  selectedRasi,
  onSelectRasi,
}: SouthIndianChartProps) {
  const buckets = new Map<number, PlanetPosition[]>();
  for (let i = 0; i < 12; i++) buckets.set(i, []);

  const placeItem = (pos: PlanetPosition) => {
    let idx = pos.rasiIndex;
    if (mode === 'navamsa') idx = pos.navamsaIndex;
    else if (mode === 'bhava') idx = (chart.lagna.rasiIndex + pos.bhavaIndex) % 12;
    buckets.get(idx)?.push(pos);
  };

  if (mode !== 'ashtakavarga') {
    placeItem(chart.lagna);
    for (const p of chart.planets) placeItem(p);
  }

  const centerTitle =
    mode === 'rasi'
      ? pickLang(lang, { en: 'Rasi (D-1)', ta: 'ராசி (D-1)', hi: 'राशि (D-1)', te: 'రాశి (D-1)', ml: 'രാശി (D-1)', kn: 'ರಾಶಿ (D-1)', sa: 'राशिः (D-1)' })
      : mode === 'navamsa'
      ? pickLang(lang, { en: 'Navamsa (D-9)', ta: 'நவாம்சம் (D-9)', hi: 'नवांश (D-9)', te: 'నవాంశ (D-9)', ml: 'നവാംശം (D-9)', kn: 'ನವಾಂಶ (D-9)', sa: 'नवांशः (D-9)' })
      : mode === 'bhava'
      ? pickLang(lang, { en: 'Bhava Chalit', ta: 'பாவகம்', hi: 'भाव चलित', te: 'భావ చక్రం', ml: 'ഭാവ ചക്രം', kn: 'ಭಾವ ಚಕ್ರ', sa: 'भावचक्रम्' })
      : pickLang(lang, { en: 'Sarvashtakavarga', ta: 'சர்வாஷ்டகவர்க்கம்', hi: 'सर्वाष्टकवर्ग', te: 'సర్వాష్టకవర్గం', ml: 'സർവാഷ്ടകവർഗ്ഗം', kn: 'ಸರ್ವಾಷ್ಟಕವರ್ಗ', sa: 'सर्वाष्टकवर्गः' });

  const ayanLabel =
    chart.ayanamsaSystem === 'lahiri'
      ? lang === 'ta'
        ? 'திருக்கணிதம் (லஹரி)'
        : 'Lahiri'
      : lang === 'ta'
      ? 'வாக்கியம்'
      : 'Vakya';

  return (
    <div className="w-full max-w-[520px] mx-auto select-none">
      <div className="grid grid-cols-4 grid-rows-4 border border-[#8E7B60]/60 bg-[#FFFEFC] aspect-square">
        {SOUTH_INDIAN_GRID.map((cell, idx) => {
          // Center merged 2x2 cell rendered at row 1, col 1
          if (cell.rasiIndex === null) {
            if (cell.row === 1 && cell.col === 1) {
              return (
                <div
                  key="center"
                  className="col-span-2 row-span-2 flex flex-col items-center justify-center p-3 text-center border border-[#E6E1D7] bg-[#FAF7F1]"
                >
                  <span className="font-display text-lg sm:text-xl font-semibold text-[#1B1A17] leading-tight">
                    {centerTitle}
                  </span>
                  <span className="mt-1.5 text-xs text-[#5C5850]">
                    {chart.profile.name}
                  </span>
                  <span className="mt-1 text-[11px] text-[#7B766C] font-mono tabular-nums">
                    {ayanLabel} · {chart.ayanamsaDegrees.toFixed(2)}°
                  </span>
                  {mode === 'ashtakavarga' && (
                    <span className="mt-2 text-xs text-[#9A6719] font-medium font-mono tabular-nums">
                      {lang === 'ta' ? 'மொத்தம்' : 'Total'}:{' '}
                      {chart.ashtakavarga.totals.reduce((a, b) => a + b, 0)}
                    </span>
                  )}
                </div>
              );
            }
            return null;
          }

          const rIdx = cell.rasiIndex;
          const rasi = RASIS[rIdx];
          const items = buckets.get(rIdx) || [];
          const isLagna =
            mode === 'navamsa'
              ? chart.lagna.navamsaIndex === rIdx
              : chart.lagna.rasiIndex === rIdx;
          const isMoon =
            mode === 'navamsa'
              ? chart.planets[1].navamsaIndex === rIdx
              : chart.moonRasiIndex === rIdx;
          const sav = chart.ashtakavarga.totals[rIdx];
          const isSelected = selectedRasi === rIdx;

          const savBg =
            mode === 'ashtakavarga'
              ? sav >= 32
                ? 'bg-[#1F6B48]/14'
                : sav >= 28
                ? 'bg-[#9A6719]/10'
                : sav <= 24
                ? 'bg-[#9E2A2B]/10'
                : 'bg-[#FFFEFC]'
              : isSelected
              ? 'bg-[#9E2A2B]/6'
              : isLagna
              ? 'bg-[#9E2A2B]/[0.035]'
              : 'bg-[#FFFEFC]';

          return (
            <button
              type="button"
              key={`${cell.row}-${cell.col}-${idx}`}
              onClick={() => onSelectRasi?.(rIdx)}
              className={`relative border border-[#D9CFC0] p-1.5 sm:p-2 flex flex-col justify-between text-left transition-colors hover:bg-[#F3F0EA] focus-visible:z-10 ${savBg} ${
                isSelected ? 'ring-2 ring-inset ring-[#9E2A2B]' : ''
              }`}
              aria-label={`${rasi.en} (${rasi.ta})`}
            >
              {/* Lagna diagonal corner mark */}
              {isLagna && mode !== 'ashtakavarga' && (
                <svg
                  className="absolute top-0 left-0 w-4 h-4 text-[#9E2A2B] pointer-events-none"
                  viewBox="0 0 16 16"
                  fill="none"
                >
                  <line x1="0" y1="12" x2="12" y2="0" stroke="currentColor" strokeWidth="1.5" />
                  <line x1="0" y1="16" x2="16" y2="0" stroke="currentColor" strokeWidth="1" />
                </svg>
              )}

              <div className="flex items-start justify-between gap-1 w-full">
                <span className="text-[10px] sm:text-[11px] font-medium text-[#7B766C] truncate">
                  {RASI_MULTI[lang][rIdx]}
                </span>
                {isMoon && mode !== 'ashtakavarga' && (
                  <span
                    className="text-[9px] font-semibold text-[#36454F] shrink-0"
                    title={lang === 'ta' ? 'ராசி' : 'Moon Sign'}
                  >
                    {lang === 'ta' ? 'ரா' : 'Mo'}
                  </span>
                )}
              </div>

              {mode === 'ashtakavarga' ? (
                <div className="flex-1 flex flex-col items-center justify-center">
                  <span
                    className={`font-mono tabular-nums text-xl sm:text-2xl font-semibold ${
                      sav >= 30
                        ? 'text-[#1F6B48]'
                        : sav <= 24
                        ? 'text-[#9E2A2B]'
                        : 'text-[#1B1A17]'
                    }`}
                  >
                    {sav}
                  </span>
                  <span className="text-[10px] text-[#7B766C]">
                    {lang === 'ta' ? 'பரல்கள்' : 'bindus'}
                  </span>
                </div>
              ) : (
                <div className="flex-1 flex flex-wrap content-center gap-x-1.5 gap-y-0.5 py-0.5">
                  {items.map((p) => {
                    const meta = PLANETS[p.key];
                    const marker = p.isRetrograde
                      ? lang === 'ta'
                        ? '(வ)'
                        : '(R)'
                      : p.isCombust
                      ? lang === 'ta'
                        ? '(அ)'
                        : '(C)'
                      : '';
                    return (
                      <span
                        key={p.key}
                        className="text-[11px] sm:text-xs font-semibold leading-tight"
                        style={{ color: meta.color }}
                        title={`${PLANET_MULTI[p.key][lang]} · ${formatDegrees(p.degreeInRasi)}${p.isRetrograde ? ' Retrograde' : ''}${p.isCombust ? ' Combust' : ''}`}
                      >
                        {lang === 'ta' ? meta.shortTa : lang === 'en' ? meta.shortEn : PLANET_MULTI[p.key][lang].slice(0, 3)}
                        {marker && (
                          <span className="text-[9px] font-normal text-[#9E2A2B]">
                            {marker}
                          </span>
                        )}
                      </span>
                    );
                  })}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
