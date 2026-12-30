import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  ExternalLink,
  Film,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { RASIS } from '../data/constants';
import { mapsSearchUrl } from '../data/parigaram';
import type { CalculatedChart, Language } from '../types/astro';

interface PlanetaryTransitVideoStudioProps {
  chart: CalculatedChart;
  lang: Language;
  onOpenParigaram?: () => void;
}

interface TransitAnimationLesson {
  id: 'jupiter' | 'saturn' | 'rahu_ketu' | 'moon' | 'eclipse';
  planetEn: string;
  planetTa: string;
  badgeEn: string;
  badgeTa: string;
  dateLabel: string;
  fromRasi: number;
  toRasi: number;
  reverseMotion?: boolean;
  accentHex: string;
  secondaryRasi?: { from: number; to: number; labelEn: string; labelTa: string; color: string };
  aspectOffsets: number[];
  templeQuery: string;
  templeEn: string;
  templeTa: string;
  scenes: Array<{
    titleEn: string;
    titleTa: string;
    captionEn: string;
    captionTa: string;
    narrationEn: string;
    narrationTa: string;
  }>;
  takeawaysEn: string[];
  takeawaysTa: string[];
}

const TRANSIT_LESSONS: TransitAnimationLesson[] = [
  {
    id: 'jupiter',
    planetEn: 'Guru Peyarchi (Jupiter)',
    planetTa: 'குருப் பெயர்ச்சி (வியாழன்)',
    badgeEn: '12–13 Month Expansion Cycle',
    badgeTa: 'ஆண்டு வளர்ச்சிப் பெயர்ச்சி',
    dateLabel: '2026–2027 (Katakam → Simham)',
    fromRasi: 3, // Katakam (Cancer)
    toRasi: 4, // Simham (Leo)
    accentHex: '#FBBC04',
    aspectOffsets: [4, 6, 8], // 5th, 7th, 9th houses (0-indexed offsets)
    templeQuery: 'Alangudi Guru Bhagavan Temple Tamil Nadu',
    templeEn: 'Alangudi Guru Temple',
    templeTa: 'ஆலங்குடி குரு தலம்',
    scenes: [
      {
        titleEn: 'Scene 1 · Jupiter Exaltation Setup',
        titleTa: 'காட்சி 1 · உச்ச கடக நிலை',
        captionEn: 'Guru radiates from Katakam (Cancer) — nourishing family dharma and wisdom.',
        captionTa: 'குரு பகவான் கடக ராசியில் சஞ்சரித்து குடும்ப நலனும் ஞானமும் தருகிறார்.',
        narrationEn: 'Scene 1. Jupiter begins its grand transit from exalted Katakam, preparing to bless higher dharma.',
        narrationTa: 'காட்சி ஒன்று. குரு பகவான் உச்ச வீடான கடகத்திலிருந்து அடுத்த நிலைக்கு நகரத் தயாராகிறார்.',
      },
      {
        titleEn: 'Scene 2 · Boundary Crossing into Leo',
        titleTa: 'காட்சி 2 · சிம்ம ராசிப் பெயர்ச்சி',
        captionEn: 'Crossing 30° into Simham (Leo) shifts emphasis toward leadership, visibility & Dharma.',
        captionTa: '30 பாகையைக் கடந்து சிம்ம ராசியில் நுழையும்போது தலைமைப் பண்பும் தர்மமும் வலுப்பெறும்.',
        narrationEn: 'Scene 2. Watch Jupiter cross the Sidereal boundary from Cancer into Leo, activating fire and confidence.',
        narrationTa: 'காட்சி இரண்டு. குரு கடக எல்லையைத் தாண்டி சிம்ம ராசிக்குள் பிரவேசிக்கும் அனிமேஷன் காட்சி.',
      },
      {
        titleEn: 'Scene 3 · 5th, 7th & 9th Golden Aspects',
        titleTa: 'காட்சி 3 · 5, 7, 9-ம் சுபப் பார்வைகள்',
        captionEn: 'Guru casts golden rays onto 5th (creativity), 7th (partnerships) & 9th (fortune) houses.',
        captionTa: 'குருவின் 5, 7, 9-ம் பார்வைகள் பூர்வ புண்ணியம், திருமணம் மற்றும் பாக்கியத்தை உயர்த்தும்.',
        narrationEn: 'Scene 3. Wherever Jupiter sits, its sacred fifth, seventh, and ninth aspects purify those Moon houses.',
        narrationTa: 'காட்சி மூன்று. குரு பார்க்க கோடி நன்மை என்பதற்கேற்ப 5, 7, 9-ம் இடங்களுக்கு அருள் கதிர்கள் பாய்கின்றன.',
      },
      {
        titleEn: 'Scene 4 · Practical Parigaram & Action',
        titleTa: 'காட்சி 4 · எளிய பரிகாரம் & செயல் திட்டம்',
        captionEn: 'Offer yellow flowers on Thursdays, mentor learners, and visit Alangudi Guru shrine.',
        captionTa: 'வியாழன் தோறும் மஞ்சள் மலர் அர்ச்சனை, மாணவர்களுக்கு கல்வி உதவி & ஆலங்குடி தரிசனம் சிறப்பு.',
        narrationEn: 'Scene 4. Ground Jupiter blessings through Thursday Dakshinamurthy prayer and sharing knowledge.',
        narrationTa: 'காட்சி நான்கு. வியாழக்கிழமை தட்சிணாமூர்த்தி வழிபாடும் கல்வி தானமும் மிகுந்த நன்மை தரும்.',
      },
    ],
    takeawaysEn: [
      'Benefic from Moon in 2nd, 5th, 7th, 9th & 11th houses (Guru Balan).',
      '5th, 7th & 9th aspects shield career and marriage even during tricky transits.',
      'Best study/career day: Thursday mornings during Hora of Guru.',
    ],
    takeawaysTa: [
      'சந்திரனுக்கு 2, 5, 7, 9, 11-ம் இடங்களில் குரு பலம் நேரடியாகக் கிடைக்கும்.',
      'குருவின் 5, 7, 9-ம் பார்வைகள் திருமணம் மற்றும் தொழில் தடைகளை நீக்கும்.',
      'வியாழக்கிழமை குரு ஓரையில் புதிய கல்வி மற்றும் முதலீடு தொடங்கலாம்.',
    ],
  },
  {
    id: 'saturn',
    planetEn: 'Sani Peyarchi (Saturn)',
    planetTa: 'சனிப் பெயர்ச்சி (மந்தன்)',
    badgeEn: '2.5-Year Karmic Anchor',
    badgeTa: '2.5 ஆண்டு கர்ம வினைப் பெயர்ச்சி',
    dateLabel: 'Kumbam (Aquarius) → Meenam (Pisces)',
    fromRasi: 10, // Kumbam
    toRasi: 11, // Meenam
    accentHex: '#1A73E8',
    aspectOffsets: [2, 6, 9], // 3rd, 7th, 10th aspects
    templeQuery: 'Thirunallar Dharbaranyeswarar Temple Sani Bhagavan',
    templeEn: 'Thirunallar Saneeswarar',
    templeTa: 'திருநள்ளாறு சனி தலம்',
    scenes: [
      {
        titleEn: 'Scene 1 · Slow Cosmic Pace (2.5 Years / Sign)',
        titleTa: 'காட்சி 1 · மெதுவான 2.5 ஆண்டு பயணம்',
        captionEn: 'Saturn takes 30 years per full orbit — testing patience, structure, and long-term endurance.',
        captionTa: 'சனி பகவான் ஒரு ராசியில் 2.5 ஆண்டுகள் தங்கி ஒழுக்கத்தையும் உழைப்பையும் சோதிப்பார்.',
        narrationEn: 'Scene 1. Saturn is the slowest visible planet, spending two and a half years sculpting each zodiac sign.',
        narrationTa: 'காட்சி ஒன்று. நவக்கிரகங்களில் மெதுவாகச் செல்லும் சனி ஒரு ராசியில் இரண்டரை ஆண்டுகள் தங்குவார்.',
      },
      {
        titleEn: 'Scene 2 · Entering Meenam (Water Sign)',
        titleTa: 'காட்சி 2 · மீன ராசிப் பிரவேசம்',
        captionEn: 'Transition from Kumbam into Meenam triggers Sade Sati shifts for Makaram, Kumbam, Meenam & Mesham.',
        captionTa: 'கும்பத்திலிருந்து மீனத்தில் நுழைவதால் மகரம் ஏழரை விடுபடும்; மேஷம் விரய சனி தொடங்கும்.',
        narrationEn: 'Scene 2. Entering Pisces relieves Capricorn of Sade Sati while teaching Aquarius and Pisces disciplined humility.',
        narrationTa: 'காட்சி இரண்டு. மீன சனியால் மகரத்திற்கு ஏழரை சனி விலகி, மேஷத்திற்கு விரய சனி ஆரம்பமாகிறது.',
      },
      {
        titleEn: 'Scene 3 · 3rd, 7th & 10th Karmic Aspects',
        titleTa: 'காட்சி 3 · 3, 7, 10-ம் கர்மப் பார்வைகள்',
        captionEn: 'Saturn casts disciplined gaze onto 3rd (effort), 7th (duties), and 10th (profession) houses.',
        captionTa: 'சனியின் 3, 7, 10-ம் பார்வைகள் முயற்சி, கடமை மற்றும் தொழில் நிலைத்தன்மையைச் சீரமைக்கும்.',
        narrationEn: 'Scene 3. Saturn aspects the third, seventh, and tenth signs forward, rewarding honest effort in work.',
        narrationTa: 'காட்சி மூன்று. சனியின் 3, 7, 10-ம் பார்வைகள் நேர்மையான உழைப்புக்கு நிலையான பலன் அளிக்கும்.',
      },
      {
        titleEn: 'Scene 4 · Balance via Thirunallar & Service',
        titleTa: 'காட்சி 4 · திருநள்ளாறு & எளிய தானம்',
        captionEn: 'Light sesame lamp on Saturdays, serve elders/workers kindly, and pray at Thirunallar.',
        captionTa: 'சனிக்கிழமை எள் தீபம், முதியோர் மற்றும் உழைப்பாளிகளுக்கு உதவி & திருநள்ளாறு தரிசனம்.',
        narrationEn: 'Scene 4. Harmonize Saturn transit with Saturday sesame lamps, discipline, and kindness to workers.',
        narrationTa: 'காட்சி நான்கு. சனிக்கிழமை நல்லெண்ணெய் தீபமும் ஏழைகளுக்கு உதவியும் சனி தோஷத்தைக் குறைக்கும்.',
      },
    ],
    takeawaysEn: [
      'Gold houses from Moon: 3rd, 6th, and 11th bring career leaps & victory.',
      'During Sade Sati or Ashtama Sani (8th), avoid rushed speculation and sleep well.',
      'Consistency over speed turns Saturn into your strongest ally.',
    ],
    takeawaysTa: [
      'சந்திரனுக்கு 3, 6, 11-ம் இடங்களில் சனி மிகச்சிறந்த தொழில் வெற்றியைத் தரும்.',
      'ஏழரை மற்றும் அஷ்டம சனியில் அவசர முதலீடுகளைத் தவிர்த்து பொறுமை காக்கவும்.',
      'சோம்பலைத் தவிர்த்து ஒழுங்குடன் செயல்பட்டால் சனி யோகமாக மாறும்.',
    ],
  },
  {
    id: 'rahu_ketu',
    planetEn: 'Rahu–Ketu Nodal Axis',
    planetTa: 'ராகு–கேது சாயா கிரகப் பெயர்ச்சி',
    badgeEn: '18-Month Retrograde Axis Shift',
    badgeTa: '18 மாதப் பின்னோக்கு அச்சுப் பெயர்ச்சி',
    dateLabel: 'Meenam/Kanni → Kumbam/Simham',
    fromRasi: 11, // Meenam
    toRasi: 10, // Kumbam
    reverseMotion: true,
    accentHex: '#7B1FA2',
    secondaryRasi: { from: 5, to: 4, labelEn: 'Ketu', labelTa: 'கேது', color: '#E37400' },
    aspectOffsets: [4, 6, 8],
    templeQuery: 'Thirunageswaram Naganathar Temple Kumbakonam',
    templeEn: 'Thirunageswaram & Kalahasti',
    templeTa: 'திருநாகேஸ்வரம் & காளஹஸ்தி',
    scenes: [
      {
        titleEn: 'Scene 1 · Why Nodes Move Clockwise (Retrograde)',
        titleTa: 'காட்சி 1 · ஏன் பின்னோக்கி நகர்கின்றன?',
        captionEn: 'Unlike Sun–Saturn, Rahu & Ketu always travel clockwise in reverse across 18 months per sign.',
        captionTa: 'மற்ற கிரகங்கள் நேராகச் செல்ல, ராகு–கேது எப்போதும் அப்பிரதட்சிணமாக (பின்னோக்கி) நகரும்.',
        narrationEn: 'Scene 1. Rahu and Ketu are shadow lunar nodes, always moving backward along the ecliptic.',
        narrationTa: 'காட்சி ஒன்று. நிழல் கிரகங்களான ராகுவும் கேதுவும் எப்போதும் கடிகார திசையில் பின்னோக்கிச் செல்லும்.',
      },
      {
        titleEn: 'Scene 2 · Locked 180° Axis Shift',
        titleTa: 'காட்சி 2 · 180° நேர் எதிர் அச்சு மாற்றம்',
        captionEn: 'As Rahu steps back from Meenam → Kumbam, Ketu shifts directly opposite: Kanni → Simham.',
        captionTa: 'ராகு மீனத்திலிருந்து கும்பத்திற்கு வரும்போது, கேது கன்னியிலிருந்து சிம்மத்திற்கு மாறும்.',
        narrationEn: 'Scene 2. Watch the 180-degree karmic axis pivot simultaneously between Aquarius and Leo.',
        narrationTa: 'காட்சி இரண்டு. 180 பாகை நேர் எதிர் அச்சில் ராகு கும்பத்திற்கும் கேது சிம்மத்திற்கும் மாறுகின்றன.',
      },
      {
        titleEn: 'Scene 3 · Tech Ambition vs Inner Detachment',
        titleTa: 'காட்சி 3 · உலக ஆசை vs ஆன்மீகத் தெளிவு',
        captionEn: 'Rahu amplifies technology, foreign travel & innovation; Ketu purifies ego & intuition.',
        captionTa: 'ராகு வெளிநாடு, தொழில்நுட்ப வளர்ச்சி தரும்; கேது ஆன்மீக ஞானமும் ஆராய்ச்சியும் தரும்.',
        narrationEn: 'Scene 3. Rahu drives innovation and global reach, while Ketu turns focus inward toward clarity.',
        narrationTa: 'காட்சி மூன்று. ராகு நவீன தொழில்நுட்ப வெற்றியையும் கேது உள்மன அமைதியையும் வழங்கும்.',
      },
      {
        titleEn: 'Scene 4 · Balance via Thirunageswaram Prayer',
        titleTa: 'காட்சி 4 · திருநாகேஸ்வரம் & விநாயகர் வழிபாடு',
        captionEn: 'Chant Durga (Rahu) and Pillaiyar (Ketu) prayers during Rahu Kalam calmly.',
        captionTa: 'ராகு காலத்தில் துர்க்கை விளக்கும், சங்கடஹர சதுர்த்தியில் விநாயகர் வழிபாடும் சிறப்பு.',
        narrationEn: 'Scene 4. Balance the nodal axis with Devi Durga meditation and Vinayagar worship.',
        narrationTa: 'காட்சி நான்கு. துர்க்கை மற்றும் விநாயகர் வழிபாட்டால் ராகு–கேது பெயர்ச்சி நலம் தரும்.',
      },
    ],
    takeawaysEn: [
      'Watch transitions in houses 1, 2, 7, and 8 from your Janma Rasi.',
      'Rahu in 3rd, 6th, 11th triggers sudden breakthroughs and foreign opportunities.',
      'Never sign impulsive partnerships without full written due diligence.',
    ],
    takeawaysTa: [
      'ஜென்ம ராசிக்கு 1, 2, 7, 8-ம் இட ராகு–கேது காலங்களில் பொறுமை அவசியம்.',
      '3, 6, 11-ம் இட ராகு திடீர் தொழில் முன்னேற்றமும் வெளிநாட்டு யோகமும் தரும்.',
      'துர்க்கை மற்றும் விநாயகர் வழிபாடு சாயா கிரக சமநிலையைத் தரும்.',
    ],
  },
  {
    id: 'moon',
    planetEn: 'Chandra Gocharam (Moon)',
    planetTa: 'சந்திரப் பெயர்ச்சி & சந்திராஷ்டமம்',
    badgeEn: '2.25-Day Mental & Daily Tide',
    badgeTa: '2.25 நாள் மன & தினசரி பலன்',
    dateLabel: 'Continuous 27.3-Day Zodiac Cycle',
    fromRasi: 0,
    toRasi: 7, // Will visually orbit full wheel & spotlight 8th house!
    accentHex: '#00897B',
    aspectOffsets: [6],
    templeQuery: 'Thingalur Kailasanathar Moon Temple Tamil Nadu',
    templeEn: 'Thingalur Moon Shrine',
    templeTa: 'திங்களூர் சந்திர தலம்',
    scenes: [
      {
        titleEn: 'Scene 1 · Fastest Navagraha Sweep',
        titleTa: 'காட்சி 1 · விரைவான 2.25 நாள் பயணம்',
        captionEn: 'The Moon crosses one Rasi every 54 hours, shifting your daily Tarabala and mood.',
        captionTa: 'சந்திரன் ஒரு ராசியில் 2¼ நாட்கள் தங்கி தினசரி மன நிலையையும் முகூர்த்தத்தையும் நிர்ணயிக்கிறது.',
        narrationEn: 'Scene 1. Moon glides swiftly across each zodiac sign in just fifty-four hours, steering daily energy.',
        narrationTa: 'காட்சி ஒன்று. சந்திரன் 2¼ நாட்களுக்கு ஒருமுறை ராசி மாறி அன்றாட மன உறுதியை இயக்குகிறது.',
      },
      {
        titleEn: 'Scene 2 · Spotlight on 8th House (Chandrashtamam)',
        titleTa: 'காட்சி 2 · 8-ம் இடம் (சந்திராஷ்டம எச்சரிக்கை)',
        captionEn: 'When transit Moon enters the 8th sign from your birth Moon, pause major commitments.',
        captionTa: 'உங்கள் ராசிக்கு 8-ம் ராசியில் சந்திரன் செல்லும் 2¼ நாட்கள் புதிய முக்கிய முடிவுகளைத் தவிர்க்கவும்.',
        narrationEn: 'Scene 2. Whenever Moon reaches the eighth sign from your birth Moon, practice calm reflection.',
        narrationTa: 'காட்சி இரண்டு. உங்கள் ராசிக்கு 8-ம் இடத்தில் சந்திரன் வரும்போது சந்திராஷ்டமம் ஏற்படுகிறது.',
      },
      {
        titleEn: 'Scene 3 · Chandrabala Peak Houses (1, 3, 6, 7, 10, 11)',
        titleTa: 'காட்சி 3 · சந்திர பலம் (1, 3, 6, 7, 10, 11)',
        captionEn: 'Transiting 1st, 3rd, 6th, 7th, 10th & 11th houses energizes travel, meetings & celebrations.',
        captionTa: '1, 3, 6, 7, 10, 11-ம் இட சந்திர சஞ்சாரம் சுப நிகழ்ச்சிகள் மற்றும் பயணத்திற்கு உத்தமம்.',
        narrationEn: 'Scene 3. On favourable Moon days, Chandrabala supports auspicious beginnings and smooth family harmony.',
        narrationTa: 'காட்சி மூன்று. சந்திர பலம் உள்ள நாட்களில் திருமணம், ஒப்பந்தம் மற்றும் பயணங்கள் வெற்றி பெறும்.',
      },
      {
        titleEn: 'Scene 4 · Valarpirai vs Theipirai Timing',
        titleTa: 'காட்சி 4 · வளர்பிறை & தேய்பிறை தரிசனம்',
        captionEn: 'Start growth ventures during Valarpirai (waxing) and visit Thingalur Moon temple on Mondays.',
        captionTa: 'வளர்பிறையில் புதிய தொடக்கமும், திங்கட்கிழமை திங்களூர் சந்திர வழிபாடும் மன அமைதி தரும்.',
        narrationEn: 'Scene 4. Sync new launches with waxing Valarpirai Moon for natural momentum.',
        narrationTa: 'காட்சி நான்கு. வளர்பிறை நாட்களில் தொடங்கும் நற்காரியங்கள் வளர்ச்சியைக் கொடுக்கும்.',
      },
    ],
    takeawaysEn: [
      'Check Chandrashtamam on our Home Almanac before high-stakes travel or signing.',
      'Valarpirai (bright fortnight) accelerates visible growth & expansion.',
      'Daily Nalla Neram + Tarabala refines Moon transits down to exact 90-minute slots.',
    ],
    takeawaysTa: [
      'ஒப்பந்தம் & பயணத்திற்கு முன் முகப்புப் பக்கத்தில் சந்திராஷ்டமம் சரிபார்க்கவும்.',
      'வளர்பிறை நாட்கள் புதிய கல்வி, தொழில் மற்றும் வீட்டு முயற்சிகளுக்கு சிறந்தது.',
      'தினசரி நல்ல நேரம் மற்றும் தாரா பலனுடன் இணைத்து நாள் திட்டமிடுங்கள்.',
    ],
  },
  {
    id: 'eclipse',
    planetEn: 'Solar & Lunar Eclipses (Grahanam)',
    planetTa: 'சூரிய & சந்திர கிரகணப் பெயர்ச்சி',
    badgeEn: 'Node–Luminary Alignment',
    badgeTa: 'கிரகண அச்சு நிகழ்வுகள்',
    dateLabel: '2026–2027 Simham / Kumbam Axis',
    fromRasi: 4, // Simham
    toRasi: 10, // Kumbam
    accentHex: '#D93025',
    aspectOffsets: [6],
    templeQuery: 'Suryanar Kovil Kumbakonam Navagraha Temple',
    templeEn: 'Suryanar Kovil Navagraha',
    templeTa: 'சூரியனார் கோவில் நவக்கிரகம்',
    scenes: [
      {
        titleEn: 'Scene 1 · Nodal Ecliptic Intersection',
        titleTa: 'காட்சி 1 · சூரிய–சந்திர–ராகு சந்திப்பு',
        captionEn: 'Eclipses occur only when Pournami or Amavasai happens close to the Rahu–Ketu nodal plane.',
        captionTa: 'பௌர்ணமி அல்லது அமாவாசை அன்று ராகு–கேது அச்சில் சூரியனும் சந்திரனும் சந்திக்கும்போது கிரகணம் உருவாகிறது.',
        narrationEn: 'Scene 1. An eclipse occurs when New Moon or Full Moon aligns precisely with Rahu or Ketu.',
        narrationTa: 'காட்சி ஒன்று. அமாவாசை அல்லது பௌர்ணமி அன்று ராகு–கேதுவுடன் இணையும்போது கிரகணம் ஏற்படுகிறது.',
      },
      {
        titleEn: 'Scene 2 · Amavasai & Pournami Shadow Window',
        titleTa: 'காட்சி 2 · கிரகணத் தோஷ & சாந்தி நேரம்',
        captionEn: '2026–2027 eclipses touch Simham & Kumbam; sensitive stars receive gentle Shanti guidance.',
        captionTa: '2026–2027 கிரகணங்கள் சிம்ம–கும்ப அச்சில் நிகழ்கின்றன; சம்பந்தப்பட்ட நட்சத்திரங்கள் சாந்தி செய்யலாம்.',
        narrationEn: 'Scene 2. The shadow sweeps across Leo and Aquarius, calling those stars to quiet inner renewal.',
        narrationTa: 'காட்சி இரண்டு. சிம்மம்–கும்பம் அச்சில் நிகழும் கிரகண காலத்தில் அமைதியும் மந்திர ஜபமும் சிறப்பு.',
      },
      {
        titleEn: 'Scene 3 · Mantra Meditation Magnifier',
        titleTa: 'காட்சி 3 · மந்திர ஜப சக்திப் பெருக்கம்',
        captionEn: 'Classical scriptures call eclipses 100x sacred windows for Gayatri, Aditya Hridayam & charity.',
        captionTa: 'கிரகண நேர தியானம் மற்றும் காயத்ரி / ஆதித்ய ஹ்ருதயம் நூறு மடங்கு பலன் தரும் என சாஸ்திரம் கூறுகிறது.',
        narrationEn: 'Scene 3. Rather than fear, Vedic scholars treat eclipses as amplified windows for mantra and charity.',
        narrationTa: 'காட்சி மூன்று. அச்சம் தவிர்த்து காயத்ரி ஜபமும் அன்னதானமும் செய்வது அளவற்ற புண்ணியம் தரும்.',
      },
      {
        titleEn: 'Scene 4 · Post-Eclipse Cleansing & Harmony',
        titleTa: 'காட்சி 4 · கிரகண முடிவில் புனித நீராடல்',
        captionEn: 'Take a warm bath after Moksha Kaalam, offer rice/gingelly charity, and resume meals calmly.',
        captionTa: 'கிரகண மோட்ச காலத்திற்குப் பின் நீராடி, எளிமையான தானம் செய்து சுப காரியங்களைத் தொடரலாம்.',
        narrationEn: 'Scene 4. Close the eclipse calmly with cleansing, simple charity, and gratitude.',
        narrationTa: 'காட்சி நான்கு. கிரகண முடிவில் நீராடி எளிய தானம் வழங்குவதால் சகல தோஷங்களும் விலகும்.',
      },
    ],
    takeawaysEn: [
      'Avoid launching weddings or housewarmings within 3 days before/after an eclipse.',
      'Check if eclipse sign matches your Janma Rasi; if so, offer rice & black sesame charity.',
      'Chanting Aditya Hridayam or Vishnusahasranamam brings deep mental clarity.',
    ],
    takeawaysTa: [
      'கிரகணத்திற்கு 3 நாட்கள் முன்/பின் சுப முகூர்த்தங்களைத் தவிர்ப்பது வழக்கம்.',
      'உங்கள் ஜென்ம நட்சத்திரத்தில் கிரகணம் வந்தால் எளிய அரிசி–எள் தானம் செய்யவும்.',
      'கிரகண கால தியானம் மனத் தெளிவையும் ஆன்மீக பலத்தையும் இரட்டிப்பாக்கும்.',
    ],
  },
];

export function PlanetaryTransitVideoStudio({
  chart,
  lang,
  onOpenParigaram,
}: PlanetaryTransitVideoStudioProps) {
  const isTa = lang === 'ta';
  const [selectedId, setSelectedId] = useState<TransitAnimationLesson['id']>('jupiter');
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0); // 0..1
  const [speed, setSpeed] = useState<0.75 | 1 | 1.5>(1);
  const [voiceOn, setVoiceOn] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordNote, setRecordNote] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef(0);
  const lastSpokenSceneRef = useRef(-1);

  const lesson = useMemo(
    () => TRANSIT_LESSONS.find((l) => l.id === selectedId) || TRANSIT_LESSONS[0],
    [selectedId]
  );

  const safeProgress = Number.isFinite(progress) ? ((progress % 1) + 1) % 1 : 0;
  const sceneCount = Math.max(1, lesson.scenes.length);
  const sceneIndex = Math.max(0, Math.min(sceneCount - 1, Math.floor(safeProgress * sceneCount)));
  const currentScene = lesson.scenes[sceneIndex] || lesson.scenes[0];

  // House distance from active chart's Janma Moon Rasi
  const targetHouse = ((lesson.toRasi - chart.moonRasiIndex + 12) % 12) + 1;
  const fromHouse = ((lesson.fromRasi - chart.moonRasiIndex + 12) % 12) + 1;

  // Speech narration when scene changes & voiceOn enabled
  useEffect(() => {
    if (!voiceOn || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (lastSpokenSceneRef.current === sceneIndex) return;
    lastSpokenSceneRef.current = sceneIndex;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(
      isTa ? currentScene.narrationTa : currentScene.narrationEn
    );
    utter.lang = isTa ? 'ta-IN' : 'en-IN';
    utter.rate = 0.98;
    window.speechSynthesis.speak(utter);
  }, [voiceOn, sceneIndex, currentScene, isTa]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Main 60FPS HTML5 Canvas Animated Planetary Transition Renderer
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    const DURATION_MS = 18000;

    const drawFrame = (pVal: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.clientWidth || 720;
      const cssH = canvas.clientHeight || 420;
      if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Background: Clean Google Observatory Night Canvas
      const grad = ctx.createLinearGradient(0, 0, cssW, cssH);
      grad.addColorStop(0, '#0F172A');
      grad.addColorStop(0.55, '#172554');
      grad.addColorStop(1, '#1E293B');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, cssW, cssH);

      // Layout: Zodiac wheel on left/center (or center on mobile), Info HUD subtle on canvas
      const compact = cssW < 520;
      const cx = compact ? cssW * 0.5 : cssW * 0.42;
      const cy = cssH * 0.48;
      const maxR = Math.min(cssW * (compact ? 0.37 : 0.31), cssH * 0.37);

      // Draw concentric orbital guides
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
      ctx.lineWidth = 1;
      for (const frac of [0.34, 0.54, 0.76, 1.0]) {
        ctx.beginPath();
        ctx.arc(cx, cy, maxR * frac, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw 12 Rasi Zodiac sectors + Highlight User's Moon Rasi + Transition From/To
      for (let i = 0; i < 12; i++) {
        const startAng = -Math.PI / 2 + (i * Math.PI * 2) / 12;
        const endAng = startAng + (Math.PI * 2) / 12;
        const midAng = (startAng + endAng) / 2;

        const isUserMoon = i === chart.moonRasiIndex;
        const isToRasi = i === lesson.toRasi;
        const isFromRasi = i === lesson.fromRasi;

        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(startAng) * maxR * 0.68, cy + Math.sin(startAng) * maxR * 0.68);
        ctx.arc(cx, cy, maxR, startAng, endAng);
        ctx.arc(cx, cy, maxR * 0.68, endAng, startAng, true);
        ctx.closePath();

        if (isToRasi) {
          ctx.fillStyle = `${lesson.accentHex}38`;
        } else if (isUserMoon) {
          ctx.fillStyle = 'rgba(26, 115, 232, 0.32)';
        } else if (isFromRasi) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        } else {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
        }
        ctx.fill();
        ctx.strokeStyle = isToRasi
          ? lesson.accentHex
          : isUserMoon
          ? '#60A5FA'
          : 'rgba(255, 255, 255, 0.14)';
        ctx.lineWidth = isToRasi || isUserMoon ? 1.8 : 0.8;
        ctx.stroke();

        // Rasi Label outside ring
        const lx = cx + Math.cos(midAng) * (maxR + (compact ? 14 : 18));
        const ly = cy + Math.sin(midAng) * (maxR + (compact ? 14 : 18));
        ctx.fillStyle = isUserMoon ? '#93C5FD' : isToRasi ? '#FDE68A' : 'rgba(226, 232, 240, 0.72)';
        ctx.font = `${isUserMoon || isToRasi ? '700' : '500'} ${compact ? 9 : 10.5}px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const rName = isTa ? RASIS[i].ta.slice(0, 5) : RASIS[i].code;
        ctx.fillText(rName, lx, ly);
      }

      // Inner User Janma Rasi Hub
      ctx.beginPath();
      ctx.arc(cx, cy, maxR * 0.25, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(26, 115, 232, 0.18)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(96, 165, 250, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = `700 ${compact ? 10 : 12}px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(isTa ? RASIS[chart.moonRasiIndex].ta : RASIS[chart.moonRasiIndex].en, cx, cy - 5);
      ctx.fillStyle = '#93C5FD';
      ctx.font = `500 ${compact ? 8 : 9.5}px "IBM Plex Mono", monospace`;
      ctx.fillText(isTa ? 'ஜென்ம ராசி' : 'Your Moon', cx, cy + 9);

      // Background ambient orbiting natal/sky planets
      const ambientCount = chart.planets.length;
      chart.planets.forEach((pl, idx) => {
        if (
          (lesson.id === 'jupiter' && pl.key === 'jupiter') ||
          (lesson.id === 'saturn' && pl.key === 'saturn') ||
          (lesson.id === 'moon' && pl.key === 'moon')
        ) {
          return;
        }
        const orbitR = maxR * (0.36 + (idx / Math.max(1, ambientCount)) * 0.28);
        const speedMult = pl.key === 'mercury' || pl.key === 'venus' ? 1.4 : 0.4;
        const baseAng = -Math.PI / 2 + ((pl.rasiIndex + 0.5) * Math.PI * 2) / 12;
        const animAng = baseAng + pVal * Math.PI * 0.35 * speedMult;
        const px = cx + Math.cos(animAng) * orbitR;
        const py = cy + Math.sin(animAng) * orbitR;

        ctx.beginPath();
        ctx.arc(px, py, compact ? 3.5 : 4.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(226, 232, 240, 0.5)';
        ctx.fill();
      });

      // Compute primary transit planet's animated angle from `fromRasi` -> `toRasi`
      const sectorAng = (rIdx: number) => -Math.PI / 2 + ((rIdx + 0.5) * Math.PI * 2) / 12;
      const startDegIdx = lesson.fromRasi;
      const endDegIdx = lesson.toRasi;
      // Ease progress across chapters (0..0.75 transitions smoothly, 0.75..1 pulses aspect & final arrival)
      const moveT = Math.min(1, pVal / 0.68);
      const smoothMove = moveT * moveT * (3 - 2 * moveT);

      let planetAng: number;
      if (lesson.id === 'moon') {
        // Moon sweeps around from 0 to targetHouse
        const sweepSteps = ((lesson.toRasi - lesson.fromRasi + 12) % 12) || 7;
        planetAng = sectorAng(lesson.fromRasi) + smoothMove * (sweepSteps * ((Math.PI * 2) / 12));
      } else if (lesson.reverseMotion) {
        let diff = (startDegIdx - endDegIdx + 12) % 12;
        if (diff === 0) diff = 1;
        planetAng = sectorAng(startDegIdx) - smoothMove * (diff * ((Math.PI * 2) / 12));
      } else {
        let diff = (endDegIdx - startDegIdx + 12) % 12;
        if (diff === 0) diff = 1;
        planetAng = sectorAng(startDegIdx) + smoothMove * (diff * ((Math.PI * 2) / 12));
      }

      const transitR = maxR * 0.84;
      const tx = cx + Math.cos(planetAng) * transitR;
      const ty = cy + Math.sin(planetAng) * transitR;

      // Draw luminous trajectory arc from start -> current
      ctx.beginPath();
      ctx.arc(
        cx,
        cy,
        transitR,
        sectorAng(startDegIdx),
        planetAng,
        Boolean(lesson.reverseMotion)
      );
      ctx.strokeStyle = lesson.accentHex;
      ctx.lineWidth = 3;
      ctx.stroke();

      // Draw Golden Aspect Rays (Drishti) once scene >= 2 (pVal > 0.38)
      if (pVal > 0.35) {
        const rayAlpha = Math.min(1, (pVal - 0.35) * 3);
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = `${lesson.accentHex}${Math.round(rayAlpha * 210)
          .toString(16)
          .padStart(2, '0')}`;
        ctx.lineWidth = 1.6;
        for (const offset of lesson.aspectOffsets) {
          const targetIdx = (Math.round(lesson.toRasi) + offset) % 12;
          const ax = cx + Math.cos(sectorAng(targetIdx)) * (maxR * 0.72);
          const ay = cy + Math.sin(sectorAng(targetIdx)) * (maxR * 0.72);
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(ax, ay);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Draw primary transiting planet orb + glow halo
      const pulse = 1 + 0.14 * Math.sin(pVal * Math.PI * 12);
      ctx.beginPath();
      ctx.arc(tx, ty, (compact ? 12 : 15) * pulse, 0, Math.PI * 2);
      ctx.fillStyle = `${lesson.accentHex}44`;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(tx, ty, compact ? 7 : 9, 0, Math.PI * 2);
      ctx.fillStyle = lesson.accentHex;
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Secondary opposite node for Rahu-Ketu / Eclipse
      if (lesson.secondaryRasi) {
        const kx = cx + Math.cos(planetAng + Math.PI) * transitR;
        const ky = cy + Math.sin(planetAng + Math.PI) * transitR;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(kx, ky);
        ctx.strokeStyle = 'rgba(227, 116, 0, 0.5)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(kx, ky, compact ? 6 : 7.5, 0, Math.PI * 2);
        ctx.fillStyle = lesson.secondaryRasi.color;
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Right-hand telemetry overlay inside canvas on wider screens
      if (!compact) {
        const panelX = cssW * 0.74;
        const panelW = cssW * 0.23;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
        ctx.beginPath();
        ctx.roundRect(panelX, 24, panelW, cssH - 96, 14);
        ctx.fill();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.fillStyle = '#93C5FD';
        ctx.font = '700 10px "IBM Plex Mono", monospace';
        ctx.fillText(isTa ? 'பெயர்ச்சிப் பாதை' : 'TRANSIT PATH', panelX + 14, 48);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 13px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
        const routeText = `${isTa ? RASIS[lesson.fromRasi].ta : RASIS[lesson.fromRasi].en} → ${isTa ? RASIS[lesson.toRasi].ta : RASIS[lesson.toRasi].en}`;
        ctx.fillText(routeText, panelX + 14, 70, panelW - 24);

        ctx.fillStyle = '#CBD5E1';
        ctx.font = '500 11px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
        ctx.fillText(
          isTa ? `உங்கள் சந்திரனுக்கு:` : `From ${chart.profile.name}'s Moon:`,
          panelX + 14,
          104,
          panelW - 24
        );

        ctx.fillStyle = lesson.accentHex;
        ctx.font = '700 18px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
        ctx.fillText(
          isTa ? `${fromHouse}-ம் → ${targetHouse}-ம் இடம்` : `House ${fromHouse} → House ${targetHouse}`,
          panelX + 14,
          128,
          panelW - 24
        );

        const frameSceneIdx = Math.max(
          0,
          Math.min(lesson.scenes.length - 1, Math.floor((((pVal % 1) + 1) % 1) * lesson.scenes.length))
        );
        ctx.fillStyle = '#94A3B8';
        ctx.font = '600 10px "IBM Plex Mono", monospace';
        ctx.fillText(
          isTa
            ? `காட்சி ${frameSceneIdx + 1} / ${lesson.scenes.length} · ${Math.round(pVal * 100)}%`
            : `CHAPTER ${frameSceneIdx + 1}/${lesson.scenes.length} · ${Math.round(pVal * 100)}%`,
          panelX + 14,
          162
        );

        ctx.fillStyle = '#E2E8F0';
        ctx.font = '500 11px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
        ctx.fillText(
          isTa ? `திசை: ${lesson.reverseMotion ? 'பின்னோக்கு' : 'நேர் கதி'}` : `Motion: ${lesson.reverseMotion ? 'Retrograde ↺' : 'Direct ↻'}`,
          panelX + 14,
          184
        );
      }

      // Bottom Video Subtitle Strip inside Frame
      const frameSceneIdx = Math.max(
        0,
        Math.min(lesson.scenes.length - 1, Math.floor((((pVal % 1) + 1) % 1) * lesson.scenes.length))
      );
      const frameScene = lesson.scenes[frameSceneIdx] || lesson.scenes[0];
      const barH = compact ? 52 : 54;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(0, cssH - barH, cssW, barH);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.beginPath();
      ctx.moveTo(0, cssH - barH);
      ctx.lineTo(cssW, cssH - barH);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = lesson.accentHex;
      ctx.font = `700 ${compact ? 10 : 11}px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif`;
      const sceneTitle = isTa ? frameScene.titleTa : frameScene.titleEn;
      ctx.fillText(sceneTitle, cssW / 2, cssH - barH + 17, cssW - 24);

      ctx.fillStyle = '#F8FAFC';
      ctx.font = `500 ${compact ? 10.5 : 12}px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif`;
      const sceneCap = isTa ? frameScene.captionTa : frameScene.captionEn;
      ctx.fillText(sceneCap, cssW / 2, cssH - barH + 36, cssW - 24);
    };

    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(200, now - lastTs));
      lastTs = now;
      if (playing && dt > 0) {
        const next = (((progressRef.current + (dt * speed) / DURATION_MS) % 1) + 1) % 1;
        progressRef.current = next;
        setProgress(next);
      }
      drawFrame(progressRef.current);
      rafId = requestAnimationFrame(tick);
    };

    drawFrame(progressRef.current);
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [playing, speed, lesson, chart.moonRasiIndex, chart.planets, chart.profile.name, fromHouse, targetHouse, isTa]);

  const handleScrub = (val: number) => {
    const clamped = Math.max(0, Math.min(0.999, val));
    progressRef.current = clamped;
    setProgress(clamped);
    lastSpokenSceneRef.current = -1;
  };

  const handleSelectLesson = (id: TransitAnimationLesson['id']) => {
    setSelectedId(id);
    progressRef.current = 0;
    setProgress(0);
    setPlaying(true);
    lastSpokenSceneRef.current = -1;
  };

  const handleRecordClip = async () => {
    const canvas = canvasRef.current;
    if (!canvas || typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
      setRecordNote(
        isTa
          ? 'உங்கள் உலாவியில் நேரடி WebM பதிவு இல்லை; மேலே Play மூலம் அனிமேஷனைக் காணலாம்.'
          : 'WebM capture is unavailable in this browser; play the live animation directly above.'
      );
      return;
    }
    try {
      setRecording(true);
      setRecordNote(null);
      progressRef.current = 0;
      setProgress(0);
      setPlaying(true);

      const stream = canvas.captureStream(30);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Velayutham_${lesson.id}_Transit_Animation.webm`;
        a.click();
        URL.revokeObjectURL(url);
        setRecording(false);
        setRecordNote(
          isTa
            ? 'அனிமேஷன் வீடியோ (.webm) பதிவிறக்கம் செய்யப்பட்டது!'
            : 'Transit animation video (.webm) downloaded!'
        );
      };
      recorder.start();
      setTimeout(() => {
        if (recorder.state !== 'inactive') recorder.stop();
      }, 6500);
    } catch {
      setRecording(false);
      setRecordNote(
        isTa ? 'வீடியோ பதிவு செய்ய இயலவில்லை.' : 'Unable to export WebM clip in this browser.'
      );
    }
  };

  return (
    <section
      className="bg-white border border-[#E6E1D7] rounded-3xl p-5 sm:p-8 space-y-5"
      aria-label={isTa ? 'கிரகப் பெயர்ச்சி அனிமேஷன் வீடியோ விளக்கம்' : 'Planetary Transitions Animated Video Explainer'}
    >
      {/* Google Learning Module Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#EFECE4] pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#1A73E8] inline-flex items-center gap-1.5">
            <Film className="w-3.5 h-3.5" />
            {isTa ? 'இயங்கும் காட்சிப் பாடம் · கிரகப் பெயர்ச்சி' : 'Interactive Learning Video · Planetary Transitions'}
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#1B1A17]">
            {isTa
              ? 'கிரகப் பெயர்ச்சி அனிமேஷன் வீடியோ விளக்கம் (Guru · Sani · Rahu–Ketu · Moon)'
              : 'Animated Planetary Transitions (Peyarchi) Explainer Studio'}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-[#5C5850]">
            {isTa
              ? `${chart.profile.name} (${RASIS[chart.moonRasiIndex].ta} ராசி) அடிப்படையில் கிரகங்கள் நகரும் பாதையும் பார்வைகளும்.`
              : `Live orbital animation calibrated to ${chart.profile.name}’s Janma Moon (${RASIS[chart.moonRasiIndex].en}) showing transitions & Drishti rays.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (voiceOn && typeof window !== 'undefined' && 'speechSynthesis' in window) {
                window.speechSynthesis.cancel();
              }
              lastSpokenSceneRef.current = -1;
              setVoiceOn((v) => !v);
            }}
            className={`min-h-[38px] px-3.5 rounded-full text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors ${
              voiceOn
                ? 'bg-[#1A73E8] border-[#1A73E8] text-white'
                : 'bg-[#FAF9F6] border-[#D3CCBE] text-[#1B1A17] hover:bg-[#F3F0EA]'
            }`}
          >
            {voiceOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            {voiceOn ? (isTa ? 'குரல் ஒலிக்கிறது' : 'Voice Narration On') : (isTa ? 'குரல் விளக்கம்' : 'Narrate')}
          </button>

          <button
            type="button"
            onClick={handleRecordClip}
            disabled={recording}
            className="min-h-[38px] px-3.5 rounded-full text-xs font-semibold border border-[#D3CCBE] bg-[#FAF9F6] hover:bg-[#F3F0EA] text-[#1B1A17] inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5 text-[#1A73E8]" />
            {recording ? (isTa ? 'பதிவு செய்கிறது...' : 'Recording 6s...') : (isTa ? 'வீடியோ பதிவிறக்கு' : 'Download Clip')}
          </button>
        </div>
      </div>

      {/* Transition Topic Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {TRANSIT_LESSONS.map((item) => {
          const active = item.id === selectedId;
          return (
            <button
              type="button"
              key={item.id}
              onClick={() => handleSelectLesson(item.id)}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors ${
                active
                  ? 'bg-[#E8F0FE] border-[#1A73E8] text-[#1967D2]'
                  : 'bg-[#FAF9F6] border-[#E6E1D7] text-[#5C5850] hover:bg-[#F3F0EA]'
              }`}
            >
              {isTa ? item.planetTa : item.planetEn}
            </button>
          );
        })}
      </div>

      {/* Video Player Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Live HTML5 Canvas Animation Player + Video Bar */}
        <div className="lg:col-span-7 space-y-3">
          <div className="relative rounded-2xl overflow-hidden border border-[#DADCE0] bg-[#0F172A]">
            <canvas
              ref={canvasRef}
              className="w-full h-[290px] sm:h-[360px] block"
              aria-label={isTa ? 'கிரகப் பெயர்ச்சி அனிமேஷன் திரை' : 'Animated planetary transition canvas'}
            />
          </div>

          {/* Player Controls */}
          <div className="bg-[#FAF9F6] border border-[#E6E1D7] rounded-2xl p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="min-h-[38px] px-4 rounded-full bg-[#1A73E8] hover:bg-[#1557B0] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {playing ? (isTa ? 'இடைநிறுத்து' : 'Pause') : (isTa ? 'இயக்கு' : 'Play')}
                </button>
                <button
                  type="button"
                  onClick={() => handleScrub(0)}
                  aria-label="Restart animation"
                  className="min-h-[38px] min-w-[38px] rounded-full border border-[#D3CCBE] bg-white hover:bg-[#F3F0EA] flex items-center justify-center text-[#1B1A17]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-1">
                {([0.75, 1, 1.5] as const).map((sp) => (
                  <button
                    type="button"
                    key={sp}
                    onClick={() => setSpeed(sp)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold ${
                      speed === sp ? 'bg-[#E8F0FE] text-[#1967D2]' : 'text-[#5C5850] hover:bg-[#E8EAED]'
                    }`}
                  >
                    {sp}x
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={999}
                value={Math.round(safeProgress * 999)}
                onChange={(e) => handleScrub(Number(e.target.value) / 999)}
                aria-label="Seek animation timeline"
                className="flex-1 accent-[#1A73E8] cursor-pointer"
              />
              <span className="font-mono tabular-nums text-[11px] text-[#5C5850] w-10 text-right">
                {Math.round(safeProgress * 100)}%
              </span>
            </div>

            {/* 4 Jumpable Learning Scenes */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {lesson.scenes.map((sc, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => {
                    handleScrub(idx * 0.25 + 0.02);
                    setPlaying(true);
                  }}
                  className={`p-2 rounded-xl border text-left transition-colors ${
                    sceneIndex === idx
                      ? 'bg-[#E8F0FE] border-[#1A73E8] text-[#1967D2]'
                      : 'bg-white border-[#E6E1D7] text-[#5C5850] hover:bg-[#F3F0EA]'
                  }`}
                >
                  <span className="block text-[10px] font-mono font-semibold">0{idx + 1}</span>
                  <span className="block text-[11px] font-semibold line-clamp-1">
                    {(isTa ? sc.titleTa : sc.titleEn).replace(/^Scene \d · |^காட்சி \d · /, '')}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {recordNote && (
            <p className="text-xs font-medium text-[#1A73E8] px-1">{recordNote}</p>
          )}
        </div>

        {/* Right: Synchronized Study Card & House Impact Breakdown */}
        <div className="lg:col-span-5 bg-[#FAF9F6] border border-[#E6E1D7] rounded-2xl p-5 space-y-4">
          <div className="space-y-1 border-b border-[#E6E1D7] pb-3.5">
            <span className="text-[11px] font-semibold text-[#1A73E8]">
              {isTa ? lesson.badgeTa : lesson.badgeEn} · {lesson.dateLabel}
            </span>
            <h3 className="font-display text-xl font-semibold text-[#1B1A17]">
              {isTa ? lesson.planetTa : lesson.planetEn}
            </h3>
            <p className="text-xs text-[#5C5850]">
              {isTa
                ? `${RASIS[lesson.fromRasi].ta} → ${RASIS[lesson.toRasi].ta} (${chart.profile.name} ராசிக்கு ${targetHouse}-ம் இடம்)`
                : `${RASIS[lesson.fromRasi].en} → ${RASIS[lesson.toRasi].en} (House ${targetHouse} from ${chart.profile.name}’s Moon)`}
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-white border border-[#E6E1D7] space-y-1">
            <p className="text-xs font-semibold text-[#1967D2] inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              {isTa ? currentScene.titleTa : currentScene.titleEn}
            </p>
            <p className="text-xs sm:text-[13px] text-[#1B1A17] leading-relaxed">
              {isTa ? currentScene.captionTa : currentScene.captionEn}
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5C5850]">
              {isTa ? 'முக்கிய கற்றல் குறிப்புகள்' : 'Key Transition Rules'}
            </p>
            <ul className="space-y-1.5 text-xs text-[#5C5850] leading-relaxed">
              {(isTa ? lesson.takeawaysTa : lesson.takeawaysEn).map((pt, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#1A73E8] shrink-0" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-2 border-t border-[#E6E1D7] flex flex-wrap items-center gap-2">
            <a
              href={mapsSearchUrl(lesson.templeQuery)}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[38px] px-3.5 rounded-full bg-white border border-[#D3CCBE] hover:bg-[#F3F0EA] text-xs font-semibold text-[#1B1A17] inline-flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#1A73E8]" />
              {isTa ? lesson.templeTa : lesson.templeEn}
            </a>
            {onOpenParigaram && (
              <button
                type="button"
                onClick={onOpenParigaram}
                className="min-h-[38px] px-3.5 rounded-full bg-[#E8F0FE] text-[#1967D2] hover:bg-[#D2E3FC] text-xs font-semibold"
              >
                {isTa ? 'முழுப் பரிகாரப் பக்கம் →' : 'All Parigaram & Remedies →'}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
