import { useMemo } from 'react';
import { Layers } from 'lucide-react';
import { PLANETS, RASIS } from '../data/constants';
import type { CalculatedChart, Language, PlanetKey } from '../types/astro';

interface PlanetaryClusteringCardProps {
  chart: CalculatedChart;
  lang: Language;
}

const ELEMENT_BY_RASI = ['Fire', 'Earth', 'Air', 'Water', 'Fire', 'Earth', 'Air', 'Water', 'Fire', 'Earth', 'Air', 'Water'] as const;
const MODALITY_BY_RASI = ['Movable', 'Fixed', 'Dual', 'Movable', 'Fixed', 'Dual', 'Movable', 'Fixed', 'Dual', 'Movable', 'Fixed', 'Dual'] as const;

function describePair(keys: PlanetKey[], isTa: boolean): string {
  const s = new Set(keys);
  if (s.has('sun') && s.has('mercury')) {
    return isTa ? 'புதாதித்ய யோகம் — கூர்மையான அறிவு, பேச்சு மற்றும் தொழில் திறன்.' : 'Budhaditya cluster — sharp intellect, communication & executive clarity.';
  }
  if (s.has('moon') && s.has('jupiter')) {
    return isTa ? 'கஜகேசரி இணைப்பு — ஞானம், மரியாதை மற்றும் குடும்ப அமைதி.' : 'Gajakesari synergy — wisdom, social goodwill & emotional steadiness.';
  }
  if (s.has('moon') && s.has('mars')) {
    return isTa ? 'சந்திர–மங்கள யோகம் — துணிச்சலான முடிவுகள் மற்றும் பொருளாதார முயற்சி.' : 'Chandra–Mangala cluster — bold initiative & strong financial drive.';
  }
  if (s.has('jupiter') && s.has('rahu')) {
    return isTa ? 'குரு–ராகு இணைப்பு — நவீன ஆராய்ச்சி, வெளிநாட்டுக் கல்வி மற்றும் மரபு தாண்டிய சிந்தனை.' : 'Jupiter–Rahu cluster — unconventional wisdom, innovation & global perspective.';
  }
  if (s.has('saturn') && s.has('rahu')) {
    return isTa ? 'சனி–ராகு இணைப்பு — ஆழமான தொழில்நுட்ப உழைப்பு மற்றும் பெரும் லட்சியம்.' : 'Saturn–Rahu cluster — intense technical focus & ambitious restructuring.';
  }
  if (s.has('venus') && s.has('mercury')) {
    return isTa ? 'புதன்–சுக்கிரன் இணைப்பு — கலை, வடிவமைப்பு, எழுத்து மற்றும் வணிக வளம்.' : 'Mercury–Venus cluster — creative intelligence, design & persuasive trade.';
  }
  if (s.has('sun') && s.has('jupiter')) {
    return isTa ? 'சூரிய–குரு இணைப்பு — தர்மம், தலைமை மற்றும் ஆசிரியர் ஆசி.' : 'Sun–Jupiter cluster — principled leadership, mentoring & honour.';
  }
  if (keys.length >= 3) {
    return isTa
      ? 'முக்கிய கிரகக் கூட்டம் (Stellium) — இந்த வீட்டின் துறைகள் வாழ்க்கையில் முதன்மை பெறும்.'
      : 'Major Stellium (3+ Grahas) — themes of this house dominate life milestones and focus.';
  }
  return isTa
    ? 'இணைந்த கிரகங்கள் — இவ்விரு கிரகங்களின் காரகங்கள் இணைந்து செயல்படும்.'
    : 'Planetary conjunction — both Grahas blend their life themes inside this house.';
}

export function PlanetaryClusteringCard({ chart, lang }: PlanetaryClusteringCardProps) {
  const isTa = lang === 'ta';

  const analysis = useMemo(() => {
    const byRasi = new Map<number, PlanetKey[]>();
    for (const p of chart.planets) {
      const list = byRasi.get(p.rasiIndex) || [];
      list.push(p.key as PlanetKey);
      byRasi.set(p.rasiIndex, list);
    }

    const clusters = Array.from(byRasi.entries())
      .filter(([, keys]) => keys.length >= 2)
      .map(([rasiIdx, keys]) => {
        const house = ((rasiIdx - chart.lagna.rasiIndex + 12) % 12) + 1;
        return { rasiIdx, house, keys };
      })
      .sort((a, b) => b.keys.length - a.keys.length);

    const elements = { Fire: 0, Earth: 0, Air: 0, Water: 0 };
    const modalities = { Movable: 0, Fixed: 0, Dual: 0 };
    let kendra = 0;
    let trikona = 0;
    let upachaya = 0;
    let dusthana = 0;
    let aboveHorizon = 0;
    let belowHorizon = 0;

    for (const p of chart.planets) {
      elements[ELEMENT_BY_RASI[p.rasiIndex]] += 1;
      modalities[MODALITY_BY_RASI[p.rasiIndex]] += 1;
      const h = p.bhavaIndex + 1;
      if ([1, 4, 7, 10].includes(h)) kendra += 1;
      if ([1, 5, 9].includes(h)) trikona += 1;
      if ([3, 6, 10, 11].includes(h)) upachaya += 1;
      if ([6, 8, 12].includes(h)) dusthana += 1;
      if (h >= 7 && h <= 12) aboveHorizon += 1;
      else belowHorizon += 1;
    }

    const total = chart.planets.length || 9;
    return { clusters, elements, modalities, kendra, trikona, upachaya, dusthana, aboveHorizon, belowHorizon, total };
  }, [chart]);

  return (
    <section className="bg-white border border-[#E6E1D7] rounded-2xl p-6 space-y-6">
      <div className="flex items-start justify-between gap-4 border-b border-[#E6E1D7] pb-4">
        <div>
          <p className="text-xs font-medium text-[#9A6719] inline-flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5" />
            {isTa ? 'கிரகக் குழுமம் & அமைப்புப் பகுப்பாய்வு' : 'Planetary Clustering & Stellium Insights'}
          </p>
          <h3 className="mt-1 font-display text-xl sm:text-2xl font-semibold text-[#1B1A17]">
            {isTa ? 'கிரக சேர்க்கை, தத்துவம் & வீட்டுப் பரவல்' : 'Conjunctions, Elements, Modalities & House Focus'}
          </h3>
        </div>
        <span className="text-xs font-mono tabular-nums text-[#7B766C] shrink-0">
          {analysis.total} Grahas
        </span>
      </div>

      {/* Same-Sign Clusters (Yuti / Stellium) */}
      <div className="space-y-3">
        <p className="text-xs font-semibold text-[#1B1A17]">
          {isTa ? 'ஒரே ராசியில் இணைந்த கிரகக் குழுக்கள் (Yuti / Stellium)' : 'Same-Sign Planetary Clusters (Conjunctions & Stelliums)'}
        </p>
        {analysis.clusters.length === 0 ? (
          <p className="text-xs text-[#5C5850] bg-[#FAF9F6] border border-[#E6E1D7] rounded-xl p-4">
            {isTa
              ? 'அனைத்து கிரகங்களும் தனித்தனி ராசிகளில் பரவலாக அமைந்துள்ளன — இது சமநிலையான பன்முக வாழ்க்கையைக் குறிக்கும்.'
              : 'All planets are evenly distributed across separate Rasis — indicating balanced, multi-domain life expression without heavy concentration.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {analysis.clusters.map((c) => (
              <div
                key={c.rasiIdx}
                className={`p-4 rounded-xl border space-y-2 ${
                  c.keys.length >= 3
                    ? 'border-[#9E2A2B]/35 bg-[#9E2A2B]/[0.04]'
                    : 'border-[#E6E1D7] bg-[#FAF9F6]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#1B1A17]">
                    {isTa ? RASIS[c.rasiIdx].ta : RASIS[c.rasiIdx].en} · {isTa ? `${c.house}-ஆம் வீடு` : `House ${c.house}`}
                  </span>
                  <span className={`font-mono text-[11px] font-semibold ${c.keys.length >= 3 ? 'text-[#9E2A2B]' : 'text-[#9A6719]'}`}>
                    {c.keys.length >= 3 ? (isTa ? `ஸ்டெல்லியம் (${c.keys.length})` : `Stellium (${c.keys.length})`) : (isTa ? 'சேர்க்கை (2)' : 'Yuti (2)')}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {c.keys.map((k) => (
                    <span
                      key={k}
                      className="px-2 py-0.5 text-[11px] font-semibold rounded-md bg-white border border-[#E6E1D7]"
                      style={{ color: PLANETS[k].color }}
                    >
                      {isTa ? PLANETS[k].tamilName : PLANETS[k].shortEn}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-[#5C5850] leading-relaxed">
                  {describePair(c.keys, isTa)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Distribution Bars: Elements + Modalities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
        <div className="space-y-3">
          <p className="text-xs font-semibold text-[#1B1A17]">
            {isTa ? 'பஞ்சபூதப் பரவல் (Element Clustering)' : 'Elemental Clustering (Fire · Earth · Air · Water)'}
          </p>
          {([
            ['Fire', 'நெருப்பு (Fire)', '#9E2A2B'],
            ['Earth', 'நிலம் (Earth)', '#1F6B48'],
            ['Air', 'காற்று (Air)', '#9A6719'],
            ['Water', 'நீர் (Water)', '#334155'],
          ] as const).map(([key, taLabel, color]) => {
            const count = analysis.elements[key];
            return (
              <div key={key} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#5C5850]">{isTa ? taLabel : key}</span>
                  <span className="font-mono tabular-nums font-semibold text-[#1B1A17]">{count}</span>
                </div>
                <div className="h-2 bg-[#F3F0EA] rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${(count / analysis.total) * 100}%`, backgroundColor: color }} />
                </div>
              </div>
            );
          })}
        </div>

        <div className="space-y-3">
          <p className="text-xs font-semibold text-[#1B1A17]">
            {isTa ? 'ராசி இயக்கப் பரவல் (சர / ஸ்திர / உபய)' : 'Modality Clustering (Action vs Stability vs Flexibility)'}
          </p>
          {([
            ['Movable', isTa ? 'சர ராசி (Movable)' : 'Movable (Chara · Initiative)'],
            ['Fixed', isTa ? 'ஸ்திர ராசி (Fixed)' : 'Fixed (Sthira · Endurance)'],
            ['Dual', isTa ? 'உபய ராசி (Dual)' : 'Dual (Dwiswabhava · Versatile)'],
          ] as const).map(([key, label]) => {
            const count = analysis.modalities[key];
            return (
              <div key={key} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-[#5C5850]">{label}</span>
                  <span className="font-mono tabular-nums font-semibold text-[#1B1A17]">{count}</span>
                </div>
                <div className="h-2 bg-[#F3F0EA] rounded-full overflow-hidden">
                  <div className="h-full bg-[#1B1A17] rounded-full" style={{ width: `${(count / analysis.total) * 100}%` }} />
                </div>
              </div>
            );
          })}

          <div className="pt-2 grid grid-cols-2 gap-2 text-[11px]">
            <div className="p-2.5 rounded-lg bg-[#FAF9F6] border border-[#E6E1D7]">
              <span className="text-[#7B766C]">{isTa ? 'வெளி உலகக் கவனம் (7–12)' : 'Public / Outer (H7–12)'}</span>
              <span className="block font-mono font-semibold text-[#1B1A17] mt-0.5">{analysis.aboveHorizon} Grahas</span>
            </div>
            <div className="p-2.5 rounded-lg bg-[#FAF9F6] border border-[#E6E1D7]">
              <span className="text-[#7B766C]">{isTa ? 'உள் / குடும்பக் கவனம் (1–6)' : 'Inner / Personal (H1–6)'}</span>
              <span className="block font-mono font-semibold text-[#1B1A17] mt-0.5">{analysis.belowHorizon} Grahas</span>
            </div>
          </div>
        </div>
      </div>

      {/* House Group Matrix */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-[#EFECE4]">
        <GroupTile label={isTa ? 'கேந்திரம் (1,4,7,10)' : 'Kendra Pillars'} value={analysis.kendra} tone="brass" />
        <GroupTile label={isTa ? 'திரிகோணம் (1,5,9)' : 'Trikona Grace'} value={analysis.trikona} tone="sage" />
        <GroupTile label={isTa ? 'உபசயம் (3,6,10,11)' : 'Upachaya Growth'} value={analysis.upachaya} tone="ink" />
        <GroupTile label={isTa ? 'துஸ்தானம் (6,8,12)' : 'Dusthana Depth'} value={analysis.dusthana} tone="vermilion" />
      </div>
    </section>
  );
}

function GroupTile({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: 'brass' | 'sage' | 'ink' | 'vermilion';
}) {
  const color =
    tone === 'sage' ? 'text-[#1F6B48]' : tone === 'brass' ? 'text-[#9A6719]' : tone === 'vermilion' ? 'text-[#9E2A2B]' : 'text-[#1B1A17]';
  return (
    <div className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#E6E1D7]">
      <p className="text-[11px] font-medium text-[#7B766C]">{label}</p>
      <p className={`mt-1 text-xl font-mono tabular-nums font-semibold ${color}`}>{value}</p>
    </div>
  );
}
