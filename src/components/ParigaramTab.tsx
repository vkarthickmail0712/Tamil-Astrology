import { useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Compass,
  Copy,
  ExternalLink,
  Flame,
  HeartHandshake,
  MapPin,
  Navigation,
  Search,
  Sparkles,
} from 'lucide-react';
import { RASIS } from '../data/constants';
import { NAVAGRAHA_TEMPLES } from '../data/cultural';
import {
  getTransitInsightForRasi,
  mapsDirectionsUrl,
  mapsSearchUrl,
  PARIGARAM_TEMPLE_CATALOG,
  RASI_PARIGARAM,
  TEMPLE_CATEGORY_LABELS,
  TRANSIT_PARIGARAM_GUIDE,
  type TempleCategory,
  type TemplePlace,
} from '../data/parigaram';
import { getPlanetSnapshotForDate } from '../engine/ephemeris';
import { getSaturnPhaseForRasi, TRANSIT_EVENTS_2026_2027 } from '../engine/panchangam';
import { ParigaramVideoStudio } from './ParigaramVideoStudio';
import type { CalculatedChart, Language } from '../types/astro';

interface ParigaramTabProps {
  lang: Language;
  activeChart: CalculatedChart;
  selectedDateIso?: string;
}

const TRANSIT_FILTERS: Array<{ key: 'all' | 'jupiter' | 'saturn' | 'rahu_ketu' | 'eclipse'; en: string; ta: string }> = [
  { key: 'all', en: 'All Transits', ta: 'அனைத்தும்' },
  { key: 'jupiter', en: 'Guru (Jupiter)', ta: 'குரு' },
  { key: 'saturn', en: 'Sani (Saturn)', ta: 'சனி' },
  { key: 'rahu_ketu', en: 'Rahu–Ketu', ta: 'ராகு–கேது' },
  { key: 'eclipse', en: 'Eclipses', ta: 'கிரகணங்கள்' },
];

export function ParigaramTab({ lang, activeChart, selectedDateIso }: ParigaramTabProps) {
  const isTa = lang === 'ta';
  const [selectedRasi, setSelectedRasi] = useState<number>(activeChart.moonRasiIndex);
  const [transitFilter, setTransitFilter] = useState<'all' | 'jupiter' | 'saturn' | 'rahu_ketu' | 'eclipse'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [onlyFocusForRasi, setOnlyFocusForRasi] = useState<boolean>(false);
  const [templeCategory, setTempleCategory] = useState<'all' | TempleCategory>('all');
  const [templeQuery, setTempleQuery] = useState<string>('');

  const rasiProfile = RASI_PARIGARAM[selectedRasi] || RASI_PARIGARAM[0];
  const isUserOwnRasi = selectedRasi === activeChart.moonRasiIndex;
  const saturnRasi = useMemo(() => {
    const snap = getPlanetSnapshotForDate(selectedDateIso || '2026-12-30', activeChart.ayanamsaSystem);
    return snap.planets.find((p) => p.key === 'saturn')?.rasiIndex ?? 11;
  }, [selectedDateIso, activeChart.ayanamsaSystem]);
  const saturnNow = getSaturnPhaseForRasi(selectedRasi, saturnRasi);

  const filteredTransits = useMemo(() => {
    return TRANSIT_EVENTS_2026_2027.filter((ev) => {
      if (transitFilter !== 'all' && ev.planet !== transitFilter) return false;
      if (onlyFocusForRasi) {
        const entry = TRANSIT_PARIGARAM_GUIDE[ev.id];
        const impact = getTransitInsightForRasi(ev, selectedRasi);
        const matchesList = entry?.focusRasis.includes(selectedRasi);
        return matchesList || impact.tone === 'alert' || impact.tone === 'caution';
      }
      return true;
    });
  }, [transitFilter, onlyFocusForRasi, selectedRasi]);

  const filteredTemples = useMemo(() => {
    const q = templeQuery.trim().toLowerCase();
    return PARIGARAM_TEMPLE_CATALOG.filter((t) => {
      if (templeCategory !== 'all' && t.category !== templeCategory) return false;
      if (!q) return true;
      return (
        t.nameEn.toLowerCase().includes(q) ||
        t.nameTa.toLowerCase().includes(q) ||
        t.townEn.toLowerCase().includes(q) ||
        t.deityEn.toLowerCase().includes(q) ||
        t.reasonEn.toLowerCase().includes(q) ||
        t.reasonTa.toLowerCase().includes(q)
      );
    });
  }, [templeCategory, templeQuery]);

  const copyMantra = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-10 pb-8">
      {/* Header Banner */}
      <section className="relative rounded-2xl overflow-hidden border border-[#E6E1D7]">
        <img
          src="/src/assets/images/navagraha_temple_1798628283505.jpg"
          alt="South Indian stone temple corridor"
          className="w-full h-52 sm:h-60 object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1B1A17]/90 via-[#1B1A17]/55 to-[#1B1A17]/20 p-6 sm:p-8 flex flex-col justify-end">
          <p className="text-xs font-medium text-[#F3D79B] inline-flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5" />
            {isTa
              ? `${activeChart.profile.name} · ஜென்ம ராசி: ${RASIS[activeChart.moonRasiIndex].ta}`
              : `${activeChart.profile.name} · Moon Sign: ${RASIS[activeChart.moonRasiIndex].en}`}
          </p>
          <h1 className="mt-1.5 font-display text-2xl sm:text-4xl font-semibold text-white leading-tight">
            {isTa
              ? 'ராசிப் பரிகாரம், பெயர்ச்சி கால அட்டவணை & திருத்தல வழிகாட்டி'
              : 'Rasi Parigaram, Transit Timeline & Temple Route Guide'}
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-white/85 max-w-2xl">
            {isTa
              ? 'ஒவ்வொரு ராசிக்கும் தனிப்பட்ட பரிகாரம், 2026–2027 கிரகப் பெயர்ச்சி காலங்களில் செல்ல வேண்டிய திருத்தலங்களின் பட்டியல் மற்றும் நேரடி Google Maps இணைப்புகள்.'
              : 'Personalized remedies for all 12 Rasis, exact pilgrimage places for every 2026–2027 planetary transition, and one-click Google Maps links.'}
          </p>
        </div>
      </section>

      {/* Section 0: Interactive Parigaram Visual Video Studio & Artwork Gallery */}
      <ParigaramVideoStudio
        lang={lang}
        activeChart={activeChart}
        selectedRasi={selectedRasi}
        selectedDateIso={selectedDateIso}
      />

      {/* Section 1: 12-Rasi Parigaram Selector & Deep Card */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1B1A17]">
              {isTa ? '12 ராசிகளுக்கான பரிகாரம் & திருத்தலங்கள்' : 'Parigaram & Temples by Rasi'}
            </h2>
            <p className="text-xs text-[#7B766C] mt-1">
              {isTa
                ? 'உங்கள் ராசி தானாகத் தேர்ந்தெடுக்கப்பட்டுள்ளது. பிற ராசிகளையும் கிளிக் செய்து காணலாம்.'
                : 'Your active chart Moon Rasi is pre-selected. Tap any Rasi to inspect remedies and temples.'}
            </p>
          </div>
          {!isUserOwnRasi && (
            <button
              type="button"
              onClick={() => setSelectedRasi(activeChart.moonRasiIndex)}
              className="self-start sm:self-auto px-3 py-1.5 rounded-lg border border-[#9E2A2B]/30 bg-[#9E2A2B]/8 text-[#9E2A2B] text-xs font-semibold hover:bg-[#9E2A2B]/14 whitespace-nowrap"
            >
              {isTa
                ? `என் ராசிக்குச் செல்ல (${RASIS[activeChart.moonRasiIndex].ta})`
                : `Back to My Rasi (${RASIS[activeChart.moonRasiIndex].en})`}
            </button>
          )}
        </div>

        {/* 12 Rasi Selector */}
        <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-12 gap-2">
          {RASIS.map((r) => {
            const active = r.index === selectedRasi;
            const isMine = r.index === activeChart.moonRasiIndex;
            return (
              <button
                type="button"
                key={r.index}
                onClick={() => setSelectedRasi(r.index)}
                className={`relative px-2 py-2.5 rounded-xl border text-center min-h-[50px] transition-colors ${
                  active
                    ? 'border-[#9E2A2B] bg-[#9E2A2B] text-white'
                    : isMine
                    ? 'border-[#9A6719] bg-[#9A6719]/8 text-[#1B1A17] hover:bg-[#9A6719]/15'
                    : 'border-[#E6E1D7] bg-white text-[#1B1A17] hover:bg-[#F3F0EA]'
                }`}
              >
                <span className="block text-xs font-semibold truncate">
                  {isTa ? r.ta : r.sanskrit}
                </span>
                {isMine && (
                  <span
                    className={`block text-[9px] font-medium mt-0.5 ${
                      active ? 'text-[#FBE6C2]' : 'text-[#9A6719]'
                    }`}
                  >
                    {isTa ? 'உங்கள் ராசி' : 'My Rasi'}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Active Rasi Full Parigaram Panel */}
        <div className="bg-white border border-[#E6E1D7] rounded-2xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-5 border-b border-[#EFECE4]">
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="px-2.5 py-0.5 rounded-md bg-[#9E2A2B]/10 text-[#9E2A2B] font-semibold">
                  {isTa ? RASIS[selectedRasi].ta : `${RASIS[selectedRasi].en} (${RASIS[selectedRasi].sanskrit})`}
                </span>
                <span className="text-[#7B766C]">
                  {isTa ? `அதிபதி: ${rasiProfile.lordTa}` : `Lord: ${rasiProfile.lordEn}`}
                </span>
                <span className="text-[#9A6719] font-medium">
                  · {isTa ? saturnNow.tagTa : saturnNow.tagEn}
                </span>
              </div>
              <p className="text-sm sm:text-base text-[#1B1A17] leading-relaxed">
                {isTa ? rasiProfile.explanationTa : rasiProfile.explanationEn}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 shrink-0 text-xs bg-[#FAF9F6] border border-[#EFECE4] rounded-xl p-4 min-w-[220px]">
              <div>
                <span className="text-[#7B766C] block">{isTa ? 'உகந்த நாள்' : 'Best Day'}</span>
                <strong className="text-[#1B1A17] mt-0.5 block">
                  {isTa ? rasiProfile.auspiciousDayTa : rasiProfile.auspiciousDayEn}
                </strong>
              </div>
              <div>
                <span className="text-[#7B766C] block">{isTa ? 'அதிர்ஷ்ட நிறம்' : 'Lucky Colour'}</span>
                <strong className="text-[#1B1A17] mt-0.5 block">
                  {isTa ? rasiProfile.luckyColorTa : rasiProfile.luckyColorEn}
                </strong>
              </div>
            </div>
          </div>

          {/* 3 Actionable Home Remedy Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#FAF9F6] border border-[#EFECE4] rounded-xl p-4 space-y-1.5">
              <p className="text-xs font-semibold text-[#9E2A2B] inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                {isTa ? 'இல்ல வழிபாடு' : 'Home Practice'}
              </p>
              <p className="text-xs text-[#5C5850] leading-relaxed">
                {isTa ? rasiProfile.homeRemedyTa : rasiProfile.homeRemedyEn}
              </p>
            </div>
            <div className="bg-[#FAF9F6] border border-[#EFECE4] rounded-xl p-4 space-y-1.5">
              <p className="text-xs font-semibold text-[#1F6B48] inline-flex items-center gap-1.5">
                <HeartHandshake className="w-3.5 h-3.5" />
                {isTa ? 'தான தர்மம்' : 'Charity (Dhanam)'}
              </p>
              <p className="text-xs text-[#5C5850] leading-relaxed">
                {isTa ? rasiProfile.charityTa : rasiProfile.charityEn}
              </p>
            </div>
            <div className="bg-[#FAF9F6] border border-[#EFECE4] rounded-xl p-4 space-y-1.5">
              <p className="text-xs font-semibold text-[#9A6719] inline-flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5" />
                {isTa ? 'தீப வழிபாடு' : 'Lamp Ritual (Deepam)'}
              </p>
              <p className="text-xs text-[#5C5850] leading-relaxed">
                {isTa ? rasiProfile.deepamTa : rasiProfile.deepamEn}
              </p>
            </div>
          </div>

          {/* Beeja Mantra Copy Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#FAF9F6] border border-[#E6E1D7]">
            <div className="min-w-0">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#7B766C] block">
                {isTa ? 'மூல மந்திரம் (தினமும் 108 / 11 முறை)' : 'Daily Beeja Mantra (11 or 108 chants)'}
              </span>
              <p className="font-display italic text-sm sm:text-base text-[#1B1A17] truncate">
                {rasiProfile.mantra}
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyMantra(`rasi-${selectedRasi}`, rasiProfile.mantra)}
              className="self-start sm:self-auto px-3 py-1.5 rounded-lg border border-[#D3CCBE] bg-white hover:bg-[#F3F0EA] text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              {copiedId === `rasi-${selectedRasi}` ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#1F6B48]" />
                  {isTa ? 'நகலெடுக்கப்பட்டது' : 'Copied'}
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  {isTa ? 'நகலெடு' : 'Copy'}
                </>
              )}
            </button>
          </div>

          {/* Recommended Temples for this Rasi */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-[#1B1A17] inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#9E2A2B]" />
              {isTa
                ? `${RASIS[selectedRasi].ta} ராசிக்காரர்கள் தரிசிக்க வேண்டிய முக்கிய திருத்தலங்கள்`
                : `Recommended Temples to Visit for ${RASIS[selectedRasi].en}`}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {rasiProfile.temples.map((place) => (
                <TempleCard key={place.id} place={place} isTa={isTa} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: 2026–2027 Transition Timeline with Personalized Impact & Google Maps Temple List */}
      <section className="space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1B1A17]">
              {isTa
                ? '2026–2027 பெயர்ச்சி காலவரிசை: பரிகாரம் & செல்ல வேண்டிய இடங்கள்'
                : '2026–2027 Transition Timeline: Parigaram & Places to Visit'}
            </h2>
            <p className="text-xs text-[#7B766C] mt-1">
              {isTa
                ? `${RASIS[selectedRasi].ta} ராசிக்கு ஒவ்வொரு பெயர்ச்சி காலத்தின் பலன், வீடு எண், பரிகாரம் மற்றும் Google Maps வழிகாட்டல்.`
                : `Tailored for ${RASIS[selectedRasi].en} Moon — showing exact house impact, remedies, and pilgrimage map links for every shift.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              {TRANSIT_FILTERS.map((f) => (
                <button
                  type="button"
                  key={f.key}
                  onClick={() => setTransitFilter(f.key)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap min-h-[36px] ${
                    transitFilter === f.key
                      ? 'bg-[#1B1A17] text-white'
                      : 'bg-white border border-[#E6E1D7] text-[#5C5850] hover:bg-[#F3F0EA]'
                  }`}
                >
                  {isTa ? f.ta : f.en}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setOnlyFocusForRasi((v) => !v)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border whitespace-nowrap min-h-[36px] transition-colors ${
                onlyFocusForRasi
                  ? 'border-[#9E2A2B] bg-[#9E2A2B]/12 text-[#9E2A2B]'
                  : 'border-[#D3CCBE] bg-white text-[#5C5850] hover:bg-[#F3F0EA]'
              }`}
            >
              {isTa
                ? `${RASIS[selectedRasi].ta} சிறப்பு மட்டும்`
                : `Priority for ${RASIS[selectedRasi].en}`}
            </button>
          </div>
        </div>

        <div className="relative pl-5 sm:pl-7 border-l-2 border-[#E6E1D7] space-y-6">
          {filteredTransits.length === 0 && (
            <div className="bg-white border border-[#E6E1D7] rounded-xl p-6 text-sm text-[#5C5850]">
              {isTa
                ? 'தேர்ந்தெடுக்கப்பட்ட வடிகட்டலில் பெயர்ச்சி இல்லை. அனைத்தையும் பார்க்க வடிகட்டலை மாற்றவும்.'
                : 'No transitions match this filter. Clear the filter to view the complete 2026–2027 timeline.'}
            </div>
          )}

          {filteredTransits.map((ev) => {
            const guide = TRANSIT_PARIGARAM_GUIDE[ev.id];
            const impact = getTransitInsightForRasi(ev, selectedRasi);
            const dotColor =
              impact.tone === 'alert'
                ? 'bg-[#9E2A2B] ring-[#9E2A2B]/20'
                : impact.tone === 'caution'
                ? 'bg-[#9A6719] ring-[#9A6719]/20'
                : impact.tone === 'favorable'
                ? 'bg-[#1F6B48] ring-[#1F6B48]/20'
                : 'bg-[#7B766C] ring-[#7B766C]/20';
            const badgeCls =
              impact.tone === 'alert'
                ? 'bg-[#9E2A2B]/12 text-[#9E2A2B]'
                : impact.tone === 'caution'
                ? 'bg-[#9A6719]/12 text-[#9A6719]'
                : impact.tone === 'favorable'
                ? 'bg-[#1F6B48]/12 text-[#1F6B48]'
                : 'bg-[#F3F0EA] text-[#5C5850]';

            return (
              <article
                key={ev.id}
                className="relative bg-white border border-[#E6E1D7] rounded-2xl p-5 sm:p-6 space-y-4"
              >
                {/* Timeline node dot */}
                <span
                  className={`absolute -left-[29px] sm:-left-[37px] top-6 w-3.5 h-3.5 rounded-full ring-4 ${dotColor}`}
                  aria-hidden="true"
                />

                {/* Top row: Date + Title + Personal House Badge */}
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 pb-3 border-b border-[#EFECE4]">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono tabular-nums font-semibold text-[#1B1A17]">
                        {ev.dateIso}
                      </span>
                      <span className="text-[#7B766C]">{ev.timeIst}</span>
                      {guide && (
                        <span className="text-[#9A6719] font-medium">
                          · {isTa ? guide.phaseTagTa : guide.phaseTagEn}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1 font-display text-lg sm:text-xl font-semibold text-[#1B1A17]">
                      {isTa ? ev.titleTa : ev.titleEn}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-[#5C5850] leading-relaxed">
                      {guide ? (isTa ? guide.summaryTa : guide.summaryEn) : isTa ? ev.detailTa : ev.detailEn}
                    </p>
                  </div>

                  <div className="shrink-0 md:text-right">
                    <span className={`inline-block px-2.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap ${badgeCls}`}>
                      {isTa ? impact.badgeTa : impact.badgeEn}
                    </span>
                    <p className="mt-1.5 text-[11px] text-[#5C5850] max-w-[260px] leading-snug">
                      {isTa ? impact.noteTa : impact.noteEn}
                    </p>
                  </div>
                </div>

                {/* Recommended Home Parigaram & Charity */}
                {guide && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="bg-[#FAF9F6] border border-[#EFECE4] rounded-xl p-3.5">
                      <strong className="text-[#9E2A2B] block mb-1">
                        {isTa ? 'பரிந்துரைக்கப்படும் பரிகாரம்' : 'Recommended Parigaram'}
                      </strong>
                      <span className="text-[#5C5850] leading-relaxed">
                        {isTa ? guide.homeParigaramTa : guide.homeParigaramEn}
                      </span>
                    </div>
                    <div className="bg-[#FAF9F6] border border-[#EFECE4] rounded-xl p-3.5">
                      <strong className="text-[#1F6B48] block mb-1">
                        {isTa ? 'தான தர்மம் / சேவை' : 'Charity & Seva'}
                      </strong>
                      <span className="text-[#5C5850] leading-relaxed">
                        {isTa ? guide.charityTa : guide.charityEn}
                      </span>
                    </div>
                  </div>
                )}

                {/* List of Places to Visit + Google Maps Links */}
                {guide && guide.places.length > 0 && (
                  <div className="space-y-2.5">
                    <p className="text-xs font-semibold text-[#1B1A17] inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#9E2A2B]" />
                      {isTa
                        ? 'இந்தப் பெயர்ச்சி காலத்தில் செல்ல வேண்டிய திருத்தலங்கள் (Google Maps)'
                        : 'Places You Can Visit During This Transition (Google Maps)'}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {guide.places.map((place) => (
                        <TempleCard key={`${ev.id}-${place.id}`} place={place} isTa={isTa} compact />
                      ))}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Section 3: Complete Kumbakonam Navagraha Circuit Reference */}
      <section className="space-y-4 pt-4 border-t border-[#E6E1D7]">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#1B1A17]">
            {isTa ? 'நவக்கிரகப் பரிகாரத் தலங்கள் முழுப் பட்டியல்' : 'Complete Navagraha Temple Circuit'}
          </h2>
          <p className="text-xs text-[#7B766C] mt-1">
            {isTa
              ? '9 கிரகங்களுக்கும் உரிய முக்கிய திருத்தலங்கள், நேரங்கள் மற்றும் Google Maps வழிகள்.'
              : 'All 9 classical Navagraha shrines around Kumbakonam with timings, mantras, and direct map links.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {NAVAGRAHA_TEMPLES.map((t) => (
            <div
              key={t.id}
              className="bg-white border border-[#E6E1D7] rounded-xl p-4 flex flex-col justify-between gap-3"
            >
              <div>
                <p className="text-[11px] font-semibold text-[#9A6719]">
                  {isTa ? t.planetTa : t.planetEn}
                </p>
                <h3 className="mt-0.5 font-display text-base font-semibold text-[#1B1A17]">
                  {isTa ? t.nameTa : t.nameEn}
                </h3>
                <p className="text-[11px] text-[#7B766C]">
                  {isTa ? t.townTa : t.townEn}
                </p>
                <p className="mt-2 text-xs text-[#5C5850] leading-relaxed">
                  {isTa ? t.remedyTa : t.remedyEn}
                </p>
                <p className="mt-2 text-[10px] font-mono text-[#7B766C]">{t.timings}</p>
              </div>
              <div className="flex items-center gap-2 pt-2 border-t border-[#EFECE4]">
                <a
                  href={mapsSearchUrl(t.mapsQuery)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-h-[36px] px-2.5 inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold border border-[#D3CCBE] rounded-lg bg-[#FAF9F6] hover:bg-[#F3F0EA] text-[#1B1A17] transition-colors"
                >
                  <ExternalLink className="w-3 h-3 text-[#9E2A2B]" />
                  {isTa ? 'Google Maps' : 'Google Maps'}
                </a>
                <a
                  href={mapsDirectionsUrl(t.mapsQuery)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[36px] px-2.5 inline-flex items-center justify-center gap-1 text-[11px] font-semibold rounded-lg bg-[#1B1A17] text-white hover:bg-[#33312C] transition-colors whitespace-nowrap"
                >
                  <Navigation className="w-3 h-3" />
                  {isTa ? 'வழி' : 'Route'}
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 4: Expanded Searchable Sacred Parigaram Temples Directory */}
      <section className="space-y-5 pt-4 border-t border-[#E6E1D7]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1B1A17]">
              {isTa
                ? `அனைத்துப் பரிகாரத் திருத்தலங்கள் (${PARIGARAM_TEMPLE_CATALOG.length})`
                : `All Parihara & Dosham Shrines Directory (${PARIGARAM_TEMPLE_CATALOG.length})`}
            </h2>
            <p className="text-xs text-[#7B766C] mt-1">
              {isTa
                ? 'சனி, ராகு–கேது, செவ்வாய், குரு, ஆயுள் & நவக்கிரகப் பரிகாரத் தலங்களைத் தேடி நேரடி Google Maps வழியைப் பெறலாம்.'
                : 'Search Tamil Nadu & pan-Indian parihara shrines by planet, dosham, deity, or town with timings & Google Maps links.'}
            </p>
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-[#7B766C] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={templeQuery}
              onChange={(e) => setTempleQuery(e.target.value)}
              placeholder={isTa ? 'கோயில், ஊர், கிரகம் தேடு...' : 'Search temple, planet, city...'}
              className="w-full min-h-[40px] pl-9 pr-3 text-xs bg-white border border-[#D3CCBE] rounded-lg text-[#1B1A17]"
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {TEMPLE_CATEGORY_LABELS.map((cat) => (
            <button
              type="button"
              key={cat.key}
              onClick={() => setTempleCategory(cat.key)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 min-h-[38px] transition-colors ${
                templeCategory === cat.key
                  ? 'bg-[#9E2A2B] text-white'
                  : 'bg-white border border-[#E6E1D7] text-[#5C5850] hover:bg-[#F3F0EA]'
              }`}
            >
              {isTa ? cat.ta : cat.en}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTemples.map((place) => (
            <TempleCard key={`dir-${place.id}`} place={place} isTa={isTa} />
          ))}
        </div>

        {filteredTemples.length === 0 && (
          <p className="text-sm text-[#7B766C] text-center py-6 bg-white border border-[#E6E1D7] rounded-xl">
            {isTa ? 'தேடலுக்குப் பொருந்தும் கோயில்கள் இல்லை.' : 'No temples match that search or filter.'}
          </p>
        )}
      </section>
    </div>
  );
}

function TempleCard({
  place,
  isTa,
  compact = false,
}: {
  place: TemplePlace;
  isTa: boolean;
  compact?: boolean;
}) {
  return (
    <div
      className={`border border-[#E6E1D7] rounded-xl flex flex-col justify-between gap-3 ${
        compact ? 'bg-[#FAF9F6] p-3.5' : 'bg-[#FAF9F6] p-4'
      }`}
    >
      <div className="space-y-1">
        <p className="text-[10px] font-semibold text-[#9A6719] uppercase tracking-wide">
          {isTa ? place.deityTa : place.deityEn}
        </p>
        <h4 className="font-display text-sm sm:text-[15px] font-semibold text-[#1B1A17] leading-snug">
          {isTa ? place.nameTa : place.nameEn}
        </h4>
        <p className="text-[11px] text-[#7B766C]">{isTa ? place.townTa : place.townEn}</p>
        <p className="text-xs text-[#5C5850] leading-relaxed pt-1">
          {isTa ? place.reasonTa : place.reasonEn}
        </p>
        <p className="text-[10px] text-[#7B766C] flex items-center gap-1 pt-1">
          <Clock className="w-3 h-3 shrink-0" />
          <span>{place.timings}</span>
        </p>
        <p className="text-[10px] font-medium text-[#1F6B48]">
          {isTa ? `சிறந்த நாள்: ${place.bestDayTa}` : `Best: ${place.bestDayEn}`}
        </p>
      </div>

      <div className="flex items-center gap-2 pt-2 border-t border-[#E6E1D7]">
        <a
          href={mapsSearchUrl(place.mapsQuery)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 min-h-[36px] px-2.5 inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold border border-[#D3CCBE] bg-white hover:bg-[#F3F0EA] text-[#1B1A17] rounded-lg transition-colors whitespace-nowrap"
        >
          <ExternalLink className="w-3 h-3 text-[#9E2A2B]" />
          {isTa ? 'வரைபடம்' : 'Open Maps'}
        </a>
        <a
          href={mapsDirectionsUrl(place.mapsQuery)}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[36px] px-2.5 inline-flex items-center justify-center gap-1 text-[11px] font-semibold bg-[#9E2A2B] hover:bg-[#7D1E1F] text-white rounded-lg transition-colors whitespace-nowrap"
        >
          <Navigation className="w-3 h-3" />
          {isTa ? 'வழித்தடம்' : 'Directions'}
        </a>
      </div>
    </div>
  );
}
