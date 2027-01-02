export interface TrendingAstrologer {
  id: string;
  name: string;
  region: 'Pan-India Vedic' | 'Tamil Digital' | 'Global Research';
  platform: string;
  showOrChannel: string;
  specialtyTopics: string[];
  latestFocus2026: string;
  keyTakeawayEn: string;
  interviewFormat: 'YouTube Interview' | 'Podcast Series' | 'Panel Roundtable' | 'Live Q&A';
  referenceUrl: string;
  referenceLabel: string;
  aspectMatch: 'career' | 'wealth' | 'marriage' | 'health' | 'education' | 'dasa';
}

export interface AstrologyForum {
  id: string;
  name: string;
  platform: 'Reddit' | 'Official Forum' | 'Quora' | 'Research Portal';
  handle: string;
  bestFor: string;
  keyRuleTip: string;
  activeTopics2026: string[];
  referenceUrl: string;
}

export interface QuizQuestionItem {
  id: string;
  prompt: string;
  options: Array<{
    id: string;
    label: string;
    focusAspect: 'career' | 'wealth' | 'marriage' | 'health' | 'education' | 'dasa';
    expertMatchId: string;
    summaryBoost: string;
  }>;
}

export const TRENDING_ASTROLOGERS: TrendingAstrologer[] = [
  {
    id: 'y-rakhee',
    name: 'Dr. Y Rakhee',
    region: 'Pan-India Vedic',
    platform: 'YouTube & Digital Talk Shows',
    showOrChannel: 'Macro-Astrology & Karmic Cycles Interviews',
    specialtyTopics: ['Mundane Astrology', 'Mangal Mahadasha', 'Global Shifts', 'Spiritual Calendars'],
    latestFocus2026: 'Major planetary shifts, karmic dasha turnarounds, and national/economic horoscope readings.',
    keyTakeawayEn: 'Pair personal Mahadasha timing with macro-transit awareness rather than reacting to daily headlines.',
    interviewFormat: 'YouTube Interview',
    referenceUrl: 'https://www.youtube.com/results?search_query=Dr+Y+Rakhee+astrology+interview+2026',
    referenceLabel: 'Search Dr. Y Rakhee Interviews on YouTube',
    aspectMatch: 'dasa',
  },
  {
    id: 'astro-arun-pandit',
    name: 'Astro Arun Pandit',
    region: 'Pan-India Vedic',
    platform: 'YouTube & Youth Podcasts (MensXP / Talk Formats)',
    showOrChannel: 'Career, Wealth & Practical Remedies',
    specialtyTopics: ['Career Uncertainty', 'Financial Planning', 'Saturn & Rahu Periods', 'Modern Remedies'],
    latestFocus2026: 'Turning difficult Saturn, Jupiter, and Rahu phases into disciplined career pivots and long-term savings.',
    keyTakeawayEn: 'Remedies work best when backed by measurable daily habits, upskilling, and clear financial discipline.',
    interviewFormat: 'Podcast Series',
    referenceUrl: 'https://www.youtube.com/results?search_query=Astro+Arun+Pandit+interview+career+2026',
    referenceLabel: 'Search Astro Arun Pandit Podcasts on YouTube',
    aspectMatch: 'career',
  },
  {
    id: 'ankit-agnihotri',
    name: 'Ankit Agnihotri',
    region: 'Pan-India Vedic',
    platform: 'SKT Podcast Hits / Chintamani / Bharatiya Vidya Bhawan Alumni',
    showOrChannel: 'Jaimini Systems & Transit Deep Dives',
    specialtyTopics: ['Jaimini Astrology', 'Relationship Compatibility', 'Mundane Cycles', 'Yearly Sign Forecasts'],
    latestFocus2026: 'Precision year-ahead zodiac transit breakdowns and structural D-9 Navamsa marriage checks.',
    keyTakeawayEn: 'Always cross-verify Rasi predictions with Jaimini Chara Dasha and Navamsa strength before finalizing timing.',
    interviewFormat: 'Podcast Series',
    referenceUrl: 'https://www.youtube.com/results?search_query=Ankit+Agnihotri+astrology+podcast+2026',
    referenceLabel: 'Search Ankit Agnihotri Podcast Interviews',
    aspectMatch: 'marriage',
  },
  {
    id: 'sundeep-kochar',
    name: 'Sundeep Kochar',
    region: 'Pan-India Vedic',
    platform: 'Elite Talk Shows & Lifestyle Podcasts (The Powerful Humans)',
    showOrChannel: 'Astrology as a Psychological Roadmap',
    specialtyTopics: ['Marriage Timing', 'Career Roadmaps', 'Wealth Psychology', 'Anti-Superstition Jyotish'],
    latestFocus2026: 'Reframing birth charts from fear-driven forecasts into clear decision-making roadmaps.',
    keyTakeawayEn: 'Treat planetary cycles like weather forecasts: prepare well during storms and sail boldly during tailwinds.',
    interviewFormat: 'YouTube Interview',
    referenceUrl: 'https://www.youtube.com/results?search_query=Sundeep+Kochar+astrology+interview+podcast',
    referenceLabel: 'Search Sundeep Kochar Interviews',
    aspectMatch: 'wealth',
  },
  {
    id: 'bhawna-upadhyay',
    name: 'Bhawna Upadhyay',
    region: 'Pan-India Vedic',
    platform: 'YouTube Specialized Transit Briefings',
    showOrChannel: 'Ketu Mahadasha & Rahu–Jupiter Reports',
    specialtyTopics: ['Ketu Mahadasha', 'Rahu–Jupiter Transits', 'Scriptural Remedies', 'Zodiac Forecasts'],
    latestFocus2026: 'Detailed nodal transit guidance focusing on detachment, career reset, and spiritual grounding.',
    keyTakeawayEn: 'During Ketu or nodal shifts, prioritize inner clarity, education, and quiet research over speculative risks.',
    interviewFormat: 'YouTube Interview',
    referenceUrl: 'https://www.youtube.com/results?search_query=Bhawna+Upadhyay+astrology+transit+interview',
    referenceLabel: 'Search Bhawna Upadhyay Transit Briefings',
    aspectMatch: 'health',
  },
  {
    id: 'shelvi',
    name: 'Astrologer Shelvi',
    region: 'Tamil Digital',
    platform: 'IBC Bakthi, Kumudam Bakthi & Suryan FM',
    showOrChannel: 'Guru & Sani Peyarchi Roundtables',
    specialtyTopics: ['Guru Peyarchi', 'Sani Peyarchi', 'Economic Outlooks', 'Annual Rasi Palan'],
    latestFocus2026: 'Direct, high-impact forecasts for major Jupiter/Saturn shifts and practical Tamil transit precautions.',
    keyTakeawayEn: 'Major Peyarchi changes alter the backdrop; your personal Dasa decides the exact month of results.',
    interviewFormat: 'Panel Roundtable',
    referenceUrl: 'https://www.youtube.com/results?search_query=Astrologer+Shelvi+Guru+Sani+Peyarchi+interview+2026',
    referenceLabel: 'Search Astrologer Shelvi on YouTube',
    aspectMatch: 'career',
  },
  {
    id: 'chinnaraj',
    name: 'Dindigul P. Chinnaraj',
    region: 'Tamil Digital',
    platform: 'Astro Chinnaraj YouTube & Live Q&A',
    showOrChannel: 'Instructional Vedic & Yogam Breakdowns',
    specialtyTopics: ['Yogams', 'Rahu-Ketu Peyarchi', 'House Analysis', 'Live Chart Q&A'],
    latestFocus2026: 'Teaching viewers how house lords, conjunctions, and divisional charts explain real-world events.',
    keyTakeawayEn: 'Learning the house lord placement removes confusion across conflicting online horoscope summaries.',
    interviewFormat: 'Live Q&A',
    referenceUrl: 'https://www.youtube.com/results?search_query=Dindigul+Chinnaraj+astrology+interview+Q%26A',
    referenceLabel: 'Search Astro Chinnaraj YouTube Series',
    aspectMatch: 'education',
  },
  {
    id: 'sathyaseelan',
    name: 'Sathyaseelan',
    region: 'Tamil Digital',
    platform: 'Sathyaseelan Astrology TV',
    showOrChannel: 'Coffee With Guruji & Ancestral Science Talks',
    specialtyTopics: ['Ancestral Wisdom', 'Ritual Logic', 'Yearly Rasi Palan', 'Family Harmony'],
    latestFocus2026: 'Logical connections between traditional Tamil rituals, temple timing, and family well-being.',
    keyTakeawayEn: 'Simple ancestral practices and gratitude toward parents unlock stability across difficult transits.',
    interviewFormat: 'YouTube Interview',
    referenceUrl: 'https://www.youtube.com/results?search_query=Sathyaseelan+Astrology+TV+Coffee+With+Guruji',
    referenceLabel: 'Search Sathyaseelan Astrology TV',
    aspectMatch: 'marriage',
  },
  {
    id: 'tamil-panel-roundtables',
    name: 'Multi-Astrologer Panel (ALP Moorthy, Muthukumari & Mahesh Iyer)',
    region: 'Tamil Digital',
    platform: 'IBC Bakthi / Kumudam Special Roundtables',
    showOrChannel: 'Annual Sign-by-Sign Debates & Forecast Panels',
    specialtyTopics: ['Comparative Predictions', 'Election & Macro Cycles', 'Rasi Debates', 'Dosha Views'],
    latestFocus2026: 'Collaborative debates where multiple senior astrologers compare differing systems on one stage.',
    keyTakeawayEn: 'Comparing multiple perspectives prevents confirmation bias when planning big life milestones.',
    interviewFormat: 'Panel Roundtable',
    referenceUrl: 'https://www.youtube.com/results?search_query=IBC+Bakthi+Kumudam+astrology+panel+roundtable+2026',
    referenceLabel: 'Search IBC / Kumudam Roundtable Panels',
    aspectMatch: 'wealth',
  },
];

export const ASTROLOGY_FORUMS: AstrologyForum[] = [
  {
    id: 'r-vedicastrology',
    name: 'r/vedicastrology',
    platform: 'Reddit',
    handle: 'reddit.com/r/vedicastrology',
    bestFor: 'Peer-to-peer chart readings, dasha shifts, and software troubleshooting.',
    keyRuleTip: 'Always state specific life questions and share exact planetary degrees (Lahiri Ayanamsa preferred).',
    activeTopics2026: ['Lahiri vs True Citra Ayanamsa', 'Dasha sandhi transitions', 'Saturn in Pisces transits'],
    referenceUrl: 'https://www.reddit.com/r/vedicastrology/',
  },
  {
    id: 'r-vedicexperts',
    name: 'r/vedicastrologyexperts',
    platform: 'Reddit',
    handle: 'reddit.com/r/vedicastrologyexperts',
    bestFor: 'Moderated classical rule breakdowns, Nadi Jyotish principles, and transit threads.',
    keyRuleTip: 'Focus on structured classical combinations (Yogas, Vargas) over generic sun-sign descriptions.',
    activeTopics2026: ['Navamsa D-9 marriage checks', 'Nadi transit activation', 'Ashtakavarga bindu thresholds'],
    referenceUrl: 'https://www.reddit.com/r/vedicastrologyexperts/',
  },
  {
    id: 'r-nakshatras',
    name: 'r/Nakshatras',
    platform: 'Reddit',
    handle: 'reddit.com/r/Nakshatras',
    bestFor: 'Deep dives into the 27 lunar mansions, padas, deities, and constellation timing.',
    keyRuleTip: 'Include Moon Nakshatra, Pada, and planetary nakshatra lords when asking compatibility questions.',
    activeTopics2026: ['Pada-based naming & traits', 'Ganam & Rajju debates', 'Rahu/Ketu nakshatra shifts'],
    referenceUrl: 'https://www.reddit.com/r/Nakshatras/',
  },
  {
    id: 'jhora-forum',
    name: 'Jagannatha Hora Discussions',
    platform: 'Official Forum',
    handle: 'jagannathahora.com/discussions',
    bestFor: 'Serious students & practitioners refining Varga charts, Dasha systems, and Swiss Ephemeris settings.',
    keyRuleTip: 'Specify Mean vs True Nodes and exact ayanamsa offset before comparing two birth charts.',
    activeTopics2026: ['Chara vs Vimsottari Dasha', 'D-10 Dashamsa career reads', 'Surya Siddhanta vs Drik'],
    referenceUrl: 'https://www.jagannathahora.com/discussions',
  },
  {
    id: 'quora-jyotish',
    name: 'Quora Vedic Astrology & JHora Spaces',
    platform: 'Quora',
    handle: 'quora.com/topic/Vedic-Astrology',
    bestFor: 'Long-form conceptual answers from trained scholars on why different astrology tools differ.',
    keyRuleTip: 'Cross-reference answers with classical BPHS principles rather than isolated one-line yogas.',
    activeTopics2026: ['Why app dasha dates differ', 'Panchangam calculation math', 'Chevvai Dosham cancellations'],
    referenceUrl: 'https://www.quora.com/topic/Vedic-Astrology',
  },
  {
    id: 'astro-seek',
    name: 'Astro-Seek Community',
    platform: 'Research Portal',
    handle: 'horoscopes.astro-seek.com',
    bestFor: 'Global ephemeris verification, harmonic aspects, and cross-checking tropical vs sidereal longitudes.',
    keyRuleTip: 'Use degree-based aspect orbs alongside whole-sign Vedic house placements for richer insight.',
    activeTopics2026: ['Sidereal vs Tropical alignment', 'Retrograde cycle calendars', 'Solar & Lunar return charts'],
    referenceUrl: 'https://horoscopes.astro-seek.com/',
  },
];

export const INTEREST_QUIZ_QUESTIONS: QuizQuestionItem[] = [
  {
    id: 'q-goal',
    prompt: '1. What area of your life do you most want clarity on right now?',
    options: [
      { id: 'career', label: 'Career promotion, job switch, or business', focusAspect: 'career', expertMatchId: 'astro-arun-pandit', summaryBoost: 'Prioritizing H10 Karma, Saturn discipline, and D-10 growth windows.' },
      { id: 'marriage', label: 'Marriage timing, spouse, or relationship match', focusAspect: 'marriage', expertMatchId: 'ankit-agnihotri', summaryBoost: 'Prioritizing H7 Kalatra, D-9 Navamsa, Chevvai & Papasamyam harmony.' },
      { id: 'wealth', label: 'Financial growth, property, or clearing loans', focusAspect: 'wealth', expertMatchId: 'sundeep-kochar', summaryBoost: 'Prioritizing H2/H11 Dhana–Labha yogas and 2026–2030 surplus cycles.' },
      { id: 'education', label: 'Higher studies, exams, or moving abroad', focusAspect: 'education', expertMatchId: 'chinnaraj', summaryBoost: 'Prioritizing H4/H5/H9 intellect, certifications, and foreign visas.' },
    ],
  },
  {
    id: 'q-style',
    prompt: '2. Which astrology style or reference format do you prefer?',
    options: [
      { id: 'tamil-peyarchi', label: 'Tamil Peyarchi & practical temple remedies', focusAspect: 'career', expertMatchId: 'shelvi', summaryBoost: 'Highlighted Guru/Sani transit impacts with traditional Tamil precautions.' },
      { id: 'modern-podcast', label: 'Modern podcast & psychological roadmap', focusAspect: 'wealth', expertMatchId: 'sundeep-kochar', summaryBoost: 'Framing Dasa periods as actionable mindset and planning horizons.' },
      { id: 'research-jhora', label: 'Technical forums (JHora, Reddit, SAV bindus)', focusAspect: 'dasa', expertMatchId: 'y-rakhee', summaryBoost: 'Surfacing exact degrees, Ayanamsa offsets, and ashtakavarga proof.' },
      { id: 'spiritual-remedy', label: 'Spiritual grounding, Ketu/Rahu & peace', focusAspect: 'health', expertMatchId: 'bhawna-upadhyay', summaryBoost: 'Focusing on sattvic routines, nodal balance, and inner clarity.' },
    ],
  },
  {
    id: 'q-horizon',
    prompt: '3. What timeline window are you planning for?',
    options: [
      { id: 'now', label: 'Immediate next 12 months (2026–2027)', focusAspect: 'dasa', expertMatchId: 'shelvi', summaryBoost: 'Highlighting active Bhukti and immediate 2026–2027 transit shifts.' },
      { id: 'mid', label: 'Medium-term 3 to 5 years (2026–2030)', focusAspect: 'career', expertMatchId: 'astro-arun-pandit', summaryBoost: 'Matching your 5-year Study, Job & Property Gantt peaks.' },
      { id: 'long', label: 'Long-term decade roadmap (2026–2035)', focusAspect: 'wealth', expertMatchId: 'y-rakhee', summaryBoost: 'Mapping major Mahadasa transitions and peak wealth/authority decades.' },
      { id: 'family', label: 'Family harmony & pre-marriage preparation', focusAspect: 'marriage', expertMatchId: 'sathyaseelan', summaryBoost: 'Combining lineage blessings, ancestral remedies, and timing.' },
    ],
  },
];
