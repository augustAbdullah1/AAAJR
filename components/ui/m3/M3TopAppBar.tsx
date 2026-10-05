import React, { ReactNode } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface M3TopAppBarProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  actions?: ReactNode;
  isEnglish?: boolean;
}

export const M3TopAppBar: React.FC<M3TopAppBarProps> = ({
  title,
  subtitle,
  onBack,
  actions,
  isEnglish = false
}) => {
  return (
    <header className="sticky top-0 z-40 w-full bg-[#f8fafd]/90 dark:bg-[#131314]/90 backdrop-blur-xl border-b border-slate-200/50 dark:border-white/[0.06] px-4 pt-[max(env(safe-area-inset-top,0px),12px)] pb-3 transition-colors shrink-0">
      <div className="flex items-center justify-between gap-3 max-w-2xl mx-auto">
        <div className="flex items-center gap-2.5 flex-1 min-w-0">
          {onBack && (
            <button
              type="button"
              onClick={() => {
                if ('vibrate' in navigator) navigator.vibrate(8);
                onBack();
              }}
              aria-label={isEnglish ? 'Go back' : 'رجوع'}
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#444746] dark:text-[#c4c7c5] hover:bg-[#1f1f1f]/[0.06] dark:hover:bg-white/[0.08] active:bg-[#1f1f1f]/[0.1] active:scale-95 transition-all cursor-pointer shrink-0"
            >
              {isEnglish ? (
                <ArrowLeft className="w-5 h-5" />
              ) : (
                <ArrowRight className="w-5 h-5" />
              )}
            </button>
          )}

          <div className="flex flex-col min-w-0 flex-1 text-start">
            <h1 className="text-[17px] sm:text-[19px] font-bold text-[#1f1f1f] dark:text-[#e3e3e3] tracking-tight leading-snug break-words">
              {title}
            </h1>
            {subtitle && (
              <p className="text-[12px] text-[#444746] dark:text-[#8e918f] font-normal mt-0.5 leading-normal break-words">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {actions && (
          <div className="flex items-center gap-1.5 shrink-0">
            {actions}
          </div>
        )}
      </div>
    </header>
  );
};

export default M3TopAppBar;

