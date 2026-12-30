import { useMemo, useState } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, MapPin, Moon, Sparkles, Sun, UserPlus } from 'lucide-react';
import { HORIZON_LABELS, RASI_MULTI } from '../data/i18n';
import {
  getNakshatraLabel,
  getPanchangamForDate,
  getUserPanchangamInsights,
  TRANSIT_EVENTS_2026_2027,
  type PanchangamOptions,
} from '../engine/panchangam';
import { computeChineseZodiac } from '../engine/worldAstro';
import type { AyanamsaSystem, BirthProfile, CalculatedChart, Language } from '../types/astro';

interface CalendarTabProps {
  lang: Language;
  activeChart: CalculatedChart;
  selectedDateIso: string;
  onChangeDate: (iso: string) => void;
  horizon?: 'today' | 'week' | 'month' | 'quarter' | 'half' | 'year';
  onChangeHorizon?: (h: 'today' | 'week' | 'month' | 'quarter' | 'half' | 'year') => void;
  ayanamsa?: AyanamsaSystem;
  onChangeAyanamsa?: (a: AyanamsaSystem) => void;
  profiles?: BirthProfile[];
  activeProfileId?: string;
  onSelectProfile?: (id: string) => void;
  onOpenProfileModal?: (mode: 'upload' | 'form') => void;
}

type HorizonKey = 'today' | 'week' | 'month' | 'quarter' | 'half' | 'year';
type CalendarTradition = 'tamil' | 'north' | 'malayalam' | 'telugu' | 'hijri' | 'chinese';

const MONTH_NAMES_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const MONTH_NAMES_TA = [
  'ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்',
  'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்',
];
const WEEKDAYS_SHORT_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEKDAYS_SHORT_TA = ['ஞா', 'தி', 'செ', 'பு', 'வி', 'வெ', 'ச'];

const TAMIL_MONTH_OVERVIEW = [
  { greg: 'Jan', tamEn: 'Margazhi / Thai', tamTa: 'மார்கழி / தை', noteEn: 'Pongal, Vaikunta Ekadasi & Thai Poosam window', noteTa: 'பொங்கல், தைப்பூசம், ஆருத்ரா தரிசனம்' },
  { greg: 'Feb', tamEn: 'Thai / Maasi', tamTa: 'தை / மாசி', noteEn: 'Maha Shivaratri, Maasi Magam & 2027 eclipses', noteTa: 'மகாசிவராத்திரி, மாசி மகம், 2027 கிரகணங்கள்' },
  { greg: 'Mar', tamEn: 'Maasi / Panguni', tamTa: 'மாசி / பங்குனி', noteEn: 'Panguni Uthiram & Karadaiyan Nombu', noteTa: 'பங்குனி உத்திரம், காரடையான் நோன்பு' },
  { greg: 'Apr', tamEn: 'Panguni / Chithirai', tamTa: 'பங்குனி / சித்திரை', noteEn: 'Tamil New Year (Pilavanga · Apr 14, 2027) & Chitra Pournami', noteTa: 'தமிழ்ப் புத்தாண்டு (ஏப் 14), சித்ரா பௌர்ணமி' },
  { greg: 'May', tamEn: 'Chithirai / Vaikasi', tamTa: 'சித்திரை / வைகாசி', noteEn: 'Akshaya Tritiya & Vaikasi Visakam', noteTa: 'அட்சய திருதியை, வைகாசி விசாகம்' },
  { greg: 'Jun', tamEn: 'Vaikasi / Aani', tamTa: 'வைகாசி / ஆனி', noteEn: 'Sani Mesha ingress (Jun 3, 2027) & Aani Thirumanjanam', noteTa: 'சனி மேஷப் பெயர்ச்சி (ஜூன் 3, 2027), ஆனி திருமஞ்சனம்' },
  { greg: 'Jul', tamEn: 'Aani / Aadi', tamTa: 'ஆனி / ஆடி', noteEn: 'Guru Purnima, Aadi Fridays & Aadi Amavasai', noteTa: 'குரு பூர்ணிமா, ஆடி வெள்ளி, ஆடி அமாவாசை' },
  { greg: 'Aug', tamEn: 'Aadi / Aavani', tamTa: 'ஆடி / ஆவணி', noteEn: 'Aadi Perukku, Varalakshmi Vratham & Avani Avittam', noteTa: 'ஆடிப் பெருக்கு, வரலட்சுமி விரதம், ஆவணி அவிட்டம்' },
  { greg: 'Sep', tamEn: 'Aavani / Purattasi', tamTa: 'ஆவணி / புரட்டாசி', noteEn: 'Vinayagar Chaturthi & Purattasi Saturdays', noteTa: 'விநாயகர் சதுர்த்தி, புரட்டாசி சனிக்கிழமை' },
  { greg: 'Oct', tamEn: 'Purattasi / Aippasi', tamTa: 'புரட்டாசி / ஐப்பசி', noteEn: 'Navaratri, Vijayadashami & Deepavali preparations', noteTa: 'நவராத்திரி, விஜயதசமி, தீபாவளி' },
  { greg: 'Nov', tamEn: 'Aippasi / Karthigai', tamTa: 'ஐப்பசி / கார்த்திகை', noteEn: 'Skanda Sashti, Karthigai Deepam & Guru Kanni (2027)', noteTa: 'கந்த சஷ்டி, கார்த்திகை தீபம், குரு கன்னி (2027)' },
  { greg: 'Dec', tamEn: 'Karthigai / Margazhi', tamTa: 'கார்த்திகை / மார்கழி', noteEn: 'Margazhi Kolam, Hanumath Jayanti & Dhanur Masa', noteTa: 'மார்கழி திருப்பாவை, அனுமன் ஜெயந்தி' },
];

function shiftIso(iso: string, deltaDays: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return dt.toISOString().slice(0, 10);
}

function getParallelCalendarInfo(iso: string, lang: Language, options?: PanchangamOptions) {
  const [y, m, d] = iso.split('-').map(Number);
  const dateObj = new Date(Date.UTC(y, m - 1, d));
  const p = getPanchangamForDate(iso, options);
  const chinese = computeChineseZodiac(iso);

  // Authentic astronomical era approximations for display alongside Tamil Panchangam
  const vikramYear = m > 3 || (m === 3 && d >= 22) ? y + 57 : y + 56;
  const sakaYear = m > 3 || (m === 3 && d >= 22) ? y - 78 : y - 79;
  const kollamYear = m > 8 || (m === 8 && d >= 17) ? y - 824 : y - 825;

  let hijriLabel = '';
  try {
    hijriLabel = new Intl.DateTimeFormat('en-TN-u-ca-islamic-civil', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(dateObj);
  } catch {
    hijriLabel = `${y - 579} AH`;
  }

  return {
    tamil: lang === 'ta' ? `${p.tamilYearTa} · ${p.tamilMonthTa} ${p.tamilDay}` : `${p.tamilYearEn} · ${p.tamilMonthEn} ${p.tamilDay}`,
    north: `Vikram Samvat ${vikramYear} · ${p.pakshaEn} ${p.tithiEn}`,
    malayalam: `Kollavarsham ${kollamYear} ME · ${p.tamilMonthEn} ${p.tamilDay}`,
    telugu: `Shalivahana Saka ${sakaYear} · ${p.tithiEn}`,
    hijri: hijriLabel,
    chinese: `${chinese.elementEn} ${chinese.animalEn} (${chinese.polarity})`,
  };
}

export function CalendarTab({
  lang,
  activeChart,
  selectedDateIso,
  onChangeDate,
  horizon: controlledHorizon,
  onChangeHorizon,
  ayanamsa: controlledAyanamsa,
  onChangeAyanamsa,
  profiles,
  activeProfileId,
  onSelectProfile,
  onOpenProfileModal,
}: CalendarTabProps) {
  const isTa = lang === 'ta';
  const [internalHorizon, setInternalHorizon] = useState<HorizonKey>('today');
  const horizon = controlledHorizon ?? internalHorizon;
  const setHorizon = (h: HorizonKey) => {
    setInternalHorizon(h);
    onChangeHorizon?.(h);
  };
  const [internalAyanamsa, setInternalAyanamsa] = useState<AyanamsaSystem>(activeChart.ayanamsaSystem);
  const effectiveAyanamsa = controlledAyanamsa ?? internalAyanamsa;
  const setAyanamsaMode = (mode: AyanamsaSystem) => {
    setInternalAyanamsa(mode);
    onChangeAyanamsa?.(mode);
  };
  const [tradition, setTradition] = useState<CalendarTradition>('tamil');

  const panchangamOpts: PanchangamOptions = useMemo(
    () => ({
      ayanamsa: effectiveAyanamsa,
      lat: activeChart.profile.lat,
      lon: activeChart.profile.lon,
      tzOffset: activeChart.profile.tzOffset,
      place: activeChart.profile.place,
    }),
    [effectiveAyanamsa, activeChart.profile.lat, activeChart.profile.lon, activeChart.profile.tzOffset, activeChart.profile.place]
  );

  const [selYear, selMonth, selDay] = selectedDateIso.split('-').map(Number);
  const daily = useMemo(
    () => getPanchangamForDate(selectedDateIso, panchangamOpts),
    [selectedDateIso, panchangamOpts]
  );
  const userInsights = useMemo(
    () => getUserPanchangamInsights(daily, activeChart),
    [daily, activeChart]
  );
  const parallel = useMemo(
    () => getParallelCalendarInfo(selectedDateIso, lang, panchangamOpts),
    [selectedDateIso, lang, panchangamOpts]
  );

  const weekDays = useMemo(() => {
    const startDt = new Date(Date.UTC(selYear, selMonth - 1, selDay));
    const dow = startDt.getUTCDay();
    const sundayIso = shiftIso(selectedDateIso, -dow);
    return Array.from({ length: 7 }, (_, i) => {
      const iso = shiftIso(sundayIso, i);
      return { iso, data: getPanchangamForDate(iso, panchangamOpts) };
    });
  }, [selectedDateIso, selYear, selMonth, selDay, panchangamOpts]);

  const monthCells = useMemo(() => {
    const first = new Date(Date.UTC(selYear, selMonth - 1, 1));
    const startPad = first.getUTCDay();
    const daysInMonth = new Date(Date.UTC(selYear, selMonth, 0)).getUTCDate();
    const cells: Array<{ iso: string; day: number; data: ReturnType<typeof getPanchangamForDate> } | null> = [];
    for (let i = 0; i < startPad; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${selYear}-${String(selMonth).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ iso, day: d, data: getPanchangamForDate(iso, panchangamOpts) });
    }
    return cells;
  }, [selYear, selMonth, panchangamOpts]);

  const activeQuarter = Math.floor((selMonth - 1) / 3); // 0..3
  const quarterMonths = useMemo(() => {
    return [0, 1, 2].map((offset) => {
      const mIdx = activeQuarter * 3 + offset;
      const monthStr = `${selYear}-${String(mIdx + 1).padStart(2, '0')}`;
      const events = TRANSIT_EVENTS_2026_2027.filter((e) => e.dateIso.startsWith(monthStr));
      return { mIdx, overview: TAMIL_MONTH_OVERVIEW[mIdx], events };
    });
  }, [activeQuarter, selYear]);

  const activeHalf = selMonth <= 6 ? 0 : 1;
  const halfMonths = useMemo(() => {
    const start = activeHalf * 6;
    return Array.from({ length: 6 }, (_, i) => {
      const mIdx = start + i;
      const monthStr = `${selYear}-${String(mIdx + 1).padStart(2, '0')}`;
      const events = TRANSIT_EVENTS_2026_2027.filter((e) => e.dateIso.startsWith(monthStr));
      return { mIdx, overview: TAMIL_MONTH_OVERVIEW[mIdx], events };
    });
  }, [activeHalf, selYear]);

  const stepMonth = (delta: number) => {
    const dt = new Date(Date.UTC(selYear, selMonth - 1 + delta, 1));
    onChangeDate(dt.toISOString().slice(0, 10));
  };

  return (
    <div className="space-y-8 pb-10">
      {/* Header + 6 Time Horizon Switcher */}
      <section className="border-b border-[#E6E1D7] pb-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#9A6719]">
              {parallel.tamil} · {isTa ? 'பராபவ & பிலவங்க (2026–2027)' : 'Parabhava & Pilavanga (2026–2027)'}
            </p>
            <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#1B1A17]">
              {isTa ? 'தமிழ் & உலக நாள்காட்டி (பஞ்சாங்கம்)' : 'Tamil & Multi-Tradition Calendar'}
            </h1>
            <p className="mt-2 text-sm text-[#5C5850] max-w-2xl">
              {isTa
                ? 'இன்று, வாரம், மாதம், காலாண்டு, அரையாண்டு மற்றும் ஆண்டு பார்வைகளில் தமிழ், வடஇந்திய, மலையாளம், தெலுங்கு, ஹிஜ்ரி மற்றும் சீன நாள்காட்டிகளை ஒப்பிட்டுப் பாருங்கள்.'
                : 'Switch across Today, Week, Monthly, Quarterly, Half-Yearly, and Yearly views — comparing Tamil Panchangam, Vikram Samvat, Malayalam Kollavarsham, Telugu Shalivahana, Hijri, and Chinese calendars.'}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <input
              type="date"
              value={selectedDateIso}
              onChange={(e) => {
                if (e.target.value) onChangeDate(e.target.value);
              }}
              className="min-h-[42px] px-3 text-xs sm:text-sm font-mono tabular-nums bg-white border border-[#D3CCBE] rounded-lg"
            />
          </div>
        </div>

        {/* 6 Horizon Tabs: Today · Week · Monthly · Quarterly · Half-Yearly · Yearly */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {(['today', 'week', 'month', 'quarter', 'half', 'year'] as HorizonKey[]).map((hk) => (
            <button
              type="button"
              key={hk}
              onClick={() => setHorizon(hk)}
              className={`min-h-[42px] px-4 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                horizon === hk
                  ? 'bg-[#9E2A2B] text-white'
                  : 'bg-white border border-[#E6E1D7] text-[#5C5850] hover:bg-[#F3F0EA]'
              }`}
            >
              {HORIZON_LABELS[hk][lang]}
            </button>
          ))}
        </div>

        {/* Tamil Vakya / Thirukkanitha Switcher + User Profile & Location Strip */}
        <div className="bg-white border border-[#E6E1D7] rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 min-w-0 w-full lg:w-auto">
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 bg-[#F3F0EA] rounded-lg border border-[#E6E1D7] w-full sm:w-auto max-w-full">
              <button
                type="button"
                onClick={() => setAyanamsaMode('vakya')}
                className={`min-h-[36px] flex-1 sm:flex-none px-3 py-1.5 text-xs font-semibold rounded-md text-center transition-colors ${
                  effectiveAyanamsa === 'vakya' ? 'bg-[#9E2A2B] text-white' : 'text-[#5C5850] hover:text-[#1B1A17]'
                }`}
              >
                {isTa ? 'தமிழ் வாக்கிய பஞ்சாங்கம்' : 'Tamil Vakya Panchangam'}
              </button>
              <button
                type="button"
                onClick={() => setAyanamsaMode('lahiri')}
                className={`min-h-[36px] flex-1 sm:flex-none px-3 py-1.5 text-xs font-semibold rounded-md text-center transition-colors ${
                  effectiveAyanamsa === 'lahiri' ? 'bg-[#1B1A17] text-white' : 'text-[#5C5850] hover:text-[#1B1A17]'
                }`}
              >
                {isTa ? 'திருக்கணிதம் (Lahiri)' : 'Thirukkanitha (Lahiri)'}
              </button>
            </div>

            {profiles && profiles.length > 0 && onSelectProfile && (
              <select
                aria-label="Select profile for calendar"
                value={activeProfileId || activeChart.profile.id}
                onChange={(e) => onSelectProfile(e.target.value)}
                className="min-h-[38px] min-w-0 w-full sm:w-auto max-w-full px-3 text-xs font-semibold bg-[#FAF9F6] border border-[#D3CCBE] rounded-lg text-[#1B1A17] truncate"
              >
                {profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} · {p.place}
                  </option>
                ))}
              </select>
            )}

            {onOpenProfileModal && (
              <button
                type="button"
                onClick={() => onOpenProfileModal('form')}
                className="min-h-[38px] px-3 text-xs font-semibold border border-[#D3CCBE] rounded-lg bg-white hover:bg-[#F3F0EA] inline-flex items-center gap-1.5"
              >
                <UserPlus className="w-3.5 h-3.5 text-[#9E2A2B]" />
                {isTa ? 'புதிய நபர்' : 'Add User'}
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5C5850] font-mono tabular-nums">
            <span className="font-sans inline-flex items-center gap-1 text-[#1B1A17] font-medium">
              <MapPin className="w-3.5 h-3.5 text-[#9A6719]" />
              {daily.locationPlace || activeChart.profile.place}
            </span>
            <span>
              {activeChart.profile.lat.toFixed(2)}°, {activeChart.profile.lon.toFixed(2)}° (UTC{activeChart.profile.tzOffset >= 0 ? '+' : ''}{activeChart.profile.tzOffset})
            </span>
            <span>
              {isTa ? 'உதயம்:' : 'Sun:'} {daily.sunrise} / {daily.sunset}
            </span>
          </div>
        </div>

        {/* Multi-Calendar System Selector */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {([
            ['tamil', 'Tamil Panchangam', 'தமிழ்'],
            ['north', 'Vikram Samvat', 'வடஇந்திய'],
            ['malayalam', 'Malayalam Kollam', 'மலையாளம்'],
            ['telugu', 'Telugu Shalivahana', 'தெலுங்கு'],
            ['hijri', 'Islamic Hijri', 'ஹிஜ்ரி'],
            ['chinese', 'Chinese Lunar', 'சீன'],
          ] as const).map(([key, en, ta]) => (
            <button
              type="button"
              key={key}
              onClick={() => setTradition(key)}
              className={`min-h-[34px] px-3 text-[11px] font-medium rounded-md whitespace-nowrap shrink-0 transition-colors ${
                tradition === key
                  ? 'bg-[#1B1A17] text-white'
                  : 'bg-[#F3F0EA] text-[#5C5850] hover:text-[#1B1A17]'
              }`}
            >
              {isTa ? ta : en}
            </button>
          ))}
        </div>
      </section>

      {/* Parallel Calendar Highlight Banner */}
      <section className="grid grid-cols-2 lg:grid-cols-6 gap-3">
        <CalBadge label={isTa ? 'தமிழ்' : 'Tamil'} value={parallel.tamil} active={tradition === 'tamil'} />
        <CalBadge label={isTa ? 'விக்ரம் சம்வத்' : 'North Indian'} value={parallel.north} active={tradition === 'north'} />
        <CalBadge label={isTa ? 'கொல்லம்' : 'Malayalam'} value={parallel.malayalam} active={tradition === 'malayalam'} />
        <CalBadge label={isTa ? 'ஷாலிவாஹன' : 'Telugu'} value={parallel.telugu} active={tradition === 'telugu'} />
        <CalBadge label={isTa ? 'ஹிஜ்ரி' : 'Hijri'} value={parallel.hijri} active={tradition === 'hijri'} />
        <CalBadge label={isTa ? 'சீன ஆண்டு' : 'Chinese'} value={parallel.chinese} active={tradition === 'chinese'} />
      </section>

      {/* 1. TODAY VIEW — CLASSIC TAMIL DAILY SHEET */}
      {horizon === 'today' && (
        <section className="bg-white border border-[#E6E1D7] rounded-2xl overflow-hidden">
          <div className="px-6 py-5 bg-[#FAF7F1] border-b border-[#E6E1D7] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-[#9E2A2B] text-white flex flex-col items-center justify-center shrink-0">
                <span className="text-2xl font-mono font-semibold leading-none">{daily.tamilDay}</span>
                <span className="text-[10px] mt-1 font-medium truncate max-w-[56px]">
                  {isTa ? daily.tamilMonthTa : daily.tamilMonthEn}
                </span>
              </div>
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#1B1A17]">
                  {isTa ? daily.gregorianLabelTa : daily.gregorianLabelEn}
                </h2>
                <p className="text-xs text-[#5C5850] mt-0.5">
                  {parallel[tradition]}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onChangeDate(shiftIso(selectedDateIso, -1))}
                className="min-w-[40px] min-h-[40px] rounded-lg border border-[#D3CCBE] bg-white flex items-center justify-center hover:bg-[#F3F0EA]"
                aria-label="Previous day"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onChangeDate(shiftIso(selectedDateIso, 1))}
                className="min-w-[40px] min-h-[40px] rounded-lg border border-[#D3CCBE] bg-white flex items-center justify-center hover:bg-[#F3F0EA]"
                aria-label="Next day"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-5">
            {/* Personal User Calibration Banner: Tarabala · Chandrabala · Suitability */}
            <div className="rounded-xl border border-[#E6E1D7] bg-[#FAF7F1] p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-center">
              <div>
                <p className="text-[11px] font-medium text-[#7B766C]">
                  {isTa ? 'பயனர் ஜென்ம நட்சத்திரம்' : 'User Birth Star & Rasi'}
                </p>
                <p className="text-xs sm:text-sm font-semibold text-[#1B1A17]">
                  {activeChart.profile.name} · {getNakshatraLabel(activeChart.moonNakshatraIndex, isTa ? 'ta' : 'en')}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#7B766C]">{isTa ? 'தாரா பலன்' : 'Tarabala'}</p>
                <p className={`text-xs sm:text-sm font-semibold ${userInsights.taraGood ? 'text-[#1F6B48]' : 'text-[#9E2A2B]'}`}>
                  {isTa ? userInsights.taraTa : userInsights.taraEn} ({userInsights.taraNumber}/9)
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#7B766C]">{isTa ? 'சந்திர பலன்' : 'Chandrabala'}</p>
                <p className={`text-xs sm:text-sm font-semibold ${userInsights.chandrabalaGood ? 'text-[#1F6B48]' : 'text-[#9A6719]'}`}>
                  {isTa ? `ராசி ${userInsights.chandrabalaHouse}-ம் இடம்` : `House ${userInsights.chandrabalaHouse} from Moon`}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-medium text-[#7B766C]">{isTa ? 'தினப் பொருத்தம்' : 'Day Verdict'}</p>
                <p className={`text-xs sm:text-sm font-semibold ${userInsights.isChandrashtamam ? 'text-[#9E2A2B]' : 'text-[#1F6B48]'}`}>
                  {isTa ? userInsights.suitabilityTa : userInsights.suitabilityEn}
                </p>
              </div>
              <p className="sm:col-span-4 text-xs text-[#5C5850] pt-2 border-t border-[#E6E1D7]">
                {isTa ? userInsights.noteTa : userInsights.noteEn}
              </p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <InfoTile label={isTa ? 'திதி' : 'Tithi'} value={isTa ? daily.tithiTa : daily.tithiEn} sub={isTa ? daily.pakshaTa : daily.pakshaEn} />
            <InfoTile label={isTa ? 'நட்சத்திரம்' : 'Nakshatra'} value={getNakshatraLabel(daily.nakshatraIndex, isTa ? 'ta' : 'en')} sub={isTa ? daily.yogamTa : daily.yogamEn} />
            <InfoTile label={isTa ? 'நல்ல நேரம்' : 'Nalla Neram'} value={daily.nallaNeramMorning} sub={daily.nallaNeramEvening} accent="sage" />
            <InfoTile label={isTa ? 'ராகு காலம்' : 'Rahu Kalam'} value={daily.rahuKalam} sub={`${isTa ? 'எமகண்டம்:' : 'Yama:'} ${daily.yamagandam}`} accent="vermilion" />
            <InfoTile label={isTa ? 'குளிகை' : 'Kuligai'} value={daily.kuligai} sub={`${daily.sunrise} / ${daily.sunset}`} />
            <InfoTile label={isTa ? 'சூலம் / பரிகாரம்' : 'Soolam / Remedy'} value={isTa ? daily.soolamTa : daily.soolamEn} sub={isTa ? daily.parigaramTa : daily.parigaramEn} />
            <InfoTile
              label={isTa ? 'சந்திராஷ்டமம்' : 'Chandrashtamam'}
              value={RASI_MULTI[lang][daily.chandrashtamamRasi]}
              sub={
                daily.chandrashtamamRasi === activeChart.moonRasiIndex
                  ? isTa ? 'உங்களுக்கு இன்று கவனம்' : 'Caution for your Rasi'
                  : isTa ? 'உங்களுக்கு சுபம்' : 'Safe for your Rasi'
              }
              accent={daily.chandrashtamamRasi === activeChart.moonRasiIndex ? 'vermilion' : 'sage'}
            />
            <InfoTile
              label={isTa ? 'சுப முகூர்த்தம்' : 'Muhurtham Status'}
              value={
                daily.muhurthamType === 'valarpirai'
                  ? isTa ? 'வளர்பிறை முகூர்த்தம்' : 'Valarpirai Muhurtham'
                  : daily.muhurthamType === 'theipirai'
                  ? isTa ? 'தேய்பிறை முகூர்த்தம்' : 'Theipirai Muhurtham'
                  : isTa ? 'சாதாரண நாள்' : 'Standard Day'
              }
              sub={daily.isKariNaal ? (isTa ? 'கரிநாள்' : 'Kari Naal') : (isTa ? 'நல்ல நாள்' : 'Clear')}
            />
            </div>
          </div>

          <div className="px-6 pb-6 space-y-3">
            <h3 className="text-xs font-semibold text-[#7B766C]">
              {isTa ? 'கௌரி நல்ல நேரம்' : 'Gowri Nalla Neram Slots'}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {daily.gowriSlots.slice(0, 8).map((slot, i) => (
                <div
                  key={i}
                  className={`p-3 rounded-xl border text-xs ${
                    slot.auspicious
                      ? 'border-[#1F6B48]/30 bg-[#1F6B48]/[0.04]'
                      : 'border-[#E6E1D7] bg-[#FAF9F6]'
                  }`}
                >
                  <p className="font-mono text-[#7B766C]">{slot.time}</p>
                  <p className={`font-semibold mt-0.5 ${slot.auspicious ? 'text-[#1F6B48]' : 'text-[#5C5850]'}`}>
                    {isTa ? slot.nameTa : slot.nameEn}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 2. WEEK VIEW */}
      {horizon === 'week' && (
        <section className="bg-white border border-[#E6E1D7] rounded-2xl overflow-x-auto">
          <div className="px-6 py-4 border-b border-[#E6E1D7] flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-[#1B1A17]">
              {isTa ? 'வாராந்திர பஞ்சாங்க அட்டவணை' : '7-Day Weekly Panchangam'}
            </h2>
            <div className="flex gap-2">
              <button type="button" onClick={() => onChangeDate(shiftIso(selectedDateIso, -7))} className="px-3 py-1.5 text-xs border border-[#D3CCBE] rounded-lg hover:bg-[#F3F0EA]">←</button>
              <button type="button" onClick={() => onChangeDate(shiftIso(selectedDateIso, 7))} className="px-3 py-1.5 text-xs border border-[#D3CCBE] rounded-lg hover:bg-[#F3F0EA]">→</button>
            </div>
          </div>
          <table className="w-full text-left text-xs sm:text-sm min-w-[680px]">
            <thead className="bg-[#FAF9F6] border-b border-[#E6E1D7] text-[#7B766C]">
              <tr>
                <th className="py-3 px-4">{isTa ? 'தேதி' : 'Date'}</th>
                <th className="py-3 px-3">{isTa ? 'தமிழ் தேதி' : 'Tamil Date'}</th>
                <th className="py-3 px-3">{isTa ? 'திதி' : 'Tithi'}</th>
                <th className="py-3 px-3">{isTa ? 'நட்சத்திரம்' : 'Star'}</th>
                <th className="py-3 px-3">{isTa ? 'நல்ல நேரம்' : 'Nalla Neram'}</th>
                <th className="py-3 px-3">{isTa ? 'ராகு காலம்' : 'Rahu Kalam'}</th>
                <th className="py-3 px-4">{isTa ? 'சிறப்பு' : 'Events'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE4]">
              {weekDays.map(({ iso, data }) => {
                const isSel = iso === selectedDateIso;
                return (
                  <tr
                    key={iso}
                    onClick={() => {
                      onChangeDate(iso);
                      setHorizon('today');
                    }}
                    className={`cursor-pointer hover:bg-[#FAF7F1] ${isSel ? 'bg-[#9E2A2B]/[0.05]' : ''}`}
                  >
                    <td className="py-3 px-4 font-mono font-semibold">{iso}</td>
                    <td className="py-3 px-3">{isTa ? `${data.tamilMonthTa} ${data.tamilDay}` : `${data.tamilMonthEn} ${data.tamilDay}`}</td>
                    <td className="py-3 px-3">{isTa ? data.tithiTa : data.tithiEn}</td>
                    <td className="py-3 px-3">{getNakshatraLabel(data.nakshatraIndex, isTa ? 'ta' : 'en')}</td>
                    <td className="py-3 px-3 font-mono text-[#1F6B48]">{data.nallaNeramMorning}</td>
                    <td className="py-3 px-3 font-mono text-[#9E2A2B]">{data.rahuKalam}</td>
                    <td className="py-3 px-4 text-xs text-[#9A6719]">
                      {data.festivals.map((f) => (isTa ? f.ta : f.en)).join(' · ') ||
                        (data.muhurthamType ? (isTa ? 'முகூர்த்தம்' : 'Muhurtham') : '—')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}

      {/* 3. MONTHLY GRID VIEW */}
      {horizon === 'month' && (
        <section className="bg-white border border-[#E6E1D7] rounded-2xl p-4 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-display text-2xl font-semibold text-[#1B1A17]">
              {isTa ? `${MONTH_NAMES_TA[selMonth - 1]} ${selYear}` : `${MONTH_NAMES_EN[selMonth - 1]} ${selYear}`}
            </h2>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => stepMonth(-1)} className="min-w-[40px] min-h-[40px] border border-[#D3CCBE] rounded-lg flex items-center justify-center hover:bg-[#F3F0EA]">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button type="button" onClick={() => stepMonth(1)} className="min-w-[40px] min-h-[40px] border border-[#D3CCBE] rounded-lg flex items-center justify-center hover:bg-[#F3F0EA]">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 sm:gap-2 text-center text-[11px] font-semibold text-[#7B766C]">
            {(isTa ? WEEKDAYS_SHORT_TA : WEEKDAYS_SHORT_EN).map((d) => (
              <div key={d} className="py-1">{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {monthCells.map((cell, idx) => {
              if (!cell) return <div key={`pad-${idx}`} className="min-h-[68px] sm:min-h-[88px]" />;
              const isSelected = cell.iso === selectedDateIso;
              const isFullMoon = cell.data.tithiNumber === 15;
              const isNewMoon = cell.data.tithiNumber === 30;
              return (
                <button
                  type="button"
                  key={cell.iso}
                  onClick={() => {
                    onChangeDate(cell.iso);
                    setHorizon('today');
                  }}
                  className={`min-h-[68px] sm:min-h-[88px] p-1.5 sm:p-2 rounded-xl border text-left flex flex-col justify-between transition-colors ${
                    isSelected
                      ? 'border-[#9E2A2B] bg-[#9E2A2B]/[0.06]'
                      : cell.data.festivals.length > 0
                      ? 'border-[#9A6719]/40 bg-[#FAF7F1]'
                      : 'border-[#E6E1D7] bg-white hover:border-[#9A6719]'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <span className={`text-xs sm:text-sm font-mono font-semibold ${isSelected ? 'text-[#9E2A2B]' : 'text-[#1B1A17]'}`}>
                      {cell.day}
                    </span>
                    <span className="text-[9px] sm:text-[10px] font-mono text-[#7B766C]">
                      {cell.data.tamilDay}
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    {isFullMoon && (
                      <span className="inline-flex items-center gap-0.5 text-[9px] font-semibold text-[#9A6719]">
                        <Sun className="w-2.5 h-2.5" /> {isTa ? 'பௌ' : 'Pourn'}
                      </span>
                    )}
                    {isNewMoon && (
                      <span className="inline-flex items-center gap-0.5 text-[9px] font-semibold text-[#334155]">
                        <Moon className="w-2.5 h-2.5" /> {isTa ? 'அமா' : 'Amav'}
                      </span>
                    )}
                    {cell.data.muhurthamType && (
                      <span className="block text-[9px] font-semibold text-[#1F6B48] truncate">
                        {isTa ? 'முகூ' : 'Muhu'}
                      </span>
                    )}
                    {cell.data.festivals[0] && (
                      <span className="block text-[9px] text-[#9E2A2B] truncate">
                        {isTa ? cell.data.festivals[0].ta : cell.data.festivals[0].en}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* 4. QUARTERLY VIEW */}
      {horizon === 'quarter' && (
        <section className="space-y-5">
          <div className="flex items-center gap-2">
            {[0, 1, 2, 3].map((q) => (
              <button
                type="button"
                key={q}
                onClick={() => onChangeDate(`${selYear}-${String(q * 3 + 1).padStart(2, '0')}-01`)}
                className={`px-4 py-2 text-xs font-semibold rounded-lg ${
                  activeQuarter === q ? 'bg-[#1B1A17] text-white' : 'bg-white border border-[#E6E1D7] text-[#5C5850]'
                }`}
              >
                Q{q + 1} · {selYear}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {quarterMonths.map(({ mIdx, overview, events }) => (
              <div key={mIdx} className="bg-white border border-[#E6E1D7] rounded-2xl p-5 space-y-3">
                <p className="text-xs font-mono text-[#9A6719]">
                  {isTa ? MONTH_NAMES_TA[mIdx] : MONTH_NAMES_EN[mIdx]} {selYear}
                </p>
                <h3 className="font-display text-xl font-semibold text-[#1B1A17]">
                  {isTa ? overview.tamTa : overview.tamEn}
                </h3>
                <p className="text-xs text-[#5C5850] leading-relaxed">
                  {isTa ? overview.noteTa : overview.noteEn}
                </p>
                {events.length > 0 && (
                  <div className="pt-3 border-t border-[#EFECE4] space-y-2">
                    {events.map((ev) => (
                      <div key={ev.id} className="text-xs flex items-start gap-2 text-[#9E2A2B]">
                        <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>
                          <strong>{ev.dateIso}</strong>: {isTa ? ev.titleTa : ev.titleEn}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. HALF-YEARLY VIEW */}
      {horizon === 'half' && (
        <section className="space-y-5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onChangeDate(`${selYear}-01-01`)}
              className={`px-4 py-2 text-xs font-semibold rounded-lg ${activeHalf === 0 ? 'bg-[#1B1A17] text-white' : 'bg-white border border-[#E6E1D7] text-[#5C5850]'}`}
            >
              {isTa ? `முதல் அரையாண்டு (ஜன–ஜூன் ${selYear})` : `H1 · Jan – Jun ${selYear}`}
            </button>
            <button
              type="button"
              onClick={() => onChangeDate(`${selYear}-07-01`)}
              className={`px-4 py-2 text-xs font-semibold rounded-lg ${activeHalf === 1 ? 'bg-[#1B1A17] text-white' : 'bg-white border border-[#E6E1D7] text-[#5C5850]'}`}
            >
              {isTa ? `இரண்டாம் அரையாண்டு (ஜூலை–டிச ${selYear})` : `H2 · Jul – Dec ${selYear}`}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {halfMonths.map(({ mIdx, overview, events }) => (
              <div key={mIdx} className="bg-white border border-[#E6E1D7] rounded-xl p-5 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-semibold text-[#1B1A17]">
                    {isTa ? MONTH_NAMES_TA[mIdx] : MONTH_NAMES_EN[mIdx]}
                  </span>
                  <span className="text-[#9A6719]">{isTa ? overview.tamTa : overview.tamEn}</span>
                </div>
                <p className="text-xs text-[#5C5850]">{isTa ? overview.noteTa : overview.noteEn}</p>
                {events.map((e) => (
                  <p key={e.id} className="text-[11px] font-medium text-[#9E2A2B]">
                    · {e.dateIso}: {isTa ? e.titleTa : e.titleEn}
                  </p>
                ))}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 6. YEARLY OVERVIEW (2026 & 2027) */}
      {horizon === 'year' && (
        <section className="bg-white border border-[#E6E1D7] rounded-2xl overflow-x-auto">
          <div className="px-6 py-4 border-b border-[#E6E1D7] flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-[#1B1A17] inline-flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-[#9E2A2B]" />
              {isTa ? `${selYear} முழு ஆண்டுத் தமிழ் நாள்காட்டி` : `${selYear} Full-Year Tamil & Transit Calendar`}
            </h2>
            <div className="flex gap-2">
              {[2026, 2027].map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => onChangeDate(`${yr}-${String(selMonth).padStart(2, '0')}-01`)}
                  className={`px-3 py-1.5 text-xs font-mono font-semibold rounded-lg ${
                    selYear === yr ? 'bg-[#9E2A2B] text-white' : 'bg-[#F3F0EA] text-[#1B1A17]'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>
          </div>
          <table className="w-full text-left text-xs sm:text-sm min-w-[640px]">
            <thead className="bg-[#FAF9F6] border-b border-[#E6E1D7] text-[#7B766C]">
              <tr>
                <th className="py-3 px-5">{isTa ? 'ஆங்கில மாதம்' : 'Month'}</th>
                <th className="py-3 px-3">{isTa ? 'தமிழ் மாதங்கள்' : 'Tamil Months'}</th>
                <th className="py-3 px-3">{isTa ? 'முக்கிய விரதம் / விழாக்கள்' : 'Key Festivals & Vratams'}</th>
                <th className="py-3 px-5">{isTa ? 'கிரகப் பெயர்ச்சி / கிரகணம்' : 'Transits & Eclipses'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE4]">
              {TAMIL_MONTH_OVERVIEW.map((row, idx) => {
                const mStr = `${selYear}-${String(idx + 1).padStart(2, '0')}`;
                const evs = TRANSIT_EVENTS_2026_2027.filter((e) => e.dateIso.startsWith(mStr));
                return (
                  <tr
                    key={idx}
                    onClick={() => {
                      onChangeDate(`${selYear}-${String(idx + 1).padStart(2, '0')}-15`);
                      setHorizon('month');
                    }}
                    className="cursor-pointer hover:bg-[#FAF7F1]"
                  >
                    <td className="py-3 px-5 font-semibold text-[#1B1A17]">
                      {isTa ? MONTH_NAMES_TA[idx] : MONTH_NAMES_EN[idx]}
                    </td>
                    <td className="py-3 px-3 text-[#9A6719] font-medium">
                      {isTa ? row.tamTa : row.tamEn}
                    </td>
                    <td className="py-3 px-3 text-[#5C5850]">
                      {isTa ? row.noteTa : row.noteEn}
                    </td>
                    <td className="py-3 px-5 text-xs text-[#9E2A2B]">
                      {evs.length > 0 ? evs.map((e) => (isTa ? e.titleTa : e.titleEn)).join(' · ') : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}

function CalBadge({ label, value, active }: { label: string; value: string; active: boolean }) {
  return (
    <div
      className={`p-3 rounded-xl border text-left ${
        active ? 'border-[#9E2A2B] bg-[#9E2A2B]/[0.05]' : 'border-[#E6E1D7] bg-white'
      }`}
    >
      <p className="text-[10px] font-medium text-[#7B766C]">{label}</p>
      <p className="mt-0.5 text-[11px] font-semibold text-[#1B1A17] truncate" title={value}>
        {value}
      </p>
    </div>
  );
}

function InfoTile({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub: string;
  accent?: 'sage' | 'vermilion';
}) {
  return (
    <div className="p-4 rounded-xl border border-[#E6E1D7] bg-[#FAF9F6]">
      <p className="text-[11px] font-medium text-[#7B766C]">{label}</p>
      <p
        className={`mt-1 text-sm sm:text-base font-semibold ${
          accent === 'sage' ? 'text-[#1F6B48]' : accent === 'vermilion' ? 'text-[#9E2A2B]' : 'text-[#1B1A17]'
        }`}
      >
        {value}
      </p>
      <p className="mt-0.5 text-[11px] text-[#5C5850]">{sub}</p>
    </div>
  );
}
