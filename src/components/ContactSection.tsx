import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Mail,
  MapPin,
  MessageSquare,
  QrCode,
  Send,
  Share2,
} from 'lucide-react';
import { NAKSHATRAS, RASIS } from '../data/constants';
import { formatTob12 } from '../engine/ephemeris';
import type { CalculatedChart, Language } from '../types/astro';

interface ContactSectionProps {
  lang: Language;
  activeChart?: CalculatedChart;
}

interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
  submittedAt: string;
}

type QrMode = 'email' | 'whatsapp' | 'portal';

const STORAGE_INQUIRIES = 'velayutham_inquiries_v1';
const PRIMARY_EMAIL = 'vkarthickmail0712@gmail.com';
const SUPPORT_EMAIL = 'support@velayuthamastro.in';

const SOCIAL_HANDLES = [
  {
    id: 'whatsapp',
    labelEn: 'WhatsApp Consultation',
    labelTa: 'WhatsApp நேரடி ஆலோசனை',
    handle: 'Direct Chat',
    href: `https://wa.me/?text=${encodeURIComponent('Vanakkam Velayutham Astro — I have a direct Jathagam / Porutham query.')}`,
    accent: '#1F6B48',
  },
  {
    id: 'youtube',
    labelEn: 'YouTube Pravachanam',
    labelTa: 'YouTube ஜோதிடக் காணொளி',
    handle: '@VelayuthamAstro',
    href: 'https://www.youtube.com/results?search_query=Velayutham+Astro+Tamil+Jyotish',
    accent: '#9E2A2B',
  },
  {
    id: 'instagram',
    labelEn: 'Instagram Daily Panchangam',
    labelTa: 'Instagram தினசரி பஞ்சாங்கம்',
    handle: '@velayuthamastro',
    href: 'https://www.instagram.com/velayuthamastro/',
    accent: '#9A6719',
  },
  {
    id: 'x',
    labelEn: 'X (Twitter) Transits',
    labelTa: 'X (Twitter) பெயர்ச்சி',
    handle: '@velayuthamastro',
    href: 'https://x.com/velayuthamastro',
    accent: '#1B1A17',
  },
];

export function ContactSection({ lang, activeChart }: ContactSectionProps) {
  const isTa = lang === 'ta';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState('consultation');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<InquiryRecord | null>(null);
  const [copiedMail, setCopiedMail] = useState(false);

  const [qrMode, setQrMode] = useState<QrMode>('email');
  const [qrCustomNote, setQrCustomNote] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [history, setHistory] = useState<InquiryRecord[]>(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_INQUIRIES) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const chartSnippet = useMemo(() => {
    if (!activeChart) return 'Velayutham Astro Direct Query';
    const rasi = RASIS[activeChart.moonRasiIndex].en;
    const star = NAKSHATRAS[activeChart.moonNakshatraIndex].en;
    const lagna = RASIS[activeChart.lagna.rasiIndex].en;
    return `${activeChart.profile.name} (${activeChart.profile.dob} ${formatTob12(activeChart.profile.tob)}, ${activeChart.profile.place}) | Lagna: ${lagna}, Rasi: ${rasi}, Star: ${star} P${activeChart.moonPada}`;
  }, [activeChart]);

  const qrPayload = useMemo(() => {
    const custom = qrCustomNote.trim();
    if (qrMode === 'email') {
      const subject = `Jathagam Query: ${activeChart?.profile.name || 'Consultation'}`;
      const body = `${chartSnippet}\n\nQuery: ${custom || message.trim() || 'Please advise on Dasa, Transits & Parigaram.'}`;
      return `mailto:${PRIMARY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }
    if (qrMode === 'whatsapp') {
      const text = `Vanakkam Velayutham Astro!\n${chartSnippet}\nQuery: ${custom || message.trim() || 'Requesting consultation.'}`;
      return `https://wa.me/?text=${encodeURIComponent(text)}`;
    }
    return typeof window !== 'undefined' ? window.location.href : 'https://velayuthamastro.in';
  }, [qrMode, qrCustomNote, message, activeChart, chartSnippet]);

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(qrPayload, {
      width: 240,
      margin: 2,
      color: { dark: '#1B1A17', light: '#FFFFFF' },
      errorCorrectionLevel: 'M',
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [qrPayload]);

  const directMailHref = useMemo(() => {
    const subject = `Astrology Consultation (${topic}): ${name.trim() || activeChart?.profile.name || 'Guest'}`;
    const body = `${chartSnippet}\n\nName: ${name.trim() || '-'}\nReply Email: ${email.trim() || '-'}\nPhone: ${phone.trim() || '-'}\nMessage:\n${message.trim() || qrCustomNote.trim() || 'Please review my Jathagam.'}`;
    return `mailto:${PRIMARY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }, [topic, name, email, phone, message, qrCustomNote, activeChart, chartSnippet]);

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(PRIMARY_EMAIL).catch(() => {});
    setCopiedMail(true);
    setTimeout(() => setCopiedMail(false), 1800);
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `velayutham_astro_qr_${qrMode}.png`;
    a.click();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError(
        isTa
          ? 'பெயர், மின்னஞ்சல் மற்றும் செய்தி கட்டாயம் தேவை.'
          : 'Please enter your name, email address, and message.'
      );
      return;
    }
    setError(null);
    const rec: InquiryRecord = {
      id: `VA-${Date.now().toString().slice(-6)}`,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      topic,
      message: message.trim(),
      submittedAt: new Date().toLocaleString('en-IN'),
    };
    const updated = [rec, ...history].slice(0, 12);
    setHistory(updated);
    try {
      localStorage.setItem(STORAGE_INQUIRIES, JSON.stringify(updated));
    } catch {
      // ignore storage quota errors
    }
    setReceipt(rec);
    setName('');
    setEmail('');
    setPhone('');
    setMessage('');
  };

  return (
    <div className="space-y-8">
      {/* Top 3-Column Google-Clean Consultation Cards: Direct Mail + Social Handles + Live QR Code */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Card 1: Direct Office & Instant Email */}
        <div className="lg:col-span-4 bg-white border border-[#E6E1D7] rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <p className="text-xs font-semibold text-[#9A6719]">
              {isTa ? 'நேரடி ஆலோசனை & மின்னஞ்சல்' : 'Direct Consultation & Mail'}
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#1B1A17]">
              {isTa ? 'வேலாயுதம் ஆஸ்ட்ரோ தொடர்பு' : 'Contact Velayutham Astro'}
            </h2>
            <p className="text-xs sm:text-sm text-[#5C5850] leading-relaxed">
              {isTa
                ? 'ஜாதக ஆலோசனை, 10 பொருத்தம், வாஸ்து ஆய்வு அல்லது நேரடி மின்னஞ்சல் கேள்விகளுக்கு உடனடி தொடர்பு.'
                : 'Send Jathagam questions, marriage compatibility reviews, or Vastu plans directly via email or WhatsApp.'}
            </p>

            <div className="space-y-3 pt-3 border-t border-[#EFECE4] text-xs text-[#5C5850]">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#9E2A2B] shrink-0 mt-0.5" />
                <span>Chennai, Tamil Nadu, India</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#9A6719] shrink-0 mt-0.5" />
                <span>Mon – Sat · 09:00 AM – 07:00 PM IST</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#1F6B48] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <p className="font-mono font-semibold text-[#1B1A17] truncate">{PRIMARY_EMAIL}</p>
                  <p className="text-[11px] text-[#7B766C]">{SUPPORT_EMAIL}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <a
              href={directMailHref}
              className="flex-1 min-h-[42px] px-4 rounded-full bg-[#9E2A2B] hover:bg-[#7D1E1F] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Mail className="w-3.5 h-3.5" />
              {isTa ? 'நேரடி மின்னஞ்சல் அனுப்ப' : 'Compose Direct Email'}
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="min-h-[42px] px-3.5 rounded-full border border-[#D3CCBE] bg-[#FAF9F6] hover:bg-[#F3F0EA] text-xs font-semibold text-[#1B1A17] inline-flex items-center gap-1.5"
            >
              {copiedMail ? <Check className="w-3.5 h-3.5 text-[#1F6B48]" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedMail ? (isTa ? 'நகலெடுக்கப்பட்டது' : 'Copied') : isTa ? 'நகல்' : 'Copy'}
            </button>
          </div>
        </div>

        {/* Card 2: Direct Social Handles */}
        <div className="lg:col-span-4 bg-white border border-[#E6E1D7] rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#1F6B48] inline-flex items-center gap-1.5">
              <Share2 className="w-3.5 h-3.5" />
              {isTa ? 'நேரடி சமூக ஊடகத் தொடர்புகள்' : 'Direct Social Handles'}
            </p>
            <h3 className="font-display text-xl font-semibold text-[#1B1A17]">
              {isTa ? 'WhatsApp, YouTube & சமூகத் தளங்கள்' : 'Connect Instantly Anywhere'}
            </h3>
            <p className="text-xs text-[#5C5850]">
              {isTa
                ? 'தினசரி பஞ்சாங்கம், குரு/சனி பெயர்ச்சி காணொளிகள் மற்றும் நேரடி உரையாடல்.'
                : 'Daily panchangam updates, transit breakdowns, and direct consultations.'}
            </p>
          </div>

          <div className="space-y-2.5">
            {SOCIAL_HANDLES.map((soc) => (
              <a
                key={soc.id}
                href={soc.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border border-[#E6E1D7] bg-[#FAF9F6] hover:bg-white hover:border-[#9A6719] transition-colors group"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#1B1A17] group-hover:text-[#9E2A2B] truncate">
                    {isTa ? soc.labelTa : soc.labelEn}
                  </p>
                  <p className="text-[11px] font-mono text-[#7B766C]">{soc.handle}</p>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-[#7B766C] group-hover:text-[#9E2A2B] shrink-0" />
              </a>
            ))}
          </div>
        </div>

        {/* Card 3: QR-Based Direct Query Generator */}
        <div className="lg:col-span-4 bg-white border border-[#E6E1D7] rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#9E2A2B] inline-flex items-center gap-1.5">
                <QrCode className="w-3.5 h-3.5" />
                {isTa ? 'QR நேரடி கேள்வி ஸ்கேனர்' : 'QR Direct Query Dispatch'}
              </p>
              <button
                type="button"
                onClick={handleDownloadQr}
                disabled={!qrDataUrl}
                className="text-[11px] font-semibold text-[#1B1A17] hover:text-[#9E2A2B] inline-flex items-center gap-1 disabled:opacity-50"
              >
                <Download className="w-3 h-3" />
                PNG
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1 p-1 bg-[#F3F0EA] rounded-2xl sm:rounded-full">
              {([
                ['email', 'Mail QR', 'மின்னஞ்சல் QR'],
                ['whatsapp', 'WhatsApp QR', 'WhatsApp QR'],
                ['portal', 'App Link QR', 'தளம் QR'],
              ] as const).map(([mode, en, ta]) => (
                <button
                  type="button"
                  key={mode}
                  onClick={() => setQrMode(mode)}
                  className={`py-1.5 px-1.5 sm:px-2 text-[10.5px] sm:text-[11px] font-semibold rounded-xl sm:rounded-full transition-colors text-center leading-tight min-w-0 break-words ${
                    qrMode === mode ? 'bg-white text-[#1B1A17] shadow-sm' : 'text-[#5C5850]'
                  }`}
                >
                  {isTa ? ta : en}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <div className="w-36 h-36 rounded-2xl border border-[#E6E1D7] bg-white p-2 flex items-center justify-center shrink-0">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`QR code for ${qrMode} direct query`}
                  className="w-full h-full object-contain"
                />
              ) : (
                <QrCode className="w-10 h-10 text-[#D3CCBE]" />
              )}
            </div>
            <div className="space-y-2 min-w-0 flex-1">
              <p className="text-[11px] text-[#5C5850] leading-snug">
                {qrMode === 'email'
                  ? isTa
                    ? `கேமரா மூலம் ஸ்கேன் செய்து ${PRIMARY_EMAIL}-க்கு நேரடியாக ஜாதகக் கேள்வி அனுப்பலாம்.`
                    : `Scan with phone camera to open a prefilled email to ${PRIMARY_EMAIL} carrying your active chart summary.`
                  : qrMode === 'whatsapp'
                  ? isTa
                    ? 'ஸ்கேன் செய்து உங்கள் ஜாதகக் குறிப்புடன் WhatsApp ஆலோசனையைத் தொடங்கலாம்.'
                    : 'Scan to open WhatsApp with your active Lagna, Rasi & Star note attached.'
                  : isTa
                  ? 'பயனர்கள் அல்லது குடும்பத்தினருடன் நேரடியாகப் பகிரும் இணைப்பு QR.'
                  : 'Scan to share or open this Horoscope desk directly on another device.'}
              </p>
              <input
                type="text"
                value={qrCustomNote}
                onChange={(e) => setQrCustomNote(e.target.value)}
                placeholder={isTa ? 'QR-இல் சேர்க்கும் கேள்வி...' : 'Optional custom note in QR...'}
                className="w-full px-2.5 py-1.5 text-[11px] bg-[#FAF9F6] border border-[#D3CCBE] rounded-lg"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Interactive Direct Query Form + Submitted Receipt History */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-8 bg-white border border-[#E6E1D7] rounded-3xl p-6 sm:p-8 space-y-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#EFECE4] pb-4">
            <div>
              <h3 className="font-display text-xl sm:text-2xl font-semibold text-[#1B1A17]">
                {isTa ? 'நேரடி ஆலோசனை / கேள்விப் படிவம்' : 'Send Direct Query or Consultation Request'}
              </h3>
              <p className="text-xs text-[#7B766C] mt-0.5">
                {isTa
                  ? `பதில் மின்னஞ்சல்: ${PRIMARY_EMAIL} · உங்கள் ஜாதகக் குறிப்பு தானாக இணைக்கப்படும்`
                  : `Direct desk routing to ${PRIMARY_EMAIL} · Chart reference: ${chartSnippet.slice(0, 72)}`}
              </p>
            </div>
          </div>

          {receipt && (
            <div className="p-4 rounded-2xl border border-[#1F6B48]/30 bg-[#1F6B48]/[0.05] text-sm text-[#1F6B48] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">
                    {isTa
                      ? `நன்றி! உங்கள் கோரிக்கை பதிவு செய்யப்பட்டது (${receipt.id}).`
                      : `Logged locally (${receipt.id}) — Ready for instant dispatch!`}
                  </p>
                  <p className="text-xs mt-0.5 text-[#5C5850]">
                    {receipt.name} · {receipt.email} · {receipt.submittedAt}
                  </p>
                </div>
              </div>
              <a
                href={`mailto:${PRIMARY_EMAIL}?subject=${encodeURIComponent(`[${receipt.id}] ${receipt.topic}`)}&body=${encodeURIComponent(`${chartSnippet}\n\nFrom: ${receipt.name} (${receipt.email})\n${receipt.message}`)}`}
                className="px-3.5 py-2 rounded-full bg-[#1F6B48] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Mail className="w-3.5 h-3.5" />
                {isTa ? 'மின்னஞ்சலில் அனுப்பு' : 'Send in Email App'}
              </a>
            </div>
          )}

          {error && (
            <p className="p-3 rounded-xl border border-[#9E2A2B]/30 bg-[#9E2A2B]/[0.05] text-xs font-medium text-[#9E2A2B]">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1B1A17] mb-1">
                {isTa ? 'முழுப் பெயர்' : 'Full Name'} <span className="text-[#9E2A2B]">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full min-h-[44px] px-3.5 text-sm bg-[#FAF9F6] border border-[#D3CCBE] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1B1A17] mb-1">
                {isTa ? 'மின்னஞ்சல்' : 'Email'} <span className="text-[#9E2A2B]">*</span>
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full min-h-[44px] px-3.5 text-sm bg-[#FAF9F6] border border-[#D3CCBE] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5C5850] mb-1">
                {isTa ? 'தொலைபேசி / WhatsApp' : 'Phone / WhatsApp'}
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full min-h-[44px] px-3.5 text-sm font-mono bg-[#FAF9F6] border border-[#D3CCBE] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1B1A17] mb-1">
                {isTa ? 'விஷயம்' : 'Topic'}
              </label>
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full min-h-[44px] px-3.5 text-sm bg-[#FAF9F6] border border-[#D3CCBE] rounded-xl"
              >
                <option value="consultation">{isTa ? 'தனிப்பட்ட ஜாதக ஆலோசனை' : 'Personal Jathagam Reading'}</option>
                <option value="porutham">{isTa ? 'திருமணப் பொருத்தம் (10 Porutham)' : 'Marriage Porutham Review'}</option>
                <option value="parigaram">{isTa ? 'பரிகாரம் & கோயில் வழிகாட்டல்' : 'Parigaram & Temple Guidance'}</option>
                <option value="vastu">{isTa ? 'வாஸ்து ஆலோசனை' : 'Vastu Floor Plan Review'}</option>
                <option value="support">{isTa ? 'ஆப் தொழில்நுட்ப உதவி' : 'App Support / Direct Query'}</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#1B1A17] mb-1">
                {isTa ? 'உங்கள் செய்தி / கேள்வி' : 'Your Question or Message'} <span className="text-[#9E2A2B]">*</span>
              </label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={
                  isTa
                    ? 'உங்கள் கேள்வி, பிறந்த விவரம் அல்லது ஆலோசனை நேரத்தை எழுதவும்...'
                    : 'Share your birth details question, marriage matching query, or consultation timing...'
                }
                className="w-full p-3.5 text-sm bg-[#FAF9F6] border border-[#D3CCBE] rounded-xl"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="min-h-[44px] px-6 text-sm font-semibold bg-[#9E2A2B] text-white rounded-full hover:bg-[#7D1E1F] inline-flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              {isTa ? 'கேள்வியைப் பதிவு செய்' : 'Save & Submit Query'}
            </button>
            <a
              href={directMailHref}
              className="min-h-[44px] max-w-full px-4 sm:px-5 text-xs font-semibold border border-[#D3CCBE] bg-[#FAF9F6] hover:bg-[#F3F0EA] text-[#1B1A17] rounded-full inline-flex items-center gap-2 break-all sm:break-normal"
            >
              <Mail className="w-4 h-4 text-[#9E2A2B] shrink-0" />
              <span className="truncate">{isTa ? 'நேரடி Email அனுப்ப' : `Open Email (${PRIMARY_EMAIL})`}</span>
            </a>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`${chartSnippet}\n${message.trim() || 'Requesting consultation.'}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-5 text-xs font-semibold bg-[#1F6B48] text-white rounded-full hover:opacity-95 inline-flex items-center gap-2"
            >
              <MessageSquare className="w-4 h-4" />
              {isTa ? 'WhatsApp அனுப்ப' : 'Send via WhatsApp'}
            </a>
          </div>
        </form>

        {/* Recent Direct Query Log */}
        <aside className="lg:col-span-4 bg-white border border-[#E6E1D7] rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EFECE4]">
            <h4 className="font-display text-lg font-semibold text-[#1B1A17]">
              {isTa ? 'சமீபத்திய நேரடி கேள்விகள்' : 'Recent Direct Queries'}
            </h4>
            <span className="text-xs font-mono tabular-nums text-[#7B766C]">{history.length}</span>
          </div>
          {history.length === 0 ? (
            <p className="text-xs text-[#7B766C] leading-relaxed">
              {isTa
                ? 'நீங்கள் அனுப்பும் கேள்விகள் மற்றும் ஆலோசனைக் கோரிக்கைகள் இங்கே பாதுகாப்பாகப் பட்டியலிடப்படும்.'
                : 'Your submitted inquiries and direct mail dispatches appear here for quick follow-up.'}
            </p>
          ) : (
            <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
              {history.map((item) => (
                <div key={item.id} className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#EFECE4] space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-mono font-semibold text-[#9E2A2B]">{item.id}</span>
                    <span className="text-[#7B766C]">{item.submittedAt}</span>
                  </div>
                  <p className="text-xs font-semibold text-[#1B1A17]">{item.name} · {item.topic}</p>
                  <p className="text-xs text-[#5C5850] line-clamp-2">{item.message}</p>
                </div>
              ))}
            </div>
          )}
        </aside>
      </section>
    </div>
  );
}
