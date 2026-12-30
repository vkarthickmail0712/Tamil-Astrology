import { useEffect } from 'react';
import { X } from 'lucide-react';
import { BRAND_NAME } from '../data/i18n';
import type { Language } from '../types/astro';

export interface MenuCluster {
  key: string;
  titleEn: string;
  titleTa: string;
  items: Array<{
    id: string;
    labelEn: string;
    labelTa: string;
    active: boolean;
    onSelect: () => void;
  }>;
}

interface AppMenuDrawerProps {
  open: boolean;
  lang: Language;
  clusters: MenuCluster[];
  onClose: () => void;
}

export function AppMenuDrawer({ open, lang, clusters, onClose }: AppMenuDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;
  const isTa = lang === 'ta';

  return (
    <div
      className="fixed inset-0 z-50 flex no-print"
      role="dialog"
      aria-modal="true"
      aria-label={isTa ? 'அனைத்துப் பிரிவுகள்' : 'All clustered navigation'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="fixed inset-0 bg-[#1B1A17]/50 backdrop-blur-xs" onClick={onClose} />
      <div className="relative z-10 w-80 max-w-[86vw] h-full bg-[#FAF9F6] border-r border-[#D3CCBE] shadow-2xl flex flex-col">
        <div className="h-14 px-5 bg-white border-b border-[#E6E1D7] flex items-center justify-between">
          <span className="font-display text-lg font-semibold text-[#1B1A17]">
            {BRAND_NAME[lang]}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[38px] min-h-[38px] rounded-lg flex items-center justify-center text-[#5C5850] hover:bg-[#F3F0EA]"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {clusters.map((cluster) => (
            <div key={cluster.key} className="space-y-1.5">
              <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[#1A73E8]">
                {isTa ? cluster.titleTa : cluster.titleEn}
              </p>
              <div className="space-y-1">
                {cluster.items.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => {
                      item.onSelect();
                      onClose();
                    }}
                    className={`w-full min-h-[40px] px-3.5 rounded-full text-left text-sm font-medium transition-colors ${
                      item.active
                        ? 'bg-[#E8F0FE] text-[#1967D2] font-semibold'
                        : 'text-[#1B1A17] hover:bg-[#EFECE4]'
                    }`}
                  >
                    {isTa ? item.labelTa : item.labelEn}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
