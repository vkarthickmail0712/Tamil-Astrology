import { useEffect, useState } from 'react';
import { Award, BookMarked, CheckCircle2, Compass, Download, ExternalLink, GraduationCap } from 'lucide-react';
import { ACADEMY_MODULES } from '../data/cultural';
import { AcademyVisualAtlas } from './AcademyVisualAtlas';
import { AstroBooksAndAcademies } from './AstroBooksAndAcademies';
import { PanchangamEbookReader } from './PanchangamEbookReader';
import type { CalculatedChart, Language } from '../types/astro';

interface AcademyTabProps {
  lang: Language;
  activeChart?: CalculatedChart;
  onJumpToAppTool?: (target: 'jathagam' | 'calendar' | 'porutham' | 'frameworks') => void;
}

const STORAGE_KEY = 'astrovidya_academy_completed_v1';

export function AcademyTab({ lang, activeChart, onJumpToAppTool }: AcademyTabProps) {
  const [levelFilter, setLevelFilter] = useState<'all' | 'beginner' | 'intermediate' | 'advanced'>('all');
  const [activeId, setActiveId] = useState<string>(ACADEMY_MODULES[0].id);
  const [completed, setCompleted] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(completed));
    } catch {
      // ignore storage quota errors
    }
  }, [completed]);

  const visibleModules = ACADEMY_MODULES.filter((m) => levelFilter === 'all' || m.level === levelFilter);
  const activeMod = ACADEMY_MODULES.find((m) => m.id === activeId) || ACADEMY_MODULES[0];
  const progressPct = Math.round((completed.length / ACADEMY_MODULES.length) * 100);

  const handleSelectModule = (id: string) => {
    setActiveId(id);
    setSelectedOption(null);
    setSubmitted(false);
  };

  const handleSubmitQuiz = () => {
    if (selectedOption === null) return;
    setSubmitted(true);
    if (selectedOption === activeMod.quiz.correctIndex && !completed.includes(activeMod.id)) {
      setCompleted((prev) => [...prev, activeMod.id]);
    }
  };

  const handleDownloadNotes = () => {
    const lines = [
      `Velayutham Astro Academy — Chapter ${activeMod.chapterNo}`,
      `${activeMod.titleEn} / ${activeMod.titleTa}`,
      '',
      activeMod.summaryEn,
      activeMod.summaryTa,
      '',
      'Key Study Notes (EN):',
      ...activeMod.keyPointsEn.map((p, i) => `${i + 1}. ${p}`),
      '',
      'முக்கிய குறிப்புகள் (TA):',
      ...activeMod.keyPointsTa.map((p, i) => `${i + 1}. ${p}`),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `velayutham_astro_chapter_${activeMod.chapterNo}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 pb-10">
      {/* Header Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 bg-white border border-[#E6E1D7] rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-[#9A6719]">
              {lang === 'ta' ? 'ஜோதிட பயிற்சி மையம்' : 'Structured Vedic Astrology Track'}
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#1B1A17]">
              {lang === 'ta' ? 'வேலாயுதம் ஆஸ்ட்ரோ ஜோதிட அகாடமி' : 'Velayutham Astro Academy'}
            </h1>
            <p className="mt-2 text-sm text-[#5C5850] max-w-2xl">
              {lang === 'ta'
                ? 'அடிப்படை ராசிக் கட்டம் முதல் விம்சோத்தரி திசை மற்றும் 10 பொருத்தம் வரை எளிய தமிழ் மற்றும் ஆங்கிலப் பாடங்கள்.'
                : 'Step-by-step Beginner to Advanced lessons with worked chart examples, downloadable bilingual notes, and chapter quizzes.'}
            </p>
          </div>
          <div className="mt-6 pt-5 border-t border-[#E6E1D7] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex-1 max-w-md">
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-medium text-[#1B1A17]">
                  {lang === 'ta' ? 'சான்றிதழ் முன்னேற்றம்' : 'Certification Progress'}
                </span>
                <span className="font-mono tabular-nums font-semibold text-[#1F6B48]">
                  {completed.length}/{ACADEMY_MODULES.length} ({progressPct}%)
                </span>
              </div>
              <div className="h-2 bg-[#EFECE4] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#1F6B48] transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
            {progressPct === 100 && (
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1F6B48]">
                <Award className="w-4 h-4" />
                {lang === 'ta' ? 'பயிற்சி நிறைவு சான்றிதழ்!' : 'Track Completed'}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl overflow-hidden border border-[#E6E1D7] bg-[#EAE5DC] min-h-[200px]">
          <img
            src="/src/assets/images/academy_charts_1798628284454.jpg"
            alt="Celestial brass globe and dividers"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
      </section>

      {/* Academy Section Quick Jump */}
      <div className="flex flex-wrap items-center gap-2">
        <a
          href="#academy-books-and-institutes"
          className="min-h-[40px] px-4 rounded-full bg-[#1B1A17] hover:bg-[#33312C] text-white text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <Award className="w-3.5 h-3.5 text-[#F3D79B]" />
          {lang === 'ta' ? 'பிரபல நூல்கள், வழிகாட்டி & நிறுவனங்கள்' : 'Famous Books, Step Guide & Institutes'}
        </a>
        <a
          href="#academy-panchangam-library"
          className="min-h-[40px] px-4 rounded-full bg-[#9E2A2B] hover:bg-[#7D1E1F] text-white text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <BookMarked className="w-3.5 h-3.5" />
          {lang === 'ta' ? 'பஞ்சாங்க மின்நூல்கள் (1940–இன்று)' : 'Panchangam Ebooks (1940–Now)'}
        </a>
        <a
          href="#academy-visual-atlas"
          className="min-h-[40px] px-4 rounded-full border border-[#D3CCBE] bg-white hover:bg-[#F3F0EA] text-[#1B1A17] text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <Compass className="w-3.5 h-3.5 text-[#9A6719]" />
          {lang === 'ta' ? 'கிரக–ராசி வரைபடங்கள்' : 'Visual Astrology Atlas'}
        </a>
        <a
          href="#academy-lessons"
          className="min-h-[40px] px-4 rounded-full border border-[#D3CCBE] bg-white hover:bg-[#F3F0EA] text-[#1B1A17] text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <GraduationCap className="w-3.5 h-3.5 text-[#1F6B48]" />
          {lang === 'ta' ? 'பாடங்கள் & வினாடி வினா' : 'Lessons & Quizzes'}
        </a>
      </div>

      {/* Famous Astrology Books, Step-by-Step Guide, Learning Pathways & Accredited Institutes */}
      <AstroBooksAndAcademies lang={lang} onJumpToAppTool={onJumpToAppTool} />

      {/* Panchangam Books & Ebook Reader (1940 to Present) */}
      <PanchangamEbookReader lang={lang} activeChart={activeChart} />

      {/* Grand Visual Interactive Atlas: 9 Planets, 12 Rasis, 27 Stars & 12 Houses */}
      <div id="academy-visual-atlas">
        <AcademyVisualAtlas lang={lang} />
      </div>

      {/* Track Filters */}
      <div id="academy-lessons" className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {([
          ['all', 'All Tracks', 'அனைத்துப் பாடங்கள்'],
          ['beginner', 'Beginner', 'அடிப்படை'],
          ['intermediate', 'Intermediate', 'இடைநிலை'],
          ['advanced', 'Advanced', 'மேம்பட்டது'],
        ] as const).map(([key, en, ta]) => (
          <button
            type="button"
            key={key}
            onClick={() => setLevelFilter(key)}
            className={`px-3.5 py-2 text-xs font-medium rounded-lg whitespace-nowrap min-h-[40px] ${
              levelFilter === key ? 'bg-[#1B1A17] text-white' : 'bg-white border border-[#E6E1D7] text-[#5C5850]'
            }`}
          >
            {lang === 'ta' ? ta : en}
          </button>
        ))}
      </div>

      {/* Split Curriculum List + Active Lesson Viewer */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 bg-white border border-[#E6E1D7] rounded-2xl divide-y divide-[#EFECE4] overflow-hidden">
          {visibleModules.map((mod) => {
            const active = mod.id === activeMod.id;
            const done = completed.includes(mod.id);
            return (
              <button
                type="button"
                key={mod.id}
                onClick={() => handleSelectModule(mod.id)}
                className={`w-full px-5 py-4 text-left transition-colors flex items-start justify-between gap-3 ${
                  active ? 'bg-[#FAF7F1]' : 'hover:bg-[#FAF9F6]'
                }`}
              >
                <div>
                  <p className="text-[11px] font-mono tabular-nums text-[#7B766C]">
                    Chapter {mod.chapterNo} · {lang === 'ta' ? mod.durationTa : mod.durationEn}
                  </p>
                  <p className={`mt-1 text-sm font-semibold ${active ? 'text-[#9E2A2B]' : 'text-[#1B1A17]'}`}>
                    {lang === 'ta' ? mod.titleTa : mod.titleEn}
                  </p>
                </div>
                {done && <CheckCircle2 className="w-4 h-4 text-[#1F6B48] shrink-0 mt-1" />}
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-8 bg-white border border-[#E6E1D7] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#E6E1D7] pb-5">
            <div>
              <p className="text-xs font-mono tabular-nums text-[#9A6719]">
                Chapter {activeMod.chapterNo} · {activeMod.level.charAt(0).toUpperCase() + activeMod.level.slice(1)}
              </p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-[#1B1A17]">
                {lang === 'ta' ? activeMod.titleTa : activeMod.titleEn}
              </h2>
              <p className="mt-2 text-sm text-[#5C5850] leading-relaxed">
                {lang === 'ta' ? activeMod.summaryTa : activeMod.summaryEn}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={handleDownloadNotes}
                className="min-h-[40px] px-3.5 inline-flex items-center gap-1.5 text-xs font-medium border border-[#D3CCBE] rounded-lg hover:bg-[#F3F0EA]"
              >
                <Download className="w-3.5 h-3.5" />
                {lang === 'ta' ? 'குறிப்புகள்' : 'Study Notes'}
              </button>
              <a
                href={activeMod.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[40px] px-3.5 inline-flex items-center gap-1.5 text-xs font-medium bg-[#1B1A17] text-white rounded-lg hover:bg-[#33312C]"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                {lang === 'ta' ? 'வீடியோ பாடம்' : 'YouTube Lesson'}
              </a>
            </div>
          </div>

          {/* Core Takeaways */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[#1B1A17]">
              {lang === 'ta' ? 'முக்கியக் கருத்துகள்' : 'Key Principles'}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#1B1A17]">
              {(lang === 'ta' ? activeMod.keyPointsTa : activeMod.keyPointsEn).map((pt, i) => (
                <li key={i} className="flex gap-3">
                  <span className="font-mono tabular-nums text-xs text-[#9E2A2B] font-semibold mt-0.5">
                    0{i + 1}.
                  </span>
                  <span className="leading-relaxed text-[#5C5850]">{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Interactive Chapter Quiz */}
          <div className="pt-6 border-t border-[#E6E1D7] space-y-4">
            <h3 className="text-sm font-semibold text-[#1B1A17]">
              {lang === 'ta' ? 'பாட வினாடி வினா' : 'Chapter Knowledge Check'}
            </h3>
            <p className="text-sm font-medium text-[#1B1A17]">
              {lang === 'ta' ? activeMod.quiz.questionTa : activeMod.quiz.questionEn}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(lang === 'ta' ? activeMod.quiz.optionsTa : activeMod.quiz.optionsEn).map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isRight = idx === activeMod.quiz.correctIndex;
                let style = 'border-[#E6E1D7] bg-[#FAF9F6] text-[#1B1A17] hover:bg-[#F3F0EA]';
                if (submitted && isRight) style = 'border-[#1F6B48] bg-[#1F6B48]/10 text-[#1F6B48]';
                else if (submitted && isSelected && !isRight) style = 'border-[#9E2A2B] bg-[#9E2A2B]/10 text-[#9E2A2B]';
                else if (isSelected) style = 'border-[#1B1A17] bg-[#1B1A17] text-white';

                return (
                  <button
                    type="button"
                    key={idx}
                    onClick={() => {
                      setSelectedOption(idx);
                      setSubmitted(false);
                    }}
                    className={`min-h-[44px] px-4 py-2.5 text-left text-sm font-medium rounded-lg border transition-colors ${style}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={handleSubmitQuiz}
                disabled={selectedOption === null}
                className="min-h-[42px] px-5 text-xs font-medium bg-[#9E2A2B] text-white rounded-lg hover:bg-[#7D1E1F] disabled:opacity-40"
              >
                {lang === 'ta' ? 'விடையைச் சரிபார்' : 'Check Answer'}
              </button>
              {submitted && (
                <p className="text-xs text-[#5C5850]">
                  <span
                    className={`font-semibold mr-1 ${
                      selectedOption === activeMod.quiz.correctIndex ? 'text-[#1F6B48]' : 'text-[#9E2A2B]'
                    }`}
                  >
                    {selectedOption === activeMod.quiz.correctIndex
                      ? lang === 'ta'
                        ? 'சரியான விடை!'
                        : 'Correct.'
                      : lang === 'ta'
                      ? 'மீண்டும் முயற்சிக்கவும்.'
                      : 'Not quite.'}
                  </span>
                  {lang === 'ta' ? activeMod.quiz.explanationTa : activeMod.quiz.explanationEn}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
