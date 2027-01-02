import { useEffect, useMemo, useState } from 'react';
import { Calendar, Compass, Heart, Menu, Moon, Palette, Search, Sparkles, Sun } from 'lucide-react';
import { AdvancedSearchModal } from './components/AdvancedSearchModal';
import { AppMenuDrawer, type MenuCluster } from './components/AppMenuDrawer';
import { AiReportModal } from './components/AiReportModal';
import { AstroBrandMark } from './components/AstroBrandMark';
import { AstroChatbot } from './components/AstroChatbot';
import { BirthChartPdfBook } from './components/BirthChartPdfBook';
import { CalendarTab } from './components/CalendarTab';
import { ExploreHubTab, type ExploreSubKey } from './components/ExploreHubTab';
import type { ReportSectionKey } from './components/FamousAstroReport';
import { HomeTab } from './components/HomeTab';
import { JathagamModal, type JathagamModalMode } from './components/JathagamModal';
import { JathagamTab } from './components/JathagamTab';
import { PageFlowRail, type FlowStep } from './components/PageFlowRail';
import { PoruthamTab } from './components/PoruthamTab';
import { DEFAULT_PROFILES } from './data/constants';
import { BRAND_NAME, EXPLORE_SUBTABS, FOOTER_COPY, HORIZON_LABELS, JATHAGAM_SUBTABS, LANGUAGE_OPTIONS, NAV_LABELS, pickLang, THEME_LABELS } from './data/i18n';
import { calculateChart } from './engine/ephemeris';
import type {
  AppTab,
  AyanamsaSystem,
  BirthProfile,
  FontScale,
  Language,
  NodeType,
} from './types/astro';

const STORAGE_PROFILES = 'astrovidya_profiles_v1';
const STORAGE_ACTIVE_ID = 'astrovidya_active_profile_v1';
const STORAGE_LANG = 'astrovidya_lang_v1';
const STORAGE_SCALE = 'astrovidya_scale_v1';
const STORAGE_THEME = 'velayutham_theme_v1';

type UiTheme = 'alabaster' | 'parchment' | 'midnight';
const THEME_ORDER: UiTheme[] = ['alabaster', 'parchment', 'midnight'];
const VALID_LANGS: Language[] = ['en', 'ta', 'hi', 'te', 'ml', 'kn', 'sa'];

type PrimaryNavKey = 'home' | 'jathagam' | 'calendar' | 'porutham' | 'explore';
type JathagamSubKey = 'report' | 'overview' | 'directory' | 'solar' | 'katam' | 'dasa' | 'frameworks';
type CalendarHorizonKey = 'today' | 'week' | 'month' | 'quarter' | 'half' | 'year';

const NAV_ITEMS: Array<{ key: PrimaryNavKey; Icon: typeof Calendar }> = [
  { key: 'home', Icon: Sun },
  { key: 'jathagam', Icon: Sparkles },
  { key: 'calendar', Icon: Calendar },
  { key: 'porutham', Icon: Heart },
  { key: 'explore', Icon: Compass },
];

function getInitialDateIso(): string {
  const now = new Date();
  const iso = now.toISOString().slice(0, 10);
  if (iso >= '2026-01-01' && iso <= '2027-12-31') return iso;
  return '2026-12-30';
}

export default function App() {
  const [activeTab, setActiveTab] = useState<PrimaryNavKey>('home');
  const [jathagamSub, setJathagamSub] = useState<JathagamSubKey>('report');
  const [calendarHorizon, setCalendarHorizon] = useState<CalendarHorizonKey>('today');
  const [exploreSub, setExploreSub] = useState<ExploreSubKey>('systems');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LANG) as Language | null;
      return saved && VALID_LANGS.includes(saved) ? saved : 'en';
    } catch {
      return 'en';
    }
  });
  const [fontScale, setFontScale] = useState<FontScale>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SCALE);
      return saved === 'lg' || saved === 'xl' ? saved : 'md';
    } catch {
      return 'md';
    }
  });
  const [theme, setTheme] = useState<UiTheme>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME) as UiTheme | null;
      return saved && THEME_ORDER.includes(saved) ? saved : 'alabaster';
    } catch {
      return 'alabaster';
    }
  });
  const [profiles, setProfiles] = useState<BirthProfile[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PROFILES);
      const parsed = raw ? JSON.parse(raw) : null;
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_PROFILES;
    } catch {
      return DEFAULT_PROFILES;
    }
  });
  const [activeProfileId, setActiveProfileId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_ACTIVE_ID) || DEFAULT_PROFILES[0].id;
    } catch {
      return DEFAULT_PROFILES[0].id;
    }
  });
  const [ayanamsa, setAyanamsa] = useState<AyanamsaSystem>('lahiri');
  const [nodeType, setNodeType] = useState<NodeType>('mean');
  const [selectedDateIso, setSelectedDateIso] = useState<string>(getInitialDateIso);
  const [showPdfBook, setShowPdfBook] = useState(false);
  const [showAiReport, setShowAiReport] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [reportSection, setReportSection] = useState<ReportSectionKey>('all');
  const [top50Query, setTop50Query] = useState('');
  const [profileModal, setProfileModal] = useState<{
    open: boolean;
    mode: JathagamModalMode;
    editingProfile?: BirthProfile | null;
  }>({
    open: false,
    mode: 'form',
    editingProfile: null,
  });

  const openProfileModal = (mode: JathagamModalMode, editingProfile?: BirthProfile) => {
    setProfileModal({ open: true, mode, editingProfile: editingProfile ?? null });
  };

  useEffect(() => {
    document.documentElement.dataset.lang = lang;
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(STORAGE_LANG, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  useEffect(() => {
    document.documentElement.dataset.scale = fontScale;
    try {
      localStorage.setItem(STORAGE_SCALE, fontScale);
    } catch {
      // ignore
    }
  }, [fontScale]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(STORAGE_THEME, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROFILES, JSON.stringify(profiles));
    } catch {
      // ignore
    }
  }, [profiles]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ACTIVE_ID, activeProfileId);
    } catch {
      // ignore
    }
  }, [activeProfileId]);

  const cycleTheme = () => {
    setTheme((prev) => THEME_ORDER[(THEME_ORDER.indexOf(prev) + 1) % THEME_ORDER.length]);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape' && searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen]);

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeProfileId) || profiles[0],
    [profiles, activeProfileId]
  );

  const activeChart = useMemo(
    () => calculateChart(activeProfile, ayanamsa, nodeType),
    [activeProfile, ayanamsa, nodeType]
  );

  const handleUpdateProfile = (updated: BirthProfile) => {
    setProfiles((prev) =>
      prev.some((p) => p.id === updated.id)
        ? prev.map((p) => (p.id === updated.id ? updated : p))
        : [updated, ...prev]
    );
    setActiveProfileId(updated.id);
  };

  const handleDeleteProfile = (id: string) => {
    if (profiles.length <= 1) return;
    const remaining = profiles.filter((p) => p.id !== id);
    setProfiles(remaining);
    if (activeProfileId === id) {
      setActiveProfileId(remaining[0].id);
    }
  };

  const handleTabChange = (tab: AppTab) => {
    if (tab === 'systems' || tab === 'vastu' || tab === 'academy' || tab === 'profile') {
      setExploreSub(tab === 'profile' ? 'utilities' : tab);
      setActiveTab('explore');
    } else {
      setActiveTab(tab);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openExploreSub = (sub: ExploreSubKey) => {
    setExploreSub(sub);
    setActiveTab('explore');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const menuClusters: MenuCluster[] = [
    {
      key: 'home',
      titleEn: 'Home & Consultation',
      titleTa: 'முகப்பு & ஆலோசனை',
      items: [
        { id: 'home-main', labelEn: 'Astrologer Desk', labelTa: 'ஜோதிடர் மேசை', active: activeTab === 'home', onSelect: () => handleTabChange('home') },
        { id: 'home-upload', labelEn: 'Upload Jathagam Modal', labelTa: 'ஜாதகம் பதிவேற்றம்', active: false, onSelect: () => openProfileModal('upload') },
        { id: 'home-ai-report', labelEn: 'AI Report (Excel/DOC/PDF)', labelTa: 'AI அறிக்கை (Excel/DOC/PDF)', active: false, onSelect: () => setShowAiReport(true) },
        { id: 'home-pdf', labelEn: 'Complete Birth Chart PDF', labelTa: 'முழு ஜாதக PDF', active: false, onSelect: () => setShowPdfBook(true) },
        { id: 'home-chatbot', labelEn: 'Jyotisha AI Chatbot', labelTa: 'ஜோதிட AI உரையாடல்', active: chatOpen, onSelect: () => setChatOpen(true) },
      ],
    },
    {
      key: 'jathagam',
      titleEn: 'Jathagam & Charts',
      titleTa: 'ஜாதகம் & கட்டங்கள்',
      items: [
        { id: 'j-report', labelEn: JATHAGAM_SUBTABS.report[lang], labelTa: JATHAGAM_SUBTABS.report.ta, active: activeTab === 'jathagam' && jathagamSub === 'report', onSelect: () => { setActiveTab('jathagam'); setJathagamSub('report'); } },
        { id: 'j-overview', labelEn: JATHAGAM_SUBTABS.overview[lang], labelTa: JATHAGAM_SUBTABS.overview.ta, active: activeTab === 'jathagam' && jathagamSub === 'overview', onSelect: () => { setActiveTab('jathagam'); setJathagamSub('overview'); } },
        { id: 'j-directory', labelEn: JATHAGAM_SUBTABS.directory[lang], labelTa: JATHAGAM_SUBTABS.directory.ta, active: activeTab === 'jathagam' && jathagamSub === 'directory', onSelect: () => { setActiveTab('jathagam'); setJathagamSub('directory'); } },
        { id: 'j-solar', labelEn: JATHAGAM_SUBTABS.solar[lang], labelTa: JATHAGAM_SUBTABS.solar.ta, active: activeTab === 'jathagam' && jathagamSub === 'solar', onSelect: () => { setActiveTab('jathagam'); setJathagamSub('solar'); } },
        { id: 'j-katam', labelEn: JATHAGAM_SUBTABS.katam[lang], labelTa: JATHAGAM_SUBTABS.katam.ta, active: activeTab === 'jathagam' && jathagamSub === 'katam', onSelect: () => { setActiveTab('jathagam'); setJathagamSub('katam'); } },
        { id: 'j-dasa', labelEn: JATHAGAM_SUBTABS.dasa[lang], labelTa: JATHAGAM_SUBTABS.dasa.ta, active: activeTab === 'jathagam' && jathagamSub === 'dasa', onSelect: () => { setActiveTab('jathagam'); setJathagamSub('dasa'); } },
        { id: 'j-frameworks', labelEn: JATHAGAM_SUBTABS.frameworks[lang], labelTa: JATHAGAM_SUBTABS.frameworks.ta, active: activeTab === 'jathagam' && jathagamSub === 'frameworks', onSelect: () => { setActiveTab('jathagam'); setJathagamSub('frameworks'); } },
        { id: 'j-experts', labelEn: 'Astrologers, Forums & Quiz', labelTa: 'பிரபல ஜோதிடர் & Quiz', active: activeTab === 'jathagam' && jathagamSub === 'report' && reportSection === 'experts', onSelect: () => { setActiveTab('jathagam'); setJathagamSub('report'); setReportSection('experts'); } },
        { id: 'j-ai-report', labelEn: pickLang(lang, { en: 'AI Report & Export', ta: 'AI அறிக்கை & பதிவிறக்கம்', hi: 'रिपोर्ट एवं निर्यात', te: 'రిపోర్ట్ & ఎక్స్‌పోర్ట్', ml: 'റിപ്പോർട്ട് & എക്സ്പോർട്ട്', kn: 'ವರದಿ ಮತ್ತು ರಫ್ತು', sa: 'प्रतिवेदनम्' }), labelTa: 'AI அறிக்கை & பதிவிறக்கம்', active: false, onSelect: () => setShowAiReport(true) },
        { id: 'j-new', labelEn: pickLang(lang, { en: 'Add Birth Profile', ta: 'புதிய பிறப்புப் படிவம்', hi: 'नई कुण्डली जोड़ें', te: 'కొత్త జాతకం', ml: 'പുതിയ ജാതകം', kn: 'ಹೊಸ ಜಾತಕ', sa: 'नवजातकम्' }), labelTa: 'புதிய பிறப்புப் படிவம்', active: false, onSelect: () => openProfileModal('form') },
      ],
    },
    {
      key: 'calendar',
      titleEn: NAV_LABELS.calendar[lang],
      titleTa: 'நாள்காட்டி & பஞ்சாங்கம்',
      items: [
        { id: 'c-today', labelEn: HORIZON_LABELS.today[lang], labelTa: HORIZON_LABELS.today.ta, active: activeTab === 'calendar' && calendarHorizon === 'today', onSelect: () => { setActiveTab('calendar'); setCalendarHorizon('today'); } },
        { id: 'c-week', labelEn: HORIZON_LABELS.week[lang], labelTa: HORIZON_LABELS.week.ta, active: activeTab === 'calendar' && calendarHorizon === 'week', onSelect: () => { setActiveTab('calendar'); setCalendarHorizon('week'); } },
        { id: 'c-month', labelEn: HORIZON_LABELS.month[lang], labelTa: HORIZON_LABELS.month.ta, active: activeTab === 'calendar' && calendarHorizon === 'month', onSelect: () => { setActiveTab('calendar'); setCalendarHorizon('month'); } },
        { id: 'c-quarter', labelEn: HORIZON_LABELS.quarter[lang], labelTa: HORIZON_LABELS.quarter.ta, active: activeTab === 'calendar' && calendarHorizon === 'quarter', onSelect: () => { setActiveTab('calendar'); setCalendarHorizon('quarter'); } },
        { id: 'c-half', labelEn: HORIZON_LABELS.half[lang], labelTa: HORIZON_LABELS.half.ta, active: activeTab === 'calendar' && calendarHorizon === 'half', onSelect: () => { setActiveTab('calendar'); setCalendarHorizon('half'); } },
        { id: 'c-year', labelEn: HORIZON_LABELS.year[lang], labelTa: HORIZON_LABELS.year.ta, active: activeTab === 'calendar' && calendarHorizon === 'year', onSelect: () => { setActiveTab('calendar'); setCalendarHorizon('year'); } },
      ],
    },
    {
      key: 'porutham',
      titleEn: NAV_LABELS.porutham[lang],
      titleTa: 'திருமணப் பொருத்தம்',
      items: [
        { id: 'p-10', labelEn: pickLang(lang, { en: '10-Porutham & Dosham', ta: '10 பொருத்தம் & தோஷம்', hi: 'दशक मिलान एवं दोष', te: '10 పొంతనలు & దోషం', ml: '10 പൊരുത്തം & ദോഷം', kn: '10 ಹೊಂದಾಣಿಕೆ ಮತ್ತು ದೋಷ', sa: 'दशमेलनं दोषश्च' }), labelTa: '10 பொருத்தம் & தோஷம்', active: activeTab === 'porutham', onSelect: () => handleTabChange('porutham') },
      ],
    },
    {
      key: 'explore',
      titleEn: NAV_LABELS.explore[lang],
      titleTa: 'முறைகள், வாஸ்து & உதவி',
      items: [
        { id: 'e-nadi', labelEn: EXPLORE_SUBTABS.nadi[lang], labelTa: EXPLORE_SUBTABS.nadi.ta, active: activeTab === 'explore' && exploreSub === 'nadi', onSelect: () => openExploreSub('nadi') },
        { id: 'e-parigaram', labelEn: EXPLORE_SUBTABS.parigaram[lang], labelTa: EXPLORE_SUBTABS.parigaram.ta, active: activeTab === 'explore' && exploreSub === 'parigaram', onSelect: () => openExploreSub('parigaram') },
        { id: 'e-systems', labelEn: EXPLORE_SUBTABS.systems[lang], labelTa: EXPLORE_SUBTABS.systems.ta, active: activeTab === 'explore' && exploreSub === 'systems', onSelect: () => openExploreSub('systems') },
        { id: 'e-vastu', labelEn: EXPLORE_SUBTABS.vastu[lang], labelTa: EXPLORE_SUBTABS.vastu.ta, active: activeTab === 'explore' && exploreSub === 'vastu', onSelect: () => openExploreSub('vastu') },
        { id: 'e-academy', labelEn: EXPLORE_SUBTABS.academy[lang], labelTa: EXPLORE_SUBTABS.academy.ta, active: activeTab === 'explore' && exploreSub === 'academy', onSelect: () => openExploreSub('academy') },
        { id: 'e-utilities', labelEn: EXPLORE_SUBTABS.utilities[lang], labelTa: EXPLORE_SUBTABS.utilities.ta, active: activeTab === 'explore' && exploreSub === 'utilities', onSelect: () => openExploreSub('utilities') },
        { id: 'e-faqs', labelEn: EXPLORE_SUBTABS.faqs[lang], labelTa: EXPLORE_SUBTABS.faqs.ta, active: activeTab === 'explore' && exploreSub === 'faqs', onSelect: () => openExploreSub('faqs') },
        { id: 'e-contact', labelEn: EXPLORE_SUBTABS.contact[lang], labelTa: EXPLORE_SUBTABS.contact.ta, active: activeTab === 'explore' && exploreSub === 'contact', onSelect: () => openExploreSub('contact') },
      ],
    },
  ];

  const activeCluster = menuClusters.find((c) => c.key === activeTab) || menuClusters[0];

  // Dynamic Start-to-End Flowchart steps for EVERY page
  const flowConfig: { titleEn: string; titleTa: string; activeStepId: string; steps: FlowStep[] } = useMemo(() => {
    if (activeTab === 'jathagam') {
      return {
        titleEn: 'Jathagam Journey',
        titleTa: 'ஜாதக செயல்முறை',
        activeStepId: jathagamSub,
        steps: [
          { id: 'upload', labelEn: 'Birth Details / Upload', labelTa: 'பிறப்பு விவரம் / பதிவேற்றம்', hintEn: 'Enter mandatory data or scan Jathagam', hintTa: 'கட்டாய விவரம் அல்லது ஸ்கேன்', onClick: () => openProfileModal('upload') },
          { id: 'directory', labelEn: 'Saved People & Edit', labelTa: 'நபர்கள் பட்டியல் & திருத்தம்', hintEn: 'Switch or edit saved Jathagams', hintTa: 'ஜாதக விவரம் மாற்ற', onClick: () => setJathagamSub('directory') },
          { id: 'overview', labelEn: 'D-1, D-9 & Matrices', labelTa: 'ராசி, அம்சம் & மேட்ரிக்ஸ்', hintEn: 'Conjunctions, Gartner & SAV heatmap', hintTa: 'சேர்க்கை, கார்ட்னர், பரல்கள்', onClick: () => setJathagamSub('overview') },
          { id: 'solar', labelEn: 'Solar System View', labelTa: 'கோள் மண்டலப் பார்வை', hintEn: 'Click planets & aspects live', hintTa: 'கிரகப் பார்வைகள்', onClick: () => setJathagamSub('solar') },
          { id: 'katam', labelEn: 'Tamil Katam Grid', labelTa: 'தமிழ் ஜாதகக் கட்டம்', hintEn: 'Traditional filled or skeleton', hintTa: 'பொதுவான தமிழ் வடிவம்', onClick: () => setJathagamSub('katam') },
          { id: 'dasa', labelEn: '80-Year Dasa Forecast', labelTa: '80 ஆண்டு திசை பலன்', hintEn: 'Mahadasa → Bhukti timeline', hintTa: 'தசா–புத்தி அட்டவணை', onClick: () => setJathagamSub('dasa') },
          { id: 'frameworks', labelEn: 'Frameworks (Img & Video)', labelTa: 'ஜாதக முறைகள் (படம் & வீடியோ)', hintEn: 'South, North, KP, Nadi & Matrimony', hintTa: 'அனைத்து முறை விளக்கம்', onClick: () => setJathagamSub('frameworks') },
          { id: 'pdf', labelEn: 'Export Complete PDF', labelTa: 'முழு PDF பதிவிறக்கம்', hintEn: '5-page printable A4 report', hintTa: '5 பக்க அச்சு அறிக்கை', onClick: () => setShowPdfBook(true) },
        ],
      };
    }
    if (activeTab === 'calendar') {
      return {
        titleEn: 'Calendar Flow',
        titleTa: 'நாள்காட்டி வரிசை',
        activeStepId: calendarHorizon,
        steps: [
          { id: 'today', labelEn: 'Today Daily Sheet', labelTa: 'இன்றைய பஞ்சாங்கம்', hintEn: 'Tithi, star & Gowri timings', hintTa: 'திதி, நட்சத்திரம், நல்ல நேரம்', onClick: () => setCalendarHorizon('today') },
          { id: 'week', labelEn: 'Weekly Horizon', labelTa: 'வாராந்திர பார்வை', hintEn: '7-day scan & Muhurthams', hintTa: '7 நாள் சுப நாட்கள்', onClick: () => setCalendarHorizon('week') },
          { id: 'month', labelEn: 'Monthly Grid', labelTa: 'மாத நாள்காட்டி', hintEn: 'Amavasai, Pournami & festivals', hintTa: 'அமாவாசை, பௌர்ணமி', onClick: () => setCalendarHorizon('month') },
          { id: 'quarter', labelEn: 'Quarterly Plan', labelTa: 'காலாண்டு திட்டம்', hintEn: '3-month Peyarchi summary', hintTa: '3 மாதப் பெயர்ச்சி', onClick: () => setCalendarHorizon('quarter') },
          { id: 'half', labelEn: 'Half-Yearly View', labelTa: 'அரையாண்டு பார்வை', hintEn: 'H1 / H2 major shifts', hintTa: 'முக்கிய மாற்றங்கள்', onClick: () => setCalendarHorizon('half') },
          { id: 'year', labelEn: 'Yearly Overview', labelTa: 'ஆண்டு முழுப் பார்வை', hintEn: '2026–2027 annual roadmap', hintTa: '2026–2027 அட்டவணை', onClick: () => setCalendarHorizon('year') },
        ],
      };
    }
    if (activeTab === 'porutham') {
      return {
        titleEn: 'Matching Flow',
        titleTa: 'பொருத்த வரிசை',
        activeStepId: 'score',
        steps: [
          { id: 'bride', labelEn: 'Bride Star / Chart', labelTa: 'மணப்பெண் நட்சத்திரம்', hintEn: 'Select profile or star', hintTa: 'ஜாதகம் / நட்சத்திரம்', onClick: () => window.scrollTo({ top: 0, behavior: 'smooth' }) },
          { id: 'groom', labelEn: 'Groom Star / Chart', labelTa: 'மணமகன் நட்சத்திரம்', hintEn: 'Select profile or star', hintTa: 'ஜாதகம் / நட்சத்திரம்', onClick: () => window.scrollTo({ top: 0, behavior: 'smooth' }) },
          { id: 'score', labelEn: '10-Porutham Check', labelTa: '10 பொருத்தக் கணிப்பு', hintEn: 'Strict Bride → Groom count', hintTa: 'பெண் → ஆண் எண்ணிக்கை', onClick: () => window.scrollTo({ top: 380, behavior: 'smooth' }) },
          { id: 'dosham', labelEn: 'Rajju, Gothram & Dosham', labelTa: 'ரஜ்ஜு, கோத்திரம் & தோஷம்', hintEn: 'Chevvai, Naga & Dasa Sandhi', hintTa: 'செவ்வாய், நாக, தசா சந்தி', onClick: () => window.scrollTo({ top: 680, behavior: 'smooth' }) },
          { id: 'parigaram', labelEn: 'Pre-Marriage Parigaram', labelTa: 'திருமண முன் பரிகாரம்', hintEn: 'Temples, Homam & timings', hintTa: 'கோயில், ஹோமம் & நேரம்', onClick: () => document.getElementById('porutham-premarriage-parigaram')?.scrollIntoView({ behavior: 'smooth' }) },
          { id: 'best-stars', labelEn: 'Best Rasi & Star Plan', labelTa: 'சிறந்த ராசி & நட்சத்திரம்', hintEn: 'Top matches for Bride & Groom', hintTa: 'பெண் / ஆண் சிறந்த வரன்', onClick: () => document.getElementById('porutham-best-matches')?.scrollIntoView({ behavior: 'smooth' }) },
          { id: 'verdict', labelEn: 'Verdict & Share PDF', labelTa: 'முடிவு & பகிர்வு', hintEn: 'Uthamam / Madhyamam / Print', hintTa: 'உத்தமம் / மத்திமம் / அச்சு', onClick: () => window.print() },
        ],
      };
    }
    if (activeTab === 'explore') {
      return {
        titleEn: 'Explore Path',
        titleTa: 'ஆய்வுப் பாதை',
        activeStepId: exploreSub,
        steps: [
          { id: 'nadi', labelEn: 'Nadi Josiyam Leaves', labelTa: 'நாடி ஜோதிடம்', hintEn: 'Thumb Rekha & 14 Kandams', hintTa: 'கைரேகை & 14 காண்டம்', onClick: () => setExploreSub('nadi') },
          { id: 'parigaram', labelEn: 'Parigaram & Temple Maps', labelTa: 'பரிகாரம் & கோயில் வழிகள்', hintEn: 'Rasi & transit remedies', hintTa: 'ராசி, பெயர்ச்சி, Maps', onClick: () => setExploreSub('parigaram') },
          { id: 'systems', labelEn: 'World Astro Systems', labelTa: 'உலக ஜோதிட முறைகள்', hintEn: 'Tamil, Hindi, Western, KP', hintTa: 'தமிழ், இந்தி, மேற்கத்திய', onClick: () => setExploreSub('systems') },
          { id: 'vastu', labelEn: 'Vastu Mandala Plan', labelTa: 'வாஸ்து மண்டலம்', hintEn: '3×3 room harmony & remedies', hintTa: '3×3 அறை & பரிகாரம்', onClick: () => setExploreSub('vastu') },
          { id: 'academy', labelEn: 'Books, Academy & Certs', labelTa: 'நூல்கள், அகாடமி & சான்றிதழ்', hintEn: 'Classics, 6-stage guide & institutes', hintTa: 'மூல நூல்கள் & நிறுவனங்கள்', onClick: () => setExploreSub('academy') },
          { id: 'utilities', labelEn: 'Cultural Utilities', labelTa: 'தமிழ் பயன்பாடுகள்', hintEn: 'Names, Omens, Temples, Scale', hintTa: 'பெயர்கள், கோவில்கள்', onClick: () => setExploreSub('utilities') },
          { id: 'faqs', labelEn: 'Check FAQs', labelTa: 'கேள்வி–பதில்', hintEn: 'Quick answers & formulas', hintTa: 'சந்தேகத் தீர்வுகள்', onClick: () => setExploreSub('faqs') },
          { id: 'contact', labelEn: 'Book Consultation', labelTa: 'ஆலோசனை தொடர்பு', hintEn: 'Send inquiry or WhatsApp', hintTa: 'செய்தி அனுப்பவும்', onClick: () => setExploreSub('contact') },
        ],
      };
    }
    return {
      titleEn: 'Quick Start Flow',
      titleTa: 'தொடக்க வழிமுறை',
      activeStepId: 'desk',
      steps: [
        { id: 'desk', labelEn: 'Check Daily Summary', labelTa: 'இன்றைய சுருக்கம்', hintEn: 'View active profile & transits', hintTa: 'ஜாதக & பெயர்ச்சி பார்வை' },
        { id: 'upload', labelEn: 'Upload / Add Jathagam', labelTa: 'ஜாதகம் சேர்க்க', hintEn: 'Open mandatory modal form', hintTa: 'புதிய விவரப் படிவம்', onClick: () => openProfileModal('upload') },
        { id: 'charts', labelEn: 'Inspect Full Charts', labelTa: 'முழுக் கட்டம் காண', hintEn: 'Clustering, Katam & 80-Yr Dasa', hintTa: 'குழுமம், கட்டம், திசை', onClick: () => handleTabChange('jathagam') },
        { id: 'calendar', labelEn: 'Plan Key Dates', labelTa: 'சுப நாட்கள் திட்டமிடு', hintEn: 'Today to Yearly Panchangam', hintTa: 'இன்று முதல் ஆண்டு வரை', onClick: () => handleTabChange('calendar') },
        { id: 'pdf', labelEn: 'AI Report & Export', labelTa: 'AI அறிக்கை / PDF / Excel', hintEn: 'Excel, DOC, PDF & Print', hintTa: 'Excel, DOC, PDF & அச்சு', onClick: () => setShowAiReport(true) },
      ],
    };
  }, [activeTab, jathagamSub, calendarHorizon, exploreSub]);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1B1A17] flex flex-col">
      {/* Top Bar Contract: strictly 3 zones, single line */}
      <header className="sticky top-0 z-30 bg-[#FAF9F6]/94 backdrop-blur-md border-b border-[#E6E1D7] no-print">
        <div className="max-w-[1440px] mx-auto h-14 lg:h-16 px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4 lg:gap-8">
          {/* Zone 1: Menu button (all viewports) + Wordmark */}
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="min-w-[36px] min-h-[36px] sm:min-w-[38px] sm:min-h-[38px] rounded-lg border border-[#E6E1D7] bg-white flex items-center justify-center text-[#1B1A17] hover:bg-[#F3F0EA] transition-colors shrink-0"
              aria-label="Open clustered menu"
              title={lang === 'ta' ? 'அனைத்துப் பிரிவுகள்' : 'All menus'}
            >
              <Menu className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('home')}
              className="font-display text-base sm:text-xl font-semibold tracking-tight text-[#1B1A17] whitespace-nowrap min-w-0 inline-flex items-center gap-1.5 sm:gap-2"
            >
              <AstroBrandMark className="w-6 h-6 sm:w-7 sm:h-7 shrink-0" />
              <span className="truncate">{BRAND_NAME[lang]}</span>
            </button>
          </div>

          {/* Zone 2: Google Learning Style Pill Navigation (Desktop) */}
          <nav className="hidden lg:flex items-center gap-1.5 text-sm font-medium text-[#5F6368]" aria-label="Primary navigation">
            {NAV_ITEMS.map(({ key, Icon }) => {
              const active = activeTab === key;
              return (
                <button
                  type="button"
                  key={key}
                  onClick={() => handleTabChange(key)}
                  className={`px-3.5 py-2 rounded-full whitespace-nowrap shrink-0 transition-colors inline-flex items-center gap-1.5 ${
                    active
                      ? 'bg-[#E8F0FE] text-[#1967D2] font-semibold'
                      : 'text-[#5F6368] hover:text-[#202124] hover:bg-[#F1F3F4]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={active ? 2.2 : 1.8} />
                  <span>{NAV_LABELS[key][lang]}</span>
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Right-hand corner — Advanced Search + Language selector + UI Theme toggle */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="min-w-[36px] min-h-[36px] sm:min-h-[38px] px-2 sm:px-3 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#DADCE0] bg-white text-[#202124] hover:bg-[#F1F3F4] transition-colors text-xs font-medium whitespace-nowrap shrink-0"
              title="Advanced Search (Ctrl+K)"
              aria-label="Open Advanced Search"
            >
              <Search className="w-4 h-4 text-[#1A73E8] shrink-0" />
              <span className="hidden md:inline">Advanced Search</span>
            </button>

            <label className="sr-only" htmlFor="app-lang-select">
              Select language
            </label>
            <select
              id="app-lang-select"
              value={lang}
              onChange={(e) => setLang(e.target.value as Language)}
              className="min-h-[36px] sm:min-h-[38px] max-w-[90px] sm:max-w-none pl-2 pr-1 sm:pl-2.5 sm:pr-5 text-xs font-semibold bg-[#1B1A17] text-white rounded-lg hover:bg-[#33312C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code} className="bg-white text-[#1B1A17]">
                  {opt.nativeLabel}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={cycleTheme}
              className="min-w-[38px] min-h-[38px] px-2.5 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#D3CCBE] bg-white text-[#1B1A17] hover:bg-[#F3F0EA] transition-colors text-xs font-semibold whitespace-nowrap shrink-0"
              title={`Theme: ${theme === 'alabaster' ? 'Light' : theme === 'parchment' ? 'Parchment' : 'Midnight'} (click to switch)`}
              aria-label="Switch UI theme"
            >
              {theme === 'midnight' ? (
                <Moon className="w-4 h-4 text-[#9A6719]" />
              ) : theme === 'parchment' ? (
                <Palette className="w-4 h-4 text-[#9E2A2B]" />
              ) : (
                <Sun className="w-4 h-4 text-[#9A6719]" />
              )}
              <span className="hidden sm:inline">
                {THEME_LABELS[theme][lang]}
              </span>
            </button>
          </div>
        </div>

        {/* Universal Google Learning Sub-Navigation Strip (all viewports) */}
        <div className="border-t border-[#E8EAED] bg-[#F8F9FA]/95">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-11 flex items-center gap-2 overflow-x-auto no-scrollbar">
            <span className="text-[11px] font-semibold text-[#1A73E8] whitespace-nowrap shrink-0 pr-2.5 border-r border-[#DADCE0]">
              {lang === 'ta' ? activeCluster.titleTa : activeCluster.titleEn}
            </span>
            {activeCluster.items.map((item) => (
              <button
                type="button"
                key={item.id}
                onClick={item.onSelect}
                className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  item.active
                    ? 'bg-[#1A73E8] text-white font-semibold shadow-2xs'
                    : 'text-[#5F6368] hover:text-[#202124] hover:bg-[#E8EAED]/70'
                }`}
              >
                {lang === 'ta' ? item.labelTa : item.labelEn}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Responsive Workspace + Right-Side Start-to-End Flowchart Rail */}
      <div className={`flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-24 lg:pb-12 flex flex-col xl:flex-row xl:items-start gap-6 xl:gap-8 ${showPdfBook || showAiReport ? 'no-print' : ''}`}>
        <main className="flex-1 min-w-0">
          {activeTab === 'home' && (
            <HomeTab
              lang={lang}
              activeChart={activeChart}
              profiles={profiles}
              onSelectProfile={setActiveProfileId}
              selectedDateIso={selectedDateIso}
              onChangeDate={setSelectedDateIso}
              onNavigateTab={handleTabChange}
              onOpenPdfBook={() => setShowPdfBook(true)}
              onOpenAiReport={() => setShowAiReport(true)}
              onOpenParigaram={() => openExploreSub('parigaram')}
              onOpenNadi={() => openExploreSub('nadi')}
              onOpenPeopleList={() => {
                setActiveTab('jathagam');
                setJathagamSub('directory');
              }}
              onOpenFrameworks={() => {
                setActiveTab('jathagam');
                setJathagamSub('frameworks');
              }}
              onOpenAcademy={() => openExploreSub('academy')}
              onOpenContact={() => openExploreSub('contact')}
              onOpenProfileModal={openProfileModal}
            />
          )}

          {activeTab === 'jathagam' && (
            <JathagamTab
              lang={lang}
              profiles={profiles}
              activeProfileId={activeProfile.id}
              onSelectProfile={setActiveProfileId}
              onUpdateProfile={handleUpdateProfile}
              onDeleteProfile={handleDeleteProfile}
              onOpenProfileModal={openProfileModal}
              activeChart={activeChart}
              ayanamsa={ayanamsa}
              onChangeAyanamsa={setAyanamsa}
              nodeType={nodeType}
              onChangeNodeType={setNodeType}
              onOpenPdfBook={() => setShowPdfBook(true)}
              onOpenAiReport={() => setShowAiReport(true)}
              subView={jathagamSub}
              onChangeSubView={setJathagamSub}
              onOpenAdvancedSearch={() => setSearchOpen(true)}
              reportSection={reportSection}
              onChangeReportSection={setReportSection}
              top50SearchQuery={top50Query}
            />
          )}

          {activeTab === 'calendar' && (
            <CalendarTab
              lang={lang}
              activeChart={activeChart}
              selectedDateIso={selectedDateIso}
              onChangeDate={setSelectedDateIso}
              horizon={calendarHorizon}
              onChangeHorizon={setCalendarHorizon}
              ayanamsa={ayanamsa}
              onChangeAyanamsa={setAyanamsa}
              profiles={profiles}
              activeProfileId={activeProfile.id}
              onSelectProfile={setActiveProfileId}
              onOpenProfileModal={(mode) => openProfileModal(mode)}
            />
          )}

          {activeTab === 'porutham' && (
            <PoruthamTab lang={lang} profiles={profiles} ayanamsa={ayanamsa} />
          )}

          {activeTab === 'explore' && (
            <ExploreHubTab
              lang={lang}
              activeSub={exploreSub}
              onChangeSub={setExploreSub}
              activeChart={activeChart}
              selectedDateIso={selectedDateIso}
              onChangeLang={setLang}
              fontScale={fontScale}
              onChangeFontScale={setFontScale}
              onJumpToAppTool={(target) => {
                if (target === 'frameworks') {
                  setActiveTab('jathagam');
                  setJathagamSub('frameworks');
                } else {
                  handleTabChange(target);
                }
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}
        </main>

        {/* Right-Side Start-to-End Flowchart Rail on EVERY Page */}
        <PageFlowRail
          titleEn={flowConfig.titleEn}
          titleTa={flowConfig.titleTa}
          steps={flowConfig.steps}
          activeStepId={flowConfig.activeStepId}
          lang={lang}
        />
      </div>

      {/* Editorial Footer */}
      <footer className="hidden lg:block border-t border-[#E6E1D7] bg-white no-print">
        <div className="max-w-[1440px] mx-auto px-8 py-6 flex items-center justify-between gap-6 text-xs text-[#7B766C]">
          <span>{FOOTER_COPY[lang]}</span>
          <div className="flex items-center gap-5 whitespace-nowrap">
            <button type="button" onClick={() => openExploreSub('nadi')} className="hover:text-[#1B1A17]">
              {EXPLORE_SUBTABS.nadi[lang]}
            </button>
            <button type="button" onClick={() => openExploreSub('parigaram')} className="hover:text-[#1B1A17]">
              {EXPLORE_SUBTABS.parigaram[lang]}
            </button>
            <button type="button" onClick={() => openExploreSub('systems')} className="hover:text-[#1B1A17]">
              {EXPLORE_SUBTABS.systems[lang]}
            </button>
            <button type="button" onClick={() => openExploreSub('vastu')} className="hover:text-[#1B1A17]">
              {EXPLORE_SUBTABS.vastu[lang]}
            </button>
            <button type="button" onClick={() => openExploreSub('academy')} className="hover:text-[#1B1A17]">
              {EXPLORE_SUBTABS.academy[lang]}
            </button>
            <button type="button" onClick={() => openExploreSub('faqs')} className="hover:text-[#1B1A17]">
              {EXPLORE_SUBTABS.faqs[lang]}
            </button>
            <button type="button" onClick={() => openExploreSub('contact')} className="hover:text-[#1B1A17]">
              {EXPLORE_SUBTABS.contact[lang]}
            </button>
            <span>© {new Date().getFullYear()} {BRAND_NAME[lang]}</span>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Material 3 Learning Navigation Bar */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 pb-safe bg-white/95 backdrop-blur-md border-t border-[#DADCE0] grid grid-cols-5 items-center no-print"
        aria-label="Primary navigation"
      >
        {NAV_ITEMS.map(({ key, Icon }) => {
          const active = activeTab === key;
          return (
            <button
              type="button"
              key={key}
              onClick={() => handleTabChange(key)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                active ? 'text-[#1967D2]' : 'text-[#5F6368]'
              }`}
            >
              <span className={`px-3.5 py-0.5 rounded-full transition-colors ${active ? 'bg-[#E8F0FE]' : ''}`}>
                <Icon className="w-5 h-5" strokeWidth={active ? 2.2 : 1.7} />
              </span>
              <span className={`text-[10px] whitespace-nowrap ${active ? 'font-semibold' : 'font-medium'}`}>
                {NAV_LABELS[key][lang]}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Slide-Out Clustered All-Menus Drawer */}
      <AppMenuDrawer
        open={drawerOpen}
        lang={lang}
        clusters={menuClusters}
        onClose={() => setDrawerOpen(false)}
      />

      {/* Complete 5-Page Birth Chart PDF Book Modal */}
      {showPdfBook && (
        <BirthChartPdfBook
          chart={activeChart}
          lang={lang}
          onClose={() => setShowPdfBook(false)}
        />
      )}

      {/* Generative AI Predictive Report Modal (Kathagam Rasi Palan, Voice, Video, Excel / DOC / PDF / Print) */}
      <AiReportModal
        open={showAiReport}
        chart={activeChart}
        lang={lang}
        selectedDateIso={selectedDateIso}
        onClose={() => setShowAiReport(false)}
      />

      {/* Upload Jathagam & Mandatory Birth Profile Modal */}
      <JathagamModal
        open={profileModal.open}
        initialMode={profileModal.mode}
        editingProfile={profileModal.editingProfile}
        lang={lang}
        onClose={() => setProfileModal((prev) => ({ ...prev, open: false, editingProfile: null }))}
        onSaveProfile={(profile) => {
          handleUpdateProfile(profile);
          setActiveTab('jathagam');
          if (profileModal.mode !== 'edit') {
            setJathagamSub('overview');
          }
        }}
      />
      {/* Bilingual Chart-Aware Jyotisha AI Chatbot */}
      <AstroChatbot
        lang={lang}
        activeChart={activeChart}
        selectedDateIso={selectedDateIso}
        open={chatOpen}
        onOpenChange={setChatOpen}
      />

      {/* Universal Advanced Search across 50 Questions, Top 10 Portals, 12 Bhavas, Yogas, Trending Astrologers & Forums */}
      <AdvancedSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        chart={activeChart}
        lang={lang}
        onJumpToSection={(target, q) => {
          setActiveTab('jathagam');
          setJathagamSub('report');
          if (target === 'report-top50') {
            setReportSection('top50');
            setTop50Query(q || '');
          } else if (target === 'report-top10') {
            setReportSection('top10');
          } else if (target === 'report-bhavas') {
            setReportSection('bhavas');
          } else if (target === 'report-yogas') {
            setReportSection('yogas');
          } else if (target === 'experts' || target === 'forums') {
            setReportSection('experts');
          }
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}
