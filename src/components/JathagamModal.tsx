import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardPaste,
  FileUp,
  LayoutGrid,
  Loader2,
  MapPin,
  RotateCcw,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react';
import { CITIES, NAKSHATRAS, PLANETS, RASIS, SOUTH_INDIAN_GRID } from '../data/constants';
import { calculateChart } from '../engine/ephemeris';
import type { AyanamsaSystem, BirthProfile, Language, PlanetKey } from '../types/astro';

export type JathagamModalMode = 'form' | 'upload' | 'edit' | 'template';

interface JathagamModalProps {
  open: boolean;
  initialMode: JathagamModalMode;
  editingProfile?: BirthProfile | null;
  lang: Language;
  onClose: () => void;
  onSaveProfile: (profile: BirthProfile) => void;
}

interface FieldErrors {
  name?: string;
  gender?: string;
  dob?: string;
  tob?: string;
  place?: string;
  lat?: string;
  lon?: string;
  tzOffset?: string;
}

type MatrimonyPresetId = 'tamilmatrimony' | 'kalyanamalai' | 'shaadi' | 'classical_tamil';

const MATRIMONY_PRESETS: Array<{
  id: MatrimonyPresetId;
  nameEn: string;
  nameTa: string;
  badgeEn: string;
  badgeTa: string;
  accent: string;
}> = [
  {
    id: 'tamilmatrimony',
    nameEn: 'TamilMatrimony / BharatMatrimony',
    nameTa: 'தமிழ் மேட்ரிமோனி வடிவம்',
    badgeEn: 'Portal Standard · Star, Rasi, Chevvai & Dasa Balance',
    badgeTa: 'நட்சத்திரம், ராசி, செவ்வாய், திசை இருப்பு',
    accent: '#9E2A2B',
  },
  {
    id: 'kalyanamalai',
    nameEn: 'Kalyanamalai Traditional',
    nameTa: 'கல்யாணமாலை பாரம்பரியப் படிவம்',
    badgeEn: 'Gothram + South Indian D-1 / D-9 Katam + Dosham Status',
    badgeTa: 'கோத்திரம், ராசி–நவாம்சம், தோஷ விவரம்',
    accent: '#9A6719',
  },
  {
    id: 'shaadi',
    nameEn: 'Shaadi / Pan-India Vedic',
    nameTa: 'அகில இந்திய வேத ஜாதகப் படிவம்',
    badgeEn: 'Manglik/Chevvai, Nakshatra–Pada, Ascendant & Place',
    badgeTa: 'மங்கள தோஷம், லக்னம், நட்சத்திர பாதம்',
    accent: '#1F6B48',
  },
  {
    id: 'classical_tamil',
    nameEn: 'Classical Thirumana Katam',
    nameTa: 'பாரம்பரிய திருமண ஜாதக ஓலை',
    badgeEn: 'Vakya / Thirukkanitha Katam + Dasa Sandhi Ready',
    badgeTa: 'வாக்கிய / திருக்கணிதக் கட்டம் & தசா சந்தி',
    accent: '#36454F',
  },
];

const PLANET_TOOL_ORDER: Array<PlanetKey | 'lagna'> = [
  'lagna',
  'sun',
  'moon',
  'mars',
  'mercury',
  'jupiter',
  'venus',
  'saturn',
  'rahu',
  'ketu',
];

const CITY_ALIASES: Record<string, string> = {
  madras: 'Chennai',
  trichy: 'Tiruchirappalli',
  tiruchy: 'Tiruchirappalli',
  pondicherry: 'Puducherry',
  pondy: 'Puducherry',
  bangalore: 'Bengaluru',
  tuticorin: 'Thoothukudi',
  bombay: 'Mumbai',
  delhi: 'New Delhi',
};

const MONTH_MAP: Record<string, number> = {
  jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3, apr: 4, april: 4,
  may: 5, jun: 6, june: 6, jul: 7, july: 7, aug: 8, august: 8,
  sep: 9, sept: 9, september: 9, oct: 10, october: 10, nov: 11, november: 11, dec: 12, december: 12,
};

function normalizeExtractedDob(raw?: string): string {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const ymd = s.match(/^(\d{4})[/.-](\d{1,2})[/.-](\d{1,2})$/);
  if (ymd) return `${ymd[1]}-${ymd[2].padStart(2, '0')}-${ymd[3].padStart(2, '0')}`;
  const dmy = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (dmy) return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
  const textMatch = s.match(/(\d{1,2})\s+([A-Za-z]+),?\s+(\d{4})/) || s.match(/([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})/);
  if (textMatch) {
    const isDayFirst = /^\d+$/.test(textMatch[1]);
    const day = Number(isDayFirst ? textMatch[1] : textMatch[2]);
    const mon = MONTH_MAP[String(isDayFirst ? textMatch[2] : textMatch[1]).toLowerCase()];
    const yr = Number(textMatch[3]);
    if (mon && day >= 1 && day <= 31 && yr >= 1800 && yr <= 2100) {
      return `${yr}-${String(mon).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }
  }
  return '';
}

function normalizeExtractedTob(raw?: string): string {
  const s = String(raw || '').trim();
  if (!s) return '';
  const isAm = /\b(am|a\.m\.|காலை|morning)\b/i.test(s);
  const isPm = /\b(pm|p\.m\.|மாலை|மதியம்|இரவு|evening|night|afternoon)\b/i.test(s);
  const cleaned = s.replace(/[.,](?=\d{2}\b)/g, ':');
  const m = cleaned.match(/(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/);
  if (!m) return '';
  let hh = Number(m[1]);
  const mm = Number(m[2]);
  const ss = Number(m[3] || 0);
  if (Number.isNaN(hh) || Number.isNaN(mm) || mm > 59 || ss > 59) return '';
  if (isPm && hh < 12) hh += 12;
  if (isAm && hh === 12) hh = 0;
  if (hh < 0 || hh > 23) return '';
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
}

function format12HourPreview(tob: string): string {
  const parts = tob.split(':').map(Number);
  if (parts.length < 2 || parts.some(Number.isNaN)) return '';
  const [h, m, s = 0] = parts;
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')} ${period}`;
}

function parseMatrimonyTextOffline(text: string): Partial<BirthProfile> & {
  notes?: string;
  dasaBalance?: string;
} {
  const findVal = (patterns: RegExp[]): string => {
    for (const pat of patterns) {
      const m = text.match(pat);
      if (m && m[1]) return m[1].trim();
    }
    return '';
  };

  const name = findVal([
    /(?:Full\s*Name|Name|Bride|Groom|பெயர்)\s*[:\-–]\s*([^\n,|]+)/i,
  ]);

  const rawGender = findVal([/(?:Gender|Sex|பாலினம்)\s*[:\-–]\s*([^\n,|]+)/i]);
  let gender: 'male' | 'female' | 'other' | undefined;
  if (/\b(female|bride|girl|பெண்|மணப்பெண்)\b/i.test(rawGender || text)) gender = 'female';
  else if (/\b(male|groom|boy|ஆண்|மணமகன்)\b/i.test(rawGender || text)) gender = 'male';

  const rawDob = findVal([
    /(?:DOB|Date\s*of\s*Birth|Birth\s*Date|பிறந்த\s*தேதி)\s*[:\-–]\s*([^\n|]+)/i,
    /\b(\d{1,2}[/.-]\d{1,2}[/.-]\d{4})\b/,
    /\b(\d{4}[/.-]\d{1,2}[/.-]\d{1,2})\b/,
    /\b([A-Za-z]{3,9}\s+\d{1,2},?\s+\d{4})\b/,
    /\b(\d{1,2}\s+[A-Za-z]{3,9},?\s+\d{4})\b/,
  ]);

  const rawTob = findVal([
    /(?:TOB|Time\s*of\s*Birth|Birth\s*Time|பிறந்த\s*நேரம்)\s*[:\-–]\s*([^\n|]+)/i,
    /\b(\d{1,2}[:.]\d{2}(?::\d{2})?\s*(?:AM|PM|am|pm|காலை|மாலை|இரவு)?)\b/,
  ]);

  const place = findVal([
    /(?:Place\s*of\s*Birth|Birth\s*Place|Place|POB|பிறந்த\s*இடம்|ஊர்)\s*[:\-–]\s*([^\n|]+)/i,
  ]);

  const gothram = findVal([
    /(?:Gothram|Gotra|கோத்திரம்)\s*[:\-–]\s*([^\n,|]+)/i,
  ]);

  const matrimonyRef = findVal([
    /(?:Matrimony\s*ID|Profile\s*ID|Reg\s*No|Ref\s*ID)\s*[:\-–]\s*([A-Za-z0-9\-_/]+)/i,
  ]);

  const dasaBalance = findVal([
    /(?:Dasa\s*Balance|Dasha\s*Balance|திசை\s*இருப்பு)\s*[:\-–]\s*([^\n]+)/i,
  ]);

  let doshamCategory: BirthProfile['doshamCategory'] | undefined;
  if (/suddha\s*jathagam|சுத்த\s*ஜாதகம்/i.test(text)) doshamCategory = 'suddha';
  else if (/chevvai|manglik|kuja|செவ்வாய்\s*தோஷம்/i.test(text)) doshamCategory = 'chevvai';
  else if (/rahu[\s-]*ketu|naga\s*dosham|நாக\s*தோஷம்/i.test(text)) doshamCategory = 'rahu_ketu';

  return {
    name: name || undefined,
    gender,
    dob: normalizeExtractedDob(rawDob) || undefined,
    tob: normalizeExtractedTob(rawTob) || undefined,
    place: place || undefined,
    gothram: gothram || undefined,
    matrimonyRef: matrimonyRef || undefined,
    doshamCategory,
    dasaBalance: dasaBalance || undefined,
    notes: dasaBalance ? `Biodata Dasa: ${dasaBalance}` : undefined,
  };
}

export function JathagamModal({
  open,
  initialMode,
  editingProfile,
  lang,
  onClose,
  onSaveProfile,
}: JathagamModalProps) {
  const [mode, setMode] = useState<'form' | 'upload' | 'template'>(
    initialMode === 'upload' ? 'upload' : initialMode === 'template' ? 'template' : 'form'
  );
  const [name, setName] = useState('');
  const [gender, setGender] = useState<'male' | 'female' | 'other' | ''>('');
  const [dob, setDob] = useState('');
  const [tob, setTob] = useState('');
  const [placeMode, setPlaceMode] = useState<'preset' | 'custom'>('preset');
  const [cityName, setCityName] = useState('Chennai');
  const [customPlace, setCustomPlace] = useState('');
  const [lat, setLat] = useState<string>('13.0827');
  const [lon, setLon] = useState<string>('80.2707');
  const [tzOffset, setTzOffset] = useState<string>('5.5');
  const [relationship, setRelationship] = useState('');
  const [uploadedNote, setUploadedNote] = useState('');

  // Matrimony & Astrology Metadata + Interactive Chart Overrides
  const [gothram, setGothram] = useState('');
  const [matrimonyRef, setMatrimonyRef] = useState('');
  const [ayanamsa, setAyanamsa] = useState<AyanamsaSystem>('lahiri');
  const [doshamCategory, setDoshamCategory] = useState<NonNullable<BirthProfile['doshamCategory']>>('auto');
  const [customRasiOverrides, setCustomRasiOverrides] = useState<Partial<Record<PlanetKey | 'lagna', number>>>({});
  const [customNavamsaOverrides, setCustomNavamsaOverrides] = useState<Partial<Record<PlanetKey | 'lagna', number>>>({});

  // Matrimony template UI state
  const [matrimonyPreset, setMatrimonyPreset] = useState<MatrimonyPresetId>('tamilmatrimony');
  const [editorChartType, setEditorChartType] = useState<'rasi' | 'navamsa'>('rasi');
  const [selectedToolPlanet, setSelectedToolPlanet] = useState<PlanetKey | 'lagna'>('lagna');
  const [pastedBiodata, setPastedBiodata] = useState('');

  const [errors, setErrors] = useState<FieldErrors>({});

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    setMode(initialMode === 'upload' ? 'upload' : initialMode === 'template' ? 'template' : 'form');
    setErrors({});
    setStatusMsg(null);
    setPastedBiodata('');

    const sourceProfile =
      (initialMode === 'edit' || initialMode === 'template') && editingProfile ? editingProfile : null;

    if (sourceProfile) {
      setName(sourceProfile.name);
      setGender(sourceProfile.gender);
      setDob(sourceProfile.dob);
      setTob(sourceProfile.tob);
      const cityMatch = CITIES.find((c) => c.name.toLowerCase() === sourceProfile.place.toLowerCase());
      if (cityMatch) {
        setPlaceMode('preset');
        setCityName(cityMatch.name);
        setCustomPlace('');
      } else {
        setPlaceMode('custom');
        setCustomPlace(sourceProfile.place);
      }
      setLat(String(sourceProfile.lat));
      setLon(String(sourceProfile.lon));
      setTzOffset(String(sourceProfile.tzOffset));
      setRelationship(sourceProfile.relationship || '');
      setUploadedNote(sourceProfile.uploadedJathagamNote || '');
      setGothram(sourceProfile.gothram || '');
      setMatrimonyRef(sourceProfile.matrimonyRef || '');
      setAyanamsa(sourceProfile.ayanamsa || 'lahiri');
      setDoshamCategory(sourceProfile.doshamCategory || 'auto');
      setCustomRasiOverrides(sourceProfile.customRasiOverrides || {});
      setCustomNavamsaOverrides(sourceProfile.customNavamsaOverrides || {});
    } else {
      setName('');
      setGender('');
      setDob('');
      setTob('');
      setPlaceMode('preset');
      setCityName('Chennai');
      setCustomPlace('');
      setLat('13.0827');
      setLon('80.2707');
      setTzOffset('5.5');
      setRelationship('');
      setUploadedNote('');
      setGothram('');
      setMatrimonyRef('');
      setAyanamsa('lahiri');
      setDoshamCategory('auto');
      setCustomRasiOverrides({});
      setCustomNavamsaOverrides({});
    }
  }, [open, initialMode, editingProfile]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const time12 = format12HourPreview(tob);

  const liveChartPreview = useMemo(() => {
    if (!dob || !tob || Number.isNaN(Number(lat)) || Number.isNaN(Number(lon)) || Number.isNaN(Number(tzOffset))) {
      return null;
    }
    const normTob = normalizeExtractedTob(tob) || (tob.length === 5 ? `${tob}:00` : tob);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dob) || !/^\d{2}:\d{2}:\d{2}$/.test(normTob)) return null;
    return calculateChart(
      {
        id: 'preview',
        name: name || 'Preview',
        gender: (gender || 'female') as 'male' | 'female' | 'other',
        dob,
        tob: normTob,
        place: placeMode === 'custom' ? customPlace || 'Custom' : cityName,
        lat: Number(lat),
        lon: Number(lon),
        tzOffset: Number(tzOffset),
        ayanamsa,
        gothram: gothram || undefined,
        matrimonyRef: matrimonyRef || undefined,
        doshamCategory,
        customRasiOverrides: Object.keys(customRasiOverrides).length ? customRasiOverrides : undefined,
        customNavamsaOverrides: Object.keys(customNavamsaOverrides).length ? customNavamsaOverrides : undefined,
        createdAt: '',
      },
      ayanamsa,
      'mean'
    );
  }, [
    dob,
    tob,
    lat,
    lon,
    tzOffset,
    name,
    gender,
    placeMode,
    customPlace,
    cityName,
    ayanamsa,
    gothram,
    matrimonyRef,
    doshamCategory,
    customRasiOverrides,
    customNavamsaOverrides,
  ]);

  if (!open) return null;

  const isTa = lang === 'ta';
  const isEditing = (initialMode === 'edit' || initialMode === 'template') && Boolean(editingProfile);

  const handleCitySelect = (selected: string) => {
    if (selected === '__custom__') {
      setPlaceMode('custom');
      return;
    }
    setPlaceMode('preset');
    setCityName(selected);
    const found = CITIES.find((c) => c.name === selected);
    if (found) {
      setLat(String(found.lat));
      setLon(String(found.lon));
      setTzOffset(String(found.tzOffset));
    }
    setErrors((prev) => ({ ...prev, place: undefined, lat: undefined, lon: undefined, tzOffset: undefined }));
  };

  const resetForm = () => {
    setName('');
    setGender('');
    setDob('');
    setTob('');
    setPlaceMode('preset');
    setCityName('Chennai');
    setCustomPlace('');
    setLat('13.0827');
    setLon('80.2707');
    setTzOffset('5.5');
    setRelationship('');
    setUploadedNote('');
    setGothram('');
    setMatrimonyRef('');
    setAyanamsa('lahiri');
    setDoshamCategory('auto');
    setCustomRasiOverrides({});
    setCustomNavamsaOverrides({});
    setErrors({});
    setStatusMsg(null);
  };

  const validateMandatory = (candidate?: {
    name?: string;
    gender?: string;
    dob?: string;
    tob?: string;
    place?: string;
    lat?: string;
    lon?: string;
    tzOffset?: string;
  }): FieldErrors => {
    const vName = (candidate?.name ?? name).trim();
    const vGender = candidate?.gender ?? gender;
    const vDob = (candidate?.dob ?? dob).trim();
    const vTob = (candidate?.tob ?? tob).trim();
    const vPlace = (candidate?.place ?? (placeMode === 'custom' ? customPlace : cityName)).trim();
    const vLat = Number(candidate?.lat ?? lat);
    const vLon = Number(candidate?.lon ?? lon);
    const vTz = Number(candidate?.tzOffset ?? tzOffset);

    const next: FieldErrors = {};
    if (!vName || vName.length < 2) {
      next.name = isTa ? 'முழுப் பெயர் கட்டாயம் தேவை.' : 'Full name is required.';
    }
    if (!vGender) {
      next.gender = isTa ? 'பாலினம் தேர்வு செய்யவும்.' : 'Please select gender.';
    }
    if (!vDob) {
      next.dob = isTa ? 'பிறந்த தேதி கட்டாயம் தேவை.' : 'Date of birth is required.';
    }
    if (!vTob) {
      next.tob = isTa ? 'சரியான பிறந்த நேரம் தேவை.' : 'Exact time of birth is required.';
    }
    if (!vPlace) {
      next.place = isTa ? 'பிறந்த இடம் கட்டாயம் தேவை.' : 'Place of birth is required.';
    }
    if (candidate?.lat !== undefined ? Number.isNaN(vLat) : lat.trim() === '' || Number.isNaN(vLat) || vLat < -90 || vLat > 90) {
      next.lat = isTa ? 'சரியான அட்சரேகை (-90 முதல் 90).' : 'Valid latitude required (-90 to 90).';
    }
    if (candidate?.lon !== undefined ? Number.isNaN(vLon) : lon.trim() === '' || Number.isNaN(vLon) || vLon < -180 || vLon > 180) {
      next.lon = isTa ? 'சரியான தீர்க்கரேகை (-180 முதல் 180).' : 'Valid longitude required (-180 to 180).';
    }
    if (candidate?.tzOffset !== undefined ? Number.isNaN(vTz) : tzOffset.trim() === '' || Number.isNaN(vTz) || vTz < -12 || vTz > 14) {
      next.tzOffset = isTa ? 'சரியான நேர மண்டலம் (-12 முதல் +14).' : 'Valid UTC offset required (-12 to +14).';
    }
    return next;
  };

  const handleSaveCommit = () => {
    const validationErrors = validateMandatory();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setMode('form');
      setStatusMsg({
        kind: 'err',
        text: isTa
          ? 'சிவப்பு நிறத்தில் குறிக்கப்பட்ட கட்டாய தகவல்களை நிரப்பவும்.'
          : 'Please complete all required (*) mandatory fields highlighted below.',
      });
      return;
    }

    const finalPlace = placeMode === 'custom' ? customPlace.trim() : cityName;
    const normalizedTob = tob.length === 5 ? `${tob}:00` : tob;

    const profile: BirthProfile = {
      id: isEditing && editingProfile ? editingProfile.id : `profile-${Date.now()}`,
      name: name.trim(),
      gender: gender as 'male' | 'female' | 'other',
      dob,
      tob: normalizedTob,
      place: finalPlace,
      lat: Number(lat),
      lon: Number(lon),
      tzOffset: Number(tzOffset),
      ayanamsa,
      relationship: relationship.trim() || undefined,
      uploadedJathagamNote: uploadedNote.trim() || undefined,
      gothram: gothram.trim() || undefined,
      matrimonyRef: matrimonyRef.trim() || undefined,
      doshamCategory,
      customRasiOverrides: Object.keys(customRasiOverrides).length ? customRasiOverrides : undefined,
      customNavamsaOverrides: Object.keys(customNavamsaOverrides).length ? customNavamsaOverrides : undefined,
      createdAt: isEditing && editingProfile ? editingProfile.createdAt : new Date().toISOString(),
    };

    onSaveProfile(profile);
    resetForm();
    onClose();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSaveCommit();
  };

  const applyExtractedDetails = (
    p: Partial<BirthProfile> & { notes?: string; rasi?: string; nakshatra?: string; pada?: number; lagna?: string; dasaBalance?: string },
    sourceLabel: string,
    targetMode: 'form' | 'template' = 'form'
  ) => {
    const nextName = p.name ? String(p.name).trim() : name;
    const rawGender = String(p.gender || '').toLowerCase();
    const nextGender =
      rawGender === 'male' || rawGender === 'm'
        ? 'male'
        : rawGender === 'female' || rawGender === 'f'
        ? 'female'
        : rawGender === 'other'
        ? 'other'
        : gender;
    const nextDob = normalizeExtractedDob(p.dob) || dob;
    const nextTob = normalizeExtractedTob(p.tob) || tob;
    let nextPlace = placeMode === 'custom' ? customPlace : cityName;
    let nextLat = lat;
    let nextLon = lon;
    let nextTz = tzOffset;

    if (p.name) setName(nextName);
    if (nextGender) setGender(nextGender);
    if (nextDob) setDob(nextDob);
    if (nextTob) setTob(nextTob);
    if (p.relationship) setRelationship(String(p.relationship));
    if (p.gothram) setGothram(String(p.gothram));
    if (p.matrimonyRef) setMatrimonyRef(String(p.matrimonyRef));
    if (p.doshamCategory) setDoshamCategory(p.doshamCategory);
    if (p.ayanamsa) setAyanamsa(p.ayanamsa);
    if (p.customRasiOverrides) setCustomRasiOverrides(p.customRasiOverrides);
    if (p.customNavamsaOverrides) setCustomNavamsaOverrides(p.customNavamsaOverrides);

    const sheetTags = [
      p.rasi ? `Sheet Rasi: ${p.rasi}` : '',
      p.nakshatra ? `Star: ${p.nakshatra}${p.pada ? ` (Pada ${p.pada})` : ''}` : '',
      p.lagna ? `Lagna: ${p.lagna}` : '',
      p.dasaBalance ? `Dasa Balance: ${p.dasaBalance}` : '',
    ].filter(Boolean);
    const combinedNote = [sheetTags.join(' · '), p.notes].filter(Boolean).join(' — ');
    if (combinedNote) setUploadedNote(combinedNote);

    if (p.place) {
      const placeLower = String(p.place).toLowerCase();
      const aliasTarget = Object.entries(CITY_ALIASES).find(([alias]) => placeLower.includes(alias))?.[1];
      const cityMatch = CITIES.find(
        (c) => placeLower.includes(c.name.toLowerCase()) || (aliasTarget && c.name === aliasTarget)
      );
      if (cityMatch) {
        setPlaceMode('preset');
        setCityName(cityMatch.name);
        setLat(String(cityMatch.lat));
        setLon(String(cityMatch.lon));
        setTzOffset(String(cityMatch.tzOffset));
        nextPlace = cityMatch.name;
        nextLat = String(cityMatch.lat);
        nextLon = String(cityMatch.lon);
        nextTz = String(cityMatch.tzOffset);
      } else {
        setPlaceMode('custom');
        setCustomPlace(String(p.place));
        nextPlace = String(p.place);
      }
    }
    if (p.lat !== undefined && !Number.isNaN(Number(p.lat))) {
      nextLat = String(p.lat);
      setLat(nextLat);
    }
    if (p.lon !== undefined && !Number.isNaN(Number(p.lon))) {
      nextLon = String(p.lon);
      setLon(nextLon);
    }
    if (p.tzOffset !== undefined && !Number.isNaN(Number(p.tzOffset))) {
      nextTz = String(p.tzOffset);
      setTzOffset(nextTz);
    }

    const missing = validateMandatory({
      name: nextName,
      gender: nextGender,
      dob: nextDob,
      tob: nextTob,
      place: nextPlace,
      lat: nextLat,
      lon: nextLon,
      tzOffset: nextTz,
    });
    setErrors(missing);
    setMode(targetMode);

    const missingCount = Object.keys(missing).length;
    setStatusMsg({
      kind: 'ok',
      text:
        missingCount > 0
          ? isTa
            ? `${sourceLabel} படிக்கப்பட்டது. மீதமுள்ள ${missingCount} கட்டாய விவரங்களை நிரப்பி சேமிக்கவும்.`
            : `${sourceLabel} parsed. Please fill the remaining ${missingCount} mandatory field(s) and save.`
          : isTa
          ? `${sourceLabel} படிக்கப்பட்டது. அனைத்து கட்டாய விவரங்களும் நிரம்பியுள்ளன — சரிபார்த்து சேமிக்கவும்.`
          : `${sourceLabel} parsed. All mandatory details are ready — review and save.`,
    });
  };

  const handleParsePastedBiodata = () => {
    if (!pastedBiodata.trim()) {
      setStatusMsg({
        kind: 'err',
        text: isTa ? 'திருமண பயோடேட்டா அல்லது வாட்ஸ்அப் உரையை முதலில் ஒட்டவும்.' : 'Paste Matrimony or WhatsApp biodata text first.',
      });
      return;
    }
    const extracted = parseMatrimonyTextOffline(pastedBiodata);
    applyExtractedDetails(extracted, isTa ? 'பயோடேட்டா உரை' : 'Matrimony Biodata Text', 'template');
  };

  const processFile = async (file: File) => {
    setStatusMsg(null);

    if (file.name.toLowerCase().endsWith('.json') || file.type === 'application/json') {
      try {
        const text = await file.text();
        const data = JSON.parse(text) as Partial<BirthProfile> & { notes?: string };
        applyExtractedDetails(data, isTa ? 'JSON கோப்பு' : 'JSON file');
      } catch {
        setStatusMsg({
          kind: 'err',
          text: isTa ? 'செல்லுபடியாகாத JSON கோப்பு.' : 'Invalid JSON file format.',
        });
      }
      return;
    }

    setOcrLoading(true);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = String(reader.result || '');
          resolve(result.includes(',') ? result.split(',')[1] : result);
        };
        reader.onerror = () => reject(new Error(isTa ? 'கோப்பை படிக்க இயலவில்லை.' : 'Could not read file.'));
        reader.readAsDataURL(file);
      });

      const resp = await fetch('/api/jathagam/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileBase64: base64,
          mimeType: file.type || 'image/jpeg',
        }),
      });
      const json = await resp.json();
      if (!resp.ok) {
        throw new Error(json.error || (isTa ? 'ஜாதகம் படிக்க இயலவில்லை.' : 'Could not parse uploaded Jathagam.'));
      }

      const p = (json.parsed || {}) as Partial<BirthProfile> & { notes?: string };
      applyExtractedDetails(p, isTa ? 'ஜாதகம்' : 'Jathagam');
    } catch (err: unknown) {
      setStatusMsg({
        kind: 'err',
        text: err instanceof Error ? err.message : isTa ? 'பதிவேற்றம் தோல்வியடைந்தது.' : 'Upload parsing failed.',
      });
    } finally {
      setOcrLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void processFile(file);
  };

  // Interactive Katam buckets for Template mode
  const editorBuckets = new Map<number, Array<{ key: PlanetKey | 'lagna'; label: string; color: string; isOverride: boolean }>>();
  for (let i = 0; i < 12; i++) editorBuckets.set(i, []);
  if (liveChartPreview) {
    const items = [liveChartPreview.lagna, ...liveChartPreview.planets];
    for (const p of items) {
      const targetIdx = editorChartType === 'rasi' ? p.rasiIndex : p.navamsaIndex;
      const isOverride =
        editorChartType === 'rasi'
          ? customRasiOverrides[p.key] !== undefined
          : customNavamsaOverrides[p.key] !== undefined;
      editorBuckets.get(targetIdx)?.push({
        key: p.key,
        label: isTa ? PLANETS[p.key].shortTa : PLANETS[p.key].shortEn,
        color: PLANETS[p.key].color,
        isOverride,
      });
    }
  } else {
    for (const k of PLANET_TOOL_ORDER) {
      const ov = editorChartType === 'rasi' ? customRasiOverrides[k] : customNavamsaOverrides[k];
      if (ov !== undefined) {
        editorBuckets.get(ov)?.push({
          key: k,
          label: isTa ? PLANETS[k].shortTa : PLANETS[k].shortEn,
          color: PLANETS[k].color,
          isOverride: true,
        });
      }
    }
  }

  const handleEditorCellClick = (rIdx: number) => {
    if (editorChartType === 'rasi') {
      setCustomRasiOverrides((prev) => ({ ...prev, [selectedToolPlanet]: rIdx }));
    } else {
      setCustomNavamsaOverrides((prev) => ({ ...prev, [selectedToolPlanet]: rIdx }));
    }
  };

  const resetKatamOverrides = () => {
    setCustomRasiOverrides({});
    setCustomNavamsaOverrides({});
  };

  const activePreset = MATRIMONY_PRESETS.find((p) => p.id === matrimonyPreset) || MATRIMONY_PRESETS[0];
  const overrideCount = Object.keys(customRasiOverrides).length + Object.keys(customNavamsaOverrides).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#1B1A17]/60 backdrop-blur-xs no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="jathagam-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-3xl max-h-[92vh] bg-[#FAF9F6] border border-[#D3CCBE] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 sm:px-7 py-4 bg-white border-b border-[#E6E1D7] flex items-start justify-between gap-4 shrink-0">
          <div>
            <h2 id="jathagam-modal-title" className="font-display text-xl sm:text-2xl font-semibold text-[#1B1A17]">
              {isEditing
                ? isTa
                  ? `ஜாதக விவரங்களைத் திருத்து · ${editingProfile?.name || ''}`
                  : `Edit Birth & Matrimony Details · ${editingProfile?.name || ''}`
                : isTa
                ? 'ஜாதகம் பதிவேற்றம், படிவம் & திருமணப் படிவம்'
                : 'Upload Jathagam, Birth Form & Matrimony Template'}
            </h2>
            <p className="text-xs text-[#5C5850] mt-0.5">
              {isTa
                ? 'துல்லியமான கணிப்புக்கு * குறியிட்ட தகவல்கள் கட்டாயம்; திருமணப் படிவத்தில் கட்டங்களையும் திருத்தலாம்.'
                : 'Mandatory * birth details power ephemeris accuracy; use Matrimony Template to adjust Katam boxes interactively.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] rounded-lg flex items-center justify-center text-[#5C5850] hover:bg-[#F3F0EA] hover:text-[#1B1A17] transition-colors shrink-0"
            aria-label={isTa ? 'மூடு' : 'Close dialog'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 3-Tab Mode Switcher */}
        <div className="px-3 sm:px-7 pt-3 sm:pt-4 bg-[#FAF9F6] shrink-0">
          <div className="flex gap-1 p-1 bg-[#EFECE4] rounded-xl border border-[#E6E1D7] overflow-x-auto no-scrollbar">
            <button
              type="button"
              onClick={() => setMode('form')}
              className={`flex-1 min-h-[40px] px-2 sm:px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors whitespace-nowrap ${
                mode === 'form' ? 'bg-white text-[#1B1A17] shadow-xs' : 'text-[#5C5850] hover:text-[#1B1A17]'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{isTa ? 'பிறப்புப் படிவம்' : 'Birth Details'}</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('upload')}
              className={`flex-1 min-h-[40px] px-2 sm:px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors whitespace-nowrap ${
                mode === 'upload' ? 'bg-white text-[#1B1A17] shadow-xs' : 'text-[#5C5850] hover:text-[#1B1A17]'
              }`}
            >
              <FileUp className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{isTa ? 'ஜாதகம் பதிவேற்று' : 'Upload / Paste'}</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('template')}
              className={`flex-1 min-h-[40px] px-2 sm:px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors whitespace-nowrap ${
                mode === 'template' ? 'bg-white text-[#1B1A17] shadow-xs' : 'text-[#5C5850] hover:text-[#1B1A17]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{isTa ? 'திருமணப் படிவம்' : 'Matrimony Template'}</span>
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="px-5 sm:px-7 py-5 overflow-y-auto space-y-4">
          {statusMsg && (
            <div
              className={`px-4 py-3 rounded-xl border text-xs sm:text-sm flex items-start gap-2.5 ${
                statusMsg.kind === 'ok'
                  ? 'border-[#1F6B48]/30 bg-[#1F6B48]/[0.06] text-[#1F6B48]'
                  : 'border-[#9E2A2B]/30 bg-[#9E2A2B]/[0.06] text-[#9E2A2B]'
              }`}
            >
              {statusMsg.kind === 'ok' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{statusMsg.text}</span>
            </div>
          )}

          {mode === 'upload' ? (
            <div className="space-y-4">
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-2xl p-6 text-center transition-colors ${
                  dragging
                    ? 'border-[#9E2A2B] bg-[#9E2A2B]/[0.04]'
                    : 'border-[#D3CCBE] bg-white hover:border-[#9A6719]'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,application/pdf,application/json,.json"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void processFile(file);
                  }}
                  className="hidden"
                />

                {ocrLoading ? (
                  <div className="flex flex-col items-center gap-3 py-4">
                    <Loader2 className="w-8 h-8 text-[#9E2A2B] animate-spin" />
                    <p className="text-sm font-semibold text-[#1B1A17]">
                      {isTa ? 'ஜாதக விவரங்களை படிக்கிறது...' : 'Extracting birth details from Jathagam...'}
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2.5">
                    <div className="w-11 h-11 rounded-xl bg-[#F3F0EA] flex items-center justify-center text-[#9E2A2B]">
                      <FileUp className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm sm:text-base font-semibold text-[#1B1A17]">
                        {isTa
                          ? 'ஜாதகப் படம், PDF அல்லது JSON கோப்பை இங்கே விடவும்'
                          : 'Drop your Jathagam image, PDF, or JSON here'}
                      </p>
                      <p className="text-xs text-[#7B766C] mt-0.5">
                        JPG · PNG · WEBP · PDF · JSON
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-1 min-h-[40px] px-5 text-xs font-semibold bg-[#9E2A2B] text-white rounded-lg hover:bg-[#7D1E1F] transition-colors"
                    >
                      {isTa ? 'கோப்பை தேர்வு செய்க' : 'Choose File'}
                    </button>
                  </div>
                )}
              </div>

              {/* Paste Matrimony Biodata / WhatsApp Text Parser */}
              <div className="bg-white border border-[#E6E1D7] rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-[#1B1A17] inline-flex items-center gap-1.5">
                    <ClipboardPaste className="w-3.5 h-3.5 text-[#9A6719]" />
                    {isTa
                      ? 'திருமண பயோடேட்டா / வாட்ஸ்அப் ஜாதக உரையை ஒட்டவும்'
                      : 'Quick Paste Matrimony Biodata / WhatsApp Jathagam Text'}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setPastedBiodata(
                        'Name: Jamuna\nGender: Female\nDOB: 30-12-1989\nTOB: 05:55 AM\nPlace: Chennai\nGothram: Bharadwaja\nMatrimony ID: TM-904812\nDasa Balance: Sun Dasa 3y 2m 10d'
                      )
                    }
                    className="text-[11px] font-medium text-[#9A6719] hover:underline"
                  >
                    {isTa ? 'மாதிரி நிரப்பு' : 'Insert sample'}
                  </button>
                </div>
                <textarea
                  rows={4}
                  value={pastedBiodata}
                  onChange={(e) => setPastedBiodata(e.target.value)}
                  placeholder={
                    isTa
                      ? 'பெயர்: ...\nபிறந்த தேதி: 30-12-1989\nபிறந்த நேரம்: 05:55 AM\nஊர்: Chennai\nகோத்திரம்: ...'
                      : 'Paste TamilMatrimony / Kalyanamalai / WhatsApp text (Name, DOB, TOB, Place, Gothram, Dasa Balance)...'
                  }
                  className="w-full p-3 text-xs font-mono bg-[#FAF9F6] border border-[#D3CCBE] rounded-xl"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleParsePastedBiodata}
                    className="min-h-[38px] px-4 text-xs font-semibold bg-[#1B1A17] text-white rounded-lg hover:bg-[#33312C]"
                  >
                    {isTa ? 'உரையிலிருந்து நிரப்பு → திருமணப் படிவம்' : 'Extract Text → Open Matrimony Template'}
                  </button>
                </div>
              </div>
            </div>
          ) : mode === 'template' ? (
            <div className="space-y-5">
              {/* Matrimony Site Preset Picker */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#1B1A17]">
                  {isTa ? '1. திருமண இணையதள வடிவத்தைத் தேர்ந்தெடுக்கவும்' : '1. Choose Matrimony Site Jathagam Format'}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {MATRIMONY_PRESETS.map((pr) => {
                    const active = matrimonyPreset === pr.id;
                    return (
                      <button
                        type="button"
                        key={pr.id}
                        onClick={() => setMatrimonyPreset(pr.id)}
                        className={`p-3 rounded-xl border text-left transition-colors ${
                          active
                            ? 'bg-white border-[#9E2A2B] ring-1 ring-[#9E2A2B]/30'
                            : 'bg-white border-[#E6E1D7] hover:bg-[#F3F0EA]'
                        }`}
                      >
                        <p className="text-xs font-semibold text-[#1B1A17]">
                          {isTa ? pr.nameTa : pr.nameEn}
                        </p>
                        <p className="text-[11px] text-[#7B766C] mt-0.5">
                          {isTa ? pr.badgeTa : pr.badgeEn}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick Matrimony Metadata Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-white border border-[#E6E1D7] rounded-xl p-4">
                <div>
                  <label className="block text-[11px] font-semibold text-[#7B766C] mb-1">
                    {isTa ? 'கோத்திரம்' : 'Gothram'}
                  </label>
                  <input
                    type="text"
                    value={gothram}
                    onChange={(e) => setGothram(e.target.value)}
                    placeholder={isTa ? 'எ.கா: பாரத்வாஜ' : 'e.g. Bharadwaja'}
                    className="w-full min-h-[38px] px-2.5 text-xs bg-[#FAF9F6] border border-[#D3CCBE] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#7B766C] mb-1">
                    {isTa ? 'மேட்ரிமோனி ID' : 'Matrimony Ref ID'}
                  </label>
                  <input
                    type="text"
                    value={matrimonyRef}
                    onChange={(e) => setMatrimonyRef(e.target.value)}
                    placeholder="TM-1024 / KM-88"
                    className="w-full min-h-[38px] px-2.5 text-xs font-mono bg-[#FAF9F6] border border-[#D3CCBE] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#7B766C] mb-1">
                    {isTa ? 'தோஷ வகை' : 'Dosham Category'}
                  </label>
                  <select
                    value={doshamCategory}
                    onChange={(e) => setDoshamCategory(e.target.value as NonNullable<BirthProfile['doshamCategory']>)}
                    className="w-full min-h-[38px] px-2 text-xs bg-[#FAF9F6] border border-[#D3CCBE] rounded-lg"
                  >
                    <option value="auto">{isTa ? 'தானியங்கி கணிப்பு' : 'Auto Computed'}</option>
                    <option value="suddha">{isTa ? 'சுத்த ஜாதகம்' : 'Suddha Jathagam'}</option>
                    <option value="chevvai">{isTa ? 'செவ்வாய் தோஷம்' : 'Chevvai / Manglik'}</option>
                    <option value="rahu_ketu">{isTa ? 'ராகு–கேது தோஷம்' : 'Rahu–Ketu / Naga'}</option>
                    <option value="combined">{isTa ? 'இரண்டும் கலந்த' : 'Chevvai + Rahu–Ketu'}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#7B766C] mb-1">
                    {isTa ? 'பஞ்சாங்க முறை' : 'Ayanamsa'}
                  </label>
                  <select
                    value={ayanamsa}
                    onChange={(e) => setAyanamsa(e.target.value as AyanamsaSystem)}
                    className="w-full min-h-[38px] px-2 text-xs bg-[#FAF9F6] border border-[#D3CCBE] rounded-lg"
                  >
                    <option value="lahiri">{isTa ? 'திருக்கணிதம் (லஹரி)' : 'Thirukkanitha (Lahiri)'}</option>
                    <option value="vakya">{isTa ? 'தமிழ் வாக்கியம்' : 'Tamil Vakya'}</option>
                  </select>
                </div>
              </div>

              {/* Interactive 12-Box Rasi / Navamsa Katam Modifier */}
              <div className="bg-white border border-[#E6E1D7] rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[#1B1A17]">
                      {isTa
                        ? '2. கட்டங்களை நேரடியாகத் திருத்தவும் (கிரகம் தேர்வு → ராசிக் கட்டத்தில் சொடுக்கவும்)'
                        : '2. Interactive Rasi (D-1) & Navamsa (D-9) Katam Editor'}
                    </p>
                    <p className="text-[11px] text-[#7B766C]">
                      {overrideCount > 0
                        ? isTa
                          ? `${overrideCount} கிரக இடமாற்றம் செயலில் உள்ளது`
                          : `${overrideCount} custom Katam placement override(s) active`
                        : isTa
                        ? 'பிறப்பு நேரப்படி வானியல் கட்டம்'
                        : 'Using astronomical ephemeris positions (click any box below to override)'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex p-0.5 bg-[#EFECE4] rounded-lg border border-[#E6E1D7]">
                      <button
                        type="button"
                        onClick={() => setEditorChartType('rasi')}
                        className={`px-2.5 py-1 text-[11px] font-semibold rounded-md ${
                          editorChartType === 'rasi' ? 'bg-white text-[#1B1A17] shadow-xs' : 'text-[#5C5850]'
                        }`}
                      >
                        {isTa ? 'ராசி (D-1)' : 'Rasi (D-1)'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditorChartType('navamsa')}
                        className={`px-2.5 py-1 text-[11px] font-semibold rounded-md ${
                          editorChartType === 'navamsa' ? 'bg-white text-[#1B1A17] shadow-xs' : 'text-[#5C5850]'
                        }`}
                      >
                        {isTa ? 'நவாம்சம் (D-9)' : 'Navamsa (D-9)'}
                      </button>
                    </div>

                    {overrideCount > 0 && (
                      <button
                        type="button"
                        onClick={resetKatamOverrides}
                        className="px-2.5 py-1.5 text-[11px] font-semibold text-[#9E2A2B] border border-[#9E2A2B]/30 rounded-lg hover:bg-[#9E2A2B]/8 inline-flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" />
                        {isTa ? 'மீட்டமை' : 'Reset'}
                      </button>
                    )}
                  </div>
                </div>

                {/* Planet Palette */}
                <div className="flex flex-wrap gap-1.5">
                  {PLANET_TOOL_ORDER.map((pk) => {
                    const active = selectedToolPlanet === pk;
                    return (
                      <button
                        type="button"
                        key={pk}
                        onClick={() => setSelectedToolPlanet(pk)}
                        className={`px-2.5 py-1.5 text-[11px] font-semibold rounded-md border transition-colors ${
                          active
                            ? 'bg-[#9E2A2B] border-[#9E2A2B] text-white'
                            : 'bg-[#FAF9F6] border-[#D3CCBE] text-[#1B1A17] hover:bg-[#F3F0EA]'
                        }`}
                      >
                        {isTa ? PLANETS[pk].shortTa : `${PLANETS[pk].shortEn} (${PLANETS[pk].shortTa})`}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                  {/* Interactive 4x4 South Indian Grid */}
                  <div className="md:col-span-6">
                    <div className="grid grid-cols-4 grid-rows-4 aspect-square border-2 border-[#7A664C] bg-[#FFFEFC] max-w-[320px] mx-auto">
                      {SOUTH_INDIAN_GRID.map((cell, idx) => {
                        if (cell.rasiIndex === null) {
                          if (cell.row === 1 && cell.col === 1) {
                            return (
                              <div
                                key="center"
                                className="col-span-2 row-span-2 flex flex-col items-center justify-center border border-[#7A664C]/40 bg-[#FAF7F1] p-2 text-center"
                              >
                                <span className="text-sm font-bold text-[#9E2A2B]">
                                  {editorChartType === 'rasi' ? (isTa ? 'ராசி' : 'Rasi (D-1)') : isTa ? 'நவாம்சம்' : 'Navamsa (D-9)'}
                                </span>
                                <span className="text-[10px] text-[#7B766C] mt-0.5">
                                  {isTa ? 'சொடுக்கி வைக்கவும்' : `Tap box for ${PLANETS[selectedToolPlanet].shortEn}`}
                                </span>
                              </div>
                            );
                          }
                          return null;
                        }
                        const rIdx = cell.rasiIndex;
                        const items = editorBuckets.get(rIdx) || [];
                        return (
                          <button
                            type="button"
                            key={idx}
                            onClick={() => handleEditorCellClick(rIdx)}
                            className="border border-[#8E7B60]/60 p-1 flex flex-col justify-between text-left hover:bg-[#9E2A2B]/8 transition-colors bg-[#FFFEFC]"
                          >
                            <span className="text-[8px] text-[#7B766C] self-end">
                              {isTa ? RASIS[rIdx].ta.slice(0, 3) : RASIS[rIdx].en.slice(0, 3)}
                            </span>
                            <div className="flex flex-wrap gap-0.5 content-center flex-1">
                              {items.map((it) => (
                                <span
                                  key={it.key}
                                  className={`text-[10px] font-bold leading-tight ${it.isOverride ? 'underline decoration-[#9E2A2B]' : ''}`}
                                  style={{ color: it.color }}
                                >
                                  {it.label}
                                </span>
                              ))}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Matrimony Site Preview Card */}
                  <div className="md:col-span-6 bg-[#FAF7F1] border border-[#D3CCBE] rounded-xl p-4 space-y-2.5 text-xs">
                    <div className="border-b border-[#E6E1D7] pb-2 flex items-center justify-between gap-2">
                      <span className="font-semibold" style={{ color: activePreset.accent }}>
                        {isTa ? activePreset.nameTa : activePreset.nameEn}
                      </span>
                      {matrimonyRef && (
                        <span className="font-mono text-[10px] text-[#7B766C]">#{matrimonyRef}</span>
                      )}
                    </div>
                    <div className="space-y-1.5 text-[#1B1A17]">
                      <p>
                        <strong className="text-[#7B766C]">{isTa ? 'பெயர்:' : 'Name:'}</strong>{' '}
                        {name || (isTa ? 'பிறப்புப் படிவத்தில் இடவும்' : 'Enter in Birth Details tab')}
                        {gender ? ` · ${gender.toUpperCase()}` : ''}
                      </p>
                      <p className="font-mono text-[11px]">
                        <strong className="font-sans text-[#7B766C]">{isTa ? 'பிறப்பு:' : 'Birth:'}</strong>{' '}
                        {dob || '—'} · {tob ? format12HourPreview(tob) : '—'} · {placeMode === 'custom' ? customPlace || '—' : cityName}
                      </p>
                      <p>
                        <strong className="text-[#7B766C]">{isTa ? 'கோத்திரம்:' : 'Gothram:'}</strong>{' '}
                        {gothram || (isTa ? 'குறிப்பிடவில்லை' : 'Not specified')}
                      </p>
                      {liveChartPreview ? (
                        <>
                          <p>
                            <strong className="text-[#7B766C]">{isTa ? 'ராசி & நட்சத்திரம்:' : 'Rasi & Star:'}</strong>{' '}
                            {isTa
                              ? `${RASIS[liveChartPreview.moonRasiIndex].ta} · ${NAKSHATRAS[liveChartPreview.moonNakshatraIndex].ta} (P${liveChartPreview.moonPada})`
                              : `${RASIS[liveChartPreview.moonRasiIndex].en} · ${NAKSHATRAS[liveChartPreview.moonNakshatraIndex].en} (Pada ${liveChartPreview.moonPada})`}
                          </p>
                          <p>
                            <strong className="text-[#7B766C]">{isTa ? 'லக்னம்:' : 'Lagna:'}</strong>{' '}
                            {isTa ? RASIS[liveChartPreview.lagna.rasiIndex].ta : RASIS[liveChartPreview.lagna.rasiIndex].en}
                          </p>
                          <p>
                            <strong className="text-[#7B766C]">{isTa ? 'திசை இருப்பு:' : 'Dasa Balance:'}</strong>{' '}
                            <span className="font-mono">
                              {PLANETS[liveChartPreview.dasaBalance.lord].shortEn} {liveChartPreview.dasaBalance.years}y{' '}
                              {liveChartPreview.dasaBalance.months}m {liveChartPreview.dasaBalance.days}d
                            </span>
                          </p>
                          <p>
                            <strong className="text-[#7B766C]">{isTa ? 'தோஷ நிலை:' : 'Dosham Status:'}</strong>{' '}
                            {doshamCategory === 'auto'
                              ? liveChartPreview.chevvaiDosham.hasDosham
                                ? isTa ? 'செவ்வாய் தோஷம்' : 'Chevvai Dosham'
                                : liveChartPreview.nagaDosham.hasDosham
                                ? isTa ? 'நாக தோஷம்' : 'Rahu-Ketu Dosham'
                                : isTa ? 'சுத்த ஜாதகம்' : 'Suddha Jathagam'
                              : doshamCategory.toUpperCase()}
                          </p>
                        </>
                      ) : (
                        <p className="text-[11px] text-[#9E2A2B]">
                          {isTa
                            ? 'முழுப் பலன் காண பிறப்பு தேதி & நேரத்தை பிறப்புப் படிவத்தில் நிரப்பவும்.'
                            : 'Complete DOB & TOB in Birth Details to preview full Star, Dasa & Dosham.'}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <form id="mandatory-birth-form" onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="m-name" className="block text-xs font-semibold text-[#1B1A17] mb-1">
                    {isTa ? 'முழுப் பெயர்' : 'Full Name'} <span className="text-[#9E2A2B]">*</span>
                  </label>
                  <input
                    id="m-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder={isTa ? 'எ.கா: அருண் குமார்' : 'e.g. Arun Kumar'}
                    className={`w-full min-h-[44px] px-3 text-sm bg-white border rounded-lg ${
                      errors.name ? 'border-[#9E2A2B] ring-1 ring-[#9E2A2B]/30' : 'border-[#D3CCBE]'
                    }`}
                  />
                  {errors.name && <p className="mt-1 text-[11px] font-medium text-[#9E2A2B]">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="m-gender" className="block text-xs font-semibold text-[#1B1A17] mb-1">
                    {isTa ? 'பாலினம்' : 'Gender'} <span className="text-[#9E2A2B]">*</span>
                  </label>
                  <select
                    id="m-gender"
                    required
                    value={gender}
                    onChange={(e) => {
                      setGender(e.target.value as 'male' | 'female' | 'other' | '');
                      if (errors.gender) setErrors((prev) => ({ ...prev, gender: undefined }));
                    }}
                    className={`w-full min-h-[44px] px-3 text-sm bg-white border rounded-lg ${
                      errors.gender ? 'border-[#9E2A2B] ring-1 ring-[#9E2A2B]/30' : 'border-[#D3CCBE]'
                    }`}
                  >
                    <option value="">{isTa ? 'தேர்வு செய்க...' : 'Select gender...'}</option>
                    <option value="male">{isTa ? 'ஆண்' : 'Male'}</option>
                    <option value="female">{isTa ? 'பெண்' : 'Female'}</option>
                    <option value="other">{isTa ? 'மற்றவை' : 'Other'}</option>
                  </select>
                  {errors.gender && <p className="mt-1 text-[11px] font-medium text-[#9E2A2B]">{errors.gender}</p>}
                </div>

                <div>
                  <label htmlFor="m-rel" className="block text-xs font-semibold text-[#5C5850] mb-1">
                    {isTa ? 'உறவு முறை (விருப்பம்)' : 'Relationship (optional)'}
                  </label>
                  <input
                    id="m-rel"
                    type="text"
                    value={relationship}
                    onChange={(e) => setRelationship(e.target.value)}
                    placeholder={isTa ? 'தன் / மனைவி / மகன் / மகள்' : 'Self, Spouse, Child, Parent...'}
                    className="w-full min-h-[44px] px-3 text-sm bg-white border border-[#D3CCBE] rounded-lg"
                  />
                </div>

                <div>
                  <label htmlFor="m-dob" className="block text-xs font-semibold text-[#1B1A17] mb-1">
                    {isTa ? 'பிறந்த தேதி' : 'Date of Birth'} <span className="text-[#9E2A2B]">*</span>
                  </label>
                  <input
                    id="m-dob"
                    type="date"
                    required
                    value={dob}
                    onChange={(e) => {
                      setDob(e.target.value);
                      if (errors.dob) setErrors((prev) => ({ ...prev, dob: undefined }));
                    }}
                    className={`w-full min-h-[44px] px-3 text-sm font-mono tabular-nums bg-white border rounded-lg ${
                      errors.dob ? 'border-[#9E2A2B] ring-1 ring-[#9E2A2B]/30' : 'border-[#D3CCBE]'
                    }`}
                  />
                  {errors.dob && <p className="mt-1 text-[11px] font-medium text-[#9E2A2B]">{errors.dob}</p>}
                </div>

                <div>
                  <label htmlFor="m-tob" className="block text-xs font-semibold text-[#1B1A17] mb-1">
                    {isTa ? 'பிறந்த நேரம் (HH:MM:SS)' : 'Exact Time of Birth (24h)'}{' '}
                    <span className="text-[#9E2A2B]">*</span>
                  </label>
                  <input
                    id="m-tob"
                    type="time"
                    step="1"
                    required
                    value={tob}
                    onChange={(e) => {
                      setTob(e.target.value);
                      if (errors.tob) setErrors((prev) => ({ ...prev, tob: undefined }));
                    }}
                    className={`w-full min-h-[44px] px-3 text-sm font-mono tabular-nums bg-white border rounded-lg ${
                      errors.tob ? 'border-[#9E2A2B] ring-1 ring-[#9E2A2B]/30' : 'border-[#D3CCBE]'
                    }`}
                  />
                  {errors.tob ? (
                    <p className="mt-1 text-[11px] font-medium text-[#9E2A2B]">{errors.tob}</p>
                  ) : time12 ? (
                    <p className="mt-1 text-[11px] font-mono tabular-nums text-[#7B766C]">
                      {isTa ? 'நேரக் காட்சி:' : '12-hour:'} {time12}
                    </p>
                  ) : null}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="m-place" className="block text-xs font-semibold text-[#1B1A17] mb-1 inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#9A6719]" />
                    {isTa ? 'பிறந்த இடம்' : 'Place of Birth'} <span className="text-[#9E2A2B]">*</span>
                  </label>
                  <select
                    id="m-place"
                    value={placeMode === 'custom' ? '__custom__' : cityName}
                    onChange={(e) => handleCitySelect(e.target.value)}
                    className="w-full min-h-[44px] px-3 text-sm bg-white border border-[#D3CCBE] rounded-lg"
                  >
                    {CITIES.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}, {c.region}
                      </option>
                    ))}
                    <option value="__custom__">
                      {isTa ? 'வேறு ஊர் / நகரம் (தனிப்பட்ட)' : 'Other city / custom place...'}
                    </option>
                  </select>
                  {placeMode === 'custom' && (
                    <input
                      type="text"
                      required
                      value={customPlace}
                      onChange={(e) => {
                        setCustomPlace(e.target.value);
                        if (errors.place) setErrors((prev) => ({ ...prev, place: undefined }));
                      }}
                      placeholder={isTa ? 'ஊர் மற்றும் நாட்டை உள்ளிடவும்' : 'Enter city, state & country'}
                      className={`mt-2 w-full min-h-[44px] px-3 text-sm bg-white border rounded-lg ${
                        errors.place ? 'border-[#9E2A2B] ring-1 ring-[#9E2A2B]/30' : 'border-[#D3CCBE]'
                      }`}
                    />
                  )}
                  {errors.place && <p className="mt-1 text-[11px] font-medium text-[#9E2A2B]">{errors.place}</p>}
                </div>

                <div>
                  <label htmlFor="m-lat" className="block text-xs font-semibold text-[#1B1A17] mb-1">
                    {isTa ? 'அட்சரேகை (Latitude)' : 'Latitude'} <span className="text-[#9E2A2B]">*</span>
                  </label>
                  <input
                    id="m-lat"
                    type="number"
                    step="0.0001"
                    required
                    value={lat}
                    onChange={(e) => {
                      setLat(e.target.value);
                      if (errors.lat) setErrors((prev) => ({ ...prev, lat: undefined }));
                    }}
                    className={`w-full min-h-[44px] px-3 text-sm font-mono tabular-nums bg-white border rounded-lg ${
                      errors.lat ? 'border-[#9E2A2B]' : 'border-[#D3CCBE]'
                    }`}
                  />
                  {errors.lat && <p className="mt-1 text-[11px] font-medium text-[#9E2A2B]">{errors.lat}</p>}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="m-lon" className="block text-xs font-semibold text-[#1B1A17] mb-1">
                      {isTa ? 'தீர்க்கரேகை' : 'Longitude'} <span className="text-[#9E2A2B]">*</span>
                    </label>
                    <input
                      id="m-lon"
                      type="number"
                      step="0.0001"
                      required
                      value={lon}
                      onChange={(e) => {
                        setLon(e.target.value);
                        if (errors.lon) setErrors((prev) => ({ ...prev, lon: undefined }));
                      }}
                      className={`w-full min-h-[44px] px-2.5 text-sm font-mono tabular-nums bg-white border rounded-lg ${
                        errors.lon ? 'border-[#9E2A2B]' : 'border-[#D3CCBE]'
                      }`}
                    />
                    {errors.lon && <p className="mt-1 text-[11px] font-medium text-[#9E2A2B]">{errors.lon}</p>}
                  </div>
                  <div>
                    <label htmlFor="m-tz" className="block text-xs font-semibold text-[#1B1A17] mb-1">
                      {isTa ? 'UTC ±' : 'UTC Offset'} <span className="text-[#9E2A2B]">*</span>
                    </label>
                    <input
                      id="m-tz"
                      type="number"
                      step="0.5"
                      required
                      value={tzOffset}
                      onChange={(e) => {
                        setTzOffset(e.target.value);
                        if (errors.tzOffset) setErrors((prev) => ({ ...prev, tzOffset: undefined }));
                      }}
                      className={`w-full min-h-[44px] px-2.5 text-sm font-mono tabular-nums bg-white border rounded-lg ${
                        errors.tzOffset ? 'border-[#9E2A2B]' : 'border-[#D3CCBE]'
                      }`}
                    />
                    {errors.tzOffset && <p className="mt-1 text-[11px] font-medium text-[#9E2A2B]">{errors.tzOffset}</p>}
                  </div>
                </div>

                {/* Optional Matrimony Fields */}
                <div>
                  <label htmlFor="m-gothram" className="block text-xs font-semibold text-[#5C5850] mb-1">
                    {isTa ? 'கோத்திரம் (விருப்பம்)' : 'Gothram (Matrimony optional)'}
                  </label>
                  <input
                    id="m-gothram"
                    type="text"
                    value={gothram}
                    onChange={(e) => setGothram(e.target.value)}
                    placeholder={isTa ? 'எ.கா: காஷ்யப / பாரத்வாஜ' : 'e.g. Kashyapa, Bharadwaja'}
                    className="w-full min-h-[44px] px-3 text-sm bg-white border border-[#D3CCBE] rounded-lg"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="m-matref" className="block text-xs font-semibold text-[#5C5850] mb-1">
                      {isTa ? 'மேட்ரிமோனி ID' : 'Matrimony ID'}
                    </label>
                    <input
                      id="m-matref"
                      type="text"
                      value={matrimonyRef}
                      onChange={(e) => setMatrimonyRef(e.target.value)}
                      placeholder="TM-12345"
                      className="w-full min-h-[44px] px-2.5 text-sm font-mono bg-white border border-[#D3CCBE] rounded-lg"
                    />
                  </div>
                  <div>
                    <label htmlFor="m-ayan" className="block text-xs font-semibold text-[#5C5850] mb-1">
                      {isTa ? 'பஞ்சாங்கம்' : 'Ayanamsa'}
                    </label>
                    <select
                      id="m-ayan"
                      value={ayanamsa}
                      onChange={(e) => setAyanamsa(e.target.value as AyanamsaSystem)}
                      className="w-full min-h-[44px] px-2 text-xs bg-white border border-[#D3CCBE] rounded-lg"
                    >
                      <option value="lahiri">{isTa ? 'திருக்கணிதம்' : 'Lahiri'}</option>
                      <option value="vakya">{isTa ? 'வாக்கியம்' : 'Vakya'}</option>
                    </select>
                  </div>
                </div>
              </div>

              {liveChartPreview && (
                <div className="bg-[#1B1A17] text-white rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#F3C97A] shrink-0" />
                    <span className="font-semibold">
                      {isTa ? 'நேரடி கணிப்பு சரிபார்ப்பு:' : 'Live Chart Verification:'}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 font-mono tabular-nums">
                    <span>
                      {isTa ? 'ராசி: ' : 'Rasi: '}
                      <strong className="text-[#F3C97A]">
                        {isTa ? RASIS[liveChartPreview.moonRasiIndex].ta : `${RASIS[liveChartPreview.moonRasiIndex].en} (${RASIS[liveChartPreview.moonRasiIndex].sanskrit})`}
                      </strong>
                    </span>
                    <span>·</span>
                    <span>
                      {isTa ? 'நட்சத்திரம்: ' : 'Star: '}
                      <strong>
                        {isTa ? NAKSHATRAS[liveChartPreview.moonNakshatraIndex].ta : NAKSHATRAS[liveChartPreview.moonNakshatraIndex].en} · P{liveChartPreview.moonPada}
                      </strong>
                    </span>
                    <span>·</span>
                    <span>
                      {isTa ? 'லக்னம்: ' : 'Lagna: '}
                      <strong>{isTa ? RASIS[liveChartPreview.lagna.rasiIndex].ta : RASIS[liveChartPreview.lagna.rasiIndex].en}</strong>
                    </span>
                  </div>
                </div>
              )}

              {uploadedNote && (
                <div className="bg-[#FAF7F1] border border-[#E6E1D7] rounded-xl p-3 text-xs text-[#5C5850]">
                  <span className="font-semibold text-[#9A6719]">
                    {isTa ? 'ஜாதகக் குறிப்பு: ' : 'Parsed Jathagam note: '}
                  </span>
                  {uploadedNote}
                </div>
              )}
            </form>
          )}
        </div>

        {/* Sticky Footer */}
        <div className="px-4 sm:px-7 py-3 sm:py-4 bg-white border-t border-[#E6E1D7] flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] sm:min-h-[44px] px-3 text-xs sm:text-sm font-medium text-[#5C5850] hover:text-[#1B1A17] transition-colors whitespace-nowrap"
          >
            {isTa ? 'ரத்து செய்' : 'Cancel'}
          </button>

          {mode === 'upload' ? (
            <div className="flex flex-wrap items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={() => setMode('template')}
                className="min-h-[40px] sm:min-h-[44px] px-3.5 sm:px-4 text-xs sm:text-sm font-semibold border border-[#D3CCBE] bg-white text-[#1B1A17] rounded-lg hover:bg-[#F3F0EA] transition-colors whitespace-nowrap"
              >
                {isTa ? 'திருமணப் படிவம் →' : 'Matrimony Template →'}
              </button>
              <button
                type="button"
                onClick={() => setMode('form')}
                className="min-h-[40px] sm:min-h-[44px] px-4 sm:px-5 text-xs sm:text-sm font-semibold bg-[#1B1A17] text-white rounded-lg hover:bg-[#33312C] transition-colors whitespace-nowrap"
              >
                {isTa ? 'கைமுறையாக நிரப்ப →' : 'Fill Form →'}
              </button>
            </div>
          ) : mode === 'template' ? (
            <div className="flex flex-wrap items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={() => setMode('form')}
                className="min-h-[40px] sm:min-h-[44px] px-3.5 sm:px-4 text-xs sm:text-sm font-semibold border border-[#D3CCBE] bg-white text-[#1B1A17] rounded-lg hover:bg-[#F3F0EA] transition-colors whitespace-nowrap"
              >
                {isTa ? '← பிறப்பு விவரம்' : '← Edit Birth Info'}
              </button>
              <button
                type="button"
                onClick={handleSaveCommit}
                className="min-h-[40px] sm:min-h-[44px] px-4 sm:px-5 text-xs sm:text-sm font-semibold bg-[#9E2A2B] text-white rounded-lg hover:bg-[#7D1E1F] transition-colors whitespace-nowrap"
              >
                {isEditing
                  ? isTa ? 'திருமண ஜாதகம் சேமி' : 'Save Matrimony Profile'
                  : isTa ? 'கணித்து சேமி' : 'Calculate & Save Chart'}
              </button>
            </div>
          ) : (
            <button
              type="submit"
              form="mandatory-birth-form"
              className="min-h-[40px] sm:min-h-[44px] px-5 sm:px-6 text-xs sm:text-sm font-semibold bg-[#9E2A2B] text-white rounded-lg hover:bg-[#7D1E1F] transition-colors whitespace-nowrap ml-auto"
            >
              {isEditing
                ? isTa ? 'மாற்றங்களைச் சேமி' : 'Save Changes'
                : isTa ? 'ஜாதகம் கணித்து சேமி' : 'Calculate & Save Chart'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
