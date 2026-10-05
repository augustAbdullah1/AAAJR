import React from 'react';
import { motion } from 'framer-motion';
import { Sun, Sunrise, Sunset, Moon, Bell, BellOff, SlidersHorizontal } from 'lucide-react';
import type { Settings } from '../../../types';
import { M3_SPRINGS } from '../../../utils/m3Motion';
import { triggerHaptic } from '../../../utils/haptics';

export interface PrayerItemData {
  key: string;
  name: string;
  nameEn: string;
  time: string;
  timeFormatted: string;
  isNext: boolean;
  isActive: boolean;
  isPassed: boolean;
}

interface PrayerTimesM3GridProps {
  prayers: PrayerItemData[];
  notifications: Record<string, boolean>;
  onToggleNotification: (key: string, name: string, e: React.MouseEvent) => void;
  onSelectPrayer: (prayer: PrayerItemData) => void;
  onOpenEditModal: (prayer: PrayerItemData) => void;
  settings: Settings;
  isEnglish?: boolean;
}

const PRAYER_ICONS: Record<string, (isHigh: boolean) => React.ReactNode> = {
  Fajr: (isHigh) => <Sunrise className={`w-4 h-4 ${isHigh ? 'text-indigo-600 dark:text-indigo-300' : 'text-indigo-500 dark:text-indigo-400'}`} />,
  Sunrise: (isHigh) => <Sun className={`w-4 h-4 ${isHigh ? 'text-rose-600 dark:text-rose-300' : 'text-rose-500 dark:text-rose-400'}`} />,
  Dhuhr: (isHigh) => <Sun className={`w-4 h-4 ${isHigh ? 'text-amber-600 dark:text-amber-300' : 'text-amber-500 dark:text-amber-400'}`} />,
  Asr: (isHigh) => <Sun className={`w-4 h-4 ${isHigh ? 'text-orange-600 dark:text-orange-300' : 'text-orange-500 dark:text-orange-400'}`} />,
  Maghrib: (isHigh) => <Sunset className={`w-4 h-4 ${isHigh ? 'text-rose-600 dark:text-rose-300' : 'text-rose-500 dark:text-rose-400'}`} />,
  Isha: (isHigh) => <Moon className={`w-4 h-4 ${isHigh ? 'text-blue-600 dark:text-blue-300' : 'text-blue-500 dark:text-blue-400'}`} />
};

export const PrayerTimesM3Grid: React.FC<PrayerTimesM3GridProps> = ({
  prayers,
  notifications,
  onToggleNotification,
  onSelectPrayer,
  onOpenEditModal,
  settings,
  isEnglish = false
}) => {
  const isLuxe = false;
  const isRawdah = false;

  return (
    <div className="flex-1 flex flex-col min-h-0 w-full">
      {/* 2-Column or 3-Column Expressive Bento Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-2.5 flex-1 min-h-0 auto-rows-fr" dir={isEnglish ? 'ltr' : 'rtl'}>
        {prayers.map((prayer) => {
          const isNotifyActive = notifications[prayer.key] ?? true;
          const isHighlighted = prayer.isNext;
          const isActiveSelected = prayer.isActive && !prayer.isNext;

          return (
            <motion.div
              key={prayer.key}
              whileHover={{ y: -1, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              transition={M3_SPRINGS.expressiveTouch}
              onClick={() => {
                triggerHaptic('selection');
                onSelectPrayer(prayer);
              }}
              className={`relative rounded-[18px] sm:rounded-[20px] p-2.5 sm:p-3 flex flex-col justify-between border transition-all duration-200 cursor-pointer select-none overflow-hidden ${
                isHighlighted
                  ? isRawdah
                    ? 'bg-gradient-to-br from-emerald-950/90 via-[#032b23] to-[#011a14] border-emerald-400/60 shadow-[0_6px_22px_rgba(16,185,129,0.35)] ring-1 ring-emerald-400/50'
                    : isLuxe
                    ? 'bg-gradient-to-br from-amber-950/70 via-[#1c2230] to-emerald-950/60 border-amber-400/60 shadow-[0_6px_20px_rgba(217,119,6,0.35)] ring-1 ring-amber-400/50'
                    : 'bg-[#d3e3fd]/60 dark:bg-[#004a77]/35 border-[#0b57d0]/40 dark:border-[#a8c7fa]/30 shadow-2xs'
                  : isActiveSelected
                    ? isRawdah
                      ? 'bg-[#043329] border-emerald-400/40 shadow-xs'
                      : isLuxe
                      ? 'bg-[#222938] border-amber-500/40 shadow-xs'
                      : 'bg-[#e4ecf7] dark:bg-[#282a33] border-slate-300 dark:border-white/20 shadow-2xs'
                    : isRawdah
                      ? 'bg-gradient-to-br from-[#06332a] via-[#04241d] to-[#011713] border-emerald-500/25 hover:border-emerald-400/50 shadow-2xs'
                      : isLuxe
                      ? 'bg-gradient-to-br from-[#1a1f2c] via-[#141822] to-[#10131b] border-amber-500/20 hover:border-amber-400/40 shadow-2xs'
                      : 'bg-[#f0f4f9] dark:bg-[#1f2026] hover:bg-[#e8edf5] dark:hover:bg-[#25272e] border-slate-200/50 dark:border-white/[0.04] shadow-2xs'
              }`}
            >
              {/* Top Row: Icon Squircle, Name & Notification Button */}
              <div className="flex items-start justify-between gap-1.5 relative z-10">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <div className={`w-8.5 h-8.5 rounded-[12px] flex items-center justify-center shrink-0 border shadow-xs transition-transform ${
                    isHighlighted 
                      ? 'bg-[#0b57d0] text-white dark:bg-[#a8c7fa] dark:text-[#041e49] border-transparent shadow-sm scale-105' 
                      : 'bg-white dark:bg-white/[0.08] border-slate-200/60 dark:border-white/10'
                  }`}>
                    {PRAYER_ICONS[prayer.key] ? PRAYER_ICONS[prayer.key](isHighlighted) : <Sun className="w-4 h-4 text-[#0b57d0]" />}
                  </div>

                  <div className="min-w-0 flex-1 text-start">
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[13.5px] sm:text-[14px] font-black leading-tight tracking-tight ${
                        isHighlighted 
                          ? 'text-[#041e49] dark:text-[#c2e7ff]' 
                          : 'text-[#1f1f1f] dark:text-[#e3e3e3]'
                      }`}>
                        {prayer.name}
                      </span>
                      {isHighlighted && (
                        <span className="w-2 h-2 rounded-full bg-[#0b57d0] dark:bg-[#a8c7fa] animate-pulse shrink-0" />
                      )}
                    </div>
                    <span className={`text-[10.5px] font-black block uppercase tracking-wider mt-0.5 truncate font-sans ${
                      isHighlighted 
                        ? 'text-[#0b57d0] dark:text-[#a8c7fa]' 
                        : 'text-[#5f6368] dark:text-[#9aa0a6]'
                    }`}>
                      {prayer.nameEn}
                    </span>
                  </div>
                </div>

                {/* Bell Toggle Icon */}
                <button
                  type="button"
                  onClick={(e) => {
                    triggerHaptic('light');
                    onToggleNotification(prayer.key, prayer.name, e);
                  }}
                  className={`w-7.5 h-7.5 rounded-full flex items-center justify-center transition-all cursor-pointer shrink-0 active:scale-90 ${
                    isNotifyActive
                      ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 hover:bg-amber-500/30 border border-amber-500/30 shadow-2xs'
                      : 'text-[#747775] dark:text-[#8e918f] hover:bg-black/5 dark:hover:bg-white/10'
                  }`}
                  title={isNotifyActive ? (isEnglish ? 'Notification enabled' : 'التنبيه مفعّل') : (isEnglish ? 'Notification muted' : 'التنبيه صامت')}
                >
                  {isNotifyActive ? <Bell className="w-4 h-4 fill-amber-500/40 text-amber-600 dark:text-amber-400" /> : <BellOff className="w-3.5 h-3.5" />}
                </button>
              </div>

              {/* Bottom Row: Formatted Time & Customization Trigger */}
              <div className="flex items-center justify-between pt-2.5 mt-auto border-t border-slate-200/60 dark:border-white/[0.06] relative z-10" dir="ltr">
                <span className={`text-[16px] sm:text-[17px] font-black font-mono tracking-tight tabular-nums ${
                  isHighlighted 
                    ? 'text-[#0b57d0] dark:text-[#a8c7fa]' 
                    : 'text-[#1f1f1f] dark:text-[#e3e3e3]'
                }`}>
                  {prayer.timeFormatted}
                </span>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerHaptic('light');
                    onOpenEditModal(prayer);
                  }}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[#747775] hover:text-[#1f1f1f] dark:text-[#8e918f] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/[0.10] transition-colors cursor-pointer"
                  title={isEnglish ? 'Adjust time offset' : 'تعديل فارق التوقيت'}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default PrayerTimesM3Grid;
