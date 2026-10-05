import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { triggerHaptic } from '../../utils/haptics';

export interface AppSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  onClear?: () => void;
  onSubmit?: (e?: React.FormEvent) => void;
  isScrolled?: boolean;
  levitate?: boolean;
  themeStyle?: 'main' | 'default' | string;
  size?: 'sm' | 'md' | 'lg';
  trailing?: React.ReactNode;
  leading?: React.ReactNode;
  resultCount?: number;
  autoFocus?: boolean;
  className?: string;
  disabled?: boolean;
  dir?: 'rtl' | 'ltr' | 'auto';
  id?: string;
}

export const AppSearchBar: React.FC<AppSearchBarProps> = ({
  value,
  onChange,
  placeholder = 'ابحث هنا...',
  onClear,
  onSubmit,
  size = 'md',
  trailing,
  leading,
  resultCount,
  autoFocus = false,
  className = '',
  disabled = false,
  dir,
  id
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

  const heightClass = size === 'sm' ? 'h-[46px]' : size === 'lg' ? 'h-[56px]' : 'h-[50px]';

  return (
    <div className={`uiverse-search-container relative w-full select-none ${className}`}>
      <motion.form
        onSubmit={handleSubmit}
        animate={{
          scale: isFocused ? 1.01 : 1,
        }}
        transition={{ type: 'spring', stiffness: 450, damping: 28 }}
        className={`uiverse-search-mainbox relative flex items-center justify-between w-full rounded-[160px] transition-all duration-300 backdrop-blur-2xl border ${heightClass} ${
          isFocused 
            ? 'bg-[#000000] border-blue-500/80 dark:border-blue-400/80 shadow-[0_12px_32px_rgba(0,0,0,0.6)] ring-2 ring-blue-500/30' 
            : 'bg-[#12131a] dark:bg-[#000000] border-white/20 dark:border-white/25 shadow-[0_8px_24px_rgba(0,0,0,0.4)] hover:border-white/40'
        } px-4`}
        onClick={() => inputRef.current?.focus()}
      >
        {/* Specular top rim flare highlight */}
        <div className="absolute top-0 inset-x-8 h-[1px] bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none rounded-full" />

        {/* Trailing Slot or Clear Action & Result Count */}
        <div className="flex items-center gap-2 shrink-0 z-10">
          <AnimatePresence mode="wait">
            {value ? (
              <motion.button
                key="clear-button"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                type="button"
                onClick={handleClear}
                className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-all cursor-pointer active:scale-90"
                title="مسح البحث"
              >
                <X className="w-4 h-4 stroke-[2.5]" />
              </motion.button>
            ) : null}
          </AnimatePresence>

          {typeof resultCount === 'number' && value && (
            <span className="inline-flex items-center justify-center px-2.5 py-0.5 text-[11px] font-mono font-black text-cyan-200 bg-cyan-500/20 border border-cyan-400/30 rounded-full shrink-0">
              {resultCount}
            </span>
          )}

          {trailing && <div className="shrink-0 flex items-center">{trailing}</div>}
        </div>

        {/* Search Input Field */}
        <input
          ref={inputRef}
          id={id}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => {
            setIsFocused(true);
            triggerHaptic('light');
          }}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          disabled={disabled}
          autoFocus={autoFocus}
          dir={dir}
          className="uiverse-search-input flex-1 bg-transparent font-sans text-white placeholder-white/70 text-[14px] sm:text-[15px] font-medium outline-none border-none px-2 transition-all"
        />

        {/* Search Icon or Leading Element */}
        <div className="uiverse-search-icon-container shrink-0 flex items-center justify-center z-10">
          {leading ? (
            leading
          ) : (
            <Search className="uiverse-search-icon w-5 h-5 text-white transition-transform duration-300" />
          )}
        </div>
      </motion.form>
    </div>
  );
};

export default AppSearchBar;
