import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  Briefcase,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  FileText,
  FileUp,
  Film,
  GraduationCap,
  Heart,
  HeartPulse,
  Layers,
  LayoutGrid,
  Mail,
  MapPin,
  QrCode,
  ScrollText,
  Share2,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
  Wallet,
} from 'lucide-react';
import { NAKSHATRAS, PLANETS, RASIS } from '../data/constants';
import { mapsSearchUrl, TRANSIT_PARIGARAM_GUIDE } from '../data/parigaram';
import { generateAstrologerReport } from '../engine/astrologer';
import { formatTob12, getPlanetSnapshotForDate } from '../engine/ephemeris';
import {
  getNakshatraLabel,
  getPanchangamForDate,
  getRasiPalanPrediction,
  getSaturnPhaseForRasi,
  getUserPanchangamInsights,
  TRANSIT_EVENTS_2026_2027,
} from '../engine/panchangam';
import { AstroVisualCharts } from './AstroVisualCharts';
import type { JathagamModalMode } from './JathagamModal';
import { PlanetaryTransitVideoStudio } from './PlanetaryTransitVideoStudio';
import { ProAstroMatrices } from './ProAstroMatrices';
import { SolarSystemExplorer } from './SolarSystemExplorer';
import type { AppTab, BirthProfile, CalculatedChart, Language } from '../types/astro';

interface HomeTabProps {
  lang: Language;
  activeChart: CalculatedChart;
  profiles?: BirthProfile[];
  onSelectProfile?: (id: string) => void;
  selectedDateIso: string;
  onChangeDate: (iso: string) => void;
  onNavigateTab: (tab: AppTab) => void;
  onOpenPdfBook: () => void;
  onOpenAiReport?: () => void;
  onOpenParigaram?: () => void;
  onOpenNadi?: () => void;
  onOpenPeopleList?: () => void;
  onOpenFrameworks?: () => void;
  onOpenAcademy?: () => void;
  onOpenContact?: () => void;
  onOpenProfileModal: (mode: JathagamModalMode, profileToEdit?: BirthProfile) => void;
}

const PALAN_HORIZONS: Array<{
  key: 'daily' | 'weekly' | 'monthly' | 'newyear' | 'guru' | 'sani' | 'rahu';
  en: string;
  ta: string;
}> = [
  { key: 'daily', en: 'Daily', ta: 'இன்று' },
  { key: 'weekly', en: 'Weekly', ta: 'வாரம்' },
  { key: 'monthly', en: 'Monthly', ta: 'மாதம்' },
  { key: 'newyear', en: 'Tamil New Year', ta: 'தமிழ்ப் புத்தாண்டு' },
  { key: 'guru', en: 'Guru Peyarchi', ta: 'குருப் பெயர்ச்சி' },
  { key: 'sani', en: 'Sani Peyarchi', ta: 'சனிப் பெயர்ச்சி' },
  { key: 'rahu', en: 'Rahu–Ketu', ta: 'ராகு–கேது' },
];

function shiftDate(iso: string, deltaDays: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return dt.toISOString().slice(0, 10);
}

export function HomeTab({
  lang,
  activeChart,
  profiles,
  onSelectProfile,
  selectedDateIso,
  onChangeDate,
  onNavigateTab,
  onOpenPdfBook,
  onOpenAiReport,
  onOpenParigaram,
  onOpenNadi,
  onOpenPeopleList,
  onOpenFrameworks,
  onOpenAcademy,
  onOpenContact,
  onOpenProfileModal,
}: HomeTabProps) {
  const [selectedRasi, setSelectedRasi] = useState<number>(activeChart.moonRasiIndex);
  useEffect(() => {
    setSelectedRasi(activeChart.moonRasiIndex);
  }, [activeChart.profile.id, activeChart.moonRasiIndex]);
  const [palanHorizon, setPalanHorizon] = useState<'daily' | 'weekly' | 'monthly' | 'newyear' | 'guru' | 'sani' | 'rahu'>('daily');
  const [transitFilter, setTransitFilter] = useState<'all' | 'jupiter' | 'saturn' | 'rahu_ketu' | 'eclipse'>('all');
  const [homeQrTarget, setHomeQrTarget] = useState<'live' | 'shared'>('live');
  const [homeQrDataUrl, setHomeQrDataUrl] = useState<string>('');
  const [copiedUrl, setCopiedUrl] = useState(false);

  const appAccessUrl = useMemo(() => {
    if (homeQrTarget === 'shared') {
      return 'https://ais-pre-7gxcwiar5cffmlzzl26xzh-1053759561613.asia-northeast1.run.app';
    }
    return typeof window !== 'undefined'
      ? window.location.origin + window.location.pathname
      : 'https://ais-pre-7gxcwiar5cffmlzzl26xzh-1053759561613.asia-northeast1.run.app';
  }, [homeQrTarget]);

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(appAccessUrl, {
      width: 220,
      margin: 2,
      color: { dark: '#202124', light: '#FFFFFF' },
    })
      .then((url) => {
        if (!cancelled) setHomeQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setHomeQrDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [appAccessUrl]);

  const panchangam = useMemo(
    () =>
      getPanchangamForDate(selectedDateIso, {
        ayanamsa: activeChart.ayanamsaSystem,
        lat: activeChart.profile.lat,
        lon: activeChart.profile.lon,
        tzOffset: activeChart.profile.tzOffset,
        place: activeChart.profile.place,
      }),
    [
      selectedDateIso,
      activeChart.ayanamsaSystem,
      activeChart.profile.lat,
      activeChart.profile.lon,
      activeChart.profile.tzOffset,
      activeChart.profile.place,
    ]
  );

  const liveSky = useMemo(
    () => getPlanetSnapshotForDate(selectedDateIso, activeChart.ayanamsaSystem),
    [selectedDateIso, activeChart.ayanamsaSystem]
  );
  const liveSaturnRasi = liveSky.planets.find((p) => p.key === 'saturn')?.rasiIndex ?? 11;

  const userInsights = useMemo(() => getUserPanchangamInsights(panchangam, activeChart), [panchangam, activeChart]);
  const report = useMemo(() => generateAstrologerReport(activeChart), [activeChart]);
  const rasiPalan = useMemo(
    () => getRasiPalanPrediction(selectedRasi, palanHorizon, selectedDateIso),
    [selectedRasi, palanHorizon, selectedDateIso]
  );

  const saturnNow = getSaturnPhaseForRasi(activeChart.moonRasiIndex, liveSaturnRasi);
  const isChandrashtamamForProfile = panchangam.chandrashtamamRasi === activeChart.moonRasiIndex;

  const filteredTransits = TRANSIT_EVENTS_2026_2027.filter(
    (t) => transitFilter === 'all' || t.planet === transitFilter
  );

  const handleWhatsAppShare = () => {
    const text =
      lang === 'ta'
        ? `வேலாயுதம் ஆஸ்ட்ரோ பஞ்சாங்கம் (${selectedDateIso}) — ${panchangam.tamilYearTa}, ${panchangam.tamilMonthTa} ${panchangam.tamilDay}. திதி: ${panchangam.tithiTa}, நட்சத்திரம்: ${getNakshatraLabel(panchangam.nakshatraIndex, 'ta')}, நல்ல நேரம்: ${panchangam.nallaNeramMorning}, ராகு காலம்: ${panchangam.rahuKalam}.`
        : `Velayutham Astro Panchangam (${selectedDateIso}) — ${panchangam.tamilYearEn}, ${panchangam.tamilMonthEn} ${panchangam.tamilDay}. Tithi: ${panchangam.tithiEn}, Star: ${getNakshatraLabel(panchangam.nakshatraIndex, 'en')}, Nalla Neram: ${panchangam.nallaNeramMorning}, Rahu Kalam: ${panchangam.rahuKalam}.`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-8 pb-10">
      {/* Stage 1: Clean Google-Style Top Bar & 7-Step Professional Astrology Sequence */}
      <section className="bg-white border border-[#E6E1D7] rounded-3xl px-5 py-4 space-y-3.5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5C5850] min-w-0">
            {profiles && profiles.length > 0 && onSelectProfile ? (
              <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full sm:w-auto min-w-0">
                <label htmlFor="home-profile-select" className="font-semibold text-[#9A6719] whitespace-nowrap shrink-0">
                  {lang === 'ta' ? 'ஜாதகர்:' : 'Horoscope Profile:'}
                </label>
                <select
                  id="home-profile-select"
                  value={activeChart.profile.id}
                  onChange={(e) => onSelectProfile(e.target.value)}
                  className="min-h-[38px] min-w-0 w-full sm:w-auto max-w-full px-3 text-xs font-semibold bg-[#FAF9F6] border border-[#D3CCBE] rounded-full text-[#1B1A17] truncate"
                >
                  {profiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.dob} · {formatTob12(p.tob)} · {p.place})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <span className="font-semibold text-[#1B1A17]">{activeChart.profile.name}</span>
            )}
            <span className="font-mono tabular-nums text-[11px] max-w-full truncate">
              {activeChart.profile.dob} · {formatTob12(activeChart.profile.tob)} · {activeChart.profile.place}
            </span>
            <span className="text-[11px]">
              {lang === 'ta'
                ? `${RASIS[activeChart.moonRasiIndex].ta} · ${NAKSHATRAS[activeChart.moonNakshatraIndex].ta} (${activeChart.moonPada})`
                : `${RASIS[activeChart.moonRasiIndex].en} · ${NAKSHATRAS[activeChart.moonNakshatraIndex].en} P${activeChart.moonPada}`}
              {activeChart.profile.gothram ? ` · ${activeChart.profile.gothram}` : ''}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenProfileModal('edit', activeChart.profile)}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-full border border-[#D3CCBE] bg-[#FAF9F6] text-[#1B1A17] hover:bg-[#F3F0EA] whitespace-nowrap"
            >
              {lang === 'ta' ? 'விவரம் திருத்து' : 'Edit Profile'}
            </button>
            <button
              type="button"
              onClick={() => onOpenProfileModal('template', activeChart.profile)}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-full border border-[#9A6719]/40 bg-[#9A6719]/8 text-[#9A6719] hover:bg-[#9A6719]/15 inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              {lang === 'ta' ? 'திருமணப் படிவம்' : 'Matrimony Template'}
            </button>
          </div>
        </div>

        {/* 7-Stage Professional Astrologer Consultation Sequence Bar */}
        <div className="pt-3 border-t border-[#EFECE4] flex items-center gap-2 overflow-x-auto no-scrollbar">
          {[
            {
              step: '01',
              en: 'Birth & Chart',
              ta: 'ஜாதகம் & கட்டம்',
              onClick: () => onNavigateTab('jathagam'),
            },
            {
              step: '02',
              en: 'Daily Panchangam',
              ta: 'இன்றைய பஞ்சாங்கம்',
              onClick: () => onNavigateTab('calendar'),
            },
            {
              step: '03',
              en: '6 Domains & Voice/Video',
              ta: 'வாழ்க்கைப் பலன் & வீடியோ',
              onClick: () => onOpenAiReport?.(),
            },
            {
              step: '04',
              en: '10 Porutham Match',
              ta: '10 பொருத்தம்',
              onClick: () => onNavigateTab('porutham'),
            },
            {
              step: '05',
              en: 'Parigaram & Temples',
              ta: 'பரிகாரம் & கோயில்கள்',
              onClick: () => onOpenParigaram?.(),
            },
            {
              step: '06',
              en: 'Frameworks (Img & Video)',
              ta: 'ஜாதக முறைகள் (படம் & வீடியோ)',
              onClick: () => onOpenFrameworks?.(),
            },
            {
              step: '07',
              en: 'Mail, Social & QR',
              ta: 'மின்னஞ்சல் & QR',
              onClick: () => onOpenContact?.(),
            },
          ].map((item) => (
            <button
              type="button"
              key={item.step}
              onClick={item.onClick}
              className="px-3 py-1.5 rounded-full border border-[#E6E1D7] bg-[#FAF9F6] hover:bg-white hover:border-[#9E2A2B] text-xs font-medium text-[#1B1A17] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            >
              <span className="font-mono text-[10px] font-semibold text-[#9E2A2B]">{item.step}</span>
              <span>{lang === 'ta' ? item.ta : item.en}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Stage 2: Google-Clean Consultation Desk Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-white border border-[#E6E1D7] rounded-3xl p-6 sm:p-8">
        <div className="lg:col-span-8 flex flex-col justify-between py-1">
          <div>
            <p className="text-xs font-semibold text-[#9A6719]">
              {activeChart.profile.name}
              {' · '}
              {lang === 'ta' ? report.headlineTa : report.headlineEn}
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[#1B1A17] leading-[1.12] [text-wrap:balance]">
              {lang === 'ta'
                ? 'ஜோதிடர் பார்வையில் உங்கள் முழு வாழ்க்கை ஜாதகம்'
                : 'Your Complete Life Horoscope & Kathagam Desk'}
            </h1>
            <p className="mt-4 text-base text-[#5C5850] leading-relaxed max-w-2xl">
              {lang === 'ta' ? report.summaryTa : report.summaryEn}
            </p>
          </div>

          <div className="mt-6 space-y-3">
            {/* Primary Rounded Google-Style Action Row */}
            <div className="flex flex-wrap items-center gap-2.5">
              {onOpenAiReport && (
                <button
                  type="button"
                  onClick={onOpenAiReport}
                  className="px-5 py-2.5 text-sm font-medium bg-[#9E2A2B] text-white rounded-full hover:bg-[#7D1E1F] transition-colors inline-flex items-center gap-2 whitespace-nowrap min-h-[44px]"
                >
                  <Film className="w-4 h-4" />
                  {lang === 'ta' ? 'அறிக்கை, குரல் & வீடியோ' : 'Report, Voice & Video'}
                </button>
              )}
              <button
                type="button"
                onClick={onOpenPdfBook}
                className={`px-4 py-2.5 text-sm font-medium rounded-full transition-colors inline-flex items-center gap-2 whitespace-nowrap min-h-[44px] ${
                  onOpenAiReport
                    ? 'text-[#1B1A17] bg-[#FAF9F6] border border-[#D3CCBE] hover:bg-[#F3F0EA]'
                    : 'bg-[#9E2A2B] text-white hover:bg-[#7D1E1F]'
                }`}
              >
                <FileText className="w-4 h-4 text-[#9E2A2B]" />
                {lang === 'ta' ? 'PDF புத்தகம்' : 'Birth Chart PDF'}
              </button>
              <button
                type="button"
                onClick={() => onOpenProfileModal('upload')}
                className="px-4 py-2.5 text-sm font-medium text-[#1B1A17] bg-[#FAF9F6] border border-[#D3CCBE] rounded-full hover:bg-[#F3F0EA] transition-colors inline-flex items-center gap-2 whitespace-nowrap min-h-[44px]"
              >
                <FileUp className="w-4 h-4 text-[#9A6719]" />
                {lang === 'ta' ? 'ஜாதகம் பதிவேற்று' : 'Upload Jathagam'}
              </button>
            </div>

            {/* Quick Navigation Links */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs font-semibold text-[#5C5850]">
              <button
                type="button"
                onClick={() => onNavigateTab('jathagam')}
                className="hover:text-[#9E2A2B] transition-colors whitespace-nowrap"
              >
                {lang === 'ta' ? 'தமிழ் ஜாதகக் கட்டம் & 80 ஆண்டு திசை →' : 'Tamil Katam & Timeline Charts →'}
              </button>
              {onOpenPeopleList && (
                <button
                  type="button"
                  onClick={onOpenPeopleList}
                  className="inline-flex items-center gap-1 hover:text-[#1F6B48] transition-colors whitespace-nowrap"
                >
                  <Users className="w-3.5 h-3.5 text-[#1F6B48]" />
                  {lang === 'ta' ? 'நபர்கள் பட்டியல்' : 'Saved People Directory'}
                </button>
              )}
              {onOpenFrameworks && (
                <button
                  type="button"
                  onClick={onOpenFrameworks}
                  className="inline-flex items-center gap-1 hover:text-[#9E2A2B] transition-colors whitespace-nowrap"
                >
                  <Layers className="w-3.5 h-3.5 text-[#9E2A2B]" />
                  {lang === 'ta' ? 'ஜாதக முறைகள் (படம் & வீடியோ)' : 'Frameworks Image & Video Guide'}
                </button>
              )}
              {onOpenNadi && (
                <button
                  type="button"
                  onClick={onOpenNadi}
                  className="inline-flex items-center gap-1 hover:text-[#9A6719] transition-colors whitespace-nowrap"
                >
                  <ScrollText className="w-3.5 h-3.5 text-[#9A6719]" />
                  {lang === 'ta' ? 'நாடி ஜோதிடம்' : 'Nadi Josiyam'}
                </button>
              )}
              {onOpenAcademy && (
                <button
                  type="button"
                  onClick={onOpenAcademy}
                  className="inline-flex items-center gap-1 hover:text-[#9A6719] transition-colors whitespace-nowrap"
                >
                  <GraduationCap className="w-3.5 h-3.5 text-[#9A6719]" />
                  {lang === 'ta' ? 'நூல்கள், வழிகாட்டி & அகாடமி' : 'Famous Books, Study Guide & Institutes'}
                </button>
              )}
              <button
                type="button"
                onClick={() => onNavigateTab('porutham')}
                className="hover:text-[#9E2A2B] transition-colors whitespace-nowrap"
              >
                {lang === 'ta' ? '10 பொருத்தம் & பெயர் பொருத்தம் →' : '10 Porutham & Name Match →'}
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 relative rounded-2xl overflow-hidden bg-[#EAE5DC] min-h-[250px] border border-[#E6E1D7]">
          <img
            src="/src/assets/images/hero_observatory_1798628285236.jpg"
            alt={lang === 'ta' ? 'தென்னிந்திய வானியல் சூரிய கடிகாரம்' : 'South Indian astronomical sundial and brass armillary sphere'}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1B1A17]/85 via-[#1B1A17]/30 to-transparent flex flex-col justify-end p-5">
            <p className="text-[11px] font-mono tabular-nums text-[#F3E9D7]">
              {lang === 'ta'
                ? `${panchangam.tamilMonthTa} ${panchangam.tamilDay} · ${panchangam.tithiTa}`
                : `${panchangam.tamilMonthEn} ${panchangam.tamilDay} · ${panchangam.tithiEn}`}
            </p>
            <p className="mt-1 text-lg font-display font-semibold text-white">
              {lang === 'ta' ? saturnNow.tagTa : saturnNow.tagEn}
            </p>
            <p className="text-xs text-white/80 mt-0.5">
              {lang === 'ta' ? report.activeTransitNoteTa : report.activeTransitNoteEn}
            </p>
          </div>
        </div>
      </section>

      {isChandrashtamamForProfile && (
        <section className="border border-[#9E2A2B]/30 bg-[#9E2A2B]/[0.04] rounded-2xl px-5 py-4">
          <p className="text-sm font-semibold text-[#9E2A2B]">
            {lang === 'ta' ? 'இன்று சந்திராஷ்டமம் — கவனம் தேவை' : 'Chandrashtamam Caution Today'}
          </p>
          <p className="text-sm text-[#5C5850]">
            {lang === 'ta'
              ? `${RASIS[activeChart.moonRasiIndex].ta} ராசிக்கு இன்று சந்திராஷ்டமம். முக்கிய புதிய ஒப்பந்தங்களைத் தவிர்த்து அமைதியாகச் செயல்படவும்.`
              : `Today is Chandrashtamam for ${RASIS[activeChart.moonRasiIndex].en} Moon. Defer major new contracts and stay calm.`}
          </p>
        </section>
      )}

      {/* Stage 3: Daily Panchangam Sheet (Authentic First Check After Birth Data) */}
      <section className="bg-white border border-[#E6E1D7] rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#E6E1D7]">
          <div>
            <p className="text-[11px] font-mono font-semibold text-[#9A6719]">
              {lang === 'ta' ? 'படி 02 · இன்றைய கால நிலை & தாரா பலன்' : 'STEP 02 · DAILY ALMANAC & TARABALA CONTEXT'}
            </p>
            <h2 className="mt-0.5 font-display text-2xl sm:text-3xl font-semibold text-[#1B1A17]">
              {lang === 'ta' ? 'தமிழ் நாள்காட்டி மற்றும் பஞ்சாங்கம்' : 'Tamil Daily Calendar & Panchangam'}
            </h2>
            <p className="mt-1 text-sm text-[#5C5850]">
              {lang === 'ta' ? panchangam.gregorianLabelTa : panchangam.gregorianLabelEn}
              {' · '}
              {lang === 'ta' ? panchangam.tamilYearTa : panchangam.tamilYearEn}
              {' · '}
              <span className="font-semibold text-[#9A6719]">
                {panchangam.ayanamsaSystem === 'vakya'
                  ? lang === 'ta' ? 'தமிழ் வாக்கியம்' : 'Tamil Vakya'
                  : lang === 'ta' ? 'திருக்கணிதம்' : 'Thirukkanitha'}
              </span>
              {' · '}
              {panchangam.locationPlace || activeChart.profile.place}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onChangeDate(shiftDate(selectedDateIso, -1))}
              className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-full border border-[#E6E1D7] hover:bg-[#F3F0EA]"
              aria-label="Previous day"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <input
              type="date"
              value={selectedDateIso}
              onChange={(e) => e.target.value && onChangeDate(e.target.value)}
              className="min-h-[42px] px-3.5 text-sm font-mono tabular-nums border border-[#E6E1D7] rounded-full bg-[#FAF9F6]"
            />
            <button
              type="button"
              onClick={() => onChangeDate(shiftDate(selectedDateIso, 1))}
              className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-full border border-[#E6E1D7] hover:bg-[#F3F0EA]"
              aria-label="Next day"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleWhatsAppShare}
              className="min-h-[42px] px-4 inline-flex items-center gap-2 text-xs font-medium border border-[#E6E1D7] rounded-full hover:bg-[#F3F0EA]"
            >
              <Share2 className="w-3.5 h-3.5" />
              {lang === 'ta' ? 'பகிர்க' : 'Share'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
          <div className="lg:col-span-4 bg-[#FAF9F6] border border-[#E6E1D7] rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <p className="text-xs text-[#9E2A2B] font-medium">
                {lang === 'ta' ? panchangam.tamilMonthTa : panchangam.tamilMonthEn}
              </p>
              <div className="mt-1 flex items-baseline gap-3">
                <span className="font-mono tabular-nums text-6xl font-semibold text-[#1B1A17] leading-none">
                  {panchangam.tamilDay}
                </span>
                <span className="text-sm text-[#5C5850]">
                  {lang === 'ta' ? panchangam.pakshaTa : panchangam.pakshaEn}
                </span>
              </div>
              {panchangam.muhurthamType && (
                <p className="mt-3 text-xs font-semibold text-[#1F6B48]">
                  {lang === 'ta' ? 'சுப முகூர்த்த நாள்' : 'Subha Muhurtham Day'}
                </p>
              )}
            </div>
            {panchangam.festivals.length > 0 && (
              <div className="mt-5 pt-4 border-t border-[#E6E1D7] space-y-1">
                {panchangam.festivals.map((f, i) => (
                  <p key={i} className="text-sm font-semibold text-[#9E2A2B]">
                    {lang === 'ta' ? f.ta : f.en}
                  </p>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-5">
            <MetricBlock label={lang === 'ta' ? 'திதி' : 'Tithi'} value={lang === 'ta' ? panchangam.tithiTa : panchangam.tithiEn} />
            <MetricBlock label={lang === 'ta' ? 'நட்சத்திரம்' : 'Nakshatra'} value={getNakshatraLabel(panchangam.nakshatraIndex, lang === 'ta' ? 'ta' : 'en')} />
            <MetricBlock label={lang === 'ta' ? 'யோகம்' : 'Yogam'} value={lang === 'ta' ? panchangam.yogamTa : panchangam.yogamEn} />
            <MetricBlock label={lang === 'ta' ? 'நல்ல நேரம் (காலை)' : 'Nalla Neram (AM)'} value={panchangam.nallaNeramMorning} mono accent="sage" />
            <MetricBlock label={lang === 'ta' ? 'ராகு காலம்' : 'Rahu Kalam'} value={panchangam.rahuKalam} mono accent="vermilion" />
            <MetricBlock label={lang === 'ta' ? 'சூரிய உதயம் / அஸ்தமனம்' : 'Sunrise / Sunset'} value={`${panchangam.sunrise} / ${panchangam.sunset}`} mono />
            <MetricBlock label={lang === 'ta' ? 'உங்கள் தாரா பலன்' : 'Your Tarabala'} value={lang === 'ta' ? `${userInsights.taraTa} (${userInsights.taraNumber}/9)` : `${userInsights.taraEn} (${userInsights.taraNumber}/9)`} accent={userInsights.taraGood ? 'sage' : 'vermilion'} />
            <MetricBlock label={lang === 'ta' ? 'சந்திர பலன்' : 'Chandrabala'} value={lang === 'ta' ? `ராசி ${userInsights.chandrabalaHouse}-ம் இடம்` : `House ${userInsights.chandrabalaHouse}`} accent={userInsights.chandrabalaGood ? 'sage' : undefined} />
            <MetricBlock label={lang === 'ta' ? 'சந்திராஷ்டமம்' : 'Chandrashtamam'} value={lang === 'ta' ? RASIS[panchangam.chandrashtamamRasi].ta : RASIS[panchangam.chandrashtamamRasi].en} accent="vermilion" />
          </div>
        </div>

        <div className="mt-7 pt-5 border-t border-[#E6E1D7]">
          <div className="flex items-center gap-2 mb-3">
            <Sun className="w-4 h-4 text-[#9A6719]" />
            <h3 className="text-sm font-semibold text-[#1B1A17]">
              {lang === 'ta' ? 'கௌரி நல்ல நேரம்' : 'Gowri Panchangam Slots'}
            </h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
            {panchangam.gowriSlots.map((slot, idx) => (
              <div
                key={idx}
                className={`p-2 rounded-xl border text-xs ${
                  slot.auspicious ? 'border-[#1F6B48]/25 bg-[#1F6B48]/[0.05]' : 'border-[#E6E1D7] bg-[#FAF9F6]'
                }`}
              >
                <p className="font-mono tabular-nums text-[10px] text-[#5C5850]">{slot.time}</p>
                <p className={`mt-0.5 font-semibold ${slot.auspicious ? 'text-[#1F6B48]' : 'text-[#7B766C]'}`}>
                  {lang === 'ta' ? slot.nameTa : slot.nameEn}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Astrologer Key Findings Strip (Strengths, Watch Areas, Active Yogas) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E6E1D7] rounded-2xl p-5 space-y-2">
          <p className="text-xs font-medium text-[#1F6B48]">
            {lang === 'ta' ? 'ஜாதகத்தின் முக்கிய பலங்கள்' : 'Primary Strengths'}
          </p>
          <ul className="space-y-1.5 text-xs text-[#5C5850] leading-relaxed">
            {(lang === 'ta' ? report.strengthsTa : report.strengthsEn).map((s, i) => (
              <li key={i}>• {s}</li>
            ))}
          </ul>
        </div>

        <div className="bg-white border border-[#E6E1D7] rounded-2xl p-5 space-y-2">
          <p className="text-xs font-medium text-[#9A6719]">
            {lang === 'ta' ? 'கண்டறியப்பட்ட யோகங்கள்' : 'Active Classical Yogas'}
          </p>
          <div className="space-y-1.5">
            {report.yogas.slice(0, 3).map((y) => (
              <p key={y.id} className="text-xs text-[#1B1A17]">
                <strong className="font-semibold">{lang === 'ta' ? y.nameTa : y.nameEn}</strong>
                <span className="text-[#7B766C]"> — {(lang === 'ta' ? y.descTa : y.descEn).slice(0, 72)}...</span>
              </p>
            ))}
          </div>
        </div>

        <div className="bg-white border border-[#E6E1D7] rounded-2xl p-5 space-y-2">
          <p className="text-xs font-medium text-[#9E2A2B]">
            {lang === 'ta' ? 'கவனம் & பரிகாரப் பரிந்துரை' : 'Mindful Focus & Remedies'}
          </p>
          <ul className="space-y-1.5 text-xs text-[#5C5850] leading-relaxed">
            {(lang === 'ta' ? report.watchAreasTa : report.watchAreasEn).map((s, i) => (
              <li key={i}>• {s}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Life Horoscope 6-Domain Predictions */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1B1A17]">
              {lang === 'ta' ? 'வாழ்க்கை ஜாதகப் பலன்கள் (6 முக்கிய துறைகள்)' : 'Life Horoscope Domain Predictions'}
            </h2>
            <p className="text-xs text-[#7B766C] mt-1">
              {lang === 'ta'
                ? `${activeChart.profile.name} ஜாதகத்தின் லக்னாதிபதி, பாவ அதிபதிகள் மற்றும் பரல்களின் அடிப்படையில்.`
                : `Computed directly from ${activeChart.profile.name}’s House Lords, Ashtakavarga Bindus, and Dasa timing.`}
            </p>
          </div>
          {onOpenAiReport && (
            <button
              type="button"
              onClick={onOpenAiReport}
              className="self-start sm:self-auto px-4 py-2 rounded-full border border-[#9E2A2B]/30 bg-[#9E2A2B]/8 text-[#9E2A2B] hover:bg-[#9E2A2B]/14 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {lang === 'ta' ? 'முழு கட்டகப் பலன், குரல் & வீடியோ →' : 'Open Full Kathagam Report + Voice & Video →'}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          <LifeDomainCard
            Icon={Briefcase}
            accent="#1B1A17"
            title={lang === 'ta' ? 'தொழில் & பதவி' : 'Career & Authority'}
            body={lang === 'ta' ? report.lifeDomains.careerTa : report.lifeDomains.careerEn}
          />
          <LifeDomainCard
            Icon={Wallet}
            accent="#1F6B48"
            title={lang === 'ta' ? 'பொருளாதாரம் & தன வரவு' : 'Wealth & Cashflow'}
            body={lang === 'ta' ? report.lifeDomains.wealthTa : report.lifeDomains.wealthEn}
          />
          <LifeDomainCard
            Icon={Heart}
            accent="#9E2A2B"
            title={lang === 'ta' ? 'திருமணம் & குடும்பம்' : 'Marriage & Family'}
            body={lang === 'ta' ? report.lifeDomains.marriageTa : report.lifeDomains.marriageEn}
          />
          <LifeDomainCard
            Icon={HeartPulse}
            accent="#9A6719"
            title={lang === 'ta' ? 'ஆரோக்கியம் & ஆற்றல்' : 'Health & Vitality'}
            body={lang === 'ta' ? report.lifeDomains.healthTa : report.lifeDomains.healthEn}
          />
          <LifeDomainCard
            Icon={GraduationCap}
            accent="#36454F"
            title={lang === 'ta' ? 'சொத்து, வாகனம் & கல்வி' : 'Property, Vehicles & Education'}
            body={lang === 'ta' ? report.lifeDomains.propertyEducationTa : report.lifeDomains.propertyEducationEn}
          />
          <LifeDomainCard
            Icon={ShieldCheck}
            accent="#1F6B48"
            title={lang === 'ta' ? 'தசா–பெயர்ச்சி & பரிகாரம்' : 'Dasa, Transits & Remedies'}
            body={lang === 'ta' ? report.lifeDomains.remediesActionPlanTa.join(' ') : report.lifeDomains.remediesActionPlanEn.join(' ')}
          />
        </div>
      </section>

      {/* Visual Astro Charts (Life Radar, Elemental Donut & 9-Planet Strength Index) */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1B1A17]">
              {lang === 'ta' ? 'கிரக பலம் & வாழ்க்கை வரைபடங்கள்' : 'Visual Chart Analytics'}
            </h2>
            <p className="text-xs text-[#7B766C] mt-1">
              {lang === 'ta'
                ? 'வாழ்க்கை அம்சங்கள், பஞ்சபூத சமநிலை மற்றும் நவக்கிரக பலத்தின் நேரடி வரைபடம்.'
                : 'Live 6-aspect life radar, elemental distribution, and 9-planet strength bars.'}
            </p>
          </div>
          {onOpenAiReport && (
            <button
              type="button"
              onClick={onOpenAiReport}
              className="self-start sm:self-auto px-4 py-2 rounded-full border border-[#9A6719]/40 bg-[#9A6719]/10 text-[#9A6719] hover:bg-[#9A6719]/18 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap min-h-[38px]"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {lang === 'ta' ? 'Excel / DOC / PDF / Video அறிக்கை' : 'Excel / DOC / PDF / Video'}
            </button>
          )}
        </div>
        <AstroVisualCharts chart={activeChart} lang={lang} />
        <ProAstroMatrices chart={activeChart} lang={lang} />
      </section>

      {/* Centerpiece: Interactive Click & View Solar System Explorer */}
      <SolarSystemExplorer
        chart={activeChart}
        lang={lang}
        onOpenPdfBook={onOpenPdfBook}
        compact
      />

      {/* Animated Planetary Transitions (Peyarchi) Explainer Video Studio */}
      <PlanetaryTransitVideoStudio
        chart={activeChart}
        lang={lang}
        onOpenParigaram={onOpenParigaram}
      />

      {/* Rasi Palan Hub */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1B1A17]">
              {lang === 'ta' ? 'கட்டகம் & ராசி பலன் மையம்' : 'Kathagam & Tamil Rasi Palan Hub'}
            </h2>
            <p className="text-xs text-[#7B766C] mt-0.5">
              {lang === 'ta'
                ? `${activeChart.profile.name} ஜென்ம ராசி: ${RASIS[activeChart.moonRasiIndex].ta}`
                : `${activeChart.profile.name}’s Janma Rasi: ${RASIS[activeChart.moonRasiIndex].en}`}
            </p>
          </div>
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-1">
            {PALAN_HORIZONS.map((h) => (
              <button
                type="button"
                key={h.key}
                onClick={() => setPalanHorizon(h.key)}
                className={`px-3.5 py-2 text-xs font-medium rounded-full whitespace-nowrap shrink-0 min-h-[38px] ${
                  palanHorizon === h.key ? 'bg-[#1B1A17] text-white' : 'text-[#5C5850] hover:bg-[#F3F0EA]'
                }`}
              >
                {lang === 'ta' ? h.ta : h.en}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-12 gap-2">
          {RASIS.map((r) => (
            <button
              type="button"
              key={r.index}
              onClick={() => setSelectedRasi(r.index)}
              className={`px-2 py-2.5 rounded-xl border text-center min-h-[46px] ${
                r.index === selectedRasi ? 'border-[#9E2A2B] bg-[#9E2A2B] text-white' : 'border-[#E6E1D7] bg-white hover:bg-[#F3F0EA]'
              }`}
            >
              <span className="block text-xs font-semibold truncate">{lang === 'ta' ? r.ta : r.sanskrit}</span>
            </button>
          ))}
        </div>

        <div className="bg-white border border-[#E6E1D7] rounded-3xl p-6 flex flex-col md:flex-row justify-between gap-6">
          <p className="text-sm sm:text-base text-[#1B1A17] leading-relaxed flex-1">
            {lang === 'ta' ? rasiPalan.ta : rasiPalan.en}
          </p>
          <div className="flex md:flex-col gap-5 md:gap-2 text-xs shrink-0 md:border-l md:border-[#E6E1D7] md:pl-6">
            <span><strong className="text-[#7B766C]">{lang === 'ta' ? 'நிறம்:' : 'Colour:'}</strong> {lang === 'ta' ? RASIS[selectedRasi].colorTa : RASIS[selectedRasi].colorEn}</span>
            <span><strong className="text-[#7B766C]">{lang === 'ta' ? 'எண்:' : 'No:'}</strong> {RASIS[selectedRasi].luckyNumber}</span>
            <span><strong className="text-[#7B766C]">{lang === 'ta' ? 'திசை:' : 'Dir:'}</strong> {lang === 'ta' ? RASIS[selectedRasi].directionTa : RASIS[selectedRasi].directionEn}</span>
          </div>
        </div>
      </section>

      {/* 2026-2027 Planetary Transits */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1B1A17]">
              {lang === 'ta' ? '2026–2027 கிரகப் பெயர்ச்சி அட்டவணை' : '2026–2027 Planetary Transits & Eclipses'}
            </h2>
            <p className="text-xs text-[#7B766C] mt-1">
              {lang === 'ta'
                ? `உங்கள் ராசி (${RASIS[activeChart.moonRasiIndex].ta}) மற்றும் அதிபதி (${PLANETS[report.lagnaLordKey].tamilName}) அடிப்படையில்.`
                : `Calibrated for ${RASIS[activeChart.moonRasiIndex].en} Moon · Lagna Lord ${PLANETS[report.lagnaLordKey].en}.`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              {([
                ['all', 'All', 'அனைத்தும்'],
                ['jupiter', 'Guru', 'குரு'],
                ['saturn', 'Sani', 'சனி'],
                ['rahu_ketu', 'Rahu–Ketu', 'ராகு–கேது'],
                ['eclipse', 'Eclipses', 'கிரகணம்'],
              ] as const).map(([key, en, ta]) => (
                <button
                  type="button"
                  key={key}
                  onClick={() => setTransitFilter(key)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-full whitespace-nowrap min-h-[38px] ${
                    transitFilter === key ? 'bg-[#1B1A17] text-white' : 'text-[#5C5850] hover:bg-[#F3F0EA]'
                  }`}
                >
                  {lang === 'ta' ? ta : en}
                </button>
              ))}
            </div>
            {onOpenParigaram && (
              <button
                type="button"
                onClick={onOpenParigaram}
                className="px-4 py-2 text-xs font-semibold rounded-full border border-[#9E2A2B]/30 bg-[#9E2A2B]/10 text-[#9E2A2B] hover:bg-[#9E2A2B]/16 inline-flex items-center gap-1.5 whitespace-nowrap min-h-[38px]"
              >
                <MapPin className="w-3.5 h-3.5" />
                {lang === 'ta' ? 'முழுப் பரிகாரம் & Google Maps' : 'All Parigaram & Maps'}
              </button>
            )}
          </div>
        </div>

        <div className="bg-white border border-[#E6E1D7] rounded-2xl overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[760px]">
            <thead>
              <tr className="border-b border-[#E6E1D7] text-xs font-medium text-[#7B766C] bg-[#FAF9F6]">
                <th className="py-3 px-5">{lang === 'ta' ? 'தேதி' : 'Date (IST)'}</th>
                <th className="py-3 px-4">{lang === 'ta' ? 'நிகழ்வு' : 'Transit Event'}</th>
                <th className="py-3 px-4">{lang === 'ta' ? 'பலன்' : 'Astrologer Note'}</th>
                <th className="py-3 px-4">{lang === 'ta' ? 'ராசி இடம்' : 'From Moon'}</th>
                <th className="py-3 px-5 text-right">{lang === 'ta' ? 'பரிகாரத் தலம்' : 'Temple Map'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE4]">
              {filteredTransits.map((t) => {
                const h = t.toRasi !== undefined ? ((t.toRasi - activeChart.moonRasiIndex + 12) % 12) + 1 : null;
                const topPlace = TRANSIT_PARIGARAM_GUIDE[t.id]?.places[0];
                return (
                  <tr key={t.id}>
                    <td className="py-3 px-5 font-mono tabular-nums text-xs whitespace-nowrap">
                      <span className="block font-medium">{t.dateIso}</span>
                      <span className="text-[#7B766C]">{t.timeIst}</span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-[#1B1A17]">{lang === 'ta' ? t.titleTa : t.titleEn}</td>
                    <td className="py-3 px-4 text-[#5C5850] text-xs max-w-md">{lang === 'ta' ? t.detailTa : t.detailEn}</td>
                    <td className="py-3 px-4 font-mono tabular-nums text-xs font-semibold whitespace-nowrap">
                      {h ? (lang === 'ta' ? `${h}-ம் இடம்` : `House ${h}`) : '—'}
                    </td>
                    <td className="py-3 px-5 text-right whitespace-nowrap">
                      {topPlace ? (
                        <a
                          href={mapsSearchUrl(topPlace.mapsQuery)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#D3CCBE] bg-[#FAF9F6] hover:bg-[#F3F0EA] text-[11px] font-semibold text-[#1B1A17]"
                        >
                          <ExternalLink className="w-3 h-3 text-[#9E2A2B]" />
                          {lang === 'ta' ? topPlace.townTa.split(',')[0] : topPlace.townEn.split(',')[0]}
                        </a>
                      ) : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Stage 7: Scan QR Code to Access App URL + Direct Mail & Social */}
      <section className="bg-white border border-[#E6E1D7] rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-3 flex-1 min-w-0">
          <p className="text-[11px] font-mono font-semibold text-[#1A73E8]">
            {lang === 'ta' ? 'படி 07 · QR குறியீடு மூலம் நேரடி அணுகல் & தொடர்பு' : 'STEP 07 · SCAN QR FOR INSTANT MOBILE ACCESS & SUPPORT'}
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#1B1A17]">
            {lang === 'ta'
              ? 'பயன்பாட்டு இணைப்பு QR குறியீடு & நேரடி ஆலோசனை'
              : 'Scan QR Code to Open App URL on Any Phone'}
          </h2>
          <p className="text-xs sm:text-sm text-[#5C5850] leading-relaxed">
            {lang === 'ta'
              ? 'உங்கள் மொபைல் கேமரா மூலம் கீழேயுள்ள QR குறியீட்டை ஸ்கேன் செய்து வேலாயுதம் ஆஸ்ட்ரோ இணையதளத்தை உடனே திறக்கலாம்.'
              : 'Point any smartphone camera at this QR code to open Velayutham Astro instantly on mobile or share your chart consultation access.'}
          </p>

          {/* Toggle Live URL vs Shared Public URL */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setHomeQrTarget('live')}
              className={`min-h-[36px] px-3.5 rounded-full text-xs font-semibold border transition-colors ${
                homeQrTarget === 'live'
                  ? 'bg-[#E8F0FE] border-[#1A73E8] text-[#1967D2]'
                  : 'bg-[#FAF9F6] border-[#D3CCBE] text-[#5C5850]'
              }`}
            >
              {lang === 'ta' ? 'தற்போதைய URL QR' : 'Current Live URL'}
            </button>
            <button
              type="button"
              onClick={() => setHomeQrTarget('shared')}
              className={`min-h-[36px] px-3.5 rounded-full text-xs font-semibold border transition-colors ${
                homeQrTarget === 'shared'
                  ? 'bg-[#E8F0FE] border-[#1A73E8] text-[#1967D2]'
                  : 'bg-[#FAF9F6] border-[#D3CCBE] text-[#5C5850]'
              }`}
            >
              {lang === 'ta' ? 'பகிர்வு URL QR' : 'Shared App URL'}
            </button>
          </div>

          <p className="text-[11px] font-mono text-[#5C5850] bg-[#FAF9F6] border border-[#E6E1D7] rounded-xl px-3 py-2 truncate">
            {appAccessUrl}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard?.writeText(appAccessUrl);
                setCopiedUrl(true);
                setTimeout(() => setCopiedUrl(false), 1800);
              }}
              className="min-h-[40px] px-4 rounded-full bg-[#1A73E8] hover:bg-[#1557B0] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedUrl ? (lang === 'ta' ? 'நகலெடுக்கப்பட்டது' : 'URL Copied!') : (lang === 'ta' ? 'URL நகலெடு' : 'Copy App URL')}
            </button>

            {homeQrDataUrl && (
              <a
                href={homeQrDataUrl}
                download="Velayutham_Astro_App_QR.png"
                className="min-h-[40px] px-4 rounded-full border border-[#D3CCBE] bg-[#FAF9F6] hover:bg-[#F3F0EA] text-xs font-semibold text-[#1B1A17] inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5 text-[#1A73E8]" />
                {lang === 'ta' ? 'QR PNG சேமி' : 'Download QR'}
              </a>
            )}

            <a
              href={`mailto:vkarthickmail0712@gmail.com?subject=${encodeURIComponent(`Jathagam Consultation: ${activeChart.profile.name}`)}`}
              className="min-h-[40px] px-4 rounded-full border border-[#D3CCBE] bg-[#FAF9F6] hover:bg-[#F3F0EA] text-xs font-semibold text-[#1B1A17] inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Mail className="w-3.5 h-3.5 text-[#1A73E8]" />
              {lang === 'ta' ? 'நேரடி Email' : 'Direct Email'}
            </a>

            {onOpenContact && (
              <button
                type="button"
                onClick={onOpenContact}
                className="min-h-[40px] px-4 rounded-full bg-[#E8F0FE] text-[#1967D2] hover:bg-[#D2E3FC] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <QrCode className="w-3.5 h-3.5" />
                {lang === 'ta' ? 'தொடர்பு மையம் →' : 'Contact & Social Hub →'}
              </button>
            )}
          </div>
        </div>

        {/* Scannable Home Page QR Box */}
        <div className="shrink-0 flex flex-col items-center gap-2 p-4 rounded-2xl bg-[#FAF9F6] border border-[#E6E1D7] self-center lg:self-auto">
          {homeQrDataUrl ? (
            <img
              src={homeQrDataUrl}
              alt="QR code to open Velayutham Astro App URL"
              data-testid="home-url-qr"
              className="w-40 h-40 rounded-xl border border-[#DADCE0] bg-white p-1.5"
            />
          ) : (
            <div className="w-40 h-40 rounded-xl border border-[#DADCE0] bg-white flex items-center justify-center text-xs text-[#5C5850]">
              QR Loading...
            </div>
          )}
          <span className="text-[11px] font-semibold text-[#1B1A17]">
            {lang === 'ta' ? 'மொபைலில் திறக்க ஸ்கேன் செய்க' : 'Scan to Open App URL'}
          </span>
        </div>
      </section>
    </div>
  );
}

function LifeDomainCard({
  Icon,
  accent,
  title,
  body,
}: {
  Icon: typeof Briefcase;
  accent: string;
  title: string;
  body: string;
}) {
  return (
    <div className="bg-white border border-[#E6E1D7] rounded-2xl p-5 space-y-2 flex flex-col justify-between">
      <div className="space-y-2">
        <p className="text-xs font-semibold inline-flex items-center gap-1.5" style={{ color: accent }}>
          <Icon className="w-4 h-4 shrink-0" />
          <span>{title}</span>
        </p>
        <p className="text-xs sm:text-[13px] text-[#5C5850] leading-relaxed">{body}</p>
      </div>
    </div>
  );
}

function MetricBlock({
  label,
  value,
  mono,
  accent,
}: {
  label: string;
  value: string;
  mono?: boolean;
  accent?: 'sage' | 'vermilion';
}) {
  return (
    <div>
      <span className="block text-xs text-[#7B766C]">{label}</span>
      <span
        className={`mt-1 block text-sm sm:text-base font-semibold ${
          mono ? 'font-mono tabular-nums text-[13px]' : ''
        } ${accent === 'sage' ? 'text-[#1F6B48]' : accent === 'vermilion' ? 'text-[#9E2A2B]' : 'text-[#1B1A17]'}`}
      >
        {value}
      </span>
    </div>
  );
}
