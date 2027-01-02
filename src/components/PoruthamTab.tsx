import { useMemo, useState } from 'react';
import { ArrowLeftRight, CheckCircle2, Flame, MapPin, Printer, Share2, Sparkles, Stars, Type } from 'lucide-react';
import { NAKSHATRAS, RASIS } from '../data/constants';
import { calculateChart } from '../engine/ephemeris';
import {
  computeBestMatchesForPerson,
  evaluateNamePorutham,
  evaluatePorutham,
  evaluatePreMarriageParigaram,
} from '../engine/porutham';
import { PoruthamFlowChart } from './AstroFlowChart';
import { SouthIndianChart } from './SouthIndianChart';
import type { AyanamsaSystem, BirthProfile, Language } from '../types/astro';

interface PoruthamTabProps {
  lang: Language;
  profiles: BirthProfile[];
  ayanamsa: AyanamsaSystem;
}

export function PoruthamTab({ lang, profiles, ayanamsa }: PoruthamTabProps) {
  const [inputMode, setInputMode] = useState<'profile' | 'star' | 'name'>('profile');

  const defaultBride = profiles.find((p) => p.gender === 'female') || profiles[0];
  const defaultGroom = profiles.find((p) => p.gender === 'male') || profiles[0];

  const [brideProfileId, setBrideProfileId] = useState(defaultBride.id);
  const [groomProfileId, setGroomProfileId] = useState(defaultGroom.id);

  const [brideName, setBrideName] = useState(defaultBride.name || 'Jamuna');
  const [brideRasi, setBrideRasi] = useState(9); // Makaram
  const [brideStar, setBrideStar] = useState(20); // Uthiradam
  const [brideGothram, setBrideGothram] = useState(defaultBride.gothram || '');

  const [groomName, setGroomName] = useState(defaultGroom.name || 'Karthik');
  const [groomRasi, setGroomRasi] = useState(10); // Kumbam
  const [groomStar, setGroomStar] = useState(23); // Sathayam
  const [groomGothram, setGroomGothram] = useState(defaultGroom.gothram || '');

  const [aiReading, setAiReading] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [bestMatchSide, setBestMatchSide] = useState<'both' | 'bride' | 'groom'>('both');

  const swapCouple = () => {
    if (inputMode === 'profile') {
      const prevB = brideProfileId;
      setBrideProfileId(groomProfileId);
      setGroomProfileId(prevB);
    } else {
      const prevN = brideName;
      const prevR = brideRasi;
      const prevS = brideStar;
      const prevG = brideGothram;
      setBrideName(groomName);
      setBrideRasi(groomRasi);
      setBrideStar(groomStar);
      setBrideGothram(groomGothram);
      setGroomName(prevN);
      setGroomRasi(prevR);
      setGroomStar(prevS);
      setGroomGothram(prevG);
    }
  };

  const effectiveNames = useMemo(() => {
    if (inputMode === 'profile') {
      const bp = profiles.find((p) => p.id === brideProfileId) || profiles[0];
      const gp = profiles.find((p) => p.id === groomProfileId) || profiles[0];
      return { bName: bp.name, gName: gp.name };
    }
    return {
      bName: brideName || (lang === 'ta' ? 'பெண்' : 'Bride'),
      gName: groomName || (lang === 'ta' ? 'ஆண்' : 'Groom'),
    };
  }, [inputMode, profiles, brideProfileId, groomProfileId, brideName, groomName, lang]);

  const nameMatch = useMemo(
    () => evaluateNamePorutham(effectiveNames.bName, effectiveNames.gName),
    [effectiveNames.bName, effectiveNames.gName]
  );

  const coupleCharts = useMemo(() => {
    if (inputMode !== 'profile') return null;
    const bp = profiles.find((p) => p.id === brideProfileId) || profiles[0];
    const gp = profiles.find((p) => p.id === groomProfileId) || profiles[0];
    if (!bp || !gp) return null;
    return {
      bride: calculateChart(bp, ayanamsa),
      groom: calculateChart(gp, ayanamsa),
    };
  }, [inputMode, profiles, brideProfileId, groomProfileId, ayanamsa]);

  const result = useMemo(() => {
    if (coupleCharts) {
      const bc = coupleCharts.bride;
      const gc = coupleCharts.groom;
      return evaluatePorutham({
        brideName: bc.profile.name,
        groomName: gc.profile.name,
        brideRasi: bc.moonRasiIndex,
        brideNakshatra: bc.moonNakshatraIndex,
        groomRasi: gc.moonRasiIndex,
        groomNakshatra: gc.moonNakshatraIndex,
        brideChart: bc,
        groomChart: gc,
        brideGothram: bc.profile.gothram || brideGothram || undefined,
        groomGothram: gc.profile.gothram || groomGothram || undefined,
      });
    }
    if (inputMode === 'name') {
      return evaluatePorutham({
        brideName: effectiveNames.bName,
        groomName: effectiveNames.gName,
        brideRasi: nameMatch.bride.rasiIndex,
        brideNakshatra: nameMatch.bride.nakshatraIndex,
        groomRasi: nameMatch.groom.rasiIndex,
        groomNakshatra: nameMatch.groom.nakshatraIndex,
        brideGothram: brideGothram || undefined,
        groomGothram: groomGothram || undefined,
      });
    }
    return evaluatePorutham({
      brideName: effectiveNames.bName,
      groomName: effectiveNames.gName,
      brideRasi,
      brideNakshatra: brideStar,
      groomRasi,
      groomNakshatra: groomStar,
      brideGothram: brideGothram || undefined,
      groomGothram: groomGothram || undefined,
    });
  }, [
    inputMode,
    coupleCharts,
    effectiveNames.bName,
    effectiveNames.gName,
    nameMatch.bride.rasiIndex,
    nameMatch.bride.nakshatraIndex,
    nameMatch.groom.rasiIndex,
    nameMatch.groom.nakshatraIndex,
    brideRasi,
    brideStar,
    groomRasi,
    groomStar,
    brideGothram,
    groomGothram,
  ]);

  const preMarriageParigarams = useMemo(
    () => evaluatePreMarriageParigaram(result, coupleCharts?.bride ?? null, coupleCharts?.groom ?? null),
    [result, coupleCharts]
  );

  const bestForBride = useMemo(
    () =>
      computeBestMatchesForPerson({
        role: 'bride_seeking_groom',
        subjectName: result.brideName,
        subjectRasi: result.brideRasi,
        subjectNakshatra: result.brideNakshatra,
        subjectChart: coupleCharts?.bride ?? null,
      }),
    [result.brideName, result.brideRasi, result.brideNakshatra, coupleCharts]
  );

  const bestForGroom = useMemo(
    () =>
      computeBestMatchesForPerson({
        role: 'groom_seeking_bride',
        subjectName: result.groomName,
        subjectRasi: result.groomRasi,
        subjectNakshatra: result.groomNakshatra,
        subjectChart: coupleCharts?.groom ?? null,
      }),
    [result.groomName, result.groomRasi, result.groomNakshatra, coupleCharts]
  );

  const applyRecommendedPartner = (
    role: 'bride_seeking_groom' | 'groom_seeking_bride',
    candRasi: number,
    candStar: number
  ) => {
    setInputMode('star');
    setBrideName(result.brideName);
    setGroomName(result.groomName);
    if (role === 'bride_seeking_groom') {
      setBrideRasi(result.brideRasi);
      setBrideStar(result.brideNakshatra);
      setGroomRasi(candRasi);
      setGroomStar(candStar);
    } else {
      setGroomRasi(result.groomRasi);
      setGroomStar(result.groomNakshatra);
      setBrideRasi(candRasi);
      setBrideStar(candStar);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const verdictColor =
    result.verdict === 'uthamam'
      ? '#1F6B48'
      : result.verdict === 'madhyamam'
      ? '#9A6719'
      : '#9E2A2B';

  const verdictLabel =
    result.verdict === 'uthamam'
      ? lang === 'ta'
        ? 'உத்தமம்'
        : 'Uthamam'
      : result.verdict === 'madhyamam'
      ? lang === 'ta'
        ? 'மத்திமம்'
        : 'Madhyamam'
      : lang === 'ta'
      ? 'அதமம்'
      : 'Athamam';

  const arcRadius = 56;
  const arcCirc = 2 * Math.PI * arcRadius;
  const arcOffset = arcCirc * (1 - result.totalScore / 10);

  const handleWhatsAppShare = () => {
    const text =
      lang === 'ta'
        ? `வேலாயுதம் ஆஸ்ட்ரோ 10 பொருத்தம்: ${result.brideName} (${NAKSHATRAS[result.brideNakshatra].ta}) × ${result.groomName} (${NAKSHATRAS[result.groomNakshatra].ta}) = ${result.totalScore}/10 (${verdictLabel}). ரஜ்ஜு: ${result.rajjuSafe ? 'உண்டு' : 'இல்லை'}, வேதை: ${result.vedhaiSafe ? 'இல்லை' : 'தோஷம்'}.`
        : `Velayutham Astro 10-Porutham: ${result.brideName} (${NAKSHATRAS[result.brideNakshatra].en}) × ${result.groomName} (${NAKSHATRAS[result.groomNakshatra].en}) = ${result.totalScore}/10 (${verdictLabel}). Rajju: ${result.rajjuSafe ? 'Safe' : 'Mismatch'}, Vedhai: ${result.vedhaiSafe ? 'Safe' : 'Afflicted'}.`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  const handleAiGuidance = async () => {
    setAiLoading(true);
    setAiError(null);
    try {
      const resp = await fetch('/api/astro/guidance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: lang,
          contextType: 'porutham',
          payload: {
            bride: result.brideName,
            groom: result.groomName,
            score: `${result.totalScore}/10`,
            verdict: verdictLabel,
            rajju: result.rajjuGroupEn,
            rajjuSafe: result.rajjuSafe,
            vedhaiSafe: result.vedhaiSafe,
            chevvaiNote: result.chevvaiNoteEn,
            dasaSandhi: result.dasaSandhi.noteEn,
          },
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Could not generate reading.');
      setAiReading(data.guidance || '');
    } catch (err: unknown) {
      setAiError(err instanceof Error ? err.message : 'Unable to generate guidance.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-8 pb-10 print-container">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6E1D7] pb-6">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#1B1A17]">
            {lang === 'ta' ? 'திருமணப் பொருத்தம் (10 பொருத்தம் & தோஷம்)' : 'Marriage Matching (10 Porutham & Dosham)'}
          </h1>
          <p className="text-sm text-[#5C5850] mt-1">
            {lang === 'ta'
              ? 'பெண் நட்சத்திரத்தில் இருந்து ஆண் நட்சத்திரம் வரை மரபுப்படி கணக்கிடப்படுகிறது.'
              : 'Counted strictly from Bride’s Nakshatra to Groom’s Nakshatra with Rajju, Vedhai, Chevvai & Dasa Sandhi audits.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F3F0EA] rounded-lg border border-[#E6E1D7]">
            <button
              type="button"
              onClick={() => setInputMode('profile')}
              className={`px-3 py-2 text-xs font-medium rounded-md whitespace-nowrap min-h-[38px] ${
                inputMode === 'profile' ? 'bg-white text-[#1B1A17] shadow-sm' : 'text-[#5C5850]'
              }`}
            >
              {lang === 'ta' ? 'ஜாதகம் வழியாக' : 'Full Profiles'}
            </button>
            <button
              type="button"
              onClick={() => setInputMode('star')}
              className={`px-3 py-2 text-xs font-medium rounded-md whitespace-nowrap min-h-[38px] ${
                inputMode === 'star' ? 'bg-white text-[#1B1A17] shadow-sm' : 'text-[#5C5850]'
              }`}
            >
              {lang === 'ta' ? 'நட்சத்திரம் வழியாக' : 'By Star & Rasi'}
            </button>
            <button
              type="button"
              onClick={() => setInputMode('name')}
              className={`px-3 py-2 text-xs font-medium rounded-md whitespace-nowrap min-h-[38px] inline-flex items-center gap-1.5 ${
                inputMode === 'name' ? 'bg-white text-[#9E2A2B] font-semibold shadow-sm' : 'text-[#5C5850]'
              }`}
            >
              <Type className="w-3.5 h-3.5" />
              {lang === 'ta' ? 'பெயர் பொருத்தம்' : 'By Name'}
            </button>
          </div>
          <button
            type="button"
            onClick={swapCouple}
            className="min-h-[42px] px-3 text-xs font-semibold rounded-lg border border-[#D3CCBE] bg-white hover:bg-[#F3F0EA] text-[#1B1A17] inline-flex items-center gap-1.5 whitespace-nowrap"
            title={lang === 'ta' ? 'பெண் / ஆண் இடமாற்று' : 'Swap Bride & Groom'}
          >
            <ArrowLeftRight className="w-3.5 h-3.5 text-[#9E2A2B]" />
            {lang === 'ta' ? 'இடமாற்று' : 'Swap'}
          </button>
        </div>
      </div>

      {/* Dual Bride & Groom Selector */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 no-print">
        <div className="bg-white border border-[#E6E1D7] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#9E2A2B]">
              {lang === 'ta' ? 'மணமகள் (பெண்)' : 'Bride (Manamagal)'}
            </h2>
            <span className="text-[11px] font-mono text-[#7B766C]">
              {lang === 'ta' ? 'எண்ணிக்கை தொடக்கம்' : 'Count Base'}
            </span>
          </div>
          {inputMode === 'profile' ? (
            <select
              value={brideProfileId}
              onChange={(e) => setBrideProfileId(e.target.value)}
              className="w-full min-h-[44px] px-3 text-sm border border-[#D3CCBE] rounded-lg bg-[#FAF9F6]"
            >
              {profiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {p.dob} ({p.place})
                </option>
              ))}
            </select>
          ) : inputMode === 'name' ? (
            <div className="space-y-2.5">
              <input
                type="text"
                value={brideName}
                onChange={(e) => setBrideName(e.target.value)}
                placeholder={lang === 'ta' ? 'மணமகள் பெயர் உள்ளிடவும் (எ.கா: ஜமுனா)' : 'Enter Bride name (e.g. Jamuna)'}
                className="w-full min-h-[44px] px-3 text-sm border border-[#D3CCBE] rounded-lg bg-[#FAF9F6]"
              />
              <p className="text-xs text-[#5C5850]">
                {lang === 'ta'
                  ? `நாம நட்சத்திரம் ("${nameMatch.bride.matchedSyllable}"): ${NAKSHATRAS[nameMatch.bride.nakshatraIndex].ta} · ${RASIS[nameMatch.bride.rasiIndex].ta} · எண் ${nameMatch.bride.chaldeanNumber}`
                  : `Nama Star ("${nameMatch.bride.matchedSyllable}"): ${NAKSHATRAS[nameMatch.bride.nakshatraIndex].en} · ${RASIS[nameMatch.bride.rasiIndex].en} · Chaldean #${nameMatch.bride.chaldeanNumber}`}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={brideName}
                onChange={(e) => setBrideName(e.target.value)}
                placeholder={lang === 'ta' ? 'பெயர்' : 'Name'}
                className="min-h-[44px] px-3 text-sm border border-[#D3CCBE] rounded-lg bg-[#FAF9F6]"
              />
              <select
                value={brideRasi}
                onChange={(e) => setBrideRasi(Number(e.target.value))}
                className="min-h-[44px] px-2 text-sm border border-[#D3CCBE] rounded-lg bg-[#FAF9F6]"
              >
                {RASIS.map((r) => (
                  <option key={r.index} value={r.index}>
                    {lang === 'ta' ? r.ta : r.sanskrit}
                  </option>
                ))}
              </select>
              <select
                value={brideStar}
                onChange={(e) => setBrideStar(Number(e.target.value))}
                className="min-h-[44px] px-2 text-sm border border-[#D3CCBE] rounded-lg bg-[#FAF9F6]"
              >
                {NAKSHATRAS.map((n) => (
                  <option key={n.index} value={n.index}>
                    {lang === 'ta' ? n.ta : n.en}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="pt-1">
            <input
              type="text"
              value={brideGothram}
              onChange={(e) => setBrideGothram(e.target.value)}
              placeholder={lang === 'ta' ? 'கோத்திரம் (விருப்பம் — எ.கா: காசியப)' : 'Bride Gothram (optional — e.g. Kashyapa)'}
              className="w-full min-h-[38px] px-3 text-xs border border-[#E6E1D7] rounded-lg bg-[#FAF9F6]"
            />
          </div>
        </div>

        <div className="bg-white border border-[#E6E1D7] rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#36454F]">
              {lang === 'ta' ? 'மணமகன் (ஆண்)' : 'Groom (Manamagan)'}
            </h2>
            <span className="text-[11px] font-mono text-[#7B766C]">
              {lang === 'ta' ? 'பொருத்த இலக்கு' : 'Target Match'}
            </span>
          </div>
          {inputMode === 'profile' ? (
            <select
              value={groomProfileId}
              onChange={(e) => setGroomProfileId(e.target.value)}
              className="w-full min-h-[44px] px-3 text-sm border border-[#D3CCBE] rounded-lg bg-[#FAF9F6]"
            >
              {profiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {p.dob} ({p.place})
                </option>
              ))}
            </select>
          ) : inputMode === 'name' ? (
            <div className="space-y-2.5">
              <input
                type="text"
                value={groomName}
                onChange={(e) => setGroomName(e.target.value)}
                placeholder={lang === 'ta' ? 'மணமகன் பெயர் உள்ளிடவும் (எ.கா: கார்த்திக்)' : 'Enter Groom name (e.g. Karthik)'}
                className="w-full min-h-[44px] px-3 text-sm border border-[#D3CCBE] rounded-lg bg-[#FAF9F6]"
              />
              <p className="text-xs text-[#5C5850]">
                {lang === 'ta'
                  ? `நாம நட்சத்திரம் ("${nameMatch.groom.matchedSyllable}"): ${NAKSHATRAS[nameMatch.groom.nakshatraIndex].ta} · ${RASIS[nameMatch.groom.rasiIndex].ta} · எண் ${nameMatch.groom.chaldeanNumber}`
                  : `Nama Star ("${nameMatch.groom.matchedSyllable}"): ${NAKSHATRAS[nameMatch.groom.nakshatraIndex].en} · ${RASIS[nameMatch.groom.rasiIndex].en} · Chaldean #${nameMatch.groom.chaldeanNumber}`}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={groomName}
                onChange={(e) => setGroomName(e.target.value)}
                placeholder={lang === 'ta' ? 'பெயர்' : 'Name'}
                className="min-h-[44px] px-3 text-sm border border-[#D3CCBE] rounded-lg bg-[#FAF9F6]"
              />
              <select
                value={groomRasi}
                onChange={(e) => setGroomRasi(Number(e.target.value))}
                className="min-h-[44px] px-2 text-sm border border-[#D3CCBE] rounded-lg bg-[#FAF9F6]"
              >
                {RASIS.map((r) => (
                  <option key={r.index} value={r.index}>
                    {lang === 'ta' ? r.ta : r.sanskrit}
                  </option>
                ))}
              </select>
              <select
                value={groomStar}
                onChange={(e) => setGroomStar(Number(e.target.value))}
                className="min-h-[44px] px-2 text-sm border border-[#D3CCBE] rounded-lg bg-[#FAF9F6]"
              >
                {NAKSHATRAS.map((n) => (
                  <option key={n.index} value={n.index}>
                    {lang === 'ta' ? n.ta : n.en}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="pt-1">
            <input
              type="text"
              value={groomGothram}
              onChange={(e) => setGroomGothram(e.target.value)}
              placeholder={lang === 'ta' ? 'கோத்திரம் (விருப்பம் — எ.கா: பரத்வாஜ)' : 'Groom Gothram (optional — e.g. Bharadwaja)'}
              className="w-full min-h-[38px] px-3 text-xs border border-[#E6E1D7] rounded-lg bg-[#FAF9F6]"
            />
          </div>
        </div>
      </section>

      {/* Name Porutham (Nama Nakshatra + Numerology Vibration) Panel */}
      <section className="bg-[#FAF7F1] border border-[#E6E1D7] rounded-2xl p-5 sm:p-6 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-[#9A6719]">
              {lang === 'ta' ? 'பெயர் பொருத்தம் & நாம நட்சத்திரம்' : 'Name Porutham (Nama Nakshatra & Numerology)'}
            </p>
            <h3 className="font-display text-lg font-semibold text-[#1B1A17]">
              {effectiveNames.bName} × {effectiveNames.gName}
            </h3>
          </div>
          <span
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg border ${
              nameMatch.numerologyMatch === 'harmonious'
                ? 'border-[#1F6B48]/30 bg-[#1F6B48]/10 text-[#1F6B48]'
                : nameMatch.numerologyMatch === 'complementary'
                ? 'border-[#9A6719]/30 bg-[#9A6719]/10 text-[#9A6719]'
                : 'border-[#9E2A2B]/30 bg-[#9E2A2B]/10 text-[#9E2A2B]'
            }`}
          >
            {lang === 'ta'
              ? `பெயர் மதிப்பு: ${nameMatch.numerologyScore}/10 · கூட்டு எண் ${nameMatch.combinedNumber}`
              : `Name Harmony: ${nameMatch.numerologyScore}/10 · Combined #${nameMatch.combinedNumber}`}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="bg-white border border-[#E6E1D7] rounded-xl p-3.5">
            <p className="text-[#7B766C]">{lang === 'ta' ? 'மணமகள் பெயர் நட்சத்திரம்' : 'Bride Nama Nakshatra'}</p>
            <p className="mt-1 font-semibold text-[#1B1A17]">
              {lang === 'ta'
                ? `${NAKSHATRAS[nameMatch.bride.nakshatraIndex].ta} · ${RASIS[nameMatch.bride.rasiIndex].ta}`
                : `${NAKSHATRAS[nameMatch.bride.nakshatraIndex].en} · ${RASIS[nameMatch.bride.rasiIndex].en}`}
            </p>
            <p className="text-[11px] font-mono text-[#7B766C] mt-0.5">
              "{nameMatch.bride.matchedSyllable}" · Pada {nameMatch.bride.pada} · #{nameMatch.bride.chaldeanNumber}
            </p>
          </div>
          <div className="bg-white border border-[#E6E1D7] rounded-xl p-3.5">
            <p className="text-[#7B766C]">{lang === 'ta' ? 'மணமகன் பெயர் நட்சத்திரம்' : 'Groom Nama Nakshatra'}</p>
            <p className="mt-1 font-semibold text-[#1B1A17]">
              {lang === 'ta'
                ? `${NAKSHATRAS[nameMatch.groom.nakshatraIndex].ta} · ${RASIS[nameMatch.groom.rasiIndex].ta}`
                : `${NAKSHATRAS[nameMatch.groom.nakshatraIndex].en} · ${RASIS[nameMatch.groom.rasiIndex].en}`}
            </p>
            <p className="text-[11px] font-mono text-[#7B766C] mt-0.5">
              "{nameMatch.groom.matchedSyllable}" · Pada {nameMatch.groom.pada} · #{nameMatch.groom.chaldeanNumber}
            </p>
          </div>
          <div className="bg-white border border-[#E6E1D7] rounded-xl p-3.5">
            <p className="text-[#7B766C]">{lang === 'ta' ? 'பெயர் வழி 10-பொருத்தம்' : 'Name-Based 10-Porutham'}</p>
            <p className="mt-1 font-semibold text-[#9E2A2B] font-mono tabular-nums">
              {nameMatch.poruthamByNames.totalScore}/10
            </p>
            <p className="text-[11px] text-[#5C5850] mt-0.5">
              {lang === 'ta' ? nameMatch.poruthamByNames.summaryTa : nameMatch.poruthamByNames.summaryEn}
            </p>
          </div>
        </div>
        <p className="text-xs text-[#5C5850] leading-relaxed">
          {lang === 'ta' ? nameMatch.noteTa : nameMatch.noteEn}
        </p>
      </section>

      {/* Side-by-Side Matrimony Couple Rasi (D-1) Katam Comparison with Scoring Marks */}
      {coupleCharts && (
        <section className="bg-white border border-[#DADCE0] rounded-3xl p-6 sm:p-7 space-y-5 shadow-[0_1px_3px_rgba(60,64,67,0.1)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E8EAED] pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1A73E8]">
                {lang === 'ta' ? 'மணமகள் & மணமகன் ஜாதகக் கட்ட ஒப்பீடு' : 'Bride & Groom Jathagam Katam Comparison'}
              </p>
              <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#1B1A17] mt-1">
                {lang === 'ta' ? 'இரு ஜாதகக் கட்டங்கள் & பொருத்த மதிப்பெண்கள்' : 'Side-by-Side Katam & Scoring Marks (10/10)'}
              </h3>
              <p className="text-xs sm:text-sm text-[#5C5850] mt-1">
                {lang === 'ta'
                  ? `${coupleCharts.bride.profile.name} (பெண்) மற்றும் ${coupleCharts.groom.profile.name} (ஆண்) ராசிக் கட்டங்கள் மற்றும் சிறப்பு பொருத்தப் புள்ளிகள்.`
                  : `Comparative D-1 Rasi grid and classical scoring marks for ${coupleCharts.bride.profile.name} × ${coupleCharts.groom.profile.name}.`}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3.5 py-1.5 rounded-full bg-[#E8F0FE] text-[#1967D2] text-xs font-semibold font-mono tabular-nums">
                {result.totalScore} / 10
              </span>
              <span className="px-3.5 py-1.5 rounded-full bg-[#E6F4EA] text-[#137333] text-xs font-semibold">
                {result.rajjuSafe ? (lang === 'ta' ? 'ரஜ்ஜு: நன்று' : 'Rajju: Safe') : (lang === 'ta' ? 'ரஜ்ஜு: கவனம்' : 'Rajju: Mismatch')}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3 bg-[#F8F9FA] border border-[#DADCE0] rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-[#9E2A2B]">
                  {lang === 'ta' ? `மணமகள்: ${coupleCharts.bride.profile.name}` : `Bride: ${coupleCharts.bride.profile.name}`}
                </p>
                <span className="text-[11px] font-mono text-[#5C5850]">
                  {RASIS[coupleCharts.bride.moonRasiIndex].ta} ராசி
                </span>
              </div>
              <SouthIndianChart chart={coupleCharts.bride} mode="rasi" lang={lang} />
            </div>

            <div className="space-y-3 bg-[#F8F9FA] border border-[#DADCE0] rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-[#1967D2]">
                  {lang === 'ta' ? `மணமகன்: ${coupleCharts.groom.profile.name}` : `Groom: ${coupleCharts.groom.profile.name}`}
                </p>
                <span className="text-[11px] font-mono text-[#5C5850]">
                  {RASIS[coupleCharts.groom.moonRasiIndex].ta} ராசி
                </span>
              </div>
              <SouthIndianChart chart={coupleCharts.groom} mode="rasi" lang={lang} />
            </div>
          </div>
        </section>
      )}

      {/* Compatibility Verdict Gauge Card */}
      <section className="bg-white border border-[#E6E1D7] rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center gap-8">
        <div className="relative w-36 h-36 shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 132 132">
            <circle cx="66" cy="66" r={arcRadius} fill="none" stroke="#EFECE4" strokeWidth="10" />
            <circle
              cx="66"
              cy="66"
              r={arcRadius}
              fill="none"
              stroke={verdictColor}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={arcCirc}
              strokeDashoffset={arcOffset}
              className="transition-all duration-500"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono tabular-nums text-3xl font-semibold text-[#1B1A17]">
              {result.totalScore}
            </span>
            <span className="text-[11px] text-[#7B766C]">/ 10</span>
          </div>
        </div>

        <div className="flex-1 text-center md:text-left">
          <p className="text-xs font-medium text-[#7B766C]">
            {result.brideName} ({lang === 'ta' ? NAKSHATRAS[result.brideNakshatra].ta : NAKSHATRAS[result.brideNakshatra].en})
            {' × '}
            {result.groomName} ({lang === 'ta' ? NAKSHATRAS[result.groomNakshatra].ta : NAKSHATRAS[result.groomNakshatra].en})
            {' · '}
            {lang === 'ta' ? `எண்ணிக்கை: ${result.starCount}` : `Star count: ${result.starCount}`}
          </p>
          <h2 className="mt-1 font-display text-3xl font-semibold" style={{ color: verdictColor }}>
            {verdictLabel}
          </h2>
          <p className="mt-2 text-sm text-[#5C5850] max-w-2xl">
            {lang === 'ta' ? result.summaryTa : result.summaryEn}
          </p>

          <div className="mt-5 flex flex-wrap justify-center md:justify-start gap-2 no-print">
            <button
              type="button"
              onClick={handleWhatsAppShare}
              className="min-h-[42px] px-4 inline-flex items-center gap-1.5 text-xs font-medium border border-[#D3CCBE] rounded-lg hover:bg-[#F3F0EA]"
            >
              <Share2 className="w-3.5 h-3.5" />
              {lang === 'ta' ? 'வாட்ஸ்அப் பகிர்வு' : 'Share Summary'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[42px] px-4 inline-flex items-center gap-1.5 text-xs font-medium border border-[#D3CCBE] rounded-lg hover:bg-[#F3F0EA]"
            >
              <Printer className="w-3.5 h-3.5" />
              {lang === 'ta' ? 'PDF அச்சிடுக' : 'Print Bilingual PDF'}
            </button>
            <button
              type="button"
              onClick={handleAiGuidance}
              disabled={aiLoading}
              className="min-h-[42px] px-4 inline-flex items-center gap-1.5 text-xs font-medium bg-[#1B1A17] text-white rounded-lg hover:bg-[#33312C] disabled:opacity-60"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {aiLoading ? (lang === 'ta' ? 'தயாரிக்கிறது...' : 'Generating...') : lang === 'ta' ? 'ஆலோசனை சுருக்கம்' : 'Counsel Notes'}
            </button>
          </div>
        </div>
      </section>

      {aiError && <p className="text-sm text-[#9E2A2B]">{aiError}</p>}
      {aiReading && (
        <div className="bg-[#FAF7F1] border border-[#D3CCBE] rounded-xl p-5 text-sm text-[#1B1A17] leading-relaxed whitespace-pre-line">
          {aiReading}
        </div>
      )}

      {/* Interactive Marriage Matching Decision Flow */}
      <PoruthamFlowChart result={result} lang={lang} />

      {/* 10 Porutham Matrix Table */}
      <section className="bg-white border border-[#E6E1D7] rounded-2xl overflow-x-auto">
        <div className="px-6 py-4 border-b border-[#E6E1D7]">
          <h3 className="font-display text-lg font-semibold text-[#1B1A17]">
            {lang === 'ta' ? '10 பொருத்த அட்டவணை' : '10-Porutham Breakdown'}
          </h3>
        </div>
        <table className="w-full text-left text-sm min-w-[680px]">
          <thead>
            <tr className="border-b border-[#E6E1D7] bg-[#FAF9F6] text-xs font-medium text-[#7B766C]">
              <th className="py-3 px-5">{lang === 'ta' ? 'பொருத்தம்' : 'Porutham'}</th>
              <th className="py-3 px-4">{lang === 'ta' ? 'நோக்கம்' : 'Domain'}</th>
              <th className="py-3 px-4">{lang === 'ta' ? 'கணக்கீடு' : 'Evaluation'}</th>
              <th className="py-3 px-5 text-right">{lang === 'ta' ? 'முடிவு' : 'Status'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFECE4]">
            {result.items.map((item) => (
              <tr key={item.id} className={item.priority === 'mandatory' ? 'bg-[#FAF9F6]/60' : ''}>
                <td className="py-3.5 px-5 font-semibold text-[#1B1A17]">
                  {lang === 'ta' ? item.nameTa : item.nameEn}
                  {item.priority === 'mandatory' && (
                    <span className="ml-1.5 text-[11px] font-medium text-[#9E2A2B]">
                      {lang === 'ta' ? '(கட்டாயம்)' : '(Mandatory)'}
                    </span>
                  )}
                </td>
                <td className="py-3.5 px-4 text-[#5C5850]">{lang === 'ta' ? item.domainTa : item.domainEn}</td>
                <td className="py-3.5 px-4 text-xs text-[#5C5850]">{lang === 'ta' ? item.detailTa : item.detailEn}</td>
                <td className="py-3.5 px-5 text-right font-semibold whitespace-nowrap">
                  <span
                    className={
                      item.status === 'match'
                        ? 'text-[#1F6B48]'
                        : item.status === 'partial'
                        ? 'text-[#9A6719]'
                        : 'text-[#9E2A2B]'
                    }
                  >
                    {item.status === 'match'
                      ? lang === 'ta'
                        ? 'உண்டு'
                        : 'Match'
                      : item.status === 'partial'
                      ? lang === 'ta'
                        ? 'மத்திமம்'
                        : 'Partial'
                      : lang === 'ta'
                      ? 'இல்லை'
                      : 'Mismatch'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Mandatory Deep Horoscope Checks (Balanced 5-Card Grid) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <AuditCard
          title={lang === 'ta' ? 'செவ்வாய் தோஷம்' : 'Chevvai Dosham'}
          statusText={result.chevvaiCompatible ? (lang === 'ta' ? 'பொருந்தும்' : 'Balanced') : lang === 'ta' ? 'வேறுபாடு' : 'Review'}
          ok={result.chevvaiCompatible}
          desc={lang === 'ta' ? result.chevvaiNoteTa : result.chevvaiNoteEn}
        />
        <AuditCard
          title={lang === 'ta' ? 'ராகு–கேது / நாகதோஷம்' : 'Rahu–Ketu / Nagadosham'}
          statusText={result.nagaCompatible ? (lang === 'ta' ? 'சரி' : 'Clear / Balanced') : lang === 'ta' ? 'கவனம்' : 'Review'}
          ok={result.nagaCompatible}
          desc={lang === 'ta' ? result.nagaNoteTa : result.nagaNoteEn}
        />
        <AuditCard
          title={lang === 'ta' ? 'பாப சாம்யம்' : 'Papasamyam Balance'}
          statusText={
            result.papasamyam
              ? `${result.papasamyam.bridePoints} / ${result.papasamyam.groomPoints}`
              : lang === 'ta'
              ? 'ஜாதகம் தேவை'
              : 'Needs charts'
          }
          ok={result.papasamyam ? result.papasamyam.balanced : true}
          desc={
            result.papasamyam
              ? lang === 'ta'
                ? result.papasamyam.balanced
                  ? 'பெண்/ஆண் பாபப் புள்ளிகள் சமநிலையில் உள்ளன.'
                  : 'ஆண் ஜாதக பாபப் புள்ளிகள் குறைவாக உள்ளன.'
                : result.papasamyam.balanced
                ? 'Bride & Groom malefic points are balanced.'
                : 'Groom points lower than Bride; verify with astrologer.'
              : lang === 'ta'
              ? 'முழு ஜாதகத் தேர்வு தேவை.'
              : 'Select Full Profiles to compute weighted points.'
          }
        />
        <AuditCard
          title={lang === 'ta' ? 'தசா சந்தி (1 ஆண்டு)' : 'Dasa Sandhi Check'}
          statusText={
            !result.dasaSandhi.checked
              ? lang === 'ta'
                ? 'ஜாதகம் தேவை'
                : 'Needs charts'
              : result.dasaSandhi.hasSandhi
              ? lang === 'ta'
                ? 'கவனம் தேவை'
                : 'Overlap Found'
              : lang === 'ta'
              ? 'பாதுகாப்பு'
              : 'Clear'
          }
          ok={!result.dasaSandhi.hasSandhi}
          desc={lang === 'ta' ? result.dasaSandhi.noteTa : result.dasaSandhi.noteEn}
        />
        <AuditCard
          title={lang === 'ta' ? 'கோத்திரப் பொருத்தம் (சகோத்திரம்)' : 'Gothram (Sagothra)'}
          statusText={
            !result.gothramChecked
              ? lang === 'ta'
                ? 'கோத்திரம் இடுக'
                : 'Optional Input'
              : result.gothramCompatible
              ? lang === 'ta'
                ? 'வேறு கோத்திரம் (நன்று)'
                : 'Distinct (Safe)'
              : lang === 'ta'
              ? 'சகோத்திரம் (தவிர்க்க)'
              : 'Same Gothram'
          }
          ok={result.gothramCompatible !== false}
          desc={
            (lang === 'ta' ? result.gothramNoteTa : result.gothramNoteEn) ||
            (lang === 'ta'
              ? 'சகோத்திரத் திருமணத்தைத் தவிர்க்க மணமக்கள் கோத்திரத்தை உள்ளிடவும்.'
              : 'Enter Bride & Groom Gothram above to verify distinct lineage.')
          }
        />
      </section>

      {/* Pre-Marriage Parigaram & Temple Action Checklist */}
      <section
        id="porutham-premarriage-parigaram"
        className="bg-white border border-[#DADCE0] rounded-2xl p-5 sm:p-7 space-y-5 shadow-[0_1px_2px_rgba(60,64,67,0.08)]"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E8EAED] pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#1A73E8]">
              <Flame className="w-3.5 h-3.5" />
              {lang === 'ta' ? 'திருமணத்திற்கு முன் செய்ய வேண்டிய பரிகாரங்கள்' : 'Pre-Marriage Parigaram & Sankalpa Checklist'}
            </span>
            <h3 className="mt-1 font-display text-xl sm:text-2xl font-semibold text-[#1B1A17]">
              {lang === 'ta'
                ? 'திருமணத் தடை நீக்கும் தோஷ பரிகாரங்கள் & கோயில் வழிபாடு'
                : 'Required Parigaram Before Marriage (Temple, Homam & Timing)'}
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-[#5C5850]">
              {lang === 'ta'
                ? `${result.brideName} × ${result.groomName} பொருத்தம் மற்றும் தோஷ நிலைக்கேற்ப முன்கூட்டியே செய்ய வேண்டிய பரிகார வழிகாட்டி.`
                : `Tailored pre-wedding remedies for ${result.brideName} × ${result.groomName} based on 10-Porutham, Chevvai, Rahu–Ketu, Dasa Sandhi & Papasamyam results.`}
            </p>
          </div>
          <span className="self-start sm:self-center px-3 py-1.5 rounded-full bg-[#E8F0FE] text-[#1967D2] text-xs font-semibold whitespace-nowrap">
            {lang === 'ta' ? `${preMarriageParigarams.length} வழிகாட்டுதல்` : `${preMarriageParigarams.length} Action Steps`}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {preMarriageParigarams.map((step) => {
            const badgeStyle =
              step.severity === 'mandatory_caution'
                ? 'bg-[#FCE8E6] text-[#C5221F] border-[#FAD2CF]'
                : step.severity === 'recommended'
                ? 'bg-[#FEF7E0] text-[#B06000] border-[#FEEFC3]'
                : 'bg-[#E6F4EA] text-[#137333] border-[#CEEAD6]';
            const badgeText =
              step.severity === 'mandatory_caution'
                ? lang === 'ta'
                  ? 'முக்கிய பரிகாரம்'
                  : 'Priority Before Wedding'
                : step.severity === 'recommended'
                ? lang === 'ta'
                  ? 'பரிந்துரைக்கப்படும் சாந்தி'
                  : 'Recommended Shanti'
                : lang === 'ta'
                ? 'மங்கள வழிபாடு'
                : 'Auspicious Sankalpa';
            const appliesText =
              step.appliesTo === 'bride'
                ? lang === 'ta'
                  ? 'மணமகள்'
                  : 'Bride'
                : step.appliesTo === 'groom'
                ? lang === 'ta'
                  ? 'மணமகன்'
                  : 'Groom'
                : lang === 'ta'
                ? 'மணமக்கள் இருவரும்'
                : 'Both Couple';

            return (
              <div
                key={step.id}
                className="rounded-xl border border-[#DADCE0] bg-[#F8F9FA] p-4 sm:p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${badgeStyle}`}>
                      {badgeText}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#DADCE0] text-[11px] font-medium text-[#3C4043]">
                      {appliesText}
                    </span>
                  </div>
                  <h4 className="font-display text-base sm:text-lg font-semibold text-[#1B1A17]">
                    {lang === 'ta' ? step.titleTa : step.titleEn}
                  </h4>
                  <p className="text-xs text-[#5C5850]">
                    <span className="font-semibold text-[#1B1A17]">{lang === 'ta' ? 'காரணம்: ' : 'Why: '}</span>
                    {lang === 'ta' ? step.triggerTa : step.triggerEn}
                  </p>
                  <div className="rounded-lg bg-white border border-[#E8EAED] p-3 space-y-1.5 text-xs">
                    <p className="text-[#1B1A17]">
                      <span className="font-semibold text-[#1967D2]">{lang === 'ta' ? 'திருத்தலம்: ' : 'Temple: '}</span>
                      {lang === 'ta' ? step.templeTa : step.templeEn}
                    </p>
                    <p className="text-[#3C4043] leading-relaxed">
                      <span className="font-semibold text-[#1B1A17]">{lang === 'ta' ? 'செய்முறை: ' : 'Ritual: '}</span>
                      {lang === 'ta' ? step.ritualTa : step.ritualEn}
                    </p>
                    <p className="text-[#5C5850]">
                      <span className="font-semibold text-[#1B1A17]">{lang === 'ta' ? 'நல்ல நேரம்: ' : 'When: '}</span>
                      {lang === 'ta' ? step.timingTa : step.timingEn}
                    </p>
                    <p className="text-[11px] font-mono text-[#137333] pt-1 border-t border-[#F1F3F4]">
                      {lang === 'ta' ? step.mantraTa : step.mantraEn}
                    </p>
                  </div>
                </div>

                <div className="flex justify-end no-print">
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(step.mapsQuery)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#DADCE0] hover:bg-[#E8F0FE] hover:text-[#1967D2] text-xs font-semibold text-[#3C4043] transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#1A73E8]" />
                    {lang === 'ta' ? 'கோயில் வழி (Maps)' : 'Temple Directions'}
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Best Matching Rasi & Star Jathagam Plan for Both Bride & Groom */}
      <section
        id="porutham-best-matches"
        className="bg-white border border-[#DADCE0] rounded-2xl p-5 sm:p-7 space-y-5 shadow-[0_1px_2px_rgba(60,64,67,0.08)]"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E8EAED] pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#1A73E8]">
              <Stars className="w-3.5 h-3.5" />
              {lang === 'ta' ? 'சிறந்த ராசி & நட்சத்திர பொருத்தப் பட்டியல்' : 'Best Matching Rasi & Star Jathagam Plan'}
            </span>
            <h3 className="mt-1 font-display text-xl sm:text-2xl font-semibold text-[#1B1A17]">
              {lang === 'ta'
                ? 'மணமகள் & மணமகன் இருவருக்கும் பொருந்தும் சிறந்த ராசி, நட்சத்திர ஜாதகம்'
                : 'Best Matching Rasi & Star Jathagam (For Both Bride & Groom)'}
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-[#5C5850]">
              {lang === 'ta'
                ? 'ரஜ்ஜு & வேதை முழுமையாகச் சுத்தமான, அதிக பொருத்த மதிப்பெண் கொண்ட ராசி-நட்சத்திர இணைகள். ஒன்றைக் கிளிக் செய்து உடனே சோதிக்கலாம்.'
                : 'All combinations strictly filter out Rajju & Vedhai mismatches first and rank compatible Rasis & Nakshatras. Tap any card to load and verify it.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 rounded-full bg-[#F1F3F4] border border-[#DADCE0] self-start lg:self-center no-print">
            {(
              [
                { id: 'both', en: 'Both Side-by-Side', ta: 'இருவருக்கும்' },
                { id: 'bride', en: `For ${result.brideName}`, ta: `${result.brideName} (பெண்)` },
                { id: 'groom', en: `For ${result.groomName}`, ta: `${result.groomName} (ஆண்)` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setBestMatchSide(tab.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  bestMatchSide === tab.id
                    ? 'bg-[#1A73E8] text-white'
                    : 'text-[#3C4043] hover:bg-white'
                }`}
              >
                {lang === 'ta' ? tab.ta : tab.en}
              </button>
            ))}
          </div>
        </div>

        <div className={`grid grid-cols-1 ${bestMatchSide === 'both' ? 'lg:grid-cols-2' : ''} gap-6`}>
          {(bestMatchSide === 'both' || bestMatchSide === 'bride') && (
            <BestMatchColumn
              plan={bestForBride}
              lang={lang}
              accent="bride"
              onApplyMatch={(rasiIdx, starIdx) => applyRecommendedPartner('bride_seeking_groom', rasiIdx, starIdx)}
            />
          )}
          {(bestMatchSide === 'both' || bestMatchSide === 'groom') && (
            <BestMatchColumn
              plan={bestForGroom}
              lang={lang}
              accent="groom"
              onApplyMatch={(rasiIdx, starIdx) => applyRecommendedPartner('groom_seeking_bride', rasiIdx, starIdx)}
            />
          )}
        </div>
      </section>
    </div>
  );
}

function BestMatchColumn({
  plan,
  lang,
  accent,
  onApplyMatch,
}: {
  plan: ReturnType<typeof computeBestMatchesForPerson>;
  lang: Language;
  accent: 'bride' | 'groom';
  onApplyMatch: (rasiIndex: number, starIndex: number) => void;
}) {
  const isBride = accent === 'bride';
  return (
    <div className="rounded-xl border border-[#DADCE0] bg-[#F8F9FA] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E8EAED] pb-3">
        <div>
          <span
            className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
              isBride ? 'bg-[#FCE8E6] text-[#C5221F]' : 'bg-[#E8F0FE] text-[#1967D2]'
            }`}
          >
            {isBride
              ? lang === 'ta'
                ? 'மணமகளுக்குப் பொருந்தும் வரன்'
                : 'Best Groom Stars for Bride'
              : lang === 'ta'
              ? 'மணமகனுக்குப் பொருந்தும் வரன்'
              : 'Best Bride Stars for Groom'}
          </span>
          <h4 className="mt-1.5 font-display text-lg font-semibold text-[#1B1A17]">
            {plan.subjectName} — {lang === 'ta' ? RASIS[plan.subjectRasi].ta : RASIS[plan.subjectRasi].en} (
            {lang === 'ta' ? NAKSHATRAS[plan.subjectNakshatra].ta : NAKSHATRAS[plan.subjectNakshatra].en})
          </h4>
        </div>
      </div>

      {/* Top Rasis Chip Strip */}
      <div className="space-y-1.5">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-[#5C5850]">
          {lang === 'ta' ? 'மிகச் சிறந்த பொருத்த ராசிகள்' : 'Top Compatible Partner Rasis'}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {plan.topRasiIndices.map((rIdx) => (
            <span
              key={rIdx}
              className="px-2.5 py-1 rounded-full bg-white border border-[#DADCE0] text-xs font-semibold text-[#1967D2]"
            >
              {lang === 'ta' ? RASIS[rIdx].ta : `${RASIS[rIdx].sanskrit} (${RASIS[rIdx].en})`}
            </span>
          ))}
        </div>
      </div>

      {/* Dosham Jathagam Suitability Banner */}
      <div className="rounded-lg bg-[#E8F0FE] border border-[#D2E3FC] px-3 py-2.5 text-xs text-[#174EA6] leading-relaxed">
        <span className="font-semibold">{lang === 'ta' ? 'ஜாதகத் தகுதி: ' : 'Jathagam Plan: '}</span>
        {lang === 'ta' ? plan.doshamGuidanceTa : plan.doshamGuidanceEn}
      </div>

      {/* Top 8 Best Matching Rasi + Star Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {plan.topMatches.map((m) => (
          <button
            key={`${m.candidateNakshatra}-${m.candidateRasi}`}
            type="button"
            onClick={() => onApplyMatch(m.candidateRasi, m.candidateNakshatra)}
            className="text-left rounded-xl border border-[#DADCE0] bg-white hover:border-[#1A73E8] hover:bg-[#F8FBFF] p-3 transition-colors group"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#1B1A17] group-hover:text-[#1967D2]">
                {lang === 'ta' ? NAKSHATRAS[m.candidateNakshatra].ta : NAKSHATRAS[m.candidateNakshatra].en}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#E6F4EA] text-[#137333] text-[11px] font-mono font-semibold">
                {m.score}/10
              </span>
            </div>
            <p className="mt-0.5 text-[11px] font-medium text-[#5C5850]">
              {lang === 'ta'
                ? `${RASIS[m.candidateRasi].ta} ராசி · வீடு ${m.rasiCount}`
                : `${RASIS[m.candidateRasi].sanskrit} (${RASIS[m.candidateRasi].en}) · House ${m.rasiCount}`}
            </p>
            <p className="mt-1.5 text-[11px] text-[#3C4043] inline-flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-[#137333] shrink-0" />
              <span className="line-clamp-1">{lang === 'ta' ? m.reasonTa : m.reasonEn}</span>
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}

function AuditCard({
  title,
  statusText,
  ok,
  desc,
}: {
  title: string;
  statusText: string;
  ok: boolean;
  desc: string;
}) {
  return (
    <div className="bg-white border border-[#E6E1D7] rounded-xl p-5">
      <p className="text-xs font-medium text-[#7B766C]">{title}</p>
      <p className={`mt-1 text-base font-semibold font-mono tabular-nums ${ok ? 'text-[#1F6B48]' : 'text-[#9E2A2B]'}`}>
        {statusText}
      </p>
      <p className="mt-2 text-xs text-[#5C5850] leading-relaxed">{desc}</p>
    </div>
  );
}
