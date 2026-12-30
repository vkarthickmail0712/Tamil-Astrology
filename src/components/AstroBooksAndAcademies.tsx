import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  ExternalLink,
  GraduationCap,
  Layers,
  MapPin,
  Search,
} from 'lucide-react';
import {
  ASTRO_ACADEMIES,
  FAMOUS_ASTRO_BOOKS,
  LEARNING_PATHWAYS,
  STEP_BY_STEP_LEARNING_PATH,
  type BookTradition,
} from '../data/astroLearning';
import type { Language } from '../types/astro';

interface AstroBooksAndAcademiesProps {
  lang: Language;
  onJumpToAppTool?: (target: 'jathagam' | 'calendar' | 'porutham' | 'frameworks') => void;
}

type GuideView = 'books' | 'stepbystep' | 'ways' | 'academies';

const STORAGE_STAGE_DONE = 'velayutham_learning_stages_v1';

export function AstroBooksAndAcademies({ lang, onJumpToAppTool }: AstroBooksAndAcademiesProps) {
  const isTa = lang === 'ta';
  const [view, setView] = useState<GuideView>('books');
  const [bookFilter, setBookFilter] = useState<'all' | BookTradition>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeStageNo, setActiveStageNo] = useState('01');
  const [completedStages, setCompletedStages] = useState<string[]>(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_STAGE_DONE) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_STAGE_DONE, JSON.stringify(completedStages));
    } catch {
      // ignore storage errors
    }
  }, [completedStages]);

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FAMOUS_ASTRO_BOOKS.filter((b) => {
      if (bookFilter !== 'all' && b.tradition !== bookFilter) return false;
      if (!q) return true;
      return (
        b.titleEn.toLowerCase().includes(q) ||
        b.titleTa.toLowerCase().includes(q) ||
        b.authorEn.toLowerCase().includes(q) ||
        b.summaryEn.toLowerCase().includes(q)
      );
    });
  }, [bookFilter, searchQuery]);

  const activeStage =
    STEP_BY_STEP_LEARNING_PATH.find((s) => s.stepNo === activeStageNo) ||
    STEP_BY_STEP_LEARNING_PATH[0];

  const toggleStageComplete = (stepNo: string) => {
    setCompletedStages((prev) =>
      prev.includes(stepNo) ? prev.filter((id) => id !== stepNo) : [...prev, stepNo]
    );
  };

  const mapStepToAppTool = (stepNo: string): 'jathagam' | 'calendar' | 'porutham' | 'frameworks' => {
    if (stepNo === '02') return 'calendar';
    if (stepNo === '05') return 'porutham';
    if (stepNo === '06') return 'frameworks';
    return 'jathagam';
  };

  return (
    <section
      id="academy-books-and-institutes"
      className="bg-white border border-[#E6E1D7] rounded-3xl p-6 sm:p-8 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[#EFECE4]">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#9A6719]">
            {isTa
              ? 'மூல நூல்கள் · படிப்படியான பயிற்சி · அங்கீகரிக்கப்பட்ட நிறுவனங்கள்'
              : 'Classical Library · Step-by-Step Guide · Universities & Certifications'}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1B1A17] [text-wrap:balance]">
            {isTa
              ? 'புகழ்பெற்ற ஜோதிட நூல்கள், கற்கும் வழிகள் & சான்றிதழ் நிறுவனங்கள்'
              : 'Famous Astrology Books, Step-by-Step Study Guide & Accredited Institutes'}
          </h2>
          <p className="text-xs sm:text-sm text-[#5C5850] max-w-3xl leading-relaxed">
            {isTa
              ? 'பராசர ஹோரா சாஸ்திரம் முதல் KP ரீடர்ஸ் மற்றும் தமிழ் சித்தர் நூல்கள் வரையிலான பாட உள்ளடக்கம், 6-நிலை கற்றல் பாதை மற்றும் ICAS / BVB / IGNOU போன்ற சான்றிதழ் நிறுவனங்களின் நேரடி இணைப்புகள்.'
              : 'Explore chapter-by-chapter content and reading links for 10 landmark classics, follow a 6-stage learning roadmap, compare 5 study pathways, and inspect official academies and certifications.'}
          </p>
        </div>

        {/* Clean 4-Tab Segmented Switch */}
        <div
          className="flex items-center gap-1 p-1 bg-[#F3F0EA] rounded-full overflow-x-auto no-scrollbar shrink-0"
          role="tablist"
          aria-label="Astrology Books and Academy Guide Sections"
        >
          {(
            [
              { id: 'books', Icon: BookOpen, en: 'Famous Books (10)', ta: 'பிரபல நூல்கள் (10)' },
              { id: 'stepbystep', Icon: Layers, en: 'Step-by-Step Guide', ta: 'படிப்படியான வழிகாட்டி' },
              { id: 'ways', Icon: Compass, en: 'Ways to Learn', ta: 'கற்கும் முறைகள்' },
              { id: 'academies', Icon: Award, en: 'Institutes & Certs', ta: 'நிறுவனங்கள் & சான்றிதழ்' },
            ] as const
          ).map(({ id, Icon, en, ta }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={view === id}
              onClick={() => setView(id)}
              className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                view === id ? 'bg-white text-[#1B1A17] shadow-sm' : 'text-[#5C5850] hover:text-[#1B1A17]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 text-[#9E2A2B]" />
              {isTa ? ta : en}
            </button>
          ))}
        </div>
      </div>

      {/* VIEW 1: FAMOUS ASTROLOGY BOOKS & CONTENT + LINKS */}
      {view === 'books' && (
        <div className="space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {(
                [
                  ['all', 'All Traditions', 'அனைத்து நூல்கள்'],
                  ['vedic_classical', 'Sanskrit & Parashari Classics', 'பராசரி & சமஸ்கிருத நூல்கள்'],
                  ['tamil_nadi', 'Tamil Siddhar & Nadi', 'தமிழ் சித்தர் & நாடி'],
                  ['kp_modern', 'KP Stellar System', 'KP நட்சத்திர முறை'],
                  ['comparative_world', 'Comparative & Hellenistic', 'ஒப்பீட்டு & கிரேக்க முறை'],
                ] as const
              ).map(([key, en, ta]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setBookFilter(key)}
                  className={`min-h-[38px] px-3.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    bookFilter === key
                      ? 'bg-[#1B1A17] text-white'
                      : 'bg-[#FAF9F6] border border-[#E6E1D7] text-[#5C5850] hover:bg-[#F3F0EA]'
                  }`}
                >
                  {isTa ? ta : en}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-64 shrink-0">
              <Search className="w-3.5 h-3.5 text-[#7B766C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isTa ? 'நூல் அல்லது ஆசிரியர் தேடுக...' : 'Filter books or authors...'}
                className="w-full min-h-[38px] pl-9 pr-3 text-xs bg-[#FAF9F6] border border-[#D3CCBE] rounded-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredBooks.map((book) => (
              <article
                key={book.id}
                className="bg-[#FAF9F6] border border-[#E6E1D7] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  {/* Quiet metadata row (Zero pills) */}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#7B766C]">
                    <span className="font-mono font-semibold text-[#9E2A2B]">{book.orderNo}</span>
                    <span aria-hidden="true">·</span>
                    <span>{book.level}</span>
                    <span aria-hidden="true">·</span>
                    <span>{book.eraOrLang}</span>
                  </div>

                  <div>
                    <h3 className="font-display text-lg sm:text-xl font-semibold text-[#1B1A17]">
                      {isTa ? book.titleTa : book.titleEn}
                    </h3>
                    <p className="text-xs font-medium text-[#9A6719] mt-0.5">
                      {isTa ? book.authorTa : book.authorEn}
                    </p>
                  </div>

                  <p className="text-xs sm:text-[13px] text-[#5C5850] leading-relaxed">
                    {isTa ? book.summaryTa : book.summaryEn}
                  </p>

                  {/* Book Chapter & Content Outline */}
                  <div className="pt-3 border-t border-[#E6E1D7] space-y-1.5">
                    <p className="text-xs font-semibold text-[#1B1A17]">
                      {isTa ? 'முக்கிய உள்ளடக்கம் & அத்தியாயங்கள்' : 'Inside the Book (Key Chapters)'}
                    </p>
                    <ul className="space-y-1 text-xs text-[#5C5850]">
                      {(isTa ? book.chaptersTa : book.chaptersEn).map((ch, idx) => (
                        <li key={idx} className="leading-relaxed">
                          • {ch}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <p className="text-xs text-[#1F6B48] pt-1">
                    <strong className="font-semibold">
                      {isTa ? 'படிக்கும் முறை: ' : 'How to Study: '}
                    </strong>
                    {isTa ? book.howToReadTa : book.howToReadEn}
                  </p>
                </div>

                {/* External Links */}
                <div className="pt-3 border-t border-[#E6E1D7] flex flex-wrap items-center gap-2">
                  <a
                    href={book.primaryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[38px] px-4 rounded-full bg-[#1B1A17] hover:bg-[#33312C] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    {book.primaryLinkLabelEn}
                  </a>
                  {book.secondaryUrl && book.secondaryLinkLabelEn && (
                    <a
                      href={book.secondaryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[38px] px-4 rounded-full border border-[#D3CCBE] bg-white hover:bg-[#F3F0EA] text-[#1B1A17] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-[#9E2A2B]" />
                      {book.secondaryLinkLabelEn}
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* VIEW 2: STEP-BY-STEP GUIDE (INTERACTIVE 6-STAGE ROADMAP) */}
      {view === 'stepbystep' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Stage Selector */}
          <div className="lg:col-span-5 bg-[#FAF9F6] border border-[#E6E1D7] rounded-2xl divide-y divide-[#E6E1D7] overflow-hidden">
            {STEP_BY_STEP_LEARNING_PATH.map((st) => {
              const active = st.stepNo === activeStage.stepNo;
              const done = completedStages.includes(st.stepNo);
              return (
                <button
                  key={st.stepNo}
                  type="button"
                  onClick={() => setActiveStageNo(st.stepNo)}
                  className={`w-full px-5 py-4 text-left flex items-start justify-between gap-3 transition-colors ${
                    active ? 'bg-white' : 'hover:bg-white/60'
                  }`}
                >
                  <div>
                    <p className="text-[11px] font-mono tabular-nums text-[#7B766C]">
                      {isTa ? `நிலை ${st.stepNo} · ${st.durationTa}` : `Stage ${st.stepNo} · ${st.durationEn}`}
                    </p>
                    <p className={`mt-1 text-sm font-semibold ${active ? 'text-[#9E2A2B]' : 'text-[#1B1A17]'}`}>
                      {isTa ? st.stageTa : st.stageEn}
                    </p>
                  </div>
                  {done && <CheckCircle2 className="w-4 h-4 text-[#1F6B48] shrink-0 mt-1" />}
                </button>
              );
            })}
          </div>

          {/* Active Stage Deep Breakdown */}
          <div className="lg:col-span-7 bg-[#FAF9F6] border border-[#E6E1D7] rounded-2xl p-6 sm:p-7 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-[#E6E1D7] pb-4">
              <div>
                <p className="text-xs font-mono font-semibold text-[#9A6719]">
                  {isTa
                    ? `படி ${activeStage.stepNo} · ${activeStage.durationTa}`
                    : `Stage ${activeStage.stepNo} · ${activeStage.durationEn}`}
                </p>
                <h3 className="mt-1 font-display text-xl sm:text-2xl font-semibold text-[#1B1A17]">
                  {isTa ? activeStage.stageTa : activeStage.stageEn}
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-[#5C5850] leading-relaxed">
                  {isTa ? activeStage.focusTa : activeStage.focusEn}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleStageComplete(activeStage.stepNo)}
                className={`min-h-[38px] px-4 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                  completedStages.includes(activeStage.stepNo)
                    ? 'bg-[#1F6B48] text-white'
                    : 'border border-[#D3CCBE] bg-white text-[#1B1A17] hover:bg-[#F3F0EA]'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {completedStages.includes(activeStage.stepNo)
                  ? isTa ? 'நிறைவு செய்யப்பட்டது' : 'Completed'
                  : isTa ? 'முடித்ததாகக் குறிக்க' : 'Mark Completed'}
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#1B1A17]">
                {isTa ? 'இந்நிலையில் கற்க வேண்டியவை' : 'Core Topics to Master'}
              </p>
              <ul className="space-y-2 text-xs sm:text-sm text-[#5C5850]">
                {(isTa ? activeStage.topicsTa : activeStage.topicsEn).map((topic, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span className="font-mono text-xs font-semibold text-[#9E2A2B]">0{i + 1}.</span>
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Paired Books */}
            <div className="space-y-2 pt-3 border-t border-[#E6E1D7]">
              <p className="text-xs font-semibold text-[#1B1A17]">
                {isTa ? 'பரிந்துரைக்கப்படும் நூல்கள் & இணைப்புகள்' : 'Books to Pair With This Stage'}
              </p>
              <div className="flex flex-wrap gap-2">
                {activeStage.recommendedBookIds.map((id) => {
                  const bk = FAMOUS_ASTRO_BOOKS.find((b) => b.id === id);
                  if (!bk) return null;
                  return (
                    <a
                      key={bk.id}
                      href={bk.primaryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[38px] px-4 rounded-full border border-[#D3CCBE] bg-white hover:bg-[#F3F0EA] text-xs font-semibold text-[#1B1A17] inline-flex items-center gap-1.5"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#9A6719]" />
                      {isTa ? bk.titleTa : bk.titleEn}
                      <ExternalLink className="w-3 h-3 text-[#7B766C]" />
                    </a>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#E6E1D7]">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[#1F6B48]">
                  {isTa ? 'இந்தச் செயலியில் நேரடிப் பயிற்சி' : 'Hands-On Lab Inside This App'}
                </p>
                <p className="text-xs text-[#5C5850] leading-relaxed">
                  {isTa ? activeStage.practiceInAppTa : activeStage.practiceInAppEn}
                </p>
                {onJumpToAppTool && (
                  <button
                    type="button"
                    onClick={() => onJumpToAppTool(mapStepToAppTool(activeStage.stepNo))}
                    className="mt-1 text-xs font-semibold text-[#9E2A2B] hover:underline"
                  >
                    {isTa ? 'பயிற்சிப் பகுதியைத் திற →' : 'Open Practice Workspace →'}
                  </button>
                )}
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-[#9E2A2B]">
                  {isTa ? 'தவிர்க்க வேண்டிய பொதுவான தவறு' : 'Common Beginner Pitfall'}
                </p>
                <p className="text-xs text-[#5C5850] leading-relaxed">
                  {isTa ? activeStage.mistakeToAvoidTa : activeStage.mistakeToAvoidEn}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 3: WAYS TO LEARN ASTROLOGY (5 PATHWAYS) */}
      {view === 'ways' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {LEARNING_PATHWAYS.map((path) => (
            <div
              key={path.id}
              className="bg-[#FAF9F6] border border-[#E6E1D7] rounded-2xl p-6 space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-2.5">
                <p className="text-xs font-mono text-[#9A6719]">
                  {isTa ? path.timelineTa : path.timelineEn}
                </p>
                <h3 className="font-display text-lg sm:text-xl font-semibold text-[#1B1A17]">
                  {isTa ? path.titleTa : path.titleEn}
                </h3>
                <p className="text-xs font-semibold text-[#1F6B48]">
                  {isTa ? `யாருக்கு சிறந்தது: ${path.bestForTa}` : `Best For: ${path.bestForEn}`}
                </p>
                <p className="text-xs sm:text-[13px] text-[#5C5850] leading-relaxed">
                  {isTa ? path.structureTa : path.structureEn}
                </p>
              </div>

              <div className="pt-3 border-t border-[#E6E1D7] text-xs text-[#1B1A17]">
                <strong className="font-semibold">
                  {isTa ? 'பெறும் தகுதி: ' : 'Outcome: '}
                </strong>
                <span className="text-[#5C5850]">{isTa ? path.outcomeTa : path.outcomeEn}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* VIEW 4: ACADEMIES, INSTITUTES & CERTIFICATIONS */}
      {view === 'academies' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {ASTRO_ACADEMIES.map((inst) => (
            <article
              key={inst.id}
              className="bg-[#FAF9F6] border border-[#E6E1D7] rounded-2xl p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#7B766C]">
                  <span>{isTa ? inst.typeTa : inst.typeEn}</span>
                  <span aria-hidden="true">·</span>
                  <span>{inst.languages}</span>
                </div>

                <div>
                  <h3 className="font-display text-lg sm:text-xl font-semibold text-[#1B1A17]">
                    {isTa ? inst.nameTa : inst.nameEn}
                  </h3>
                  <p className="mt-1 text-xs text-[#5C5850] inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#9E2A2B] shrink-0" />
                    <span>{isTa ? inst.locationTa : inst.locationEn}</span>
                  </p>
                </div>

                <p className="text-xs sm:text-[13px] text-[#5C5850] leading-relaxed">
                  {isTa ? inst.overviewTa : inst.overviewEn}
                </p>

                <div className="pt-3 border-t border-[#E6E1D7] space-y-1.5">
                  <p className="text-xs font-semibold text-[#1B1A17] inline-flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-[#9A6719]" />
                    <span>{isTa ? 'பட்டங்கள் & சான்றிதழ்கள்' : 'Certifications & Degrees Offered'}</span>
                  </p>
                  <p className="text-xs text-[#5C5850] leading-relaxed">
                    {(isTa ? inst.certificationsTa : inst.certificationsEn).join(' · ')}
                  </p>
                  <p className="text-[11px] font-mono text-[#7B766C]">{inst.mode}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E6E1D7] flex items-center justify-between gap-2">
                <a
                  href={inst.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[38px] px-4 rounded-full bg-[#1B1A17] hover:bg-[#33312C] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {isTa ? 'அதிகாரப்பூர்வ தளம் & விவரம்' : 'Visit Official Site'}
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
