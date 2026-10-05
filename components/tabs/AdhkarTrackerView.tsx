import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldCheck,
  Sun,
  Moon,
  Sparkles,
  Flame,
  ArrowRight,
  Check,
  RotateCcw,
  BookOpen,
  Heart,
  Award,
  ChevronLeft,
  ChevronRight,
  Plus,
  Minus
} from 'lucide-react';
import { Tab } from '../../types';
import { toArabicNumerals, useNumberFormatter } from '../../translations';
import { M3_SPRINGS } from '../../utils/m3Motion';
import confetti from 'canvas-confetti';

interface AdhkarTrackerViewProps {
  onBack: () => void;
  onNavigate?: (tab: Tab) => void;
  isEnglish?: boolean;
}

interface AdhkarDayRecord {
  date: string;
  morning: boolean;
  evening: boolean;
  afterPrayer: boolean;
  sleep: boolean;
  wakeup: boolean;
  istighfarCount: number;
  salawatCount: number;
}

const ADHKAR_CATEGORIES = [
  {
    id: 'morning',
    name: 'أذكار الصباح',
    nameEn: 'Morning Adhkar',
    time: 'من طلوع الفجر حتى الشروق أو الضحى',
    icon: Sun,
    accent: '#f59e0b',
    duaCategory: 1
  },
  {
    id: 'evening',
    name: 'أذكار المساء',
    nameEn: 'Evening Adhkar',
    time: 'من بعد العصر حتى غروب الشمس أو الليل',
    icon: Moon,
    accent: '#3b82f6',
    duaCategory: 2
  },
  {
    id: 'afterPrayer',
    name: 'أذكار بعد الصلاة',
    nameEn: 'Post-Prayer Adhkar',
    time: 'دبر كل صلاة مكتوبة (الاستغفار والتسبيح)',
    icon: ShieldCheck,
    accent: '#10b981',
    duaCategory: 3
  },
  {
    id: 'sleep',
    name: 'أذكار النوم',
    nameEn: 'Before Sleep Adhkar',
    time: 'آية الكرسي، المعوذات، وباسمك ربي',
    icon: Moon,
    accent: '#8b5cf6',
    duaCategory: 4
  },
  {
    id: 'wakeup',
    name: 'أذكار الاستيقاظ',
    nameEn: 'Waking Up Adhkar',
    time: 'الحمد لله الذي أحيانا بعد ما أماتنا',
    icon: Sparkles,
    accent: '#06b6d4',
    duaCategory: 5
  }
] as const;

export const AdhkarTrackerView: React.FC<AdhkarTrackerViewProps> = ({
  onBack,
  onNavigate,
  isEnglish = false
}) => {
  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [toast, setToast] = useState<string | null>(null);

  const [records, setRecords] = useState<Record<string, AdhkarDayRecord>>(() => {
    try {
      const saved = localStorage.getItem('ajar_adhkar_tracker_records_v2');
      if (saved) return JSON.parse(saved);
      const old = localStorage.getItem('ajar_adhkar_tracker_records');
      if (old) return JSON.parse(old);
    } catch (e) {
      console.error(e);
    }
    return {};
  });

  useEffect(() => {
    try {
      localStorage.setItem('ajar_adhkar_tracker_records_v2', JSON.stringify(records));
    } catch (e) {
      console.error(e);
    }
  }, [records]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const currentRecord: AdhkarDayRecord = records[selectedDate] || {
    date: selectedDate,
    morning: false,
    evening: false,
    afterPrayer: false,
    sleep: false,
    wakeup: false,
    istighfarCount: 0,
    salawatCount: 0
  };

  const toggleCategory = (id: 'morning' | 'evening' | 'afterPrayer' | 'sleep' | 'wakeup') => {
    if ('vibrate' in navigator) navigator.vibrate(10);
    const wasChecked = currentRecord[id];

    if (!wasChecked) {
      confetti({
        particleCount: 30,
        spread: 40,
        origin: { y: 0.8 }
      });
      showToast(isEnglish ? 'Adhkar completed! ✨' : 'تقبل الله منك! تم إنجاز هذا الورد 🌟');
    }

    setRecords(prev => {
      const day = prev[selectedDate] || {
        date: selectedDate,
        morning: false,
        evening: false,
        afterPrayer: false,
        sleep: false,
        wakeup: false,
        istighfarCount: 0,
        salawatCount: 0
      };
      return {
        ...prev,
        [selectedDate]: {
          ...day,
          [id]: !day[id]
        }
      };
    });
  };

  const incrementCount = (type: 'istighfarCount' | 'salawatCount', delta: number) => {
    if ('vibrate' in navigator) navigator.vibrate(8);
    setRecords(prev => {
      const day = prev[selectedDate] || {
        date: selectedDate,
        morning: false,
        evening: false,
        afterPrayer: false,
        sleep: false,
        wakeup: false,
        istighfarCount: 0,
        salawatCount: 0
      };
      const newCount = Math.max(0, (day[type] || 0) + delta);
      return {
        ...prev,
        [selectedDate]: {
          ...day,
          [type]: newCount
        }
      };
    });
  };

  const completedCount = useMemo(() => {
    let count = 0;
    if (currentRecord.morning) count++;
    if (currentRecord.evening) count++;
    if (currentRecord.afterPrayer) count++;
    if (currentRecord.sleep) count++;
    if (currentRecord.wakeup) count++;
    return count;
  }, [currentRecord]);

  const progressPercent = Math.round((completedCount / ADHKAR_CATEGORIES.length) * 100);

  // Calendar dates (7 days window)
  const calendarDays = useMemo(() => {
    const days = [];
    const base = new Date(selectedDate);
    for (let i = -3; i <= 3; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      const iso = d.toISOString().split('T')[0];
      const dayName = isEnglish 
        ? d.toLocaleDateString('en-US', { weekday: 'short' })
        : d.toLocaleDateString('ar-SA', { weekday: 'short' });
      const dayNum = d.getDate();
      days.push({ iso, dayName, dayNum, isToday: iso === todayStr });
    }
    return days;
  }, [selectedDate, todayStr, isEnglish]);

  return (
    <div 
      className="flex flex-col min-h-screen pb-36 pt-2 px-3.5 sm:px-6 max-w-3xl mx-auto w-full select-none bg-[#f8fafd] dark:bg-[#131314] text-[#1f1f1f] dark:text-[#e3e3e3] font-sans transition-colors relative"
      dir={isEnglish ? 'ltr' : 'rtl'}
    >
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.95 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-[300] bg-[#1f1f1f]/95 dark:bg-white/95 text-white dark:text-[#1f1f1f] px-4 py-2 rounded-full shadow-2xl text-xs font-bold flex items-center gap-2 border border-white/20 dark:border-black/10 backdrop-blur-md"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 🌟 1. TOP APP BAR */}
      <header className="w-full flex items-center justify-between gap-3 pt-2 pb-2">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-full flex items-center justify-center bg-[#f0f4f9] hover:bg-[#e4ecf7] dark:bg-[#1e1f24] dark:hover:bg-[#282a33] text-[#444746] dark:text-[#c4c7c5] transition-colors cursor-pointer active:scale-95 border border-slate-200/60 dark:border-white/[0.04] shadow-2xs"
            aria-label="Back"
          >
            <ArrowRight className="w-4 h-4 rtl:rotate-0 ltr:rotate-180" />
          </button>
          
          <div className="flex flex-col text-start">
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1f1f1f] dark:text-[#e3e3e3]">
                {isEnglish ? 'Daily Adhkar Tracker' : 'سجل تتبع الأذكار والأوراد'}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff]">
                {toArabicNumerals(completedCount)} / {toArabicNumerals(ADHKAR_CATEGORIES.length)}
              </span>
            </div>
            <p className="text-xs font-medium text-[#747775] dark:text-[#8e918f] mt-0.5">
              {isEnglish ? 'Daily morning, evening, post-prayer & sleep adhkar' : 'متابعة أذكار الصباح والمساء والسنن النبوية اليومية'}
            </p>
          </div>
        </div>

        {selectedDate !== todayStr && (
          <button
            onClick={() => setSelectedDate(todayStr)}
            className="h-9 px-3.5 rounded-full bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] text-xs font-bold transition-all cursor-pointer shadow-2xs"
          >
            {isEnglish ? 'Today' : 'اليوم'}
          </button>
        )}
      </header>

      {/* 🌟 2. CALENDAR STRIP */}
      <div className="flex items-center justify-between gap-1.5 p-2 rounded-[24px] bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.04] my-2">
        {calendarDays.map((d) => {
          const isSelected = d.iso === selectedDate;
          const dayRecord = records[d.iso];
          const isFull = dayRecord && dayRecord.morning && dayRecord.evening;

          return (
            <button
              key={d.iso}
              onClick={() => setSelectedDate(d.iso)}
              className={`flex-1 py-2 px-1 rounded-[18px] flex flex-col items-center justify-center transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] shadow-md scale-105'
                  : 'hover:bg-black/5 dark:hover:bg-white/5 text-[#444746] dark:text-[#c4c7c5]'
              }`}
            >
              <span className="text-[10px] font-bold opacity-80">{d.dayName}</span>
              <span className="text-sm font-black mt-0.5">{toArabicNumerals(d.dayNum)}</span>
              {isFull && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1" />
              )}
            </button>
          );
        })}
      </div>

      {/* 🌟 3. PROGRESS HERO CARD */}
      <div className="p-5 rounded-[28px] bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.05] shadow-2xs space-y-3 mt-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#0b57d0] dark:text-[#a8c7fa]" />
            <span className="text-xs font-bold text-[#1f1f1f] dark:text-[#e3e3e3]">
              {isEnglish ? 'Adhkar Completion Today' : 'نسبة إنجاز أذكار اليوم'}
            </span>
          </div>
          <span className="text-xs font-bold text-[#0b57d0] dark:text-[#a8c7fa]">
            {toArabicNumerals(progressPercent)}%
          </span>
        </div>

        <div className="w-full h-3 bg-slate-200 dark:bg-zinc-800 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={M3_SPRINGS.expressiveSpatial}
            className={`h-full rounded-full ${
              progressPercent >= 100
                ? 'bg-emerald-500'
                : 'bg-[#0b57d0] dark:bg-[#a8c7fa]'
            }`}
          />
        </div>
      </div>

      {/* 🌟 4. ADHKAR CATEGORIES LIST */}
      <div className="space-y-3 mt-4">
        <h3 className="text-sm font-bold text-[#747775] dark:text-[#8e918f] text-start px-1">
          {isEnglish ? 'Core Daily Adhkar' : 'الأذكار اليومية الأساسية'}
        </h3>

        {ADHKAR_CATEGORIES.map(cat => {
          const isDone = !!currentRecord[cat.id as keyof AdhkarDayRecord];
          const Icon = cat.icon;

          return (
            <div
              key={cat.id}
              className={`p-4 rounded-[24px] border transition-all flex items-center justify-between gap-3 ${
                isDone
                  ? 'bg-[#e8f5e9] dark:bg-[#0b2912]/30 border-[#c8e6c9] dark:border-[#1b5e20]/40 shadow-2xs'
                  : 'bg-[#f0f4f9] dark:bg-[#1e1f24] hover:bg-[#e4ecf7] dark:hover:bg-[#282a33] border-slate-200/60 dark:border-white/[0.05] shadow-2xs'
              }`}
            >
              <div className="flex items-center gap-3 text-start">
                <div 
                  className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${cat.accent}20`, color: cat.accent }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-[#1f1f1f] dark:text-[#e3e3e3]">
                    {isEnglish ? cat.nameEn : cat.name}
                  </h4>
                  <p className="text-[11px] text-[#747775] dark:text-[#8e918f]">
                    {cat.time}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleCategory(cat.id as any)}
                  className={`h-9 px-4 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs active:scale-95 ${
                    isDone
                      ? 'bg-[#10b981] text-white'
                      : 'bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49]'
                  }`}
                >
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                  <span>{isDone ? (isEnglish ? 'Done' : 'أُنجز') : (isEnglish ? 'Mark Done' : 'تسجيل')}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* 🌟 5. QUICK DHIKR & ISTIGHFAR COUNTERS */}
      <div className="space-y-3 mt-6">
        <h3 className="text-sm font-bold text-[#747775] dark:text-[#8e918f] text-start px-1">
          {isEnglish ? 'Istighfar & Salawat Counters' : 'أوراد الاستغفار والصلاة على النبي ﷺ'}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Istighfar */}
          <div className="p-4 rounded-[24px] bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.05] shadow-2xs space-y-3 text-start">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                {isEnglish ? 'Istighfar (Seeking Forgiveness)' : 'سيد الاستغفار والاستغفار اليومي'}
              </span>
              <span className="text-lg font-black text-[#1f1f1f] dark:text-[#e3e3e3]">
                {toArabicNumerals(currentRecord.istighfarCount || 0)}
              </span>
            </div>

            <div className="flex items-center gap-1.5 pt-1">
              {[+1, +10, +33, +100].map(val => (
                <button
                  key={val}
                  type="button"
                  onClick={() => incrementCount('istighfarCount', val)}
                  className="flex-1 py-1.5 rounded-xl bg-white dark:bg-[#131314] hover:bg-slate-50 dark:hover:bg-[#1e1f24] text-xs font-bold border border-slate-200/60 dark:border-white/[0.06] cursor-pointer shadow-2xs active:scale-95"
                >
                  +{toArabicNumerals(val)}
                </button>
              ))}
            </div>
          </div>

          {/* Salawat */}
          <div className="p-4 rounded-[24px] bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.05] shadow-2xs space-y-3 text-start">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#0b57d0] dark:text-[#a8c7fa]">
                {isEnglish ? 'Salawat on the Prophet ﷺ' : 'الصلاة والسلام على رسول الله ﷺ'}
              </span>
              <span className="text-lg font-black text-[#1f1f1f] dark:text-[#e3e3e3]">
                {toArabicNumerals(currentRecord.salawatCount || 0)}
              </span>
            </div>

            <div className="flex items-center gap-1.5 pt-1">
              {[+1, +10, +33, +100].map(val => (
                <button
                  key={val}
                  type="button"
                  onClick={() => incrementCount('salawatCount', val)}
                  className="flex-1 py-1.5 rounded-xl bg-white dark:bg-[#131314] hover:bg-slate-50 dark:hover:bg-[#1e1f24] text-xs font-bold border border-slate-200/60 dark:border-white/[0.06] cursor-pointer shadow-2xs active:scale-95"
                >
                  +{toArabicNumerals(val)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdhkarTrackerView;
