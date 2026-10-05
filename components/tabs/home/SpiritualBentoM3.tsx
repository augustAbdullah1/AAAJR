import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Heart, Compass, Sparkles, Gift } from 'lucide-react';
import type { Settings } from '../../../types';
import { M3_SPRINGS } from '../../../utils/m3Motion';
import { triggerHaptic } from '../../../utils/haptics';

interface SpiritualBentoM3Props {
  onNavigate: (tab: any) => void;
  settings: Settings;
  isEnglish?: boolean;
}

export const SpiritualBentoM3: React.FC<SpiritualBentoM3Props> = ({
  onNavigate,
  settings,
  isEnglish = false
}) => {
  const isLuxe = false;
  const isRawdah = false;

  const navItems = [
    {
      id: 'quran',
      titleAr: 'المصحف الشريف',
      titleEn: 'Holy Quran',
      subAr: 'تلاوة وتفسير وترتيل',
      subEn: 'Read & Listen',
      icon: <BookOpen className="w-4 h-4 text-emerald-700 dark:text-emerald-300" />,
      colorClasses: isRawdah
        ? 'bg-gradient-to-br from-[#06332a] via-[#04241d] to-[#011713] border-emerald-500/30 hover:border-emerald-400/50 text-emerald-100 shadow-[0_4px_16px_rgba(2,44,34,0.35)]'
        : isLuxe 
        ? 'bg-gradient-to-br from-[#1c2230] via-[#151923] to-[#10131b] border-amber-500/25 hover:border-amber-400/50 text-amber-100 shadow-[0_4px_16px_rgba(0,0,0,0.35)]'
        : 'bg-[#f0f4f9] dark:bg-[#1f2026] hover:bg-[#e4ecf7] dark:hover:bg-[#282a33] border-slate-200/50 dark:border-white/[0.04] text-[#1f1f1f] dark:text-[#e3e3e3]',
      iconContainer: isRawdah
        ? 'bg-gradient-to-tr from-emerald-500/25 to-amber-500/25 text-emerald-300 border border-emerald-500/30'
        : isLuxe
        ? 'bg-gradient-to-tr from-emerald-500/20 to-amber-500/20 text-emerald-300 border border-emerald-500/30'
        : 'bg-emerald-500/15 dark:bg-emerald-400/20 text-emerald-700 dark:text-emerald-300',
      tab: 'quran'
    },
    {
      id: 'duas',
      titleAr: 'الأذكار والأدعية',
      titleEn: 'Duas & Adhkar',
      subAr: 'حصن المسلم اليومي',
      subEn: 'Fortress of Faith',
      icon: <Heart className="w-4 h-4 text-rose-700 dark:text-rose-300" />,
      colorClasses: isRawdah
        ? 'bg-gradient-to-br from-[#06332a] via-[#04241d] to-[#011713] border-emerald-500/30 hover:border-emerald-400/50 text-emerald-100 shadow-[0_4px_16px_rgba(2,44,34,0.35)]'
        : isLuxe
        ? 'bg-gradient-to-br from-[#1c2230] via-[#151923] to-[#10131b] border-amber-500/25 hover:border-amber-400/50 text-amber-100 shadow-[0_4px_16px_rgba(0,0,0,0.35)]'
        : 'bg-[#f0f4f9] dark:bg-[#1f2026] hover:bg-[#e4ecf7] dark:hover:bg-[#282a33] border-slate-200/50 dark:border-white/[0.04] text-[#1f1f1f] dark:text-[#e3e3e3]',
      iconContainer: isRawdah
        ? 'bg-gradient-to-tr from-rose-500/25 to-amber-500/20 text-rose-300 border border-rose-500/30'
        : isLuxe
        ? 'bg-gradient-to-tr from-rose-500/20 to-amber-500/20 text-rose-300 border border-rose-500/30'
        : 'bg-rose-500/15 dark:bg-rose-400/20 text-rose-700 dark:text-rose-300',
      tab: 'duas'
    },
    {
      id: 'qibla',
      titleAr: 'اتجاه القبلة',
      titleEn: 'Qibla Direction',
      subAr: 'بوصلة دقيقة ومباشرة',
      subEn: 'Accurate Compass',
      icon: <Compass className="w-4 h-4 text-[#001d35] dark:text-[#c2e7ff]" />,
      colorClasses: isRawdah
        ? 'bg-gradient-to-br from-[#06332a] via-[#04241d] to-[#011713] border-emerald-500/30 hover:border-emerald-400/50 text-emerald-100 shadow-[0_4px_16px_rgba(2,44,34,0.35)]'
        : isLuxe
        ? 'bg-gradient-to-br from-[#1c2230] via-[#151923] to-[#10131b] border-amber-500/25 hover:border-amber-400/50 text-amber-100 shadow-[0_4px_16px_rgba(0,0,0,0.35)]'
        : 'bg-[#f0f4f9] dark:bg-[#1f2026] hover:bg-[#e4ecf7] dark:hover:bg-[#282a33] border-slate-200/50 dark:border-white/[0.04] text-[#1f1f1f] dark:text-[#e3e3e3]',
      iconContainer: isRawdah
        ? 'bg-gradient-to-tr from-amber-500/25 to-emerald-500/25 text-amber-300 border border-amber-500/30'
        : isLuxe
        ? 'bg-gradient-to-tr from-amber-500/20 to-teal-500/20 text-amber-300 border border-amber-500/30'
        : 'bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff]',
      tab: 'sections'
    },
    {
      id: 'tasbih',
      titleAr: 'السبحة الإلكترونية',
      titleEn: 'Digital Tasbih',
      subAr: 'عداد أذكار وتسبيح',
      subEn: 'Counter & Praises',
      icon: <Sparkles className="w-4 h-4 text-indigo-700 dark:text-indigo-300" />,
      colorClasses: isRawdah
        ? 'bg-gradient-to-br from-[#06332a] via-[#04241d] to-[#011713] border-emerald-500/30 hover:border-emerald-400/50 text-emerald-100 shadow-[0_4px_16px_rgba(2,44,34,0.35)]'
        : isLuxe
        ? 'bg-gradient-to-br from-[#1c2230] via-[#151923] to-[#10131b] border-amber-500/25 hover:border-amber-400/50 text-amber-100 shadow-[0_4px_16px_rgba(0,0,0,0.35)]'
        : 'bg-[#f0f4f9] dark:bg-[#1f2026] hover:bg-[#e4ecf7] dark:hover:bg-[#282a33] border-slate-200/50 dark:border-white/[0.04] text-[#1f1f1f] dark:text-[#e3e3e3]',
      iconContainer: isRawdah
        ? 'bg-gradient-to-tr from-teal-500/25 to-amber-500/20 text-emerald-300 border border-emerald-500/30'
        : isLuxe
        ? 'bg-gradient-to-tr from-indigo-500/20 to-amber-500/20 text-amber-300 border border-amber-500/30'
        : 'bg-indigo-500/15 dark:bg-indigo-400/20 text-indigo-700 dark:text-indigo-300',
      tab: 'tasbih'
    }
  ];

  return (
    <div className="space-y-2">
      {/* Section Label */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-1.5">
          <h3 className="text-[12.5px] sm:text-[13.5px] font-bold text-[#1f1f1f] dark:text-[#e3e3e3]">
            {isEnglish ? 'Spiritual Hub' : 'الواحة والخدمات الإيمانية'}
          </h3>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] font-medium bg-[#d3e3fd]/60 dark:bg-[#004a77]/50 text-[#041e49] dark:text-[#c2e7ff]">
            {isEnglish ? 'Featured' : 'مميز'}
          </span>
        </div>
        <span className="text-[10.5px] text-[#747775] dark:text-[#8e918f] font-normal">
          {isEnglish ? 'Quick access' : 'الوصول السريع للأقسام'}
        </span>
      </div>

      {/* Bento Grid 4 Cards */}
      <div className="grid grid-cols-2 gap-2 sm:gap-2.5" dir={isEnglish ? 'ltr' : 'rtl'}>
        {navItems.map(item => (
          <motion.button
            key={item.id}
            whileHover={{ y: -1, scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            transition={M3_SPRINGS.expressiveTouch}
            type="button"
            onClick={() => {
              triggerHaptic('selection');
              onNavigate(item.tab);
            }}
            className={`p-2.5 sm:p-3 rounded-[20px] border transition-all text-start cursor-pointer flex items-center gap-2 shadow-2xs group ${item.colorClasses}`}
          >
            <div className={`w-8 h-8 rounded-[12px] flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform ${item.iconContainer}`}>
              {item.icon}
            </div>

            <div className="min-w-0 flex-1">
              <div className="text-[12.5px] sm:text-[13px] font-bold leading-tight truncate">
                {isEnglish ? item.titleEn : item.titleAr}
              </div>
              <div className="text-[10px] text-[#747775] dark:text-[#8e918f] mt-0.2 leading-snug font-normal truncate">
                {isEnglish ? item.subEn : item.subAr}
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Floating Spiritual Quick Actions Chips (M3 Assist Chips) */}
      <div className="grid grid-cols-4 gap-1 sm:gap-1.5 pt-0.5" dir={isEnglish ? 'ltr' : 'rtl'}>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          type="button"
          onClick={() => {
            triggerHaptic('light');
            window.dispatchEvent(new CustomEvent('open-cards-studio'));
          }}
          className="py-1.5 px-1.5 rounded-full bg-[#d3e3fd]/60 hover:bg-[#c2e7ff] dark:bg-[#004a77]/40 dark:hover:bg-[#004a77]/70 border border-[#a8c7fa]/40 text-[#041e49] dark:text-[#c2e7ff] text-[10.5px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer shadow-2xs"
        >
          <Sparkles className="w-3 h-3 text-[#0b57d0] dark:text-[#a8c7fa] shrink-0" />
          <span className="whitespace-nowrap truncate">{isEnglish ? 'Cards Studio' : 'استوديو البطاقات'}</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          type="button"
          onClick={() => {
            triggerHaptic('light');
            window.dispatchEvent(new CustomEvent('open-random-ayah'));
          }}
          className="py-1.5 px-1.5 rounded-full bg-[#f0f4f9] hover:bg-[#e4ecf7] dark:bg-[#1f2026] dark:hover:bg-[#282a33] border border-slate-200/50 dark:border-white/[0.04] text-[#1f1f1f] dark:text-[#e3e3e3] text-[10.5px] font-medium flex items-center justify-center gap-1 transition-all cursor-pointer shadow-2xs"
        >
          <BookOpen className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
          <span className="whitespace-nowrap truncate">{isEnglish ? 'Ayah' : 'آية وتدبر'}</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          type="button"
          onClick={() => {
            triggerHaptic('light');
            window.dispatchEvent(new CustomEvent('open-random-dua'));
          }}
          className="py-1.5 px-1.5 rounded-full bg-[#f0f4f9] hover:bg-[#e4ecf7] dark:bg-[#1f2026] dark:hover:bg-[#282a33] border border-slate-200/50 dark:border-white/[0.04] text-[#1f1f1f] dark:text-[#e3e3e3] text-[10.5px] font-medium flex items-center justify-center gap-1 transition-all cursor-pointer shadow-2xs"
        >
          <Heart className="w-3 h-3 text-rose-600 dark:text-rose-400 shrink-0" />
          <span className="whitespace-nowrap truncate">{isEnglish ? 'Dua' : 'دعاء مستجاب'}</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          type="button"
          onClick={() => {
            triggerHaptic('light');
            window.dispatchEvent(new CustomEvent('open-good-deed'));
          }}
          className="py-1.5 px-1.5 rounded-full bg-[#f0f4f9] hover:bg-[#e4ecf7] dark:bg-[#1f2026] dark:hover:bg-[#282a33] border border-slate-200/50 dark:border-white/[0.04] text-[#1f1f1f] dark:text-[#e3e3e3] text-[10.5px] font-medium flex items-center justify-center gap-1 transition-all cursor-pointer shadow-2xs"
        >
          <Gift className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span className="whitespace-nowrap truncate">{isEnglish ? 'Deed' : 'باب خير'}</span>
        </motion.button>
      </div>
    </div>
  );
};

export default SpiritualBentoM3;
