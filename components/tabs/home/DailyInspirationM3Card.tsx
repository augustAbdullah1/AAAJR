import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Copy, Check } from 'lucide-react';
import type { Settings } from '../../../types';
import { M3_SPRINGS } from '../../../utils/m3Motion';

interface DailyInspirationM3CardProps {
  onShowToast: (msg: string) => void;
  settings: Settings;
  isEnglish?: boolean;
}

export const DailyInspirationM3Card: React.FC<DailyInspirationM3CardProps> = ({
  onShowToast,
  settings,
  isEnglish = false
}) => {
  const isLuxe = false;
  const isRawdah = false;
  const [copied, setCopied] = useState(false);

  const quoteText = '« مَنْ قَرَأَ حَرْفًا مِنْ كِتَابِ اللَّهِ فَلَهُ بِهِ حَسَنَةٌ، وَالحَسَنَةُ بِعَشْرِ أَمْثَالِهَا »';
  const sourceText = 'سنن الترمذي - حديث صحيح';

  const handleCopy = () => {
    if ('vibrate' in navigator && settings.vibration !== false) {
      navigator.vibrate(8);
    }
    navigator.clipboard.writeText(`${quoteText} [${sourceText}]`);
    setCopied(true);
    onShowToast(isEnglish ? 'Copied to clipboard' : 'تم نسخ الحديث المبارك');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div 
      layout
      transition={M3_SPRINGS.expressiveSpatial}
      className={`w-full rounded-[24px] sm:rounded-[28px] p-4 transition-all text-start space-y-2.5 border ${
        isRawdah
          ? 'bg-gradient-to-br from-[#06332a] via-[#04241d] to-[#011713] border-emerald-500/30 text-emerald-100 shadow-[0_6px_22px_rgba(2,44,34,0.45)] ring-1 ring-emerald-500/20'
          : isLuxe
          ? 'bg-gradient-to-br from-[#1c2230] via-[#141822] to-[#10131b] border-amber-500/25 text-amber-100 shadow-[0_4px_20px_rgba(0,0,0,0.45)]'
          : 'bg-[#f0f4f9] dark:bg-[#1f2026] border-slate-200/50 dark:border-white/[0.04] shadow-2xs'
      }`} 
      dir={isEnglish ? 'ltr' : 'rtl'}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8.5 h-8.5 rounded-[12px] bg-amber-500/15 dark:bg-amber-400/20 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0 shadow-2xs">
            <Sparkles className="w-4 h-4" />
          </div>
          <h4 className="text-[13.5px] font-bold text-[#1f1f1f] dark:text-[#e3e3e3]">
            {isEnglish ? 'Daily Spiritual Reflection' : 'نفحة إيمانية اليوم'}
          </h4>
        </div>

        <span className="text-[10.5px] font-medium text-amber-800 dark:text-amber-200 bg-amber-500/15 dark:bg-amber-400/20 px-2.5 py-0.5 rounded-full">
          {isEnglish ? 'Prophetic Hadith' : 'حديث شريف'}
        </span>
      </div>

      {/* Quote Body with Clean M3 Surface */}
      <div className="p-3.5 rounded-[18px] bg-white/70 dark:bg-white/[0.03] border border-slate-200/40 dark:border-white/[0.04]">
        <p className="text-[13.5px] sm:text-[14px] font-bold text-[#1f1f1f] dark:text-amber-100/90 leading-relaxed">
          {quoteText}
        </p>
      </div>

      {/* Footer Attribution & Copy Button */}
      <div className="flex items-center justify-between text-[11.5px] text-[#747775] dark:text-[#8e918f] pt-0.5">
        <span className="font-normal">{sourceText}</span>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 text-[#1f1f1f] dark:text-[#e3e3e3] hover:text-[#0b57d0] dark:hover:text-[#a8c7fa] px-2.5 py-1 rounded-full bg-white/80 hover:bg-white dark:bg-white/[0.06] dark:hover:bg-white/[0.12] transition-all cursor-pointer active:scale-95 text-[11px] font-medium shadow-2xs"
          title={isEnglish ? 'Copy Hadith' : 'نسخ الحديث'}
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#0b57d0] dark:text-[#a8c7fa]" />
              <span className="text-[#0b57d0] dark:text-[#a8c7fa] font-semibold">{isEnglish ? 'Copied' : 'تم النسخ'}</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>{isEnglish ? 'Copy' : 'نسخ الحديث'}</span>
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
};

export default DailyInspirationM3Card;
