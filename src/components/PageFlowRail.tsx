import { CheckCircle2, Circle, Flag, Play } from 'lucide-react';
import type { Language } from '../types/astro';

export interface FlowStep {
  id: string;
  labelEn: string;
  labelTa: string;
  hintEn: string;
  hintTa: string;
  status?: 'start' | 'step' | 'end';
  onClick?: () => void;
}

interface PageFlowRailProps {
  titleEn: string;
  titleTa: string;
  steps: FlowStep[];
  activeStepId?: string;
  lang: Language;
}

export function PageFlowRail({
  titleEn,
  titleTa,
  steps,
  activeStepId,
  lang,
}: PageFlowRailProps) {
  const isTa = lang === 'ta';

  return (
    <>
      {/* Desktop Right-Side Sticky Start-to-End Flowchart */}
      <aside
        className="hidden xl:block w-64 shrink-0 no-print"
        aria-label={isTa ? 'பக்க செயல்முறை வரைபடம்' : 'Page workflow flowchart'}
      >
        <div className="sticky top-28 bg-white border border-[#E6E1D7] rounded-2xl p-5 space-y-4">
          <div className="border-b border-[#EFECE4] pb-3">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9A6719]">
              {isTa ? 'செயல்முறை வழிகாட்டி' : 'Workflow Guide'}
            </p>
            <h3 className="mt-0.5 font-display text-base font-semibold text-[#1B1A17]">
              {isTa ? titleTa : titleEn}
            </h3>
          </div>

          <ol className="relative space-y-0">
            {steps.map((step, idx) => {
              const isFirst = idx === 0;
              const isLast = idx === steps.length - 1;
              const active = activeStepId ? step.id === activeStepId : isFirst;
              const clickable = Boolean(step.onClick);

              return (
                <li key={step.id} className="relative flex gap-3 pb-4 last:pb-0">
                  {/* Vertical connecting line */}
                  {!isLast && (
                    <span
                      aria-hidden="true"
                      className="absolute left-[11px] top-6 bottom-0 w-px bg-[#D3CCBE]"
                    />
                  )}

                  {/* Start / Step / End node marker */}
                  <span
                    className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center shrink-0 border ${
                      isFirst
                        ? 'bg-[#1F6B48] border-[#1F6B48] text-white'
                        : isLast
                        ? 'bg-[#9E2A2B] border-[#9E2A2B] text-white'
                        : active
                        ? 'bg-[#1B1A17] border-[#1B1A17] text-white'
                        : 'bg-[#FAF9F6] border-[#D3CCBE] text-[#7B766C]'
                    }`}
                  >
                    {isFirst ? (
                      <Play className="w-2.5 h-2.5 fill-current" />
                    ) : isLast ? (
                      <Flag className="w-2.5 h-2.5" />
                    ) : active ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <Circle className="w-2.5 h-2.5" />
                    )}
                  </span>

                  {/* Step content */}
                  <button
                    type="button"
                    disabled={!clickable}
                    onClick={step.onClick}
                    className={`text-left min-w-0 flex-1 ${clickable ? 'cursor-pointer group' : 'cursor-default'}`}
                  >
                    <p
                      className={`text-xs font-semibold leading-tight ${
                        active
                          ? 'text-[#1B1A17]'
                          : clickable
                          ? 'text-[#5C5850] group-hover:text-[#9E2A2B]'
                          : 'text-[#5C5850]'
                      }`}
                    >
                      {isFirst && (
                        <span className="mr-1 text-[10px] font-mono text-[#1F6B48]">
                          {isTa ? 'தொடக்கம் ·' : 'START ·'}
                        </span>
                      )}
                      {isLast && (
                        <span className="mr-1 text-[10px] font-mono text-[#9E2A2B]">
                          {isTa ? 'முடிவு ·' : 'END ·'}
                        </span>
                      )}
                      {isTa ? step.labelTa : step.labelEn}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#7B766C] leading-snug">
                      {isTa ? step.hintTa : step.hintEn}
                    </p>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </aside>

      {/* Tablet & Mobile Horizontal Start-to-End Strip */}
      <div className="xl:hidden bg-white border border-[#E6E1D7] rounded-xl px-4 py-3 mb-5 overflow-x-auto no-scrollbar no-print">
        <div className="flex items-center gap-2 min-w-max">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9A6719] mr-1">
            {isTa ? titleTa : titleEn}:
          </span>
          {steps.map((step, idx) => {
            const isFirst = idx === 0;
            const isLast = idx === steps.length - 1;
            const active = activeStepId ? step.id === activeStepId : isFirst;
            return (
              <div key={step.id} className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!step.onClick}
                  onClick={step.onClick}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition-colors ${
                    isFirst
                      ? 'bg-[#1F6B48]/12 text-[#1F6B48] font-semibold'
                      : isLast
                      ? 'bg-[#9E2A2B]/12 text-[#9E2A2B] font-semibold'
                      : active
                      ? 'bg-[#1B1A17] text-white'
                      : 'bg-[#FAF9F6] text-[#5C5850] border border-[#E6E1D7]'
                  }`}
                >
                  {isFirst ? (isTa ? 'தொடக்கம்: ' : 'Start: ') : isLast ? (isTa ? 'முடிவு: ' : 'End: ') : ''}
                  {isTa ? step.labelTa : step.labelEn}
                </button>
                {!isLast && <span className="text-[#D3CCBE] text-xs">→</span>}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
