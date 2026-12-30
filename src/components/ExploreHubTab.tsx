import { BookOpen, Globe2, HelpCircle, Home, Mail, MapPin, ScrollText, SlidersHorizontal } from 'lucide-react';
import { EXPLORE_SUBTABS } from '../data/i18n';
import { AcademyTab } from './AcademyTab';
import { ContactSection } from './ContactSection';
import { FaqsSection } from './FaqsSection';
import { NadiJosiyamTab } from './NadiJosiyamTab';
import { ParigaramTab } from './ParigaramTab';
import { ProfileUtilitiesTab } from './ProfileUtilitiesTab';
import { VastuSuiteTab } from './VastuSuiteTab';
import { WorldSystemsTab } from './WorldSystemsTab';
import type { CalculatedChart, FontScale, Language } from '../types/astro';

export type ExploreSubKey = 'parigaram' | 'nadi' | 'systems' | 'vastu' | 'academy' | 'utilities' | 'faqs' | 'contact';

interface ExploreHubTabProps {
  lang: Language;
  activeSub: ExploreSubKey;
  onChangeSub: (sub: ExploreSubKey) => void;
  activeChart: CalculatedChart;
  selectedDateIso: string;
  onChangeLang: (l: Language) => void;
  fontScale: FontScale;
  onChangeFontScale: (s: FontScale) => void;
  onJumpToAppTool?: (target: 'jathagam' | 'calendar' | 'porutham' | 'frameworks') => void;
}

const HUB_ITEMS: Array<{ key: ExploreSubKey; Icon: typeof Globe2 }> = [
  { key: 'parigaram', Icon: MapPin },
  { key: 'nadi', Icon: ScrollText },
  { key: 'systems', Icon: Globe2 },
  { key: 'vastu', Icon: Home },
  { key: 'academy', Icon: BookOpen },
  { key: 'utilities', Icon: SlidersHorizontal },
  { key: 'faqs', Icon: HelpCircle },
  { key: 'contact', Icon: Mail },
];

export function ExploreHubTab({
  lang,
  activeSub,
  onChangeSub,
  activeChart,
  selectedDateIso,
  onChangeLang,
  fontScale,
  onChangeFontScale,
  onJumpToAppTool,
}: ExploreHubTabProps) {
  return (
    <div className="space-y-8">
      {/* Clustered Domain Sub-Navigation Bar */}
      <nav
        className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2 border-b border-[#E6E1D7]"
        aria-label="Explore sections"
      >
        {HUB_ITEMS.map(({ key, Icon }) => {
          const active = activeSub === key;
          return (
            <button
              type="button"
              key={key}
              onClick={() => onChangeSub(key)}
              className={`min-h-[42px] px-4 text-xs font-semibold rounded-full inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[#1B1A17] text-white'
                  : 'bg-white border border-[#E6E1D7] text-[#5C5850] hover:bg-[#F3F0EA]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {EXPLORE_SUBTABS[key][lang]}
            </button>
          );
        })}
      </nav>

      {activeSub === 'parigaram' && (
        <ParigaramTab lang={lang} activeChart={activeChart} selectedDateIso={selectedDateIso} />
      )}

      {activeSub === 'nadi' && (
        <NadiJosiyamTab lang={lang} activeChart={activeChart} />
      )}

      {activeSub === 'systems' && (
        <WorldSystemsTab
          lang={lang}
          activeChart={activeChart}
          selectedDateIso={selectedDateIso}
        />
      )}

      {activeSub === 'vastu' && (
        <VastuSuiteTab
          lang={lang}
          onChangeLang={onChangeLang}
          fontScale={fontScale}
          onChangeFontScale={onChangeFontScale}
        />
      )}

      {activeSub === 'academy' && (
        <AcademyTab lang={lang} activeChart={activeChart} onJumpToAppTool={onJumpToAppTool} />
      )}

      {activeSub === 'utilities' && (
        <ProfileUtilitiesTab
          lang={lang}
          onChangeLang={onChangeLang}
          fontScale={fontScale}
          onChangeFontScale={onChangeFontScale}
        />
      )}

      {activeSub === 'faqs' && <FaqsSection lang={lang} />}

      {activeSub === 'contact' && <ContactSection lang={lang} activeChart={activeChart} />}
    </div>
  );
}
