import { NAKSHATRAS, PLANETS, RASIS } from '../data/constants';
import { getAyanamsa, getPlanetSnapshotForDate, moonTropicalLongitude, norm360, toJulianDay } from './ephemeris';
import type { AyanamsaSystem, CalculatedChart, PanchangamDay, TransitEvent } from '../types/astro';

export const TRANSIT_EVENTS_2026_2027: TransitEvent[] = [
  {
    id: 'guru-simha-2026',
    planet: 'jupiter',
    dateIso: '2026-10-31',
    timeIst: '12:02 PM IST',
    titleEn: 'Guru enters Simha (Leo)',
    titleTa: 'குரு சிம்ம ராசிப் பெயர்ச்சி',
    detailEn: 'Jupiter moves into Leo (Magam pada 1), reshaping annual Guru Bala for all 12 Rasis.',
    detailTa: 'குரு பகவான் சிம்ம ராசிக்கு (மகம் 1-ஆம் பாதம்) பெயர்ச்சியாகிறார்.',
    fromRasi: 3,
    toRasi: 4,
  },
  {
    id: 'rahu-ketu-true-2026',
    planet: 'rahu_ketu',
    dateIso: '2026-11-25',
    timeIst: '08:14 PM IST',
    titleEn: 'Rahu–Ketu Peyarchi (True Node)',
    titleTa: 'ராகு–கேது பெயர்ச்சி (உண்மைக் கணிதம்)',
    detailEn: 'Rahu enters Makara (Capricorn) & Ketu enters Kataka (Cancer), beginning an 18-month axis through 2028.',
    detailTa: 'ராகு மகரத்திற்கும் கேது கடகத்திற்கும் பெயர்ச்சி (2028 வரை).',
    toRasi: 9,
    nodeType: 'true',
  },
  {
    id: 'rahu-ketu-mean-2026',
    planet: 'rahu_ketu',
    dateIso: '2026-12-05',
    timeIst: '06:28 PM IST',
    titleEn: 'Rahu–Ketu Peyarchi (Mean Node)',
    titleTa: 'ராகு–கேது பெயர்ச்சி (சராசரிக் கணிதம்)',
    detailEn: 'Mean node ingress aligns Rahu in Capricorn and Ketu in Cancer per Vakya/standard Panchangam.',
    detailTa: 'சராசரி ராகு மகர ராசி மற்றும் கேது கடக ராசி பிரவேசம்.',
    toRasi: 9,
    nodeType: 'mean',
  },
  {
    id: 'sani-direct-2026',
    planet: 'saturn',
    dateIso: '2026-12-11',
    timeIst: '05:59 AM IST',
    titleEn: 'Sani turns Direct in Meena (Pisces)',
    titleTa: 'சனி மீனத்தில் வக்ர நிவர்த்தி',
    detailEn: 'Direct motion stabilizes Sade Sati (Ezharai Sani) phases for Aquarius, Pisces, and Aries Moon signs.',
    detailTa: 'கும்பம், மீனம், மேஷ ராசிகளுக்கு ஏழரை சனி பலன்களில் தெளிவு பிறக்கும்.',
    toRasi: 11,
    isRetrograde: false,
  },
  {
    id: 'guru-retro-2026',
    planet: 'jupiter',
    dateIso: '2026-12-13',
    timeIst: '07:45 AM IST',
    titleEn: 'Guru turns Retrograde in Simha',
    titleTa: 'குரு சிம்மத்தில் வக்ர கதி',
    detailEn: 'Retrograde phase invites revisiting finances, learning commitments, and mentoring decisions.',
    detailTa: 'வக்ர குருவினால் கல்வி, நிதி, மற்றும் பழைய திட்டங்களை மறுபரிசீலனை செய்ய உகந்த காலம்.',
    toRasi: 4,
    isRetrograde: true,
  },
  {
    id: 'guru-kataka-2027',
    planet: 'jupiter',
    dateIso: '2027-01-25',
    timeIst: '04:10 AM IST',
    titleEn: 'Guru re-enters Kataka (Cancer)',
    titleTa: 'குரு வக்ரமாக கடகத்திற்குப் பிரவேசம்',
    detailEn: 'Retrograde Jupiter returns to its exaltation sign Cancer, amplifying emotional balance and home stability.',
    detailTa: 'குரு தனது உச்ச வீடான கடகத்திற்கு மீண்டும் திரும்புகிறார்.',
    fromRasi: 4,
    toRasi: 3,
    isRetrograde: true,
  },
  {
    id: 'solar-eclipse-feb-2027',
    planet: 'eclipse',
    dateIso: '2027-02-06',
    timeIst: '09:30 PM IST',
    titleEn: 'Annular Solar Eclipse (Makara)',
    titleTa: 'சூரிய கிரகணம் (மகரம்)',
    detailEn: 'Solar eclipse axis in Capricorn. Offer calm japa and charity if born in Uthiradam, Thiruvonam, or Avittam.',
    detailTa: 'மகர ராசியில் சூரிய கிரகணம். உத்திராடம், திருவோணம், அவிட்டம் நட்சத்திரக்காரர்கள் சாந்தி செய்யவும்.',
    eclipseType: 'solar',
    toRasi: 9,
  },
  {
    id: 'lunar-eclipse-feb-2027',
    planet: 'eclipse',
    dateIso: '2027-02-21',
    timeIst: '04:42 AM IST',
    titleEn: 'Penumbral Lunar Eclipse (Simha)',
    titleTa: 'சந்திர கிரகணம் (சிம்மம்)',
    detailEn: 'Lunar eclipse in Leo. Quiet meditation and lamp lighting advised for Magam and Pooram stars.',
    detailTa: 'சிம்ம ராசியில் சந்திர கிரகணம். மகம், பூரம் நட்சத்திரங்களுக்கு அமைதி வழிபாடு சிறந்தது.',
    eclipseType: 'lunar',
    toRasi: 4,
  },
  {
    id: 'guru-direct-2027',
    planet: 'jupiter',
    dateIso: '2027-04-13',
    timeIst: '01:05 PM IST',
    titleEn: 'Guru turns Direct in Kataka',
    titleTa: 'குரு கடகத்தில் வக்ர நிவர்த்தி',
    detailEn: 'Coincides with Pilavanga Tamil New Year eve, boosting auspicious momentum through spring.',
    detailTa: 'பிலவங்க தமிழ்ப் புத்தாண்டிற்கு முன்பாக குரு வக்ர நிவர்த்தி.',
    toRasi: 3,
    isRetrograde: false,
  },
  {
    id: 'sani-mesha-2027',
    planet: 'saturn',
    dateIso: '2027-06-03',
    timeIst: '06:22 AM IST',
    titleEn: 'Sani enters Mesha (Aries)',
    titleTa: 'சனி மேஷ ராசிப் பெயர்ச்சி',
    detailEn: 'Major Sani Peyarchi shift into Aries (triggers Ezharai phases for Taurus/Aries/Pisces & Ashtama Sani for Virgo).',
    detailTa: 'முக்கிய சனிப் பெயர்ச்சி: ரிஷபம், மேஷம், மீனம் ஏழரை சனி; கன்னிக்கு அஷ்டம சனி.',
    fromRasi: 11,
    toRasi: 0,
  },
  {
    id: 'guru-simha-return-2027',
    planet: 'jupiter',
    dateIso: '2027-06-26',
    timeIst: '09:40 AM IST',
    titleEn: 'Guru returns to Simha (Leo)',
    titleTa: 'குரு மீண்டும் சிம்ம பிரவேசம்',
    detailEn: 'Direct entry back into Leo opens fresh career leadership and expansion opportunities.',
    detailTa: 'நேரடி இயக்கத்தில் குரு மீண்டும் சிம்மத்தில் பிரவேசம்.',
    fromRasi: 3,
    toRasi: 4,
  },
  {
    id: 'lunar-eclipse-jul-2027',
    planet: 'eclipse',
    dateIso: '2027-07-18',
    timeIst: '09:33 PM IST',
    titleEn: 'Penumbral Lunar Eclipse (Makara)',
    titleTa: 'சந்திர கிரகணம் (மகரம்)',
    detailEn: 'Capricorn lunar eclipse. Observe mindful fasting and gratitude prayers for Thiruvonam nakshatra.',
    detailTa: 'மகர ராசியில் சந்திர கிரகணம். திருவோணம் நட்சத்திரக்காரர்கள் தியானம் செய்யவும்.',
    eclipseType: 'lunar',
    toRasi: 9,
  },
  {
    id: 'solar-eclipse-aug-2027',
    planet: 'eclipse',
    dateIso: '2027-08-02',
    timeIst: '03:36 PM IST',
    titleEn: 'Total Solar Eclipse (Kataka)',
    titleTa: 'முழு சூரிய கிரகணம் (கடகம்)',
    detailEn: 'Significant Cancer eclipse near Pushya/Ashlesha. Recommended pariharam: Shiva abhishekam & anna dhanam.',
    detailTa: 'கடக ராசியில் முழு சூரிய கிரகணம். பூசம், ஆயில்யம் நட்சத்திரங்களுக்கு சிவ அபிஷேகம் சிறந்தது.',
    eclipseType: 'solar',
    toRasi: 3,
  },
  {
    id: 'lunar-eclipse-aug-2027',
    planet: 'eclipse',
    dateIso: '2027-08-17',
    timeIst: '12:43 PM IST',
    titleEn: 'Penumbral Lunar Eclipse (Kumba)',
    titleTa: 'சந்திர கிரகணம் (கும்பம்)',
    detailEn: 'Third eclipse of summer 2027 in Aquarius. Gentle mantra recitation recommended for Avittam & Sathayam.',
    detailTa: 'கும்ப ராசியில் சந்திர கிரகணம். அவிட்டம், சதயம் நட்சத்திரக்காரர்களுக்கு வழிபாடு நன்று.',
    eclipseType: 'lunar',
    toRasi: 10,
  },
  {
    id: 'sani-retro-pisces-2027',
    planet: 'saturn',
    dateIso: '2027-10-20',
    timeIst: '08:15 AM IST',
    titleEn: 'Sani retrogrades to Meena (Pisces)',
    titleTa: 'சனி வக்ரமாக மீனத்திற்குத் திரும்பல்',
    detailEn: 'Temporary return to Pisces brings a review window for long-term commitments.',
    detailTa: 'சனி மீண்டும் மீனத்தில் சஞ்சரித்து பழைய பணிகளை நிறைவு செய்ய உதவுவார்.',
    fromRasi: 0,
    toRasi: 11,
    isRetrograde: true,
  },
  {
    id: 'guru-kanni-2027',
    planet: 'jupiter',
    dateIso: '2027-11-26',
    timeIst: '06:50 PM IST',
    titleEn: 'Guru enters Kanni (Virgo)',
    titleTa: 'குரு கன்னி ராசிப் பெயர்ச்சி',
    detailEn: 'Annual Guru Peyarchi shifts focus toward precision, healthcare, craft, and disciplined growth.',
    detailTa: 'குரு பகவான் கன்னி ராசிக்கு பெயர்ச்சியாகி ஒழுக்கம் மற்றும் சேவைக்கு ஊக்கம் தருகிறார்.',
    fromRasi: 4,
    toRasi: 5,
  },
];

export function getSaturnPhaseForRasi(moonRasi: number, saturnRasi: number): {
  tagEn: string;
  tagTa: string;
  severity: 'caution' | 'alert' | 'supportive' | 'neutral';
} {
  const house = ((saturnRasi - moonRasi + 12) % 12) + 1;
  if (house === 12) return { tagEn: 'Ezharai Sani (Viraya)', tagTa: 'ஏழரை சனி (விரய சனி)', severity: 'caution' };
  if (house === 1) return { tagEn: 'Ezharai Sani (Janma)', tagTa: 'ஏழரை சனி (ஜென்ம சனி)', severity: 'alert' };
  if (house === 2) return { tagEn: 'Ezharai Sani (Paadha)', tagTa: 'ஏழரை சனி (பாத சனி)', severity: 'caution' };
  if (house === 8) return { tagEn: 'Ashtama Sani', tagTa: 'அஷ்டம சனி', severity: 'alert' };
  if (house === 4) return { tagEn: 'Arthashtama Sani', tagTa: 'அர்த்தாஷ்டம சனி', severity: 'caution' };
  if (house === 7) return { tagEn: 'Kandaka Sani', tagTa: 'கண்டக சனி', severity: 'caution' };
  if ([3, 6, 11].includes(house)) return { tagEn: `Favourable Sani (House ${house})`, tagTa: `சாதக சனி (${house}-ம் இடம்)`, severity: 'supportive' };
  return { tagEn: `Neutral Transit (House ${house})`, tagTa: `சம நிலை (${house}-ம் இடம்)`, severity: 'neutral' };
}

const TITHIS = [
  ['Prathamai', 'பிரதமை'], ['Dwitiyai', 'துவிதியை'], ['Tritiyai', 'திருதியை'], ['Chaturthi', 'சதுர்த்தி'],
  ['Panchami', 'பஞ்சமி'], ['Sashti', 'சஷ்டி'], ['Saptami', 'சப்தமி'], ['Ashtami', 'அஷ்டமி'],
  ['Navami', 'நவமி'], ['Dasami', 'தசமி'], ['Ekadasi', 'ஏகாதசி'], ['Dwadasi', 'துவாதசி'],
  ['Trayodasi', 'திரயோதசி'], ['Chaturdasi', 'சதுர்தசி'],
];

const YOGAMS = [
  ['Vishkambam', 'விஷ்கம்பம்'], ['Preethi', 'ப்ரீதி'], ['Ayushman', 'ஆயுஷ்மான்'], ['Sowbhagyam', 'சௌபாக்கியம்'],
  ['Sobhanam', 'சோபனம்'], ['Adhigandam', 'அதிகண்டம்'], ['Sukarmam', 'சுகர்மம்'], ['Dhrithi', 'திருதி'],
  ['Soolam', 'சூலம்'], ['Gandam', 'கண்டம்'], ['Vriddhi', 'விருத்தி'], ['Dhruvam', 'துருவம்'],
  ['Vyaghatham', 'வியாகாதம்'], ['Harshanam', 'ஹர்ஷணம்'], ['Vajram', 'வஜ்ரம்'], ['Siddhi', 'சித்தி'],
  ['Vyatipatham', 'வியதீபாதம்'], ['Variyan', 'வரியான்'], ['Parigham', 'பரிகம்'], ['Sivam', 'சிவம்'],
  ['Siddham', 'சித்தம்'], ['Sadhyam', 'சாத்தியம்'], ['Subham', 'சுபம்'], ['Sukram', 'சுப்ரம்'],
  ['Brahmam', 'பிரம்மம்'], ['Indram', 'ஐந்திரம்'], ['Vaidhrithi', 'வைதிருதி'],
];

const KARANAMS = [
  ['Bava', 'பவ'], ['Balava', 'பாலவ'], ['Kaulava', 'கௌலவ'], ['Taitila', 'தைதுலை'],
  ['Garaja', 'கரசை'], ['Vanija', 'வணிசை'], ['Vishti', 'பத்ரை'],
];

const RAHU_KALAM = ['04:30–06:00 PM', '07:30–09:00 AM', '03:00–04:30 PM', '12:00–01:30 PM', '01:30–03:00 PM', '10:30–12:00 PM', '09:00–10:30 AM'];
const YAMAGANDAM = ['12:00–01:30 PM', '10:30–12:00 PM', '09:00–10:30 AM', '07:30–09:00 AM', '06:00–07:30 AM', '03:00–04:30 PM', '01:30–03:00 PM'];
const KULIGAI = ['03:00–04:30 PM', '01:30–03:00 PM', '12:00–01:30 PM', '10:30–12:00 PM', '09:00–10:30 AM', '07:30–09:00 AM', '06:00–07:30 AM'];
const NALLA_MORNING = ['07:30–08:30 AM', '06:30–07:30 AM', '07:30–08:30 AM', '09:30–10:30 AM', '10:30–11:30 AM', '09:30–10:30 AM', '07:30–08:30 AM'];
const NALLA_EVENING = ['03:30–04:30 PM', '04:30–05:30 PM', '04:30–05:30 PM', '04:30–05:30 PM', '04:30–05:30 PM', '04:30–05:30 PM', '04:30–05:30 PM'];
const SOOLAM: Array<[string, string, string, string]> = [
  ['West', 'மேற்கு', 'Jaggery', 'வெல்லம்'],
  ['East', 'கிழக்கு', 'Curd', 'தயிர்'],
  ['North', 'வடக்கு', 'Milk', 'பால்'],
  ['North', 'வடக்கு', 'Milk', 'பால்'],
  ['South', 'தெற்கு', 'Oil', 'தைலம்'],
  ['West', 'மேற்கு', 'Jaggery', 'வெல்லம்'],
  ['East', 'கிழக்கு', 'Curd', 'தயிர்'],
];

// Chandrashtamam Rasi relative to daily Moon sign: Moon in 8th from target Rasi -> target = (moonRasi + 5) % 12
const TAMIL_MONTH_BOUNDARIES: Array<{ month: number; day: number; en: string; ta: string }> = [
  { month: 1, day: 15, en: 'Thai', ta: 'தை' },
  { month: 2, day: 13, en: 'Maasi', ta: 'மாசி' },
  { month: 3, day: 15, en: 'Panguni', ta: 'பங்குனி' },
  { month: 4, day: 14, en: 'Chithirai', ta: 'சித்திரை' },
  { month: 5, day: 15, en: 'Vaikasi', ta: 'வைகாசி' },
  { month: 6, day: 15, en: 'Aani', ta: 'ஆனி' },
  { month: 7, day: 17, en: 'Aadi', ta: 'ஆடி' },
  { month: 8, day: 17, en: 'Avani', ta: 'ஆவணி' },
  { month: 9, day: 17, en: 'Purattasi', ta: 'புரட்டாசி' },
  { month: 10, day: 18, en: 'Aippasi', ta: 'ஐப்பசி' },
  { month: 11, day: 17, en: 'Karthigai', ta: 'கார்த்திகை' },
  { month: 12, day: 16, en: 'Margazhi', ta: 'மார்கழி' },
];

export const FESTIVALS_2026_2027: Record<string, Array<{ en: string; ta: string; kind: 'festival' | 'vratam' | 'eclipse' | 'newyear' }>> = {
  '2026-12-23': [{ en: 'Arudra Darisanam', ta: 'ஆருத்ரா தரிசனம்', kind: 'festival' }],
  '2026-12-24': [{ en: 'Pournami', ta: 'பௌர்ணமி', kind: 'vratam' }],
  '2026-12-28': [{ en: 'Sankatahara Chaturthi', ta: 'சங்கடஹர சதுர்த்தி', kind: 'vratam' }],
  '2026-12-30': [{ en: 'Sukla Shashti · Margazhi', ta: 'சுக்ல சஷ்டி · மார்கழி', kind: 'vratam' }],
  '2027-01-01': [{ en: 'Gregorian New Year', ta: 'ஆங்கிலப் புத்தாண்டு', kind: 'festival' }],
  '2027-01-04': [{ en: 'Vaikunta Ekadasi', ta: 'வைகுண்ட ஏகாதசி', kind: 'festival' }],
  '2027-01-06': [{ en: 'Sani Pradosham', ta: 'சனி பிரதோஷம்', kind: 'vratam' }],
  '2027-01-07': [{ en: 'Thai Amavasai', ta: 'தை அமாவாசை', kind: 'vratam' }],
  '2027-01-14': [{ en: 'Bhogi Pandigai', ta: 'போகிப் பண்டிகை', kind: 'festival' }],
  '2027-01-15': [{ en: 'Thai Pongal', ta: 'தைப் பொங்கல்', kind: 'newyear' }],
  '2027-01-16': [{ en: 'Mattu Pongal', ta: 'மாட்டுப் பொங்கல்', kind: 'festival' }],
  '2027-01-17': [{ en: 'Kaanum Pongal', ta: 'காணும் பொங்கல்', kind: 'festival' }],
  '2027-01-22': [{ en: 'Thai Poosam', ta: 'தைப்பூசம்', kind: 'festival' }],
  '2027-02-06': [{ en: 'Solar Eclipse (Makara)', ta: 'சூரிய கிரகணம்', kind: 'eclipse' }],
  '2027-02-21': [{ en: 'Lunar Eclipse (Simha)', ta: 'சந்திர கிரகணம்', kind: 'eclipse' }],
  '2027-03-06': [{ en: 'Maha Shivaratri', ta: 'மகா சிவராத்திரி', kind: 'festival' }],
  '2027-03-22': [{ en: 'Panguni Uthiram', ta: 'பங்குனி உத்திரம்', kind: 'festival' }],
  '2027-04-14': [{ en: 'Pilavanga Tamil New Year', ta: 'பிலவங்க தமிழ்ப் புத்தாண்டு', kind: 'newyear' }],
  '2027-05-20': [{ en: 'Vaikasi Visagam', ta: 'வைகாசி விசாகம்', kind: 'festival' }],
  '2027-06-03': [{ en: 'Sani Peyarchi (Mesha)', ta: 'சனிப் பெயர்ச்சி (மேஷம்)', kind: 'festival' }],
  '2027-07-18': [{ en: 'Lunar Eclipse (Makara)', ta: 'சந்திர கிரகணம்', kind: 'eclipse' }],
  '2027-08-02': [{ en: 'Total Solar Eclipse (Kataka)', ta: 'முழு சூரிய கிரகணம்', kind: 'eclipse' }],
  '2027-08-17': [{ en: 'Lunar Eclipse (Kumba)', ta: 'சந்திர கிரகணம்', kind: 'eclipse' }],
  '2027-09-05': [{ en: 'Vinayagar Chaturthi', ta: 'விநாயகர் சதுர்த்தி', kind: 'festival' }],
  '2027-10-10': [{ en: 'Vijayadashami', ta: 'விஜயதசமி', kind: 'festival' }],
  '2027-10-29': [{ en: 'Deepavali', ta: 'தீபாவளி', kind: 'festival' }],
  '2027-11-26': [{ en: 'Guru Peyarchi (Kanni)', ta: 'குருப் பெயர்ச்சி (கன்னி)', kind: 'festival' }],
};

export const MUHURTHAM_DATES_2027 = new Set([
  '2026-12-31', '2027-01-20', '2027-01-24', '2027-01-29', '2027-02-05', '2027-02-14',
  '2027-02-19', '2027-02-26', '2027-03-04', '2027-03-10', '2027-03-19', '2027-04-16',
  '2027-04-23', '2027-05-07', '2027-05-14', '2027-05-21', '2027-06-09', '2027-06-18',
  '2027-08-25', '2027-09-03', '2027-09-12', '2027-10-22', '2027-11-05', '2027-11-12',
]);

const GOWRI_CYCLE: Array<[string, string, boolean]> = [
  ['Amirtham', 'அமிர்தம்', true],
  ['Uthi', 'உத்தி', true],
  ['Rogam', 'ரோகம்', false],
  ['Laabam', 'லாபம்', true],
  ['Dhanam', 'தனம்', true],
  ['Soram', 'சோரம்', false],
  ['Sugam', 'சுகம்', true],
  ['Visham', 'விஷம்', false],
];

const GOWRI_TIMES = [
  '06:00–07:30 AM', '07:30–09:00 AM', '09:00–10:30 AM', '10:30–12:00 PM',
  '12:00–01:30 PM', '01:30–03:00 PM', '03:00–04:30 PM', '04:30–06:00 PM',
];

export const SAMVATSARA_60: Array<{ en: string; ta: string }> = [
  { en: 'Prabhava', ta: 'பிரபவ' }, { en: 'Vibhava', ta: 'விபவ' }, { en: 'Sukla', ta: 'சுக்ல' },
  { en: 'Pramodoota', ta: 'பிரமோதூத' }, { en: 'Prajothpatti', ta: 'பிரஜோற்பத்தி' }, { en: 'Angirasa', ta: 'ஆங்கீரச' },
  { en: 'Srimukha', ta: 'ஸ்ரீமுக' }, { en: 'Bhava', ta: 'பவ' }, { en: 'Yuva', ta: 'யுவ' },
  { en: 'Dhatu', ta: 'தாது' }, { en: 'Eswara', ta: 'ஈஸ்வர' }, { en: 'Bahudhanya', ta: 'வெகுதான்ய' },
  { en: 'Pramathi', ta: 'பிரமாதி' }, { en: 'Vikrama', ta: 'விக்ரம' }, { en: 'Vishu', ta: 'விஷு' },
  { en: 'Chitrabhanu', ta: 'சித்ரபானு' }, { en: 'Subhanu', ta: 'சுபானு' }, { en: 'Tarana', ta: 'தாரண' },
  { en: 'Parthiba', ta: 'பார்த்திப' }, { en: 'Viya', ta: 'விய' }, { en: 'Sarvajit', ta: 'சர்வஜித்' },
  { en: 'Sarvadhari', ta: 'சர்வதாரி' }, { en: 'Virodhi', ta: 'விரோதி' }, { en: 'Vikruti', ta: 'விக்ருதி' },
  { en: 'Khara', ta: 'கர' }, { en: 'Nandana', ta: 'நந்தன' }, { en: 'Vijaya', ta: 'விஜய' },
  { en: 'Jaya', ta: 'ஜய' }, { en: 'Manmatha', ta: 'மன்மத' }, { en: 'Durmukhi', ta: 'துர்முகி' },
  { en: 'Hevilambi', ta: 'ஹேவிளம்பி' }, { en: 'Vilambi', ta: 'விளம்பி' }, { en: 'Vikari', ta: 'விகாரி' },
  { en: 'Sarvari', ta: 'சார்வரி' }, { en: 'Plava', ta: 'பிலவ' }, { en: 'Subhakrit', ta: 'சுபகிருது' },
  { en: 'Sobhakrit', ta: 'சோபகிருது' }, { en: 'Krodhi', ta: 'குரோதி' }, { en: 'Viswavasu', ta: 'விசுவாவசு' },
  { en: 'Parabhava', ta: 'பராபவ' }, { en: 'Pilavanga', ta: 'பிலவங்க' }, { en: 'Kilaka', ta: 'கீலக' },
  { en: 'Saumya', ta: 'சௌமிய' }, { en: 'Sadharana', ta: 'சாதாரண' }, { en: 'Virodhikrit', ta: 'விரோதிகிருது' },
  { en: 'Paridhavi', ta: 'பரிதாபி' }, { en: 'Pramadicha', ta: 'பிரமாதீச' }, { en: 'Ananda', ta: 'ஆனந்த' },
  { en: 'Rakshasa', ta: 'ராட்சச' }, { en: 'Nala', ta: 'நள' }, { en: 'Pingala', ta: 'பிங்கள' },
  { en: 'Kalayukti', ta: 'காளயுக்தி' }, { en: 'Siddharthi', ta: 'சித்தார்த்தி' }, { en: 'Raudri', ta: 'ரௌத்ரி' },
  { en: 'Durmati', ta: 'துர்மதி' }, { en: 'Dundubhi', ta: 'துந்துபி' }, { en: 'Rudhirodgari', ta: 'ருத்ரோத்காரி' },
  { en: 'Raktakshi', ta: 'ரக்தாட்சி' }, { en: 'Krodhana', ta: 'குரோதன' }, { en: 'Akshaya', ta: 'அக்ஷய' },
];

export function getSamvatsaraForTamilStartYear(tamilStartYear: number): { en: string; ta: string; span: string } {
  // 1987-88 was Prabhava (index 0) -> 1940 = Vikrama (13), 2026 = Parabhava (39), 2027 = Pilavanga (40)
  const idx = (((tamilStartYear - 1987) % 60) + 60) % 60;
  const sam = SAMVATSARA_60[idx];
  const endShort = String((tamilStartYear + 1) % 100).padStart(2, '0');
  return {
    en: sam.en,
    ta: sam.ta,
    span: `${tamilStartYear}–${endShort}`,
  };
}

function getTamilMonthAndDay(date: Date): { en: string; ta: string; day: number; yearEn: string; yearTa: string } {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth() + 1;
  const d = date.getUTCDate();

  let chosen = TAMIL_MONTH_BOUNDARIES[TAMIL_MONTH_BOUNDARIES.length - 1];
  let boundaryYear = y;
  for (let i = TAMIL_MONTH_BOUNDARIES.length - 1; i >= 0; i--) {
    const b = TAMIL_MONTH_BOUNDARIES[i];
    if (m > b.month || (m === b.month && d >= b.day)) {
      chosen = b;
      boundaryYear = y;
      break;
    }
    if (i === 0) {
      chosen = TAMIL_MONTH_BOUNDARIES[TAMIL_MONTH_BOUNDARIES.length - 1];
      boundaryYear = y - 1;
    }
  }
  const bDate = Date.UTC(boundaryYear, chosen.month - 1, chosen.day);
  const diffDays = Math.floor((Date.UTC(y, m - 1, d) - bDate) / 86400000) + 1;

  const tamilStartYear = Date.UTC(y, m - 1, d) >= Date.UTC(y, 3, 14) ? y : y - 1;
  const sam = getSamvatsaraForTamilStartYear(tamilStartYear);
  return {
    en: chosen.en,
    ta: chosen.ta,
    day: Math.max(1, diffDays),
    yearEn: `${sam.en} (${sam.span})`,
    yearTa: `${sam.ta} (${sam.span})`,
  };
}

export interface PanchangamOptions {
  ayanamsa?: AyanamsaSystem;
  lat?: number;
  lon?: number;
  tzOffset?: number;
  place?: string;
}

function formatClockMinutes(totalMinutes: number): string {
  const mNorm = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const h24 = Math.floor(mNorm / 60);
  const mins = mNorm % 60;
  const ampm = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${String(h12).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${ampm}`;
}

function formatSlotRange(startMin: number, endMin: number): string {
  const fmtNoMeridiem = (totalMinutes: number) => {
    const mNorm = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
    const h24 = Math.floor(mNorm / 60);
    const mins = mNorm % 60;
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${String(h12).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
  };
  const endStr = formatClockMinutes(endMin);
  return `${fmtNoMeridiem(startMin)}–${endStr}`;
}

function computeLocalSunriseSunsetMinutes(
  year: number,
  month: number,
  day: number,
  lat: number,
  lon: number,
  tzOffset: number
): { sunriseMin: number; sunsetMin: number } {
  const startOfYear = Date.UTC(year, 0, 0);
  const current = Date.UTC(year, month - 1, day);
  const doy = Math.max(1, Math.min(366, Math.round((current - startOfYear) / 86400000)));
  const gamma = (2 * Math.PI / 365) * (doy - 1);
  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));
  const decl =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma);

  const rad = Math.PI / 180;
  const zenith = 90.833 * rad;
  const latClamped = Math.max(-60, Math.min(60, lat)) * rad;
  const cosHa = Math.max(
    -0.98,
    Math.min(0.98, Math.cos(zenith) / (Math.cos(latClamped) * Math.cos(decl)) - Math.tan(latClamped) * Math.tan(decl))
  );
  const haDeg = Math.acos(cosHa) / rad;

  const sunriseUtc = 720 - 4 * (lon + haDeg) - eqTime;
  const sunsetUtc = 720 - 4 * (lon - haDeg) - eqTime;
  return {
    sunriseMin: sunriseUtc + tzOffset * 60,
    sunsetMin: sunsetUtc + tzOffset * 60,
  };
}

export function getPanchangamForDate(dateIso: string, options?: PanchangamOptions): PanchangamDay {
  const parts = String(dateIso || '').split('-').map(Number);
  const rawY = Number.isFinite(parts[0]) && parts[0] >= 1900 && parts[0] <= 2100 ? parts[0] : 2026;
  const rawM = Number.isFinite(parts[1]) && parts[1] >= 1 && parts[1] <= 12 ? parts[1] : 12;
  const rawD = Number.isFinite(parts[2]) && parts[2] >= 1 && parts[2] <= 31 ? parts[2] : 30;
  const utcCheck = new Date(Date.UTC(rawY, rawM - 1, rawD, 0, 30));
  const y = utcCheck.getUTCFullYear();
  const m = utcCheck.getUTCMonth() + 1;
  const d = utcCheck.getUTCDate();
  const normalizedIso = utcCheck.toISOString().slice(0, 10);

  const ayanamsaSystem: AyanamsaSystem = options?.ayanamsa === 'vakya' ? 'vakya' : 'lahiri';
  const lat = typeof options?.lat === 'number' && Number.isFinite(options.lat) ? options.lat : 13.0827;
  const lon = typeof options?.lon === 'number' && Number.isFinite(options.lon) ? options.lon : 80.2707;
  const tzOffset = typeof options?.tzOffset === 'number' && Number.isFinite(options.tzOffset) ? options.tzOffset : 5.5;

  const { sunriseMin, sunsetMin } = computeLocalSunriseSunsetMinutes(y, m, d, lat, lon, tzOffset);
  const sunriseHourUtc = (sunriseMin - tzOffset * 60) / 60;
  const jd = toJulianDay(y, m, d, sunriseHourUtc);
  const days = jd - 2451545.0;
  const ayan = getAyanamsa(jd, ayanamsaSystem);
  const sunTrop = norm360(280.46646 + 0.9856474 * days + 1.914602 * Math.sin((357.52911 + 0.98560028 * days) * Math.PI / 180));
  const moonTrop = moonTropicalLongitude(days);

  // Tamil Vakya uses traditional Surya Siddhanta equation-of-center & mean lunar node adjustments
  const vakyaSunOffset = ayanamsaSystem === 'vakya' ? -0.18 : 0;
  const vakyaMoonOffset = ayanamsaSystem === 'vakya' ? 0.34 : 0;
  const sunSid = norm360(sunTrop - ayan + vakyaSunOffset);
  const moonSid = norm360(moonTrop - ayan + vakyaMoonOffset);

  // Tithi (1..30)
  const diff = norm360((moonTrop + vakyaMoonOffset) - (sunTrop + vakyaSunOffset));
  const tithiNumber = Math.floor(diff / 12) + 1;
  const isValarpirai = tithiNumber <= 15;
  let tithiEn = '';
  let tithiTa = '';
  if (tithiNumber === 15) {
    tithiEn = 'Pournami';
    tithiTa = 'பௌர்ணமி';
  } else if (tithiNumber === 30) {
    tithiEn = 'Amavasai';
    tithiTa = 'அமாவாசை';
  } else {
    const idx = ((tithiNumber - 1) % 15);
    tithiEn = TITHIS[idx][0];
    tithiTa = TITHIS[idx][1];
  }

  const nakIndex = Math.floor(moonSid / (360 / 27)) % 27;
  const yogamIndex = Math.floor(norm360(sunSid + moonSid) / (360 / 27)) % 27;
  const karanamIndex = Math.floor(diff / 6) % 7;

  const weekdayIndex = utcCheck.getUTCDay();
  const tm = getTamilMonthAndDay(utcCheck);
  const festivals = [...(FESTIVALS_2026_2027[normalizedIso] || FESTIVALS_2026_2027[dateIso] || [])];
  if (tithiNumber === 15 && !festivals.some((f) => f.en.includes('Pournami'))) {
    festivals.push({ en: 'Pournami', ta: 'பௌர்ணமி', kind: 'vratam' });
  }
  if (tithiNumber === 30 && !festivals.some((f) => f.en.includes('Amavasai'))) {
    festivals.push({ en: 'Amavasai', ta: 'அமாவாசை', kind: 'vratam' });
  }
  if ((tithiNumber === 11 || tithiNumber === 26) && !festivals.some((f) => f.en.includes('Ekadasi'))) {
    festivals.push({ en: 'Ekadasi', ta: 'ஏகாதசி', kind: 'vratam' });
  }
  if ((tithiNumber === 13 || tithiNumber === 28) && !festivals.some((f) => f.en.includes('Pradosham'))) {
    festivals.push({ en: 'Pradosham', ta: 'பிரதோஷம்', kind: 'vratam' });
  }
  if (tithiNumber === 6 && !festivals.some((f) => f.en.includes('Sashti'))) {
    festivals.push({ en: 'Sashti', ta: 'சஷ்டி', kind: 'vratam' });
  }
  if (tithiNumber === 19 && !festivals.some((f) => f.en.includes('Chaturthi'))) {
    festivals.push({ en: 'Sankatahara Chaturthi', ta: 'சங்கடஹர சதுர்த்தி', kind: 'vratam' });
  }

  // Divide local solar day (sunrise -> sunset) into 8 exact parts for Rahu/Yamagandam/Kuligai/Gowri
  const dayDuration = Math.max(480, sunsetMin - sunriseMin);
  const eighth = dayDuration / 8;
  const partRange = (partIndex0: number) =>
    formatSlotRange(sunriseMin + partIndex0 * eighth, sunriseMin + (partIndex0 + 1) * eighth);

  const RAHU_PART_IDX = [7, 1, 6, 4, 5, 3, 2]; // Sun..Sat 0-based 1/8th part of day
  const YAMA_PART_IDX = [4, 3, 2, 1, 0, 6, 5];
  const KULI_PART_IDX = [6, 5, 4, 3, 2, 1, 0];

  const gowriOffset = [0, 3, 6, 1, 4, 7, 2][weekdayIndex];
  const gowriSlots = GOWRI_CYCLE.map((_, idx) => {
    const g = GOWRI_CYCLE[(idx + gowriOffset) % GOWRI_CYCLE.length];
    return { time: partRange(idx), nameEn: g[0], nameTa: g[1], auspicious: g[2] };
  });

  // Dynamically match Nalla Neram relative to user's sunrise if non-IST or high-latitude
  const isDefaultChennai = Math.abs(lat - 13.0827) < 0.5 && Math.abs(tzOffset - 5.5) < 0.25;
  const nallaMorning = isDefaultChennai
    ? NALLA_MORNING[weekdayIndex]
    : partRange(weekdayIndex % 2 === 0 ? 1 : 2);
  const nallaEvening = isDefaultChennai
    ? NALLA_EVENING[weekdayIndex]
    : partRange(6);

  const moonRasi = Math.floor(moonSid / 30);
  const chandrashtamamRasi = (moonRasi + 5) % 12;
  const isMuh = MUHURTHAM_DATES_2027.has(normalizedIso);
  const isKariNaal = (m === 1 && (d === 15 || d === 16)) || (m === 2 && d === 27) || (m === 3 && d === 14) || (m === 4 && d === 19);

  return {
    dateIso: normalizedIso,
    gregorianLabelEn: utcCheck.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
    gregorianLabelTa: utcCheck.toLocaleDateString('ta-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
    weekdayIndex,
    tamilYearEn: tm.yearEn,
    tamilYearTa: tm.yearTa,
    tamilMonthEn: tm.en,
    tamilMonthTa: tm.ta,
    tamilDay: tm.day,
    tithiEn,
    tithiTa,
    pakshaEn: isValarpirai ? 'Valarpirai (Waxing)' : 'Theipirai (Waning)',
    pakshaTa: isValarpirai ? 'வளர்பிறை' : 'தேய்பிறை',
    tithiNumber,
    nakshatraIndex: nakIndex,
    yogamEn: YOGAMS[yogamIndex][0],
    yogamTa: YOGAMS[yogamIndex][1],
    karanamEn: KARANAMS[karanamIndex][0],
    karanamTa: KARANAMS[karanamIndex][1],
    nallaNeramMorning: nallaMorning,
    nallaNeramEvening: nallaEvening,
    gowriSlots,
    rahuKalam: isDefaultChennai ? RAHU_KALAM[weekdayIndex] : partRange(RAHU_PART_IDX[weekdayIndex]),
    yamagandam: isDefaultChennai ? YAMAGANDAM[weekdayIndex] : partRange(YAMA_PART_IDX[weekdayIndex]),
    kuligai: isDefaultChennai ? KULIGAI[weekdayIndex] : partRange(KULI_PART_IDX[weekdayIndex]),
    soolamEn: SOOLAM[weekdayIndex][0],
    soolamTa: SOOLAM[weekdayIndex][1],
    parigaramEn: SOOLAM[weekdayIndex][2],
    parigaramTa: SOOLAM[weekdayIndex][3],
    chandrashtamamRasi,
    isKariNaal,
    muhurthamType: isMuh ? (isValarpirai ? 'valarpirai' : 'theipirai') : null,
    festivals,
    sunrise: formatClockMinutes(sunriseMin),
    sunset: formatClockMinutes(sunsetMin),
    ayanamsaSystem,
    dailyMoonRasiIndex: moonRasi,
    locationPlace: options?.place || 'Chennai, IN',
  };
}

export interface UserPanchangamInsights {
  taraNumber: number;
  taraEn: string;
  taraTa: string;
  taraGood: boolean;
  chandrabalaHouse: number;
  chandrabalaGood: boolean;
  isChandrashtamam: boolean;
  suitabilityEn: string;
  suitabilityTa: string;
  noteEn: string;
  noteTa: string;
}

export function getUserPanchangamInsights(
  panchangam: PanchangamDay,
  chart: CalculatedChart
): UserPanchangamInsights {
  const count = ((panchangam.nakshatraIndex - chart.moonNakshatraIndex + 27) % 27) + 1;
  const taraIdx = (count - 1) % 9;
  const taraNames: Array<[string, string, boolean]> = [
    ['Janma', 'ஜென்ம தாரை', false],
    ['Sampat', 'சம்பத் தாரை', true],
    ['Vipat', 'விபத் தாரை', false],
    ['Kshema', 'க்ஷேம தாரை', true],
    ['Pratyak', 'பிரத்யக் தாரை', false],
    ['Sadhana', 'சாதன தாரை', true],
    ['Naidhana', 'நைதன தாரை', false],
    ['Mitra', 'மித்ர தாரை', true],
    ['Parama Mitra', 'பரம மித்ர தாரை', true],
  ];
  const [taraEn, taraTa, taraGood] = taraNames[taraIdx];

  const todayMoonRasi =
    panchangam.dailyMoonRasiIndex ?? ((panchangam.chandrashtamamRasi + 7) % 12);
  const chandrabalaHouse = ((todayMoonRasi - chart.moonRasiIndex + 12) % 12) + 1;
  const isChandrashtamam = panchangam.chandrashtamamRasi === chart.moonRasiIndex;
  const chandrabalaGood = [1, 3, 6, 7, 10, 11].includes(chandrabalaHouse);

  if (isChandrashtamam) {
    return {
      taraNumber: taraIdx + 1,
      taraEn,
      taraTa,
      taraGood,
      chandrabalaHouse,
      chandrabalaGood: false,
      isChandrashtamam: true,
      suitabilityEn: 'Caution (Chandrashtamam)',
      suitabilityTa: 'கவனம் (சந்திராஷ்டமம்)',
      noteEn: `Moon transits 8th from your ${RASIS[chart.moonRasiIndex].en} Rasi. Stick to routine tasks & calm worship.`,
      noteTa: `${RASIS[chart.moonRasiIndex].ta} ராசிக்கு இன்று சந்திராஷ்டமம். புதிய ஒப்பந்தங்களைத் தவிர்த்து அமைதியாகச் செயல்படவும்.`,
    };
  }

  if (taraGood && chandrabalaGood) {
    return {
      taraNumber: taraIdx + 1,
      taraEn,
      taraTa,
      taraGood: true,
      chandrabalaHouse,
      chandrabalaGood: true,
      isChandrashtamam: false,
      suitabilityEn: 'Highly Favourable Day',
      suitabilityTa: 'மிகச் சிறந்த நாள்',
      noteEn: `${taraEn} Tarabala + Chandrabala in House ${chandrabalaHouse} support auspicious meetings, travel & starts.`,
      noteTa: `${taraTa} மற்றும் ${chandrabalaHouse}-ம் இட சந்திர பலம் சுப முயற்சிகளுக்குப் பூரண ஆதரவு தருகிறது.`,
    };
  }

  if (taraGood || chandrabalaGood) {
    return {
      taraNumber: taraIdx + 1,
      taraEn,
      taraTa,
      taraGood,
      chandrabalaHouse,
      chandrabalaGood,
      isChandrashtamam: false,
      suitabilityEn: 'Balanced / Productive',
      suitabilityTa: 'நடுத்தர / சுப நாள்',
      noteEn: `Use Nalla Neram (${panchangam.nallaNeramMorning}) for key decisions; steady pace brings success.`,
      noteTa: `நல்ல நேரத்தில் (${panchangam.nallaNeramMorning}) முக்கியப் பணிகளைச் செய்வது நல்ல பலன் தரும்.`,
    };
  }

  return {
    taraNumber: taraIdx + 1,
    taraEn,
    taraTa,
    taraGood: false,
    chandrabalaHouse,
    chandrabalaGood: false,
    isChandrashtamam: false,
    suitabilityEn: 'Mindful Routine',
    suitabilityTa: 'பொறுமை காக்கும் நாள்',
    noteEn: `${taraEn} Tarabala suggests completing existing tasks rather than rushing speculative commitments.`,
    noteTa: `${taraTa} என்பதால் நிலுவைப் பணிகளை முடிப்பதும் அவசரத்தைத் தவிர்ப்பதும் சிறந்தது.`,
  };
}

export function getRasiPalanPrediction(
  rasiIndex: number,
  horizon: 'daily' | 'weekly' | 'monthly' | 'newyear' | 'guru' | 'sani' | 'rahu',
  dateIso: string
): { en: string; ta: string; rating: number } {
  const rasi = RASIS[rasiIndex];
  const rasiLord = PLANETS[rasi.lord];
  const daySeed = Number(dateIso.replace(/-/g, '')) % 12 || 0;
  const sky = getPlanetSnapshotForDate(dateIso, 'lahiri');
  const guruRasi = sky.planets.find((p) => p.key === 'jupiter')?.rasiIndex ?? 4;
  const satRasi = sky.planets.find((p) => p.key === 'saturn')?.rasiIndex ?? 11;
  const rahuRasi = sky.planets.find((p) => p.key === 'rahu')?.rasiIndex ?? 9;
  const gHouse = ((guruRasi - rasiIndex + 12) % 12) + 1;
  const sHouse = ((satRasi - rasiIndex + 12) % 12) + 1;
  const rHouse = ((rahuRasi - rasiIndex + 12) % 12) + 1;

  if (horizon === 'guru') {
    const good = [2, 5, 7, 9, 11].includes(gHouse);
    return {
      rating: good ? 5 : [1, 4, 10].includes(gHouse) ? 4 : 3,
      en: `Guru transiting ${RASIS[guruRasi].en} (House ${gHouse} from ${rasi.en}) brings ${good ? 'clear expansion in wealth, wise counsel, and auspicious family milestones' : 'steady reflection, skill refinement, and measured commitments'}.`,
      ta: `குரு பகவான் ${RASIS[guruRasi].ta} (${gHouse}-ஆம் வீடு) சஞ்சரிப்பதால் ${good ? 'பொருளாதார வளர்ச்சி, சுப காரியங்கள் மற்றும் உயர்வு கிடைக்கும்' : 'திட்டமிட்ட முயற்சியும் பொறுமையும் நற்பலன் தரும்'}.`,
    };
  }
  if (horizon === 'sani') {
    const phase = getSaturnPhaseForRasi(rasiIndex, satRasi);
    return {
      rating: phase.severity === 'supportive' ? 5 : phase.severity === 'neutral' ? 4 : 3,
      en: `${phase.tagEn} while Saturn transits ${RASIS[satRasi].en}. ${phase.severity === 'alert' ? 'Prioritize health, patience, and written financial clarity.' : 'Consistent discipline under Lord ' + rasiLord.en + ' unlocks long-term stability.'}`,
      ta: `${RASIS[satRasi].ta} ராசியில் சனி (${phase.tagTa}). ${phase.severity === 'alert' ? 'ஆரோக்கியம், பொறுமை, நிதி ஒழுங்கில் கவனம் தேவை.' : 'தொடர் முயற்சியால் நீண்டகால முன்னேற்றம் கிட்டும்.'}`,
    };
  }
  if (horizon === 'rahu') {
    return {
      rating: [3, 6, 11].includes(rHouse) ? 5 : 3,
      en: `Rahu in House ${rHouse} (${RASIS[rahuRasi].en}) and Ketu opposite in ${RASIS[(rahuRasi + 6) % 12].en} guide your 18-month cycle toward structured ambition and inner clarity.`,
      ta: `ராகு ${rHouse}-ஆம் வீட்டில் (${RASIS[rahuRasi].ta}), கேது எதிரே சஞ்சரிப்பதால் தொழில் வளர்ச்சியும் ஆன்மிக தெளிவும் ஏற்படும்.`,
    };
  }
  if (horizon === 'newyear') {
    const goodAnnual = [2, 5, 7, 9, 11].includes(gHouse) ? 5 : [1, 4, 10].includes(gHouse) ? 4 : 3;
    return {
      rating: goodAnnual,
      en: `Annual Samvatsara outlook highlights ${rasi.elementEn.toLowerCase()}-element renewal for ${rasi.en} (ruler ${rasiLord.en}), with Guru in House ${gHouse} supporting property planning, learning, and family harmony.`,
      ta: `தமிழ்ப் புத்தாண்டு ${rasi.ta} ராசியினருக்கு (அதிபதி ${rasiLord.tamilName}) குரு ${gHouse}-ஆம் இட சஞ்சாரத்துடன் குடும்ப ஒற்றுமை, கல்வி மற்றும் சொத்துத் திட்டங்களில் முன்னேற்றம் தரும்.`,
    };
  }

  const mod = (rasiIndex + daySeed + gHouse + horizon.length) % 4;
  const themesEn = [
    `${rasiLord.en} supports clear dialogue at work for ${rasi.en} natives; honour family commitments. Direction: ${rasi.directionEn}.`,
    `Steady cashflow and practical ${rasi.elementEn.toLowerCase()}-element focus favour measured decisions; avoid impulsive lending.`,
    `Guru in House ${gHouse} enhances learning, mentoring, and spiritual grounding with supportive counsel from elders.`,
    `House ${sHouse} Saturn invites patience; finish routine duties first before launching new commitments.`,
  ];
  const themesTa = [
    `${rasi.ta} ராசி அதிபதி ${rasiLord.tamilName} பணியிடத்தில் தெளிவான பேச்சுவார்த்தையைத் தருவார். அதிர்ஷ்ட திசை: ${rasi.directionTa}.`,
    `சீரான வரவு செலவு மன அமைதி தரும். அவசர முதலீடுகளைத் தவிர்த்து ஓய்விற்கு முக்கியத்துவம் கொடுங்கள்.`,
    `குரு ${gHouse}-ஆம் இட பலத்தால் கல்வி, ஆலோசனை மற்றும் பெரியோர்களின் ஆசிர்வாதம் கிட்டும்.`,
    `சனி ${sHouse}-ஆம் இட சஞ்சாரத்தில் பொறுமையுடன் செயல்பட வெற்றி உறுதி; நிலுவைப் பணிகளை முடிக்கவும்.`,
  ];
  return { en: themesEn[mod], ta: themesTa[mod], rating: mod === 3 ? 3 : mod === 1 ? 4 : 5 };
}

export function getNakshatraLabel(idx: number, lang: 'en' | 'ta'): string {
  const n = NAKSHATRAS[(idx + 27) % 27];
  return lang === 'ta' ? n.ta : n.en;
}
