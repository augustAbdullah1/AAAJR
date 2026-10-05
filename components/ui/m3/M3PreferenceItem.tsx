import React, { ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { M3ExpressiveIcon, M3ShapeKey } from './M3ExpressiveIcon';

interface M3PreferenceItemProps {
  icon?: ReactNode;
  shape?: M3ShapeKey | number;
  iconBgColor?: string;
  iconColor?: string;
  title: string;
  subtitle?: string;
  trailing?: ReactNode;
  valueChip?: string;
  onClick?: () => void;
  badge?: string;
  isChevron?: boolean;
  isEnglish?: boolean;
  disabled?: boolean;
  className?: string;
}

export const M3PreferenceItem: React.FC<M3PreferenceItemProps> = ({
  icon,
  shape,
  iconBgColor,
  iconColor,
  title,
  subtitle,
  trailing,
  valueChip,
  onClick,
  badge,
  isChevron = false,
  isEnglish = false,
  disabled = false,
  className = ''
}) => {
  const content = (
    <div className="flex items-center justify-between gap-3.5 w-full text-start">
      <div className="flex items-center gap-3.5 min-w-0 flex-1">
        {icon && (
          <M3ExpressiveIcon
            icon={icon}
            shape={shape}
            size={46}
          />
        )}
        <div className="flex flex-col min-w-0 flex-1 text-start">
          <div className="text-[14.5px] sm:text-[15px] font-bold text-[#1f1f1f] dark:text-[#e3e3e3] leading-snug">
            {title}
          </div>
          {subtitle && (
            <div className="text-[12px] text-[#444746] dark:text-[#8e918f] mt-0.5 leading-relaxed break-words font-normal">
              {subtitle}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        {badge && (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#e0e2ec] dark:bg-[#44474f]/50 text-[#1f1f1f] dark:text-[#c4c7c5]">
            {badge}
          </span>
        )}
        {valueChip && (
          <span className="px-3 py-1 rounded-full text-[12px] font-bold bg-[#edf2fa] dark:bg-[#282f3f] text-[#0b57d0] dark:text-[#a8c7fa] border border-slate-200/80 dark:border-white/[0.08] shadow-2xs">
            {valueChip}
          </span>
        )}
        {trailing}
        {isChevron && (
          <div className="text-[#747775] dark:text-[#8e918f]">
            {isEnglish ? (
              <ChevronRight className="w-5 h-5" />
            ) : (
              <ChevronLeft className="w-5 h-5" />
            )}
          </div>
        )}
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={(e) => {
          if ('vibrate' in navigator) navigator.vibrate(8);
          onClick();
        }}
        className={`w-full px-4 py-3.5 flex items-center transition-all duration-150 text-start cursor-pointer select-none outline-none hover:bg-[#1f1f1f]/[0.04] dark:hover:bg-white/[0.06] active:bg-[#1f1f1f]/[0.08] dark:active:bg-white/[0.1] ${
          disabled ? 'opacity-40 cursor-not-allowed' : ''
        } ${className}`}
      >
        {content}
      </button>
    );
  }

  return (
    <div className={`w-full px-4 py-3.5 flex items-center text-start ${className}`}>
      {content}
    </div>
  );
};

export default M3PreferenceItem;

