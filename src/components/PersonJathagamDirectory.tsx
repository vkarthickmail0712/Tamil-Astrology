import { useMemo, useState } from 'react';
import {
  Check,
  Edit3,
  Eye,
  FileUp,
  LayoutGrid,
  MapPin,
  Plus,
  Search,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { CITIES, NAKSHATRAS, RASIS } from '../data/constants';
import { calculateChart, formatTob12 } from '../engine/ephemeris';
import type { AyanamsaSystem, BirthProfile, Language, NodeType } from '../types/astro';
import type { JathagamModalMode } from './JathagamModal';

interface PersonJathagamDirectoryProps {
  lang: Language;
  profiles: BirthProfile[];
  activeProfileId: string;
  ayanamsa: AyanamsaSystem;
  nodeType: NodeType;
  onSelectProfile: (id: string) => void;
  onUpdateProfile: (updated: BirthProfile) => void;
  onDeleteProfile: (id: string) => void;
  onOpenNewModal: (mode: JathagamModalMode, profileToEdit?: BirthProfile) => void;
  onOpenChartOverview: () => void;
}

export function PersonJathagamDirectory({
  lang,
  profiles,
  activeProfileId,
  ayanamsa,
  nodeType,
  onSelectProfile,
  onUpdateProfile,
  onDeleteProfile,
  onOpenNewModal,
  onOpenChartOverview,
}: PersonJathagamDirectoryProps) {
  const isTa = lang === 'ta';
  const [query, setQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<BirthProfile | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const enriched = useMemo(() => {
    const q = query.trim().toLowerCase();
    return profiles
      .filter((p) => {
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.place.toLowerCase().includes(q) ||
          p.dob.includes(q) ||
          (p.relationship || '').toLowerCase().includes(q)
        );
      })
      .map((profile) => {
        const chart = calculateChart(profile, ayanamsa, nodeType);
        return { profile, chart };
      });
  }, [profiles, query, ayanamsa, nodeType]);

  const startInlineEdit = (profile: BirthProfile) => {
    setEditingId(profile.id);
    setDraft({ ...profile });
    setErrorMsg(null);
  };

  const cancelInlineEdit = () => {
    setEditingId(null);
    setDraft(null);
    setErrorMsg(null);
  };

  const applyPresetCityToDraft = (cityName: string) => {
    if (!draft) return;
    const found = CITIES.find((c) => c.name === cityName);
    if (found) {
      setDraft({
        ...draft,
        place: found.name,
        lat: found.lat,
        lon: found.lon,
        tzOffset: found.tzOffset,
      });
    }
  };

  const saveInlineEdit = () => {
    if (!draft) return;
    if (!draft.name.trim() || draft.name.trim().length < 2) {
      setErrorMsg(isTa ? 'பெயர் குறைந்தது 2 எழுத்துகள் இருக்க வேண்டும்.' : 'Full name must be at least 2 characters.');
      return;
    }
    if (!draft.dob || !draft.tob || !draft.place.trim()) {
      setErrorMsg(isTa ? 'தேதி, நேரம் மற்றும் ஊர் கட்டாயம் தேவை.' : 'Date of birth, exact time, and place are required.');
      return;
    }
    if (
      !Number.isFinite(draft.lat) ||
      draft.lat < -90 ||
      draft.lat > 90 ||
      !Number.isFinite(draft.lon) ||
      draft.lon < -180 ||
      draft.lon > 180 ||
      !Number.isFinite(draft.tzOffset) ||
      draft.tzOffset < -12 ||
      draft.tzOffset > 14
    ) {
      setErrorMsg(isTa ? 'சரியான அட்சரேகை, தீர்க்கரேகை மற்றும் UTC நேரத்தை உள்ளிடவும்.' : 'Enter valid Latitude, Longitude, and UTC Offset.');
      return;
    }
    const normalizedTob = draft.tob.length === 5 ? `${draft.tob}:00` : draft.tob;
    onUpdateProfile({
      ...draft,
      name: draft.name.trim(),
      place: draft.place.trim(),
      tob: normalizedTob,
      relationship: draft.relationship?.trim() || undefined,
      gothram: draft.gothram?.trim() || undefined,
      matrimonyRef: draft.matrimonyRef?.trim() || undefined,
      uploadedJathagamNote: draft.uploadedJathagamNote?.trim() || undefined,
    });
    setEditingId(null);
    setDraft(null);
    setErrorMsg(null);
  };

  return (
    <section className="space-y-6">
      {/* Header + Search & Quick Add */}
      <div className="bg-white border border-[#E6E1D7] rounded-2xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#9A6719]">
              {isTa
                ? `சேமிக்கப்பட்ட நபர்கள் (${profiles.length})`
                : `Saved Person Jathagam Records (${profiles.length})`}
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#1B1A17]">
              {isTa ? 'நபர்களின் ஜாதகப் பட்டியல் & நேரடித் திருத்தம்' : 'Available Person Jathagams & Editable Details'}
            </h2>
            <p className="text-xs sm:text-sm text-[#5C5850] mt-1 max-w-2xl">
              {isTa
                ? 'சேமிக்கப்பட்ட அனைத்து நபர்களின் பிறப்பு விவரங்களைப் பார்க்கலாம், உடனுக்குடன் திருத்திச் சேமிக்கலாம் அல்லது ஜாதகக் கட்டத்தைத் திறக்கலாம்.'
                : 'Inspect every person’s saved birth record, edit any field inline (Name, DOB, Time, Place, Lat/Lon/UTC, Relationship & Notes), or switch active chart.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenNewModal('form')}
              className="min-h-[42px] px-4 rounded-lg bg-[#9E2A2B] hover:bg-[#7D1E1F] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              {isTa ? 'புதிய நபர்' : 'Add Person'}
            </button>
            <button
              type="button"
              onClick={() => onOpenNewModal('upload')}
              className="min-h-[42px] px-4 rounded-lg border border-[#D3CCBE] bg-[#FAF9F6] hover:bg-[#F3F0EA] text-[#1B1A17] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <FileUp className="w-4 h-4 text-[#9A6719]" />
              {isTa ? 'ஜாதகம் பதிவேற்று' : 'Upload Jathagam'}
            </button>
          </div>
        </div>

        {/* Search Filter */}
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[#7B766C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isTa
                ? 'பெயர், ஊர், தேதி அல்லது உறவு மூலம் தேடுக...'
                : 'Search by name, birthplace, DOB, or relationship...'
            }
            className="w-full min-h-[42px] pl-10 pr-4 text-xs sm:text-sm bg-[#FAF9F6] border border-[#D3CCBE] rounded-lg"
          />
        </div>
      </div>

      {/* Person List & Inline Editable Form Cards */}
      <div className="space-y-4">
        {enriched.length === 0 && (
          <div className="bg-white border border-[#E6E1D7] rounded-2xl p-8 text-center text-sm text-[#5C5850]">
            {isTa ? 'தேடலுக்குப் பொருந்தும் நபர் இல்லை.' : 'No saved Jathagam profiles match your search.'}
          </div>
        )}

        {enriched.map(({ profile, chart }) => {
          const isActive = profile.id === activeProfileId;
          const isEditing = editingId === profile.id && draft !== null;

          return (
            <article
              key={profile.id}
              className={`bg-white border rounded-2xl p-5 sm:p-6 transition-colors ${
                isActive ? 'border-[#9E2A2B]' : 'border-[#E6E1D7]'
              }`}
            >
              {!isEditing ? (
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div className="space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-xl font-semibold text-[#1B1A17]">
                        {profile.name}
                      </h3>
                      {profile.relationship && (
                        <span className="text-[11px] font-medium text-[#9A6719]">
                          · {profile.relationship}
                        </span>
                      )}
                      {isActive && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1F6B48]">
                          · <UserCheck className="w-3.5 h-3.5" />
                          {isTa ? 'தற்போது தேர்ந்தெடுக்கப்பட்டது' : 'Active Chart'}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5C5850] font-mono tabular-nums">
                      <span>{profile.dob}</span>
                      <span>{formatTob12(profile.tob)}</span>
                      <span className="font-sans inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#9A6719]" />
                        {profile.place} ({profile.lat.toFixed(2)}°, {profile.lon.toFixed(2)}° · UTC{profile.tzOffset >= 0 ? '+' : ''}{profile.tzOffset})
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#1B1A17] pt-1">
                      <span>
                        <strong className="text-[#7B766C] font-medium">
                          {isTa ? 'ராசி:' : 'Moon Rasi:'}
                        </strong>{' '}
                        {isTa ? RASIS[chart.moonRasiIndex].ta : RASIS[chart.moonRasiIndex].en}
                      </span>
                      <span>
                        <strong className="text-[#7B766C] font-medium">
                          {isTa ? 'நட்சத்திரம்:' : 'Star:'}
                        </strong>{' '}
                        {isTa
                          ? `${NAKSHATRAS[chart.moonNakshatraIndex].ta} (${chart.moonPada})`
                          : `${NAKSHATRAS[chart.moonNakshatraIndex].en} Pada ${chart.moonPada}`}
                      </span>
                      <span>
                        <strong className="text-[#7B766C] font-medium">
                          {isTa ? 'லக்னம்:' : 'Lagna:'}
                        </strong>{' '}
                        {isTa ? RASIS[chart.lagna.rasiIndex].ta : RASIS[chart.lagna.rasiIndex].en}
                      </span>
                      {profile.gothram && (
                        <span>
                          <strong className="text-[#7B766C] font-medium">
                            {isTa ? 'கோத்திரம்:' : 'Gothram:'}
                          </strong>{' '}
                          {profile.gothram}
                        </span>
                      )}
                      {profile.matrimonyRef && (
                        <span className="font-mono text-[11px] text-[#9A6719]">
                          #{profile.matrimonyRef}
                        </span>
                      )}
                    </div>

                    {profile.uploadedJathagamNote && (
                      <p className="text-xs text-[#5C5850] bg-[#FAF9F6] border border-[#EFECE4] rounded-lg px-3 py-2 mt-2">
                        {profile.uploadedJathagamNote}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => startInlineEdit(profile)}
                      className="min-h-[40px] px-3.5 rounded-lg border border-[#D3CCBE] bg-white hover:bg-[#F3F0EA] text-xs font-semibold text-[#1B1A17] inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-[#9A6719]" />
                      {isTa ? 'விவரங்களைத் திருத்து' : 'Edit Details'}
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenNewModal('template', profile)}
                      className="min-h-[40px] px-3.5 rounded-lg border border-[#9A6719]/35 bg-[#9A6719]/8 hover:bg-[#9A6719]/15 text-xs font-semibold text-[#9A6719] inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <LayoutGrid className="w-3.5 h-3.5" />
                      {isTa ? 'கட்டத் திருத்தம்' : 'Katam Template'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onSelectProfile(profile.id);
                        onOpenChartOverview();
                      }}
                      className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap ${
                        isActive
                          ? 'bg-[#1B1A17] text-white'
                          : 'bg-[#9E2A2B] hover:bg-[#7D1E1F] text-white'
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      {isTa ? 'ஜாதகம் காண' : isActive ? 'View Chart' : 'Select & View'}
                    </button>

                    {profiles.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeleteProfile(profile.id)}
                        className="min-h-[40px] min-w-[40px] rounded-lg border border-[#E6E1D7] text-[#7B766C] hover:text-[#9E2A2B] hover:bg-[#9E2A2B]/[0.06] inline-flex items-center justify-center"
                        title={isTa ? 'நீக்கு' : 'Delete'}
                        aria-label={`Delete ${profile.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#EFECE4]">
                    <h3 className="font-display text-lg font-semibold text-[#9E2A2B]">
                      {isTa ? `திருத்தம்: ${profile.name}` : `Editing Jathagam Profile: ${profile.name}`}
                    </h3>
                    <button
                      type="button"
                      onClick={cancelInlineEdit}
                      className="min-h-[34px] px-2.5 text-xs text-[#5C5850] hover:text-[#1B1A17] inline-flex items-center gap-1"
                    >
                      <X className="w-3.5 h-3.5" />
                      {isTa ? 'ரத்து' : 'Cancel'}
                    </button>
                  </div>

                  {errorMsg && (
                    <p className="text-xs text-[#9E2A2B] bg-[#9E2A2B]/[0.06] border border-[#9E2A2B]/25 rounded-lg px-3 py-2">
                      {errorMsg}
                    </p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-[#5C5850] mb-1">
                        {isTa ? 'முழுப் பெயர் *' : 'Full Name *'}
                      </label>
                      <input
                        type="text"
                        value={draft.name}
                        onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                        className="w-full min-h-[40px] px-3 text-sm border border-[#D3CCBE] rounded-lg bg-[#FAF9F6]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#5C5850] mb-1">
                        {isTa ? 'பாலினம் *' : 'Gender *'}
                      </label>
                      <select
                        value={draft.gender}
                        onChange={(e) => setDraft({ ...draft, gender: e.target.value as 'male' | 'female' | 'other' })}
                        className="w-full min-h-[40px] px-3 text-sm border border-[#D3CCBE] rounded-lg bg-[#FAF9F6]"
                      >
                        <option value="male">{isTa ? 'ஆண்' : 'Male'}</option>
                        <option value="female">{isTa ? 'பெண்' : 'Female'}</option>
                        <option value="other">{isTa ? 'மற்றவை' : 'Other'}</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#5C5850] mb-1">
                        {isTa ? 'உறவு முறை' : 'Relationship'}
                      </label>
                      <input
                        type="text"
                        value={draft.relationship || ''}
                        onChange={(e) => setDraft({ ...draft, relationship: e.target.value })}
                        placeholder={isTa ? 'தன் / மனைவி / மகன்' : 'Self, Spouse, Child'}
                        className="w-full min-h-[40px] px-3 text-sm border border-[#D3CCBE] rounded-lg bg-[#FAF9F6]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#5C5850] mb-1">
                        {isTa ? 'பிறந்த தேதி *' : 'Date of Birth *'}
                      </label>
                      <input
                        type="date"
                        value={draft.dob}
                        onChange={(e) => setDraft({ ...draft, dob: e.target.value })}
                        className="w-full min-h-[40px] px-3 text-sm font-mono border border-[#D3CCBE] rounded-lg bg-[#FAF9F6]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#5C5850] mb-1">
                        {isTa ? 'பிறந்த நேரம் *' : 'Time of Birth *'}
                      </label>
                      <input
                        type="time"
                        step="1"
                        value={draft.tob}
                        onChange={(e) => setDraft({ ...draft, tob: e.target.value })}
                        className="w-full min-h-[40px] px-3 text-sm font-mono border border-[#D3CCBE] rounded-lg bg-[#FAF9F6]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#5C5850] mb-1">
                        {isTa ? 'பிறந்த இடம் *' : 'Birthplace *'}
                      </label>
                      <input
                        type="text"
                        value={draft.place}
                        onChange={(e) => setDraft({ ...draft, place: e.target.value })}
                        className="w-full min-h-[40px] px-3 text-sm border border-[#D3CCBE] rounded-lg bg-[#FAF9F6]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#5C5850] mb-1">
                        {isTa ? 'நகரத் தேர்வு (விரைவு)' : 'Quick City Coordinates'}
                      </label>
                      <select
                        value=""
                        onChange={(e) => {
                          if (e.target.value) applyPresetCityToDraft(e.target.value);
                        }}
                        className="w-full min-h-[40px] px-2.5 text-xs border border-[#D3CCBE] rounded-lg bg-white"
                      >
                        <option value="">{isTa ? 'நகரம் நிரப்ப...' : 'Autofill from city...'}</option>
                        {CITIES.map((c) => (
                          <option key={c.name} value={c.name}>
                            {c.name}, {c.region}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#5C5850] mb-1">
                        Latitude
                      </label>
                      <input
                        type="number"
                        step="0.0001"
                        value={draft.lat}
                        onChange={(e) => setDraft({ ...draft, lat: Number(e.target.value) })}
                        className="w-full min-h-[40px] px-3 text-sm font-mono border border-[#D3CCBE] rounded-lg bg-[#FAF9F6]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#5C5850] mb-1">
                        Longitude
                      </label>
                      <input
                        type="number"
                        step="0.0001"
                        value={draft.lon}
                        onChange={(e) => setDraft({ ...draft, lon: Number(e.target.value) })}
                        className="w-full min-h-[40px] px-3 text-sm font-mono border border-[#D3CCBE] rounded-lg bg-[#FAF9F6]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#5C5850] mb-1">
                        UTC Offset
                      </label>
                      <input
                        type="number"
                        step="0.5"
                        value={draft.tzOffset}
                        onChange={(e) => setDraft({ ...draft, tzOffset: Number(e.target.value) })}
                        className="w-full min-h-[40px] px-3 text-sm font-mono border border-[#D3CCBE] rounded-lg bg-[#FAF9F6]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#5C5850] mb-1">
                        {isTa ? 'கோத்திரம்' : 'Gothram'}
                      </label>
                      <input
                        type="text"
                        value={draft.gothram || ''}
                        onChange={(e) => setDraft({ ...draft, gothram: e.target.value })}
                        placeholder={isTa ? 'எ.கா: பாரத்வாஜ' : 'e.g. Bharadwaja'}
                        className="w-full min-h-[40px] px-3 text-sm border border-[#D3CCBE] rounded-lg bg-[#FAF9F6]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#5C5850] mb-1">
                        {isTa ? 'மேட்ரிமோனி ID' : 'Matrimony ID'}
                      </label>
                      <input
                        type="text"
                        value={draft.matrimonyRef || ''}
                        onChange={(e) => setDraft({ ...draft, matrimonyRef: e.target.value })}
                        placeholder="TM-12345"
                        className="w-full min-h-[40px] px-3 text-sm font-mono border border-[#D3CCBE] rounded-lg bg-[#FAF9F6]"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-[#5C5850] mb-1">
                        {isTa ? 'குறிப்பு' : 'Notes'}
                      </label>
                      <input
                        type="text"
                        value={draft.uploadedJathagamNote || ''}
                        onChange={(e) => setDraft({ ...draft, uploadedJathagamNote: e.target.value })}
                        placeholder={isTa ? 'ஜாதகக் குறிப்பு...' : 'Chart notes...'}
                        className="w-full min-h-[40px] px-3 text-sm border border-[#D3CCBE] rounded-lg bg-[#FAF9F6]"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-[#EFECE4]">
                    <button
                      type="button"
                      onClick={cancelInlineEdit}
                      className="min-h-[40px] px-4 text-xs font-medium border border-[#D3CCBE] rounded-lg hover:bg-[#F3F0EA]"
                    >
                      {isTa ? 'ரத்து' : 'Cancel'}
                    </button>
                    <button
                      type="button"
                      onClick={saveInlineEdit}
                      className="min-h-[40px] px-5 text-xs font-semibold bg-[#1F6B48] hover:bg-[#175237] text-white rounded-lg inline-flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      {isTa ? 'மாற்றங்களைச் சேமி' : 'Save Changes'}
                    </button>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
