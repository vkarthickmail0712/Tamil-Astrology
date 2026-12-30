export type BookTradition = 'vedic_classical' | 'tamil_nadi' | 'kp_modern' | 'comparative_world';

export interface FamousAstroBook {
  id: string;
  tradition: BookTradition;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  orderNo: string;
  titleEn: string;
  titleTa: string;
  authorEn: string;
  authorTa: string;
  eraOrLang: string;
  summaryEn: string;
  summaryTa: string;
  chaptersEn: string[];
  chaptersTa: string[];
  howToReadEn: string;
  howToReadTa: string;
  primaryUrl: string;
  primaryLinkLabelEn: string;
  secondaryUrl?: string;
  secondaryLinkLabelEn?: string;
}

export interface LearningStageStep {
  stepNo: string;
  stageEn: string;
  stageTa: string;
  durationEn: string;
  durationTa: string;
  focusEn: string;
  focusTa: string;
  topicsEn: string[];
  topicsTa: string[];
  recommendedBookIds: string[];
  practiceInAppEn: string;
  practiceInAppTa: string;
  mistakeToAvoidEn: string;
  mistakeToAvoidTa: string;
}

export interface LearningPathway {
  id: string;
  titleEn: string;
  titleTa: string;
  bestForEn: string;
  bestForTa: string;
  timelineEn: string;
  timelineTa: string;
  structureEn: string;
  structureTa: string;
  outcomeEn: string;
  outcomeTa: string;
}

export interface AstroAcademy {
  id: string;
  nameEn: string;
  nameTa: string;
  typeEn: string;
  typeTa: string;
  locationEn: string;
  locationTa: string;
  certificationsEn: string[];
  certificationsTa: string[];
  mode: string;
  languages: string;
  overviewEn: string;
  overviewTa: string;
  officialUrl: string;
}

export const FAMOUS_ASTRO_BOOKS: FamousAstroBook[] = [
  {
    id: 'book-bphs',
    tradition: 'vedic_classical',
    level: 'Intermediate',
    orderNo: '01',
    titleEn: 'Brihat Parashara Hora Shastra (BPHS)',
    titleTa: 'பிருஹத் பராசர ஹோரா சாஸ்திரம்',
    authorEn: 'Maharishi Parashara',
    authorTa: 'மகரிஷி பராசரர்',
    eraOrLang: 'Classical Sanskrit · Eng / Tamil Editions',
    summaryEn:
      'The foundational encyclopaedia of Parashari Jyotisha explaining zodiac creation, 16 Vargas (divisional charts), Shadbala planetary strength, Ashtakavarga bindus, Raja Yogas, and Vimsottari Dasa.',
    summaryTa:
      'வேத ஜோதிடத்தின் மூல நூல். ராசி–நவாம்சம் உள்ளிட்ட 16 வர்க்க கட்டங்கள், ஷட்பலம், அஷ்டகவர்க்கம், ராஜயோகங்கள் மற்றும் விம்சோத்தரி திசை ஆகியவற்றின் அடிப்படை இலக்கணம்.',
    chaptersEn: [
      'Vol I (Ch. 1–28): Creation, Planetary Natures, 12 Bhavas, Vargas (D-1 to D-60), Shadbala',
      'Vol II (Ch. 29–55): Aspects, Yogas, Arishta, Wealth, Marriage & House Lords',
      'Vol III (Ch. 56–97): Vimsottari / Ashtottari Dasas, Ashtakavarga, Sudarshana & Remedial Karma',
    ],
    chaptersTa: [
      'பகுதி 1: கிரக குணங்கள், 12 பாவங்கள், 16 வர்க்கங்கள் (D-1 முதல் D-60), ஷட்பலம்',
      'பகுதி 2: கிரகப் பார்வைகள், ராஜயோகங்கள், திருமணம், தொழில் மற்றும் தன யோகங்கள்',
      'பகுதி 3: விம்சோத்தரி திசை, அஷ்டகவர்க்கம் மற்றும் சாந்தி பரிகார விதிகள்',
    ],
    howToReadEn:
      'Read Chapters 3–11 first alongside your live Rasi (D-1) and Navamsa (D-9) charts before memorizing Raja Yogas.',
    howToReadTa:
      'முதலில் அத்தியாயம் 3–11 வரை ராசி மற்றும் நவாம்சக் கட்டங்களுடன் ஒப்பிட்டுப் படித்துவிட்டு யோகங்களுக்குச் செல்லவும்.',
    primaryUrl: 'https://archive.org/search?query=Brihat+Parashara+Hora+Shastra',
    primaryLinkLabelEn: 'Internet Archive Texts',
    secondaryUrl: 'https://gretil.sub.uni-goettingen.de/',
    secondaryLinkLabelEn: 'GRETIL Sanskrit Edition',
  },
  {
    id: 'book-light-on-life',
    tradition: 'vedic_classical',
    level: 'Beginner',
    orderNo: '02',
    titleEn: 'Light on Life: An Introduction to the Astrology of India',
    titleTa: 'லைட் ஆன் லைஃப் (வேத ஜோதிட அறிமுகம்)',
    authorEn: 'Hart de Fouw & Dr. Robert Svoboda',
    authorTa: 'ஹார்ட் டி ஃபௌ & ராபர்ட் ஸ்வபோதா',
    eraOrLang: 'Modern Classic · English',
    summaryEn:
      'Widely acclaimed as the clearest first textbook for beginners — explains karma, gunas, houses, planetary friendships, and chart synthesis in warm prose without overwhelming Sanskrit.',
    summaryTa:
      'புதிதாகக் கற்கத் தொடங்குபவர்களுக்கு மிகத் தெளிவான நூல். கர்ம விதி, முக்குணங்கள், பாவங்கள் மற்றும் கிரக நட்பை எளிமையாக விளக்குகிறது.',
    chaptersEn: [
      'Part I: Foundations — Time, Karma, Desha-Kala-Patra & the Zodiac',
      'Part II: The Nine Grahas — Dignities, Exaltation, Combustion & Retrograde Logic',
      'Part III: Synthesis — Houses, Vargas, Nakshatras & Vimsottari Timing',
    ],
    chaptersTa: [
      'பகுதி 1: காலக் கணிப்பு, கர்மா மற்றும் ராசி மண்டலத்தின் அடிப்படைகள்',
      'பகுதி 2: நவக்கிரகங்களின் உச்சம், நீசம், அஸ்தமனம் மற்றும் வக்ர நிலை',
      'பகுதி 3: கட்டங்களை இணைத்துப் பலன் சொல்லும் முழுமையான பயிற்சி',
    ],
    howToReadEn:
      'Best read cover-to-cover during Stage 1 before tackling Sanskrit aphorism translations.',
    howToReadTa:
      'மூல சமஸ்கிருத நூல்களுக்கு முன் அடிப்படைப் புரிதலை உருவாக்க முதலில் முழுமையாகப் படிக்கவும்.',
    primaryUrl: 'https://openlibrary.org/search?q=Light+on+Life+Hart+de+Fouw',
    primaryLinkLabelEn: 'Open Library Overview',
  },
  {
    id: 'book-phaladeepika',
    tradition: 'vedic_classical',
    level: 'Intermediate',
    orderNo: '03',
    titleEn: 'Phaladeepika (Lamp of Predictive Astrology)',
    titleTa: 'பலதீபிகா (மந்திரேஸ்வரர்)',
    authorEn: 'Mantreswara (13th–16th Century CE)',
    authorTa: 'மந்திரேஸ்வரர்',
    eraOrLang: 'South Indian Sanskrit Classic · TA / EN',
    summaryEn:
      'A compact, razor-sharp South Indian treatise celebrated for crisp slokas on planetary strengths, Gochara (transits), Vedha obstruction, and Ashtakavarga.',
    summaryTa:
      'தென்னிந்தியாவில் மிகவும் போற்றப்படும் சுருக்கமான மூல நூல். கிரக பலம், கோச்சார பலன், வேதை மற்றும் அஷ்டகவர்க்க விதிகளைத் துல்லியமாகச் சொல்கிறது.',
    chaptersEn: [
      'Ch. 1–6: Signs, Planetary States (Avasthas), Conjunctions & Nabhasa Yogas',
      'Ch. 7–15: Raja Yogas, Career, Progeny, Marriage & Longevity clues',
      'Ch. 19–28: Vimsottari Dasa Effects, Gochara Transits, Vedha & Prashna',
    ],
    chaptersTa: [
      'அத்தியாயம் 1–6: ராசிகள், கிரக அவஸ்தைகள், சேர்க்கைகள் மற்றும் யோகங்கள்',
      'அத்தியாயம் 7–15: தொழில், திருமணம், சந்ததி மற்றும் ஆயுள் பலன்கள்',
      'அத்தியாயம் 19–28: தசா பலன்கள், கோச்சாரப் பெயர்ச்சி, வேதை மற்றும் பிரசன்னம்',
    ],
    howToReadEn:
      'Pair Chapter 26 (Gochara & Vedha) with our Daily Calendar & Transit tracker to test real-time Jupiter and Saturn movements.',
    howToReadTa:
      'அத்தியாயம் 26 (கோச்சாரம் & வேதை) பகுதியை இந்த செயலியின் பெயர்ச்சிப் பகுதியோடு இணைத்துப் பயிற்சி செய்யவும்.',
    primaryUrl: 'https://archive.org/search?query=Phaladeepika+Mantreswara',
    primaryLinkLabelEn: 'Archive.org Editions',
  },
  {
    id: 'book-brihat-jataka',
    tradition: 'vedic_classical',
    level: 'Intermediate',
    orderNo: '04',
    titleEn: 'Brihat Jataka (Great Treatise on Natal Horoscopy)',
    titleTa: 'பிருஹத் ஜாதகம் (வராஹமிஹிரர்)',
    authorEn: 'Acharya Varahamihira (6th Century CE)',
    authorTa: 'ஆச்சார்யா வராஹமிஹிரர்',
    eraOrLang: 'Classical Sanskrit · EN / TA Commentaries',
    summaryEn:
      'The gold-standard ancient textbook quoted across South & North India; introduces Hora, Drekkana imagery, Ashtakavarga philosophy, and crisp planetary descriptions.',
    summaryTa:
      'இந்திய ஜோதிடத்தின் மிகப் பழமையான ஆதார நூல்களில் ஒன்று. ஹோரை, திரேக்காணம் மற்றும் கிரகக் குணங்களின் சுருக்கமான செய்யுள் தொகுப்பு.',
    chaptersEn: [
      'Ch. 1–4: Zodiac Taxonomy, Planetary Temperaments & Conception',
      'Ch. 5–13: Birth Time Mechanics, Ayurdaya (Longevity) & Nabhasa Yogas',
      'Ch. 14–28: Two-Planet Conjunctions, Female Horoscopy, Moon-Sign & Drekkana',
    ],
    chaptersTa: [
      'அத்தியாயம் 1–4: ராசி–கிரக இயல்புகள் மற்றும் கருத்தரிப்பு கணிதம்',
      'அத்தியாயம் 5–13: பிறந்த நேரக் கணிப்பு, ஆயுள் கணிதம் மற்றும் யோகங்கள்',
      'அத்தியாயம் 14–28: கிரக சேர்க்கைகள், ஸ்திரீ ஜாதகம் மற்றும் திரேக்காண உருவங்கள்',
    ],
    howToReadEn:
      'Read with Bhattotpala’s commentary or Tamil translations so every dense Sanskrit verse unfolds cleanly.',
    howToReadTa:
      'தமிழ் உரையுடன் கூடிய பதிப்பைப் படித்தால் சுருக்கமான செய்யுள்களின் ஆழம் எளிதில் விளங்கும்.',
    primaryUrl: 'https://archive.org/search?query=Brihat+Jataka+Varahamihira',
    primaryLinkLabelEn: 'Brihat Jataka Translations',
  },
  {
    id: 'book-jataka-parijata',
    tradition: 'vedic_classical',
    level: 'Advanced',
    orderNo: '05',
    titleEn: 'Jataka Parijata & Saravali',
    titleTa: 'ஜாதக பாரிஜாதம் & சாராவளி',
    authorEn: 'Vaidyanatha Dikshita & Kalyana Varma',
    authorTa: 'வைத்தியநாத தீட்சிதர் & கல்யாண வர்மா',
    eraOrLang: 'Classical Sanskrit · Multi-Volume',
    summaryEn:
      'Essential intermediate-to-advanced reference pair detailing every planet in every Rasi and house, nuanced Yoga cancellations (Neecha Bhanga), and Kalachakra/Bhava results.',
    summaryTa:
      'ஒவ்வொரு கிரகமும் 12 ராசிகளிலும் பாவங்களிலும் தரும் நுணுக்கமான பலன்களையும், நீசபங்க ராஜயோகங்களையும் விரிவாகச் சொல்லும் நூல்கள்.',
    chaptersEn: [
      'Bhava Phala: Every planet placed in Houses 1 to 12 across Ascendants',
      'Varga & Kalachakra Insights: Combining D-1 with D-9 and D-10',
      'Detailed Female Horoscopy, Marriage Timing & Remedial Principles',
    ],
    chaptersTa: [
      'பாவ பலன்கள்: ஒவ்வொரு கிரகமும் 1–12 வீடுகளில் தரும் சிறப்புப் பலன்',
      'வர்க்க இணைப்பு: ராசி, நவாம்சம் மற்றும் தசாம்சம் இணைக்கும் முறை',
      'திருமணக் காலம், நீசபங்க விதிகள் மற்றும் பரிகார நுட்பங்கள்',
    ],
    howToReadEn:
      'Use as a desk encyclopedia whenever you inspect an unfamiliar planetary placement in a client chart.',
    howToReadTa:
      'ஒரு ஜாதகத்தில் அரிய கிரக அமைப்பை ஆராயும் போது கையேடாகப் பயன்படுத்தவும்.',
    primaryUrl: 'https://archive.org/search?query=Jataka+Parijata+Subrahmanya+Sastri',
    primaryLinkLabelEn: 'Jataka Parijata Texts',
    secondaryUrl: 'https://archive.org/search?query=Saravali+Kalyana+Varma',
    secondaryLinkLabelEn: 'Saravali Texts',
  },
  {
    id: 'book-how-to-judge',
    tradition: 'vedic_classical',
    level: 'Beginner',
    orderNo: '06',
    titleEn: 'How to Judge a Horoscope (Vol I & II) & 300 Important Combinations',
    titleTa: 'ஜாதகத்தை ஆராய்வது எப்படி? & 300 முக்கிய யோகங்கள்',
    authorEn: 'Dr. B.V. Raman',
    authorTa: 'டாக்டர் B.V. ராமன்',
    eraOrLang: 'Modern Landmark · English / Tamil',
    summaryEn:
      'The single most practical house-by-house judgment manual in Indian astrology — shows real birth charts of historic figures, analyzing Bhavas 1–6 (Vol I) and 7–12 (Vol II).',
    summaryTa:
      'நடைமுறை ஜாதக ஆய்வுக்கு மிகச் சிறந்த கையேடு. 1–12 பாவங்களைப் பிரித்து உண்மையான ஜாதக உதாரணங்களுடன் பலன் சொல்லும் முறையைக் கற்றுத்தருகிறது.',
    chaptersEn: [
      'Vol I: Systematic examination of Houses 1 to 6 (Body, Wealth, Siblings, Home, Children, Health)',
      'Vol II: Systematic examination of Houses 7 to 12 (Marriage, Longevity, Fortune, Career, Gains, Moksha)',
      '300 Important Combinations: Step-by-step Yoga verification rules with real charts',
    ],
    chaptersTa: [
      'தொகுதி 1: 1 முதல் 6-ம் பாவம் வரை (உடல், தனம், சகோதரம், தாய், புத்திரம், நோய்)',
      'தொகுதி 2: 7 முதல் 12-ம் பாவம் வரை (திருமணம், ஆயுள், பாக்கியம், தொழில், லாபம், விரயம்)',
      '300 முக்கிய யோகங்கள்: யோகம் செயல்படுமா என்பதைச் சரிபார்க்கும் விதிகள்',
    ],
    howToReadEn:
      'Apply Dr. Raman’s 3-step house check (Bhava + Bhava Lord + Karaka) on 10 sample charts inside the Jathagam tab.',
    howToReadTa:
      'பாவம் + பாவாதிபதி + காரகன் என்ற மூன்று படி ஆய்வு முறையை இந்த செயலியில் உள்ள 10 ஜாதகங்களில் பயிற்சி செய்யவும்.',
    primaryUrl: 'https://archive.org/search?query=How+to+Judge+a+Horoscope+B+V+Raman',
    primaryLinkLabelEn: 'Archive.org Volumes',
    secondaryUrl: 'https://www.ramanpublications.com/',
    secondaryLinkLabelEn: 'Raman Publications',
  },
  {
    id: 'book-uttara-jaimini',
    tradition: 'vedic_classical',
    level: 'Advanced',
    orderNo: '07',
    titleEn: 'Jaimini Sutras & Uttara Kalamrita',
    titleTa: 'ஜைமினி சூத்திரம் & உத்தர காலாம்ருதம்',
    authorEn: 'Maharishi Jaimini & Kalidasa',
    authorTa: 'மகரிஷி ஜைமினி & காளிதாசர்',
    eraOrLang: 'Classical Sanskrit · Advanced Synthesis',
    summaryEn:
      'Unlocks two powerhouse advanced lenses: Jaimini’s 7 Chara Karakas, Rasi aspects, and Chara Dasa paired with Kalidasa’s exhaustive Bhava karakatvas and Dasa caveats.',
    summaryTa:
      'ஜைமினி முறையின் ஆத்மகாரகன், சர தசை, ராசிப் பார்வை மற்றும் காளிதாசரின் உத்தர காலாம்ருத பாவ காரகங்களை இணைக்கும் உயர்மட்ட நூல்கள்.',
    chaptersEn: [
      'Jaimini Ch. 1–2: Atmakaraka, Amatyakaraka, Darakaraka, Arudha Lagna & Argala',
      'Jaimini Chara Dasa & Karakamsha Navamsa career/spiritual analysis',
      'Uttara Kalamrita Khandas: Exhaustive house significations & Raja Yoga caveats',
    ],
    chaptersTa: [
      'ஜைமினி: ஆத்மகாரகன், தாரகாரகன், ஆருட லக்னம் மற்றும் அர்கலா விதிகள்',
      'சர தசை & காரகாம்சம் மூலம் தொழில் மற்றும் ஆன்மீக நிலை கணிப்பு',
      'உத்தர காலாம்ருதம்: 12 பாவங்களின் நுட்பமான காரகத்துவப் பட்டியல்',
    ],
    howToReadEn:
      'Compare your chart’s Jaimini Karakas inside Explore → World Systems → Jaimini while reading Chapters 1 & 2.',
    howToReadTa:
      'உலக முறைகள் → ஜைமினி பிரிவில் உங்கள் ஆத்மகாரகனைக் கண்டறிந்து அத்தியாயம் 1–2 உடன் படிக்கவும்.',
    primaryUrl: 'https://archive.org/search?query=Jaimini+Sutras+P+S+Sastri',
    primaryLinkLabelEn: 'Jaimini Sutras Texts',
    secondaryUrl: 'https://archive.org/search?query=Uttara+Kalamrita+Kalidasa',
    secondaryLinkLabelEn: 'Uttara Kalamrita Texts',
  },
  {
    id: 'book-kp-readers',
    tradition: 'kp_modern',
    level: 'Intermediate',
    orderNo: '08',
    titleEn: 'K.P. Readers (Volumes I to VI)',
    titleTa: 'K.P. ரீடர்ஸ் (தொகுதிகள் I முதல் VI வரை)',
    authorEn: 'Prof. K.S. Krishnamurti (1908–1972)',
    authorTa: 'பேராசிரியர் K.S. கிருஷ்ணமூர்த்தி',
    eraOrLang: 'Chennai Origin · English / Tamil',
    summaryEn:
      'The complete stellar revolution from Chennai: divides each 13°20′ Nakshatra into 9 unequal Sub-Lord zones proportional to Vimsottari Dasa years for minute-by-minute event timing.',
    summaryTa:
      'சென்னையில் உருவான கே.பி. (KP) நட்சத்திர–உப அதிபதி முறையின் முழுத் தொகுப்பு. நிகழ்வுகள் எப்போது நடக்கும் என்பதைத் துல்லியமாகக் கணிக்க உதவுகிறது.',
    chaptersEn: [
      'Reader I & II: Casting Placidus Cusps, KP Ayanamsa & 249 Sub-Lord Theory',
      'Reader III: Predictive Stellar Astrology — Significators & Cuspal Sub-Lord rules',
      'Reader IV–VI: Marriage, Career, Transit Timing & Horary (Prashna 1–249) Astrology',
    ],
    chaptersTa: [
      'தொகுதி 1 & 2: பிளாசிடஸ் பாவ முனைகள், KP அயனாம்சம் & 249 உப-அதிபதிகள்',
      'தொகுதி 3: நட்சத்திர அதிபதி vs உப-அதிபதி காரக இணைப்பு விதிகள்',
      'தொகுதி 4–6: திருமணம், தொழில் மற்றும் 1–249 எண் பிரசன்ன கணிப்பு',
    ],
    howToReadEn:
      'First master the 249-Sub table logic and Placidus 12 cusps in Reader III; verify with our KP Sub-Lord Inspector.',
    howToReadTa:
      'முதலில் தொகுதி 3-இல் உள்ள உப-அதிபதி விதியைப் புரிந்து கொண்டு இந்த செயலியின் KP அட்டவணையுடன் சரிபார்க்கவும்.',
    primaryUrl: 'https://archive.org/search?query=Krishnamurti+Paddhati+Reader',
    primaryLinkLabelEn: 'KP Reader Archives',
    secondaryUrl: 'https://www.astrodevaraj.com/',
    secondaryLinkLabelEn: 'Tamil KP Study Guides',
  },
  {
    id: 'book-tamil-siddhar',
    tradition: 'tamil_nadi',
    level: 'Intermediate',
    orderNo: '09',
    titleEn: 'Pulippani Jothidam 300, Bogar 7000 & Saptarishi Nadi',
    titleTa: 'புலிப்பாணி ஜோதிடம் 300, போகர் 7000 & சப்தரிஷி நாடி',
    authorEn: 'Tamil Siddhar & Palm-Leaf Lineage',
    authorTa: 'தமிழ் சித்தர் & ஓலைச்சுவடி மரபு',
    eraOrLang: 'Classical Tamil · Siddhar Poetry & Prose',
    summaryEn:
      'Anchor texts of Tamil traditional Jothidam, Vakya Panchangam calculation, 10-Porutham marriage matching, and Nadi Kandam verse decoding.',
    summaryTa:
      'தமிழ் பாரம்பரிய ஜோதிடம், வாக்கிய பஞ்சாங்கம், 10 பொருத்த விதிகள் மற்றும் 14 காண்ட நாடி ஓலைச்சுவடி விளக்கங்களின் மூல நூல்கள்.',
    chaptersEn: [
      'Pulippani Jothidam 300: Conjunction songs, Lagna & planetary remedies in Tamil verse',
      'Tamil Vakya & Panchangam Traditions: Nalla Neram, Gowri, Tarabala & Chandrashtamam',
      'Saptarishi & Agastya Nadi Volumes: Ascendant-wise dialogue chapters & temple pariharams',
    ],
    chaptersTa: [
      'புலிப்பாணி ஜோதிடம் 300: கிரக சேர்க்கைப் பாடல்கள் மற்றும் தமிழ் பரிகார விதிகள்',
      'வாக்கிய பஞ்சாங்க மரபு: கௌரி நல்ல நேரம், தாரா பலன் மற்றும் சந்திராஷ்டம கணிப்பு',
      'சப்தரிஷி / அகத்தியர் நாடி: 12 காண்டங்கள் மற்றும் சிவாலய பரிகாரத் தலங்கள்',
    ],
    howToReadEn:
      'Read alongside our Panchangam Ebook Reader (1940–Now) and Nadi Josiyam 14-Kandam simulator.',
    howToReadTa:
      '1940 முதல் உள்ள பஞ்சாங்க நூலகம் மற்றும் நாடி ஜோதிட 14 காண்டப் பகுதியுடன் இணைத்துப் பயிலவும்.',
    primaryUrl: 'https://www.tamildigitallibrary.in/tva-search?q=%E0%AE%9C%E0%AF%8B%E0%AE%A4%E0%AE%BF%E0%AE%9F%E0%AE%AE%E0%AF%8D',
    primaryLinkLabelEn: 'Tamil Digital Library (TVA)',
    secondaryUrl: 'https://archive.org/search?query=Pulippani+Jothidam+Tamil',
    secondaryLinkLabelEn: 'Archive.org Tamil Jothidam',
  },
  {
    id: 'book-hellenistic-world',
    tradition: 'comparative_world',
    level: 'Intermediate',
    orderNo: '10',
    titleEn: 'Hellenistic Astrology: The Study of Fate and Fortune',
    titleTa: 'ஹெலனிஸ்டிக் & ஒப்பீட்டு ஜோதிடம் (பண்டைய கிரேக்க–வேத இணைப்பு)',
    authorEn: 'Chris Brennan · & Skyscript Classical Archive',
    authorTa: 'கிறிஸ் பிரென்னன் · & Skyscript நூலகம்',
    eraOrLang: 'Comparative Tradition · English',
    summaryEn:
      'Modern benchmark connecting Whole-Sign houses, Diurnal/Nocturnal Sect, and Annual Profections from Alexandria directly to Parashari House Lords and Dasa periods.',
    summaryTa:
      'முழு ராசி வீடு முறை, பகல்/இரவு கிரக வலிமை (Sect) மற்றும் மேற்கத்திய–வேத ஜோதிட வரலாற்று ஒற்றுமைகளை விளக்கும் ஆய்வு நூல்.',
    chaptersEn: [
      'History & Astronomical Link between Babylonian, Hellenistic & Indian Horoscopy',
      'Whole-Sign Houses & Sect: Day vs Night Benefics and Malefics',
      'Time-Lord Techniques: Annual Profections, Zodiacal Releasing & Planetary Transits',
    ],
    chaptersTa: [
      'பாபிலோனிய, கிரேக்க மற்றும் இந்திய ஜோதிடத்தின் வானியல் வரலாற்றுத் தொடர்பு',
      'பகல்–இரவு பிரிவு (Sect): சுப–பாப கிரகங்களின் மாறுபடும் வலிமை',
      'கால அதிபதி முறைகள் (Time Lords) மற்றும் பெயர்ச்சி ஒப்பீடு',
    ],
    howToReadEn:
      'Explore alongside the World Systems → Hellenistic & Western tabs to see tropical vs sidereal offsets in real time.',
    howToReadTa:
      'உலக ஜோதிட முறைகள் பகுதியில் சாயன–நிரயன வித்தியாசத்துடன் ஒப்பிட்டுப் பார்க்கவும்.',
    primaryUrl: 'https://www.skyscript.co.uk/',
    primaryLinkLabelEn: 'Skyscript Classical Library',
    secondaryUrl: 'https://www.hellenisticastrology.com/book/',
    secondaryLinkLabelEn: 'Book Overview & Study Guide',
  },
];

export const STEP_BY_STEP_LEARNING_PATH: LearningStageStep[] = [
  {
    stepNo: '01',
    stageEn: 'Stage 1 · Astronomical Frame & Chart Alphabet',
    stageTa: 'படி 1 · வானியல் அடிப்படை & கட்ட எழுத்துகள்',
    durationEn: 'Weeks 1 – 3',
    durationTa: 'வாரம் 1 – 3',
    focusEn: 'Memorize the 12 Rasis, 9 Grahas, 27 Nakshatras (13°20′ each), and South/North Indian chart orientation.',
    focusTa: '12 ராசிகள், நவக்கிரகங்கள், 27 நட்சத்திரங்கள் (13°20′) மற்றும் தென்னிந்திய/வடஇந்திய கட்ட அமைப்பை நன்கு பழகுதல்.',
    topicsEn: [
      'Sidereal (Nirayana + Lahiri/Vakya Ayanamsa) vs Tropical (Sayana) zodiac',
      'Clockwise fixed Rasi grid (Meenam at top-left, Mesham next)',
      'Counting Houses 1–12 clockwise starting from Lagna',
      'Natural friendships, own signs, exaltation (Ucham) & debilitation (Neecham)',
    ],
    topicsTa: [
      'நிரயனம் (திருக்கணிதம்/வாக்கியம்) vs சாயன மண்டலம் வேறுபாடு',
      'நிலையான 12 ராசிக் கட்டம் மற்றும் லக்னத்தில் இருந்து 1–12 பாவம் எண்ணுதல்',
      'கிரகங்களின் ஆட்சி, உச்சம், நீசம், பகை மற்றும் நட்பு வீடுகள்',
    ],
    recommendedBookIds: ['book-light-on-life', 'book-bphs'],
    practiceInAppEn: 'Open Jathagam → Tamil Katam and toggle Filled vs Skeleton template across 3 family charts.',
    practiceInAppTa: 'ஜாதகம் → தமிழ் கட்டம் பகுதியில் 3 குடும்ப ஜாதகங்களின் லக்னம் & ராசியை ஒப்பிட்டுப் பாருங்கள்.',
    mistakeToAvoidEn: 'Confusing House 1 (Lagna) with Aries (Mesham) in South Indian charts.',
    mistakeToAvoidTa: 'தென்னிந்திய கட்டத்தில் மேஷத்தையும் லக்னத்தையும் ஒன்றாக எண்ணிப் பார்ப்பதைத் தவிர்க்கவும்.',
  },
  {
    stepNo: '02',
    stageEn: 'Stage 2 · Panchangam, Nakshatra Padas & Tarabala',
    stageTa: 'படி 2 · பஞ்சாங்கம், நட்சத்திர பாதம் & தாரா பலன்',
    durationEn: 'Weeks 4 – 5',
    durationTa: 'வாரம் 4 – 5',
    focusEn: 'Read the five daily limbs (Vara, Tithi, Nakshatra, Yoga, Karana) and connect Janma Nakshatra to daily auspiciousness.',
    focusTa: 'வாரம், திதி, நட்சத்திரம், யோகம், கரணம் ஆகிய 5 அங்கங்களையும், தினசரி தாரா பலன் & சந்திராஷ்டமத்தையும் கணித்தல்.',
    topicsEn: [
      '9 Padas = 1 Rasi (30°); why one Nakshatra spans two adjacent signs',
      'Calculating Tarabala (1–9 cycle) and Chandrashtamam (Moon in 8th Rasi)',
      'Gowri Nalla Neram, Rahu Kalam, Yamagandam & Subha Muhurtham',
    ],
    topicsTa: [
      '9 பாதங்கள் = 1 ராசி (30°); பாதசாரப் பிரிவுகள்',
      'தாரா பலன் (1–9 சுழற்சி) மற்றும் சந்திராஷ்டமம் (8-ம் ராசி சந்திரன்)',
      'கௌரி நல்ல நேரம், ராகு காலம், எமகண்டம் மற்றும் சுப முகூர்த்தம்',
    ],
    recommendedBookIds: ['book-tamil-siddhar', 'book-phaladeepika'],
    practiceInAppEn: 'Use Calendar & Panchangam to inspect Today, Weekly, and Monthly Muhurthams for your profile.',
    practiceInAppTa: 'நாள்காட்டி பகுதியில் உங்கள் ஜென்ம நட்சத்திரத்திற்கான இன்றைய தாரா பலனைச் சரிபார்க்கவும்.',
    mistakeToAvoidEn: 'Ignoring local Sunrise time or Ayanamsa differences when switching regions.',
    mistakeToAvoidTa: 'ஊர் சூரிய உதயம் மற்றும் திருக்கணித–வாக்கிய நேர வேறுபாட்டைக் கவனிக்காமல் விடுதல்.',
  },
  {
    stepNo: '03',
    stageEn: 'Stage 3 · House Lords, Aspects (Drishti) & Yogas',
    stageTa: 'படி 3 · பாவாதிபதிகள், கிரகப் பார்வைகள் & யோகங்கள்',
    durationEn: 'Weeks 6 – 9',
    durationTa: 'வாரம் 6 – 9',
    focusEn: 'Learn Functional Benefics/Malefics by Lagna, special aspects (Mars 4/7/8, Jupiter 5/7/9, Saturn 3/7/10), and Classical Yogas.',
    focusTa: 'லக்னப்படி சுபர்–பாபர் பிரிவு, செவ்வாய் (4,7,8), குரு (5,7,9), சனி (3,7,10) சிறப்புப் பார்வைகள் மற்றும் யோக ஆய்வு.',
    topicsEn: [
      'Kendra (1,4,7,10), Trikona (1,5,9) & Dusthana (6,8,12) house classifications',
      'Yogakaraka planets (e.g., Saturn for Taurus/Libra, Mars for Cancer/Leo)',
      'Pancha Mahapurusha, Gaja Kesari, Budha-Aditya & Neecha Bhanga checks',
    ],
    topicsTa: [
      'கேந்திரம் (1,4,7,10), திரிகோணம் (1,5,9), மறைவு (6,8,12) ஸ்தானங்கள்',
      'யோககாரக கிரகங்கள் மற்றும் தர்ம–கர்மாதிபதி யோகம்',
      'பஞ்ச மகாபுருஷ யோகம், கஜகேசரி யோகம் மற்றும் நீசபங்க ராஜயோகம்',
    ],
    recommendedBookIds: ['book-how-to-judge', 'book-brihat-jataka', 'book-jataka-parijata'],
    practiceInAppEn: 'Inspect Jathagam → Overview & Matrices to trace Conjunctions and Lagna-wise Functional roles.',
    practiceInAppTa: 'ஜாதகம் → முழுப் பார்வை பகுதியில் கிரக சேர்க்கைகளையும் யோகங்களையும் சரிபார்க்கவும்.',
    mistakeToAvoidEn: 'Declaring every textbook Yoga successful without checking planet degree, combustion, or Navamsa support.',
    mistakeToAvoidTa: 'அஸ்தமனம், நீசம் அல்லது நவாம்ச பலம் பார்க்காமல் யோகப் பலனை அப்படியே சொல்வது.',
  },
  {
    stepNo: '04',
    stageEn: 'Stage 4 · Timing Events: Vimsottari Dasa & Ashtakavarga Gochara',
    stageTa: 'படி 4 · காலக் கணிப்பு: விம்சோத்தரி திசை & அஷ்டகவர்க்க கோச்சாரம்',
    durationEn: 'Weeks 10 – 13',
    durationTa: 'வாரம் 10 – 13',
    focusEn: 'Master the Desha–Kala–Patra Rule: Static D-1 promises manifest ONLY when activated by Dasa–Bhukti AND confirmed by Gochara transits.',
    focusTa: 'ஜாதக வாக்குறுதி + தசா புத்தி + கோச்சாரப் பெயர்ச்சி ஆகிய மூன்றும் இணையும்போது மட்டுமே பலன் நடக்கும் என்பதைப் பயிலுதல்.',
    topicsEn: [
      '120-year Vimsottari cycle and exact birth Dasa balance from Moon degree',
      'Sarvashtakavarga 337-bindu grid & Bhinnashtakavarga (0–8 bindus)',
      'Guru Peyarchi, Ezharai Sani / Ashtama Sani, and Saturn/Jupiter double transit',
    ],
    topicsTa: [
      '120 ஆண்டு விம்சோத்தரி திசை மற்றும் பிறப்பு திசை இருப்பு கணிப்பு',
      'சர்வாஷ்டகவர்க்க 337 பரல்கள் மற்றும் சுய அஷ்டகவர்க்கப் பரல்கள்',
      'குருப் பெயர்ச்சி, ஏழரை சனி / அஷ்டம சனி & இரட்டைப் பெயர்ச்சி விதி',
    ],
    recommendedBookIds: ['book-phaladeepika', 'book-bphs'],
    practiceInAppEn: 'Walk through the 80-Year Dasa Timeline & SAV Heatmap tabs and correlate past life milestones with Bhuktis.',
    practiceInAppTa: '80 ஆண்டு திசை & பரல் அட்டவணையில் உங்கள் கடந்த கால முக்கிய நிகழ்வுகளைச் சரிபார்க்கவும்.',
    mistakeToAvoidEn: 'Reading transits (Rasi Palan) in isolation while ignoring the natal Mahadasa–Bhukti lord.',
    mistakeToAvoidTa: 'தசா–புத்தியைப் பார்க்காமல் கோச்சார ராசி பலனை மட்டுமே வைத்து முடிவு எடுப்பது.',
  },
  {
    stepNo: '05',
    stageEn: 'Stage 5 · 10-Porutham Matrimony Matching & Dosha Verification',
    stageTa: 'படி 5 · 10 பொருத்தம் & திருமணத் தோஷ ஆய்வு',
    durationEn: 'Weeks 14 – 16',
    durationTa: 'வாரம் 14 – 16',
    focusEn: 'Audit complete horoscope compatibility beyond star-matching: Rajju, Vedhai, Gothram, Chevvai/Naga Dosha exemptions, Papasamyam, and Dasa Sandhi.',
    focusTa: 'நட்சத்திரப் பொருத்தத்தோடு நின்றுவிடாமல் ரஜ்ஜு, வேதை, செவ்வாய்/நாக தோஷ விதிவிலக்குகள், பாப சாம்யம் & தசா சந்தி கணித்தல்.',
    topicsEn: [
      'Strict Bride → Groom inclusive star counting for Dinam, Mahendram, Stree Deerkham',
      'Mandatory Rajju & Vedhai filters + Same-Gothram check',
      'Kuja (Chevvai) Dosham from Lagna, Moon, Venus & genuine cancellation rules',
      'Dasa Sandhi window overlap between two charts within 18 months',
    ],
    topicsTa: [
      'பெண்ணில் இருந்து ஆண் வரை எண்ணும் 10 பொருத்த விதிகள்',
      'கட்டாய ரஜ்ஜு, வேதை மற்றும் சகோதர கோத்திரத் தடை',
      'லக்னம், சந்திரன், சுக்கிரன் வழியான செவ்வாய் தோஷமும் நிவர்த்தியும்',
      'தம்பதிகளுக்கு இடையிலான தசா சந்தி (18 மாத இடைவெளி)',
    ],
    recommendedBookIds: ['book-tamil-siddhar', 'book-how-to-judge'],
    practiceInAppEn: 'Test pairs in the Marriage Matching (Porutham) tab and review Matrimony Template printouts.',
    practiceInAppTa: 'திருமணப் பொருத்தம் பகுதியில் இரு ஜாதகங்களை இணைத்துப் பாப சாம்யம் & தசா சந்தியைச் சோதிக்கவும்.',
    mistakeToAvoidEn: 'Rejecting a compatible chart over simplistic software Mars counts without verifying mutual balance or Jupiter aspects.',
    mistakeToAvoidTa: 'குரு பார்வை அல்லது சம தோஷ நிவர்த்தியைப் பார்க்காமல் செவ்வாய் தோஷம் எனத் தவறாக நிராகரிப்பது.',
  },
  {
    stepNo: '06',
    stageEn: 'Stage 6 · KP Stellar Sub-Lords, Jaimini & Comparative Research',
    stageTa: 'படி 6 · KP உப-அதிபதி, ஜைமினி & உலகளாவிய ஆய்வு',
    durationEn: 'Months 5+',
    durationTa: 'மாதம் 5+',
    focusEn: 'Refine minute-level predictions using KP 249 Sub-Lords, Jaimini Chara Karakas, and cross-system synthesis with ethical counseling.',
    focusTa: 'KP உப-அதிபதி, ஜைமினி காரகங்கள் மற்றும் உலக ஜோதிட முறைகளை இணைத்துப் பொறுப்புடன் ஆலோசனை வழங்குதல்.',
    topicsEn: [
      'Star-Lord shows matter; Sub-Lord seals Yes/No outcome (KP Paddhati)',
      'Jaimini Atmakaraka, Darakaraka & Karakamsha Navamsa clues',
      'Ethical consultation standards, uplifting remedies & zero-fear framing',
    ],
    topicsTa: [
      'நட்சத்திர அதிபதி செயலைக் காட்டும்; உப-அதிபதி வெற்றியைத் தீர்மானிக்கும் (KP)',
      'ஜைமினி ஆத்மகாரகன் மற்றும் காரகாம்ச லக்ன ஆய்வு',
      'பயம் ஏற்படுத்தாத, ஆக்கபூர்வமான ஜோதிட ஆலோசனை நெறிமுறைகள்',
    ],
    recommendedBookIds: ['book-kp-readers', 'book-uttara-jaimini', 'book-hellenistic-world'],
    practiceInAppEn: 'Compare all 8 Jathagam Frameworks & World Systems side-by-side for any active profile.',
    practiceInAppTa: 'அனைத்து ஜாதக முறைகள் (படம் & வீடியோ) மற்றும் உலக முறைகள் பகுதியில் ஒப்பீட்டு ஆய்வு செய்யவும்.',
    mistakeToAvoidEn: 'Using fear-based terminology instead of constructive dharma, effort, and peaceful remedies.',
    mistakeToAvoidTa: 'ஆலோசனை பெறுவோரிடம் அச்சத்தை விதைக்கும் சொற்களைப் பயன்படுத்தாமல் ஆக்கபூர்வ வழிகாட்டல் தருவது.',
  },
];

export const LEARNING_PATHWAYS: LearningPathway[] = [
  {
    id: 'path-university',
    titleEn: '1. UGC-Recognized University Degrees (B.A. / M.A. / Ph.D.)',
    titleTa: '1. பல்கலைக்கழகப் பட்டப் படிப்புகள் (B.A. / M.A. / Ph.D.)',
    bestForEn: 'Structured academic depth, Sanskrit/Tamil philology & teaching credentials',
    bestForTa: 'அரசு அங்கீகாரப் பட்டம் மற்றும் ஆய்வுப் படிப்பு விரும்புவோருக்கு',
    timelineEn: '2 – 3 Years (UG/PG) · Distance & Campus modes',
    timelineTa: '2 – 3 ஆண்டுகள் (நேரடி & தொலைதூரக் கல்வி)',
    structureEn: 'Covers Siddhanta (astronomy/ephemeris math), Samhita (mundane/Vastu), and Hora (natal prediction) with semester exams and thesis research.',
    structureTa: 'சித்தாந்தம் (வானியல் கணிதம்), சம்ஹிதை (வாஸ்து/பஞ்சாங்கம்) மற்றும் ஹோரா (ஜாதக பலன்) ஆகிய மூன்று பிரிவுகளும் கற்பிக்கப்படுகின்றன.',
    outcomeEn: 'UGC-recognized Bachelor / Master of Arts in Jyotish or Indian Knowledge Systems.',
    outcomeTa: 'UGC அங்கீகரிக்கப்பட்ட M.A. Jyotish / B.A. பட்டம்.',
  },
  {
    id: 'path-council',
    titleEn: '2. Accredited Astrological Institutes & Council Certifications',
    titleTa: '2. அங்கீகரிக்கப்பட்ட ஜோதிடப் பயிற்சி நிறுவனங்கள் & சான்றிதழ்',
    bestForEn: 'Working professionals seeking structured weekend exams & case workshops',
    bestForTa: 'வார இறுதி வகுப்புகள் & தேர்வு மூலம் சான்றிதழ் பெற விரும்புவோருக்கு',
    timelineEn: '1 – 2 Years (Foundation → Praveena → Visharada / Acharya)',
    timelineTa: '1 – 2 ஆண்டுகள் (அடிப்படை → பிரவீணா → விசாலதா / ஆச்சார்யா)',
    structureEn: 'Weekend classroom or live Zoom cohorts led by practicing faculty, standardized syllabi, annual written examinations, and live chart viva.',
    structureTa: 'அனுபவமிக்க ஆசிரியர்களுடன் வார இறுதி வகுப்புகள், பாடத்திட்டம், எழுத்துத் தேர்வு மற்றும் நேரடி ஜாதக ஆய்வுத் தேர்வு.',
    outcomeEn: 'Industry-respected credentials such as Jyotish Praveena, Jyotish Visharada, or Jyotish Acharya.',
    outcomeTa: 'ஜோதிட விசாலதா, ஜோதிட ஆச்சார்யா போன்ற அங்கீகரிக்கப்பட்ட சான்றிதழ்கள்.',
  },
  {
    id: 'path-gurukul',
    titleEn: '3. Traditional Guru–Shishya & Tamil Siddhar / Vakya Lineage',
    titleTa: '3. பாரம்பரிய குருகுலம் & தமிழ் வாக்கிய/நாடி மரபு',
    bestForEn: 'Deep immersion in Tamil palm-leaf verses, Vakya tables & Prashna intuition',
    bestForTa: 'தமிழ் செய்யுள் ஜோதிடம், வாக்கியம், 10 பொருத்தம் & பிரசன்னம் கற்க',
    timelineEn: '1 – 5 Years mentorship under an elder Vidwan / Desikar',
    timelineTa: '1 – 5 ஆண்டுகள் மூத்த குருவின் நேரடி வழிகாட்டல்',
    structureEn: 'Oral transmission alongside Panchangam calculation by hand, Pulippani songs, temple Parihara lore, and apprenticeship during real family consultations.',
    structureTa: 'கையால் பஞ்சாங்கம் கணித்தல், புலிப்பாணி பாடல்கள், தல பரிகார மரபு மற்றும் குருவுடன் இணைந்து ஜாதகம் பார்ப்பது.',
    outcomeEn: 'Mastery of Tamil cultural nuances, Muhurtham intuition, and traditional family counseling.',
    outcomeTa: 'தமிழ் மரபுப் பொருத்தம், முகூர்த்தம் & ஆழமான பலன் சொல்லும் திறன்.',
  },
  {
    id: 'path-kp-online',
    titleEn: '4. Specialized KP Stellar, Vastu & Nadi Masterclasses',
    titleTa: '4. KP நட்சத்திர ஜோதிடம், வாஸ்து & நாடி சிறப்புப் பயிற்சி',
    bestForEn: 'Precision event timing, horary questions (1–249), and house Vastu audits',
    bestForTa: 'துல்லிய நேரக் கணிப்பு (KP), பிரசன்னம் & வாஸ்து நிபுணத்துவம்',
    timelineEn: '3 – 9 Months focused specialization modules',
    timelineTa: '3 – 9 மாத சிறப்புத் தொகுப்பு வகுப்புகள்',
    structureEn: 'Focused case-study workshops teaching Sub-Lord hierarchy, Ruling Planets, Prashna number charts, and non-structural Vastu corrections.',
    structureTa: 'உப-அதிபதி விதிகள், ஆளும் கிரகங்கள் (RP), பிரசன்னம் மற்றும் இடிபாடற்ற வாஸ்து பயிற்சிகள்.',
    outcomeEn: 'Specialized Practitioner Certificate in KP Horary / Stellar Jyotish or Vastu Shastra.',
    outcomeTa: 'KP ஜோதிடம் அல்லது வாஸ்து சாஸ்திர சிறப்புச் சான்றிதழ்.',
  },
  {
    id: 'path-self-lab',
    titleEn: '5. Guided Classical Self-Study + Empirical Chart Journal',
    titleTa: '5. சுய-பயிற்சி நூலகம் + நேரடி ஜாதக ஆய்வுப் பதிவேடு',
    bestForEn: 'Independent learners verifying every classical rule against real charts',
    bestForTa: 'நூல்களைப் படித்து நேரடியாக ஜாதகங்களில் பரிசோதித்து கற்க விரும்புவோருக்கு',
    timelineEn: 'Self-paced (6 Months for core competence)',
    timelineTa: 'தனிப்பட்ட வேகம் (6 மாதங்களில் அடிப்படைத் தேர்ச்சி)',
    structureEn: 'Follow our 6-Stage Learning Path, study the 10 core classics, and test predictions blindly across 50+ known birth charts inside this workbench.',
    structureTa: 'நமது 6-படி பாடத்திட்டத்தைப் பின்பற்றி, மூல நூல்களுடன் 50+ உண்மையான ஜாதகங்களை இந்தச் செயலியில் சோதித்துப் பழகுதல்.',
    outcomeEn: 'Authentic analytical rigor backed by verified planetary data & Academy quizzes.',
    outcomeTa: 'அனுபவ ரீதியான தெளிவு மற்றும் அகாடமி பயிற்சிச் சான்றிதழ்.',
  },
];

export const ASTRO_ACADEMIES: AstroAcademy[] = [
  {
    id: 'acad-icas',
    nameEn: 'ICAS — Indian Council of Astrological Sciences',
    nameTa: 'ICAS — இந்திய ஜோதிட அறிவியல் கவுன்சில் (சென்னை)',
    typeEn: 'National Statutory Body (Est. 1984 by Dr. B.V. Raman)',
    typeTa: 'தேசிய ஜோதிடக் கவுன்சில் (நிறுவனர்: டாக்டர் B.V. ராமன்)',
    locationEn: 'Headquarters: Chennai · Chapters across India & Online',
    locationTa: 'தலைமையகம்: சென்னை · இந்தியா முழுவதும் கிளைகள்',
    certificationsEn: ['Jyotish Praveena (1 Yr)', 'Jyotish Visharada (1 Yr)', 'Vastu Praveena / Visharada', 'Nadi & Palmistry'],
    certificationsTa: ['ஜோதிட பிரவீணா (1 ஆண்டு)', 'ஜோதிட விசாலதா (1 ஆண்டு)', 'வாஸ்து & நாடி சான்றிதழ்'],
    mode: 'Weekend Classes + Online + All-India Exams',
    languages: 'English · Tamil · Hindi chapters',
    overviewEn:
      'One of India’s most recognized structured non-university credentials. Standardized examinations cover astronomical casting, Hora, Ashtakavarga, Muhurtha, and match-making.',
    overviewTa:
      'இந்தியாவில் மிகவும் மதிக்கப்படும் ஜோதிடப் பயிற்சி மற்றும் தேர்வு அமைப்பு. கணிதம், பலன், முகூர்த்தம் & பொருத்தம் அனைத்திற்கும் தரமான பாடத்திட்டம்.',
    officialUrl: 'https://www.icasindia.org/',
  },
  {
    id: 'acad-bvb',
    nameEn: 'Bharatiya Vidya Bhavan — Institute of Astrology',
    nameTa: 'பாரதிய வித்யா பவன் — ஜோதிடப் பயிலகம்',
    typeEn: 'Premier Cultural & Research Institute',
    typeTa: 'முன்னணி பாரம்பரிய & ஆய்வுப் பயிலகம்',
    locationEn: 'New Delhi (K.N. Rao School) · Mumbai · Chennai · Bengaluru',
    locationTa: 'புது தில்லி · மும்பை · சென்னை · பெங்களூரு',
    certificationsEn: ['Jyotish Alankar (1 Yr)', 'Jyotish Acharya (1 Yr Research)'],
    certificationsTa: ['ஜோதிட அலங்கார் (1 ஆண்டு)', 'ஜோதிட ஆச்சார்யா (ஆய்வு)'],
    mode: 'Campus + Online Live Batches',
    languages: 'English · Hindi · Regional',
    overviewEn:
      'Internationally famous for empirical research led by Shri K.N. Rao, blending Parashari, Jaimini Chara Dasa, and Tajika annual charts with rigorous statistical chart verification.',
    overviewTa:
      'ஸ்ரீ K.N. ராவ் அவர்களின் ஆய்வு மரபில் பராசரி, ஜைமினி மற்றும் வர்ஷபலன் ஆகியவற்றை ஆதாரபூர்வமாகக் கற்பிக்கும் முன்னணி நிறுவனம்.',
    officialUrl: 'https://www.bvbdelhi.org/',
  },
  {
    id: 'acad-ignou',
    nameEn: 'IGNOU — Master of Arts in Jyotish (MAJY)',
    nameTa: 'IGNOU — M.A. ஜோதிடம் (இந்திய திறந்தநிலை பல்கலைக்கழகம்)',
    typeEn: 'Central Open University (UGC-Approved)',
    typeTa: 'மத்திய திறந்தநிலை பல்கலைக்கழகம் (UGC அங்கீகாரம்)',
    locationEn: 'Pan-India Regional Centres & ODL Portal',
    locationTa: 'இந்தியா முழுவதும் தொலைதூரக் கல்வி மையங்கள்',
    certificationsEn: ['MAJY — M.A. in Jyotish (2 Years)', 'Postgraduate Diploma Tracks'],
    certificationsTa: ['M.A. ஜோதிடம் (2 ஆண்டு பட்டமேற்படிப்பு)'],
    mode: 'Open Distance Learning + Digital Self-Learning Material',
    languages: 'Hindi · Sanskrit · English support',
    overviewEn:
      'Affordable, UGC-recognized national postgraduate degree covering Bharatiya Jyotish history, Siddhanta astronomy, Panchanga calculation, Muhurta, Vastu, and Hora prediction.',
    overviewTa:
      'UGC அங்கீகாரம் பெற்ற எளிய கட்டணப் பட்டமேற்படிப்பு. இந்திய வானியல் வரலாறு, பஞ்சாங்கக் கணிதம், வாஸ்து & ஹோரா சாஸ்திரம்.',
    officialUrl: 'https://www.ignou.ac.in/',
  },
  {
    id: 'acad-slbsnsu',
    nameEn: 'Shri Lal Bahadur Shastri National Sanskrit University',
    nameTa: 'லால் பகதூர் சாஸ்திரி தேசிய சமஸ்கிருதப் பல்கலைக்கழகம்',
    typeEn: 'Central Sanskrit University (Govt. of India)',
    typeTa: 'இந்திய அரசு மத்தியப் பல்கலைக்கழகம்',
    locationEn: 'New Delhi · Affiliations across India',
    locationTa: 'புது தில்லி',
    certificationsEn: ['B.A. Shastri (Jyotish)', 'M.A. Acharya (Phalit / Siddhanta)', 'Vastu & Jyotish Diplomas', 'Ph.D. Vidyavaridhi'],
    certificationsTa: ['B.A. சாஸ்திரி (ஜோதிடம்)', 'M.A. ஆச்சார்யா', 'Ph.D. ஆய்வுப் பட்டம்'],
    mode: 'Full-Time Campus + Weekend Diploma',
    languages: 'Sanskrit · Hindi · English',
    overviewEn:
      'Offers complete academic specialization split into Siddhanta (mathematical astronomy) and Phalit (predictive horoscopy), plus dedicated Vastu Shastra diplomas.',
    overviewTa:
      'கணித ஜோதிடம் (சித்தாந்தம்) மற்றும் பலன் ஜோதிடம் (பலிதம்) ஆகிய இரு பிரிவுகளிலும் B.A., M.A., Ph.D. மற்றும் வாஸ்து பட்டயப் படிப்புகள்.',
    officialUrl: 'https://www.slbsrsv.ac.in/',
  },
  {
    id: 'acad-sastra',
    nameEn: 'SASTRA Deemed University & Central Sanskrit Institutions',
    nameTa: 'சாஸ்திரா நிகர்நிலைப் பல்கலைக்கழகம் & சமஸ்கிருதப் பள்ளிகள்',
    typeEn: 'Tamil Nadu University · Indian Knowledge Systems',
    typeTa: 'தமிழ்நாடு நிகர்நிலைப் பல்கலைக்கழகம் (தஞ்சாவூர் / சென்னை)',
    locationEn: 'Thanjavur & Kumbakonam Campus, Tamil Nadu',
    locationTa: 'தஞ்சாவூர் & கும்பகோணம், தமிழ்நாடு',
    certificationsEn: ['Certificate / Diploma in Jyotish & Astronomy', 'Integrated Sanskrit & IKS Tracks'],
    certificationsTa: ['ஜோதிடம் & வானியல் சான்றிதழ் / பட்டயம்'],
    mode: 'Campus + Online Certificate Programs',
    languages: 'Tamil · Sanskrit · English',
    overviewEn:
      'Rooted in Thanjavur’s rich astronomical heritage, bridging classical Tamil/Sanskrit texts with mathematical astronomy, Panchangam, and heritage studies.',
    overviewTa:
      'தஞ்சாவூர் பாரம்பரிய வானியல் & ஜோதிட மரபையும் நவீன கல்வி முறையையும் இணைக்கும் தமிழ்நாட்டுக் கல்வி மையம்.',
    officialUrl: 'https://www.sastra.edu/',
  },
  {
    id: 'acad-kp-chennai',
    nameEn: 'K.P. Stellar Astrological Research Institute (Chennai Tradition)',
    nameTa: 'K.P. நட்சத்திர ஜோதிட ஆய்வு நிறுவனம் (சென்னை)',
    typeEn: 'Specialized KP Stellar & Horary School',
    typeTa: 'சிறப்பு KP உப-அதிபதி & பிரசன்னப் பயிலகம்',
    locationEn: 'Chennai, Tamil Nadu · Worldwide Online',
    locationTa: 'சென்னை, தமிழ்நாடு & உலகளாவிய ஆன்லைன் வகுப்புகள்',
    certificationsEn: ['KP Stellar Jyotish Certified', 'Advanced Cuspal Interlinks & KP Vastu', 'KP Horary (1–249)'],
    certificationsTa: ['KP நட்சத்திர ஜோதிடச் சான்றிதழ்', 'KP பாவ முனை இணைப்பு & வாஸ்து'],
    mode: 'Live Online Cohorts + Chennai Workshops',
    languages: 'Tamil · English',
    overviewEn:
      'Continues Prof. K.S. Krishnamurti’s original Chennai curriculum covering Sub-Lord rules, Ruling Planets, 1–249 Horary numbers, and modern KP software analysis.',
    overviewTa:
      'பேராசிரியர் K.S. கிருஷ்ணமூர்த்தி அவர்களின் சென்னை மரபில் உப-அதிபதி, ஆளும் கிரகங்கள் & 249 பிரசன்னப் பயிற்சிகள்.',
    officialUrl: 'https://www.astrodevaraj.com/',
  },
  {
    id: 'acad-cva',
    nameEn: 'CVA — Council of Vedic Astrology & ACVA',
    nameTa: 'CVA & ACVA — சர்வதேச வேத ஜோதிட கவுன்சில்',
    typeEn: 'International Professional Accreditation',
    typeTa: 'சர்வதேச வேத ஜோதிடத் தேர்வு மற்றும் அங்கீகார அமைப்பு',
    locationEn: 'International · Online Proctored Certification',
    locationTa: 'சர்வதேச ஆன்லைன் தேர்வு & அங்கீகாரம்',
    certificationsEn: ['Jyotisha Praveen / Visharada (Level I)', 'Jyotisha Kovid (Level II)'],
    certificationsTa: ['ஜோதிட விசாலதா (நிலை 1)', 'ஜோதிட கோவித் (நிலை 2)'],
    mode: 'Self-study or Approved School + Standardized Board Exams',
    languages: 'English',
    overviewEn:
      'Global certification board testing strict proficiency across Parashari casting, Vargas, Ashtakavarga, Muhurta, and ethical counseling standards.',
    overviewTa:
      'உலகளவில் செயல்படும் வேத ஜோதிடர்களுக்கான தரப்படுத்தப்பட்ட தேர்வு, நன்னெறி மற்றும் ஆலோசனைத் தகுதிச் சான்றிதழ்.',
    officialUrl: 'https://www.councilofvedicastrology.org/',
  },
  {
    id: 'acad-tn-board',
    nameEn: 'Tamil Nadu Traditional Jothida & Siddhar Mandrams',
    nameTa: 'தமிழ்நாடு பாரம்பரிய ஜோதிட & சித்தர் பயிற்சி மன்றங்கள்',
    typeEn: 'Regional Tamil Panchangam & Porutham Guilds',
    typeTa: 'தமிழ் பஞ்சாங்கம், நாடி & திருமணப் பொருத்தப் பயிலகம்',
    locationEn: 'Chennai · Madurai · Coimbatore · Kumbakonam',
    locationTa: 'சென்னை · மதுரை · கோவை · கும்பகோணம்',
    certificationsEn: ['Jothida Kalaimani', 'Jothida Ratna', 'Tamil Vastu & 10-Porutham Specialist'],
    certificationsTa: ['ஜோதிட கலைமணி', 'ஜோதிட ரத்னா', 'வாஸ்து & 10 பொருத்த நிபுணர்'],
    mode: 'Weekend Tamil Workshops + Temple Field Trips',
    languages: 'Tamil',
    overviewEn:
      'Focuses intensely on Tamil Vakya & Thirukkanitha Panjika mastery, 10-Porutham & Dasa Sandhi matching, Prashna Shastra, and Navagraha temple remedies.',
    overviewTa:
      'தமிழ் வாக்கிய/திருக்கணித பஞ்சாங்கம், 10 பொருத்தம், தசா சந்தி, சோழி பிரசன்னம் மற்றும் நவக்கிரக பரிகார முறைகளில் சிறப்புப் பயிற்சி.',
    officialUrl: 'https://www.drikpanchang.com/tamil/tamil-month-panchangam.html',
  },
];
