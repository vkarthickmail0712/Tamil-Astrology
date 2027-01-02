import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Film,
  FileText,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { NAKSHATRAS, PLANETS, RASIS, SOUTH_INDIAN_GRID } from '../data/constants';
import { generateAstrologerReport } from '../engine/astrologer';
import { formatTob12, getPlanetSnapshotForDate } from '../engine/ephemeris';
import { getRasiPalanPrediction, getSaturnPhaseForRasi } from '../engine/panchangam';
import type { CalculatedChart, Language } from '../types/astro';

export interface BriefingReportOverrides {
  title?: string;
  executiveSummary?: string;
  careerWealth?: string;
  marriageFamily?: string;
  healthVitality?: string;
  propertyEducation?: string;
  transitDasaOutlook?: string;
  remediesActionPlan?: string[];
}

interface ReportMediaBriefingProps {
  chart: CalculatedChart;
  lang: Language;
  selectedDateIso?: string;
  reportOverrides?: BriefingReportOverrides;
}

interface ScriptChapter {
  id: string;
  titleEn: string;
  titleTa: string;
  textEn: string;
  textTa: string;
}

const SCENE_COUNT = 5;
const SCENE_DURATION_SEC = 5;
const TOTAL_DURATION_SEC = SCENE_COUNT * SCENE_DURATION_SEC;

const SCENE_LABELS = [
  { en: '01 · Identity & Lagna', ta: '01 · பிறப்பு & லக்னம்' },
  { en: '02 · Rasi & Navamsa Kathagam', ta: '02 · ராசி–நவாம்ச கட்டகம்' },
  { en: '03 · Kathagam Rasi Palan', ta: '03 · கட்டக ராசி பலன்' },
  { en: '04 · 6 Life Domains', ta: '04 · 6 வாழ்க்கைப் பலன்' },
  { en: '05 · Remedies & Action Plan', ta: '05 · பரிகார செயல் திட்டம்' },
];

export function ReportMediaBriefing({
  chart,
  lang,
  selectedDateIso,
  reportOverrides,
}: ReportMediaBriefingProps) {
  const isTa = lang === 'ta';
  const todayIso = selectedDateIso || new Date().toISOString().slice(0, 10);

  const report = useMemo(() => generateAstrologerReport(chart), [chart]);
  const rasiPalanDaily = useMemo(
    () => getRasiPalanPrediction(chart.moonRasiIndex, 'daily', todayIso),
    [chart.moonRasiIndex, todayIso]
  );
  const rasiPalanGuru = useMemo(
    () => getRasiPalanPrediction(chart.moonRasiIndex, 'guru', todayIso),
    [chart.moonRasiIndex, todayIso]
  );
  const rasiPalanSani = useMemo(
    () => getRasiPalanPrediction(chart.moonRasiIndex, 'sani', todayIso),
    [chart.moonRasiIndex, todayIso]
  );

  const sky = useMemo(
    () => getPlanetSnapshotForDate(todayIso, chart.ayanamsaSystem),
    [todayIso, chart.ayanamsaSystem]
  );
  const saturnRasi = sky.planets.find((p) => p.key === 'saturn')?.rasiIndex ?? 11;
  const saturnNow = useMemo(
    () => getSaturnPhaseForRasi(chart.moonRasiIndex, saturnRasi),
    [chart.moonRasiIndex, saturnRasi]
  );

  const chapters: ScriptChapter[] = useMemo(() => {
    const lagna = RASIS[chart.lagna.rasiIndex];
    const rasi = RASIS[chart.moonRasiIndex];
    const star = NAKSHATRAS[chart.moonNakshatraIndex];
    const mdLord = PLANETS[chart.dasaBalance.lord];
    const remediesEn = (reportOverrides?.remediesActionPlan?.length
      ? reportOverrides.remediesActionPlan
      : report.lifeDomains.remediesActionPlanEn
    ).join(' ');
    const remediesTa = (reportOverrides?.remediesActionPlan?.length
      ? reportOverrides.remediesActionPlan
      : report.lifeDomains.remediesActionPlanTa
    ).join(' ');

    return [
      {
        id: 'identity',
        titleEn: 'Birth Identity & Lagna Core',
        titleTa: 'பிறப்பு விவரம் & லக்ன சுருக்கம்',
        textEn: `${chart.profile.name}, born on ${chart.profile.dob} at ${formatTob12(chart.profile.tob)} in ${chart.profile.place}. Your Sidereal Ascendant is ${lagna.en}, Moon Sign is ${rasi.en}, and Birth Star is ${star.en} Pada ${chart.moonPada}, with ${mdLord.en} Dasa balance at birth. ${reportOverrides?.executiveSummary || report.summaryEn}`,
        textTa: `${chart.profile.name}, பிறந்த தேதி ${chart.profile.dob}, நேரம் ${formatTob12(chart.profile.tob)}, இடம் ${chart.profile.place}. உங்கள் லக்னம் ${lagna.ta}, ஜென்ம ராசி ${rasi.ta}, நட்சத்திரம் ${star.ta} பாதம் ${chart.moonPada}. ${reportOverrides?.executiveSummary || report.summaryTa}`,
      },
      {
        id: 'rasipalan',
        titleEn: 'Kathagam Rasi Palan & Gocharam',
        titleTa: 'கட்டக ராசி பலன் & கோச்சாரம்',
        textEn: `For ${rasi.en} Moon today: ${rasiPalanDaily.en} Current Saturn phase is ${saturnNow.tagEn}. Guru transit guidance: ${rasiPalanGuru.en}`,
        textTa: `${rasi.ta} ராசிக்கான இன்றைய பலன்: ${rasiPalanDaily.ta} சனி நிலை: ${saturnNow.tagTa}. குருப் பெயர்ச்சி: ${rasiPalanGuru.ta}`,
      },
      {
        id: 'career',
        titleEn: 'Career, Wealth & Property',
        titleTa: 'தொழில், தனம் & சொத்து யோகம்',
        textEn: reportOverrides?.careerWealth || `${report.lifeDomains.careerEn} ${report.lifeDomains.wealthEn} ${report.lifeDomains.propertyEducationEn}`,
        textTa: reportOverrides?.careerWealth || `${report.lifeDomains.careerTa} ${report.lifeDomains.wealthTa} ${report.lifeDomains.propertyEducationTa}`,
      },
      {
        id: 'marriage',
        titleEn: 'Marriage, Family & Vitality',
        titleTa: 'திருமணம், குடும்பம் & ஆரோக்கியம்',
        textEn: `${reportOverrides?.marriageFamily || report.lifeDomains.marriageEn} ${reportOverrides?.healthVitality || report.lifeDomains.healthEn}`,
        textTa: `${reportOverrides?.marriageFamily || report.lifeDomains.marriageTa} ${reportOverrides?.healthVitality || report.lifeDomains.healthTa}`,
      },
      {
        id: 'remedies',
        titleEn: 'Dasa Outlook & Remedies',
        titleTa: 'தசா பலன் & பரிகாரங்கள்',
        textEn: `${reportOverrides?.transitDasaOutlook || report.lifeDomains.transitDasaOutlookEn} Recommended remedies: ${remediesEn}`,
        textTa: `${reportOverrides?.transitDasaOutlook || report.lifeDomains.transitDasaOutlookTa} பரிந்துரைக்கப்படும் பரிகாரங்கள்: ${remediesTa}`,
      },
    ];
  }, [
    chart,
    report,
    reportOverrides,
    rasiPalanDaily,
    rasiPalanGuru,
    saturnNow,
  ]);

  // ---------------- VOICE NARRATION STATE ----------------
  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [voiceLang, setVoiceLang] = useState<'en' | 'ta'>(lang === 'ta' ? 'ta' : 'en');
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSpeechPaused, setIsSpeechPaused] = useState(false);
  const [activeChapterIdx, setActiveChapterIdx] = useState<number>(0);

  useEffect(() => {
    setVoiceLang(lang === 'ta' ? 'ta' : 'en');
  }, [lang]);

  useEffect(() => {
    if (!speechSupported) return;
    const load = () => {
      const all = window.speechSynthesis.getVoices();
      setVoices(all);
    };
    load();
    window.speechSynthesis.addEventListener?.('voiceschanged', load);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', load);
      window.speechSynthesis.cancel();
    };
  }, [speechSupported]);

  const matchingVoices = useMemo(() => {
    const prefix = voiceLang === 'ta' ? 'ta' : 'en';
    const filtered = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
    return filtered.length > 0 ? filtered : voices;
  }, [voices, voiceLang]);

  useEffect(() => {
    if (matchingVoices.length === 0) {
      setSelectedVoiceURI('');
      return;
    }
    const stillValid = matchingVoices.some((v) => v.voiceURI === selectedVoiceURI);
    if (!stillValid) {
      const preferred =
        matchingVoices.find((v) => v.lang.toLowerCase().includes(voiceLang === 'ta' ? 'ta' : 'en-in')) ||
        matchingVoices[0];
      setSelectedVoiceURI(preferred?.voiceURI || '');
    }
  }, [matchingVoices, selectedVoiceURI, voiceLang]);

  const stopSpeech = useCallback(() => {
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setIsSpeechPaused(false);
  }, [speechSupported]);

  const speakFromChapter = useCallback(
    (startIdx: number) => {
      if (!speechSupported) return;
      window.speechSynthesis.cancel();
      setIsSpeechPaused(false);
      setIsSpeaking(true);

      const speakIndex = (idx: number) => {
        if (idx >= chapters.length) {
          setIsSpeaking(false);
          setIsSpeechPaused(false);
          return;
        }
        setActiveChapterIdx(idx);
        const ch = chapters[idx];
        const text = voiceLang === 'ta' ? ch.textTa : ch.textEn;
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = voiceLang === 'ta' ? 'ta-IN' : 'en-IN';
        utter.rate = speechRate;
        const chosen = voices.find((v) => v.voiceURI === selectedVoiceURI);
        if (chosen) utter.voice = chosen;
        utter.onend = () => {
          speakIndex(idx + 1);
        };
        utter.onerror = () => {
          setIsSpeaking(false);
          setIsSpeechPaused(false);
        };
        window.speechSynthesis.speak(utter);
      };

      speakIndex(startIdx);
    },
    [speechSupported, chapters, voiceLang, speechRate, voices, selectedVoiceURI]
  );

  const togglePauseSpeech = () => {
    if (!speechSupported || !isSpeaking) return;
    if (isSpeechPaused) {
      window.speechSynthesis.resume();
      setIsSpeechPaused(false);
    } else {
      window.speechSynthesis.pause();
      setIsSpeechPaused(true);
    }
  };

  // ---------------- CANVAS VIDEO PLAYER & WEBM EXPORTER ----------------
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [videoTimeSec, setVideoTimeSec] = useState(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [mutedAudio, setMutedAudio] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordPct, setRecordPct] = useState(0);
  const [videoError, setVideoError] = useState<string | null>(null);

  const currentScene = Math.max(0, Math.min(SCENE_COUNT - 1, Math.floor(videoTimeSec / SCENE_DURATION_SEC)));

  useEffect(() => {
    setIsVideoPlaying(false);
    setVideoTimeSec(0);
    setActiveChapterIdx(0);
    stopSpeech();
  }, [chart.profile.id, stopSpeech]);

  const drawFrame = useCallback(
    (ctx: CanvasRenderingContext2D, tSec: number) => {
      const W = 960;
      const H = 540;
      const isVidTa = voiceLang === 'ta';
      const scene = Math.min(SCENE_COUNT - 1, Math.floor(tSec / SCENE_DURATION_SEC));
      const localT = (tSec % SCENE_DURATION_SEC) / SCENE_DURATION_SEC; // 0..1

      // Background Warm Editorial Canvas
      ctx.fillStyle = '#FAF9F6';
      ctx.fillRect(0, 0, W, H);

      // Top Header Bar
      ctx.fillStyle = '#1B1A17';
      ctx.fillRect(0, 0, W, 62);
      ctx.fillStyle = '#9E2A2B';
      ctx.fillRect(0, 62, W, 3);

      ctx.fillStyle = '#F3C97A';
      ctx.font = '600 13px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
      ctx.fillText(
        isVidTa
          ? 'வேலாயுதம் ஆஸ்ட்ரோ · தனிப்பட்ட ஜாதக வீடியோ விளக்கம்'
          : 'VELAYUTHAM ASTRO · PERSONAL HOROSCOPE BRIEFING',
        34,
        26
      );

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 18px "Fraunces", Georgia, serif';
      ctx.fillText(
        `${chart.profile.name} — ${RASIS[chart.moonRasiIndex].en} (${RASIS[chart.moonRasiIndex].ta})`,
        34,
        49
      );

      ctx.fillStyle = '#D3CCBE';
      ctx.font = '500 12px "IBM Plex Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(
        `${chart.profile.dob} · ${formatTob12(chart.profile.tob)} · ${chart.profile.place}`,
        W - 34,
        40
      );
      ctx.textAlign = 'left';

      // Progress bar at very bottom
      ctx.fillStyle = '#E6E1D7';
      ctx.fillRect(0, H - 6, W, 6);
      ctx.fillStyle = '#9E2A2B';
      ctx.fillRect(0, H - 6, (W * Math.min(tSec, TOTAL_DURATION_SEC)) / TOTAL_DURATION_SEC, 6);

      const drawWrappedText = (text: string, x: number, y: number, maxW: number, lineH: number, maxLines = 4) => {
        const words = text.split(/\s+/);
        let line = '';
        let row = 0;
        for (let i = 0; i < words.length; i++) {
          const test = line ? `${line} ${words[i]}` : words[i];
          if (ctx.measureText(test).width > maxW && line) {
            ctx.fillText(line, x, y + row * lineH);
            line = words[i];
            row++;
            if (row >= maxLines) return;
          } else {
            line = test;
          }
        }
        if (line && row < maxLines) ctx.fillText(line, x, y + row * lineH);
      };

      const drawSouthGrid = (gx: number, gy: number, size: number, title: string, useNavamsa: boolean, revealRatio: number) => {
        const cell = size / 4;
        ctx.fillStyle = '#FFFEFC';
        ctx.fillRect(gx, gy, size, size);
        ctx.strokeStyle = '#7A664C';
        ctx.lineWidth = 2;
        ctx.strokeRect(gx, gy, size, size);

        // Center Box
        ctx.fillStyle = '#FAF7F1';
        ctx.fillRect(gx + cell, gy + cell, cell * 2, cell * 2);
        ctx.strokeStyle = '#CFC6B8';
        ctx.lineWidth = 1;
        ctx.strokeRect(gx + cell, gy + cell, cell * 2, cell * 2);
        ctx.fillStyle = '#9E2A2B';
        ctx.font = '700 18px "Fraunces", Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(title, gx + size / 2, gy + size / 2 - 2);
        ctx.fillStyle = '#7B766C';
        ctx.font = '500 11px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
        ctx.fillText(
          useNavamsa
            ? isVidTa ? 'நவாம்சம் (D-9)' : 'Navamsa (D-9)'
            : isVidTa ? 'ராசி (D-1)' : 'Rasi (D-1)',
          gx + size / 2,
          gy + size / 2 + 16
        );
        ctx.textAlign = 'left';

        const items = [chart.lagna, ...chart.planets];
        const visibleCount = Math.max(1, Math.ceil(items.length * revealRatio));
        const buckets = new Map<number, Array<{ label: string; isAsc: boolean }>>();
        for (let i = 0; i < 12; i++) buckets.set(i, []);
        items.slice(0, visibleCount).forEach((p) => {
          const idx = useNavamsa ? p.navamsaIndex : p.rasiIndex;
          buckets.get(idx)?.push({
            label: isVidTa ? PLANETS[p.key].shortTa : PLANETS[p.key].shortEn,
            isAsc: p.key === 'lagna',
          });
        });

        const lagnaRasi = useNavamsa ? chart.lagna.navamsaIndex : chart.lagna.rasiIndex;

        SOUTH_INDIAN_GRID.forEach((c) => {
          if (c.rasiIndex === null) return;
          const cx = gx + c.col * cell;
          const cy = gy + c.row * cell;
          ctx.strokeStyle = '#8E7B60';
          ctx.lineWidth = 1;
          ctx.strokeRect(cx, cy, cell, cell);

          if (c.rasiIndex === lagnaRasi) {
            ctx.fillStyle = 'rgba(158, 42, 43, 0.06)';
            ctx.fillRect(cx + 1, cy + 1, cell - 2, cell - 2);
            ctx.strokeStyle = '#9E2A2B';
            ctx.beginPath();
            ctx.moveTo(cx, cy + 14);
            ctx.lineTo(cx + 14, cy);
            ctx.stroke();
          }

          ctx.fillStyle = '#9A8E7E';
          ctx.font = '500 9px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
          ctx.fillText(
            isVidTa ? RASIS[c.rasiIndex].ta.slice(0, 3) : RASIS[c.rasiIndex].en.slice(0, 3),
            cx + cell - 24,
            cy + 11
          );

          const labels = buckets.get(c.rasiIndex) || [];
          ctx.font = '700 11px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
          labels.slice(0, 4).forEach((lbl, i) => {
            const colOff = (i % 2) * (cell / 2 - 4);
            const rowOff = Math.floor(i / 2) * 14;
            ctx.fillStyle = lbl.isAsc ? '#9E2A2B' : '#1B1A17';
            ctx.fillText(lbl.label, cx + 6 + colOff, cy + 28 + rowOff);
          });
        });
      };

      // Body area: y = 86..505
      if (scene === 0) {
        ctx.fillStyle = '#9A6719';
        ctx.font = '600 12px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
        ctx.fillText(
          isVidTa ? 'பகுதி 01 · பிறப்பு விவரம் & லக்ன சுருக்கம்' : 'CHAPTER 01 · BIRTH IDENTITY & LAGNA PROFILE',
          40,
          108
        );

        ctx.fillStyle = '#1B1A17';
        ctx.font = '600 26px "Fraunces", "Noto Sans Tamil", Georgia, serif';
        ctx.fillText(isVidTa ? report.headlineTa : report.headlineEn, 40, 146);

        const stats = [
          {
            k: isVidTa ? 'லக்னம் (Ascendant)' : 'Ascendant (Lagna)',
            v: isVidTa ? RASIS[chart.lagna.rasiIndex].ta : `${RASIS[chart.lagna.rasiIndex].en} (${RASIS[chart.lagna.rasiIndex].ta})`,
          },
          {
            k: isVidTa ? 'ஜென்ம ராசி (Moon)' : 'Janma Rasi (Moon)',
            v: isVidTa ? RASIS[chart.moonRasiIndex].ta : `${RASIS[chart.moonRasiIndex].en} (${RASIS[chart.moonRasiIndex].ta})`,
          },
          {
            k: isVidTa ? 'நட்சத்திரம்' : 'Birth Nakshatra',
            v: isVidTa
              ? `${NAKSHATRAS[chart.moonNakshatraIndex].ta} · பா.${chart.moonPada}`
              : `${NAKSHATRAS[chart.moonNakshatraIndex].en} · Pada ${chart.moonPada}`,
          },
          {
            k: isVidTa ? 'பிறப்பு திசை இருப்பு' : 'Dasa Balance',
            v: isVidTa
              ? `${PLANETS[chart.dasaBalance.lord].tamilName} ${chart.dasaBalance.years}ஆ ${chart.dasaBalance.months}மா`
              : `${PLANETS[chart.dasaBalance.lord].en} ${chart.dasaBalance.years}y ${chart.dasaBalance.months}m`,
          },
        ];
        stats.forEach((st, i) => {
          const sx = 40 + i * 224;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(sx, 174, 210, 88);
          ctx.strokeStyle = '#E6E1D7';
          ctx.lineWidth = 1;
          ctx.strokeRect(sx, 174, 210, 88);
          ctx.fillStyle = '#7B766C';
          ctx.font = '500 11px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
          ctx.fillText(st.k, sx + 14, 198);
          ctx.fillStyle = '#9E2A2B';
          ctx.font = '700 15px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
          drawWrappedText(st.v, sx + 14, 224, 182, 19, 2);
        });

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(40, 286, 880, 190);
        ctx.strokeStyle = '#D3CCBE';
        ctx.strokeRect(40, 286, 880, 190);
        ctx.fillStyle = '#9A6719';
        ctx.font = '600 13px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
        ctx.fillText(
          isVidTa ? 'ஜோதிடர் முதன்மைச் சுருக்கம்' : 'ASTROLOGER EXECUTIVE SUMMARY',
          60,
          316
        );
        ctx.fillStyle = '#1B1A17';
        ctx.font = '400 15px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
        drawWrappedText(
          reportOverrides?.executiveSummary || (isVidTa ? report.summaryTa : report.summaryEn),
          60,
          350,
          840,
          26,
          4
        );
      } else if (scene === 1) {
        ctx.fillStyle = '#9A6719';
        ctx.font = '600 12px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
        ctx.fillText(
          isVidTa
            ? 'பகுதி 02 · தென்னிந்திய ராசி (D-1) & நவாம்சம் (D-9) கட்டகம்'
            : 'CHAPTER 02 · SOUTH INDIAN RASI (D-1) & NAVAMSA (D-9) KATHAGAM',
          40,
          108
        );

        const reveal = Math.min(1, localT * 1.45);
        drawSouthGrid(110, 130, 320, 'ராசி · Rasi', false, reveal);
        drawSouthGrid(530, 130, 320, 'நவாம்சம் · D-9', true, reveal);

        ctx.fillStyle = '#5C5850';
        ctx.font = '500 12px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(
          isVidTa
            ? `பஞ்சாங்கம்: ${chart.ayanamsaSystem === 'vakya' ? 'வாக்கியம்' : 'திருக்கணிதம்'} · பாப சாம்யம்: ${chart.papasamyamPoints} · ${chart.chevvaiDosham.hasDosham ? 'செவ்வாய் தோஷம்' : 'சுத்த ஜாதகம்'}`
            : `Ayanamsa: ${chart.ayanamsaSystem.toUpperCase()} · Papasamyam: ${chart.papasamyamPoints} pts · ${
                chart.chevvaiDosham.hasDosham ? 'Chevvai Dosham Present' : 'Chevvai Clear'
              }`,
          W / 2,
          488
        );
        ctx.textAlign = 'left';
      } else if (scene === 2) {
        ctx.fillStyle = '#9A6719';
        ctx.font = '600 12px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
        ctx.fillText(
          isVidTa
            ? `பகுதி 03 · கட்டக ராசி பலன் (${RASIS[chart.moonRasiIndex].ta})`
            : `CHAPTER 03 · KATHAGAM RASI PALAN (${RASIS[chart.moonRasiIndex].en.toUpperCase()})`,
          40,
          108
        );

        const cards = [
          {
            tag: isVidTa
              ? `இன்றைய ராசி பலன் · ${rasiPalanDaily.rating}/5`
              : `DAILY RASI PALAN · ${rasiPalanDaily.rating}/5`,
            text: isVidTa ? rasiPalanDaily.ta : rasiPalanDaily.en,
            accent: '#9E2A2B',
          },
          {
            tag: isVidTa
              ? `குருப் பெயர்ச்சி · ${rasiPalanGuru.rating}/5`
              : `GURU PEYARCHI · ${rasiPalanGuru.rating}/5`,
            text: isVidTa ? rasiPalanGuru.ta : rasiPalanGuru.en,
            accent: '#1F6B48',
          },
          {
            tag: isVidTa
              ? `சனி நிலை · ${saturnNow.tagTa}`
              : `SANI PHASE · ${saturnNow.tagEn.toUpperCase()}`,
            text: isVidTa ? rasiPalanSani.ta : rasiPalanSani.en,
            accent: '#9A6719',
          },
        ];
        cards.forEach((c, idx) => {
          const cy = 130 + idx * 116;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(40, cy, 880, 102);
          ctx.strokeStyle = '#E6E1D7';
          ctx.strokeRect(40, cy, 880, 102);
          ctx.fillStyle = c.accent;
          ctx.font = '700 12px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
          ctx.fillText(c.tag, 60, cy + 26);
          ctx.fillStyle = '#1B1A17';
          ctx.font = '400 13.5px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
          drawWrappedText(c.text, 60, cy + 52, 840, 20, 2);
        });

        ctx.fillStyle = '#1B1A17';
        ctx.font = '600 13px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
        ctx.fillText(
          isVidTa
            ? `அதிர்ஷ்ட நிறம்: ${RASIS[chart.moonRasiIndex].colorTa}  ·  அதிர்ஷ்ட எண்: ${RASIS[chart.moonRasiIndex].luckyNumber}  ·  திசை: ${RASIS[chart.moonRasiIndex].directionTa}`
            : `Lucky Colour: ${RASIS[chart.moonRasiIndex].colorEn}  ·  Lucky Number: ${RASIS[chart.moonRasiIndex].luckyNumber}  ·  Direction: ${RASIS[chart.moonRasiIndex].directionEn}`,
          40,
          496
        );
      } else if (scene === 3) {
        ctx.fillStyle = '#9A6719';
        ctx.font = '600 12px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
        ctx.fillText(
          isVidTa
            ? 'பகுதி 04 · நவக்கிரக பலம் & வாழ்க்கைத் துறைப் பலன்கள்'
            : 'CHAPTER 04 · NAVAGRAHA STRENGTH & LIFE DOMAIN PREDICTIONS',
          40,
          108
        );

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(40, 128, 360, 358);
        ctx.strokeStyle = '#E6E1D7';
        ctx.strokeRect(40, 128, 360, 358);
        ctx.fillStyle = '#1B1A17';
        ctx.font = '600 14px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
        ctx.fillText(isVidTa ? '9 கிரக பல அட்டவணை' : '9-Planet Strength Index', 58, 156);

        const barAnim = Math.min(1, localT * 1.5);
        report.planetInsights.slice(0, 9).forEach((pi, i) => {
          const py = 180 + i * 32;
          ctx.fillStyle = '#5C5850';
          ctx.font = '600 12px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
          ctx.fillText(isVidTa ? PLANETS[pi.key].shortTa : PLANETS[pi.key].shortEn, 58, py + 12);
          ctx.fillStyle = '#EFECE4';
          ctx.fillRect(114, py, 220, 14);
          ctx.fillStyle = PLANETS[pi.key].color;
          ctx.fillRect(114, py, (220 * (pi.strengthScore / 5)) * barAnim, 14);
          ctx.fillStyle = '#1B1A17';
          ctx.font = '600 11px "IBM Plex Mono", monospace';
          ctx.fillText(`${pi.strengthScore}/5`, 346, py + 12);
        });

        const domains = [
          { t: isVidTa ? 'தொழில் & பதவி' : 'Career & Authority', b: isVidTa ? report.lifeDomains.careerTa : report.lifeDomains.careerEn },
          { t: isVidTa ? 'பொருளாதாரம் & தனம்' : 'Wealth & Cashflow', b: isVidTa ? report.lifeDomains.wealthTa : report.lifeDomains.wealthEn },
          { t: isVidTa ? 'திருமணம் & குடும்பம்' : 'Marriage & Partnership', b: isVidTa ? report.lifeDomains.marriageTa : report.lifeDomains.marriageEn },
          { t: isVidTa ? 'ஆரோக்கியம் & கல்வி' : 'Health & Education', b: isVidTa ? report.lifeDomains.healthTa : report.lifeDomains.healthEn },
        ];
        domains.forEach((d, i) => {
          const dy = 128 + i * 91;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(420, dy, 500, 82);
          ctx.strokeStyle = '#E6E1D7';
          ctx.strokeRect(420, dy, 500, 82);
          ctx.fillStyle = '#9E2A2B';
          ctx.font = '700 12px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
          ctx.fillText(d.t, 438, dy + 22);
          ctx.fillStyle = '#5C5850';
          ctx.font = '400 12px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
          drawWrappedText(d.b, 438, dy + 42, 466, 16, 2);
        });
      } else {
        ctx.fillStyle = '#9A6719';
        ctx.font = '600 12px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
        ctx.fillText(
          isVidTa
            ? 'பகுதி 05 · தசா காலப்பாதை, யோகங்கள் & பரிகாரங்கள்'
            : 'CHAPTER 05 · DASA TIMELINE, YOGAS & ACTION REMEDIES',
          40,
          108
        );

        // Mini 80-Year Dasa Timeline Bar at top of Scene 5
        let cursorX = 40;
        const barW = 880;
        chart.mahadasas.forEach((md) => {
          const w = Math.max(24, (md.durationYears / 80) * barW);
          const col = md.score >= 70 ? '#1F6B48' : md.score >= 55 ? '#9A6719' : '#9E2A2B';
          ctx.fillStyle = col;
          ctx.fillRect(cursorX, 124, Math.min(w - 2, 40 + barW - cursorX), 24);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '600 10px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
          ctx.fillText(isVidTa ? PLANETS[md.lord].shortTa : PLANETS[md.lord].shortEn, cursorX + 5, 140);
          cursorX += w;
        });

        const remedies =
          reportOverrides?.remediesActionPlan?.length
            ? reportOverrides.remediesActionPlan
            : isVidTa
            ? report.lifeDomains.remediesActionPlanTa
            : report.lifeDomains.remediesActionPlanEn;

        remedies.slice(0, 3).forEach((rem, i) => {
          const ry = 166 + i * 76;
          ctx.fillStyle = '#FAF7F1';
          ctx.fillRect(40, ry, 880, 66);
          ctx.strokeStyle = '#D3CCBE';
          ctx.strokeRect(40, ry, 880, 66);
          ctx.fillStyle = '#9E2A2B';
          ctx.font = '700 14px "IBM Plex Mono", monospace';
          ctx.fillText(`0${i + 1}`, 58, ry + 32);
          ctx.fillStyle = '#1B1A17';
          ctx.font = '400 13.5px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
          drawWrappedText(rem, 96, ry + 25, 800, 19, 2);
        });

        ctx.fillStyle = '#1B1A17';
        ctx.fillRect(40, 412, 880, 80);
        ctx.fillStyle = '#F3C97A';
        ctx.font = '600 13px "Fraunces", "Noto Sans Tamil", Georgia, serif';
        ctx.fillText(
          isVidTa
            ? `யோகங்கள் (${report.yogas.length}): ${report.yogas.slice(0, 3).map((y) => y.nameTa).join(' · ')}`
            : `Active Classical Yogas (${report.yogas.length}): ${report.yogas.slice(0, 3).map((y) => y.nameEn).join(' · ')}`,
          60,
          442
        );
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '400 12px "Plus Jakarta Sans", "Noto Sans Tamil", sans-serif';
        ctx.fillText(
          isVidTa
            ? 'சுபமஸ்து · வேலாயுதம் ஆஸ்ட்ரோ திருக்கணித & விம்சோத்தரி கணிப்பு'
            : 'Subhamastu · Prepared via Velayutham Astro Ephemeris & Vimsottari Engine',
          60,
          468
        );
      }

      // Scene badge bottom-right above bar
      ctx.fillStyle = '#7B766C';
      ctx.font = '500 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`Scene ${scene + 1}/${SCENE_COUNT} · ${tSec.toFixed(1)}s / ${TOTAL_DURATION_SEC}s`, W - 34, H - 18);
      ctx.textAlign = 'left';
    },
    [chart, report, reportOverrides, rasiPalanDaily, rasiPalanGuru, rasiPalanSani, saturnNow, voiceLang]
  );

  // Redraw canvas whenever time or chart changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawFrame(ctx, videoTimeSec);
  }, [videoTimeSec, drawFrame]);

  // Playback animation loop
  useEffect(() => {
    if (!isVideoPlaying || recording) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setVideoTimeSec((prev) => {
        const next = prev + dt;
        if (next >= TOTAL_DURATION_SEC) {
          setIsVideoPlaying(false);
          return TOTAL_DURATION_SEC;
        }
        return next;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isVideoPlaying, recording]);

  const handlePlayVideoAndVoice = () => {
    setVideoError(null);
    if (videoTimeSec >= TOTAL_DURATION_SEC - 0.1) setVideoTimeSec(0);
    setIsVideoPlaying(true);
    if (!mutedAudio && speechSupported) {
      speakFromChapter(Math.min(chapters.length - 1, currentScene));
    }
  };

  const handleExportVideoWebm = async () => {
    setVideoError(null);
    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === 'undefined' || typeof canvas.captureStream !== 'function') {
      setVideoError(
        isTa
          ? 'இந்த உலாவியில் நேரடி வீடியோ பதிவு ஆதரிக்கப்படவில்லை. உரை/அச்சுப் படிவத்தைப் பயன்படுத்தவும்.'
          : 'In-browser video recording (MediaRecorder) is unavailable here. Use the interactive player or PDF/Transcript download.'
      );
      return;
    }

    setRecording(true);
    setIsVideoPlaying(false);
    setRecordPct(0);

    try {
      const stream = canvas.captureStream(30);

      // Add subtle sacred tanpura drone chime in WebM audio track when AudioContext is available
      let audioCtx: AudioContext | null = null;
      let osc1: OscillatorNode | null = null;
      let osc2: OscillatorNode | null = null;
      try {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AC) {
          audioCtx = new AC();
          const dest = audioCtx.createMediaStreamDestination();
          const gain = audioCtx.createGain();
          gain.gain.value = 0.04;
          osc1 = audioCtx.createOscillator();
          osc2 = audioCtx.createOscillator();
          osc1.type = 'sine';
          osc2.type = 'triangle';
          osc1.frequency.value = 196; // G3 tanpura Sa
          osc2.frequency.value = 293.66; // D4 Pa
          osc1.connect(gain);
          osc2.connect(gain);
          gain.connect(dest);
          osc1.start();
          osc2.start();
          dest.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));
        }
      } catch {
        // Silent video fallback if audio context blocked
      }

      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : MediaRecorder.isTypeSupported('video/webm')
        ? 'video/webm'
        : '';

      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      const donePromise = new Promise<void>((resolve) => {
        recorder.onstop = () => resolve();
      });

      recorder.start(250);
      const ctx = canvas.getContext('2d')!;
      const totalFrames = TOTAL_DURATION_SEC * 15; // 15 fps render ticks (~2s export for 25s storyboard)
      for (let f = 0; f <= totalFrames; f++) {
        const t = (f / totalFrames) * TOTAL_DURATION_SEC;
        drawFrame(ctx, t);
        setVideoTimeSec(t);
        setRecordPct(Math.round((f / totalFrames) * 100));
        await new Promise((r) => setTimeout(r, 45));
      }

      recorder.stop();
      await donePromise;

      try {
        osc1?.stop();
        osc2?.stop();
        await audioCtx?.close();
      } catch {
        // ignore
      }

      const blob = new Blob(chunks, { type: mimeType || 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${chart.profile.name.replace(/\s+/g, '_')}_Kathagam_Horoscope_Video.webm`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err: unknown) {
      setVideoError(err instanceof Error ? err.message : 'Unable to encode video.');
    } finally {
      setRecording(false);
    }
  };

  const handleDownloadTranscript = () => {
    const content = chapters
      .map((c, i) => `CHAPTER ${i + 1}: ${voiceLang === 'ta' ? c.titleTa : c.titleEn}\n${voiceLang === 'ta' ? c.textTa : c.textEn}\n`)
      .join('\n----------------------------------------\n\n');
    const blob = new Blob(['\uFEFF' + content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${chart.profile.name.replace(/\s+/g, '_')}_Voice_Script_${voiceLang}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Top Studio Header Bar */}
      <div className="bg-[#FAF9F6] border border-[#E6E1D7] rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#9A6719]">
            {isTa ? 'கட்டகம், ராசி பலன் — குரல் & வீடியோ சுருக்கம்' : 'Kathagam & Rasi Palan · Voice & Video Studio'}
          </p>
          <h3 className="font-display text-xl font-semibold text-[#1B1A17] mt-0.5">
            {isTa
              ? `${chart.profile.name} — ஜோதிட குரல் & வீடியோ விளக்கம்`
              : `${chart.profile.name} — Spoken Horoscope & Video Storyboard`}
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex p-0.5 bg-white border border-[#E6E1D7] rounded-lg">
            <button
              type="button"
              onClick={() => {
                stopSpeech();
                setVoiceLang('en');
              }}
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md ${
                voiceLang === 'en' ? 'bg-[#1B1A17] text-white' : 'text-[#5C5850]'
              }`}
            >
              English Voice
            </button>
            <button
              type="button"
              onClick={() => {
                stopSpeech();
                setVoiceLang('ta');
              }}
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md ${
                voiceLang === 'ta' ? 'bg-[#1B1A17] text-white' : 'text-[#5C5850]'
              }`}
            >
              தமிழ் குரல்
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownloadTranscript}
            className="min-h-[38px] px-3 rounded-lg border border-[#D3CCBE] bg-white text-xs font-semibold text-[#1B1A17] hover:bg-[#F3F0EA] inline-flex items-center gap-1.5"
          >
            <FileText className="w-3.5 h-3.5 text-[#9A6719]" />
            {isTa ? 'உரைப் பிரதி (.txt)' : 'Voice Script'}
          </button>
        </div>
      </div>

      {/* Main 2-Column Studio: Left = Animated Canvas Video Player, Right = Voice Chapters & Controls */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Video Storyboard Column */}
        <div className="xl:col-span-7 bg-white border border-[#E6E1D7] rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#1B1A17] inline-flex items-center gap-1.5">
              <Film className="w-4 h-4 text-[#9E2A2B]" />
              {isTa ? 'காட்சி வீடியோ விளக்கம் (16:9 HD)' : 'Interactive Horoscope Video Briefing (16:9)'}
            </span>
            <span className="font-mono text-[11px] text-[#7B766C] tabular-nums">
              {videoTimeSec.toFixed(1)}s / {TOTAL_DURATION_SEC}s
            </span>
          </div>

          <div className="rounded-xl overflow-hidden border border-[#D3CCBE] bg-[#FAF9F6]">
            <canvas
              ref={canvasRef}
              width={960}
              height={540}
              className="w-full h-auto block"
            />
          </div>

          {/* Seek & Scene Jump Bar */}
          <div className="space-y-2.5">
            <input
              type="range"
              min={0}
              max={TOTAL_DURATION_SEC}
              step={0.1}
              value={videoTimeSec}
              onChange={(e) => {
                setIsVideoPlaying(false);
                setVideoTimeSec(Number(e.target.value));
              }}
              aria-label="Video timeline seek"
              className="w-full accent-[#9E2A2B] cursor-pointer"
            />

            <div className="flex flex-wrap gap-1.5">
              {SCENE_LABELS.map((sc, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => {
                    setVideoTimeSec(idx * SCENE_DURATION_SEC + 0.2);
                    setActiveChapterIdx(idx);
                  }}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
                    currentScene === idx
                      ? 'bg-[#9E2A2B] text-white'
                      : 'bg-[#FAF9F6] border border-[#E6E1D7] text-[#5C5850] hover:bg-[#F3F0EA]'
                  }`}
                >
                  {isTa ? sc.ta : sc.en}
                </button>
              ))}
            </div>
          </div>

          {/* Video Transport Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EFECE4]">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (isVideoPlaying) {
                    setIsVideoPlaying(false);
                    stopSpeech();
                  } else {
                    handlePlayVideoAndVoice();
                  }
                }}
                disabled={recording}
                className="min-h-[40px] px-4 rounded-lg bg-[#9E2A2B] text-white text-xs font-semibold hover:bg-[#7D1E1F] inline-flex items-center gap-1.5 disabled:opacity-60"
              >
                {isVideoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isVideoPlaying
                  ? isTa ? 'நிறுத்து' : 'Pause Video'
                  : isTa ? 'வீடியோ + குரல் இயக்கு' : 'Play Video + Voice'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsVideoPlaying(false);
                  stopSpeech();
                  setVideoTimeSec(0);
                  setActiveChapterIdx(0);
                }}
                className="min-h-[40px] px-3 rounded-lg border border-[#D3CCBE] bg-white text-xs font-semibold text-[#1B1A17] hover:bg-[#F3F0EA] inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {isTa ? 'முதல் முதல்' : 'Restart'}
              </button>

              <button
                type="button"
                onClick={() => {
                  const nextMuted = !mutedAudio;
                  setMutedAudio(nextMuted);
                  if (nextMuted) stopSpeech();
                }}
                className="min-h-[40px] px-3 rounded-lg border border-[#D3CCBE] bg-white text-xs font-semibold text-[#5C5850] hover:bg-[#F3F0EA] inline-flex items-center gap-1.5"
              >
                {mutedAudio ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-[#1F6B48]" />}
                {mutedAudio ? (isTa ? 'ஒலி நிறுத்தம்' : 'Muted') : (isTa ? 'குரல் ஆன்' : 'Voice On')}
              </button>
            </div>

            <button
              type="button"
              onClick={() => void handleExportVideoWebm()}
              disabled={recording}
              className="min-h-[40px] px-4 rounded-lg bg-[#1B1A17] text-white text-xs font-semibold hover:bg-[#33312C] inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              {recording ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
              {recording
                ? isTa ? `பதிவு (${recordPct}%)` : `Exporting (${recordPct}%)`
                : isTa ? 'வீடியோ பதிவிறக்கம் (.webm)' : 'Download Video (.webm)'}
            </button>
          </div>

          {videoError && (
            <p className="text-xs text-[#9E2A2B] bg-[#9E2A2B]/[0.05] border border-[#9E2A2B]/25 rounded-lg p-3">
              {videoError}
            </p>
          )}
        </div>

        {/* Voice Audio Player & Chapter Transcript Column */}
        <div className="xl:col-span-5 bg-white border border-[#E6E1D7] rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-[#EFECE4] pb-3">
            <div>
              <h4 className="font-display text-base font-semibold text-[#1B1A17] inline-flex items-center gap-1.5">
                <Volume2 className="w-4 h-4 text-[#9A6719]" />
                {isTa ? 'குரல் வாசிப்பு (Voice Briefing)' : 'Audio Voice Briefing'}
              </h4>
              <p className="text-[11px] text-[#7B766C]">
                {speechSupported
                  ? isTa ? 'பிரிவைச் சொடுக்கி உடனே கேட்கலாம்.' : 'Select any chapter to narrate aloud.'
                  : isTa ? 'உலாவியில் குரல் இயக்கி இல்லை; உரை கீழே உள்ளது.' : 'Voice engine unavailable in browser; full script below.'}
              </p>
            </div>
            <div className="flex items-center gap-1">
              {[0.9, 1.0, 1.15].map((r) => (
                <button
                  type="button"
                  key={r}
                  onClick={() => setSpeechRate(r)}
                  className={`px-2 py-1 text-[10px] font-mono rounded ${
                    speechRate === r ? 'bg-[#1B1A17] text-white' : 'bg-[#FAF9F6] border border-[#E6E1D7] text-[#5C5850]'
                  }`}
                >
                  {r}x
                </button>
              ))}
            </div>
          </div>

          {speechSupported && (
            <div className="space-y-2.5">
              {matchingVoices.length > 0 && (
                <div>
                  <label className="block text-[11px] font-medium text-[#7B766C] mb-1">
                    {isTa ? 'குரல் தேர்வு' : 'System Voice'}
                  </label>
                  <select
                    value={selectedVoiceURI}
                    onChange={(e) => setSelectedVoiceURI(e.target.value)}
                    className="w-full min-h-[38px] px-2.5 text-xs bg-[#FAF9F6] border border-[#D3CCBE] rounded-lg"
                  >
                    {matchingVoices.map((v) => (
                      <option key={v.voiceURI} value={v.voiceURI}>
                        {v.name} ({v.lang})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => speakFromChapter(0)}
                  className="min-h-[38px] px-3.5 rounded-lg bg-[#1F6B48] text-white text-xs font-semibold hover:bg-[#175237] inline-flex items-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5" />
                  {isTa ? 'முழு அறிக்கை கேள்' : 'Listen All Chapters'}
                </button>

                {isSpeaking && (
                  <>
                    <button
                      type="button"
                      onClick={togglePauseSpeech}
                      className="min-h-[38px] px-3 rounded-lg border border-[#D3CCBE] bg-white text-xs font-semibold text-[#1B1A17] inline-flex items-center gap-1"
                    >
                      {isSpeechPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                      {isSpeechPaused ? (isTa ? 'தொடர்' : 'Resume') : (isTa ? 'நிறுத்து' : 'Pause')}
                    </button>
                    <button
                      type="button"
                      onClick={stopSpeech}
                      className="min-h-[38px] px-3 rounded-lg border border-[#9E2A2B]/30 bg-[#9E2A2B]/8 text-xs font-semibold text-[#9E2A2B] inline-flex items-center gap-1"
                    >
                      <Square className="w-3 h-3" />
                      {isTa ? 'ரத்து' : 'Stop'}
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Synchronized Interactive Chapters List */}
          <div className="divide-y divide-[#EFECE4] border border-[#E6E1D7] rounded-xl overflow-hidden max-h-[320px] overflow-y-auto">
            {chapters.map((ch, idx) => {
              const active = idx === activeChapterIdx;
              return (
                <div
                  key={ch.id}
                  className={`p-3.5 transition-colors ${
                    active ? 'bg-[#FAF7F1]' : 'bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveChapterIdx(idx);
                        setVideoTimeSec(idx * SCENE_DURATION_SEC + 0.2);
                        if (speechSupported) speakFromChapter(idx);
                      }}
                      className="text-left text-xs font-semibold text-[#1B1A17] hover:text-[#9E2A2B] inline-flex items-center gap-1.5"
                    >
                      <Play className="w-3 h-3 text-[#9E2A2B] shrink-0" />
                      <span>{voiceLang === 'ta' ? ch.titleTa : ch.titleEn}</span>
                    </button>
                    <span className="font-mono text-[10px] text-[#7B766C]">0{idx + 1}</span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#5C5850] leading-relaxed">
                    {voiceLang === 'ta' ? ch.textTa : ch.textEn}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
