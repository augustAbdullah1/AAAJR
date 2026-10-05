import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Crosshair, CalendarDays, Search, ChevronDown, Sparkles } from 'lucide-react';
import type { Profile, Settings } from '../../../types';
import type { City } from './CityPickerM3Sheet';
import { toArabicNumerals } from '../../../translations';
import { triggerHaptic } from '../../../utils/haptics';

interface HomeTopBarProps {
  selectedCity: City;
  isCustomGps: boolean;
  onOpenCityPicker: () => void;
  onOpenScheduleModal: () => void;
  onOpenProfile?: () => void;
  onOpenSearch?: () => void;
  profile?: Profile;
  settings: Settings;
  formattedDate: {
    dayName: string;
    gregDate: string;
    hijriDate: string;
  };
  isEnglish?: boolean;
}

export const HomeTopBar: React.FC<HomeTopBarProps> = ({
  selectedCity,
  isCustomGps,
  onOpenCityPicker,
  onOpenScheduleModal,
  onOpenProfile,
  onOpenSearch,
  profile,
  settings,
  formattedDate,
  isEnglish = false
}) => {
  const isLuxe = false;
  const isRawdah = false;
  const greeting = profile?.name
    ? (isEnglish ? `Hi, ${profile.name}` : `مرحباً، ${profile.name}`)
    : (isEnglish ? 'Peace & Blessings' : 'السلام عليكم ورحمة الله');

  // Smart Header: Auto-hide when scrolling down, restore when scrolling up
  const [isHeaderHidden, setIsHeaderHidden] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = (e: Event) => {
      // Never hide header if body is scroll locked (when any modal or bottom sheet is active)
      if (typeof document !== 'undefined' && document.body.style.overflow === 'hidden') {
        setIsHeaderHidden(false);
        return;
      }

      const target = (e.target === document ? (document.documentElement || document.body) : e.target) as HTMLElement;
      const currentY = target?.scrollTop ?? window.scrollY ?? 0;
      const delta = currentY - lastScrollY.current;

      if (currentY <= 20) {
        setIsHeaderHidden(false);
      } else if (delta > 12 && currentY > 60) {
        // Only hide if body is NOT locked
        if (document.body.style.overflow !== 'hidden') {
          setIsHeaderHidden(true);
        }
      } else if (delta < -8) {
        setIsHeaderHidden(false);
      }

      lastScrollY.current = currentY;
    };

    const handleRestoreHeader = () => {
      setIsHeaderHidden(false);
    };

    window.addEventListener('scroll', handleScroll, { capture: true, passive: true });
    window.addEventListener('open-quick-actions', handleRestoreHeader);
    window.addEventListener('navigate-to-tab', handleRestoreHeader);

    return () => {
      window.removeEventListener('scroll', handleScroll, { capture: true });
      window.removeEventListener('open-quick-actions', handleRestoreHeader);
      window.removeEventListener('navigate-to-tab', handleRestoreHeader);
    };
  }, []);

  return (
    <motion.header
      initial={false}
      animate={{
        y: isHeaderHidden ? '-100%' : '0%',
        opacity: isHeaderHidden ? 0 : 1,
      }}
      transition={{
        type: 'spring',
        stiffness: 450,
        damping: 35,
        mass: 0.5
      }}
      className={`sticky top-0 z-30 w-full px-3 sm:px-4 pt-[max(env(safe-area-inset-top,0px),8px)] pb-2 transition-all shrink-0 backdrop-blur-2xl border-b ${
        isHeaderHidden ? 'pointer-events-none' : 'pointer-events-auto'
      } bg-[#f8fafd]/90 dark:bg-[#131314]/90 border-slate-200/60 dark:border-white/[0.08] shadow-sm text-slate-900 dark:text-white`}
    >
      <div className="max-w-2xl mx-auto flex items-center justify-between gap-3">
        {/* Left/Start: Search Section Button */}
        <div className="flex items-center gap-2.5 min-w-0 flex-1 text-start">
          <motion.button
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={() => {
              triggerHaptic('light');
              if (onOpenSearch) {
                onOpenSearch();
              } else {
                window.dispatchEvent(new CustomEvent('navigate-to-tab', { detail: 'search' }));
              }
            }}
            className="relative w-9.5 h-9.5 min-w-[38px] min-h-[38px] max-w-[38px] max-h-[38px] rounded-2xl bg-gradient-to-tr from-[#0b57d0]/15 to-[#38bdf8]/20 dark:from-[#004a77]/60 dark:to-[#004a77]/30 hover:from-[#0b57d0]/25 hover:to-[#38bdf8]/30 dark:hover:from-[#004a77]/80 dark:hover:to-[#004a77]/50 border border-[#0b57d0]/30 dark:border-[#a8c7fa]/30 text-[#001d35] dark:text-[#c2e7ff] shrink-0 cursor-pointer shadow-sm flex items-center justify-center transition-all backdrop-blur-md group"
            title={isEnglish ? 'Explore & Search' : 'قسم البحث والاستكشاف'}
          >
            <Search className="w-4.5 h-4.5 text-[#0b57d0] dark:text-[#a8c7fa] group-hover:scale-110 transition-transform" />
          </motion.button>

          <div className="min-w-0 flex-1 flex flex-col items-start justify-center">
            {/* Date Badge (Greeting removed as requested) */}
            {formattedDate.hijriDate && (
              <span className="inline-flex items-center text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#d3e3fd]/80 dark:bg-[#004a77]/60 text-[#041e49] dark:text-[#c2e7ff] border border-[#0b57d0]/25 dark:border-[#a8c7fa]/25 whitespace-nowrap mb-0.5">
                {formattedDate.hijriDate}
              </span>
            )}
            
            {/* Quick City Selector Pill */}
            <button
              type="button"
              onClick={() => {
                setIsHeaderHidden(false);
                triggerHaptic('selection');
                onOpenCityPicker();
              }}
              className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-200/60 hover:bg-slate-200 dark:bg-white/[0.08] dark:hover:bg-white/[0.14] text-[#444746] dark:text-[#c4c7c5] hover:text-[#0b57d0] dark:hover:text-[#a8c7fa] transition-all cursor-pointer group border border-slate-300/40 dark:border-white/[0.08]"
            >
              {isCustomGps ? (
                <Crosshair className="w-3 h-3 text-[#0b57d0] dark:text-[#a8c7fa] shrink-0 animate-pulse" />
              ) : (
                <MapPin className="w-3 h-3 text-[#0b57d0] dark:text-[#a8c7fa] shrink-0" />
              )}
              <span className="font-bold text-[11px] text-[#1f1f1f] dark:text-[#f1f3f7] truncate max-w-[120px] sm:max-w-[190px]">
                {selectedCity.name}
              </span>
              <ChevronDown className="w-2.5 h-2.5 opacity-70 group-hover:translate-y-0.5 transition-transform" />
            </button>
          </div>
        </div>

        {/* Right: Timetable Button */}
        <div className="flex items-center gap-1.5 shrink-0">
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.94 }}
            type="button"
            onClick={() => {
              setIsHeaderHidden(false);
              triggerHaptic('light');
              onOpenScheduleModal();
            }}
            className="px-3 h-8.5 rounded-full bg-[#d3e3fd]/80 hover:bg-[#d3e3fd] dark:bg-[#004a77]/60 dark:hover:bg-[#004a77]/80 text-[#041e49] dark:text-[#c2e7ff] transition-all text-[11.5px] font-black flex items-center gap-1.5 cursor-pointer shadow-xs border border-[#0b57d0]/30 dark:border-[#a8c7fa]/30"
            title={isEnglish ? 'Timetable' : 'جدول مواقيت الصلاة'}
          >
            <CalendarDays className="w-3.5 h-3.5 text-[#0b57d0] dark:text-[#a8c7fa] shrink-0" />
            <span className="whitespace-nowrap">{isEnglish ? 'Timetable' : 'المواقيت'}</span>
          </motion.button>
        </div>
      </div>
    </motion.header>
  );
};

export default HomeTopBar;
