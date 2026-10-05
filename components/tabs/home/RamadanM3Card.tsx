import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Moon } from 'lucide-react';
import { toArabicNumerals } from '../../../translations';
import { M3_SPRINGS } from '../../../utils/m3Motion';

interface RamadanM3CardProps {
  formatNumber: (n: any) => string;
  isEnglish?: boolean;
}

export const RamadanM3Card: React.FC<RamadanM3CardProps> = ({ formatNumber, isEnglish = false }) => {
  const [timeLeft, setTimeLeft] = useState<{ days: number; hours: number; minutes: number; seconds: number }>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });
  const [targetDate, setTargetDate] = useState<Date | null>(null);

  useEffect(() => {
    const fetchHijriDate = async () => {
      try {
        const now = new Date();
        const d = String(now.getDate()).padStart(2, '0');
        const m = String(now.getMonth() + 1).padStart(2, '0');
        const y = now.getFullYear();
        const res = await fetch(`https://api.aladhan.com/v1/gToH/${d}-${m}-${y}`);
        if (res.ok) {
          const data = await res.json();
          if (data?.data?.hijri) {
            const h = data.data.hijri;
            const currentHijriMonth = parseInt(h.month.number, 10);
            const currentHijriYear = parseInt(h.year, 10);
            const targetYear = currentHijriMonth >= 9 ? currentHijriYear + 1 : currentHijriYear;

            const rRes = await fetch(`https://api.aladhan.com/v1/hToG/01-09-${targetYear}`);
            if (rRes.ok) {
              const rData = await rRes.json();
              if (rData?.data?.gregorian) {
                const g = rData.data.gregorian;
                const tDate = new Date(`${g.year}-${String(g.month.number).padStart(2, '0')}-${String(g.day).padStart(2, '0')}T00:00:00`);
                setTargetDate(tDate);
              }
            }
          }
        }
      } catch (err) {
        console.warn('Ramadan calculation API fallback:', err);
        setTargetDate(new Date('2027-02-08T00:00:00'));
      }
    };

    fetchHijriDate();
  }, []);

  useEffect(() => {
    if (!targetDate) return;
    const updateTimer = () => {
      const now = new Date();
      const diff = targetDate.getTime() - now.getTime();
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      } else {
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft({ days, hours, minutes, seconds });
      }
    };

    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  return (
    <motion.div 
      layout
      transition={M3_SPRINGS.expressiveSpatial}
      className="w-full rounded-[24px] sm:rounded-[28px] bg-[#f0f4f9] dark:bg-[#1f2026] border border-slate-200/50 dark:border-white/[0.04] p-4 shadow-2xs text-start relative overflow-hidden" 
      dir={isEnglish ? 'ltr' : 'rtl'}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3 border-b border-slate-200/50 dark:border-white/[0.04] pb-2.5 relative z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[12px] bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff] flex items-center justify-center shrink-0 shadow-2xs">
            <Moon className="w-4.5 h-4.5 fill-current" />
          </div>
          <div>
            <h4 className="text-[13.5px] sm:text-[14px] font-bold text-[#1f1f1f] dark:text-[#e3e3e3] leading-tight">
              {isEnglish ? 'Ramadan Mubarak Countdown 🌙' : 'العد التنازلي لشهر رمضان المبارك 🌙'}
            </h4>
            <p className="text-[11px] text-[#747775] dark:text-[#8e918f] font-normal mt-0.5">
              {isEnglish ? 'Astronomical calculations via Umm Al-Qura' : 'حساب فلكي دقيق وفق تقويم أم القرى'}
            </p>
          </div>
        </div>

        <span className="text-[10.5px] font-medium bg-[#d3e3fd]/60 dark:bg-[#004a77]/50 text-[#041e49] dark:text-[#c2e7ff] px-2.5 py-0.5 rounded-full shrink-0">
          {isEnglish ? 'Holy Month' : 'رمضان المعظم'}
        </span>
      </div>

      {/* 4-Unit M3 Expressive Tonal Counter Grid */}
      <div className="grid grid-cols-4 gap-2 sm:gap-2.5 relative z-10" dir="ltr">
        {[
          { label: isEnglish ? 'Days' : 'يوم', val: timeLeft.days },
          { label: isEnglish ? 'Hours' : 'ساعة', val: timeLeft.hours },
          { label: isEnglish ? 'Mins' : 'دقيقة', val: timeLeft.minutes },
          { label: isEnglish ? 'Secs' : 'ثانية', val: timeLeft.seconds },
        ].map((item, idx) => (
          <div
            key={idx}
            className="flex flex-col items-center justify-center p-2 rounded-[16px] bg-white/70 dark:bg-white/[0.04] border border-slate-200/50 dark:border-white/[0.04] shadow-2xs"
          >
            <span className="text-base sm:text-xl font-bold font-mono text-[#0b57d0] dark:text-[#a8c7fa] tracking-tight">
              {formatNumber(String(item.val).padStart(2, '0'))}
            </span>
            <span className="text-[10.5px] font-medium text-[#747775] dark:text-[#8e918f] mt-0.5">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

export default RamadanM3Card;
