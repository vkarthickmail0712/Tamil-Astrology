import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  MessageSquare,
  Send,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { NAKSHATRAS, PLANETS, RASIS } from '../data/constants';
import { generateAstrologerReport } from '../engine/astrologer';
import { formatTob12 } from '../engine/ephemeris';
import { getPanchangamForDate } from '../engine/panchangam';
import type { CalculatedChart, Language } from '../types/astro';
import { AstroBrandMark } from './AstroBrandMark';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

interface AstroChatbotProps {
  lang: Language;
  activeChart: CalculatedChart;
  selectedDateIso: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const STORAGE_CHAT_KEY = 'velayutham_chat_history_v1';

const QUICK_PROMPTS: Array<{ id: string; en: string; ta: string }> = [
  {
    id: 'dasa',
    en: 'How does my running Dasa & Panchangam look today?',
    ta: 'இன்றைய பஞ்சாங்கமும் என் நடப்பு திசையும் எப்படி உள்ளன?',
  },
  {
    id: 'career',
    en: 'Give career, wealth & timing guidance for my chart.',
    ta: 'என் ஜாதகப்படி தொழில், பணவரவு & நல்ல நேரம் கூறுங்கள்.',
  },
  {
    id: 'parigaram',
    en: 'Which Parigaram temples & weekly habits suit my Moon sign?',
    ta: 'என் ராசிக்கு உகந்த பரிகாரத் தலங்கள் & எளிய வழிபாடு எவை?',
  },
  {
    id: 'learning',
    en: 'Compare South Indian Jathagam vs KP for my planets.',
    ta: 'என் கிரகங்களுக்கு தமிழ் ஜாதகம் vs KP முறை விளக்கம் தாருங்கள்.',
  },
];

export function AstroChatbot({
  lang,
  activeChart,
  selectedDateIso,
  open,
  onOpenChange,
}: AstroChatbotProps) {
  const isTa = lang === 'ta';
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [historyMap, setHistoryMap] = useState<Record<string, ChatMessage[]>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_CHAT_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  });

  const scrollEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const profileId = activeChart.profile.id;
  const messages = historyMap[profileId] || [];

  const panchangam = useMemo(
    () =>
      getPanchangamForDate(selectedDateIso, {
        ayanamsa: activeChart.ayanamsaSystem,
        lat: activeChart.profile.lat,
        lon: activeChart.profile.lon,
        tzOffset: activeChart.profile.tzOffset,
        place: activeChart.profile.place,
      }),
    [
      selectedDateIso,
      activeChart.ayanamsaSystem,
      activeChart.profile.lat,
      activeChart.profile.lon,
      activeChart.profile.tzOffset,
      activeChart.profile.place,
    ]
  );

  const report = useMemo(() => generateAstrologerReport(activeChart), [activeChart]);
  const rasiInfo = RASIS[activeChart.moonRasiIndex];
  const nakInfo = NAKSHATRAS[activeChart.moonNakshatraIndex];
  const lagnaInfo = RASIS[activeChart.lagna.rasiIndex];

  const runningDasa = useMemo(() => {
    const now = Date.now();
    return (
      activeChart.mahadasas.find((d) => now >= d.start.getTime() && now <= d.end.getTime()) ||
      activeChart.mahadasas[0]
    );
  }, [activeChart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CHAT_KEY, JSON.stringify(historyMap));
    } catch {
      // ignore storage quota
    }
  }, [historyMap]);

  useEffect(() => {
    if (!open) return;
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    const t = setTimeout(() => inputRef.current?.focus(), 120);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpenChange(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, messages.length, onOpenChange]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
  };

  const toggleSpeak = (msg: ChatMessage) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speakingId === msg.id) {
      stopSpeech();
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(msg.text);
    utter.lang = isTa ? 'ta-IN' : 'en-IN';
    utter.rate = 0.96;
    utter.onend = () => setSpeakingId(null);
    utter.onerror = () => setSpeakingId(null);
    setSpeakingId(msg.id);
    window.speechSynthesis.speak(utter);
  };

  const sendMessage = async (rawText?: string) => {
    const text = (rawText ?? input).trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg];
    setHistoryMap((prev) => ({ ...prev, [profileId]: nextHistory }));
    if (!rawText) setInput('');
    setError(null);
    setLoading(true);

    try {
      const resp = await fetch('/api/astro/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          language: lang,
          history: nextHistory.slice(-10).map((m) => ({ role: m.role, text: m.text })),
          chartContext: {
            name: activeChart.profile.name,
            dob: activeChart.profile.dob,
            tob: formatTob12(activeChart.profile.tob),
            place: activeChart.profile.place,
            ayanamsa: activeChart.ayanamsaSystem,
            lagna: lagnaInfo.en,
            moonRasi: rasiInfo.en,
            nakshatra: `${nakInfo.en} Pada ${activeChart.moonPada}`,
            runningMahadasa: runningDasa ? PLANETS[runningDasa.lord].en : 'Unknown',
            dominantPlanet: PLANETS[report.dominantPlanet].en,
            headline: report.headlineEn,
            planets: activeChart.planets.map((p) => ({
              planet: PLANETS[p.key].en,
              rasi: RASIS[p.rasiIndex].en,
              house: p.bhavaIndex + 1,
              retrograde: p.isRetrograde,
              dignity: p.dignity,
            })),
          },
          panchangamContext: {
            date: selectedDateIso,
            gregorian: panchangam.gregorianLabelEn,
            tamilDate: `${panchangam.tamilMonthEn} ${panchangam.tamilDay}`,
            tithi: panchangam.tithiEn,
            nakshatra: NAKSHATRAS[panchangam.nakshatraIndex]?.en || '',
            yogam: panchangam.yogamEn,
            nallaNeramMorning: panchangam.nallaNeramMorning,
            nallaNeramEvening: panchangam.nallaNeramEvening,
            rahuKalam: panchangam.rahuKalam,
          },
        }),
      });

      const data = await resp.json();
      if (!resp.ok || !data.reply) {
        throw new Error(data.error || 'Unable to get a response from the astrology assistant.');
      }

      const aiMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: String(data.reply),
        timestamp: String(data.timestamp || new Date().toISOString()),
      };
      setHistoryMap((prev) => ({
        ...prev,
        [profileId]: [...(prev[profileId] || nextHistory), aiMsg],
      }));
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reach Jyotisha AI service right now.'
      );
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = () => {
    stopSpeech();
    setError(null);
    setHistoryMap((prev) => {
      const next = { ...prev };
      delete next[profileId];
      return next;
    });
  };

  return (
    <div className="no-print">
      {/* Floating Launcher Button */}
      {!open && (
        <button
          type="button"
          onClick={() => onOpenChange(true)}
          aria-label="Open Jyotisha AI Chatbot"
          data-testid="chatbot-launcher"
          className="fixed bottom-20 right-4 lg:bottom-6 lg:right-6 z-40 h-12 px-4 rounded-full bg-[#9E2A2B] hover:bg-[#7D1E1F] text-white shadow-lg border border-white/20 inline-flex items-center gap-2 text-sm font-semibold transition-transform hover:scale-[1.02]"
        >
          <MessageSquare className="w-4 h-4 shrink-0" />
          <span>{isTa ? 'ஜோதிட AI உதவி' : 'Ask Astro AI'}</span>
        </button>
      )}

      {/* Interactive Chart-Aware Chatbot Drawer */}
      {open && (
        <section
          role="dialog"
          aria-modal="false"
          aria-label={isTa ? 'வேலாயுதம் ஜோதிட AI உதவியாளர்' : 'Velayutham Jyotisha AI Chatbot'}
          data-testid="chatbot-panel"
          className="fixed bottom-20 right-3 left-3 sm:left-auto sm:right-6 lg:bottom-6 z-50 sm:w-[420px] max-h-[76vh] bg-white border border-[#D3CCBE] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3 bg-[#FAF9F6] border-b border-[#E6E1D7] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <AstroBrandMark className="w-7 h-7 shrink-0" />
              <div className="min-w-0">
                <h2 className="font-display text-sm font-semibold text-[#1B1A17] truncate">
                  {isTa ? 'ஜோதிட AI உரையாடல்' : 'Jyotisha AI Assistant'}
                </h2>
                <p className="text-[11px] text-[#5C5850] truncate">
                  {activeChart.profile.name} · {isTa ? rasiInfo.ta : rasiInfo.en} ·{' '}
                  {isTa ? nakInfo.ta : nakInfo.en}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={clearHistory}
                  title={isTa ? 'உரையாடலை அழி' : 'Clear conversation'}
                  aria-label="Clear chat history"
                  className="min-w-[34px] min-h-[34px] rounded-lg flex items-center justify-center text-[#7B766C] hover:text-[#9E2A2B] hover:bg-[#F3F0EA]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Close chatbot"
                data-testid="chatbot-close"
                className="min-w-[34px] min-h-[34px] rounded-lg flex items-center justify-center text-[#5C5850] hover:bg-[#F3F0EA]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FFFEFC] min-h-[240px]">
            {messages.length === 0 ? (
              <div className="space-y-3">
                <div className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#E6E1D7] text-xs text-[#5C5850] leading-relaxed">
                  <p className="font-semibold text-[#1B1A17] mb-1 inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#9E2A2B]" />
                    {isTa ? 'வணக்கம்! ஜாதக AI ஆலோசனை' : 'Chart-Aware Vedic Guidance'}
                  </p>
                  <p>
                    {isTa
                      ? `${activeChart.profile.name} (${rasiInfo.ta} / ${lagnaInfo.ta} லக்னம்) ஜாதகம் மற்றும் ${selectedDateIso} பஞ்சாங்கத்தின் அடிப்படையில் கேள்விகள் கேட்கலாம்.`
                      : `Ask any question tailored to ${activeChart.profile.name}'s chart (${lagnaInfo.en} Lagna, ${rasiInfo.en} Moon, ${runningDasa ? PLANETS[runningDasa.lord].en : ''} Dasa) and ${selectedDateIso} Panchangam.`}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9A6719]">
                    {isTa ? 'விரைவுக் கேள்விகள்' : 'Suggested Questions'}
                  </p>
                  <div className="grid grid-cols-1 gap-1.5">
                    {QUICK_PROMPTS.map((qp) => (
                      <button
                        type="button"
                        key={qp.id}
                        onClick={() => sendMessage(isTa ? qp.ta : qp.en)}
                        className="text-left px-3 py-2 rounded-lg border border-[#E6E1D7] bg-white hover:bg-[#FAF9F6] hover:border-[#9E2A2B]/40 text-xs text-[#1B1A17] transition-colors"
                      >
                        {isTa ? qp.ta : qp.en}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                      m.role === 'user'
                        ? 'bg-[#9E2A2B] text-white rounded-br-sm'
                        : 'bg-[#FAF9F6] border border-[#E6E1D7] text-[#1B1A17] rounded-bl-sm'
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.role === 'assistant' && (
                    <button
                      type="button"
                      onClick={() => toggleSpeak(m)}
                      className="mt-1 px-1.5 py-0.5 text-[11px] text-[#7B766C] hover:text-[#1B1A17] inline-flex items-center gap-1"
                    >
                      {speakingId === m.id ? (
                        <>
                          <VolumeX className="w-3 h-3 text-[#9E2A2B]" />
                          {isTa ? 'நிறுத்து' : 'Stop'}
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3 h-3" />
                          {isTa ? 'ஒலி' : 'Listen'}
                        </>
                      )}
                    </button>
                  )}
                </div>
              ))
            )}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-[#5C5850] px-3 py-2 bg-[#FAF9F6] border border-[#E6E1D7] rounded-xl w-fit">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#9E2A2B]" />
                <span>{isTa ? 'கணிக்கிறது...' : 'Analyzing chart & Panchangam...'}</span>
              </div>
            )}

            {error && (
              <div
                role="alert"
                data-testid="chatbot-error"
                className="p-3 rounded-xl bg-[#9E2A2B]/8 border border-[#9E2A2B]/30 text-xs text-[#7D1E1F] flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#9E2A2B]" />
                <span>{error}</span>
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 bg-[#FAF9F6] border-t border-[#E6E1D7] flex items-center gap-2"
          >
            <label htmlFor="astro-chat-input" className="sr-only">
              {isTa ? 'ஜோதிடக் கேள்வியை உள்ளிடவும்' : 'Ask an astrology question'}
            </label>
            <input
              id="astro-chat-input"
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                isTa
                  ? 'திசை, பொருத்தம், பரிகாரம் குறித்துக் கேளுங்கள்...'
                  : 'Ask about Dasa, marriage, career, Parigaram...'
              }
              disabled={loading}
              className="flex-1 min-h-[40px] px-3 rounded-xl border border-[#D3CCBE] bg-white text-xs text-[#1B1A17] placeholder:text-[#7B766C]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              data-testid="chatbot-send"
              className="min-w-[40px] min-h-[40px] px-3 rounded-xl bg-[#9E2A2B] hover:bg-[#7D1E1F] disabled:opacity-45 text-white flex items-center justify-center transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
