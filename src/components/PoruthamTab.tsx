import { useMemo, useState } from 'react';
import { ArrowLeftRight, Printer, Share2, Sparkles, Type } from 'lucide-react';
import { NAKSHATRAS, RASIS } from '../data/constants';
import { calculateChart } from '../engine/ephemeris';
import { evaluateNamePorutham, evaluatePorutham } from '../engine/porutham';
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

      {/* Side-by-Side Matrimony Couple Rasi (D-1) Katam Comparison */}
      {coupleCharts && (
        <section className="bg-white border border-[#E6E1D7] rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#EFECE4] pb-3">
            <div>
              <h3 className="font-display text-lg font-semibold text-[#1B1A17]">
                {lang === 'ta' ? 'மணமகள் × மணமகன் ராசிக் கட்ட ஒப்பீடு' : 'Matrimony Couple Katam Comparison (D-1 Rasi)'}
              </h3>
              <p className="text-xs text-[#7B766C]">
                {lang === 'ta'
                  ? 'மணமகள் மற்றும் மணமகன் ஜாதகக் கட்டங்களை ஒரே பார்வையில் ஒப்பிடலாம்.'
                  : 'Side-by-side Bride and Groom South Indian Rasi charts in classical matrimony sheet format.'}
              </p>
            </div>
            <span className="text-xs font-mono text-[#9A6719]">
              {coupleCharts.bride.profile.name} × {coupleCharts.groom.profile.name}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#9E2A2B] text-center">
                {lang === 'ta' ? `மணமகள்: ${coupleCharts.bride.profile.name}` : `Bride: ${coupleCharts.bride.profile.name}`}
              </p>
              <SouthIndianChart chart={coupleCharts.bride} mode="rasi" lang={lang} />
            </div>
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#36454F] text-center">
                {lang === 'ta' ? `மணமகன்: ${coupleCharts.groom.profile.name}` : `Groom: ${coupleCharts.groom.profile.name}`}
              </p>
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
