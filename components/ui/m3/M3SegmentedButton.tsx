import React, { ReactNode } from 'react';
import { Check } from 'lucide-react';

export interface M3SegmentOption<T extends string | number> {
  value: T;
  label: string;
  icon?: ReactNode;
}

interface M3SegmentedButtonProps<T extends string | number> {
  options: M3SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export function M3SegmentedButton<T extends string | number>({
  options,
  value,
  onChange,
  className = ''
}: M3SegmentedButtonProps<T>) {
  return (
    <div
      className={`w-full rounded-full p-1 bg-slate-100 dark:bg-[#1a1c22] border border-slate-200 dark:border-white/[0.08] flex items-center gap-1 ${className}`}
    >
      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <button
            key={String(option.value)}
            type="button"
            onClick={() => {
              if ('vibrate' in navigator) navigator.vibrate(8);
              onChange(option.value);
            }}
            className={`flex-1 py-2 px-3 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer select-none ${
              isSelected
                ? 'bg-blue-600 dark:bg-blue-500 text-white shadow-sm font-black'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-white/5'
            }`}
          >
            {isSelected && <Check className="w-3.5 h-3.5 stroke-[3] shrink-0" />}
            {option.icon && <span className="shrink-0">{option.icon}</span>}
            <span className="truncate">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default M3SegmentedButton;
