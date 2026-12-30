import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  ExternalLink,
  Film,
  Loader2,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { RASIS } from '../data/constants';
import {
  mapsSearchUrl,
  PARIGARAM_VIDEO_THEMES,
  RASI_PARIGARAM,
  TEMPLE_LIBRARY,
  type ParigaramVideoTheme,
} from '../data/parigaram';
import { getPlanetSnapshotForDate } from '../engine/ephemeris';
import { getSaturnPhaseForRasi } from '../engine/panchangam';
import type { CalculatedChart, Language } from '../types/astro';

interface ParigaramVideoStudioProps {
  lang: Language;
  activeChart: CalculatedChart;
  selectedRasi: number;
  selectedDateIso?: string;
}

const SCENE_DURATION_SEC = 5;
const SCENE_COUNT = 4;
const TOTAL_DURATION_SEC = SCENE_DURATION_SEC * SCENE_COUNT;

const VISUAL_STORY_CARDS: Array<{
  themeId: ParigaramVideoTheme['id'];
  image: string;
  alt: string;
  badgeEn: string;
  badgeTa: string;
  titleEn: string;
  titleTa: string;
  captionEn: string;
  captionTa: string;
}> = [
  {
    themeId: 'personal',
    image: '/src/assets/images/parigaram_temple_gopuram_1798635532721.jpg',
    alt: 'Classical South Indian Dravidian stone temple gopuram illuminated by oil lamps',
    badgeEn: 'Visual Guide · Temple Circuit',
    badgeTa: 'காட்சி வழிகாட்டி · திருத்தலப் பாதை',
    titleEn: 'Parihara Kshetram & Deepam Corridor',
    titleTa: 'பரிகாரத் தலங்கள் & தீப வழிபாடு',
    captionEn: 'Walkthrough of Kumbakonam Navagraha shrines, Rameshwaram Theertham & personal Rasi temples.',
    captionTa: 'கும்பகோணம் நவக்கிரகம், இராமேஸ்வரம் தீர்த்தம் மற்றும் உங்கள் ராசித் தலங்களின் காட்சி விளக்கம்.',
  },
  {
    themeId: 'sani',
    image: '/src/assets/images/parigaram_sacred_ritual_1798635532809.jpg',
    alt: 'Brass kamatchi oil lamps, bilva leaves, sandalwood and marigold garland for home puja',
    badgeEn: 'Visual Guide · Home Lamp & Mantra',
    badgeTa: 'காட்சி வழிகாட்டி · இல்லத் தீபம்',
    titleEn: 'Sesame Deepam, Bilva & Sanctuary Practice',
    titleTa: 'நல்லெண்ணெய் தீபம் & மந்திர ஜப முறை',
    captionEn: 'Step-by-step Ezharai Sani & Ashtama Sani home lamp ritual, timings and charity.',
    captionTa: 'ஏழரை சனி & அஷ்டம சனிக்கான இல்லத் தீப வழிபாடு, நேரம் மற்றும் தான தர்மம்.',
  },
  {
    themeId: 'rahu_ketu',
    image: '/src/assets/images/navagraha_temple_1798628283505.jpg',
    alt: 'Carved stone pillars inside a South Indian Navagraha temple courtyard',
    badgeEn: 'Visual Guide · Rahu–Ketu & Chevvai',
    badgeTa: 'காட்சி வழிகாட்டி · ராகு–கேது & செவ்வாய்',
    titleEn: 'Srikalahasti, Thirunageswaram & Vaitheeswaran Route',
    titleTa: 'காளஹஸ்தி, திருநாகேஸ்வரம் & வைத்தீஸ்வரன் வழித்தடம்',
    captionEn: 'Animated circuit map for Sarpa Dosham, Naga Dosham & Chevvai Dosham peace.',
    captionTa: 'சர்ப்ப தோஷம், நாக தோஷம் மற்றும் செவ்வாய் தோஷ சாந்தி யாத்திரை வழிகாட்டி.',
  },
];

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function ParigaramVideoStudio({
  lang,
  activeChart,
  selectedRasi,
  selectedDateIso,
}: ParigaramVideoStudioProps) {
  const isTa = lang === 'ta';
  const [selectedThemeId, setSelectedThemeId] = useState<ParigaramVideoTheme['id']>('personal');
  const [videoTimeSec, setVideoTimeSec] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [mutedAudio, setMutedAudio] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordPct, setRecordPct] = useState(0);
  const [voiceLang, setVoiceLang] = useState<'en' | 'ta'>(isTa ? 'ta' : 'en');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number>(0);
  const loadedImagesRef = useRef<Record<string, HTMLImageElement>>({});

  useEffect(() => {
    setVoiceLang(isTa ? 'ta' : 'en');
  }, [isTa]);

  const theme = useMemo(
    () => PARIGARAM_VIDEO_THEMES.find((t) => t.id === selectedThemeId) || PARIGARAM_VIDEO_THEMES[0],
    [selectedThemeId]
  );

  const rasiProfile = RASI_PARIGARAM[selectedRasi] || RASI_PARIGARAM[0];
  const saturnRasi = useMemo(() => {
    const snap = getPlanetSnapshotForDate(selectedDateIso || '2026-12-30', activeChart.ayanamsaSystem);
    return snap.planets.find((p) => p.key === 'saturn')?.rasiIndex ?? 11;
  }, [selectedDateIso, activeChart.ayanamsaSystem]);
  const saturnNow = getSaturnPhaseForRasi(selectedRasi, saturnRasi);

  const themeTemples = useMemo(() => {
    if (selectedThemeId === 'personal') {
      return rasiProfile.temples;
    }
    return theme.templeIds.map((id) => TEMPLE_LIBRARY[id]).filter(Boolean);
  }, [selectedThemeId, theme.templeIds, rasiProfile.temples]);

  const homePracticeText = useMemo(() => {
    if (selectedThemeId === 'personal') {
      return voiceLang === 'ta' ? rasiProfile.homeRemedyTa : rasiProfile.homeRemedyEn;
    }
    return voiceLang === 'ta' ? theme.homeStepTa : theme.homeStepEn;
  }, [selectedThemeId, rasiProfile, theme, voiceLang]);

  const charityText = useMemo(() => {
    if (selectedThemeId === 'personal') {
      return voiceLang === 'ta' ? rasiProfile.charityTa : rasiProfile.charityEn;
    }
    return voiceLang === 'ta' ? theme.charityStepTa : theme.charityStepEn;
  }, [selectedThemeId, rasiProfile, theme, voiceLang]);

  const activeMantra = selectedThemeId === 'personal' ? rasiProfile.mantra : theme.mantra;

  // Preload sacred images for canvas rendering
  useEffect(() => {
    const paths = Array.from(new Set(PARIGARAM_VIDEO_THEMES.map((t) => t.imagePath)));
    paths.forEach((src) => {
      if (loadedImagesRef.current[src]) return;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        loadedImagesRef.current[src] = img;
      };
      img.src = src;
    });
  }, []);

  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const stopSpeech = useCallback(() => {
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, [speechSupported]);

  const playNarration = useCallback(() => {
    if (!speechSupported) return;
    window.speechSynthesis.cancel();
    const rasiLabel = voiceLang === 'ta' ? RASIS[selectedRasi].ta : RASIS[selectedRasi].en;
    const templeList = themeTemples
      .map((t) => (voiceLang === 'ta' ? t.nameTa : t.nameEn))
      .join(', ');

    const script =
      voiceLang === 'ta'
        ? `${activeChart.profile.name} அவர்களுக்கான ${theme.titleTa}. ஜென்ம ராசி ${rasiLabel}. தற்போதைய சனி நிலை ${saturnNow.tagTa}. இல்ல வழிபாடு: ${homePracticeText} தான தர்மம்: ${charityText} தரிசிக்க வேண்டிய முக்கிய திருத்தலங்கள்: ${templeList}.`
        : `${theme.titleEn} for ${activeChart.profile.name}. Selected Moon Sign is ${rasiLabel}. Current Saturn phase is ${saturnNow.tagEn}. Home practice: ${homePracticeText} Charity guidance: ${charityText} Priority parihara temples: ${templeList}.`;

    const utter = new SpeechSynthesisUtterance(script);
    utter.lang = voiceLang === 'ta' ? 'ta-IN' : 'en-IN';
    utter.rate = 0.98;
    const voices = window.speechSynthesis.getVoices();
    const match = voices.find((v) =>
      v.lang.toLowerCase().startsWith(voiceLang === 'ta' ? 'ta' : 'en-in')
    ) || voices.find((v) => v.lang.toLowerCase().startsWith(voiceLang === 'ta' ? 'ta' : 'en'));
    if (match) utter.voice = match;
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utter);
  }, [
    speechSupported,
    voiceLang,
    selectedRasi,
    themeTemples,
    activeChart.profile.name,
    theme,
    saturnNow,
    homePracticeText,
    charityText,
  ]);

  useEffect(() => {
    return () => {
      if (speechSupported) window.speechSynthesis.cancel();
    };
  }, [speechSupported]);

  // Canvas scene renderer
  const drawFrame = useCallback(
    (timeSec: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const W = canvas.width;
      const H = canvas.height;
      const sceneIdx = Math.min(SCENE_COUNT - 1, Math.floor(timeSec / SCENE_DURATION_SEC));
      const localT = (timeSec % SCENE_DURATION_SEC) / SCENE_DURATION_SEC;

      // Dark warm obsidian & sandalwood canvas frame
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#1B1A17');
      grad.addColorStop(0.55, '#27231E');
      grad.addColorStop(1, '#191613');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Subtle background photo watermark if loaded
      const bgImg = loadedImagesRef.current[theme.imagePath];
      if (bgImg) {
        ctx.save();
        ctx.globalAlpha = 0.14;
        const scale = Math.max(W / bgImg.width, H / bgImg.height);
        const dw = bgImg.width * scale;
        const dh = bgImg.height * scale;
        ctx.drawImage(bgImg, (W - dw) / 2, (H - dh) / 2, dw, dh);
        ctx.restore();
      }

      // Warm museum framing border
      ctx.strokeStyle = 'rgba(243, 215, 155, 0.28)';
      ctx.lineWidth = 2;
      ctx.strokeRect(18, 18, W - 36, H - 36);

      // Header bar
      ctx.fillStyle = '#F3D79B';
      ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        voiceLang === 'ta'
          ? `வேலாயுதம் ஆஸ்ட்ரோ · பரிகாரக் காணொளி (${sceneIdx + 1}/${SCENE_COUNT})`
          : `VELAYUTHAM ASTRO · PARIGARAM VISUAL BRIEFING (${sceneIdx + 1}/${SCENE_COUNT})`,
        38,
        48
      );

      ctx.fillStyle = 'rgba(255,255,255,0.68)';
      ctx.textAlign = 'right';
      ctx.font = '500 13px "IBM Plex Mono", monospace';
      ctx.fillText(
        `${activeChart.profile.name} · ${RASIS[selectedRasi].en}`,
        W - 38,
        48
      );
      ctx.textAlign = 'left';

      // Divider
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.moveTo(38, 62);
      ctx.lineTo(W - 38, 62);
      ctx.stroke();

      if (sceneIdx === 0) {
        // Scene 1: Temple & Moon Sign Invocation + Animated 12-Rasi Sacred Ring
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '600 28px "Fraunces", Georgia, serif';
        const titleLines = wrapLines(
          ctx,
          voiceLang === 'ta' ? theme.titleTa : theme.titleEn,
          500
        );
        titleLines.slice(0, 2).forEach((ln, idx) => {
          ctx.fillText(ln, 42, 128 + idx * 36);
        });

        ctx.fillStyle = '#E6DFD3';
        ctx.font = '400 16px "Plus Jakarta Sans", sans-serif';
        const subLines = wrapLines(
          ctx,
          voiceLang === 'ta' ? theme.subtitleTa : theme.subtitleEn,
          490
        );
        subLines.slice(0, 3).forEach((ln, idx) => {
          ctx.fillText(ln, 42, 224 + idx * 26);
        });

        // Personal summary card
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fillRect(42, 326, 480, 128);
        ctx.strokeStyle = theme.accentHex;
        ctx.lineWidth = 2;
        ctx.strokeRect(42, 326, 480, 128);

        ctx.fillStyle = '#F3D79B';
        ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(
          voiceLang === 'ta'
            ? `ராசி: ${RASIS[selectedRasi].ta} · அதிபதி: ${rasiProfile.lordTa}`
            : `Rasi: ${RASIS[selectedRasi].en} · Lord: ${rasiProfile.lordEn}`,
          60,
          360
        );
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(
          voiceLang === 'ta' ? saturnNow.tagTa : saturnNow.tagEn,
          60,
          392
        );
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.font = '400 13px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(
          voiceLang === 'ta'
            ? `உகந்த நாள்: ${rasiProfile.auspiciousDayTa} · நிறம்: ${rasiProfile.luckyColorTa}`
            : `Best Day: ${rasiProfile.auspiciousDayEn} · Colour: ${rasiProfile.luckyColorEn}`,
          60,
          424
        );

        // Right side: Animated 12-Spoke Rasi Zodiac Chakra
        const cx = 735;
        const cy = 285;
        const R = 148;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(localT * 0.25);
        for (let i = 0; i < 12; i++) {
          const ang = (i * Math.PI * 2) / 12 - Math.PI / 2;
          const isTarget = i === selectedRasi;
          const x = Math.cos(ang) * R;
          const y = Math.sin(ang) * R;

          ctx.strokeStyle = isTarget ? '#F3D79B' : 'rgba(255,255,255,0.16)';
          ctx.lineWidth = isTarget ? 2.5 : 1;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(x * 0.86, y * 0.86);
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(x, y, isTarget ? 22 : 15, 0, Math.PI * 2);
          ctx.fillStyle = isTarget ? theme.accentHex : 'rgba(255,255,255,0.08)';
          ctx.fill();
          ctx.strokeStyle = isTarget ? '#F3D79B' : 'rgba(255,255,255,0.28)';
          ctx.stroke();

          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(-localT * 0.25);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = isTarget ? '700 11px "Plus Jakarta Sans", sans-serif' : '500 10px "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(RASIS[i].en.slice(0, 3).toUpperCase(), 0, 0);
          ctx.restore();
        }
        ctx.beginPath();
        ctx.arc(0, 0, 44, 0, Math.PI * 2);
        ctx.fillStyle = '#1B1A17';
        ctx.fill();
        ctx.strokeStyle = '#F3D79B';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#F3D79B';
        ctx.font = '600 12px "Fraunces", serif';
        ctx.textAlign = 'center';
        ctx.fillText(RASIS[selectedRasi].sanskrit, 0, 4);
        ctx.restore();
        ctx.textAlign = 'left';
      } else if (sceneIdx === 1) {
        // Scene 2: Planetary Alignment & Why This Parigaram Matters
        ctx.fillStyle = '#F3D79B';
        ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(
          voiceLang === 'ta' ? 'கிரக நிலை & தோஷ சமநிலை' : 'PLANETARY ALIGNMENT & ENERGY BALANCE',
          42,
          104
        );
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '600 26px "Fraunces", Georgia, serif';
        ctx.fillText(
          voiceLang === 'ta'
            ? `${RASIS[selectedRasi].ta} ராசிக்கான விளைவு & தீர்வு`
            : `Why This Remedy Anchors ${RASIS[selectedRasi].en} Moon`,
          42,
          142
        );

        ctx.fillStyle = '#E6DFD3';
        ctx.font = '400 16px "Plus Jakarta Sans", sans-serif';
        const explLines = wrapLines(
          ctx,
          voiceLang === 'ta' ? rasiProfile.explanationTa : rasiProfile.explanationEn,
          870
        );
        explLines.slice(0, 3).forEach((ln, idx) => {
          ctx.fillText(ln, 42, 186 + idx * 25);
        });

        // 3 animated ritual pillar meters
        const cards = [
          {
            label: voiceLang === 'ta' ? 'நடப்பு சனி நிலை' : 'Saturn Transit Phase',
            val: voiceLang === 'ta' ? saturnNow.tagTa : saturnNow.tagEn,
            pct: Math.min(1, localT * 1.4) * 0.85,
            col: '#C48B28',
          },
          {
            label: voiceLang === 'ta' ? 'செவ்வாய் தோஷ நிலை' : 'Chevvai Alignment',
            val: activeChart.chevvaiDosham.hasDosham
              ? voiceLang === 'ta' ? 'கவனம் / சாந்தி தேவை' : 'Parigaram Recommended'
              : voiceLang === 'ta' ? 'சமநிலை / தெளிவு' : 'Balanced / Clear',
            pct: Math.min(1, localT * 1.4) * (activeChart.chevvaiDosham.hasDosham ? 0.9 : 0.45),
            col: '#9E2A2B',
          },
          {
            label: voiceLang === 'ta' ? 'ராகு–கேது அச்சு' : 'Rahu–Ketu Axis',
            val: activeChart.nagaDosham.hasDosham
              ? voiceLang === 'ta' ? 'நாக சாந்தி சிறப்பு' : 'Naga Shanti Focus'
              : voiceLang === 'ta' ? 'சீரான நிலை' : 'Calm Axis',
            pct: Math.min(1, localT * 1.4) * (activeChart.nagaDosham.hasDosham ? 0.88 : 0.4),
            col: '#1F6B48',
          },
        ];

        cards.forEach((c, idx) => {
          const y = 278 + idx * 68;
          ctx.fillStyle = 'rgba(255,255,255,0.06)';
          ctx.fillRect(42, y, W - 84, 54);
          ctx.fillStyle = '#F3D79B';
          ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
          ctx.fillText(c.label, 58, y + 22);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '500 14px "Plus Jakarta Sans", sans-serif';
          ctx.fillText(c.val, 58, y + 42);

          // Bar on right
          const bx = 540;
          const bw = 350;
          ctx.fillStyle = 'rgba(255,255,255,0.1)';
          ctx.fillRect(bx, y + 21, bw, 12);
          ctx.fillStyle = c.col;
          ctx.fillRect(bx, y + 21, bw * c.pct, 12);
        });
      } else if (sceneIdx === 2) {
        // Scene 3: Daily Home Ritual, Flickering Animated Deepam & Mantra
        ctx.fillStyle = '#F3D79B';
        ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(
          voiceLang === 'ta' ? 'இல்ல வழிபாடு, தீபம் & மந்திர ஜபம்' : 'HOME PRACTICE, SACRED LAMP & BEEJA MANTRA',
          42,
          104
        );

        // Animated Brass Deepam illustration on left
        const lx = 175;
        const ly = 325;
        const flicker = Math.sin(timeSec * 12) * 3;
        // Glow halo
        const glow = ctx.createRadialGradient(lx, ly - 58, 6, lx, ly - 58, 95);
        glow.addColorStop(0, 'rgba(251, 191, 36, 0.55)');
        glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(lx, ly - 58, 95, 0, Math.PI * 2);
        ctx.fill();

        // Brass pedestal & bowl
        ctx.fillStyle = '#C6923A';
        ctx.beginPath();
        ctx.ellipse(lx, ly + 42, 46, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(lx - 8, ly - 10, 16, 52);
        ctx.beginPath();
        ctx.moveTo(lx - 58, ly - 14);
        ctx.quadraticCurveTo(lx, ly + 18, lx + 58, ly - 14);
        ctx.lineTo(lx + 42, ly - 24);
        ctx.lineTo(lx - 42, ly - 24);
        ctx.closePath();
        ctx.fill();

        // Flame
        ctx.fillStyle = '#FDE047';
        ctx.beginPath();
        ctx.moveTo(lx, ly - 92 - flicker);
        ctx.quadraticCurveTo(lx + 18, ly - 50, lx, ly - 28);
        ctx.quadraticCurveTo(lx - 18, ly - 50, lx, ly - 92 - flicker);
        ctx.fill();
        ctx.fillStyle = '#F97316';
        ctx.beginPath();
        ctx.moveTo(lx, ly - 74 - flicker * 0.5);
        ctx.quadraticCurveTo(lx + 9, ly - 48, lx, ly - 32);
        ctx.quadraticCurveTo(lx - 9, ly - 48, lx, ly - 74 - flicker * 0.5);
        ctx.fill();

        // Right column instructions
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(voiceLang === 'ta' ? '1. தினசரி இல்ல வழிபாடு' : '1. Daily Home Practice', 330, 152);
        ctx.fillStyle = '#E6DFD3';
        ctx.font = '400 15px "Plus Jakarta Sans", sans-serif';
        wrapLines(ctx, homePracticeText, 570).slice(0, 3).forEach((ln, i) => {
          ctx.fillText(ln, 330, 180 + i * 22);
        });

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(voiceLang === 'ta' ? '2. தான தர்மம் / சேவை' : '2. Recommended Charity (Dhanam)', 330, 266);
        ctx.fillStyle = '#E6DFD3';
        ctx.font = '400 15px "Plus Jakarta Sans", sans-serif';
        wrapLines(ctx, charityText, 570).slice(0, 3).forEach((ln, i) => {
          ctx.fillText(ln, 330, 294 + i * 22);
        });

        // Mantra callout bar
        ctx.fillStyle = 'rgba(243, 215, 155, 0.12)';
        ctx.fillRect(330, 372, 578, 86);
        ctx.strokeStyle = '#F3D79B';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(330, 372, 578, 86);
        ctx.fillStyle = '#F3D79B';
        ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(
          voiceLang === 'ta' ? 'மூல மந்திரம் (11 அல்லது 108 முறை):' : 'SACRED BEEJA MANTRA (11 OR 108 CHANTS):',
          348,
          398
        );
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'italic 600 17px "Fraunces", Georgia, serif';
        wrapLines(ctx, activeMantra, 540).slice(0, 2).forEach((ln, i) => {
          ctx.fillText(ln, 348, 424 + i * 21);
        });
      } else {
        // Scene 4: Animated Temple Circuit Route Map
        ctx.fillStyle = '#F3D79B';
        ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(
          voiceLang === 'ta' ? 'திருத்தல யாத்திரை & தரிசன வரைபடம்' : 'SACRED PARIHARA TEMPLE ROUTE',
          42,
          104
        );
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '600 25px "Fraunces", Georgia, serif';
        ctx.fillText(
          voiceLang === 'ta'
            ? `${themeTemples.length} முக்கிய தரிசனத் தலங்கள் (Google Maps இணைப்புடன்)`
            : `${themeTemples.length} Priority Parihara Shrines Along Your Route`,
          42,
          140
        );

        const count = Math.min(4, themeTemples.length);
        const startX = 110;
        const stepX = count > 1 ? 740 / (count - 1) : 0;
        const routeY = 250;

        // Animated connecting path
        if (count > 1) {
          ctx.strokeStyle = 'rgba(243, 215, 155, 0.35)';
          ctx.lineWidth = 4;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.moveTo(startX, routeY);
          ctx.lineTo(startX + stepX * (count - 1) * Math.min(1, localT * 1.6), routeY);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        themeTemples.slice(0, 4).forEach((place, idx) => {
          const px = startX + idx * stepX;
          const activeStep = localT * count >= idx;
          ctx.beginPath();
          ctx.arc(px, routeY, activeStep ? 18 : 13, 0, Math.PI * 2);
          ctx.fillStyle = activeStep ? theme.accentHex : 'rgba(255,255,255,0.14)';
          ctx.fill();
          ctx.strokeStyle = activeStep ? '#F3D79B' : 'rgba(255,255,255,0.35)';
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.fillStyle = '#FFFFFF';
          ctx.font = '700 12px "IBM Plex Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(String(idx + 1), px, routeY + 4);

          // Card under node
          const cw = 198;
          const cx = Math.min(Math.max(38, px - cw / 2), W - cw - 38);
          ctx.textAlign = 'left';
          ctx.fillStyle = activeStep ? 'rgba(255,255,255,0.09)' : 'rgba(255,255,255,0.04)';
          ctx.fillRect(cx, 290, cw, 162);
          ctx.strokeStyle = activeStep ? '#F3D79B' : 'rgba(255,255,255,0.12)';
          ctx.lineWidth = 1;
          ctx.strokeRect(cx, 290, cw, 162);

          ctx.fillStyle = '#F3D79B';
          ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
          ctx.fillText(
            (voiceLang === 'ta' ? place.bestDayTa : place.bestDayEn).slice(0, 26),
            cx + 12,
            314
          );

          ctx.fillStyle = '#FFFFFF';
          ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
          wrapLines(ctx, voiceLang === 'ta' ? place.nameTa : place.nameEn, cw - 24)
            .slice(0, 2)
            .forEach((ln, li) => {
              ctx.fillText(ln, cx + 12, 336 + li * 17);
            });

          ctx.fillStyle = 'rgba(255,255,255,0.72)';
          ctx.font = '400 11px "Plus Jakarta Sans", sans-serif';
          ctx.fillText(
            (voiceLang === 'ta' ? place.townTa : place.townEn).slice(0, 28),
            cx + 12,
            386
          );
          wrapLines(ctx, voiceLang === 'ta' ? place.reasonTa : place.reasonEn, cw - 24)
            .slice(0, 2)
            .forEach((ln, li) => {
              ctx.fillText(ln, cx + 12, 410 + li * 15);
            });
        });
      }

      // Bottom Progress Rail
      const barW = W - 76;
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fillRect(38, H - 36, barW, 4);
      ctx.fillStyle = '#F3D79B';
      ctx.fillRect(38, H - 36, barW * (timeSec / TOTAL_DURATION_SEC), 4);
    },
    [
      theme,
      voiceLang,
      activeChart,
      selectedRasi,
      rasiProfile,
      saturnNow,
      homePracticeText,
      charityText,
      activeMantra,
      themeTemples,
    ]
  );

  // Playback animation loop
  useEffect(() => {
    drawFrame(videoTimeSec);
  }, [drawFrame, videoTimeSec]);

  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }
    lastFrameTimeRef.current = performance.now();
    const tick = (now: number) => {
      const dt = (now - lastFrameTimeRef.current) / 1000;
      lastFrameTimeRef.current = now;
      setVideoTimeSec((prev) => {
        const next = prev + dt;
        if (next >= TOTAL_DURATION_SEC) {
          setIsPlaying(false);
          return TOTAL_DURATION_SEC - 0.01;
        }
        return next;
      });
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      stopSpeech();
      return;
    }
    if (videoTimeSec >= TOTAL_DURATION_SEC - 0.2) {
      setVideoTimeSec(0);
    }
    setIsPlaying(true);
    if (!mutedAudio) {
      playNarration();
    }
  };

  const handleDownloadWebm = async () => {
    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === 'undefined') return;
    setRecording(true);
    setRecordPct(0);
    setIsPlaying(false);
    stopSpeech();

    try {
      const stream = canvas.captureStream(30);
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';
      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      const done = new Promise<void>((resolve) => {
        recorder.onstop = () => resolve();
      });

      recorder.start();
      const fps = 24;
      const totalFrames = TOTAL_DURATION_SEC * fps;
      for (let f = 0; f <= totalFrames; f++) {
        const t = (f / totalFrames) * (TOTAL_DURATION_SEC - 0.02);
        drawFrame(t);
        setRecordPct(Math.round((f / totalFrames) * 100));
        await new Promise((r) => setTimeout(r, 1000 / fps));
      }
      recorder.stop();
      await done;

      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${activeChart.profile.name.replace(/\s+/g, '_')}_parigaram_${selectedThemeId}.webm`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setRecording(false);
      setRecordPct(0);
      drawFrame(videoTimeSec);
    }
  };

  const selectStoryAndPlay = (themeId: ParigaramVideoTheme['id']) => {
    setSelectedThemeId(themeId);
    setVideoTimeSec(0);
    setIsPlaying(true);
  };

  const currentSceneIdx = Math.max(0, Math.min(SCENE_COUNT - 1, Math.floor(videoTimeSec / SCENE_DURATION_SEC)));

  return (
    <section className="space-y-6">
      {/* Studio Header + Visual Video Theme Selector */}
      <div className="bg-white border border-[#E6E1D7] rounded-2xl p-6 sm:p-7 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#EFECE4] pb-5">
          <div>
            <p className="text-xs font-semibold text-[#9E2A2B] inline-flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5" />
              {isTa ? 'பரிகாரக் காட்சி & குரல் ஒலிப்பதிவு ஸ்டுடியோ' : 'Parigaram Visual Video & Voice Studio'}
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#1B1A17]">
              {isTa
                ? 'பரிகாரத் தலங்கள் & வழிபாட்டு முறைகள் (வீடியோ விளக்கம்)'
                : 'Animated Parigaram Videos & Temple Darshan Walkthroughs'}
            </h2>
            <p className="text-xs sm:text-sm text-[#5C5850] mt-1 max-w-2xl">
              {isTa
                ? 'ராசி, ஏழரை சனி, ராகு–கேது, குரு பலம் மற்றும் செவ்வாய் தோஷத்திற்கான இல்ல தீபம், மந்திரம் & கோயில் வழிகளை வீடியோவாகப் பார்த்து WebM-ஆகப் பதிவிறக்கலாம்.'
                : 'Watch step-by-step animated visual briefings covering home deepam rituals, Beeja mantras, and exact temple circuits — with Tamil/English voice narration and WebM export.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-0.5 p-1 bg-[#F3F0EA] rounded-lg border border-[#E6E1D7]">
              <button
                type="button"
                onClick={() => setVoiceLang('en')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                  voiceLang === 'en' ? 'bg-white text-[#1B1A17] shadow-sm' : 'text-[#5C5850]'
                }`}
              >
                EN Voice
              </button>
              <button
                type="button"
                onClick={() => setVoiceLang('ta')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
                  voiceLang === 'ta' ? 'bg-white text-[#1B1A17] shadow-sm' : 'text-[#5C5850]'
                }`}
              >
                தமிழ் குரல்
              </button>
            </div>
          </div>
        </div>

        {/* 5 Remedy Theme Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {PARIGARAM_VIDEO_THEMES.map((t) => {
            const active = t.id === selectedThemeId;
            return (
              <button
                type="button"
                key={t.id}
                onClick={() => {
                  setSelectedThemeId(t.id);
                  setVideoTimeSec(0);
                  setIsPlaying(false);
                  stopSpeech();
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 min-h-[40px] transition-colors ${
                  active
                    ? 'bg-[#1B1A17] text-white'
                    : 'bg-[#FAF9F6] border border-[#E6E1D7] text-[#5C5850] hover:bg-[#F3F0EA]'
                }`}
              >
                {isTa ? t.titleTa : t.titleEn}
              </button>
            );
          })}
        </div>

        {/* Interactive Canvas Player + Linked Sacred Temples Panel */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-8 space-y-3">
            <div className="rounded-xl overflow-hidden border border-[#2C2823] bg-[#1B1A17]">
              <canvas
                ref={canvasRef}
                width={960}
                height={540}
                className="w-full h-auto block aspect-video"
              />
            </div>

            {/* Scrubber & Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAF9F6] border border-[#E6E1D7] rounded-xl px-4 py-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  disabled={recording}
                  className="min-h-[38px] px-4 inline-flex items-center gap-1.5 rounded-lg bg-[#9E2A2B] hover:bg-[#7D1E1F] text-white text-xs font-semibold whitespace-nowrap disabled:opacity-60"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {isPlaying
                    ? isTa ? 'நிறுத்து' : 'Pause Video'
                    : isTa ? 'வீடியோ இயக்கு' : 'Play Video'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setVideoTimeSec(0);
                    stopSpeech();
                  }}
                  className="min-h-[38px] px-3 inline-flex items-center gap-1 rounded-lg border border-[#D3CCBE] bg-white hover:bg-[#F3F0EA] text-xs font-medium text-[#1B1A17]"
                  title="Restart"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMutedAudio((m) => !m);
                    if (!mutedAudio) stopSpeech();
                  }}
                  className="min-h-[38px] px-3 inline-flex items-center gap-1.5 rounded-lg border border-[#D3CCBE] bg-white hover:bg-[#F3F0EA] text-xs font-medium text-[#1B1A17]"
                >
                  {mutedAudio ? <VolumeX className="w-3.5 h-3.5 text-[#9E2A2B]" /> : <Volume2 className="w-3.5 h-3.5 text-[#1F6B48]" />}
                  <span>{mutedAudio ? (isTa ? 'ஒலி நிறுத்தம்' : 'Muted') : (isTa ? 'குரல் இயக்கம்' : 'Voice On')}</span>
                </button>
                {isSpeaking && (
                  <button
                    type="button"
                    onClick={stopSpeech}
                    className="min-h-[38px] px-2.5 inline-flex items-center gap-1 rounded-lg border border-[#9E2A2B]/30 text-[#9E2A2B] bg-white text-xs font-medium"
                  >
                    <Square className="w-3 h-3" />
                    {isTa ? 'குரல் நிறுத்து' : 'Stop Voice'}
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3 flex-1 min-w-[200px]">
                <input
                  type="range"
                  min={0}
                  max={TOTAL_DURATION_SEC - 0.05}
                  step={0.1}
                  value={videoTimeSec}
                  onChange={(e) => {
                    setIsPlaying(false);
                    setVideoTimeSec(Number(e.target.value));
                  }}
                  className="w-full accent-[#9E2A2B]"
                  aria-label="Parigaram video timeline"
                />
                <span className="font-mono tabular-nums text-[11px] text-[#5C5850] whitespace-nowrap">
                  00:{String(Math.floor(videoTimeSec)).padStart(2, '0')} / 00:{TOTAL_DURATION_SEC}
                </span>
              </div>

              <button
                type="button"
                onClick={handleDownloadWebm}
                disabled={recording}
                className="min-h-[38px] px-3.5 inline-flex items-center gap-1.5 rounded-lg bg-[#1B1A17] hover:bg-[#33312C] text-white text-xs font-semibold whitespace-nowrap disabled:opacity-60"
              >
                {recording ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                {recording
                  ? `${recordPct}%`
                  : isTa ? 'வீடியோ (.webm)' : 'Download Video'}
              </button>
            </div>

            {/* 4 Quick Scene Jump Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { idx: 0, en: '1. Rasi & Chakra', ta: '1. ராசி & சக்கரம்' },
                { idx: 1, en: '2. Planetary Balance', ta: '2. கிரக சமநிலை' },
                { idx: 2, en: '3. Deepam & Mantra', ta: '3. தீபம் & மந்திரம்' },
                { idx: 3, en: '4. Temple Circuit Map', ta: '4. கோயில் பாதை' },
              ].map((sc) => (
                <button
                  type="button"
                  key={sc.idx}
                  onClick={() => setVideoTimeSec(sc.idx * SCENE_DURATION_SEC + 0.15)}
                  className={`px-3 py-2 rounded-lg text-xs font-medium text-left border transition-colors ${
                    currentSceneIdx === sc.idx
                      ? 'border-[#9E2A2B] bg-[#9E2A2B]/8 text-[#9E2A2B]'
                      : 'border-[#E6E1D7] bg-white text-[#5C5850] hover:bg-[#F3F0EA]'
                  }`}
                >
                  {isTa ? sc.ta : sc.en}
                </button>
              ))}
            </div>
          </div>

          {/* Right Column: Theme Sacred Temples & Map Links */}
          <div className="xl:col-span-4 space-y-3 bg-[#FAF9F6] border border-[#E6E1D7] rounded-xl p-4">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E6E1D7]">
              <h3 className="text-sm font-semibold text-[#1B1A17] inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#9E2A2B]" />
                {isTa ? 'இக்காணொளியின் முக்கிய தலங்கள்' : 'Featured Shrines in This Film'}
              </h3>
              <span className="text-[11px] font-mono tabular-nums text-[#7B766C]">
                {themeTemples.length}
              </span>
            </div>

            <div className="space-y-2.5">
              {themeTemples.map((place, idx) => (
                <div
                  key={place.id}
                  className="bg-white border border-[#E6E1D7] rounded-lg p-3 space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#9A6719]">
                      #{idx + 1} · {isTa ? place.bestDayTa : place.bestDayEn}
                    </span>
                    <a
                      href={mapsSearchUrl(place.mapsQuery)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9E2A2B] hover:underline whitespace-nowrap"
                    >
                      Maps <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  <p className="text-xs font-semibold text-[#1B1A17]">
                    {isTa ? place.nameTa : place.nameEn}
                  </p>
                  <p className="text-[11px] text-[#7B766C]">
                    {isTa ? place.townTa : place.townEn}
                  </p>
                  <p className="text-[11px] text-[#5C5850] leading-snug">
                    {isTa ? place.reasonTa : place.reasonEn}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Visual Photo & Video Storyboard Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {VISUAL_STORY_CARDS.map((card) => (
          <div
            key={card.themeId}
            className="group bg-white border border-[#E6E1D7] rounded-2xl overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div className="relative h-44 overflow-hidden bg-[#1B1A17]">
                <img
                  src={card.image}
                  alt={card.alt}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1B1A17]/80 via-[#1B1A17]/20 to-transparent p-4 flex flex-col justify-end">
                  <span className="text-[11px] font-semibold text-[#F3D79B]">
                    {isTa ? card.badgeTa : card.badgeEn}
                  </span>
                </div>
              </div>
              <div className="p-4 space-y-1.5">
                <h3 className="font-display text-base font-semibold text-[#1B1A17]">
                  {isTa ? card.titleTa : card.titleEn}
                </h3>
                <p className="text-xs text-[#5C5850] leading-relaxed">
                  {isTa ? card.captionTa : card.captionEn}
                </p>
              </div>
            </div>
            <div className="px-4 pb-4">
              <button
                type="button"
                onClick={() => selectStoryAndPlay(card.themeId)}
                className="w-full min-h-[38px] px-3 inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#D3CCBE] bg-[#FAF9F6] hover:bg-[#9E2A2B] hover:text-white hover:border-[#9E2A2B] text-xs font-semibold text-[#1B1A17] transition-colors"
              >
                <Play className="w-3.5 h-3.5" />
                {isTa ? 'இக்காட்சி வீடியோ இயக்கு' : 'Play Visual Walkthrough'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
