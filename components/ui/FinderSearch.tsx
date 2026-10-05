import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Sparkles, Command, Cpu } from 'lucide-react';
import { triggerHaptic } from '../../utils/haptics';

export interface FinderSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  buttonText?: string;
  onSubmit?: (e?: React.FormEvent) => void;
  onClear?: () => void;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  extraAction?: React.ReactNode;
  autoFocus?: boolean;
  resultCount?: number;
  inline?: boolean;
}

export const FinderSearch: React.FC<FinderSearchProps> = ({
  value,
  onChange,
  placeholder = 'ابحث في القرآن، الأدعية، الأحاديث، والأدوات...',
  onSubmit,
  onClear,
  className = '',
  size = 'md',
  extraAction,
  autoFocus = true,
  resultCount
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClear = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onChange('');
    if (onClear) onClear();
    triggerHaptic('light');
    inputRef.current?.focus();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSubmit) {
      onSubmit(e);
      triggerHaptic('selection');
    }
  };

  const heightClass = size === 'sm' ? 'h-[50px]' : size === 'lg' ? 'h-[62px]' : 'h-[54px]';

  return (
    <div className={`relative w-full select-none ${className}`}>
      {/* 1. Heavy Quantum Halo Glow Aura */}
      <motion.div
        animate={{
          opacity: isFocused ? [0.6, 0.95, 0.6] : [0.25, 0.45, 0.25],
          scale: isFocused ? 1.015 : [0.99, 1.01, 0.99]
        }}
        transition={{
          repeat: Infinity,
          duration: isFocused ? 2.2 : 4.5,
          ease: 'easeInOut'
        }}
        className="absolute -inset-1 rounded-[30px] bg-gradient-to-r from-cyan-600/40 via-blue-600/30 to-indigo-600/40 blur-lg pointer-events-none"
      />

      {/* 2. Heavy Industrial Chassis Container */}
      <motion.form
        onSubmit={handleSubmit}
        animate={{ scale: isFocused ? 1.008 : 1 }}
        transition={{ type: 'spring', stiffness: 500, damping: 28 }}
        className={`relative flex items-center justify-between w-full rounded-[26px] transition-all duration-300 backdrop-blur-3xl border ${heightClass} ${
          isFocused
            ? 'bg-[#090b10] border-cyan-400 shadow-[0_16px_42px_rgba(6,182,212,0.35)] ring-2 ring-cyan-500/30'
            : 'bg-[#0e1118]/95 dark:bg-[#07090e]/95 border-white/20 dark:border-cyan-500/25 shadow-[0_12px_32px_rgba(0,0,0,0.65)] hover:border-cyan-400/50'
        } px-3.5 sm:px-4.5`}
        onClick={() => inputRef.current?.focus()}
      >
        {/* Specular Top Lighting Flare Line */}
        <div className="absolute top-0 inset-x-10 h-[1.5px] bg-gradient-to-r from-transparent via-cyan-300/80 dark:via-cyan-400/50 to-transparent pointer-events-none rounded-full z-20" />

        {/* Right / End Side Action Buttons & Badge */}
        <div className="flex items-center gap-2 shrink-0 z-10">
          <AnimatePresence mode="wait">
            {value ? (
              <motion.button
                key="clear-btn"
                initial={{ scale: 0, rotate: -90, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                exit={{ scale: 0, rotate: 90, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                type="button"
                onClick={handleClear}
                className="w-8 h-8 rounded-full bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/40 text-cyan-200 flex items-center justify-center transition-all cursor-pointer active:scale-90 shadow-xs"
                title="مسح البحث"
              >
                <X className="w-4 h-4 stroke-[2.5]" />
              </motion.button>
            ) : (
              <div className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 text-[10.5px] font-mono font-bold tracking-wider opacity-80">
                <Command className="w-3 h-3" />
                <span>⌘K</span>
              </div>
            )}
          </AnimatePresence>

          {typeof resultCount === 'number' && value && (
            <span className="inline-flex items-center justify-center px-3 py-0.5 text-[11px] font-mono font-black text-cyan-200 bg-cyan-500/25 border border-cyan-400/40 rounded-full shrink-0 shadow-xs">
              {resultCount} نتيجة
            </span>
          )}

          {extraAction && <div className="shrink-0 flex items-center">{extraAction}</div>}
        </div>

        {/* Center Input Field */}
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => {
            setIsFocused(true);
            triggerHaptic('light');
          }}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          autoFocus={autoFocus}
          className="flex-1 bg-transparent font-sans text-white placeholder-slate-400/80 text-[14.5px] sm:text-[16px] font-bold outline-none border-none px-3 transition-all tracking-wide"
        />

        {/* Left / Start Side Tactical Search Icon Badge */}
        <div className="relative flex items-center justify-center shrink-0 z-10">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-cyan-500/30 via-blue-600/20 to-indigo-600/30 border border-cyan-400/40 flex items-center justify-center text-cyan-300 shadow-md">
            <Search className="w-4.5 h-4.5 stroke-[2.5]" />
          </div>

          {/* Radar Pulsing Focal Ring */}
          {isFocused && (
            <span className="absolute -inset-1 rounded-2xl bg-cyan-400/30 animate-ping opacity-60 pointer-events-none" />
          )}
        </div>
      </motion.form>
    </div>
  );
};

export default FinderSearch;
