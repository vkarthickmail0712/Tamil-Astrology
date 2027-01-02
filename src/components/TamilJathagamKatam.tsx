import { useEffect, useState } from 'react';
import { Printer, RotateCcw } from 'lucide-react';
import { NAKSHATRAS, PLANETS, RASIS, SOUTH_INDIAN_GRID } from '../data/constants';
import { formatDegrees, formatTob12 } from '../engine/ephemeris';
import { getPanchangamForDate } from '../engine/panchangam';
import type { CalculatedChart, Language, PlanetKey } from '../types/astro';

interface TamilJathagamKatamProps {
  chart: CalculatedChart;
  lang: Language;
}

const TAMIL_WEEKDAYS = ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி'];
const TAMIL_PLANET_ORDER: Array<PlanetKey | 'lagna'> = [
  'lagna', 'sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn', 'rahu', 'ketu',
];

function fmtDateShort(d: Date): string {
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function TamilJathagamKatam({ chart, lang }: TamilJathagamKatamProps) {
  const [katamMode, setKatamMode] = useState<'filled' | 'blank' | 'builder'>('filled');

  // Interactive manual Katam builder state: maps planet key -> rasi index (0..11)
  const [manualRasi, setManualRasi] = useState<Record<PlanetKey | 'lagna', number>>(() => {
    const init: Record<PlanetKey | 'lagna', number> = {
      lagna: chart.lagna.rasiIndex,
      sun: chart.planets[0].rasiIndex,
      moon: chart.planets[1].rasiIndex,
      mars: chart.planets[2].rasiIndex,
      mercury: chart.planets[3].rasiIndex,
      jupiter: chart.planets[4].rasiIndex,
      venus: chart.planets[5].rasiIndex,
      saturn: chart.planets[6].rasiIndex,
      rahu: chart.planets[7].rasiIndex,
      ketu: chart.planets[8].rasiIndex,
    };
    return init;
  });

  const [selectedToolPlanet, setSelectedToolPlanet] = useState<PlanetKey | 'lagna'>('lagna');

  const birthPanch = getPanchangamForDate(chart.profile.dob, {
    ayanamsa: chart.ayanamsaSystem,
    lat: chart.profile.lat,
    lon: chart.profile.lon,
    tzOffset: chart.profile.tzOffset,
    place: chart.profile.place,
  });
  const weekdayTa = TAMIL_WEEKDAYS[birthPanch.weekdayIndex];

  const handleResetBuilderFromChart = () => {
    setManualRasi({
      lagna: chart.lagna.rasiIndex,
      sun: chart.planets[0].rasiIndex,
      moon: chart.planets[1].rasiIndex,
      mars: chart.planets[2].rasiIndex,
      mercury: chart.planets[3].rasiIndex,
      jupiter: chart.planets[4].rasiIndex,
      venus: chart.planets[5].rasiIndex,
      saturn: chart.planets[6].rasiIndex,
      rahu: chart.planets[7].rasiIndex,
      ketu: chart.planets[8].rasiIndex,
    });
  };

  useEffect(() => {
    setManualRasi({
      lagna: chart.lagna.rasiIndex,
      sun: chart.planets[0].rasiIndex,
      moon: chart.planets[1].rasiIndex,
      mars: chart.planets[2].rasiIndex,
      mercury: chart.planets[3].rasiIndex,
      jupiter: chart.planets[4].rasiIndex,
      venus: chart.planets[5].rasiIndex,
      saturn: chart.planets[6].rasiIndex,
      rahu: chart.planets[7].rasiIndex,
      ketu: chart.planets[8].rasiIndex,
    });
  }, [chart.profile.id, chart.ayanamsaSystem, chart.nodeType]);

  // Build buckets for Rasi and Navamsa
  const rasiBuckets = new Map<number, Array<{ label: string; color: string; suffix: string }>>();
  const navBuckets = new Map<number, Array<{ label: string; color: string; suffix: string }>>();
  for (let i = 0; i < 12; i++) {
    rasiBuckets.set(i, []);
    navBuckets.set(i, []);
  }

  if (katamMode === 'filled') {
    const all = [chart.lagna, ...chart.planets];
    for (const p of all) {
      const meta = PLANETS[p.key];
      const suffix = p.isRetrograde ? '(வ)' : p.isCombust ? '(அ)' : '';
      rasiBuckets.get(p.rasiIndex)?.push({ label: meta.shortTa, color: meta.color, suffix });
      navBuckets.get(p.navamsaIndex)?.push({ label: meta.shortTa, color: meta.color, suffix });
    }
  } else if (katamMode === 'builder') {
    for (const key of TAMIL_PLANET_ORDER) {
      const rIdx = manualRasi[key];
      rasiBuckets.get(rIdx)?.push({ label: PLANETS[key].shortTa, color: PLANETS[key].color, suffix: '' });
    }
  }

  const handleBuilderCellClick = (rasiIndex: number) => {
    if (katamMode !== 'builder') return;
    setManualRasi((prev) => ({ ...prev, [selectedToolPlanet]: rasiIndex }));
  };

  return (
    <section className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1B1A17]">
            {lang === 'ta' ? 'பொதுத் தமிழ் ஜாதகக் கட்டம்' : 'General Tamil Jathagam Katam'}
          </h2>
          <p className="text-sm text-[#5C5850] mt-1">
            {lang === 'ta'
              ? 'அச்சிடத்தக்க பாரம்பரிய தமிழ் ஜாதகப் படிவம் (ராசி, நவாம்சம், வெற்றுக் கட்டம் மற்றும் கையால் அமைக்கும் கட்டம்).'
              : 'Traditional printable Tamil horoscope sheet with side-by-side Rasi & Navamsa Katams, blank skeleton export, and interactive manual builder.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-0.5 p-1 bg-[#F3F0EA] rounded-lg border border-[#E6E1D7]">
            {([
              ['filled', 'Filled Format', 'நிரப்பப்பட்ட கட்டம்'],
              ['blank', 'Blank Skeleton', 'வெற்றுக் கட்டம்'],
              ['builder', 'Manual Builder', 'கையால் அமைக்க'],
            ] as const).map(([m, en, ta]) => (
              <button
                type="button"
                key={m}
                onClick={() => setKatamMode(m)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap min-h-[38px] ${
                  katamMode === m ? 'bg-white text-[#1B1A17] shadow-sm' : 'text-[#5C5850]'
                }`}
              >
                {lang === 'ta' ? ta : en}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[40px] px-3.5 inline-flex items-center gap-1.5 text-xs font-medium bg-[#1B1A17] text-white rounded-lg hover:bg-[#33312C]"
          >
            <Printer className="w-3.5 h-3.5" />
            {lang === 'ta' ? 'அச்சிடுக / PDF' : 'Print Katam'}
          </button>
        </div>
      </div>

      {/* Interactive Manual Builder Palette */}
      {katamMode === 'builder' && (
        <div className="bg-[#FAF7F1] border border-[#D3CCBE] rounded-xl p-4 space-y-3 no-print">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#1B1A17]">
              {lang === 'ta'
                ? '1. கிரகத்தைத் தேர்ந்தெடுக்கவும் → 2. கீழே உள்ள ராசிக் கட்டத்தில் சொடுக்கவும்'
                : '1. Select a planet below → 2. Click any Rasi box in the Katam to place it'}
            </p>
            <button
              type="button"
              onClick={handleResetBuilderFromChart}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#9E2A2B] hover:underline"
            >
              <RotateCcw className="w-3 h-3" />
              {lang === 'ta' ? 'பிறப்பு ஜாதகத்தை மீட்டமை' : 'Reset from Chart'}
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {TAMIL_PLANET_ORDER.map((k) => {
              const active = selectedToolPlanet === k;
              return (
                <button
                  type="button"
                  key={k}
                  onClick={() => setSelectedToolPlanet(k)}
                  className={`min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors ${
                    active
                      ? 'bg-[#9E2A2B] border-[#9E2A2B] text-white'
                      : 'bg-white border-[#D3CCBE] text-[#1B1A17] hover:bg-[#F3F0EA]'
                  }`}
                >
                  {PLANETS[k].shortTa} ({PLANETS[k].shortEn})
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Traditional Printable Tamil Jathagam Sheet */}
      <div className="bg-[#FFFEFC] border-2 border-[#8E7B60] rounded-sm p-6 sm:p-10 space-y-7 shadow-sm font-tamil">
        {/* Sacred Header */}
        <div className="text-center border-b border-[#8E7B60]/50 pb-5 space-y-1.5">
          <p className="text-sm font-semibold text-[#9E2A2B] tracking-wide">
            உ · ஸ்ரீ குருபியோ நமஹ · சுபம்
          </p>
          <h3 className="text-2xl sm:text-3xl font-bold text-[#1B1A17]">
            ஜெனன ஜாதகக் குறிப்பு
          </h3>
          <p className="text-xs text-[#5C5850]">
            {chart.ayanamsaSystem === 'lahiri' ? 'திருக்கணித பஞ்சாங்கம் (லஹரி)' : 'வாக்கிய பஞ்சாங்கம்'} · வேலாயுதம் ஆஸ்ட்ரோ
          </p>
        </div>

        {/* Traditional Tamil Birth Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-3 text-sm border-b border-[#8E7B60]/40 pb-6">
          <KatamField label="பெயர்" value={katamMode === 'blank' ? '______________________' : chart.profile.name} />
          <KatamField label="பாலினம்" value={katamMode === 'blank' ? 'ஆண் / பெண்' : chart.profile.gender === 'male' ? 'ஆண்' : chart.profile.gender === 'female' ? 'பெண்' : 'மற்றவை'} />
          <KatamField label="ஆங்கிலத் தேதி" value={katamMode === 'blank' ? '____ / ____ / ________' : chart.profile.dob} mono />
          <KatamField label="பிறந்த நேரம்" value={katamMode === 'blank' ? '____ : ____ AM/PM' : formatTob12(chart.profile.tob)} mono />
          <KatamField label="பிறந்த இடம்" value={katamMode === 'blank' ? '______________________' : chart.profile.place} />
          <KatamField label="தமிழ் கிழமை" value={katamMode === 'blank' ? '______________________' : weekdayTa} />
          <KatamField label="தமிழ் மாதம் / தேதி" value={katamMode === 'blank' ? '__________ / ____' : `${birthPanch.tamilMonthTa} ${birthPanch.tamilDay}`} />
          <KatamField label="திதி / பக்ஷம்" value={katamMode === 'blank' ? '______________________' : `${birthPanch.tithiTa} (${birthPanch.pakshaTa})`} />
          <KatamField label="யோகம் / கரணம்" value={katamMode === 'blank' ? '______________________' : `${birthPanch.yogamTa} / ${birthPanch.karanamTa}`} />
          <KatamField label="ஜென்ம ராசி" value={katamMode === 'blank' ? '______________________' : RASIS[chart.moonRasiIndex].ta} highlight />
          <KatamField label="நட்சத்திரம் / பாதம்" value={katamMode === 'blank' ? '__________ - பாதம் __' : `${NAKSHATRAS[chart.moonNakshatraIndex].ta} - பாதம் ${chart.moonPada}`} highlight />
          <KatamField label="லக்னம்" value={katamMode === 'blank' ? '______________________' : RASIS[chart.lagna.rasiIndex].ta} highlight />
          {(katamMode === 'blank' || chart.profile.gothram) && (
            <KatamField label="கோத்திரம்" value={katamMode === 'blank' ? '______________________' : chart.profile.gothram || ''} />
          )}
          {chart.profile.matrimonyRef && katamMode !== 'blank' && (
            <KatamField label="திருமணப் பதிவு எண்" value={chart.profile.matrimonyRef} mono />
          )}
        </div>

        {/* Classic Side-by-Side South Indian Katams */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          <SingleKatamGrid
            title="ராசி"
            subtitle="Rasi (D-1)"
            buckets={rasiBuckets}
            interactive={katamMode === 'builder'}
            onCellClick={handleBuilderCellClick}
            highlightLagnaRasi={katamMode === 'filled' ? chart.lagna.rasiIndex : katamMode === 'builder' ? manualRasi.lagna : null}
          />
          <SingleKatamGrid
            title="நவாம்சம்"
            subtitle="Navamsa (D-9)"
            buckets={katamMode === 'builder' ? new Map() : navBuckets}
            interactive={false}
            highlightLagnaRasi={katamMode === 'filled' ? chart.lagna.navamsaIndex : null}
          />
        </div>

        {/* Dasa Balance Banner */}
        <div className="border-t border-b border-[#8E7B60]/50 py-4 text-center space-y-1">
          <p className="text-xs text-[#7B766C]">பிறப்பில் திசை இருப்பு (Vimsottari Dasa Balance)</p>
          <p className="text-base sm:text-lg font-bold text-[#9E2A2B]">
            {katamMode === 'blank'
              ? '_________ திசை ___ வருடம் ___ மாதம் ___ நாள்'
              : `${PLANETS[chart.dasaBalance.lord].tamilName} திசை — ${chart.dasaBalance.years} வருடம், ${chart.dasaBalance.months} மாதம், ${chart.dasaBalance.days} நாள்`}
          </p>
        </div>

        {/* Traditional Graha Saram Table (degrees & star pada) */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border border-[#CFC6B8]">
            <thead>
              <tr className="bg-[#FAF7F1] border-b border-[#CFC6B8] text-[#1B1A17]">
                <th className="py-2.5 px-3 border-r border-[#DFD8CB]">கிரகம்</th>
                <th className="py-2.5 px-3 border-r border-[#DFD8CB]">ராசி</th>
                <th className="py-2.5 px-3 border-r border-[#DFD8CB]">பாகை</th>
                <th className="py-2.5 px-3 border-r border-[#DFD8CB]">நட்சத்திரம் (பாதம்)</th>
                <th className="py-2.5 px-3">நவாம்சம்</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DFD8CB]">
              {(katamMode === 'blank'
                ? TAMIL_PLANET_ORDER.map((key) => ({ key, rasi: '', deg: '', star: '', nav: '', retro: false }))
                : [chart.lagna, ...chart.planets].map((p) => ({
                    key: p.key,
                    rasi: RASIS[katamMode === 'builder' ? manualRasi[p.key] : p.rasiIndex].ta,
                    deg: katamMode === 'builder' ? '—' : formatDegrees(p.degreeInRasi),
                    star: katamMode === 'builder' ? '—' : `${NAKSHATRAS[p.nakshatraIndex].ta} (${p.pada})`,
                    nav: katamMode === 'builder' ? '—' : RASIS[p.navamsaIndex].ta,
                    retro: p.isRetrograde,
                  }))
              ).map((row) => (
                <tr key={row.key}>
                  <td className="py-2 px-3 font-semibold border-r border-[#DFD8CB] text-[#1B1A17]">
                    {PLANETS[row.key].tamilName}
                    {row.retro && <span className="ml-1 text-[#9E2A2B] text-[11px]">(வ)</span>}
                  </td>
                  <td className="py-2 px-3 border-r border-[#DFD8CB] text-[#5C5850]">{row.rasi}</td>
                  <td className="py-2 px-3 border-r border-[#DFD8CB] font-mono tabular-nums text-xs text-[#5C5850]">{row.deg}</td>
                  <td className="py-2 px-3 border-r border-[#DFD8CB] text-[#5C5850]">{row.star}</td>
                  <td className="py-2 px-3 text-[#5C5850]">{row.nav}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Upcoming Mahadasa Timeline Row */}
        {katamMode !== 'blank' && (
          <div className="pt-2">
            <p className="text-xs font-semibold text-[#1B1A17] mb-2">
              மகாதிசை கால அட்டவணை (80 ஆண்டுகள்)
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
              {chart.mahadasas.slice(0, 10).map((md, i) => (
                <div key={i} className="border border-[#DFD8CB] bg-[#FAF9F6] p-2.5 text-xs">
                  <p className="font-semibold text-[#1B1A17]">{PLANETS[md.lord].tamilName} திசை</p>
                  <p className="font-mono tabular-nums text-[10px] text-[#7B766C] mt-0.5">
                    {fmtDateShort(md.start)} – {fmtDateShort(md.end)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="text-center text-[11px] text-[#7B766C] pt-3">
          (வ) வக்ரம் · (அ) அஸ்தமனம் · சுபம் · வேலாயுதம் ஆஸ்ட்ரோ (Velayutham Astro)
        </p>
      </div>
    </section>
  );
}

function KatamField({
  label,
  value,
  mono,
  highlight,
}: {
  label: string;
  value: string;
  mono?: boolean;
  highlight?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-2 border-b border-dotted border-[#D3CCBE] pb-1">
      <span className="text-xs text-[#7B766C] shrink-0">{label} :</span>
      <span
        className={`text-right font-semibold ${
          highlight ? 'text-[#9E2A2B]' : 'text-[#1B1A17]'
        } ${mono ? 'font-mono tabular-nums text-xs' : 'text-sm'}`}
      >
        {value}
      </span>
    </div>
  );
}

function SingleKatamGrid({
  title,
  subtitle,
  buckets,
  interactive,
  onCellClick,
  highlightLagnaRasi,
}: {
  title: string;
  subtitle: string;
  buckets: Map<number, Array<{ label: string; color: string; suffix: string }>>;
  interactive: boolean;
  onCellClick?: (rasiIndex: number) => void;
  highlightLagnaRasi: number | null;
}) {
  return (
    <div className="w-full max-w-[440px] mx-auto">
      <div className="grid grid-cols-4 grid-rows-4 aspect-square border-2 border-[#7A664C] bg-[#FFFEFC]">
        {SOUTH_INDIAN_GRID.map((cell, idx) => {
          if (cell.rasiIndex === null) {
            if (cell.row === 1 && cell.col === 1) {
              return (
                <div
                  key="center"
                  className="col-span-2 row-span-2 flex flex-col items-center justify-center border border-[#7A664C]/50 bg-[#FAF7F1]"
                >
                  <span className="text-2xl font-bold text-[#9E2A2B]">{title}</span>
                  <span className="text-[11px] text-[#7B766C] mt-1">{subtitle}</span>
                </div>
              );
            }
            return null;
          }

          const rIdx = cell.rasiIndex;
          const items = buckets.get(rIdx) || [];
          const isLagna = highlightLagnaRasi === rIdx;

          return (
            <button
              type="button"
              key={idx}
              disabled={!interactive}
              onClick={() => onCellClick?.(rIdx)}
              className={`relative border border-[#8E7B60]/70 p-1.5 flex flex-col justify-between text-left ${
                interactive ? 'hover:bg-[#9E2A2B]/8 cursor-pointer' : 'cursor-default'
              } ${isLagna ? 'bg-[#9E2A2B]/[0.04]' : 'bg-[#FFFEFC]'}`}
            >
              {isLagna && (
                <svg className="absolute top-0 left-0 w-4 h-4 text-[#9E2A2B] pointer-events-none" viewBox="0 0 16 16" fill="none">
                  <line x1="0" y1="11" x2="11" y2="0" stroke="currentColor" strokeWidth="1.5" />
                  <line x1="0" y1="15" x2="15" y2="0" stroke="currentColor" strokeWidth="1" />
                </svg>
              )}
              <span className="text-[9px] text-[#9A8E7E] self-end">
                {RASIS[rIdx].ta.slice(0, 3)}
              </span>
              <div className="flex-1 flex flex-wrap content-center gap-x-1 gap-y-0.5">
                {items.map((it, i) => (
                  <span key={i} className="text-[11px] sm:text-xs font-bold leading-tight" style={{ color: it.color }}>
                    {it.label}
                    {it.suffix && <span className="text-[9px] text-[#9E2A2B] font-normal">{it.suffix}</span>}
                  </span>
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
