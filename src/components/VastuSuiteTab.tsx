import { useMemo, useState } from 'react';
import { Compass, Grid3X3, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { MANAIYADI_TABLE } from '../data/cultural';
import { ProfileUtilitiesTab } from './ProfileUtilitiesTab';
import type { FontScale, Language } from '../types/astro';

interface VastuSuiteTabProps {
  lang: Language;
  onChangeLang: (l: Language) => void;
  fontScale: FontScale;
  onChangeFontScale: (s: FontScale) => void;
}

type ZoneId = 'NW' | 'N' | 'NE' | 'W' | 'C' | 'E' | 'SW' | 'S' | 'SE';
type RoomType =
  | 'empty'
  | 'entrance'
  | 'puja'
  | 'kitchen'
  | 'master'
  | 'living'
  | 'kids'
  | 'toilet'
  | 'sump'
  | 'overhead';

const ZONES: Array<{ id: ZoneId; nameEn: string; nameTa: string; deityEn: string; deityTa: string; elementEn: string }> = [
  { id: 'NW', nameEn: 'North-West', nameTa: 'வடமேற்கு', deityEn: 'Vayu (Air)', deityTa: 'வாயு மூலை', elementEn: 'Air' },
  { id: 'N', nameEn: 'North', nameTa: 'வடக்கு', deityEn: 'Kubera (Wealth)', deityTa: 'குபேரன்', elementEn: 'Water' },
  { id: 'NE', nameEn: 'North-East', nameTa: 'வடகிழக்கு', deityEn: 'Eeshanya (Sacred)', deityTa: 'ஈசான்யம்', elementEn: 'Water / Ether' },
  { id: 'W', nameEn: 'West', nameTa: 'மேற்கு', deityEn: 'Varuna', deityTa: 'வருணன்', elementEn: 'Space' },
  { id: 'C', nameEn: 'Brahmasthan', nameTa: 'பிரம்மஸ்தானம்', deityEn: 'Center (Open)', deityTa: 'மையம் (காலி)', elementEn: 'Ether' },
  { id: 'E', nameEn: 'East', nameTa: 'கிழக்கு', deityEn: 'Indra (Sunrise)', deityTa: 'இந்திரன்', elementEn: 'Sun / Wood' },
  { id: 'SW', nameEn: 'South-West', nameTa: 'தென்மேற்கு', deityEn: 'Nairuti (Stability)', deityTa: 'நிருதி மூலை', elementEn: 'Earth' },
  { id: 'S', nameEn: 'South', nameTa: 'தெற்கு', deityEn: 'Yama (Strength)', deityTa: 'யமன்', elementEn: 'Earth / Fire' },
  { id: 'SE', nameEn: 'South-East', nameTa: 'தென்கிழக்கு', deityEn: 'Agni (Fire)', deityTa: 'அக்னி மூலை', elementEn: 'Fire' },
];

const ROOM_OPTIONS: Array<{ id: RoomType; en: string; ta: string; best: ZoneId[]; ok: ZoneId[]; remedyEn: string; remedyTa: string }> = [
  { id: 'empty', en: 'Open / Unassigned', ta: 'காலி இடம்', best: ['C', 'NE', 'N', 'E'], ok: ['NW', 'W', 'S', 'SE', 'SW'], remedyEn: 'Keep clean and airy.', remedyTa: 'சுத்தமாகவும் காற்றோட்டமாகவும் வைக்கவும்.' },
  { id: 'entrance', en: 'Main Entrance', ta: 'தலைவாசல்', best: ['N', 'E', 'NE'], ok: ['NW', 'W'], remedyEn: 'Place a bright lamp, brass toran, and keep threshold clutter-free.', remedyTa: 'விளக்கு ஏற்றி, மாவிலைத் தோரணம் கட்டி, வாசலை தூய்மையாக வைக்கவும்.' },
  { id: 'puja', en: 'Puja / Altar', ta: 'பூஜை அறை', best: ['NE'], ok: ['N', 'E', 'C'], remedyEn: 'Face East or North while praying; use warm brass lamps and light colours.', remedyTa: 'கிழக்கு அல்லது வடக்கு நோக்கி வழிபடவும்; பித்தளை விளக்கு பயன்படுத்தவும்.' },
  { id: 'kitchen', en: 'Kitchen', ta: 'சமையலறை', best: ['SE'], ok: ['NW'], remedyEn: 'Cook facing East; balance Water/Fire clash with a green stone slab or wood divider.', remedyTa: 'கிழக்கு நோக்கி சமைக்கவும்; நீர்–நெருப்பு முரணை மரத் தடுப்பால் சமநிலைப்படுத்தவும்.' },
  { id: 'master', en: 'Master Bedroom', ta: 'தலைமை படுக்கையறை', best: ['SW'], ok: ['S', 'W'], remedyEn: 'Sleep with head toward South or East and use earthy muted curtains.', remedyTa: 'தெற்கு அல்லது கிழக்கு திசையில் தலை வைத்து உறங்கவும்.' },
  { id: 'living', en: 'Living / Hall', ta: 'வரவேற்பறை', best: ['N', 'E', 'NE', 'NW'], ok: ['W', 'C'], remedyEn: 'Arrange heavy seating along South or West walls keeping North/East light.', remedyTa: 'கனமான நாற்காலிகளை தெற்கு அல்லது மேற்கு சுவரோடு வைக்கவும்.' },
  { id: 'kids', en: 'Kids / Study Room', ta: 'படிப்பறை', best: ['W', 'NW', 'E', 'NE'], ok: ['N'], remedyEn: 'Place study desk facing East or North with bright natural daylight.', remedyTa: 'கிழக்கு அல்லது வடக்கு நோக்கி அமர்ந்து படிக்கும்படி மேசை அமைக்கவும்.' },
  { id: 'toilet', en: 'Toilet / Bath', ta: 'குளியலறை / கழிப்பறை', best: ['NW', 'W'], ok: ['S', 'SE'], remedyEn: 'Keep door closed, maintain exhaust ventilation, and place a small bowl of rock salt.', remedyTa: 'கதவை மூடி, காற்றோட்டம் அமைத்து, கல் உப்பு கிண்ணம் வைக்கவும்.' },
  { id: 'sump', en: 'Underground Sump', ta: 'நிலத்தடி நீர்த்தொட்டி', best: ['NE', 'N', 'E'], ok: [], remedyEn: 'Use lighter earth-tone covers and keep water flow direction toward North-East.', remedyTa: 'வடகிழக்கு நோக்கி நீரோட்டம் இருக்குமாறு பராமரிக்கவும்.' },
  { id: 'overhead', en: 'Overhead Tank', ta: 'மேல்நிலை நீர்த்தொட்டி', best: ['SW', 'W'], ok: ['S'], remedyEn: 'Avoid heavy loading over North-East; keep tank elevated on South-West corner.', remedyTa: 'வடகிழக்கில் கனத்தை தவிர்த்து தென்மேற்கில் உயரமாக வைக்கவும்.' },
];

const DEFAULT_PLAN: Record<ZoneId, RoomType> = {
  NW: 'toilet',
  N: 'living',
  NE: 'puja',
  W: 'kids',
  C: 'empty',
  E: 'entrance',
  SW: 'master',
  S: 'empty',
  SE: 'kitchen',
};

function evaluateZone(zone: ZoneId, room: RoomType): 'auspicious' | 'acceptable' | 'defect' {
  if (room === 'empty') {
    return zone === 'C' || zone === 'NE' || zone === 'N' || zone === 'E' ? 'auspicious' : 'acceptable';
  }
  const def = ROOM_OPTIONS.find((r) => r.id === room)!;
  if (def.best.includes(zone)) return 'auspicious';
  if (def.ok.includes(zone)) return 'acceptable';
  return 'defect';
}

export function VastuSuiteTab({
  lang,
  onChangeLang,
  fontScale,
  onChangeFontScale,
}: VastuSuiteTabProps) {
  const isTa = lang === 'ta';
  const [subTab, setSubTab] = useState<'mandala' | 'compass' | 'utilities'>('mandala');
  const [plan, setPlan] = useState<Record<ZoneId, RoomType>>(DEFAULT_PLAN);
  const [selectedZone, setSelectedZone] = useState<ZoneId>('NE');

  // Compass & Manaiyadi state
  const [heading, setHeading] = useState(0);
  const [lengthFt, setLengthFt] = useState(32);
  const [breadthFt, setBreadthFt] = useState(20);
  const [compassStatus, setCompassStatus] = useState<string | null>(null);

  const evaluations = useMemo(() => {
    const items = ZONES.map((z) => {
      const room = plan[z.id];
      const status = evaluateZone(z.id, room);
      const roomDef = ROOM_OPTIONS.find((r) => r.id === room)!;
      return { zone: z, room, roomDef, status };
    });
    const assigned = items.filter((i) => i.room !== 'empty' || i.zone.id === 'C');
    const totalPoints = assigned.reduce(
      (sum, i) => sum + (i.status === 'auspicious' ? 100 : i.status === 'acceptable' ? 72 : 28),
      0
    );
    const score = assigned.length > 0 ? Math.round(totalPoints / assigned.length) : 85;
    const defects = items.filter((i) => i.status === 'defect');
    return { items, score, defects };
  }, [plan]);

  const activeZoneEval = evaluations.items.find((i) => i.zone.id === selectedZone)!;

  const lengthInfo = MANAIYADI_TABLE[lengthFt] || null;
  const breadthInfo = MANAIYADI_TABLE[breadthFt] || null;

  const handleEnableDeviceCompass = async () => {
    try {
      const devOrientation = DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<'granted' | 'denied'>;
      };
      if (typeof devOrientation?.requestPermission === 'function') {
        const res = await devOrientation.requestPermission();
        if (res !== 'granted') {
          setCompassStatus(isTa ? 'திசைகாட்டி அனுமதி மறுக்கப்பட்டது.' : 'Compass permission denied.');
          return;
        }
      }
      const onOrient = (e: DeviceOrientationEvent) => {
        if (typeof e.alpha === 'number') {
          setHeading(Math.round((360 - e.alpha) % 360));
        }
      };
      window.addEventListener('deviceorientation', onOrient, { once: true });
      setCompassStatus(isTa ? 'சாதன திசைகாட்டி இயக்கப்பட்டது.' : 'Live heading synced (use slider on desktop).');
    } catch {
      setCompassStatus(isTa ? 'கைமுறை சுழற்றியைப் பயன்படுத்தவும்.' : 'Device sensor unavailable — use the slider below.');
    }
  };

  const dirLabel =
    heading < 22.5 || heading >= 337.5
      ? isTa ? 'வடக்கு (குபேரன்)' : 'North · Kubera (Wealth)'
      : heading < 67.5
      ? isTa ? 'வடகிழக்கு (ஈசான்யம்)' : 'North-East · Eeshanya (Puja)'
      : heading < 112.5
      ? isTa ? 'கிழக்கு (இந்திரன்)' : 'East · Indra (Entrance)'
      : heading < 157.5
      ? isTa ? 'தென்கிழக்கு (அக்னி)' : 'South-East · Agni (Kitchen)'
      : heading < 202.5
      ? isTa ? 'தெற்கு (யமன்)' : 'South · Yama (Storage)'
      : heading < 247.5
      ? isTa ? 'தென்மேற்கு (நிருதி)' : 'South-West · Nairuti (Master)'
      : heading < 292.5
      ? isTa ? 'மேற்கு (வருணன்)' : 'West · Varuna (Dining / Study)'
      : isTa ? 'வடமேற்கு (வாயு)' : 'North-West · Vayu (Guest / Bath)';

  return (
    <div className="space-y-8 pb-10">
      {/* Header */}
      <section className="border-b border-[#E6E1D7] pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#9A6719]">
            {isTa ? 'வாஸ்து புருஷ மண்டலம் & மனையடி சாஸ்திரம்' : 'Vastu Purusha Mandala & Manaiyadi Sasthiram'}
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#1B1A17]">
            {isTa ? 'வாஸ்து & தமிழ் பயன்பாடுகள்' : 'Vastu Shastra & Tamil Utilities'}
          </h1>
          <p className="mt-2 text-sm text-[#5C5850] max-w-2xl">
            {isTa
              ? '9 திசை அறை அமைப்பைத் தேர்வு செய்து வாஸ்து மதிப்பெண், இடிபாடு இல்லாத பரிகாரம் மற்றும் மனையடி கணக்கை உடனே காணுங்கள்.'
              : 'Plan your home on the interactive 3×3 Vastu Purusha Mandala, inspect live room harmony scores, get zero-demolition remedies, and access Manaiyadi, baby names, omens & temples.'}
          </p>
        </div>

        <nav className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1" aria-label="Vastu suite sections">
          {([
            ['mandala', 'Mandala Planner', 'வாஸ்து மண்டலம்', Grid3X3],
            ['compass', 'Compass & Manaiyadi', 'திசைகாட்டி & மனையடி', Compass],
            ['utilities', 'Utilities & Settings', 'பயன்பாடுகள் & அமைப்பு', SlidersHorizontal],
          ] as const).map(([key, en, ta, Icon]) => (
            <button
              type="button"
              key={key}
              onClick={() => setSubTab(key)}
              className={`min-h-[42px] px-3.5 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                subTab === key
                  ? 'bg-[#1B1A17] text-white'
                  : 'bg-white border border-[#E6E1D7] text-[#5C5850] hover:bg-[#F3F0EA]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {isTa ? ta : en}
            </button>
          ))}
        </nav>
      </section>

      {/* INTERACTIVE 3x3 VASTU PURUSHA MANDALA */}
      {subTab === 'mandala' && (
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          <div className="xl:col-span-7 bg-white border border-[#E6E1D7] rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-semibold text-[#1B1A17]">
                  {isTa ? '3×3 வாஸ்து கட்டம் (கிளிக் செய்க)' : 'Interactive 3×3 Vastu Purusha Mandala'}
                </h2>
                <p className="text-xs text-[#7B766C] mt-0.5">
                  {isTa ? 'எந்தத் திசையையும் தேர்ந்தெடுத்து அறையை மாற்றவும்.' : 'Tap any direction square to assign or inspect its room.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPlan(DEFAULT_PLAN)}
                className="min-h-[38px] px-3 inline-flex items-center gap-1.5 text-xs font-medium bg-[#F3F0EA] text-[#1B1A17] rounded-lg hover:bg-[#E6E1D7]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {isTa ? 'இயல்புநிலை' : 'Reset Ideal'}
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              {evaluations.items.map(({ zone, roomDef, status }) => {
                const isSelected = selectedZone === zone.id;
                const statusStyle =
                  status === 'auspicious'
                    ? 'border-[#1F6B48]/40 bg-[#1F6B48]/[0.05]'
                    : status === 'defect'
                    ? 'border-[#9E2A2B]/45 bg-[#9E2A2B]/[0.05]'
                    : 'border-[#E6E1D7] bg-[#FAF9F6]';
                return (
                  <button
                    type="button"
                    key={zone.id}
                    onClick={() => setSelectedZone(zone.id)}
                    className={`min-h-[104px] sm:min-h-[120px] p-3 rounded-xl border text-left flex flex-col justify-between transition-all ${statusStyle} ${
                      isSelected ? 'ring-2 ring-[#1B1A17] border-[#1B1A17]' : 'hover:border-[#9A6719]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <span className="text-[11px] font-mono font-semibold text-[#7B766C]">{zone.id}</span>
                      <span
                        className={`text-[10px] font-semibold ${
                          status === 'auspicious'
                            ? 'text-[#1F6B48]'
                            : status === 'defect'
                            ? 'text-[#9E2A2B]'
                            : 'text-[#9A6719]'
                        }`}
                      >
                        {status === 'auspicious'
                          ? isTa ? 'நல்லது' : 'Ideal'
                          : status === 'defect'
                          ? isTa ? 'தோஷம்' : 'Defect'
                          : isTa ? 'சமம்' : 'OK'}
                      </span>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#1B1A17] leading-tight">
                        {isTa ? roomDef.ta : roomDef.en}
                      </p>
                      <p className="text-[10px] text-[#7B766C] mt-0.5 truncate">
                        {isTa ? zone.deityTa : zone.deityEn}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Panel: Live Score + Zone Editor + Remedies */}
          <div className="xl:col-span-5 space-y-5">
            <div className="bg-white border border-[#E6E1D7] rounded-2xl p-6 space-y-4">
              <div className="flex items-baseline justify-between">
                <p className="text-xs font-medium text-[#7B766C]">
                  {isTa ? 'ஒட்டுமொத்த வாஸ்து மதிப்பெண்' : 'Live Vastu Harmony Score'}
                </p>
                <span
                  className={`font-mono tabular-nums text-3xl font-semibold ${
                    evaluations.score >= 80
                      ? 'text-[#1F6B48]'
                      : evaluations.score >= 60
                      ? 'text-[#9A6719]'
                      : 'text-[#9E2A2B]'
                  }`}
                >
                  {evaluations.score}%
                </span>
              </div>
              <div className="h-2.5 bg-[#F3F0EA] rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    evaluations.score >= 80
                      ? 'bg-[#1F6B48]'
                      : evaluations.score >= 60
                      ? 'bg-[#9A6719]'
                      : 'bg-[#9E2A2B]'
                  }`}
                  style={{ width: `${evaluations.score}%` }}
                />
              </div>
              <p className="text-xs text-[#5C5850]">
                {evaluations.defects.length === 0
                  ? isTa
                    ? 'சிறப்பான வாஸ்து அமைப்பு — முக்கிய தோஷங்கள் இல்லை.'
                    : 'Balanced floor layout with zero major directional defects.'
                  : isTa
                  ? `${evaluations.defects.length} திசையில் திருத்தம் தேவை. கீழே எளிய பரிகாரம் உள்ளது.`
                  : `${evaluations.defects.length} zone(s) show directional conflict. See zero-demolition remedies below.`}
              </p>
            </div>

            <div className="bg-white border border-[#E6E1D7] rounded-2xl p-6 space-y-4">
              <div>
                <p className="text-xs font-medium text-[#9A6719]">
                  {activeZoneEval.zone.id} · {isTa ? activeZoneEval.zone.deityTa : activeZoneEval.zone.deityEn}
                </p>
                <h3 className="font-display text-xl font-semibold text-[#1B1A17]">
                  {isTa ? activeZoneEval.zone.nameTa : activeZoneEval.zone.nameEn}
                </h3>
              </div>

              <div>
                <label htmlFor="vastu-room-select" className="block text-xs font-semibold text-[#5C5850] mb-1.5">
                  {isTa ? 'இந்தத் திசையில் உள்ள அறை' : 'Assign Room / Feature'}
                </label>
                <select
                  id="vastu-room-select"
                  value={plan[selectedZone]}
                  onChange={(e) =>
                    setPlan((prev) => ({ ...prev, [selectedZone]: e.target.value as RoomType }))
                  }
                  className="w-full min-h-[44px] px-3 text-sm bg-[#FAF9F6] border border-[#D3CCBE] rounded-lg"
                >
                  {ROOM_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {isTa ? opt.ta : opt.en}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bg-[#FAF7F1] border border-[#E6E1D7] rounded-xl p-4 space-y-1.5 text-xs">
                <p className="font-semibold text-[#1B1A17]">
                  {isTa ? 'பரிகாரம் & வழிகாட்டல்' : 'Guidance & Non-Demolition Remedy'}
                </p>
                <p className="text-[#5C5850] leading-relaxed">
                  {isTa ? activeZoneEval.roomDef.remedyTa : activeZoneEval.roomDef.remedyEn}
                </p>
                <p className="text-[#7B766C] pt-1">
                  {isTa ? 'சிறந்த திசைகள்: ' : 'Best zones: '}
                  <span className="font-mono font-semibold text-[#1B1A17]">
                    {activeZoneEval.roomDef.best.join(', ')}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* COMPASS & MANAIYADI */}
      {subTab === 'compass' && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white border border-[#E6E1D7] rounded-2xl p-6 sm:p-8 space-y-5 flex flex-col items-center">
            <h2 className="font-display text-2xl font-semibold text-[#1B1A17] self-start">
              {isTa ? 'வாஸ்து திசைகாட்டி' : 'Interactive Vastu Compass'}
            </h2>

            <div className="relative w-56 h-56 flex items-center justify-center">
              <svg viewBox="0 0 220 220" className="w-full h-full">
                <circle cx="110" cy="110" r="102" fill="#FAF9F6" stroke="#D3CCBE" strokeWidth="2" />
                <circle cx="110" cy="110" r="78" fill="none" stroke="#E6E1D7" strokeDasharray="4 4" />
                <text x="110" y="26" textAnchor="middle" fontSize="13" fontWeight="700" fill="#9E2A2B">N</text>
                <text x="196" y="114" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1B1A17">E</text>
                <text x="110" y="202" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1B1A17">S</text>
                <text x="24" y="114" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1B1A17">W</text>
                <g transform={`rotate(${heading}, 110, 110)`}>
                  <polygon points="110,36 102,110 118,110" fill="#9E2A2B" />
                  <polygon points="110,184 102,110 118,110" fill="#5C5850" />
                  <circle cx="110" cy="110" r="7" fill="#1B1A17" />
                </g>
              </svg>
            </div>

            <div className="w-full space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono tabular-nums font-semibold text-[#1B1A17]">{heading}°</span>
                <span className="font-semibold text-[#9E2A2B]">{dirLabel}</span>
              </div>
              <input
                type="range"
                min={0}
                max={359}
                value={heading}
                onChange={(e) => setHeading(Number(e.target.value))}
                className="w-full accent-[#9E2A2B]"
              />
              <button
                type="button"
                onClick={() => void handleEnableDeviceCompass()}
                className="w-full min-h-[42px] px-4 text-xs font-semibold bg-[#1B1A17] text-white rounded-lg hover:bg-[#33312C]"
              >
                {isTa ? 'மொபைல் திசைகாட்டி இயக்கு' : 'Sync Live Device Compass'}
              </button>
              {compassStatus && <p className="text-xs text-[#7B766C] text-center">{compassStatus}</p>}
            </div>
          </div>

          <div className="bg-white border border-[#E6E1D7] rounded-2xl p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-2xl font-semibold text-[#1B1A17]">
              {isTa ? 'மனையடி சாஸ்திரக் கணிப்பான்' : 'Manaiyadi Sasthiram Calculator'}
            </h2>
            <p className="text-sm text-[#5C5850]">
              {isTa
                ? 'அறையின் அல்லது மனையின் உள் நீளம் × அகலம் (அடி) உள்ளிட்டு சுப/அசுப பலனைக் காணவும்.'
                : 'Check inner length and breadth (in feet) against classical Tamil Manaiyadi measures.'}
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#5C5850] mb-1">
                  {isTa ? 'நீளம் (அடி)' : 'Length (ft)'}
                </label>
                <input
                  type="number"
                  min={6}
                  max={60}
                  value={lengthFt}
                  onChange={(e) => setLengthFt(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3 text-sm font-mono tabular-nums bg-[#FAF9F6] border border-[#D3CCBE] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5C5850] mb-1">
                  {isTa ? 'அகலம் (அடி)' : 'Breadth (ft)'}
                </label>
                <input
                  type="number"
                  min={6}
                  max={60}
                  value={breadthFt}
                  onChange={(e) => setBreadthFt(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3 text-sm font-mono tabular-nums bg-[#FAF9F6] border border-[#D3CCBE] rounded-lg"
                />
              </div>
            </div>

            <div className="space-y-3">
              {[
                { label: isTa ? `நீளம் ${lengthFt} அடி` : `Length ${lengthFt} ft`, info: lengthInfo },
                { label: isTa ? `அகலம் ${breadthFt} அடி` : `Breadth ${breadthFt} ft`, info: breadthInfo },
              ].map((row, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-xl border ${
                    row.info?.auspicious
                      ? 'border-[#1F6B48]/30 bg-[#1F6B48]/[0.04]'
                      : 'border-[#E6E1D7] bg-[#FAF9F6]'
                  }`}
                >
                  <p className="text-xs font-mono font-semibold text-[#1B1A17]">{row.label}</p>
                  <p className="text-sm text-[#5C5850] mt-1">
                    {row.info
                      ? `${row.info.auspicious ? '✓ ' : '⚠ '}${isTa ? row.info.ta : row.info.en}`
                      : isTa
                      ? 'பொதுவான அளவு (சிறப்பு பலன் பட்டியலில் இல்லை).'
                      : 'Standard measure — consult traditional builder for fine adjustment.'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* EMBEDDED TAMIL UTILITIES & ELDER SETTINGS */}
      {subTab === 'utilities' && (
        <ProfileUtilitiesTab
          lang={lang}
          onChangeLang={onChangeLang}
          fontScale={fontScale}
          onChangeFontScale={onChangeFontScale}
        />
      )}
    </div>
  );
}
