import { useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  FileSpreadsheet,
  FileText,
  Maximize2,
  Minimize2,
  Printer,
  Search,
} from 'lucide-react';
import { NAKSHATRAS, PLANETS, RASIS } from '../data/constants';
import {
  buildAnnualBookSummary,
  buildBookCsvContent,
  buildBookHtmlEbook,
  buildBookTxtContent,
  buildMonthFolioDays,
  clampBookYear,
  getBookYearsDescending,
  PANCHANGAM_BOOK_EDITIONS,
  PANCHANGAM_BOOK_END_YEAR,
  PANCHANGAM_BOOK_START_YEAR,
  type PanchangamBookEditionId,
} from '../data/panchangamLibrary';
import { formatDegrees } from '../engine/ephemeris';
import type { CalculatedChart, Language } from '../types/astro';

interface PanchangamEbookReaderProps {
  lang: Language;
  activeChart?: CalculatedChart;
}

type ReaderChapter = 'cover' | 'months' | 'daily' | 'planets';
type PaperTheme = 'olai' | 'cream' | 'charcoal';

const DECADES = [1940, 1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020];
const CHAPTERS: Array<{ id: ReaderChapter; en: string; ta: string; pageLabel: string }> = [
  { id: 'cover', en: 'I · Title & Samvatsara', ta: 'I · முகப்பு & தமிழ் ஆண்டு', pageLabel: 'Folio 01' },
  { id: 'months', en: 'II · 12 Months & Vratam', ta: 'II · 12 மாத விரத அட்டவணை', pageLabel: 'Folio 02' },
  { id: 'daily', en: 'III · Daily Panchangam', ta: 'III · தினசரிப் பஞ்சாங்கம்', pageLabel: 'Folio 03' },
  { id: 'planets', en: 'IV · Graha & Gowri', ta: 'IV · கிரக நிலை & கௌரி', pageLabel: 'Folio 04' },
];

const GREG_MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const GREG_MONTHS_TA = [
  'ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்',
  'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்',
];

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function PanchangamEbookReader({ lang, activeChart }: PanchangamEbookReaderProps) {
  const isTa = lang === 'ta';
  const [editionId, setEditionId] = useState<PanchangamBookEditionId>('vakya');
  const [selectedYear, setSelectedYear] = useState<number>(PANCHANGAM_BOOK_END_YEAR - 1); // 2026 default
  const [selectedDecade, setSelectedDecade] = useState<number>(2020);
  const [yearSearch, setYearSearch] = useState<string>('');
  const [chapter, setChapter] = useState<ReaderChapter>('cover');
  const [readerMonth, setReaderMonth] = useState<number>(1);
  const [paperTheme, setPaperTheme] = useState<PaperTheme>('olai');
  const [fontStep, setFontStep] = useState<'sm' | 'md' | 'lg'>('md');
  const [expanded, setExpanded] = useState<boolean>(false);

  const allYearsDesc = useMemo(() => getBookYearsDescending(), []);
  const locationOpts = useMemo(
    () =>
      activeChart
        ? {
            lat: activeChart.profile.lat,
            lon: activeChart.profile.lon,
            tzOffset: activeChart.profile.tzOffset,
            place: activeChart.profile.place,
          }
        : undefined,
    [activeChart]
  );

  const decadeYears = useMemo(() => {
    const start = selectedDecade;
    const end = Math.min(PANCHANGAM_BOOK_END_YEAR, start + 9);
    const arr: number[] = [];
    for (let y = start; y <= end; y++) arr.push(y);
    return arr;
  }, [selectedDecade]);

  const summary = useMemo(
    () => buildAnnualBookSummary(selectedYear, editionId, locationOpts),
    [selectedYear, editionId, locationOpts]
  );

  const dailyMonthDays = useMemo(
    () => buildMonthFolioDays(summary.year, readerMonth, summary.edition.ayanamsa, locationOpts),
    [summary.year, readerMonth, summary.edition.ayanamsa, locationOpts]
  );

  const handleSelectYear = (yr: number) => {
    const clamped = clampBookYear(yr);
    setSelectedYear(clamped);
    setSelectedDecade(Math.floor(clamped / 10) * 10);
  };

  const handleYearSearchSubmit = () => {
    const parsed = Number(yearSearch.trim());
    if (Number.isFinite(parsed) && parsed >= PANCHANGAM_BOOK_START_YEAR && parsed <= PANCHANGAM_BOOK_END_YEAR) {
      handleSelectYear(parsed);
    }
  };

  const currentChapterIdx = CHAPTERS.findIndex((c) => c.id === chapter);
  const goPrevChapter = () => {
    if (currentChapterIdx > 0) setChapter(CHAPTERS[currentChapterIdx - 1].id);
  };
  const goNextChapter = () => {
    if (currentChapterIdx < CHAPTERS.length - 1) setChapter(CHAPTERS[currentChapterIdx + 1].id);
  };

  const downloadHtml = () => {
    const html = buildBookHtmlEbook(summary, isTa ? 'ta' : 'en', locationOpts);
    triggerDownload(`panchangam_${summary.edition.id}_${summary.year}.html`, html, 'text/html;charset=utf-8');
  };

  const downloadCsv = () => {
    const csv = buildBookCsvContent(summary, locationOpts);
    triggerDownload(`panchangam_${summary.edition.id}_${summary.year}.csv`, csv, 'text/csv;charset=utf-8');
  };

  const downloadTxt = () => {
    const txt = buildBookTxtContent(summary, locationOpts);
    triggerDownload(`panchangam_${summary.edition.id}_${summary.year}.txt`, txt, 'text/plain;charset=utf-8');
  };

  const paperCls =
    paperTheme === 'charcoal'
      ? 'bg-[#1D1B18] text-[#F2ECE1] border-[#39342D]'
      : paperTheme === 'cream'
      ? 'bg-white text-[#1B1A17] border-[#E6E1D7]'
      : 'bg-[#FBF6EA] text-[#241C11] border-[#DFD3BA]';

  const mutedTextCls = paperTheme === 'charcoal' ? 'text-[#B5AEA2]' : 'text-[#5C5850]';
  const subHeaderBg = paperTheme === 'charcoal' ? 'bg-[#26231E] border-[#3A352E]' : 'bg-[#FAF9F6] border-[#E6E1D7]';
  const fontSizeCls = fontStep === 'lg' ? 'text-sm sm:text-base' : fontStep === 'sm' ? 'text-xs' : 'text-xs sm:text-sm';

  return (
    <section
      id="academy-panchangam-library"
      className="bg-white border border-[#E6E1D7] rounded-2xl p-5 sm:p-8 space-y-7"
    >
      {/* Archive Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-5 border-b border-[#EFECE4]">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-medium text-[#9A6719]">
            {isTa
              ? `1940 முதல் ${PANCHANGAM_BOOK_END_YEAR} வரை (${allYearsDesc.length} ஆண்டுகள்) · 4 பதிப்புகள்`
              : `Digital Panchangam Archive · 1940 – ${PANCHANGAM_BOOK_END_YEAR} (${allYearsDesc.length} Years × 4 Editions)`}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1B1A17]">
            {isTa
              ? 'பஞ்சாங்க நூலகம் & மின்நூல் வாசிப்பான் (1940–இன்று)'
              : 'Panchangam Books & Interactive Ebook Reader (1940–Present)'}
          </h2>
          <p className="text-xs sm:text-sm text-[#5C5850] leading-relaxed">
            {isTa
              ? '1940 முதல் நிகழ்காலம் வரையிலான வாக்கிய மற்றும் திருக்கணிதப் பஞ்சாங்க நூல்களை இங்கேயே அத்தியாயம் வாரியாக வாசித்து, HTML மின்நூலாகவோ Excel/CSV அட்டவணையாகவோ பதிவிறக்கம் செய்யலாம்.'
              : 'Read full historical and current Tamil Panchangam editions right inside the Academy from 1940 through today, or download complete 365-day volumes in HTML Ebook, Excel CSV, Text, or Print PDF.'}
          </p>
        </div>

        {/* Year Jump Search + Select */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#7B766C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="number"
              min={PANCHANGAM_BOOK_START_YEAR}
              max={PANCHANGAM_BOOK_END_YEAR}
              value={yearSearch}
              onChange={(e) => setYearSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleYearSearchSubmit();
              }}
              placeholder={isTa ? 'ஆண்டு (1940–2027)' : 'Year (1940–2027)'}
              aria-label="Jump to year"
              className="min-h-[40px] w-36 pl-8 pr-2.5 text-xs font-mono tabular-nums bg-[#FAF9F6] border border-[#D3CCBE] rounded-lg"
            />
          </div>
          <button
            type="button"
            onClick={handleYearSearchSubmit}
            className="min-h-[40px] px-3 text-xs font-semibold rounded-lg border border-[#D3CCBE] bg-white hover:bg-[#F3F0EA]"
          >
            {isTa ? 'செல்க' : 'Go'}
          </button>
          <select
            aria-label="Select Panchangam year"
            value={selectedYear}
            onChange={(e) => handleSelectYear(Number(e.target.value))}
            className="min-h-[40px] px-3 text-xs font-mono font-semibold bg-[#1B1A17] text-white rounded-lg cursor-pointer"
          >
            {allYearsDesc.map((y) => (
              <option key={y} value={y} className="bg-white text-[#1B1A17]">
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Step 1: 4 Available Panchangam Book Editions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {PANCHANGAM_BOOK_EDITIONS.map((ed) => {
          const active = ed.id === editionId;
          return (
            <button
              type="button"
              key={ed.id}
              onClick={() => setEditionId(ed.id)}
              className={`text-left p-4 rounded-xl border transition-colors flex flex-col justify-between gap-2.5 ${
                active
                  ? 'border-[#9E2A2B] bg-[#9E2A2B]/[0.05]'
                  : 'border-[#E6E1D7] bg-[#FAF9F6] hover:bg-[#F3F0EA]'
              }`}
            >
              <div>
                <p className="text-[10px] font-mono font-semibold text-[#9A6719]">
                  {isTa ? ed.badgeTa : ed.badgeEn}
                </p>
                <h3 className={`mt-1 text-sm font-semibold leading-snug ${active ? 'text-[#9E2A2B]' : 'text-[#1B1A17]'}`}>
                  {isTa ? ed.titleTa : ed.titleEn}
                </h3>
                <p className="mt-1.5 text-[11px] text-[#5C5850] leading-relaxed">
                  {isTa ? ed.descriptionTa : ed.descriptionEn}
                </p>
              </div>
              <span className="text-[11px] font-medium text-[#7B766C] pt-2 border-t border-[#EFECE4]">
                {isTa ? ed.traditionTa : ed.traditionEn}
              </span>
            </button>
          );
        })}
      </div>

      {/* Step 2: Decade & Exact Year Shelf (1940–Present) */}
      <div className="space-y-3 bg-[#FAF9F6] border border-[#EFECE4] rounded-xl p-4">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {DECADES.map((dec) => {
            const active = selectedDecade === dec;
            return (
              <button
                type="button"
                key={dec}
                onClick={() => {
                  setSelectedDecade(dec);
                  if (selectedYear < dec || selectedYear > dec + 9) {
                    handleSelectYear(Math.min(PANCHANGAM_BOOK_END_YEAR, dec));
                  }
                }}
                className={`min-h-[36px] px-3 text-xs font-mono font-semibold rounded-lg whitespace-nowrap shrink-0 ${
                  active ? 'bg-[#1B1A17] text-white' : 'bg-white border border-[#E6E1D7] text-[#5C5850] hover:text-[#1B1A17]'
                }`}
              >
                {dec}s
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {decadeYears.map((yr) => {
            const active = yr === selectedYear;
            return (
              <button
                type="button"
                key={yr}
                onClick={() => handleSelectYear(yr)}
                className={`min-h-[38px] px-3.5 text-xs font-mono tabular-nums font-semibold rounded-lg border transition-colors ${
                  active
                    ? 'bg-[#9E2A2B] border-[#9E2A2B] text-white'
                    : 'bg-white border-[#E6E1D7] text-[#1B1A17] hover:border-[#9A6719]'
                }`}
              >
                {yr}
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 3: Interactive Ebook Reader Container */}
      <div
        className={`rounded-2xl border overflow-hidden transition-all ${paperCls} ${
          expanded ? 'fixed inset-3 sm:inset-6 z-50 flex flex-col shadow-2xl' : ''
        }`}
      >
        {/* Ebook Reader Top Toolbar */}
        <div
          className={`px-4 sm:px-6 py-3.5 border-b flex flex-wrap items-center justify-between gap-3 ${subHeaderBg}`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <BookOpen className="w-4 h-4 text-[#9E2A2B] shrink-0" />
            <span className="text-xs sm:text-sm font-semibold truncate">
              {summary.year} · {isTa ? summary.edition.titleTa : summary.edition.titleEn}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {/* Font Size */}
            {(['sm', 'md', 'lg'] as const).map((sz) => (
              <button
                type="button"
                key={sz}
                onClick={() => setFontStep(sz)}
                className={`min-h-[32px] px-2 text-[11px] font-mono rounded border ${
                  fontStep === sz
                    ? 'bg-[#1B1A17] text-white border-[#1B1A17]'
                    : 'border-[#D3CCBE] bg-white text-[#1B1A17]'
                }`}
                title={`Font size ${sz.toUpperCase()}`}
              >
                {sz === 'sm' ? 'A-' : sz === 'md' ? 'A' : 'A+'}
              </button>
            ))}

            {/* Reader Paper Theme */}
            {([
              ['olai', 'Olai', 'ஓலை'],
              ['cream', 'Paper', 'தாள்'],
              ['charcoal', 'Night', 'இரவு'],
            ] as const).map(([id, en, ta]) => (
              <button
                type="button"
                key={id}
                onClick={() => setPaperTheme(id)}
                className={`min-h-[32px] px-2.5 text-[11px] font-medium rounded border ${
                  paperTheme === id
                    ? 'bg-[#9E2A2B] text-white border-[#9E2A2B]'
                    : 'border-[#D3CCBE] bg-white text-[#1B1A17]'
                }`}
              >
                {isTa ? ta : en}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setExpanded((e) => !e)}
              className="min-h-[32px] px-2.5 text-[11px] font-medium rounded border border-[#D3CCBE] bg-white text-[#1B1A17] inline-flex items-center gap-1"
            >
              {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{expanded ? (isTa ? 'சுருக்கு' : 'Exit') : (isTa ? 'விரிவாக்கு' : 'Focus')}</span>
            </button>
          </div>
        </div>

        {/* Chapter Navigation Strip */}
        <div className="px-4 sm:px-6 py-2.5 border-b border-current/10 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {CHAPTERS.map((c) => {
            const active = chapter === c.id;
            return (
              <button
                type="button"
                key={c.id}
                onClick={() => setChapter(c.id)}
                className={`min-h-[36px] px-3 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#9E2A2B] text-white'
                    : paperTheme === 'charcoal'
                    ? 'text-[#D6CFC3] hover:bg-white/10'
                    : 'text-[#5C5850] hover:bg-black/5'
                }`}
              >
                {isTa ? c.ta : c.en}
              </button>
            );
          })}
        </div>

        {/* Book Folio Body */}
        <div className={`p-5 sm:p-8 space-y-6 ${expanded ? 'flex-1 overflow-y-auto' : ''}`}>
          {/* CHAPTER I: COVER & SAMVATSARA FOLIO */}
          {chapter === 'cover' && (
            <div className="space-y-6 max-w-3xl mx-auto">
              <div className="text-center space-y-2 pb-6 border-b border-current/15">
                <p className="text-xs font-mono uppercase tracking-widest text-[#9A6719]">
                  {isTa ? 'வேலாயுதம் ஆஸ்ட்ரோ · டிஜிட்டல் பஞ்சாங்கப் பதிப்பு' : 'Velayutham Astro · Archival Ebook Edition'}
                </p>
                <h3 className="font-display text-3xl sm:text-4xl font-semibold">
                  {summary.year} · {isTa ? summary.edition.titleTa : summary.edition.titleEn}
                </h3>
                <p className={`text-sm ${mutedTextCls}`}>
                  {isTa ? summary.edition.traditionTa : summary.edition.traditionEn}
                  {' · '}
                  {locationOpts?.place || 'Chennai, IN'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-current/15 space-y-1">
                  <p className="text-[11px] text-[#9A6719] font-semibold">
                    {isTa ? 'தமிழ் வருடம் (ஏப்ரல் 14 முதல்)' : 'Tamil Samvatsara (from Apr 14)'}
                  </p>
                  <p className="text-base font-display font-semibold">
                    {isTa ? `${summary.mainSamvatsara.ta} (${summary.mainSamvatsara.span})` : `${summary.mainSamvatsara.en} (${summary.mainSamvatsara.span})`}
                  </p>
                  <p className={`text-xs ${mutedTextCls}`}>
                    {isTa
                      ? `ஜன–ஏப்ரல் 13: ${summary.earlyYearSamvatsara.ta} (${summary.earlyYearSamvatsara.span})`
                      : `Jan–Apr 13: ${summary.earlyYearSamvatsara.en} (${summary.earlyYearSamvatsara.span})`}
                  </p>
                </div>

                <div className="p-4 rounded-xl border border-current/15 space-y-1">
                  <p className="text-[11px] text-[#9A6719] font-semibold">
                    {isTa ? 'இணை காலக்கணக்குகள்' : 'Parallel Era Concordance'}
                  </p>
                  <p className="text-xs sm:text-sm font-mono tabular-nums">
                    Vikram Samvat {summary.vikramSamvatSpan}
                  </p>
                  <p className={`text-xs font-mono tabular-nums ${mutedTextCls}`}>
                    Saka {summary.sakaYearSpan} · Kollam {summary.kollamSpan} ME
                  </p>
                </div>
              </div>

              <div className="p-5 rounded-xl border border-current/15 space-y-3">
                <h4 className="text-sm font-semibold">
                  {isTa
                    ? `${summary.year} தமிழ்ப் புத்தாண்டு தொடக்க நிலை (சித்திரை 1 · ${summary.tamilNewYearIso})`
                    : `Tamil New Year Day Snapshot (Chithirai 1 · ${summary.tamilNewYearIso})`}
                </h4>
                <div className={`grid grid-cols-2 sm:grid-cols-4 gap-3 ${fontSizeCls}`}>
                  <div>
                    <span className={`block text-[11px] ${mutedTextCls}`}>{isTa ? 'திதி' : 'Tithi'}</span>
                    <strong className="font-semibold">
                      {isTa ? summary.chithiraiOneDay.tithiTa : summary.chithiraiOneDay.tithiEn}
                    </strong>
                  </div>
                  <div>
                    <span className={`block text-[11px] ${mutedTextCls}`}>{isTa ? 'நட்சத்திரம்' : 'Nakshatra'}</span>
                    <strong className="font-semibold">
                      {isTa
                        ? NAKSHATRAS[summary.chithiraiOneDay.nakshatraIndex].ta
                        : NAKSHATRAS[summary.chithiraiOneDay.nakshatraIndex].en}
                    </strong>
                  </div>
                  <div>
                    <span className={`block text-[11px] ${mutedTextCls}`}>{isTa ? 'நல்ல நேரம்' : 'Nalla Neram'}</span>
                    <strong className="font-mono">{summary.chithiraiOneDay.nallaNeramMorning}</strong>
                  </div>
                  <div>
                    <span className={`block text-[11px] ${mutedTextCls}`}>{isTa ? 'உதயம் / அஸ்தமனம்' : 'Sunrise / Sunset'}</span>
                    <strong className="font-mono">
                      {summary.chithiraiOneDay.sunrise} / {summary.chithiraiOneDay.sunset}
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* CHAPTER II: 12 MONTHS & VRATAM INDEX */}
          {chapter === 'months' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xl font-semibold">
                  {isTa
                    ? `${summary.year} · பன்னிரண்டு மாதப் பௌர்ணமி, அமாவாசை & ஏகாதசி`
                    : `${summary.year} · 12-Month Pournami, Amavasai & Ekadasi Almanac`}
                </h3>
                <span className={`text-xs font-mono ${mutedTextCls}`}>
                  {summary.edition.ayanamsa === 'vakya' ? 'Vakya' : 'Thirukkanitha'}
                </span>
              </div>
              <div className="overflow-x-auto border border-current/15 rounded-xl">
                <table className={`w-full text-left min-w-[680px] ${fontSizeCls}`}>
                  <thead className="border-b border-current/15 opacity-80">
                    <tr>
                      <th className="py-2.5 px-4">{isTa ? 'மாதம் / தமிழ் மாதம்' : 'Month / Tamil Month'}</th>
                      <th className="py-2.5 px-3">{isTa ? 'பௌர்ணமி' : 'Pournami'}</th>
                      <th className="py-2.5 px-3">{isTa ? 'அமாவாசை' : 'Amavasai'}</th>
                      <th className="py-2.5 px-3">{isTa ? 'ஏகாதசி' : 'Ekadasi'}</th>
                      <th className="py-2.5 px-4 text-right">{isTa ? 'வாசிக்க' : 'Read Days'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-current/10">
                    {summary.months.map((m) => (
                      <tr key={m.monthIndex}>
                        <td className="py-2.5 px-4">
                          <span className="font-semibold block">{isTa ? m.gregNameTa : m.gregNameEn}</span>
                          <span className={`text-[11px] ${mutedTextCls}`}>{isTa ? m.tamilMonthsTa : m.tamilMonthsEn}</span>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-xs">{m.pournamiDates.join(', ') || '—'}</td>
                        <td className="py-2.5 px-3 font-mono text-xs">{m.amavasaiDates.join(', ') || '—'}</td>
                        <td className="py-2.5 px-3 font-mono text-xs">{m.ekadasiDates.join(', ') || '—'}</td>
                        <td className="py-2.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setReaderMonth(m.monthIndex);
                              setChapter('daily');
                            }}
                            className="px-2.5 py-1 text-xs font-semibold rounded border border-current/25 hover:bg-[#9E2A2B] hover:text-white transition-colors"
                          >
                            {isTa ? 'பக்கம் திற' : 'Open Month'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* CHAPTER III: DAILY PANCHANGAM READER BY MONTH */}
          {chapter === 'daily' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h3 className="font-display text-xl font-semibold">
                  {isTa
                    ? `${GREG_MONTHS_TA[readerMonth - 1]} ${summary.year} · தினசரிப் பஞ்சாங்க ஏடு`
                    : `${GREG_MONTHS_EN[readerMonth - 1]} ${summary.year} · Daily Panchangam Folio`}
                </h3>
                <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-1">
                  {Array.from({ length: 12 }, (_, idx) => idx + 1).map((m) => (
                    <button
                      type="button"
                      key={m}
                      onClick={() => setReaderMonth(m)}
                      className={`min-h-[32px] px-2.5 text-xs font-mono rounded ${
                        readerMonth === m
                          ? 'bg-[#9E2A2B] text-white font-semibold'
                          : 'border border-current/20 hover:bg-black/5'
                      }`}
                    >
                      {(isTa ? GREG_MONTHS_TA[m - 1] : GREG_MONTHS_EN[m - 1]).slice(0, 3)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto border border-current/15 rounded-xl max-h-[460px] overflow-y-auto">
                <table className={`w-full text-left min-w-[780px] ${fontSizeCls}`}>
                  <thead className="sticky top-0 bg-inherit border-b border-current/20 backdrop-blur">
                    <tr>
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">{isTa ? 'தமிழ் தேதி' : 'Tamil Date'}</th>
                      <th className="py-2.5 px-3">{isTa ? 'திதி / பக்ஷம்' : 'Tithi & Paksha'}</th>
                      <th className="py-2.5 px-3">{isTa ? 'நட்சத்திரம்' : 'Nakshatra'}</th>
                      <th className="py-2.5 px-3">{isTa ? 'நல்ல நேரம்' : 'Nalla Neram'}</th>
                      <th className="py-2.5 px-3">{isTa ? 'ராகு காலம்' : 'Rahu Kalam'}</th>
                      <th className="py-2.5 px-3">{isTa ? 'சந்திராஷ்டமம்' : 'Chandrashtamam'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-current/10">
                    {dailyMonthDays.map((d) => (
                      <tr key={d.dateIso}>
                        <td className="py-2 px-3 font-mono text-xs whitespace-nowrap">{d.dateIso}</td>
                        <td className="py-2 px-3 whitespace-nowrap">
                          {isTa ? `${d.tamilMonthTa} ${d.tamilDay}` : `${d.tamilMonthEn} ${d.tamilDay}`}
                        </td>
                        <td className="py-2 px-3">
                          {isTa ? `${d.pakshaTa} · ${d.tithiTa}` : `${d.pakshaEn.split(' ')[0]} · ${d.tithiEn}`}
                        </td>
                        <td className="py-2 px-3">
                          {isTa ? NAKSHATRAS[d.nakshatraIndex].ta : NAKSHATRAS[d.nakshatraIndex].en}
                        </td>
                        <td className="py-2 px-3 font-mono text-xs whitespace-nowrap">{d.nallaNeramMorning}</td>
                        <td className="py-2 px-3 font-mono text-xs whitespace-nowrap">{d.rahuKalam}</td>
                        <td className="py-2 px-3">
                          {isTa ? RASIS[d.chandrashtamamRasi].ta : RASIS[d.chandrashtamamRasi].en}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* CHAPTER IV: GRAHA SANCHARAM & GOWRI */}
          {chapter === 'planets' && (
            <div className="space-y-5">
              <h3 className="font-display text-xl font-semibold">
                {isTa
                  ? `${summary.year} · காலாண்டு கிரக சஞ்சாரம் (ராசி & பாகை)`
                  : `${summary.year} · Quarterly Planetary Transit Ledger`}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {summary.quarterlyPlanets.map((q) => (
                  <div key={q.dateIso} className="p-4 rounded-xl border border-current/15 space-y-3">
                    <div className="flex items-center justify-between gap-2 border-b border-current/10 pb-2">
                      <span className="text-xs font-semibold">{isTa ? q.labelTa : q.labelEn}</span>
                      <span className="text-[11px] font-mono text-[#9A6719]">
                        Ayanamsa {q.ayanamsaDeg.toFixed(2)}°
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                      {q.planets.map((p) => (
                        <div key={p.key} className="p-2 rounded bg-black/[0.03]">
                          <span className="font-semibold block">
                            {isTa ? PLANETS[p.key].tamilName : PLANETS[p.key].en}
                          </span>
                          <span className={`text-[11px] ${mutedTextCls}`}>
                            {isTa ? RASIS[p.rasiIndex].ta : RASIS[p.rasiIndex].en} {formatDegrees(p.degreeInRasi)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Ebook Footer: Page Turn Controls + Complete Download Suite (1940-Present) */}
        <div
          className={`px-4 sm:px-6 py-4 border-t flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${subHeaderBg}`}
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrevChapter}
              disabled={currentChapterIdx === 0}
              className="min-h-[38px] px-3 text-xs font-semibold rounded-lg border border-[#D3CCBE] bg-white text-[#1B1A17] hover:bg-[#F3F0EA] disabled:opacity-40 inline-flex items-center gap-1"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              {isTa ? 'முன் அத்தியாயம்' : 'Previous Page'}
            </button>
            <span className={`text-xs font-mono px-2 ${mutedTextCls}`}>
              {CHAPTERS[currentChapterIdx]?.pageLabel} ({currentChapterIdx + 1}/{CHAPTERS.length})
            </span>
            <button
              type="button"
              onClick={goNextChapter}
              disabled={currentChapterIdx === CHAPTERS.length - 1}
              className="min-h-[38px] px-3 text-xs font-semibold rounded-lg border border-[#D3CCBE] bg-white text-[#1B1A17] hover:bg-[#F3F0EA] disabled:opacity-40 inline-flex items-center gap-1"
            >
              {isTa ? 'அடுத்த அத்தியாயம்' : 'Next Page'}
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={downloadHtml}
              className="min-h-[38px] px-3.5 text-xs font-semibold rounded-lg bg-[#9E2A2B] hover:bg-[#7D1E1F] text-white inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              {isTa ? `${summary.year} மின்நூல் (HTML)` : `Download ${summary.year} Ebook`}
            </button>
            <button
              type="button"
              onClick={downloadCsv}
              className="min-h-[38px] px-3 text-xs font-semibold rounded-lg border border-[#D3CCBE] bg-white text-[#1B1A17] hover:bg-[#F3F0EA] inline-flex items-center gap-1.5"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-[#1F6B48]" />
              {isTa ? 'Excel (365 நாள்)' : 'Excel CSV'}
            </button>
            <button
              type="button"
              onClick={downloadTxt}
              className="min-h-[38px] px-3 text-xs font-semibold rounded-lg border border-[#D3CCBE] bg-white text-[#1B1A17] hover:bg-[#F3F0EA] inline-flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5 text-[#9A6719]" />
              TXT
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[38px] px-3 text-xs font-semibold rounded-lg border border-[#D3CCBE] bg-white text-[#1B1A17] hover:bg-[#F3F0EA] inline-flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              {isTa ? 'PDF / அச்சு' : 'Print / PDF'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
