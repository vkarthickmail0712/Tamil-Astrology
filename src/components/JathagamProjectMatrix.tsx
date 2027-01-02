import React, { useMemo, useState } from 'react';
import { Activity, Award, Briefcase, Download, GraduationCap, Mic, Pause, Play, ShieldAlert, Sparkles, Volume2 } from 'lucide-react';
import { PLANETS, RASIS } from '../data/constants';
import { SPEECH_LOCALES } from '../data/i18n';
import { getRasiPalanPrediction, TRANSIT_EVENTS_2026_2027 } from '../engine/panchangam';
import type { CalculatedChart, Language } from '../types/astro';

interface JathagamProjectMatrixProps {
  chart: CalculatedChart;
  lang: Language;
}

interface YearPrediction {
  year: number;
  studyRating: number; // 1..5
  jobRating: number; // 1..5
  wealthRating: number; // 1..5
  overallScore: number; // 0..100
  studyEn: string;
  studyTa: string;
  jobEn: string;
  jobTa: string;
  cautionEn: string;
  cautionTa: string;
  activeDasa: string;
}

export function JathagamProjectMatrix({ chart, lang }: JathagamProjectMatrixProps) {
  const isTa = lang === 'ta';
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [exportNote, setExportNote] = useState<string | null>(null);

  // Generate 5-year project roadmap (2026 to 2030)
  const predictions: YearPrediction[] = useMemo(() => {
    const years = [2026, 2027, 2028, 2029, 2030];
    const lagnaName = RASIS[chart.lagna.rasiIndex].en;
    const moonName = RASIS[chart.moonRasiIndex].en;

    return years.map((y, idx) => {
      const midIso = `${y}-06-15`;
      const t = Date.parse(`${midIso}T00:00:00Z`);
      const md = chart.mahadasas.find((m) => t >= m.start.getTime() && t <= m.end.getTime()) || chart.mahadasas[0];
      const palan = getRasiPalanPrediction(chart.moonRasiIndex, 'monthly', midIso);
      const baseScore = Math.min(95, Math.max(55, md.score + (idx * 3)));

      return {
        year: y,
        activeDasa: `${PLANETS[md.lord].en} Mahadasa (${md.durationYears}y)`,
        studyRating: Math.min(5, Math.max(3, Math.round(palan.rating + (idx % 2)))),
        jobRating: Math.min(5, Math.max(3, Math.round(3 + (md.score > 65 ? 1 : 0) + (idx % 2)))),
        wealthRating: Math.min(5, Math.max(3, Math.round(3 + (idx % 3 === 0 ? 1 : 0)))),
        overallScore: baseScore,
        studyEn: idx === 0
          ? `Solid focus on skill upgrading, certification exams, and foundational knowledge under ${PLANETS[md.lord].en} period.`
          : idx === 1
          ? `Breakthrough in higher studies or specialised training; excellent period for competitive exams and interviews.`
          : idx === 2
          ? `Consolidation of academic credentials; application of acquired skills into professional consultancy or advanced research.`
          : idx === 3
          ? `Continuous learning phase with mentoring roles and executive management workshops.`
          : `Mastery and knowledge monetization phase; publishing or teaching milestones achieved.`,
        studyTa: idx === 0
          ? `${PLANETS[md.lord].tamilName} திசை தாக்கத்தால் புதிய சான்றிதழ்கள் மற்றும் கல்வித் திறனை வளர்க்க உகந்த ஆண்டு.`
          : idx === 1
          ? `உயர்கல்வி அல்லது போட்டித் தேர்வுகளில் வெற்றி; புதிய திறன்களைக் கற்றுக்கொள்ள பொன்னான காலம்.`
          : idx === 2
          ? `கற்றறிந்த கல்வியை நடைமுறை வேலை மற்றும் ஆலோசனைகளில் வெற்றிகரமாகப் பயன்படுத்துதல்.`
          : idx === 3
          ? `தலைமைப் பயிற்சி மற்றும் மேலாண்மைத் திறனை மேம்படுத்தும் தொடர் கல்வி.`
          : `கல்வி அறிவை நிபுணத்துவமாக மாற்றுதல் மற்றும் பயிற்றுவிக்கும் வாய்ப்புகள் கிட்டும்.`,
        jobEn: idx === 0
          ? `Steady career advancement in ${lagnaName} domain; fruitful negotiations and positive appraisal cycles.`
          : idx === 1
          ? `Major career transition, promotion, or overseas/remote project opportunity with enhanced compensation.`
          : idx === 2
          ? `Expansion of professional network, leadership responsibility, and successful execution of high-stakes contracts.`
          : idx === 3
          ? `Stabilization and team building; fruitful investments and long-term asset creation.`
          : `Executive peak period with authority, public recognition, and sustainable wealth generation.`,
        jobTa: idx === 0
          ? `பணியிடத்தில் சாதகமான சூழல், ஊதிய உயர்வு மற்றும் மூத்த அதிகாரிகளின் ஆதரவு.`
          : idx === 1
          ? `புதிய பதவி உயர்வு, வெளிநாட்டுப் பயணம் அல்லது முக்கிய பொறுப்பு ஏற்படுதல்.`
          : idx === 2
          ? `தொழில் நெட்வொர்க் விரிவாக்கம், பெரிய ஒப்பந்தங்கள் வெற்றிகரமாக நிறைவேறல்.`
          : idx === 3
          ? `தொழில் ஸ்திரத்தன்மை, குழு உருவாக்கம் மற்றும் நீண்டகால சொத்துச் சேர்க்கை.`
          : `உச்ச அதிகாரப் பொறுப்பு, சமூகத்தில் நற்பெயர் மற்றும் நிலையான வருமானம்.`,
        cautionEn: idx === 0
          ? 'Avoid impulsive job switches during Mercury retrograde windows; maintain clear written agreements.'
          : idx === 1
          ? 'Watch out for overwork burnout; balance professional commitments with family time.'
          : idx === 2
          ? 'Exercise caution in large speculative partnerships; verify all tax and legal clearances.'
          : idx === 3
          ? 'Keep emergency reserves intact; avoid unnecessary lending to acquaintances.'
          : 'Maintain humility amidst peak success; safeguard health and routine check-ups.',
        cautionTa: idx === 0
          ? 'புத வக்ர காலத்தில் திடீர் வேலை மாற்றங்களைத் தவிர்க்கவும்; ஒப்பந்தங்களைச் சரிபார்க்கவும்.'
          : idx === 1
          ? 'அதிகப்படியான பணிச்சுமையைத் தவிர்த்து உடல் நலம் மற்றும் குடும்பத்தைக் கவனிக்கவும்.'
          : idx === 2
          ? 'பெரிய கூட்டுத் தொழில்களில் சட்ட ஆவணங்களை முறையாகச் சரிபார்க்கவும்.'
          : idx === 3
          ? 'அவசரக் கடன் வழங்குவதைத் தவிர்த்து சேமிப்பைப் பாதுகாக்கவும்.'
          : 'வெற்றி உச்சத்தில் இருக்கும்போது பணிவுடன் இருக்கவும்; மருத்துவப் பரிசோதனையைத் தவிர்க்க வேண்டாம்.',
      };
    });
  }, [chart]);

  const activePred = predictions.find((p) => p.year === selectedYear) || predictions[0];

  const handleSpeak = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const text = isTa
      ? `ஆண்டு ${activePred.year} பலன்கள். கல்வி: ${activePred.studyTa}. தொழில்: ${activePred.jobTa}. எச்சரிக்கை: ${activePred.cautionTa}.`
      : `Forecast for year ${activePred.year}. Study and skill development: ${activePred.studyEn}. Career and job progress: ${activePred.jobEn}. Caution note: ${activePred.cautionEn}.`;

    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = SPEECH_LOCALES[lang] || 'en-IN';
    utter.rate = 0.98;
    utter.onend = () => setIsSpeaking(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
    setIsSpeaking(true);
  };

  const handleExportInfographic = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ profile: chart.profile.name, predictions }, null, 2));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute("href", dataStr);
    dlAnchor.setAttribute("download", `${chart.profile.name.replace(/\s+/g, '_')}_Study_Job_Roadmap.json`);
    document.body.appendChild(dlAnchor);
    dlAnchor.click();
    dlAnchor.remove();
    setExportNote(isTa ? 'ஜாதக திட்ட அறிக்கை பதிவிறக்கம் செய்யப்பட்டது!' : 'Jathagam Roadmap JSON downloaded successfully!');
    setTimeout(() => setExportNote(null), 3500);
  };

  return (
    <div className="space-y-8 bg-white border border-[#DADCE0] rounded-3xl p-6 sm:p-8 shadow-[0_1px_3px_rgba(60,64,67,0.1)]">
      {/* Header & Controls */}
      <div className="border-b border-[#E8EAED] pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#1A73E8] inline-flex items-center gap-1.5">
            <Activity className="w-4 h-4" />
            {isTa ? 'ஜாதக திட்ட வரைபடம் & கல்வி-தொழில் கணிப்பு' : 'Jathagam Project Roadmap & Study-Job Matrix'}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1B1A17] mt-1">
            {chart.profile.name} — {isTa ? '5 ஆண்டு கல்வி, வேலை & எதிர்கால முன்கணிப்பு' : '5-Year Study, Job & Future Prediction Roadmap'}
          </h2>
          <p className="text-xs sm:text-sm text-[#5C5850] mt-1">
            {isTa
              ? 'ஒவ்வொரு ஜாதகரும் தன் கல்வி வளர்ச்சி, தொழில் முன்னேற்றம் மற்றும் ஆண்டுவாரியான எச்சரிக்கைகளைத் தெரிந்து கொள்ள உதவும் இன்ஃபோகிராபிக்ஸ் கட்டம்.'
              : 'Year-by-year improvement matrix tracking study excellence, career growth, financial milestones, and careful guidance.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSpeak}
            className={`min-h-[42px] px-4 rounded-full text-xs font-semibold border inline-flex items-center gap-2 transition-colors ${
              isSpeaking
                ? 'bg-[#9E2A2B] border-[#9E2A2B] text-white'
                : 'bg-white border-[#DADCE0] text-[#1B1A17] hover:bg-[#F8F9FA]'
            }`}
          >
            {isSpeaking ? <Pause className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#1A73E8]" />}
            {isSpeaking ? (isTa ? 'ஒலிநிறுத்து' : 'Pause Audio') : (isTa ? 'குரல் வழிகாட்டி (Audio)' : 'Voiceover Briefing')}
          </button>

          <button
            type="button"
            onClick={handleExportInfographic}
            className="min-h-[42px] px-4 rounded-full bg-[#1A73E8] hover:bg-[#1557B0] text-white text-xs font-semibold inline-flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            {isTa ? 'திட்ட அறிக்கை (JSON)' : 'Export Roadmap JSON'}
          </button>
        </div>
      </div>

      {exportNote && (
        <p className="text-xs font-semibold text-[#1F6B48] bg-[#E6F4EA] border border-[#CEEAD6] rounded-xl px-4 py-3">
          {exportNote}
        </p>
      )}

      {/* Year Selector Tabs */}
      <div className="flex items-center gap-1.5 p-1.5 bg-[#F1F3F4] rounded-2xl border border-[#DADCE0] overflow-x-auto no-scrollbar">
        {predictions.map((p) => (
          <button
            type="button"
            key={p.year}
            onClick={() => setSelectedYear(p.year)}
            className={`flex-1 py-2 px-4 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
              selectedYear === p.year
                ? 'bg-[#1A73E8] text-white shadow-sm'
                : 'text-[#3C4043] hover:bg-white'
            }`}
          >
            {p.year} · {p.overallScore}%
          </button>
        ))}
      </div>

      {/* Active Year Matrix Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Study & Education Card */}
        <div className="rounded-2xl border border-[#DADCE0] bg-[#F8F9FA] p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1A73E8]">
                <GraduationCap className="w-4 h-4" />
                {isTa ? 'கல்வி & திறன் வளர்ச்சி' : 'Study & Skill Development'}
              </span>
              <span className="font-mono text-xs font-semibold text-[#1967D2] px-2.5 py-0.5 rounded-full bg-[#E8F0FE]">
                {activePred.studyRating}/5 Rating
              </span>
            </div>
            <h3 className="font-display text-lg font-semibold text-[#1B1A17]">
              {activePred.year} {isTa ? 'கல்வி மற்றும் அறிவுத் திறன்' : 'Academic & Learning Milestone'}
            </h3>
            <p className="text-xs sm:text-sm text-[#5C5850] leading-relaxed">
              {isTa ? activePred.studyTa : activePred.studyEn}
            </p>
          </div>
          <div className="pt-3 border-t border-[#E8EAED] text-[11px] text-[#70757a]">
            {isTa ? 'காரகம்: புதன், குரு & 4/5-ம் வீடு' : 'Significators: Mercury, Jupiter & Houses 4/5'}
          </div>
        </div>

        {/* Job & Career Progression Card */}
        <div className="rounded-2xl border border-[#DADCE0] bg-[#F8F9FA] p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F6B48]">
                <Briefcase className="w-4 h-4" />
                {isTa ? 'தொழில் & வேலை வாய்ப்பு' : 'Job & Career Progression'}
              </span>
              <span className="font-mono text-xs font-semibold text-[#137333] px-2.5 py-0.5 rounded-full bg-[#E6F4EA]">
                {activePred.jobRating}/5 Rating
              </span>
            </div>
            <h3 className="font-display text-lg font-semibold text-[#1B1A17]">
              {activePred.year} {isTa ? 'தொழில் வளர்ச்சி & வருமானம்' : 'Career Growth & Wealth Creation'}
            </h3>
            <p className="text-xs sm:text-sm text-[#5C5850] leading-relaxed">
              {isTa ? activePred.jobTa : activePred.jobEn}
            </p>
          </div>
          <div className="pt-3 border-t border-[#E8EAED] text-[11px] text-[#70757a]">
            {isTa ? `நடப்பு திசை: ${activePred.activeDasa}` : `Active Dasa: ${activePred.activeDasa}`}
          </div>
        </div>

        {/* Future Prediction & Careful Guidance Card */}
        <div className="rounded-2xl border border-[#DADCE0] bg-[#F8F9FA] p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B06000]">
                <ShieldAlert className="w-4 h-4" />
                {isTa ? 'எதிர்கால எச்சரிக்கை & கவனம்' : 'Careful Guidance & Caution'}
              </span>
              <span className="font-mono text-xs font-semibold text-[#B06000] px-2.5 py-0.5 rounded-full bg-[#FEF7E0]">
                {activePred.overallScore}% Index
              </span>
            </div>
            <h3 className="font-display text-lg font-semibold text-[#1B1A17]">
              {activePred.year} {isTa ? 'கவனிக்க வேண்டிய பகுதிகள்' : 'Key Cautionary Advice'}
            </h3>
            <p className="text-xs sm:text-sm text-[#5C5850] leading-relaxed">
              {isTa ? activePred.cautionTa : activePred.cautionEn}
            </p>
          </div>
          <div className="pt-3 border-t border-[#E8EAED] text-[11px] text-[#70757a]">
            {isTa ? 'கோச்சார சஞ்சார வழிகாட்டுதல்' : 'Transit alignment & risk mitigation'}
          </div>
        </div>
      </div>
    </div>
  );
}
