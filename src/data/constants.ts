import type { CityOption, LifeAspectKey, PlanetKey } from '../types/astro';

export interface RasiInfo {
  index: number;
  code: string;
  en: string;
  sanskrit: string;
  ta: string;
  lord: Exclude<PlanetKey, 'rahu' | 'ketu'>;
  elementEn: string;
  elementTa: string;
  directionEn: string;
  directionTa: string;
  colorEn: string;
  colorTa: string;
  luckyNumber: string;
}

export const RASIS: RasiInfo[] = [
  { index: 0, code: 'Ari', en: 'Aries', sanskrit: 'Mesha', ta: 'மேஷம்', lord: 'mars', elementEn: 'Fire', elementTa: 'நெருப்பு', directionEn: 'East', directionTa: 'கிழக்கு', colorEn: 'Coral Red', colorTa: 'பவள சிவப்பு', luckyNumber: '9, 1' },
  { index: 1, code: 'Tau', en: 'Taurus', sanskrit: 'Rishaba', ta: 'ரிஷபம்', lord: 'venus', elementEn: 'Earth', elementTa: 'நிலம்', directionEn: 'South-East', directionTa: 'தென்கிழக்கு', colorEn: 'Ivory White', colorTa: 'வெள்ளை', luckyNumber: '6, 5' },
  { index: 2, code: 'Gem', en: 'Gemini', sanskrit: 'Mithuna', ta: 'மிதுனம்', lord: 'mercury', elementEn: 'Air', elementTa: 'காற்று', directionEn: 'West', directionTa: 'மேற்கு', colorEn: 'Emerald Green', colorTa: 'பச்சை', luckyNumber: '5, 3' },
  { index: 3, code: 'Can', en: 'Cancer', sanskrit: 'Kataka', ta: 'கடகம்', lord: 'moon', elementEn: 'Water', elementTa: 'நீர்', directionEn: 'North-West', directionTa: 'வடமேற்கு', colorEn: 'Pearl White', colorTa: 'முத்து வெள்ளை', luckyNumber: '2, 7' },
  { index: 4, code: 'Leo', en: 'Leo', sanskrit: 'Simha', ta: 'சிம்மம்', lord: 'sun', elementEn: 'Fire', elementTa: 'நெருப்பு', directionEn: 'East', directionTa: 'கிழக்கு', colorEn: 'Saffron Gold', colorTa: 'மஞ்சள் பொன்னிறம்', luckyNumber: '1, 9' },
  { index: 5, code: 'Vir', en: 'Virgo', sanskrit: 'Kanni', ta: 'கன்னி', lord: 'mercury', elementEn: 'Earth', elementTa: 'நிலம்', directionEn: 'South', directionTa: 'தெற்கு', colorEn: 'Sage Green', colorTa: 'இளம்பச்சை', luckyNumber: '5, 6' },
  { index: 6, code: 'Lib', en: 'Libra', sanskrit: 'Thula', ta: 'துலாம்', lord: 'venus', elementEn: 'Air', elementTa: 'காற்று', directionEn: 'West', directionTa: 'மேற்கு', colorEn: 'Cream & Sky', colorTa: 'நீல வெள்ளை', luckyNumber: '6, 8' },
  { index: 7, code: 'Sco', en: 'Scorpio', sanskrit: 'Viruchiga', ta: 'விருச்சிகம்', lord: 'mars', elementEn: 'Water', elementTa: 'நீர்', directionEn: 'North', directionTa: 'வடக்கு', colorEn: 'Deep Maroon', colorTa: 'அரக்கு சிவப்பு', luckyNumber: '9, 3' },
  { index: 8, code: 'Sag', en: 'Sagittarius', sanskrit: 'Dhanusu', ta: 'தனுசு', lord: 'jupiter', elementEn: 'Fire', elementTa: 'நெருப்பு', directionEn: 'North-East', directionTa: 'வடகிழக்கு', colorEn: 'Turmeric Yellow', colorTa: 'மஞ்சள்', luckyNumber: '3, 1' },
  { index: 9, code: 'Cap', en: 'Capricorn', sanskrit: 'Makara', ta: 'மகரம்', lord: 'saturn', elementEn: 'Earth', elementTa: 'நிலம்', directionEn: 'South', directionTa: 'தெற்கு', colorEn: 'Deep Blue', colorTa: 'கருநீலம்', luckyNumber: '8, 6' },
  { index: 10, code: 'Aqu', en: 'Aquarius', sanskrit: 'Kumba', ta: 'கும்பம்', lord: 'saturn', elementEn: 'Air', elementTa: 'காற்று', directionEn: 'West', directionTa: 'மேற்கு', colorEn: 'Slate Blue', colorTa: 'நீலம்', luckyNumber: '8, 5' },
  { index: 11, code: 'Pis', en: 'Pisces', sanskrit: 'Meena', ta: 'மீனம்', lord: 'jupiter', elementEn: 'Water', elementTa: 'நீர்', directionEn: 'North-East', directionTa: 'வடகிழக்கு', colorEn: 'Golden Ochre', colorTa: 'பொன் மஞ்சள்', luckyNumber: '3, 2' },
];

export interface NakshatraInfo {
  index: number;
  en: string;
  ta: string;
  lord: PlanetKey;
  ganam: 'deva' | 'manushya' | 'rakshasa';
  yoni: string;
  yoniTa: string;
  yoniGender: 'M' | 'F';
  rajju: 'siro' | 'kanta' | 'udara' | 'kati' | 'pada';
  syllables: [string, string, string, string];
  syllablesTa: [string, string, string, string];
}

export const NAKSHATRAS: NakshatraInfo[] = [
  { index: 0, en: 'Ashwini', ta: 'அஸ்வினி', lord: 'ketu', ganam: 'deva', yoni: 'Horse', yoniTa: 'குதிரை', yoniGender: 'M', rajju: 'pada', syllables: ['Chu', 'Che', 'Cho', 'La'], syllablesTa: ['சு', 'சே', 'சோ', 'ல'] },
  { index: 1, en: 'Bharani', ta: 'பரணி', lord: 'venus', ganam: 'manushya', yoni: 'Elephant', yoniTa: 'யானை', yoniGender: 'M', rajju: 'kati', syllables: ['Li', 'Lu', 'Le', 'Lo'], syllablesTa: ['லி', 'லு', 'லே', 'லோ'] },
  { index: 2, en: 'Krittika', ta: 'கார்த்திகை', lord: 'sun', ganam: 'rakshasa', yoni: 'Goat', yoniTa: 'ஆடு', yoniGender: 'F', rajju: 'udara', syllables: ['A', 'I', 'U', 'E'], syllablesTa: ['அ', 'இ', 'உ', 'எ'] },
  { index: 3, en: 'Rohini', ta: 'ரோகிணி', lord: 'moon', ganam: 'manushya', yoni: 'Serpent', yoniTa: 'பாம்பு', yoniGender: 'M', rajju: 'kanta', syllables: ['O', 'Va', 'Vi', 'Vu'], syllablesTa: ['ஓ', 'வ', 'வி', 'வு'] },
  { index: 4, en: 'Mrigashirsha', ta: 'மிருகசீரிஷம்', lord: 'mars', ganam: 'deva', yoni: 'Serpent', yoniTa: 'பாம்பு', yoniGender: 'F', rajju: 'siro', syllables: ['Ve', 'Vo', 'Ka', 'Ki'], syllablesTa: ['வே', 'வோ', 'க', 'கி'] },
  { index: 5, en: 'Thiruvathirai', ta: 'திருவாதிரை', lord: 'rahu', ganam: 'manushya', yoni: 'Dog', yoniTa: 'நாய்', yoniGender: 'F', rajju: 'kanta', syllables: ['Ku', 'Gha', 'Ng', 'Chha'], syllablesTa: ['கு', 'க', 'ங', 'ச'] },
  { index: 6, en: 'Punarpoosam', ta: 'புனர்பூசம்', lord: 'jupiter', ganam: 'deva', yoni: 'Cat', yoniTa: 'பூனை', yoniGender: 'F', rajju: 'udara', syllables: ['Ke', 'Ko', 'Ha', 'Hi'], syllablesTa: ['கே', 'கோ', 'ஹ', 'ஹி'] },
  { index: 7, en: 'Poosam', ta: 'பூசம்', lord: 'saturn', ganam: 'deva', yoni: 'Goat', yoniTa: 'ஆடு', yoniGender: 'M', rajju: 'kati', syllables: ['Hu', 'He', 'Ho', 'Da'], syllablesTa: ['ஹு', 'ஹே', 'ஹோ', 'ட'] },
  { index: 8, en: 'Ayilyam', ta: 'ஆயில்யம்', lord: 'mercury', ganam: 'rakshasa', yoni: 'Cat', yoniTa: 'பூனை', yoniGender: 'M', rajju: 'pada', syllables: ['Di', 'Du', 'De', 'Do'], syllablesTa: ['டி', 'டு', 'டே', 'டோ'] },
  { index: 9, en: 'Magam', ta: 'மகம்', lord: 'ketu', ganam: 'rakshasa', yoni: 'Rat', yoniTa: 'எலி', yoniGender: 'M', rajju: 'pada', syllables: ['Ma', 'Mi', 'Mu', 'Me'], syllablesTa: ['ம', 'மி', 'மு', 'மே'] },
  { index: 10, en: 'Pooram', ta: 'பூரம்', lord: 'venus', ganam: 'manushya', yoni: 'Rat', yoniTa: 'எலி', yoniGender: 'F', rajju: 'kati', syllables: ['Mo', 'Ta', 'Ti', 'Tu'], syllablesTa: ['மோ', 'ட', 'டி', 'டு'] },
  { index: 11, en: 'Uthiram', ta: 'உத்திரம்', lord: 'sun', ganam: 'manushya', yoni: 'Cow', yoniTa: 'பசு', yoniGender: 'M', rajju: 'udara', syllables: ['Te', 'To', 'Pa', 'Pi'], syllablesTa: ['டே', 'டோ', 'ப', 'பி'] },
  { index: 12, en: 'Hastham', ta: 'ஹஸ்தம்', lord: 'moon', ganam: 'deva', yoni: 'Buffalo', yoniTa: 'எருமை', yoniGender: 'F', rajju: 'kanta', syllables: ['Pu', 'Sha', 'Na', 'Tha'], syllablesTa: ['பு', 'ஷ', 'ண', 'ட'] },
  { index: 13, en: 'Chithirai', ta: 'சித்திரை', lord: 'mars', ganam: 'rakshasa', yoni: 'Tiger', yoniTa: 'புலி', yoniGender: 'F', rajju: 'siro', syllables: ['Pe', 'Po', 'Ra', 'Ri'], syllablesTa: ['பே', 'போ', 'ர', 'ரி'] },
  { index: 14, en: 'Swathi', ta: 'சுவாதி', lord: 'rahu', ganam: 'deva', yoni: 'Buffalo', yoniTa: 'எருமை', yoniGender: 'M', rajju: 'kanta', syllables: ['Ru', 'Re', 'Ro', 'Ta'], syllablesTa: ['ரு', 'ரே', 'ரோ', 'த'] },
  { index: 15, en: 'Visagam', ta: 'விசாகம்', lord: 'jupiter', ganam: 'rakshasa', yoni: 'Tiger', yoniTa: 'புலி', yoniGender: 'M', rajju: 'udara', syllables: ['Ti', 'Tu', 'Te', 'To'], syllablesTa: ['தி', 'து', 'தே', 'தோ'] },
  { index: 16, en: 'Anusham', ta: 'அனுஷம்', lord: 'saturn', ganam: 'deva', yoni: 'Deer', yoniTa: 'மான்', yoniGender: 'F', rajju: 'kati', syllables: ['Na', 'Ni', 'Nu', 'Ne'], syllablesTa: ['ந', 'நி', 'நு', 'நே'] },
  { index: 17, en: 'Kettai', ta: 'கேட்டை', lord: 'mercury', ganam: 'rakshasa', yoni: 'Deer', yoniTa: 'மான்', yoniGender: 'M', rajju: 'pada', syllables: ['No', 'Ya', 'Yi', 'Yu'], syllablesTa: ['நோ', 'ய', 'யி', 'யு'] },
  { index: 18, en: 'Moolam', ta: 'மூலம்', lord: 'ketu', ganam: 'rakshasa', yoni: 'Dog', yoniTa: 'நாய்', yoniGender: 'M', rajju: 'pada', syllables: ['Ye', 'Yo', 'Bha', 'Bhi'], syllablesTa: ['யே', 'யோ', 'ப', 'பி'] },
  { index: 19, en: 'Pooradam', ta: 'பூராடம்', lord: 'venus', ganam: 'manushya', yoni: 'Monkey', yoniTa: 'குரங்கு', yoniGender: 'M', rajju: 'kati', syllables: ['Bhu', 'Dha', 'Pha', 'Da'], syllablesTa: ['பூ', 'த', 'ப', 'ட'] },
  { index: 20, en: 'Uthiradam', ta: 'உத்திராடம்', lord: 'sun', ganam: 'manushya', yoni: 'Mongoose', yoniTa: 'கீரி', yoniGender: 'M', rajju: 'udara', syllables: ['Bhe', 'Bho', 'Ja', 'Ji'], syllablesTa: ['பே', 'போ', 'ஜ', 'ஜி'] },
  { index: 21, en: 'Thiruvonam', ta: 'திருவோணம்', lord: 'moon', ganam: 'deva', yoni: 'Monkey', yoniTa: 'குரங்கு', yoniGender: 'F', rajju: 'kanta', syllables: ['Ju', 'Je', 'Jo', 'Gha'], syllablesTa: ['ஜு', 'ஜே', 'ஜோ', 'க'] },
  { index: 22, en: 'Avittam', ta: 'அவிட்டம்', lord: 'mars', ganam: 'rakshasa', yoni: 'Lion', yoniTa: 'சிங்கம்', yoniGender: 'F', rajju: 'siro', syllables: ['Ga', 'Gi', 'Gu', 'Ge'], syllablesTa: ['க', 'கி', 'கு', 'கே'] },
  { index: 23, en: 'Sathayam', ta: 'சதயம்', lord: 'rahu', ganam: 'rakshasa', yoni: 'Horse', yoniTa: 'குதிரை', yoniGender: 'F', rajju: 'kanta', syllables: ['Go', 'Sa', 'Si', 'Su'], syllablesTa: ['கோ', 'ச', 'சி', 'சு'] },
  { index: 24, en: 'Poorattathi', ta: 'பூரட்டாதி', lord: 'jupiter', ganam: 'manushya', yoni: 'Lion', yoniTa: 'சிங்கம்', yoniGender: 'M', rajju: 'udara', syllables: ['Se', 'So', 'Da', 'Di'], syllablesTa: ['சே', 'சோ', 'த', 'தி'] },
  { index: 25, en: 'Uthirattathi', ta: 'உத்திரட்டாதி', lord: 'saturn', ganam: 'manushya', yoni: 'Cow', yoniTa: 'பசு', yoniGender: 'F', rajju: 'kati', syllables: ['Du', 'Tha', 'Jha', 'Da'], syllablesTa: ['து', 'த', 'ஜ', 'ஞ'] },
  { index: 26, en: 'Revathi', ta: 'ரேவதி', lord: 'mercury', ganam: 'deva', yoni: 'Elephant', yoniTa: 'யானை', yoniGender: 'F', rajju: 'pada', syllables: ['De', 'Do', 'Cha', 'Chi'], syllablesTa: ['தே', 'தோ', 'ச', 'சி'] },
];

export interface PlanetMeta {
  key: PlanetKey | 'lagna';
  en: string;
  tamilName: string;
  shortEn: string;
  shortTa: string;
  dasaYears: number;
  color: string;
}

export const PLANETS: Record<PlanetKey | 'lagna', PlanetMeta> = {
  lagna: { key: 'lagna', en: 'Lagna', tamilName: 'லக்னம்', shortEn: 'Lag', shortTa: 'ல', dasaYears: 0, color: '#9E2A2B' },
  sun: { key: 'sun', en: 'Sun (Surya)', tamilName: 'சூரியன்', shortEn: 'Sun', shortTa: 'சூரி', dasaYears: 6, color: '#B45309' },
  moon: { key: 'moon', en: 'Moon (Chandra)', tamilName: 'சந்திரன்', shortEn: 'Moo', shortTa: 'சந்', dasaYears: 10, color: '#334155' },
  mars: { key: 'mars', en: 'Mars (Chevvai)', tamilName: 'செவ்வாய்', shortEn: 'Mar', shortTa: 'செவ்', dasaYears: 7, color: '#9E2A2B' },
  mercury: { key: 'mercury', en: 'Mercury (Budha)', tamilName: 'புதன்', shortEn: 'Mer', shortTa: 'புத', dasaYears: 17, color: '#1F6B48' },
  jupiter: { key: 'jupiter', en: 'Jupiter (Guru)', tamilName: 'குரு', shortEn: 'Jup', shortTa: 'குரு', dasaYears: 16, color: '#9A6719' },
  venus: { key: 'venus', en: 'Venus (Sukra)', tamilName: 'சுக்கிரன்', shortEn: 'Ven', shortTa: 'சுக்', dasaYears: 20, color: '#475569' },
  saturn: { key: 'saturn', en: 'Saturn (Sani)', tamilName: 'சனி', shortEn: 'Sat', shortTa: 'சனி', dasaYears: 19, color: '#1E293B' },
  rahu: { key: 'rahu', en: 'Rahu', tamilName: 'ராகு', shortEn: 'Rah', shortTa: 'ராகு', dasaYears: 18, color: '#36454F' },
  ketu: { key: 'ketu', en: 'Ketu', tamilName: 'கேது', shortEn: 'Ket', shortTa: 'கேது', dasaYears: 7, color: '#5C4033' },
};

export const VIMSOTTARI_ORDER: PlanetKey[] = [
  'ketu',
  'venus',
  'sun',
  'moon',
  'mars',
  'rahu',
  'jupiter',
  'saturn',
  'mercury',
];

export const DASA_YEARS: Record<PlanetKey, number> = {
  ketu: 7,
  venus: 20,
  sun: 6,
  moon: 10,
  mars: 7,
  rahu: 18,
  jupiter: 16,
  saturn: 19,
  mercury: 17,
};

export const LIFE_ASPECTS: Array<{ key: LifeAspectKey; en: string; ta: string }> = [
  { key: 'career', en: 'Career & Business', ta: 'தொழில்' },
  { key: 'wealth', en: 'Wealth & Loans', ta: 'பொருளாதாரம் / கடன்' },
  { key: 'marriage', en: 'Marriage & Family', ta: 'குடும்பம்' },
  { key: 'health', en: 'Health & Longevity', ta: 'ஆரோக்கியம்' },
  { key: 'property', en: 'Property & Vehicles', ta: 'சொத்து / வாகனம்' },
  { key: 'education', en: 'Education & Travel', ta: 'கல்வி / வெளிநாடு' },
];

export const CITIES: CityOption[] = [
  { name: 'Chennai', region: 'Tamil Nadu, IN', lat: 13.0827, lon: 80.2707, tzOffset: 5.5 },
  { name: 'Madurai', region: 'Tamil Nadu, IN', lat: 9.9252, lon: 78.1198, tzOffset: 5.5 },
  { name: 'Coimbatore', region: 'Tamil Nadu, IN', lat: 11.0168, lon: 76.9558, tzOffset: 5.5 },
  { name: 'Tiruchirappalli', region: 'Tamil Nadu, IN', lat: 10.7905, lon: 78.7047, tzOffset: 5.5 },
  { name: 'Salem', region: 'Tamil Nadu, IN', lat: 11.6643, lon: 78.146, tzOffset: 5.5 },
  { name: 'Tirunelveli', region: 'Tamil Nadu, IN', lat: 8.7139, lon: 77.7567, tzOffset: 5.5 },
  { name: 'Thanjavur', region: 'Tamil Nadu, IN', lat: 10.787, lon: 79.1378, tzOffset: 5.5 },
  { name: 'Kumbakonam', region: 'Tamil Nadu, IN', lat: 10.9602, lon: 79.3845, tzOffset: 5.5 },
  { name: 'Erode', region: 'Tamil Nadu, IN', lat: 11.341, lon: 77.7172, tzOffset: 5.5 },
  { name: 'Vellore', region: 'Tamil Nadu, IN', lat: 12.9165, lon: 79.1325, tzOffset: 5.5 },
  { name: 'Thoothukudi', region: 'Tamil Nadu, IN', lat: 8.7642, lon: 78.1348, tzOffset: 5.5 },
  { name: 'Kanchipuram', region: 'Tamil Nadu, IN', lat: 12.8342, lon: 79.7036, tzOffset: 5.5 },
  { name: 'Puducherry', region: 'Puducherry, IN', lat: 11.9416, lon: 79.8083, tzOffset: 5.5 },
  { name: 'Bengaluru', region: 'Karnataka, IN', lat: 12.9716, lon: 77.5946, tzOffset: 5.5 },
  { name: 'Hyderabad', region: 'Telangana, IN', lat: 17.385, lon: 78.4867, tzOffset: 5.5 },
  { name: 'Kochi', region: 'Kerala, IN', lat: 9.9312, lon: 76.2673, tzOffset: 5.5 },
  { name: 'Mumbai', region: 'Maharashtra, IN', lat: 19.076, lon: 72.8777, tzOffset: 5.5 },
  { name: 'New Delhi', region: 'Delhi, IN', lat: 28.6139, lon: 77.209, tzOffset: 5.5 },
  { name: 'Colombo', region: 'Sri Lanka', lat: 6.9271, lon: 79.8612, tzOffset: 5.5 },
  { name: 'Singapore', region: 'Singapore', lat: 1.3521, lon: 103.8198, tzOffset: 8.0 },
  { name: 'Kuala Lumpur', region: 'Malaysia', lat: 3.139, lon: 101.6869, tzOffset: 8.0 },
  { name: 'Dubai', region: 'UAE', lat: 25.2048, lon: 55.2708, tzOffset: 4.0 },
  { name: 'London', region: 'United Kingdom', lat: 51.5072, lon: -0.1276, tzOffset: 0.0 },
  { name: 'Toronto', region: 'Canada', lat: 43.6532, lon: -79.3832, tzOffset: -5.0 },
  { name: 'New York', region: 'United States', lat: 40.7128, lon: -74.006, tzOffset: -5.0 },
  { name: 'San Francisco', region: 'United States', lat: 37.7749, lon: -122.4194, tzOffset: -8.0 },
  { name: 'Sydney', region: 'Australia', lat: -33.8688, lon: 151.2093, tzOffset: 10.0 },
];

export const SOUTH_INDIAN_GRID: Array<{ row: number; col: number; rasiIndex: number | null }> = [
  { row: 0, col: 0, rasiIndex: 11 }, // Meenam
  { row: 0, col: 1, rasiIndex: 0 },  // Mesham
  { row: 0, col: 2, rasiIndex: 1 },  // Rishabam
  { row: 0, col: 3, rasiIndex: 2 },  // Mithunam
  { row: 1, col: 0, rasiIndex: 10 }, // Kumbam
  { row: 1, col: 1, rasiIndex: null },
  { row: 1, col: 2, rasiIndex: null },
  { row: 1, col: 3, rasiIndex: 3 },  // Katakam
  { row: 2, col: 0, rasiIndex: 9 },  // Makaram
  { row: 2, col: 1, rasiIndex: null },
  { row: 2, col: 2, rasiIndex: null },
  { row: 2, col: 3, rasiIndex: 4 },  // Simham
  { row: 3, col: 0, rasiIndex: 8 },  // Dhanusu
  { row: 3, col: 1, rasiIndex: 7 },  // Viruchigam
  { row: 3, col: 2, rasiIndex: 6 },  // Thulam
  { row: 3, col: 3, rasiIndex: 5 },  // Kanni
];

export const RAJJU_LABELS: Record<string, { en: string; ta: string }> = {
  siro: { en: 'Siro (Head)', ta: 'சிரசு (தலை)' },
  kanta: { en: 'Kanta (Neck)', ta: 'கண்டம் (கழுத்து)' },
  udara: { en: 'Udara (Abdomen)', ta: 'உதரம் (வயிறு)' },
  kati: { en: 'Kati (Hip)', ta: 'கடி (இடுப்பு)' },
  pada: { en: 'Pada (Foot)', ta: 'பாதம் (கால்)' },
};

export const GANAM_LABELS: Record<string, { en: string; ta: string }> = {
  deva: { en: 'Deva', ta: 'தேவ' },
  manushya: { en: 'Manushya', ta: 'மனுஷ' },
  rakshasa: { en: 'Rakshasa', ta: 'ராட்சஸ' },
};

export const DEFAULT_PROFILES = [
  {
    id: 'profile-karthik',
    name: 'Karthik Subramanian',
    gender: 'male' as const,
    dob: '1993-05-14',
    tob: '06:42:00',
    place: 'Chennai',
    lat: 13.0827,
    lon: 80.2707,
    tzOffset: 5.5,
    relationship: 'Self',
    createdAt: '2026-12-01T00:00:00Z',
  },
  {
    id: 'profile-ananya',
    name: 'Ananya Sundaram',
    gender: 'female' as const,
    dob: '1996-02-19',
    tob: '09:15:00',
    place: 'Madurai',
    lat: 9.9252,
    lon: 78.1198,
    tzOffset: 5.5,
    relationship: 'Family',
    createdAt: '2026-12-02T00:00:00Z',
  },
  {
    id: 'profile-meenakshi',
    name: 'Meenakshi Sundaram',
    gender: 'female' as const,
    dob: '1965-11-08',
    tob: '05:20:00',
    place: 'Kumbakonam',
    lat: 10.9602,
    lon: 79.3845,
    tzOffset: 5.5,
    relationship: 'Mother',
    createdAt: '2026-12-03T00:00:00Z',
  },
  {
    id: 'profile-jamuna',
    name: 'Jamuna',
    gender: 'female' as const,
    dob: '1989-12-30',
    tob: '05:55:00',
    place: 'Chennai',
    lat: 13.0827,
    lon: 80.2707,
    tzOffset: 5.5,
    relationship: 'Client',
    createdAt: '2026-12-04T00:00:00Z',
  },
];
