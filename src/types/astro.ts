export type Language = 'en' | 'ta' | 'hi' | 'te' | 'ml' | 'kn' | 'sa';
export type FontScale = 'md' | 'lg' | 'xl';
export type AyanamsaSystem = 'lahiri' | 'vakya';
export type NodeType = 'mean' | 'true';
export type AppTab =
  | 'home'
  | 'jathagam'
  | 'calendar'
  | 'porutham'
  | 'explore'
  | 'systems'
  | 'vastu'
  | 'academy'
  | 'profile';

export type PlanetKey =
  | 'sun'
  | 'moon'
  | 'mars'
  | 'mercury'
  | 'jupiter'
  | 'venus'
  | 'saturn'
  | 'rahu'
  | 'ketu';

export type LifeAspectKey =
  | 'career'
  | 'wealth'
  | 'marriage'
  | 'health'
  | 'property'
  | 'education';

export interface BirthProfile {
  id: string;
  name: string;
  gender: 'male' | 'female' | 'other';
  dob: string; // YYYY-MM-DD
  tob: string; // HH:MM:SS (24h)
  place: string;
  lat: number;
  lon: number;
  tzOffset: number; // hours east of UTC, e.g. 5.5 for IST
  ayanamsa?: AyanamsaSystem;
  relationship?: string;
  gothram?: string;
  matrimonyRef?: string;
  doshamCategory?: 'auto' | 'suddha' | 'chevvai' | 'rahu_ketu' | 'combined';
  customRasiOverrides?: Partial<Record<PlanetKey | 'lagna', number>>;
  customNavamsaOverrides?: Partial<Record<PlanetKey | 'lagna', number>>;
  uploadedJathagamNote?: string;
  createdAt: string;
}

export interface PlanetPosition {
  key: PlanetKey | 'lagna';
  longitude: number; // sidereal 0..360
  rasiIndex: number; // 0..11 (Mesham=0 ... Meenam=11)
  degreeInRasi: number; // 0..30
  navamsaIndex: number; // 0..11
  bhavaIndex: number; // 0..11 (1-based house = bhavaIndex+1)
  nakshatraIndex: number; // 0..26
  pada: number; // 1..4
  isRetrograde: boolean;
  isCombust: boolean;
  dignity: 'exalted' | 'own' | 'friendly' | 'neutral' | 'enemy' | 'debilitated';
}

export interface PratyantardasaPeriod {
  lord: PlanetKey;
  start: Date;
  end: Date;
}

export interface BhuktiPeriod {
  lord: PlanetKey;
  start: Date;
  end: Date;
  score: number; // 0..100 derived from natal strength + house + transit
  aspects: Record<LifeAspectKey, number>; // 1..5 rating
  summaryEn: string;
  summaryTa: string;
  pratyantardasas: PratyantardasaPeriod[];
}

export interface MahadasaPeriod {
  lord: PlanetKey;
  start: Date;
  end: Date;
  durationYears: number;
  isBirthBalance: boolean;
  score: number;
  aspects: Record<LifeAspectKey, number>;
  bhuktis: BhuktiPeriod[];
}

export interface DasaBalance {
  lord: PlanetKey;
  years: number;
  months: number;
  days: number;
  remainingFraction: number;
}

export interface CalculatedChart {
  profile: BirthProfile;
  ayanamsaSystem: AyanamsaSystem;
  ayanamsaDegrees: number;
  nodeType: NodeType;
  julianDay: number;
  lagna: PlanetPosition;
  planets: PlanetPosition[];
  moonRasiIndex: number;
  moonNakshatraIndex: number;
  moonPada: number;
  dasaBalance: DasaBalance;
  mahadasas: MahadasaPeriod[]; // sliced to 80 years from birth
  ashtakavarga: {
    totals: number[]; // length 12, bindus per Rasi
    byPlanet: Record<Exclude<PlanetKey, 'rahu' | 'ketu'>, number[]>;
  };
  chevvaiDosham: {
    hasDosham: boolean;
    fromLagna: boolean;
    fromMoon: boolean;
    fromVenus: boolean;
    cancelled: boolean;
    reasonEn: string;
    reasonTa: string;
  };
  nagaDosham: {
    hasDosham: boolean;
    houses: number[];
    reasonEn: string;
    reasonTa: string;
  };
  papasamyamPoints: number;
}

export interface PoruthamItem {
  id: string;
  nameEn: string;
  nameTa: string;
  domainEn: string;
  domainTa: string;
  priority: 'mandatory' | 'high' | 'supporting';
  status: 'match' | 'partial' | 'mismatch';
  score: number; // 0, 0.5, 1
  detailEn: string;
  detailTa: string;
}

export interface PoruthamResult {
  brideName: string;
  groomName: string;
  brideRasi: number;
  brideNakshatra: number;
  groomRasi: number;
  groomNakshatra: number;
  starCount: number;
  rasiCount: number;
  items: PoruthamItem[];
  totalScore: number;
  rajjuSafe: boolean;
  rajjuGroupEn: string;
  rajjuGroupTa: string;
  vedhaiSafe: boolean;
  chevvaiCompatible: boolean;
  chevvaiNoteEn: string;
  chevvaiNoteTa: string;
  nagaCompatible: boolean;
  nagaNoteEn: string;
  nagaNoteTa: string;
  papasamyam: {
    bridePoints: number;
    groomPoints: number;
    balanced: boolean;
  } | null;
  dasaSandhi: {
    checked: boolean;
    hasSandhi: boolean;
    brideNextChange?: string;
    groomNextChange?: string;
    noteEn: string;
    noteTa: string;
  };
  gothramChecked?: boolean;
  gothramCompatible?: boolean;
  gothramNoteEn?: string;
  gothramNoteTa?: string;
  verdict: 'uthamam' | 'madhyamam' | 'athamam';
  summaryEn: string;
  summaryTa: string;
}

export interface TransitEvent {
  id: string;
  planet: 'jupiter' | 'saturn' | 'rahu_ketu' | 'eclipse';
  dateIso: string; // YYYY-MM-DD
  timeIst: string;
  titleEn: string;
  titleTa: string;
  detailEn: string;
  detailTa: string;
  fromRasi?: number;
  toRasi?: number;
  isRetrograde?: boolean;
  nodeType?: 'true' | 'mean';
  eclipseType?: 'solar' | 'lunar';
}

export interface PanchangamDay {
  dateIso: string;
  gregorianLabelEn: string;
  gregorianLabelTa: string;
  weekdayIndex: number; // 0=Sun..6=Sat
  tamilYearEn: string;
  tamilYearTa: string;
  tamilMonthEn: string;
  tamilMonthTa: string;
  tamilDay: number;
  tithiEn: string;
  tithiTa: string;
  pakshaEn: string;
  pakshaTa: string;
  tithiNumber: number; // 1..30
  nakshatraIndex: number;
  yogamEn: string;
  yogamTa: string;
  karanamEn: string;
  karanamTa: string;
  nallaNeramMorning: string;
  nallaNeramEvening: string;
  gowriSlots: Array<{
    time: string;
    nameEn: string;
    nameTa: string;
    auspicious: boolean;
  }>;
  rahuKalam: string;
  yamagandam: string;
  kuligai: string;
  soolamEn: string;
  soolamTa: string;
  parigaramEn: string;
  parigaramTa: string;
  chandrashtamamRasi: number;
  isKariNaal: boolean;
  muhurthamType: 'valarpirai' | 'theipirai' | null;
  festivals: Array<{ en: string; ta: string; kind: 'festival' | 'vratam' | 'eclipse' | 'newyear' }>;
  sunrise: string;
  sunset: string;
  ayanamsaSystem?: AyanamsaSystem;
  dailyMoonRasiIndex?: number;
  locationPlace?: string;
}

export interface CityOption {
  name: string;
  region: string;
  lat: number;
  lon: number;
  tzOffset: number;
}
