import { useState } from 'react';
import { ChevronDown, ChevronUp, Search } from 'lucide-react';
import type { Language } from '../types/astro';

interface FaqsSectionProps {
  lang: Language;
}

const FAQ_ITEMS = [
  {
    cat: 'calculations',
    qEn: 'Which Ayanamsa does Velayutham Astro use by default?',
    qTa: 'வேலாயுதம் ஆஸ்ட்ரோ எந்த அயனாம்சத்தைப் பயன்படுத்துகிறது?',
    aEn: 'By default we calculate Sidereal (Nirayana) positions using Lahiri / Chitrapaksha Ayanamsa (Thirukkanitha). Inside the Jathagam view you can toggle between Lahiri and traditional Vakya Panchangam as well as Mean vs True Rahu–Ketu nodes.',
    aTa: 'இயல்பாக லஹிரி / சித்ரபட்ச அயனாம்சம் (திருக்கணிதம்) பயன்படுத்தப்படுகிறது. ஜாதகப் பிரிவில் திருக்கணிதம் / வாக்கியம் மற்றும் சராசரி / உண்மை ராகு–கேது கணக்குகளை உடனடியாக மாற்றலாம்.',
  },
  {
    cat: 'upload',
    qEn: 'How does the Upload Jathagam modal work?',
    qTa: 'ஜாதகம் பதிவேற்றம் (Upload Jathagam) எப்படி செயல்படுகிறது?',
    aEn: 'Click "Upload Jathagam" from Home or Jathagam to open the modal popup. Upload a clear JPG, PNG, PDF, or JSON file. Extracted details automatically pre-fill the mandatory birth details form so you can verify Name, Gender, Date of Birth, exact Time, and Place before saving.',
    aTa: 'முகப்பு அல்லது ஜாதகம் பக்கத்தில் "ஜாதகம் பதிவேற்று" என்பதை கிளிக் செய்தால் பாப்-அப் சாளரம் திறக்கும். தெளிவான படம், PDF அல்லது JSON கோப்பைப் பதிவேற்றினால் விவரங்கள் தானாக நிரம்பும்; சரிபார்த்து சேமிக்கலாம்.',
  },
  {
    cat: 'pdf',
    qEn: 'Can I download a complete printable Birth Chart PDF book?',
    qTa: 'முழு ஜாதகத்தை PDF புத்தகமாகப் பதிவிறக்கம் செய்யலாமா?',
    aEn: 'Yes. Press "Complete Birth Chart PDF" to open the 5-page bilingual A4 report containing Rasi (D-1), Navamsa (D-9), Planetary Strengths, Yogas, Remedies, and the 80-year Vimsottari Dasa timeline. You can print directly to PDF or download a standalone HTML copy.',
    aTa: 'ஆம். "முழு ஜாதக PDF புத்தகம்" என்பதை கிளிக் செய்து 5 பக்க A4 அறிக்கையைப் பார்க்கலாம்; நேரடியாக அச்சிடவோ (Print to PDF) HTML கோப்பாகச் சேமிக்கவோ முடியும்.',
  },
  {
    cat: 'porutham',
    qEn: 'How is 10-Porutham calculated for marriage matching?',
    qTa: 'திருமண 10 பொருத்தம் எவ்வாறு கணிக்கப்படுகிறது?',
    aEn: 'All 10 Poruthams (Dinam, Ganam, Mahendram, Stree Deerkham, Yoni, Rasi, Rasi Adhipathi, Vasya, Rajju, and Vedhai) are counted strictly from the Bride’s birth star to the Groom’s birth star, alongside Chevvai Dosham, Naga Dosham, Papasamyam, and Dasa Sandhi checks.',
    aTa: 'மணப்பெண் நட்சத்திரத்திலிருந்து மணமகன் நட்சத்திரம் வரை 10 பொருத்தங்களும் கணக்கிடப்பட்டு, செவ்வாய் தோஷம், நாகதோஷம், பாப சாம்யம் மற்றும் தசா சந்தி ஆய்வுகளும் இணைத்து வழங்கப்படுகின்றன.',
  },
  {
    cat: 'calendar',
    qEn: 'Which calendars and time horizons are supported?',
    qTa: 'எந்தெந்த நாள்காட்டிகள் மற்றும் காலப் பார்வைகள் உள்ளன?',
    aEn: 'The Calendar tab supports Today, Week, Monthly, Quarterly, Half-Yearly, and Yearly views. It displays Tamil Parabhava/Pilavanga dates alongside North Indian Vikram Samvat, Malayalam Kollavarsham, Telugu Shalivahana, Islamic Hijri, Chinese Lunar, and Gregorian dates.',
    aTa: 'இன்று, வாரம், மாதம், காலாண்டு, அரையாண்டு மற்றும் ஆண்டு பார்வைகளில் தமிழ் (பராபவ/பிலவங்க), வடஇந்திய, மலையாளம், தெலுங்கு, ஹிஜ்ரி மற்றும் சீன நாள்காட்டிகளைக் காணலாம்.',
  },
  {
    cat: 'systems',
    qEn: 'What world astrology systems are included beyond Tamil Jyotisha?',
    qTa: 'தமிழ் ஜோதிடம் தவிர வேறு எந்த உலக முறைகள் உள்ளன?',
    aEn: 'Inside Explore → World Systems & Research, you can inspect Hindi (North Indian Diamond Kundali), Sanskrit Jaimini Karakas, Western Tropical Sun/Moon/Rising & Aspects, Chinese Zodiac & BaZi, Thai Day-Guardian, Hellenistic Sect, KP Sub-Lords, Tarabala, Numerology, and Lal Kitab remedies.',
    aTa: 'மேலும் → உலக முறைகள் பிரிவில் இந்தி வைரக் கட்டம், சமஸ்கிருத ஜைமினி, மேற்கத்திய, சீன, தாய்லாந்து, கிரேக்க ஜோதிடம், KP உப-அதிபதி, தாரா பலன், எண் கணிதம் மற்றும் லால் கிதாப் பரிகாரங்கள் உள்ளன.',
  },
  {
    cat: 'language',
    qEn: 'Which languages are supported and how do I enlarge text for elders?',
    qTa: 'எந்தெந்த மொழிகள் உள்ளன? எழுத்து அளவை எவ்வாறு பெரிதாக்குவது?',
    aEn: 'Use the top-right selector to switch seamlessly between English, Tamil (தமிழ்), Hindi (हिन्दी), Telugu (తెలుగు), Malayalam (മലയാളം), and Sanskrit (संस्कृतम्). Under Explore → Utilities & Settings, elders can choose larger A / A+ / A++ text sizes.',
    aTa: 'மேல் வலதுபுறம் உள்ள தேர்வு மூலம் தமிழ், ஆங்கிலம், இந்தி, தெலுங்கு, மலையாளம் மற்றும் சமஸ்கிருதத்தில் உடனடியாக மாற்றலாம். மேலும் → பயன்பாடு பிரிவில் எழுத்து அளவை (A / A+ / A++) பெரிதாக்கலாம்.',
  },
  {
    cat: 'vastu',
    qEn: 'Are Vastu suggestions demolition-free?',
    qTa: 'வாஸ்து பரிகாரங்கள் இடிபாடு இல்லாதவையா?',
    aEn: 'Yes. The interactive 3×3 Vastu Purusha Mandala highlights directional conflicts and offers practical, non-demolition adjustments using lighting, salt bowls, colour accents, seating orientation, and Manaiyadi harmony checks.',
    aTa: 'ஆம். 3×3 வாஸ்து புருஷ மண்டலத்தில் அறைகளை மாற்றிப் பார்த்து, சுவர்களை இடிக்காமலேயே விளக்கு, நிறம், திசை மற்றும் மனையடி அடிப்படையிலான எளிய பரிகாரங்களைப் பெறலாம்.',
  },
];

export function FaqsSection({ lang }: FaqsSectionProps) {
  const isTa = lang === 'ta';
  const [search, setSearch] = useState('');
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const filtered = FAQ_ITEMS.filter((item) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.qEn.toLowerCase().includes(q) ||
      item.qTa.toLowerCase().includes(q) ||
      item.aEn.toLowerCase().includes(q) ||
      item.aTa.toLowerCase().includes(q)
    );
  });

  return (
    <section className="bg-white border border-[#E6E1D7] rounded-2xl p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E6E1D7] pb-5">
        <div>
          <p className="text-xs font-medium text-[#9A6719]">
            {isTa ? 'உதவி மையம்' : 'Help & Knowledge Base'}
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#1B1A17]">
            {isTa ? 'அடிக்கடி கேட்கப்படும் கேள்விகள் (FAQs)' : 'Frequently Asked Questions'}
          </h2>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#7B766C] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isTa ? 'கேள்வி தேடவும்...' : 'Search questions...'}
            className="w-full min-h-[42px] pl-9 pr-3 text-sm bg-[#FAF9F6] border border-[#D3CCBE] rounded-lg"
          />
        </div>
      </div>

      <div className="divide-y divide-[#EFECE4] border border-[#E6E1D7] rounded-xl overflow-hidden">
        {filtered.map((item, idx) => {
          const open = openIdx === idx;
          return (
            <div key={idx} className="bg-white">
              <button
                type="button"
                onClick={() => setOpenIdx(open ? null : idx)}
                className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#FAF9F6]"
              >
                <span className="text-sm sm:text-base font-semibold text-[#1B1A17]">
                  {isTa ? item.qTa : item.qEn}
                </span>
                {open ? (
                  <ChevronUp className="w-4 h-4 text-[#9E2A2B] shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#7B766C] shrink-0" />
                )}
              </button>
              {open && (
                <div className="px-5 pb-4 text-sm text-[#5C5850] leading-relaxed bg-[#FAF9F6]/60">
                  {isTa ? item.aTa : item.aEn}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
