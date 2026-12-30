import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  Download,
  Film,
  Image as ImageIcon,
  Layers,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { NAKSHATRAS, PLANETS, RASIS } from '../data/constants';
import { computeKpSubLords } from '../engine/worldAstro';
import { NorthIndianChart } from './NorthIndianChart';
import { SouthIndianChart } from './SouthIndianChart';
import type { CalculatedChart, Language } from '../types/astro';

export type FrameworkId =
  | 'south_katam'
  | 'north_diamond'
  | 'east_western'
  | 'kp_sublord'
  | 'ayanamsa_modes'
  | 'dasa_ashtakavarga'
  | 'nadi_kandam'
  | 'matrimony_porutham';

interface FrameworkSpec {
  id: FrameworkId;
  code: string;
  image: string;
  alt: string;
  titleEn: string;
  titleTa: string;
  taglineEn: string;
  taglineTa: string;
  coreConceptEn: string;
  coreConceptTa: string;
  howToReadEn: string[];
  howToReadTa: string[];
  optionsUsedEn: string;
  optionsUsedTa: string;
  whereInAppEn: string;
  whereInAppTa: string;
  bestForEn: string;
  bestForTa: string;
  accentHex: string;
}

const FRAMEWORKS: FrameworkSpec[] = [
  {
    id: 'south_katam',
    code: '01 · D-1 & D-9',
    image: '/src/assets/images/jathagam_south_north_charts_1798635534567.jpg',
    alt: 'South Indian 4x4 square horoscope chart and North Indian diamond chart scrolls',
    titleEn: 'South Indian Rasi (D-1) & Navamsa (D-9) Katam',
    titleTa: 'தென்னிந்திய ராசி (D-1) & நவாம்சம் (D-9) கட்டம்',
    taglineEn: 'Fixed zodiac signs · Clockwise planetary reading · Diagonal Lagna corner tick',
    taglineTa: 'நிலையான ராசிக் கட்டங்கள் · கடிகாரத் திசை · மூலைக் கோடு லக்னம்',
    coreConceptEn:
      'In the Tamil, Kerala, and Telugu square chart, the 12 zodiac signs stay permanently fixed in the outer 12 boxes (Pisces top-left, Aries next clockwise). Houses (1 to 12) rotate clockwise starting from the box marked with the diagonal Lagna (ல) slash.',
    coreConceptTa:
      'தமிழ், கேரள, ஆந்திர மரபில் 12 ராசிகளும் வெளிப்புறக் கட்டங்களில் நிலையாக இருக்கும் (மேல்-இடது மீனம்; அடுத்து கடிகாரத் திசையில் மேஷம்). லக்ன மூலைக் கோடு உள்ள கட்டமே 1-ம் வீடாகும்.',
    howToReadEn: [
      'Locate the diagonal corner line labelled Lagna / ல — count clockwise 1..12 for Bhavas.',
      'Planets with (R)/(வ) move retrograde; (C)/(அ) are solar-combust; compare Rasi (D-1) with Navamsa (D-9) to verify real planetary strength (Vargottama when same box).',
      'Read Ashtakavarga bindus (28+ = strong house) and Chandrashtamam directly from the Moon Rasi box.',
    ],
    howToReadTa: [
      'லக்ன மூலைக் கோடு (ல) உள்ள கட்டத்தை 1-ம் வீடாகக் கொண்டு கடிகாரத் திசையில் 12 வீடுகளை எண்ணவும்.',
      '(வ) வக்ரம், (அ) அஸ்தமனம் குறிக்கும்; ராசி (D-1) மற்றும் நவாம்சம் (D-9) இரண்டையும் ஒப்பிட்டு வர்க்கோத்தம பலம் காணலாம்.',
      'சந்திரன் நின்ற ராசியிலிருந்து 8-ம் இடம் சந்திராஷ்டமம் மற்றும் அஷ்டகவர்க்க பரல்களைப் பார்க்கவும்.',
    ],
    optionsUsedEn: 'Modes: Rasi (D-1), Navamsa (D-9), Bhava Chalit, Ashtakavarga · Blank/Filled Tamil Katam Template',
    optionsUsedTa: 'விருப்பங்கள்: ராசி (D-1), நவாம்சம் (D-9), பாவகம், அஷ்டகவர்க்கம் · தமிழ் கட்டம்',
    whereInAppEn: 'Jathagam → Overview & Charts / Tamil Jathagam Katam',
    whereInAppTa: 'ஜாதகம் → முழுப் பார்வை / தமிழ் ஜாதகக் கட்டம்',
    bestForEn: 'Tamil tradition consultations, D-9 marriage strength & Vargottama checks.',
    bestForTa: 'தமிழ் மரபு ஜோதிடம், திருமண பலம் & வர்க்கோத்தம ஆய்வுக்குச் சிறந்தது.',
    accentHex: '#9E2A2B',
  },
  {
    id: 'north_diamond',
    code: '02 · KUNDALI',
    image: '/src/assets/images/jathagam_south_north_charts_1798635534567.jpg',
    alt: 'North Indian diamond kundali geometric chart and South Indian katam side by side',
    titleEn: 'North Indian Diamond Kundali (Lagna-Fixed Chart)',
    titleTa: 'வடஇந்திய வைரக் கட்டம் (லக்ன குண்டலி)',
    taglineEn: 'Fixed houses (1st top diamond) · Counter-clockwise sign numbers (1–12)',
    taglineTa: 'நிலையான வீடுகள் (மேல் நடு 1-ம் வீடு) · கடிகார எதிர்த்திசை ராசி எண்கள்',
    coreConceptEn:
      'In the Hindi/Sanskrit diamond chart, the top center diamond is always the 1st House (Ascendant), and houses 2–12 run counter-clockwise. Inside each diamond, a number (1=Aries .. 12=Pisces) tells you which zodiac sign occupies that house.',
    coreConceptTa:
      'இந்தி மற்றும் சமஸ்கிருத வைரக் கட்டத்தில் மேல் நடு வைரக் கட்டம் எப்போதும் 1-ம் வீடு (லக்னம்). 1 முதல் 12 வரையான எண்கள் எந்த ராசி அந்த வீட்டில் உள்ளது என்பதைக் குறிக்கும்.',
    howToReadEn: [
      'Always read houses in the exact same position: Top diamond = 1st (Self), Bottom = 7th (Spouse), Left = 4th (Home), Right = 10th (Career).',
      'Check the Rasi number inside the diamond (e.g. 10 = Makaram / Capricorn) to know the ruling planet.',
      'Kendra houses (1,4,7,10) form the central four diamonds, making yogas immediately visible.',
    ],
    howToReadTa: [
      'மேல் வைரம் = 1-ம் வீடு (லக்னம்), கீழ் = 7 (களத்திரம்), இடது = 4 (சுகம்), வலது = 10 (தொழில்).',
      'வைரத்தின் உள்ளே உள்ள 1–12 எண்கள் (எ.கா: 10 = மகரம்) அந்த வீட்டின் ராசி அதிபதியைக் காட்டும்.',
      'நடுவில் உள்ள 4 கேந்திர வீடுகள் (1,4,7,10) யோகங்களை விரைவில் அடையாளம் காண உதவும்.',
    ],
    optionsUsedEn: 'Modes: Hindi Devanagari & Sanskrit Labels · Pairable with Jaimini Karakas & Lal Kitab',
    optionsUsedTa: 'விருப்பங்கள்: இந்தி & சமஸ்கிருத வடிவம் · ஜைமினி காரகங்கள் & லால் கிதாப்',
    whereInAppEn: 'Explore Hub → World Systems → Hindi / Sanskrit Traditions',
    whereInAppTa: 'முறைகள் → உலக ஜோதிட முறைகள் → இந்தி / சமஸ்கிருதம்',
    bestForEn: 'Instant visual house aspects, Kendra/Trikona patterns, and North Indian families.',
    bestForTa: 'கேந்திர–திரிகோண யோகப் பார்வை மற்றும் வடஇந்திய ஜாதகப் பொருத்தத்திற்கு உகந்தது.',
    accentHex: '#9A6719',
  },
  {
    id: 'east_western',
    code: '03 · EAST & TROPICAL',
    image: '/src/assets/images/academy_charts_1798628284454.jpg',
    alt: 'Circular zodiac ephemeris charts and regional astrological comparison tools',
    titleEn: 'East Indian (Bengali) Chart & Western 360° Tropical Wheel',
    titleTa: 'கிழக்கிந்திய (வங்காள) கட்டம் & மேற்கத்திய 360° சக்கரம்',
    taglineEn: 'Fixed corner-split signs (counter-clockwise) vs Equinox-anchored Tropical 360° wheel',
    taglineTa: 'மூலைப் பிரிப்பு வங்காளக் கட்டம் & சமநாள் அடிப்படையிலான 360° மேற்கத்திய சக்கரம்',
    coreConceptEn:
      'East Indian (Bengali/Odia/Assamese) charts keep signs fixed starting with Aries at top-center and count counter-clockwise, splitting corners diagonally. Western astrology anchors 0° Aries to the March Equinox (~24° ahead of Indian Sidereal degrees due to Ayanamsa).',
    coreConceptTa:
      'வங்காள/ஒடியா முறையில் மேல் நடுவில் மேஷம் நிலையாக இருந்து கடிகார எதிர்த்திசையில் மூலைகள் பிரிக்கப்படும். மேற்கத்திய முறையில் சூரிய சமநாள் அடிப்படையில் சுமார் 24° வேறுபாட்டுடன் சக்கரம் கணிக்கப்படுகிறது.',
    howToReadEn: [
      'East Indian: Top center = Aries, next left = Taurus, next corner-top = Gemini — useful when reading Bengali/Assamese family charts.',
      'Western Tropical: Add ~24° Ayanamsa to Indian Sidereal degrees to find your Sun Sign, Rising & 0°/60°/90°/120°/180° aspects.',
      'Understanding the ~24° Precession bridges why Sidereal Moon differs from Western Sun-sign horoscopes.',
    ],
    howToReadTa: [
      'கிழக்கிந்திய கட்டம்: மேல் நடு = மேஷம்; இடப்புறமாக எண்ணப்படும்.',
      'மேற்கத்திய சக்கரம்: இந்திய நட்சத்திர நிலைகளுடன் சுமார் 24° அயனாம்சம் கூட்டினால் வெப்பமண்டல நிலை கிடைக்கும்.',
      'இதனால் உங்கள் தமிழ் ராசியும் ஆங்கில Sun Sign-உம் ஏன் மாறுகின்றன என்பதைத் தெளிவாக அறியலாம்.',
    ],
    optionsUsedEn: 'Cross-tradition: Bengali corner diagram · Western Tropical Sun/Moon/Asc · Chinese BaZi · Thai Guardian',
    optionsUsedTa: 'வகைகள்: வங்காள அமைப்பு · மேற்கத்திய முறை · சீன ஜோதிடம் · தாய்லாந்து முறை',
    whereInAppEn: 'Explore Hub → World Systems (Traditions & Academy)',
    whereInAppTa: 'முறைகள் → உலக ஜோதிட முறைகள்',
    bestForEn: 'Translating horoscopes across Indian regions and comparing Vedic vs Western charts.',
    bestForTa: 'இந்திய மண்டல வேறுபாடுகள் மற்றும் மேற்கத்திய–வேத ஒப்பீட்டிற்குச் சிறந்தது.',
    accentHex: '#1F6B48',
  },
  {
    id: 'kp_sublord',
    code: '04 · KP SUB-LORD',
    image: '/src/assets/images/jathagam_kp_nadi_leaves_1798635534007.jpg',
    alt: 'Ancient Tamil palm leaf astrology manuscripts with brass lens and zodiac dial',
    titleEn: 'KP System (Krishnamurti Paddhati: Sign → Star → Sub-Lord)',
    titleTa: 'KP கிருஷ்ணமூர்த்தி பத்ததி (ராசி → நட்சத்திர → உப-அதிபதி)',
    taglineEn: '249 equal-unequal subdivisions · Sub-Lord decides final "Yes / No" & exact timing',
    taglineTa: '249 உப-பிரிவுகள் · உப-அதிபதியே நிகழ்வு உறுதியைத் தீர்மானிக்கிறார்',
    coreConceptEn:
      'Founded by Prof. K.S. Krishnamurti, KP divides every 13°20′ Nakshatra into 9 unequal Sub-Lords proportional to the 120-year Vimsottari Dasa years. Even identical twins born 6 minutes apart have different Cuspal Sub-Lords.',
    coreConceptTa:
      'ஒவ்வொரு 13°20′ நட்சத்திரமும் 120 ஆண்டு விம்சோத்தரி தசா விகிதாசாரத்தில் 9 உப-அதிபதிகளாகப் பிரிக்கப்படுகிறது. ஒரு நிகழ்வு நடக்குமா இல்லையா என்பதை உப-அதிபதியே உறுதி செய்கிறார்.',
    howToReadEn: [
      'Sign Lord sets the broad stage; Star (Nakshatra) Lord shows the matter or house signified.',
      'Sub-Lord acts as the final judge: whether a promised event succeeds, delays, or cancels.',
      'Always use KP Ayanamsa / Placidus Cusps for micro-timing career changes, visas, or marriage dates.',
    ],
    howToReadTa: [
      'ராசி அதிபதி பொதுப் பின்னணியையும், நட்சத்திர அதிபதி செயல்பாட்டையும் காட்டும்.',
      'உப-அதிபதி (Sub-Lord) அந்தப் பலன் நிச்சயம் நடக்குமா என்பதை இறுதியாக முடிவு செய்கிறது.',
      'பணி மாற்றம், வெளிநாடு மற்றும் திருமணத் தேதிகளைத் துல்லியமாக அறிய KP பயன்படுகிறது.',
    ],
    optionsUsedEn: 'Live Sign-Star-Sub chain computed for Lagna & all 9 Grahas (KpSubLord table)',
    optionsUsedTa: 'லக்னம் & 9 கிரகங்களுக்கான ராசி–நட்சத்திர–உபஅதிபதி அட்டவணை',
    whereInAppEn: 'Explore Hub → World Systems → Prediction Systems (KP Table)',
    whereInAppTa: 'முறைகள் → உலக முறைகள் → கணிப்பு முறை (KP)',
    bestForEn: 'Precision event confirmation ("Yes/No") and narrow-window timing predictions.',
    bestForTa: 'நிகழ்வு உறுதிப்பாடு மற்றும் துல்லியமான கால அளவீட்டிற்குச் சிறந்தது.',
    accentHex: '#334155',
  },
  {
    id: 'ayanamsa_modes',
    code: '05 · AYANAMSA',
    image: '/src/assets/images/tamil_almanac_desk_1798628284782.jpg',
    alt: 'Classical Tamil Panchangam almanac ledger and brass astronomical divider',
    titleEn: 'Panchangam Modes: Thirukkanitha (Lahiri) vs Vakya vs True/Mean Nodes',
    titleTa: 'பஞ்சாங்க முறைகள்: திருக்கணிதம் (லஹிரி) vs வாக்கியம் & ராகு–கேது',
    taglineEn: 'Chitrapaksha NASA/JPL ephemeris · Traditional Surya-Siddhanta Vakya · Node smoothing',
    taglineTa: 'திருக்கணித வானியல் கணிதம் · பாரம்பரிய வாக்கிய பஞ்சாங்கம் · சராசரி/உண்மை ராகு',
    coreConceptEn:
      'Thirukkanitha (Lahiri Chitrapaksha) aligns 0° Libra strictly opposite the star Spica (Chitra) using modern astronomical ephemeris. Vakya uses ancient sage mnemonic verses (~0.4° to ~1.2° offset) favored by rural Tamil temple festivals; Mean vs True Nodes shifts Rahu–Ketu by up to 1.7°.',
    coreConceptTa:
      'திருக்கணிதம் (லஹிரி) நவீன வானியல் அடிப்படையில் சித்திரை நட்சத்திரத்தை மையமாகக் கொண்டு கணிக்கப்படுகிறது. வாக்கிய பஞ்சாங்கம் பழங்கால முனிவர்கள் வகுத்த வாக்கியச் சுருக்கு எண்களால் கோயில் திருவிழாக்களில் பயன்படுகிறது.',
    howToReadEn: [
      'Use Lahiri (Thirukkanitha) + Mean Node for standard Dasa balance, Jamuna/modern horoscope verification & KP checks.',
      'Switch to Vakya in one click at the top bar when comparing with ancestral handwritten temple notebooks.',
      'Check if Moon or Lagna is near a Rasi border (0°–1° or 29°–30°) where Vakya vs Lahiri can shift pada/sign.',
    ],
    howToReadTa: [
      'துல்லியமான தசா இருப்பு மற்றும் நவீன ஜாதகச் சரிபார்ப்பிற்கு திருக்கணிதம் (Lahiri) + சராசரி ராகு சிறந்தது.',
      'பாரம்பரிய கோயில் விழா மற்றும் பழைய ஓலைக் குறிப்புகளுடன் ஒப்பிட வாக்கியம் (Vakya) தேர்வைப் பயன்படுத்தலாம்.',
      'பாகை எல்லைகளில் (29°–01°) உள்ள கிரகங்களுக்கு இரு முறைகளையும் ஒப்பிட்டு உறுதி செய்யவும்.',
    ],
    optionsUsedEn: 'Top Toggles across Jathagam Tab: Lahiri ↔ Vakya & Mean Node ↔ True Node',
    optionsUsedTa: 'ஜாதகம் மேல்பகுதி தேர்வுகள்: திருக்கணிதம் ↔ வாக்கியம் & சராசரி ↔ உண்மை ராகு',
    whereInAppEn: 'Jathagam Tab Header Bar (instant live recalculation)',
    whereInAppTa: 'ஜாதகம் தலைப்புப் பட்டை (உடனடி மறுகணிப்பு)',
    bestForEn: 'Reconciling hospital birth times with older family notebooks or temple almanacs.',
    bestForTa: 'நவீன பிறப்பு நேரத்தையும் பாரம்பரிய வாக்கியக் குறிப்புகளையும் ஒப்பிட உகந்தது.',
    accentHex: '#7C4D12',
  },
  {
    id: 'dasa_ashtakavarga',
    code: '06 · DASA & SAV',
    image: '/src/assets/images/jathagam_dasa_ashtakavarga_1798635533189.jpg',
    alt: 'Antique brass astronomical armillary sphere and 12-house mathematical ephemeris ledger',
    titleEn: '80-Year Vimsottari Dasa & 337-Bindu Ashtakavarga Matrix',
    titleTa: '80 ஆண்டு விம்சோத்தரி திசை & 337 பரல் அஷ்டகவர்க்கம்',
    taglineEn: 'Moon-star fractional Dasa balance · Bhinnashtakavarga & Sarvashtakavarga heatmaps',
    taglineTa: 'நட்சத்திர இருப்பு திசை கணக்கு · பின்னாஷ்டக & சர்வாஷ்டகவர்க்கப் பரல்கள்',
    coreConceptEn:
      'Vimsottari Dasa translates your Moon’s exact arc inside its birth Nakshatra into a 3-tier life clock (Mahadasa → Bhukti → Pratyantardasa). Ashtakavarga scores every sign from 0–56 bindus (Total 337 across 12 houses): houses with 30+ bindus flourish during transits.',
    coreConceptTa:
      'சந்திரன் நின்ற நட்சத்திரப் பாகையிலிருந்து பிறப்பு திசை இருப்பு, புத்தி, அந்தரம் கணிக்கப்படுகிறது. சர்வாஷ்டகவர்க்கத்தில் 337 பரல்கள் 12 ராசிகளில் பிரிந்து 28+ பரல் கொண்ட வீடுகள் உயர் பலன் தரும்.',
    howToReadEn: [
      'Birth Balance = (Remaining Nakshatra arc / 13°20′) × Planet’s full Dasa years.',
      'In Sarvashtakavarga: 28 bindus = average; 30–38 = peak prosperity/career capacity; <25 = extra effort needed.',
      'Overlay active Mahadasa lord with 2026–2027 Gocharam & Daily/Weekly/Monthly/Quarterly/Yearly Accordions.',
    ],
    howToReadTa: [
      'மீதமுள்ள நட்சத்திர பாகை / 13°20′ × கிரக மகாதிசை ஆண்டுகள் = பிறப்பு திசை இருப்பு.',
      'சர்வாஷ்டகவர்க்கம்: 28 பரல்கள் சராசரி; 30+ பரல்கள் மிகுந்த வளர்ச்சி; 25-க்குக் கீழ் கூடுதல் கவனம்.',
      'இதை நாள், வாரம், மாதம், காலாண்டு, அரையாண்டு, ஆண்டு அக்கார்டியன் அறிக்கையுடன் இணைத்துப் பார்க்கலாம்.',
    ],
    optionsUsedEn: 'Overview Pro Astro Matrices · 80-Year Dasa Accordion · Timeline Drill-down (Daily to Yearly)',
    optionsUsedTa: 'ப்ரோ மேட்ரிக்ஸ் · 80 ஆண்டு தசா–புத்தி அட்டவணை · தினசரி–ஆண்டு கால அறிக்கை',
    whereInAppEn: 'Jathagam → Overview & 80-Year Dasa Forecast · AI Voice & Video Report',
    whereInAppTa: 'ஜாதகம் → 80 ஆண்டு திசை & குரல்–வீடியோ அறிக்கை',
    bestForEn: 'Long-term career planning, financial cycles, and transit strength quantification.',
    bestForTa: 'நீண்டகால தொழில், நிதித் திட்டமிடல் மற்றும் கோச்சார வலிமை அறியச் சிறந்தது.',
    accentHex: '#1D4ED8',
  },
  {
    id: 'nadi_kandam',
    code: '07 · NADI LEAVES',
    image: '/src/assets/images/jathagam_kp_nadi_leaves_1798635534007.jpg',
    alt: 'Bound Tamil palm-leaf bundles with brass magnifying glass for Nadi Josiyam reading',
    titleEn: 'Nadi Josiyam (Vaitheeswaran Palm-Leaf & 14-Kandam Index)',
    titleTa: 'நாடி ஜோதிடம் (வைத்தீஸ்வரன் கோயில் ஓலைச்சுவடி & 14 காண்டம்)',
    taglineEn: '108 Thumb-Rekha classifications · Agathiyar & Kausikar verse decoding · 14 Kandams',
    taglineTa: '108 பெருவிரல் ரேகை வகைகள் · அகத்தியர் / கௌசிகர் பாடல் · 14 காண்டப் பலன்கள்',
    coreConceptEn:
      'Preserved primarily at Vaitheeswaran Koil, Nadi astrology indexes human destinies via 108 thumb-print pattern groups (Sangu, Chakram, Kodai, Vil, Thamarai). Kandam 1 reveals parents/names/chart summary; Kandams 2–12 cover wealth, marriage & career; Kandam 13 gives Parigaram & 14 gives Deeksha.',
    coreConceptTa:
      'பெருவிரல் ரேகை (சங்கு, சக்கரம், தாமரை) அடிப்படையில் 108 பிரிவுகளிலிருந்து ஓலை தேடப்படுகிறது. 1-ம் காண்டம் பொது விவரத்தையும், 2–12 காண்டங்கள் வாழ்க்கைப் பிரிவுகளையும், 13–14 சாந்தி பரிகாரத்தையும் கூறும்.',
    howToReadEn: [
      'Start with Thumb Pattern + Birth Star verification questions (Yes/No couplets).',
      'Read General Kandam (Chapter 1) alongside specific life chapters like Chapter 7 (Marriage) & Chapter 10 (Profession).',
      'Always examine Chapter 13 (Shanti Kandam) to understand karmic remedies and charitable acts.',
    ],
    howToReadTa: [
      'முதலில் பெருவிரல் ரேகை வகை மற்றும் சரிபார்ப்பு கேள்விகள் மூலம் உங்கள் ஓலை உறுதி செய்யப்படும்.',
      '1-ம் காண்டம் பொதுப் பலனுடன் 7-ம் காண்டம் (திருமணம்), 10-ம் காண்டம் (தொழில்) பார்க்கவும்.',
      '13-ம் சாந்தி காண்டம் முற்பிறவி கர்மத் தடைகளும் பரிகாரங்களும் விளக்கும்.',
    ],
    optionsUsedEn: 'Interactive Rekha Matcher · Complete 14-Kandam Reader synced to active Birth Chart',
    optionsUsedTa: 'ரேகை பொருத்தி · 14 காண்ட ஓலை விளக்க வாசிப்பான்',
    whereInAppEn: 'Explore Hub → Nadi Josiyam (Palm Leaf)',
    whereInAppTa: 'முறைகள் → நாடி ஜோதிடம் (ஓலைச்சுவடி)',
    bestForEn: 'Qualitative destiny insights, spiritual karmic context, and traditional Shanti steps.',
    bestForTa: 'ஆழமான ஆன்மிகப் பார்வை மற்றும் சாந்தி பரிகாரங்களை அறிய உகந்தது.',
    accentHex: '#6B4226',
  },
  {
    id: 'matrimony_porutham',
    code: '08 · MATRIMONY',
    image: '/src/assets/images/jathagam_matrimony_matching_1798635535685.jpg',
    alt: 'Twin ivory silk-bound matrimony horoscope scrolls with jasmine blossoms and brass lamp',
    titleEn: 'Matrimony Jathagam Templates & Strict 10-Porutham Framework',
    titleTa: 'திருமணத் தள ஜாதக வடிவங்கள் & 10 பொருத்தக் கணிப்பு முறை',
    taglineEn: 'TamilMatrimony · Kalyanamalai · Shaadi · Classical Katam + Bride→Groom 10-Porutham',
    taglineTa: 'தமிழ் மேட்ரிமோனி · கல்யாணமாலை · ஷாதி · பாரம்பரிய கட்டம் & 10 பொருத்தம்',
    coreConceptEn:
      'Indian matrimony portals standardize birth profiles with Gothram, Rasi, Star-Pada, Chevvai/Naga Dosham tags, and Dasa Balance. Matching checks 10-Porutham strictly from Bride’s Star → Groom’s Star, critical Rajju/Mahendram/Vedhai locks, Papasamyam parity, and side-by-side D-1 Katam alignment.',
    coreConceptTa:
      'திருமணத் தளங்களில் கோத்திரம், ராசி, நட்சத்திரம், செவ்வாய்/நாக தோஷம் மற்றும் திசை இருப்பு முக்கியம். 10 பொருத்தம் எப்போதும் பெண் நட்சத்திரத்திலிருந்து ஆண் நட்சத்திரத்திற்கே கணக்கிடப்பட்டு ரஜ்ஜு, வேதை & பாபசாம்யம் சோதிக்கப்படும்.',
    howToReadEn: [
      'Choose a Matrimony template preset (TamilMatrimony, Kalyanamalai, Shaadi, Classical Katam) when uploading or editing profiles.',
      'Ensure Rajju Porutham passes (different Rajju string), Mahendram & Dina/Gana harmonize, and Chevvai Dosham is mutually balanced.',
      'Inspect the side-by-side Bride & Groom Rasi (D-1) Katam & Dasa Sandhi before final confirmation.',
    ],
    howToReadTa: [
      'படிவம்/பதிவேற்றத்தில் TamilMatrimony, Kalyanamalai, Shaadi அல்லது பாரம்பரிய கட்ட வடிவத்தைத் தேர்ந்தெடுக்கலாம்.',
      'ரஜ்ஜு, மகேந்திரம், தினம், கணம் பொருந்துவதோடு செவ்வாய் தோஷ சமநிலையும் பாபசாம்யமும் அவசியம்.',
      'இருவரின் ராசி (D-1) கட்டங்களைப் பக்கவாட்டில் ஒப்பிட்டு தசா சந்தி இல்லையா என உறுதிப்படுத்தவும்.',
    ],
    optionsUsedEn: 'Presets: TamilMatrimony · Kalyanamalai · Shaadi Vedic · Classical Tamil Katam + 10-Porutham Compare',
    optionsUsedTa: 'வடிவங்கள்: TamilMatrimony · கல்யாணமாலை · ஷாதி · தமிழ் கட்டம் + 10 பொருத்தம்',
    whereInAppEn: 'Marriage Matching (Porutham) Tab · Jathagam → Matrimony Template Modal',
    whereInAppTa: 'திருமணப் பொருத்தம் பிரிவு · ஜாதகம் → திருமணப் படிவம்',
    bestForEn: 'Inter-family horoscope sharing, matrimony portal matching, and complete marriage verification.',
    bestForTa: 'குடும்ப ஜாதகப் பரிமாற்றம் மற்றும் முழுத் திருமணப் பொருத்த ஆய்வுக்குச் சிறந்தது.',
    accentHex: '#9E2A2B',
  },
];

const SCENE_DURATION_SEC = 6;
const SCENE_COUNT = 3;
const TOTAL_DURATION_SEC = SCENE_DURATION_SEC * SCENE_COUNT;

function wrapCanvasText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const out: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      out.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) out.push(line);
  return out;
}

export function JathagamFrameworkExplainer({
  lang,
  activeChart,
}: {
  lang: Language;
  activeChart: CalculatedChart;
}) {
  const isTa = lang === 'ta';
  const [selectedId, setSelectedId] = useState<FrameworkId>('south_katam');
  const [voiceLang, setVoiceLang] = useState<'en' | 'ta'>(isTa ? 'ta' : 'en');
  const [videoTimeSec, setVideoTimeSec] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [mutedAudio, setMutedAudio] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordPct, setRecordPct] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number>(0);
  const loadedImgsRef = useRef<Record<string, HTMLImageElement>>({});

  useEffect(() => {
    setVoiceLang(isTa ? 'ta' : 'en');
  }, [isTa]);

  const fw = useMemo(
    () => FRAMEWORKS.find((f) => f.id === selectedId) || FRAMEWORKS[0],
    [selectedId]
  );

  const kpRows = useMemo(() => computeKpSubLords(activeChart), [activeChart]);

  // Preload framework artwork images
  useEffect(() => {
    const uniqueImgs = Array.from(new Set(FRAMEWORKS.map((f) => f.image)));
    uniqueImgs.forEach((src) => {
      if (loadedImgsRef.current[src]) return;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        loadedImgsRef.current[src] = img;
      };
      img.src = src;
    });
  }, []);

  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const stopSpeech = useCallback(() => {
    if (speechSupported) window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, [speechSupported]);

  const speakFramework = useCallback(() => {
    if (!speechSupported) return;
    window.speechSynthesis.cancel();
    const script =
      voiceLang === 'ta'
        ? `${fw.titleTa}. ${fw.coreConceptTa} வாசிக்கும் முறை: ${fw.howToReadTa.join(' ')} பயன்படும் இடம்: ${fw.whereInAppTa}.`
        : `${fw.titleEn}. ${fw.coreConceptEn} How to read this framework: ${fw.howToReadEn.join(' ')} Available in: ${fw.whereInAppEn}.`;
    const utter = new SpeechSynthesisUtterance(script);
    utter.lang = voiceLang === 'ta' ? 'ta-IN' : 'en-IN';
    utter.rate = 1.0;
    const voices = window.speechSynthesis.getVoices();
    const match =
      voices.find((v) => v.lang.toLowerCase().startsWith(voiceLang === 'ta' ? 'ta' : 'en-in')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(voiceLang === 'ta' ? 'ta' : 'en'));
    if (match) utter.voice = match;
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utter);
  }, [speechSupported, voiceLang, fw]);

  useEffect(() => {
    return () => {
      if (speechSupported) window.speechSynthesis.cancel();
    };
  }, [speechSupported]);

  // Draw framework-specific live vector schematic inside canvas
  const drawFrameworkDiagram = useCallback(
    (ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, localT: number) => {
      ctx.save();
      ctx.translate(cx, cy);

      if (fw.id === 'south_katam' || fw.id === 'matrimony_porutham') {
        // Draw 4x4 South Indian perimeter Katam grid
        const box = size / 4;
        const left = -size / 2;
        const top = -size / 2;
        const coords: Array<[number, number, number]> = [
          [0, 0, 11], [1, 0, 0], [2, 0, 1], [3, 0, 2],
          [3, 1, 3], [3, 2, 4], [3, 3, 5],
          [2, 3, 6], [1, 3, 7], [0, 3, 8],
          [0, 2, 9], [0, 1, 10],
        ];
        coords.forEach(([col, row, rIdx], stepIdx) => {
          const x = left + col * box;
          const y = top + row * box;
          const isLagna = rIdx === activeChart.lagna.rasiIndex;
          const isMoon = rIdx === activeChart.moonRasiIndex;
          const lit = localT * 12 >= stepIdx;
          ctx.fillStyle = isLagna
            ? 'rgba(158, 42, 43, 0.38)'
            : isMoon
            ? 'rgba(154, 103, 25, 0.32)'
            : lit
            ? 'rgba(255,255,255,0.08)'
            : 'rgba(255,255,255,0.03)';
          ctx.fillRect(x, y, box, box);
          ctx.strokeStyle = isLagna ? '#F3D79B' : 'rgba(255,255,255,0.28)';
          ctx.lineWidth = isLagna ? 2 : 1;
          ctx.strokeRect(x, y, box, box);
          if (isLagna) {
            ctx.beginPath();
            ctx.moveTo(x, y + 16);
            ctx.lineTo(x + 16, y);
            ctx.stroke();
          }
          ctx.fillStyle = isLagna || isMoon ? '#F3D79B' : 'rgba(255,255,255,0.75)';
          ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
          ctx.fillText(RASIS[rIdx].en.slice(0, 3), x + 6, y + 16);
          if (isMoon) {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillText('Mo', x + 6, y + box - 8);
          }
        });
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.font = '600 12px "Fraunces", serif';
        ctx.textAlign = 'center';
        ctx.fillText(fw.id === 'matrimony_porutham' ? 'D-1 Katam + 10 Porutham' : 'Clockwise Fixed Signs', 0, 4);
        ctx.textAlign = 'left';
      } else if (fw.id === 'north_diamond') {
        const s = size * 0.48;
        ctx.strokeStyle = 'rgba(243, 215, 155, 0.8)';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(-s, -s, s * 2, s * 2);
        // Diagonals + inner diamond
        ctx.beginPath();
        ctx.moveTo(-s, -s); ctx.lineTo(s, s);
        ctx.moveTo(s, -s); ctx.lineTo(-s, s);
        ctx.moveTo(0, -s); ctx.lineTo(s, 0); ctx.lineTo(0, s); ctx.lineTo(-s, 0); ctx.closePath();
        ctx.stroke();

        ctx.fillStyle = '#F3D79B';
        ctx.font = '700 11px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        const lagnaNum = activeChart.lagna.rasiIndex + 1;
        ctx.fillText(`H1 (${lagnaNum})`, 0, -s * 0.42);
        ctx.fillText(`H4 (${((lagnaNum + 2) % 12) + 1})`, -s * 0.48, 4);
        ctx.fillText(`H7 (${((lagnaNum + 5) % 12) + 1})`, 0, s * 0.5);
        ctx.fillText(`H10 (${((lagnaNum + 8) % 12) + 1})`, s * 0.48, 4);
        ctx.textAlign = 'left';
      } else if (fw.id === 'east_western') {
        // Circular 12-wedge wheel with Sidereal vs Tropical offset arc
        const R = size * 0.46;
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, R, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, R * 0.62, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 12; i++) {
          const ang = (i * Math.PI * 2) / 12 + localT * 0.3;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * R * 0.62, Math.sin(ang) * R * 0.62);
          ctx.lineTo(Math.cos(ang) * R, Math.sin(ang) * R);
          ctx.stroke();
        }
        ctx.strokeStyle = '#1F6B48';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, R * 0.82, -Math.PI / 2, -Math.PI / 2 + (24 / 360) * Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#F3D79B';
        ctx.font = '600 12px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`Ayanamsa ~${activeChart.ayanamsaDegrees.toFixed(1)}°`, 0, 4);
        ctx.textAlign = 'left';
      } else if (fw.id === 'kp_sublord' || fw.id === 'ayanamsa_modes') {
        // 3 concentric arcs representing Sign -> Star -> Sub-Lord
        const radii = [size * 0.46, size * 0.32, size * 0.18];
        const colors = ['#9A6719', '#9E2A2B', '#1F6B48'];
        const labels =
          fw.id === 'kp_sublord'
            ? ['SIGN LORD', 'STAR LORD', 'SUB-LORD']
            : ['LAHIRI', 'VAKYA', 'TRUE NODE'];
        radii.forEach((rad, i) => {
          ctx.beginPath();
          ctx.arc(0, 0, rad, -Math.PI * 0.75, -Math.PI * 0.75 + Math.PI * 1.5 * Math.min(1, localT * 1.4));
          ctx.strokeStyle = colors[i];
          ctx.lineWidth = 10;
          ctx.stroke();

          ctx.fillStyle = '#FFFFFF';
          ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(labels[i], 0, rad - 2);
        });
        ctx.textAlign = 'left';
      } else {
        // Dasa / Ashtakavarga / Nadi Bar Graph
        const totals = activeChart.ashtakavarga.totals;
        const barW = size / 14;
        const maxH = size * 0.7;
        totals.forEach((val, idx) => {
          const x = -size / 2 + idx * (barW + 3) + 6;
          const h = (val / 42) * maxH * Math.min(1, localT * 1.5);
          ctx.fillStyle = val >= 30 ? '#1F6B48' : val >= 26 ? '#9A6719' : '#9E2A2B';
          ctx.fillRect(x, size * 0.35 - h, barW, h);
        });
        ctx.fillStyle = '#F3D79B';
        ctx.font = '600 11px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(
          fw.id === 'nadi_kandam' ? '14 Kandams · 108 Rekha' : '337-Bindu SAV & 80-Yr Dasa',
          0,
          size * 0.48
        );
        ctx.textAlign = 'left';
      }

      ctx.restore();
    },
    [fw.id, activeChart]
  );

  const drawFrame = useCallback(
    (timeSec: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const W = canvas.width;
      const H = canvas.height;
      const sceneIdx = Math.min(SCENE_COUNT - 1, Math.floor(timeSec / SCENE_DURATION_SEC));
      const localT = (timeSec % SCENE_DURATION_SEC) / SCENE_DURATION_SEC;

      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#1B1A17');
      grad.addColorStop(1, '#29241E');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      const bg = loadedImgsRef.current[fw.image];
      if (bg) {
        ctx.save();
        ctx.globalAlpha = 0.14;
        const sc = Math.max(W / bg.width, H / bg.height);
        ctx.drawImage(bg, (W - bg.width * sc) / 2, (H - bg.height * sc) / 2, bg.width * sc, bg.height * sc);
        ctx.restore();
      }

      ctx.strokeStyle = 'rgba(243, 215, 155, 0.25)';
      ctx.lineWidth = 2;
      ctx.strokeRect(18, 18, W - 36, H - 36);

      ctx.fillStyle = '#F3D79B';
      ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        voiceLang === 'ta'
          ? `ஜாதக கட்டமைப்பு வழிகாட்டி · ${fw.code} (${sceneIdx + 1}/${SCENE_COUNT})`
          : `JATHAGAM FRAMEWORK EXPLAINER · ${fw.code} (${sceneIdx + 1}/${SCENE_COUNT})`,
        38,
        48
      );
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.textAlign = 'right';
      ctx.font = '500 12px "IBM Plex Mono", monospace';
      ctx.fillText(`${activeChart.profile.name} · ${RASIS[activeChart.moonRasiIndex].en}`, W - 38, 48);
      ctx.textAlign = 'left';

      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.moveTo(38, 62);
      ctx.lineTo(W - 38, 62);
      ctx.stroke();

      if (sceneIdx === 0) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '600 26px "Fraunces", Georgia, serif';
        wrapCanvasText(ctx, voiceLang === 'ta' ? fw.titleTa : fw.titleEn, 500)
          .slice(0, 2)
          .forEach((ln, i) => ctx.fillText(ln, 42, 120 + i * 34));

        ctx.fillStyle = '#F3D79B';
        ctx.font = '500 14px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(voiceLang === 'ta' ? fw.taglineTa : fw.taglineEn, 42, 200);

        ctx.fillStyle = '#E6DFD3';
        ctx.font = '400 16px "Plus Jakarta Sans", sans-serif';
        wrapCanvasText(ctx, voiceLang === 'ta' ? fw.coreConceptTa : fw.coreConceptEn, 495)
          .slice(0, 5)
          .forEach((ln, i) => ctx.fillText(ln, 42, 244 + i * 26));

        drawFrameworkDiagram(ctx, 735, 290, 280, localT);
      } else if (sceneIdx === 1) {
        ctx.fillStyle = '#F3D79B';
        ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(
          voiceLang === 'ta' ? 'படிப்படியாக வாசிக்கும் முறை' : 'STEP-BY-STEP READING METHOD',
          42,
          104
        );
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '600 24px "Fraunces", Georgia, serif';
        ctx.fillText(voiceLang === 'ta' ? fw.titleTa : fw.titleEn, 42, 140);

        const steps = voiceLang === 'ta' ? fw.howToReadTa : fw.howToReadEn;
        steps.forEach((step, idx) => {
          const y = 178 + idx * 102;
          ctx.fillStyle = 'rgba(255,255,255,0.06)';
          ctx.fillRect(42, y, W - 84, 84);
          ctx.strokeStyle = localT * 3 >= idx ? fw.accentHex : 'rgba(255,255,255,0.14)';
          ctx.lineWidth = 2;
          ctx.strokeRect(42, y, W - 84, 84);

          ctx.fillStyle = '#F3D79B';
          ctx.font = '700 16px "IBM Plex Mono", monospace';
          ctx.fillText(`0${idx + 1}`, 62, y + 48);

          ctx.fillStyle = '#FFFFFF';
          ctx.font = '400 15px "Plus Jakarta Sans", sans-serif';
          wrapCanvasText(ctx, step, W - 165)
            .slice(0, 2)
            .forEach((ln, li) => ctx.fillText(ln, 112, y + 34 + li * 24));
        });
      } else {
        ctx.fillStyle = '#F3D79B';
        ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(
          voiceLang === 'ta' ? 'செயலியில் எங்கே காணலாம் & சிறந்த பயன்பாடு' : 'APP OPTIONS & PRACTICAL USE CASES',
          42,
          104
        );
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '600 25px "Fraunces", Georgia, serif';
        ctx.fillText(voiceLang === 'ta' ? fw.titleTa : fw.titleEn, 42, 140);

        const boxes = [
          {
            label: voiceLang === 'ta' ? 'உள்ளமைக்கப்பட்ட தேர்வுகள் (Options)' : 'Available Framework Options',
            body: voiceLang === 'ta' ? fw.optionsUsedTa : fw.optionsUsedEn,
          },
          {
            label: voiceLang === 'ta' ? 'செயலியில் உள்ள இடம்' : 'Where to Open in This App',
            body: voiceLang === 'ta' ? fw.whereInAppTa : fw.whereInAppEn,
          },
          {
            label: voiceLang === 'ta' ? 'சிறந்த பயன்பாடு (Best For)' : 'Best Suited For',
            body: voiceLang === 'ta' ? fw.bestForTa : fw.bestForEn,
          },
        ];

        boxes.forEach((bx, idx) => {
          const y = 175 + idx * 102;
          ctx.fillStyle = 'rgba(255,255,255,0.06)';
          ctx.fillRect(42, y, 530, 86);
          ctx.strokeStyle = 'rgba(243, 215, 155, 0.35)';
          ctx.lineWidth = 1;
          ctx.strokeRect(42, y, 530, 86);

          ctx.fillStyle = '#F3D79B';
          ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
          ctx.fillText(bx.label, 60, y + 26);

          ctx.fillStyle = '#FFFFFF';
          ctx.font = '400 15px "Plus Jakarta Sans", sans-serif';
          wrapCanvasText(ctx, bx.body, 495)
            .slice(0, 2)
            .forEach((ln, li) => ctx.fillText(ln, 60, y + 50 + li * 21));
        });

        drawFrameworkDiagram(ctx, 750, 320, 235, 1);
      }

      // Bottom progress
      const bw = W - 76;
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fillRect(38, H - 36, bw, 4);
      ctx.fillStyle = '#F3D79B';
      ctx.fillRect(38, H - 36, bw * (timeSec / TOTAL_DURATION_SEC), 4);
    },
    [fw, voiceLang, activeChart, drawFrameworkDiagram]
  );

  useEffect(() => {
    drawFrame(videoTimeSec);
  }, [drawFrame, videoTimeSec]);

  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }
    lastFrameRef.current = performance.now();
    const tick = (now: number) => {
      const dt = (now - lastFrameRef.current) / 1000;
      lastFrameRef.current = now;
      setVideoTimeSec((prev) => {
        const next = prev + dt;
        if (next >= TOTAL_DURATION_SEC) {
          setIsPlaying(false);
          return TOTAL_DURATION_SEC - 0.01;
        }
        return next;
      });
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      stopSpeech();
      return;
    }
    if (videoTimeSec >= TOTAL_DURATION_SEC - 0.2) setVideoTimeSec(0);
    setIsPlaying(true);
    if (!mutedAudio) speakFramework();
  };

  const handleDownloadVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === 'undefined') return;
    setRecording(true);
    setRecordPct(0);
    setIsPlaying(false);
    stopSpeech();

    try {
      const stream = canvas.captureStream(30);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      const done = new Promise<void>((res) => {
        recorder.onstop = () => res();
      });

      recorder.start();
      const fps = 24;
      const frames = TOTAL_DURATION_SEC * fps;
      for (let i = 0; i <= frames; i++) {
        drawFrame((i / frames) * (TOTAL_DURATION_SEC - 0.02));
        setRecordPct(Math.round((i / frames) * 100));
        await new Promise((r) => setTimeout(r, 1000 / fps));
      }
      recorder.stop();
      await done;

      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `velayutham_framework_${fw.id}.webm`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setRecording(false);
      setRecordPct(0);
      drawFrame(videoTimeSec);
    }
  };

  return (
    <div className="space-y-8">
      {/* Banner */}
      <section className="bg-white border border-[#E6E1D7] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#EFECE4] pb-5">
          <div>
            <p className="text-xs font-semibold text-[#9E2A2B] inline-flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              {isTa ? 'அனைத்து ஜாதக & பஞ்சாங்க முறைகளின் காட்சி வழிகாட்டி' : 'Complete Horoscope Frameworks · Images & Video Guide'}
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#1B1A17]">
              {isTa
                ? '8 வகை ஜாதகக் கட்டமைப்புகள்: படம், கட்டம் & வீடியோ விளக்கம்'
                : 'All 8 Jathagam Frameworks Explained in Images, Diagrams & Videos'}
            </h2>
            <p className="text-xs sm:text-sm text-[#5C5850] mt-1 max-w-3xl">
              {isTa
                ? 'தென்னிந்திய கட்டம், வடஇந்திய வைரக் கட்டம், வங்காள–மேற்கத்திய சக்கரம், KP உப-அதிபதி, திருக்கணித–வாக்கியம், அஷ்டகவர்க்கம், நாடி ஓலை மற்றும் திருமண மேட்ரிமோனி அமைப்புகள் அனைத்தையும் உங்கள் நேரடி ஜாதகத்துடன் கற்றுக்கொள்ளுங்கள்.'
                : 'Explore every charting & prediction option across the platform — South/North/East charts, Western Tropical, KP Sub-Lord, Lahiri vs Vakya Ayanamsa, Vimsottari Dasa + Ashtakavarga, Nadi Leaves, and Matrimony Matching — with generated imagery, live diagrams, and downloadable explainer videos.'}
            </p>
          </div>

          <div className="flex items-center gap-0.5 p-1 bg-[#F3F0EA] rounded-lg border border-[#E6E1D7] self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setVoiceLang('en')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                voiceLang === 'en' ? 'bg-white text-[#1B1A17] shadow-sm' : 'text-[#5C5850]'
              }`}
            >
              EN Video Voice
            </button>
            <button
              type="button"
              onClick={() => setVoiceLang('ta')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                voiceLang === 'ta' ? 'bg-white text-[#1B1A17] shadow-sm' : 'text-[#5C5850]'
              }`}
            >
              தமிழ் குரல்
            </button>
          </div>
        </div>

        {/* 8-Framework Visual Selector Strip with Thumbnails */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {FRAMEWORKS.map((item) => {
            const active = item.id === selectedId;
            return (
              <button
                type="button"
                key={item.id}
                onClick={() => {
                  setSelectedId(item.id);
                  setVideoTimeSec(0);
                  setIsPlaying(false);
                  stopSpeech();
                }}
                className={`group text-left rounded-xl overflow-hidden border transition-colors flex flex-col justify-between ${
                  active
                    ? 'border-[#9E2A2B] bg-[#9E2A2B]/6 ring-1 ring-[#9E2A2B]'
                    : 'border-[#E6E1D7] bg-[#FAF9F6] hover:bg-white hover:border-[#9A6719]'
                }`}
              >
                <div className="relative h-24 w-full overflow-hidden bg-[#1B1A17]">
                  <img
                    src={item.image}
                    alt={item.alt}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1B1A17]/85 via-[#1B1A17]/30 to-transparent px-3 py-2 flex items-end justify-between">
                    <span className="font-mono text-[10px] font-semibold text-[#F3D79B]">
                      {item.code}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] text-white/90">
                      <Film className="w-3 h-3" />
                      {isTa ? 'வீடியோ' : 'Video'}
                    </span>
                  </div>
                </div>
                <div className="p-3 space-y-1">
                  <p className="text-xs font-semibold text-[#1B1A17] leading-snug line-clamp-2">
                    {isTa ? item.titleTa : item.titleEn}
                  </p>
                  <p className="text-[11px] text-[#7B766C] line-clamp-1">
                    {isTa ? item.whereInAppTa : item.whereInAppEn}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Framework: Video Explainer Player + High-Res Feature Image & Live Schematic */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start pt-2">
          {/* Left 7 cols: Playable Explainer Canvas Video */}
          <div className="xl:col-span-7 space-y-3">
            <div className="rounded-xl overflow-hidden border border-[#2C2823] bg-[#1B1A17]">
              <canvas
                ref={canvasRef}
                width={960}
                height={540}
                className="w-full h-auto block aspect-video"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAF9F6] border border-[#E6E1D7] rounded-xl px-4 py-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  disabled={recording}
                  className="min-h-[38px] px-4 inline-flex items-center gap-1.5 rounded-lg bg-[#9E2A2B] hover:bg-[#7D1E1F] text-white text-xs font-semibold whitespace-nowrap disabled:opacity-60"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {isPlaying
                    ? isTa ? 'நிறுத்து' : 'Pause'
                    : isTa ? 'விளக்க வீடியோ இயக்கு' : 'Watch & Listen'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setVideoTimeSec(0);
                    stopSpeech();
                  }}
                  className="min-h-[38px] px-2.5 inline-flex items-center rounded-lg border border-[#D3CCBE] bg-white hover:bg-[#F3F0EA] text-[#1B1A17]"
                  title="Restart"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMutedAudio((m) => !m);
                    if (!mutedAudio) stopSpeech();
                  }}
                  className="min-h-[38px] px-2.5 inline-flex items-center gap-1 rounded-lg border border-[#D3CCBE] bg-white hover:bg-[#F3F0EA] text-xs font-medium text-[#1B1A17]"
                >
                  {mutedAudio ? <VolumeX className="w-3.5 h-3.5 text-[#9E2A2B]" /> : <Volume2 className="w-3.5 h-3.5 text-[#1F6B48]" />}
                </button>
                {isSpeaking && (
                  <button
                    type="button"
                    onClick={stopSpeech}
                    className="min-h-[38px] px-2.5 inline-flex items-center gap-1 rounded-lg border border-[#9E2A2B]/30 text-[#9E2A2B] bg-white text-xs font-medium"
                  >
                    <Square className="w-3 h-3" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2.5 flex-1 min-w-[160px]">
                <input
                  type="range"
                  min={0}
                  max={TOTAL_DURATION_SEC - 0.05}
                  step={0.1}
                  value={videoTimeSec}
                  onChange={(e) => {
                    setIsPlaying(false);
                    setVideoTimeSec(Number(e.target.value));
                  }}
                  className="w-full accent-[#9E2A2B]"
                  aria-label="Framework explainer timeline"
                />
                <span className="font-mono tabular-nums text-[11px] text-[#5C5850] whitespace-nowrap">
                  00:{String(Math.floor(videoTimeSec)).padStart(2, '0')} / 00:{TOTAL_DURATION_SEC}
                </span>
              </div>

              <button
                type="button"
                onClick={handleDownloadVideo}
                disabled={recording}
                className="min-h-[38px] px-3 inline-flex items-center gap-1.5 rounded-lg bg-[#1B1A17] hover:bg-[#33312C] text-white text-xs font-semibold whitespace-nowrap disabled:opacity-60"
              >
                {recording ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                {recording ? `${recordPct}%` : '.webm'}
              </button>
            </div>

            {/* Deep Written & Stepwise Explanation */}
            <div className="bg-[#FAF9F6] border border-[#E6E1D7] rounded-xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#9E2A2B]">{fw.code}</span>
                <span className="text-[11px] font-medium text-[#1F6B48]">
                  {isTa ? fw.whereInAppTa : fw.whereInAppEn}
                </span>
              </div>
              <h3 className="font-display text-xl font-semibold text-[#1B1A17]">
                {isTa ? fw.titleTa : fw.titleEn}
              </h3>
              <p className="text-xs sm:text-sm text-[#5C5850] leading-relaxed">
                {isTa ? fw.coreConceptTa : fw.coreConceptEn}
              </p>
              <div className="space-y-2 pt-2 border-t border-[#E6E1D7]">
                <p className="text-xs font-semibold text-[#1B1A17]">
                  {isTa ? 'வாசிப்பது எப்படி?' : 'How to Read & Apply This Option:'}
                </p>
                <ul className="space-y-1.5">
                  {(isTa ? fw.howToReadTa : fw.howToReadEn).map((line, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-[#5C5850]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#1F6B48] shrink-0 mt-0.5" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Right 5 cols: Visual Reference Image + Live Interactive Chart Schematic */}
          <div className="xl:col-span-5 space-y-4">
            <div className="bg-[#FAF9F6] border border-[#E6E1D7] rounded-xl overflow-hidden">
              <div className="relative h-48 overflow-hidden bg-[#1B1A17]">
                <img
                  src={fw.image}
                  alt={fw.alt}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1B1A17]/85 via-transparent to-transparent p-4 flex items-end justify-between">
                  <span className="text-xs font-semibold text-[#F3D79B] inline-flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5" />
                    {isTa ? 'காட்சி விளக்கப் படம்' : 'Framework Reference Artwork'}
                  </span>
                </div>
              </div>
              <div className="p-4 text-xs text-[#5C5850] space-y-1.5">
                <p>
                  <strong className="text-[#1B1A17]">
                    {isTa ? 'செயலி விருப்பங்கள்: ' : 'Options Covered: '}
                  </strong>
                  {isTa ? fw.optionsUsedTa : fw.optionsUsedEn}
                </p>
                <p>
                  <strong className="text-[#9A6719]">
                    {isTa ? 'பயன்பாடு: ' : 'Best For: '}
                  </strong>
                  {isTa ? fw.bestForTa : fw.bestForEn}
                </p>
              </div>
            </div>

            {/* Live Chart Schematic Preview tailored to selected framework */}
            <div className="bg-white border border-[#E6E1D7] rounded-xl p-4 space-y-3">
              <p className="text-xs font-semibold text-[#1B1A17] inline-flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-[#9E2A2B]" />
                {isTa
                  ? `நேரடி வரைபட உதாரணம் (${activeChart.profile.name})`
                  : `Live Schematic Example (${activeChart.profile.name})`}
              </p>

              {(fw.id === 'south_katam' || fw.id === 'matrimony_porutham') && (
                <SouthIndianChart chart={activeChart} mode="rasi" lang={lang} />
              )}

              {fw.id === 'north_diamond' && (
                <NorthIndianChart chart={activeChart} script="hindi" />
              )}

              {fw.id === 'east_western' && (
                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 gap-2.5 bg-[#FAF9F6] border border-[#EFECE4] rounded-lg p-3">
                    <div>
                      <span className="text-[#7B766C] block">{isTa ? 'நிரயன (Sidereal) சந்திரன்' : 'Sidereal Moon'}</span>
                      <strong className="text-[#1B1A17]">{RASIS[activeChart.moonRasiIndex].en}</strong>
                    </div>
                    <div>
                      <span className="text-[#7B766C] block">{isTa ? 'அயனாம்ச வேறுபாடு' : 'Ayanamsa Offset'}</span>
                      <strong className="font-mono text-[#9E2A2B]">+{activeChart.ayanamsaDegrees.toFixed(2)}°</strong>
                    </div>
                  </div>
                  <svg viewBox="0 0 240 240" className="w-full max-w-[230px] mx-auto border border-[#E6E1D7] bg-[#FAF9F6] rounded-lg">
                    <rect x="8" y="8" width="224" height="224" fill="none" stroke="#1B1A17" strokeWidth="1.5" />
                    <line x1="8" y1="80" x2="232" y2="80" stroke="#1B1A17" strokeWidth="1" />
                    <line x1="8" y1="160" x2="232" y2="160" stroke="#1B1A17" strokeWidth="1" />
                    <line x1="80" y1="8" x2="80" y2="232" stroke="#1B1A17" strokeWidth="1" />
                    <line x1="160" y1="8" x2="160" y2="232" stroke="#1B1A17" strokeWidth="1" />
                    {/* Corner Trisections */}
                    <line x1="8" y1="8" x2="80" y2="80" stroke="#9A6719" strokeWidth="1" />
                    <line x1="232" y1="8" x2="160" y2="80" stroke="#9A6719" strokeWidth="1" />
                    <line x1="8" y1="232" x2="80" y2="160" stroke="#9A6719" strokeWidth="1" />
                    <line x1="232" y1="232" x2="160" y2="160" stroke="#9A6719" strokeWidth="1" />
                    <text x="120" y="45" textAnchor="middle" fontSize="10" fill="#9E2A2B" fontWeight="700">1 · Aries</text>
                    <text x="45" y="34" textAnchor="middle" fontSize="9" fill="#5C5850">2 · Tau</text>
                    <text x="26" y="62" textAnchor="middle" fontSize="9" fill="#5C5850">3 · Gem</text>
                    <text x="44" y="124" textAnchor="middle" fontSize="10" fill="#5C5850">4 · Can</text>
                    <text x="120" y="124" textAnchor="middle" fontSize="10" fill="#1B1A17" fontWeight="600">Bengali Grid</text>
                  </svg>
                </div>
              )}

              {fw.id === 'kp_sublord' && (
                <div className="border border-[#E6E1D7] rounded-lg overflow-hidden text-xs">
                  <table className="w-full text-left">
                    <thead className="bg-[#FAF9F6] text-[#7B766C] border-b border-[#E6E1D7]">
                      <tr>
                        <th className="py-2 px-3">{isTa ? 'கிரகம்' : 'Graha'}</th>
                        <th className="py-2 px-2">{isTa ? 'ராசி' : 'Sign'}</th>
                        <th className="py-2 px-2">{isTa ? 'நட்சத்திரம்' : 'Star'}</th>
                        <th className="py-2 px-3">{isTa ? 'உப-அதிபதி' : 'Sub-Lord'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFECE4]">
                      {kpRows.slice(0, 5).map((row) => (
                        <tr key={row.body}>
                          <td className="py-2 px-3 font-semibold text-[#1B1A17]">
                            {isTa ? PLANETS[row.body].tamilName : PLANETS[row.body].shortEn}
                          </td>
                          <td className="py-2 px-2 text-[#5C5850]">
                            {isTa ? PLANETS[row.signLord].shortTa : PLANETS[row.signLord].shortEn}
                          </td>
                          <td className="py-2 px-2 text-[#5C5850]">
                            {isTa ? PLANETS[row.starLord].shortTa : PLANETS[row.starLord].shortEn}
                          </td>
                          <td className="py-2 px-3 font-semibold text-[#9E2A2B]">
                            {isTa ? PLANETS[row.subLord].tamilName : PLANETS[row.subLord].en}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {(fw.id === 'ayanamsa_modes' || fw.id === 'dasa_ashtakavarga' || fw.id === 'nadi_kandam') && (
                <div className="space-y-2.5 text-xs">
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="bg-[#FAF9F6] border border-[#EFECE4] rounded-lg p-3">
                      <span className="text-[#7B766C] block">{isTa ? 'தற்போதைய அயனாம்சம்' : 'Active Ayanamsa'}</span>
                      <strong className="text-[#1B1A17] font-mono">
                        {activeChart.ayanamsaSystem.toUpperCase()} ({activeChart.ayanamsaDegrees.toFixed(2)}°)
                      </strong>
                    </div>
                    <div className="bg-[#FAF9F6] border border-[#EFECE4] rounded-lg p-3">
                      <span className="text-[#7B766C] block">{isTa ? 'பிறப்பு நட்சத்திரம்' : 'Birth Nakshatra'}</span>
                      <strong className="text-[#1B1A17]">
                        {isTa ? NAKSHATRAS[activeChart.moonNakshatraIndex].ta : NAKSHATRAS[activeChart.moonNakshatraIndex].en} · P{activeChart.moonPada}
                      </strong>
                    </div>
                  </div>
                  <div className="bg-[#FAF9F6] border border-[#EFECE4] rounded-lg p-3">
                    <p className="text-[11px] font-semibold text-[#7B766C] mb-2">
                      {isTa ? '12 ராசி சர்வாஷ்டகவர்க்க பரல்கள் (337 மொத்தம்)' : '12-Rasi Sarvashtakavarga Bindus (Total 337)'}
                    </p>
                    <div className="grid grid-cols-6 gap-1.5 text-center font-mono">
                      {activeChart.ashtakavarga.totals.map((pts, i) => (
                        <div
                          key={i}
                          className={`rounded p-1.5 border ${
                            pts >= 30
                              ? 'border-[#1F6B48]/40 bg-[#1F6B48]/10 text-[#1F6B48]'
                              : pts < 25
                              ? 'border-[#9E2A2B]/35 bg-[#9E2A2B]/10 text-[#9E2A2B]'
                              : 'border-[#E6E1D7] bg-white text-[#1B1A17]'
                          }`}
                        >
                          <span className="block text-[9px]">{RASIS[i].en.slice(0, 3)}</span>
                          <strong className="text-xs">{pts}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
