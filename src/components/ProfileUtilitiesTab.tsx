import { useMemo, useState } from 'react';
import { Compass, ExternalLink, Search } from 'lucide-react';
import { NAKSHATRAS } from '../data/constants';
import {
  BABY_NAMES,
  KANAVU_PALAN,
  MANAIYADI_TABLE,
  NAVAGRAHA_TEMPLES,
  PALLI_PALAN,
} from '../data/cultural';
import type { FontScale, Language } from '../types/astro';

interface ProfileUtilitiesTabProps {
  lang: Language;
  onChangeLang: (l: Language) => void;
  fontScale: FontScale;
  onChangeFontScale: (s: FontScale) => void;
}

const CHALDEAN_MAP: Record<string, number> = {
  A: 1, I: 1, J: 1, Q: 1, Y: 1,
  B: 2, K: 2, R: 2,
  C: 3, G: 3, L: 3, S: 3,
  D: 4, M: 4, T: 4,
  E: 5, H: 5, N: 5, X: 5,
  U: 6, V: 6, W: 6,
  O: 7, Z: 7,
  F: 8, P: 8,
};

function calcNumerology(input: string): { chaldean: number; root: number } {
  const letters = input.toUpperCase().replace(/[^A-Z]/g, '');
  let sum = 0;
  for (const ch of letters) sum += CHALDEAN_MAP[ch] || 0;
  let root = sum;
  while (root > 9) {
    root = String(root)
      .split('')
      .reduce((a, b) => a + Number(b), 0);
  }
  return { chaldean: sum, root };
}

export function ProfileUtilitiesTab({
  lang,
  onChangeLang,
  fontScale,
  onChangeFontScale,
}: ProfileUtilitiesTabProps) {
  const [section, setSection] = useState<'names' | 'vastu' | 'omens' | 'temples'>('names');

  // Baby Naming state
  const [selectedStar, setSelectedStar] = useState(0);
  const [selectedPada, setSelectedPada] = useState(1);
  const [genderFilter, setGenderFilter] = useState<'all' | 'boy' | 'girl'>('all');
  const [customNameCheck, setCustomNameCheck] = useState('');

  // Manaiyadi & Vastu state
  const [lengthFt, setLengthFt] = useState(32);
  const [breadthFt, setBreadthFt] = useState(20);
  const [heading, setHeading] = useState(0);

  // Omens state
  const [palliGender, setPalliGender] = useState<'male' | 'female'>('male');
  const [dreamQuery, setDreamQuery] = useState('');

  const syllable = NAKSHATRAS[selectedStar].syllables[selectedPada - 1];
  const syllableTa = NAKSHATRAS[selectedStar].syllablesTa[selectedPada - 1];

  const matchingNames = useMemo(() => {
    const prefix = syllable.toLowerCase().slice(0, 1);
    return BABY_NAMES.filter(
      (n) =>
        (genderFilter === 'all' || n.gender === genderFilter) &&
        (n.syllablePrefix.toLowerCase().startsWith(prefix) || n.name.toLowerCase().startsWith(prefix))
    );
  }, [syllable, genderFilter]);

  const numResult = useMemo(
    () => (customNameCheck.trim() ? calcNumerology(customNameCheck) : null),
    [customNameCheck]
  );

  const lengthInfo = MANAIYADI_TABLE[lengthFt] || null;
  const breadthInfo = MANAIYADI_TABLE[breadthFt] || null;

  const filteredDreams = KANAVU_PALAN.filter(
    (d) =>
      !dreamQuery.trim() ||
      d.keywordEn.toLowerCase().includes(dreamQuery.toLowerCase()) ||
      d.keywordTa.includes(dreamQuery) ||
      d.meaningEn.toLowerCase().includes(dreamQuery.toLowerCase())
  );

  const cardinalLabel =
    heading < 22.5 || heading >= 337.5
      ? lang === 'ta'
        ? 'வடக்கு (குபேரன்)'
        : 'North (Kubera · Wealth)'
      : heading < 67.5
      ? lang === 'ta'
        ? 'வடகிழக்கு (ஈசான்யம்)'
        : 'North-East (Eeshanya · Puja)'
      : heading < 112.5
      ? lang === 'ta'
        ? 'கிழக்கு (இந்திரன்)'
        : 'East (Sunrise · Entrance)'
      : heading < 157.5
      ? lang === 'ta'
        ? 'தென்கிழக்கு (அக்னி)'
        : 'South-East (Agni · Kitchen)'
      : heading < 202.5
      ? lang === 'ta'
        ? 'தெற்கு (யமன்)'
        : 'South (Strength & Storage)'
      : heading < 247.5
      ? lang === 'ta'
        ? 'தென்மேற்கு (நிருதி)'
        : 'South-West (Master Bedroom)'
      : heading < 292.5
      ? lang === 'ta'
        ? 'மேற்கு (வருணன்)'
        : 'West (Dining & Study)'
      : lang === 'ta'
      ? 'வடமேற்கு (வாயு)'
      : 'North-West (Vayu · Guest)';

  return (
    <div className="space-y-8 pb-10">
      {/* Preferences Panel (Language + Elder Font Scaling) */}
      <section className="bg-white border border-[#E6E1D7] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#1B1A17]">
            {lang === 'ta' ? 'சுயவிவரம் & தமிழ் பயன்பாடுகள்' : 'Profile & Tamil Cultural Utilities'}
          </h1>
          <p className="text-sm text-[#5C5850] mt-1">
            {lang === 'ta'
              ? 'மொழி, எழுத்து அளவு மற்றும் பாரம்பரிய தமிழ் கருவிகள்.'
              : 'Accessibility settings, naming syllables, Vastu compass, omens, and Navagraha temples.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-0.5 p-1 bg-[#F3F0EA] rounded-lg border border-[#E6E1D7]">
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md ${
                lang === 'en' ? 'bg-white text-[#1B1A17] shadow-sm' : 'text-[#5C5850]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('ta')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md ${
                lang === 'ta' ? 'bg-white text-[#1B1A17] shadow-sm' : 'text-[#5C5850]'
              }`}
            >
              தமிழ்
            </button>
          </div>

          <div className="flex items-center gap-0.5 p-1 bg-[#F3F0EA] rounded-lg border border-[#E6E1D7]" aria-label="Font size for elders">
            {([
              ['md', 'A'],
              ['lg', 'A+'],
              ['xl', 'A++'],
            ] as const).map(([s, label]) => (
              <button
                type="button"
                key={s}
                onClick={() => onChangeFontScale(s)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md min-w-[40px] ${
                  fontScale === s ? 'bg-white text-[#1B1A17] shadow-sm' : 'text-[#5C5850]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Utility Section Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {([
          ['names', 'Baby Names & Numerology', 'குழந்தை பெயர்கள்'],
          ['vastu', 'Manaiyadi & Vastu', 'மனையடி & வாஸ்து'],
          ['omens', 'Palli & Kanavu Palan', 'பல்லி & கனவு பலன்'],
          ['temples', 'Navagraha Temples', 'நவக்கிரக கோயில்கள்'],
        ] as const).map(([key, en, ta]) => (
          <button
            type="button"
            key={key}
            onClick={() => setSection(key)}
            className={`px-4 py-2.5 text-xs font-medium rounded-lg whitespace-nowrap min-h-[42px] ${
              section === key
                ? 'bg-[#9E2A2B] text-white'
                : 'bg-white border border-[#E6E1D7] text-[#5C5850]'
            }`}
          >
            {lang === 'ta' ? ta : en}
          </button>
        ))}
      </div>

      {/* 1. Baby Naming & Numerology */}
      {section === 'names' && (
        <section className="space-y-6">
          <div className="bg-white border border-[#E6E1D7] rounded-2xl p-6 grid grid-cols-1 md:grid-cols-12 gap-5">
            <div className="md:col-span-4">
              <label className="block text-xs font-medium text-[#5C5850] mb-1">
                {lang === 'ta' ? 'நட்சத்திரம்' : 'Janma Nakshatra'}
              </label>
              <select
                value={selectedStar}
                onChange={(e) => setSelectedStar(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 text-sm border border-[#D3CCBE] rounded-lg bg-[#FAF9F6]"
              >
                {NAKSHATRAS.map((n) => (
                  <option key={n.index} value={n.index}>
                    {lang === 'ta' ? n.ta : n.en}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-[#5C5850] mb-1">
                {lang === 'ta' ? 'பாதம்' : 'Pada'}
              </label>
              <select
                value={selectedPada}
                onChange={(e) => setSelectedPada(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 text-sm border border-[#D3CCBE] rounded-lg bg-[#FAF9F6]"
              >
                {[1, 2, 3, 4].map((p) => (
                  <option key={p} value={p}>
                    {lang === 'ta' ? `பாதம் ${p}` : `Pada ${p}`}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-[#5C5850] mb-1">
                {lang === 'ta' ? 'பாலினம்' : 'Gender'}
              </label>
              <select
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value as 'all' | 'boy' | 'girl')}
                className="w-full min-h-[44px] px-3 text-sm border border-[#D3CCBE] rounded-lg bg-[#FAF9F6]"
              >
                <option value="all">{lang === 'ta' ? 'அனைத்தும்' : 'All'}</option>
                <option value="boy">{lang === 'ta' ? 'ஆண்' : 'Boy'}</option>
                <option value="girl">{lang === 'ta' ? 'பெண்' : 'Girl'}</option>
              </select>
            </div>
            <div className="md:col-span-4 bg-[#FAF7F1] border border-[#E6E1D7] rounded-xl px-4 py-2.5 flex flex-col justify-center">
              <span className="text-[11px] text-[#7B766C]">
                {lang === 'ta' ? 'பரிந்துரைக்கப்படும் முதல் எழுத்து' : 'Recommended Starting Syllable'}
              </span>
              <span className="font-display text-2xl font-semibold text-[#9E2A2B]">
                {syllable} · {syllableTa}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {matchingNames.map((entry) => {
              const num = calcNumerology(entry.name);
              return (
                <div key={entry.name} className="bg-white border border-[#E6E1D7] rounded-xl p-5">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="text-lg font-semibold text-[#1B1A17]">
                      {lang === 'ta' ? entry.tamil : entry.name}
                    </p>
                    <span className="font-mono tabular-nums text-xs text-[#9A6719]">
                      #{num.chaldean} ({num.root})
                    </span>
                  </div>
                  <p className="text-xs text-[#7B766C] mt-0.5">
                    {lang === 'ta' ? entry.name : entry.tamil} · {entry.gender === 'boy' ? (lang === 'ta' ? 'ஆண்' : 'Boy') : lang === 'ta' ? 'பெண்' : 'Girl'}
                  </p>
                  <p className="text-sm text-[#5C5850] mt-2">
                    {lang === 'ta' ? entry.meaningTa : entry.meaningEn}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Custom Chaldean Numerology Checker */}
          <div className="bg-white border border-[#E6E1D7] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="flex-1">
              <label className="block text-xs font-medium text-[#5C5850] mb-1">
                {lang === 'ta' ? 'உங்கள் பெயருக்கான எண்கணித (Chaldean) சரிபார்ப்பு' : 'Check Chaldean Numerology for any Name'}
              </label>
              <input
                type="text"
                value={customNameCheck}
                onChange={(e) => setCustomNameCheck(e.target.value)}
                placeholder="Type English spelling e.g. Aarav"
                className="w-full min-h-[44px] px-3 text-sm border border-[#D3CCBE] rounded-lg bg-[#FAF9F6]"
              />
            </div>
            {numResult && (
              <div className="bg-[#FAF7F1] border border-[#E6E1D7] rounded-xl px-5 py-2.5 text-sm">
                <span className="text-[#7B766C] mr-2">Compound:</span>
                <span className="font-mono tabular-nums font-semibold text-[#1B1A17] mr-4">{numResult.chaldean}</span>
                <span className="text-[#7B766C] mr-2">Root:</span>
                <span className="font-mono tabular-nums font-semibold text-[#9E2A2B]">{numResult.root}</span>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 2. Manaiyadi Sasthiram & Interactive Vastu Compass */}
      {section === 'vastu' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white border border-[#E6E1D7] rounded-2xl p-6 sm:p-8 flex flex-col items-center space-y-5">
            <div className="text-center">
              <h2 className="font-display text-xl font-semibold text-[#1B1A17] inline-flex items-center gap-2">
                <Compass className="w-5 h-5 text-[#9A6719]" />
                {lang === 'ta' ? 'வாஸ்து திசைகாட்டி' : 'Interactive Vastu Compass'}
              </h2>
              <p className="text-xs text-[#5C5850] mt-1">{cardinalLabel}</p>
            </div>

            <div className="relative w-56 h-56">
              <svg
                viewBox="0 0 220 220"
                className="w-full h-full transition-transform duration-150"
                style={{ transform: `rotate(${-heading}deg)` }}
              >
                <circle cx="110" cy="110" r="102" fill="#FAF7F1" stroke="#D3CCBE" strokeWidth="2" />
                <circle cx="110" cy="110" r="72" fill="none" stroke="#E6E1D7" strokeWidth="1" strokeDasharray="4 4" />
                <line x1="110" y1="12" x2="110" y2="208" stroke="#E6E1D7" strokeWidth="1" />
                <line x1="12" y1="110" x2="208" y2="110" stroke="#E6E1D7" strokeWidth="1" />
                <text x="110" y="28" textAnchor="middle" fontSize="13" fontWeight="700" fill="#9E2A2B">N</text>
                <text x="110" y="200" textAnchor="middle" fontSize="12" fontWeight="600" fill="#5C5850">S</text>
                <text x="196" y="114" textAnchor="middle" fontSize="12" fontWeight="600" fill="#5C5850">E</text>
                <text x="24" y="114" textAnchor="middle" fontSize="12" fontWeight="600" fill="#5C5850">W</text>
                <text x="166" y="54" textAnchor="middle" fontSize="10" fill="#1F6B48">NE</text>
                <text x="166" y="172" textAnchor="middle" fontSize="10" fill="#9A6719">SE</text>
                <text x="54" y="172" textAnchor="middle" fontSize="10" fill="#5C5850">SW</text>
                <text x="54" y="54" textAnchor="middle" fontSize="10" fill="#5C5850">NW</text>
                <polygon points="110,48 118,110 110,124 102,110" fill="#9E2A2B" />
                <polygon points="110,172 118,110 110,124 102,110" fill="#D3CCBE" />
              </svg>
            </div>

            <div className="w-full max-w-xs space-y-1">
              <div className="flex justify-between text-xs font-mono tabular-nums text-[#5C5850]">
                <span>0°</span>
                <span className="font-semibold text-[#1B1A17]">{heading}°</span>
                <span>359°</span>
              </div>
              <input
                type="range"
                min={0}
                max={359}
                value={heading}
                onChange={(e) => setHeading(Number(e.target.value))}
                className="w-full accent-[#9E2A2B]"
              />
            </div>
          </div>

          <div className="lg:col-span-6 bg-white border border-[#E6E1D7] rounded-2xl p-6 sm:p-8 space-y-5">
            <h2 className="font-display text-xl font-semibold text-[#1B1A17]">
              {lang === 'ta' ? 'மனையடி சாஸ்திரக் கணக்கீடு' : 'Manaiyadi Sasthiram Calculator'}
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#5C5850] mb-1">
                  {lang === 'ta' ? 'நீளம் (அடி)' : 'Length (feet)'}
                </label>
                <input
                  type="number"
                  min={6}
                  max={60}
                  value={lengthFt}
                  onChange={(e) => setLengthFt(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3 text-sm font-mono border border-[#D3CCBE] rounded-lg bg-[#FAF9F6]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5C5850] mb-1">
                  {lang === 'ta' ? 'அகலம் (அடி)' : 'Breadth (feet)'}
                </label>
                <input
                  type="number"
                  min={6}
                  max={60}
                  value={breadthFt}
                  onChange={(e) => setBreadthFt(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3 text-sm font-mono border border-[#D3CCBE] rounded-lg bg-[#FAF9F6]"
                />
              </div>
            </div>

            <p className="text-sm font-mono tabular-nums text-[#5C5850]">
              {lang === 'ta' ? 'மொத்த பரப்பளவு' : 'Total Area'}:{' '}
              <strong className="text-[#1B1A17]">{lengthFt * breadthFt} sq.ft</strong>
            </p>

            <div className="space-y-3">
              <div className="border border-[#E6E1D7] rounded-xl p-4 bg-[#FAF9F6]">
                <p className="text-xs font-semibold text-[#1B1A17]">
                  {lang === 'ta' ? `நீளம்: ${lengthFt} அடி` : `Length: ${lengthFt} ft`}
                </p>
                <p className={`text-sm mt-1 font-medium ${lengthInfo ? (lengthInfo.auspicious ? 'text-[#1F6B48]' : 'text-[#9E2A2B]') : 'text-[#5C5850]'}`}>
                  {lengthInfo
                    ? lang === 'ta'
                      ? lengthInfo.ta
                      : lengthInfo.en
                    : lang === 'ta'
                    ? 'பொது அளவு — அருகிலுள்ள சுப அடி (16, 20, 26, 30, 32) சரிபார்க்கவும்.'
                    : 'Standard dimension — check nearest classical feet (16, 20, 26, 30, 32).'}
                </p>
              </div>
              <div className="border border-[#E6E1D7] rounded-xl p-4 bg-[#FAF9F6]">
                <p className="text-xs font-semibold text-[#1B1A17]">
                  {lang === 'ta' ? `அகலம்: ${breadthFt} அடி` : `Breadth: ${breadthFt} ft`}
                </p>
                <p className={`text-sm mt-1 font-medium ${breadthInfo ? (breadthInfo.auspicious ? 'text-[#1F6B48]' : 'text-[#9E2A2B]') : 'text-[#5C5850]'}`}>
                  {breadthInfo
                    ? lang === 'ta'
                      ? breadthInfo.ta
                      : breadthInfo.en
                    : lang === 'ta'
                    ? 'பொது அளவு — அருகிலுள்ள சுப அடி (10, 16, 20, 26) சரிபார்க்கவும்.'
                    : 'Standard dimension — check nearest classical feet (10, 16, 20, 26).'}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 3. Palli Vilum Palan & Kanavu Palan */}
      {section === 'omens' && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[#E6E1D7] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold text-[#1B1A17]">
                {lang === 'ta' ? 'பல்லி விழும் பலன்' : 'Palli Vilum Palan'}
              </h2>
              <div className="flex gap-1 p-1 bg-[#F3F0EA] rounded-lg">
                <button
                  type="button"
                  onClick={() => setPalliGender('male')}
                  className={`px-3 py-1 text-xs font-medium rounded ${palliGender === 'male' ? 'bg-white text-[#1B1A17]' : 'text-[#5C5850]'}`}
                >
                  {lang === 'ta' ? 'ஆண்' : 'Male'}
                </button>
                <button
                  type="button"
                  onClick={() => setPalliGender('female')}
                  className={`px-3 py-1 text-xs font-medium rounded ${palliGender === 'female' ? 'bg-white text-[#1B1A17]' : 'text-[#5C5850]'}`}
                >
                  {lang === 'ta' ? 'பெண்' : 'Female'}
                </button>
              </div>
            </div>

            <div className="divide-y divide-[#EFECE4]">
              {PALLI_PALAN.map((item) => (
                <div key={item.partEn} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-sm font-semibold text-[#1B1A17]">
                    {lang === 'ta' ? item.partTa : item.partEn}
                  </span>
                  <span className={`text-xs sm:text-right ${item.tone === 'good' ? 'text-[#1F6B48]' : 'text-[#9A6719]'}`}>
                    {palliGender === 'male'
                      ? lang === 'ta'
                        ? item.maleTa
                        : item.maleEn
                      : lang === 'ta'
                      ? item.femaleTa
                      : item.femaleEn}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#E6E1D7] rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#1B1A17]">
              {lang === 'ta' ? 'கனவு பலன் அகராதி' : 'Kanavu Palan (Dream Guide)'}
            </h2>
            <div className="relative">
              <Search className="w-4 h-4 text-[#7B766C] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={dreamQuery}
                onChange={(e) => setDreamQuery(e.target.value)}
                placeholder={lang === 'ta' ? 'கனவு தேடுக (எ.கா: யானை, நீர்)...' : 'Search dreams (e.g. Elephant, Temple, Rain)...'}
                className="w-full min-h-[44px] pl-9 pr-3 text-sm border border-[#D3CCBE] rounded-lg bg-[#FAF9F6]"
              />
            </div>
            <div className="divide-y divide-[#EFECE4] max-h-[420px] overflow-y-auto">
              {filteredDreams.map((d) => (
                <div key={d.keywordEn} className="py-3">
                  <p className="text-sm font-semibold text-[#1B1A17]">
                    {lang === 'ta' ? d.keywordTa : d.keywordEn}
                  </p>
                  <p className="text-xs text-[#5C5850] mt-0.5">
                    {lang === 'ta' ? d.meaningTa : d.meaningEn}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Navagraha Parihara Temples */}
      {section === 'temples' && (
        <section className="space-y-6">
          <div className="relative rounded-2xl overflow-hidden border border-[#E6E1D7] h-48 sm:h-56">
            <img
              src="/src/assets/images/navagraha_temple_1798628283505.jpg"
              alt="Chola stone temple corridor"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1B1A17]/80 via-[#1B1A17]/30 to-transparent flex flex-col justify-end p-6">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-white">
                {lang === 'ta' ? 'நவக்கிரக பரிகாரத் தலங்கள்' : 'Kumbakonam Navagraha Parihara Temples'}
              </h2>
              <p className="text-xs text-white/85 mt-1">
                {lang === 'ta'
                  ? 'கோயில் நேரங்கள், மூல மந்திரங்கள் மற்றும் வரைபட வழிகாட்டல்.'
                  : 'Timings, beeja slokas, dosha remedies, and direct Google Maps route links.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {NAVAGRAHA_TEMPLES.map((t) => (
              <div key={t.id} className="bg-white border border-[#E6E1D7] rounded-xl p-5 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#9A6719]">
                    {lang === 'ta' ? t.planetTa : t.planetEn}
                  </p>
                  <h3 className="mt-1 font-display text-lg font-semibold text-[#1B1A17]">
                    {lang === 'ta' ? t.nameTa : t.nameEn}
                  </h3>
                  <p className="text-xs text-[#7B766C] mt-0.5">
                    {lang === 'ta' ? t.townTa : t.townEn}
                  </p>
                  <p className="text-sm text-[#5C5850] mt-2.5 leading-relaxed">
                    {lang === 'ta' ? t.remedyTa : t.remedyEn}
                  </p>
                  <p className="mt-2.5 text-[11px] font-mono text-[#7B766C]">{t.timings}</p>
                  <p className="mt-2 text-xs italic text-[#1B1A17]">{t.sloka}</p>
                </div>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(t.mapsQuery)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[40px] px-3.5 inline-flex items-center justify-center gap-1.5 text-xs font-medium border border-[#D3CCBE] rounded-lg hover:bg-[#F3F0EA] transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {lang === 'ta' ? 'வழித்தடம் (Maps)' : 'Open in Google Maps'}
                </a>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
