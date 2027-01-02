import { ArrowDown, ArrowRight, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { NAKSHATRAS, PLANETS, RASIS } from '../data/constants';
import { formatTob12 } from '../engine/ephemeris';
import type { CalculatedChart, Language, PoruthamResult } from '../types/astro';

interface JathagamFlowChartProps {
  chart: CalculatedChart;
  lang: Language;
  onJumpToView?: (view: 'katam' | 'solar' | 'dasa') => void;
}

export function JathagamFlowChart({ chart, lang, onJumpToView }: JathagamFlowChartProps) {
  const currentMd =
    chart.mahadasas.find((m) => Date.now() >= m.start.getTime() && Date.now() <= m.end.getTime()) ||
    chart.mahadasas[0];

  const steps: Array<{
    step: string;
    titleEn: string;
    titleTa: string;
    valueEn: string;
    valueTa: string;
    subEn: string;
    subTa: string;
    target?: 'katam' | 'solar' | 'dasa';
  }> = [
    {
      step: '01',
      titleEn: 'Birth Coordinates',
      titleTa: 'பிறப்பு விவரம்',
      valueEn: `${chart.profile.dob} · ${formatTob12(chart.profile.tob)}`,
      valueTa: `${chart.profile.dob} · ${formatTob12(chart.profile.tob)}`,
      subEn: `${chart.profile.place} (${chart.ayanamsaSystem === 'lahiri' ? 'Lahiri' : 'Vakya'})`,
      subTa: `${chart.profile.place} (${chart.ayanamsaSystem === 'lahiri' ? 'திருக்கணிதம்' : 'வாக்கியம்'})`,
      target: 'katam',
    },
    {
      step: '02',
      titleEn: 'Lagna & Moon Longitude',
      titleTa: 'லக்னம் & சந்திரன்',
      valueEn: `${RASIS[chart.lagna.rasiIndex].sanskrit} / ${RASIS[chart.moonRasiIndex].sanskrit}`,
      valueTa: `${RASIS[chart.lagna.rasiIndex].ta} / ${RASIS[chart.moonRasiIndex].ta}`,
      subEn: `${NAKSHATRAS[chart.moonNakshatraIndex].en} Pada ${chart.moonPada}`,
      subTa: `${NAKSHATRAS[chart.moonNakshatraIndex].ta} பாதம் ${chart.moonPada}`,
      target: 'solar',
    },
    {
      step: '03',
      titleEn: 'Birth Dasa Balance',
      titleTa: 'திசை இருப்பு',
      valueEn: `${PLANETS[chart.dasaBalance.lord].shortEn} ${chart.dasaBalance.years}y ${chart.dasaBalance.months}m`,
      valueTa: `${PLANETS[chart.dasaBalance.lord].tamilName} ${chart.dasaBalance.years}ஆ ${chart.dasaBalance.months}மா`,
      subEn: `Papasamyam ${chart.papasamyamPoints} pts`,
      subTa: `பாப சாம்யம் ${chart.papasamyamPoints}`,
      target: 'dasa',
    },
    {
      step: '04',
      titleEn: 'Active Mahadasa',
      titleTa: 'நடப்பு மகாதிசை',
      valueEn: currentMd ? `${PLANETS[currentMd.lord].shortEn} (${currentMd.score}/100)` : '—',
      valueTa: currentMd ? `${PLANETS[currentMd.lord].tamilName} (${currentMd.score}/100)` : '—',
      subEn: 'Overlaid with 2026–27 Gocharam',
      subTa: '2026–27 கோச்சாரத்துடன் இணைப்பு',
      target: 'dasa',
    },
    {
      step: '05',
      titleEn: '6 Life Aspect Verdict',
      titleTa: '6 வாழ்க்கை அம்ச பலன்',
      valueEn: currentMd ? (currentMd.score >= 70 ? 'Growth Phase' : currentMd.score >= 55 ? 'Balanced' : 'Steady Caution') : '—',
      valueTa: currentMd ? (currentMd.score >= 70 ? 'வளர்ச்சிக் காலம்' : currentMd.score >= 55 ? 'சமநிலை' : 'கவனம் தேவை') : '—',
      subEn: 'Career · Wealth · Family · Health',
      subTa: 'தொழில் · செல்வம் · குடும்பம் · நலம்',
      target: 'dasa',
    },
  ];

  return (
    <section className="bg-white border border-[#E6E1D7] rounded-2xl p-5 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-lg font-semibold text-[#1B1A17]">
            {lang === 'ta' ? 'ஜாதகக் கணிப்பு ஓட்ட வரைபடம்' : 'Jathagam Calculation Flow Chart'}
          </h3>
          <p className="text-xs text-[#7B766C]">
            {lang === 'ta'
              ? 'பிறப்பு முதல் 80 ஆண்டு பலன் வரை உள்ள நிலைகளைக் கிளிக் செய்து பார்க்கலாம்.'
              : 'Trace how birth coordinates transform into your Rasi Katam, orbital positions, and 80-year forecast.'}
          </p>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row items-stretch gap-2">
        {steps.map((s, idx) => (
          <div key={s.step} className="flex-1 flex flex-col lg:flex-row items-center gap-2">
            <button
              type="button"
              onClick={() => s.target && onJumpToView?.(s.target)}
              className="w-full h-full text-left bg-[#FAF9F6] border border-[#E6E1D7] hover:border-[#9E2A2B]/50 hover:bg-[#FAF7F1] rounded-xl p-3.5 transition-colors flex flex-col justify-between"
            >
              <span className="text-[10px] font-mono tabular-nums font-semibold text-[#9A6719]">
                {s.step} · {lang === 'ta' ? s.titleTa : s.titleEn}
              </span>
              <span className="mt-1.5 text-sm font-semibold text-[#1B1A17] block truncate">
                {lang === 'ta' ? s.valueTa : s.valueEn}
              </span>
              <span className="mt-1 text-[11px] text-[#7B766C] block truncate">
                {lang === 'ta' ? s.subTa : s.subEn}
              </span>
            </button>
            {idx < steps.length - 1 && (
              <div className="text-[#CFC6B8] shrink-0">
                <ArrowRight className="w-4 h-4 hidden lg:block" />
                <ArrowDown className="w-4 h-4 lg:hidden" />
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

export function PoruthamFlowChart({ result, lang }: { result: PoruthamResult; lang: Language }) {
  const gates = [
    {
      step: 'Gate 1',
      titleEn: 'Rajju Check',
      titleTa: 'ரஜ்ஜு சோதனை',
      detailEn: result.rajjuSafe ? 'Distinct group' : 'Same Rajju',
      detailTa: result.rajjuSafe ? 'வேறு ரஜ்ஜு' : 'ஒரே ரஜ்ஜு',
      state: result.rajjuSafe ? 'pass' : 'fail',
    },
    {
      step: 'Gate 2',
      titleEn: 'Vedhai Check',
      titleTa: 'வேதை சோதனை',
      detailEn: result.vedhaiSafe ? 'No affliction' : 'Vedhai pair',
      detailTa: result.vedhaiSafe ? 'தோஷமில்லை' : 'வேதை தோஷம்',
      state: result.vedhaiSafe ? 'pass' : 'fail',
    },
    {
      step: 'Gate 3',
      titleEn: '10-Porutham Score',
      titleTa: '10 பொருத்த மதிப்பெண்',
      detailEn: `${result.totalScore} / 10`,
      detailTa: `${result.totalScore} / 10`,
      state: result.totalScore >= 7 ? 'pass' : result.totalScore >= 4.5 ? 'warn' : 'fail',
    },
    {
      step: 'Gate 4',
      titleEn: 'Chevvai & Naga',
      titleTa: 'செவ்வாய் & நாகம்',
      detailEn: result.chevvaiCompatible && result.nagaCompatible ? 'Balanced' : 'Review',
      detailTa: result.chevvaiCompatible && result.nagaCompatible ? 'சமநிலை' : 'கவனம்',
      state: result.chevvaiCompatible && result.nagaCompatible ? 'pass' : 'warn',
    },
    {
      step: 'Verdict',
      titleEn: 'Final Outcome',
      titleTa: 'இறுதித் தீர்ப்பு',
      detailEn: result.verdict === 'uthamam' ? 'Uthamam' : result.verdict === 'madhyamam' ? 'Madhyamam' : 'Athamam',
      detailTa: result.verdict === 'uthamam' ? 'உத்தமம்' : result.verdict === 'madhyamam' ? 'மத்திமம்' : 'அதமம்',
      state: result.verdict === 'uthamam' ? 'pass' : result.verdict === 'madhyamam' ? 'warn' : 'fail',
    },
  ] as const;

  return (
    <section className="bg-white border border-[#E6E1D7] rounded-2xl p-5 sm:p-6 space-y-4">
      <div>
        <h3 className="font-display text-lg font-semibold text-[#1B1A17]">
          {lang === 'ta' ? 'பொருத்த முடிவு ஓட்ட வரைபடம்' : 'Marriage Matching Decision Flow'}
        </h3>
        <p className="text-xs text-[#7B766C]">
          {lang === 'ta'
            ? 'ரஜ்ஜு மற்றும் வேதை கட்டாயச் சோதனைகளுக்குப் பிறகு தோஷ சமநிலையும் இறுதித் தீர்ப்பும் கணக்கிடப்படும்.'
            : 'Mandatory Rajju and Vedhai gates evaluated before scoring, Dosham balancing, and final verdict.'}
        </p>
      </div>

      <div className="flex flex-col lg:flex-row items-stretch gap-2">
        {gates.map((g, idx) => {
          const borderClass =
            g.state === 'pass'
              ? 'border-[#1F6B48]/35 bg-[#1F6B48]/[0.04]'
              : g.state === 'warn'
              ? 'border-[#9A6719]/35 bg-[#9A6719]/[0.05]'
              : 'border-[#9E2A2B]/35 bg-[#9E2A2B]/[0.05]';
          const textClass =
            g.state === 'pass'
              ? 'text-[#1F6B48]'
              : g.state === 'warn'
              ? 'text-[#9A6719]'
              : 'text-[#9E2A2B]';
          return (
            <div key={g.step} className="flex-1 flex flex-col lg:flex-row items-center gap-2">
              <div className={`w-full h-full rounded-xl border p-3.5 ${borderClass}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono text-[#7B766C]">{g.step}</span>
                  {g.state === 'pass' ? (
                    <CheckCircle2 className="w-4 h-4 text-[#1F6B48]" />
                  ) : g.state === 'warn' ? (
                    <AlertTriangle className="w-4 h-4 text-[#9A6719]" />
                  ) : (
                    <XCircle className="w-4 h-4 text-[#9E2A2B]" />
                  )}
                </div>
                <p className="mt-1.5 text-sm font-semibold text-[#1B1A17]">
                  {lang === 'ta' ? g.titleTa : g.titleEn}
                </p>
                <p className={`text-xs font-semibold font-mono tabular-nums mt-0.5 ${textClass}`}>
                  {lang === 'ta' ? g.detailTa : g.detailEn}
                </p>
              </div>
              {idx < gates.length - 1 && (
                <div className="text-[#CFC6B8] shrink-0">
                  <ArrowRight className="w-4 h-4 hidden lg:block" />
                  <ArrowDown className="w-4 h-4 lg:hidden" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
