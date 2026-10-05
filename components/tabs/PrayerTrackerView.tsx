import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  Clock,
  Calendar,
  Trophy,
  Flame,
  ArrowRight,
  RotateCcw,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
  Moon,
  Star,
  Check,
  Award,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Building2
} from 'lucide-react';
import { Tab } from '../../types';
import { toArabicNumerals, useNumberFormatter } from '../../translations';
import { M3_SPRINGS } from '../../utils/m3Motion';
import confetti from 'canvas-confetti';

interface PrayerTrackerViewProps {
  onBack: () => void;
  onNavigate?: (tab: Tab) => void;
  isEnglish?: boolean;
}

type PrayerStatus = 'mosque' | 'ontime' | 'late' | 'missed' | 'none';

interface DayPrayerRecord {
  date: string; // YYYY-MM-DD
  fajr: PrayerStatus;
  dhuhr: PrayerStatus;
  asr: PrayerStatus;
  maghrib: PrayerStatus;
  isha: PrayerStatus;
  sunnahFajr?: boolean;
  doha?: boolean;
  sunnahDhuhr?: boolean;
  sunnahMaghrib?: boolean;
  sunnahIsha?: boolean;
  qiyam?: boolean;
}

const PRAYERS_LIST = [
  { id: 'fajr', name: 'الفجر', nameEn: 'Fajr', icon: Sunrise, rakat: 2, sunnahDesc: 'ركعتا الفجر خير من الدنيا وما فيها' },
  { id: 'dhuhr', name: 'الظهر', nameEn: 'Dhuhr', icon: Sun, rakat: 4, sunnahDesc: '٤ ركعات قبلها وركعتان بعدها' },
  { id: 'asr', name: 'العصر', nameEn: 'Asr', icon: Sun, rakat: 4, sunnahDesc: '٤ ركعات قبلها مستحبة' },
  { id: 'maghrib', name: 'المغرب', nameEn: 'Maghrib', icon: Sunset, rakat: 3, sunnahDesc: 'ركعتان بعدها سنة مؤكدة' },
  { id: 'isha', name: 'العشاء', nameEn: 'Isha', icon: Moon, rakat: 4, sunnahDesc: 'ركعتان بعدها + صلاة الوتر' },
] as const;

const SUNNAH_LIST = [
  { id: 'sunnahFajr', label: 'سنة الفجر', labelEn: 'Fajr Sunnah (2)', desc: 'ركعتان قبل الفريضة' },
  { id: 'doha', label: 'صلاة الضحى', labelEn: 'Duha Prayer', desc: 'ركعتان إلى ٨ ركعات' },
  { id: 'sunnahDhuhr', label: 'سنن الظهر', labelEn: 'Dhuhr Sunnah (4+2)', desc: '٤ قبلها و٢ بعدها' },
  { id: 'sunnahMaghrib', label: 'سنة المغرب', labelEn: 'Maghrib Sunnah (2)', desc: 'ركعتان بعد المغرب' },
  { id: 'sunnahIsha', label: 'سنة العشاء والوتر', labelEn: 'Isha Sunnah & Witr', desc: 'ركعتان والوتر' },
  { id: 'qiyam', label: 'قيام الليل', labelEn: 'Qiyam Al-Layl', desc: 'شرف المؤمن صلاته بالليل' },
] as const;

export const PrayerTrackerView: React.FC<PrayerTrackerViewProps> = ({
  onBack,
  onNavigate,
  isEnglish = false
}) => {
  const todayStr = useMemo(() => {
    const d = new Date();
    return d.toISOString().split('T')[0];
  }, []);

  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [toast, setToast] = useState<string | null>(null);

  const [records, setRecords] = useState<Record<string, DayPrayerRecord>>(() => {
    try {
      const saved = localStorage.getItem('ajar_prayer_tracker_records_v2');
      if (saved) return JSON.parse(saved);
      // Fallback from old key if exists
      const old = localStorage.getItem('ajar_prayer_tracker_records');
      if (old) return JSON.parse(old);
    } catch (e) {
      console.error(e);
    }
    return {};
  });

  useEffect(() => {
    try {
      localStorage.setItem('ajar_prayer_tracker_records_v2', JSON.stringify(records));
    } catch (e) {
      console.error(e);
    }
  }, [records]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const currentRecord: DayPrayerRecord = records[selectedDate] || {
    date: selectedDate,
    fajr: 'none',
    dhuhr: 'none',
    asr: 'none',
    maghrib: 'none',
    isha: 'none',
    sunnahFajr: false,
    doha: false,
    sunnahDhuhr: false,
    sunnahMaghrib: false,
    sunnahIsha: false,
    qiyam: false
  };

  // Status handler
  const setPrayerStatus = (prayerId: keyof DayPrayerRecord, status: PrayerStatus) => {
    if ('vibrate' in navigator) navigator.vibrate(10);
    setRecords(prev => {
      const day = prev[selectedDate] || {
        date: selectedDate,
        fajr: 'none',
        dhuhr: 'none',
        asr: 'none',
        maghrib: 'none',
        isha: 'none'
      };

      const updated = {
        ...day,
        [prayerId]: day[prayerId] === status ? 'none' : status
      };

      return {
        ...prev,
        [selectedDate]: updated
      };
    });
  };

  const toggleSunnah = (sunnahKey: keyof DayPrayerRecord) => {
    if ('vibrate' in navigator) navigator.vibrate(10);
    setRecords(prev => {
      const day = prev[selectedDate] || {
        date: selectedDate,
        fajr: 'none',
        dhuhr: 'none',
        asr: 'none',
        maghrib: 'none',
        isha: 'none'
      };

      const updated = {
        ...day,
        [sunnahKey]: !day[sunnahKey]
      };

      return {
        ...prev,
        [selectedDate]: updated
      };
    });
  };

  // Daily Score calculations
  const prayersDone = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].filter(p => {
    const s = currentRecord[p as keyof DayPrayerRecord] as PrayerStatus;
    return s === 'mosque' || s === 'ontime' || s === 'late';
  }).length;

  const sunnahsDone = SUNNAH_LIST.filter(s => !!currentRecord[s.id as keyof DayPrayerRecord]).length;
  const totalScorePercent = Math.round(((prayersDone * 20) + (sunnahsDone * 5)));
  const progressPercent = Math.min(totalScorePercent, 100);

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
                {isEnglish ? 'Prayer Tracker & Sunnahs' : 'سجل تتبع الصلوات والسنن'}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff]">
                {toArabicNumerals(prayersDone)} / {toArabicNumerals(5)}
              </span>
            </div>
            <p className="text-xs font-medium text-[#747775] dark:text-[#8e918f] mt-0.5">
              {isEnglish ? 'حافظ على صلاتك في وقتها وسننها الراتبة' : 'حافظ على صلواتك في أوقاتها وسننها الراتبة وأجرها العظيم'}
            </p>
          </div>
        </div>

        {/* Today quick return button */}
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
          const isFull = dayRecord && ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'].every(p => {
            const s = dayRecord[p as keyof DayPrayerRecord];
            return s === 'mosque' || s === 'ontime';
          });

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
            <Trophy className="w-5 h-5 text-amber-500" />
            <span className="text-xs font-bold text-[#1f1f1f] dark:text-[#e3e3e3]">
              {isEnglish ? 'Daily Completion Score' : 'مستوى الإنجاز اليومي'}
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
                : progressPercent >= 60
                ? 'bg-[#0b57d0] dark:bg-[#a8c7fa]'
                : 'bg-amber-500'
            }`}
          />
        </div>
      </div>

      {/* 🌟 4. FIVE DAILY PRAYERS LIST */}
      <div className="space-y-3 mt-4">
        <h3 className="text-sm font-bold text-[#747775] dark:text-[#8e918f] text-start px-1">
          {isEnglish ? 'Obligatory Prayers (Fard)' : 'الصلوات المفروضة الخمس'}
        </h3>

        {PRAYERS_LIST.map((prayer) => {
          const Icon = prayer.icon;
          const status = (currentRecord[prayer.id as keyof DayPrayerRecord] as PrayerStatus) || 'none';

          return (
            <div
              key={prayer.id}
              className="p-4 rounded-[24px] bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.05] shadow-2xs space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-[#0b57d0]/10 text-[#0b57d0] dark:text-[#a8c7fa] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="text-start">
                    <h4 className="text-base font-bold text-[#1f1f1f] dark:text-[#e3e3e3]">
                      {isEnglish ? prayer.nameEn : prayer.name}
                    </h4>
                    <p className="text-[11px] text-[#747775] dark:text-[#8e918f]">
                      {prayer.rakat} {isEnglish ? 'Rakats' : 'ركعات'} • {prayer.sunnahDesc}
                    </p>
                  </div>
                </div>

                {status !== 'none' && (
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    status === 'mosque'
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                      : status === 'ontime'
                      ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400'
                      : status === 'late'
                      ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                      : 'bg-red-500/15 text-red-600 dark:text-red-400'
                  }`}>
                    {status === 'mosque' && (isEnglish ? '🕌 In Mosque' : '🕌 في المسجد')}
                    {status === 'ontime' && (isEnglish ? '⏰ On Time' : '⏰ في وقتها')}
                    {status === 'late' && (isEnglish ? '⏳ Late' : '⏳ قضاء/تأخير')}
                    {status === 'missed' && (isEnglish ? '❌ Missed' : '❌ فاتتني')}
                  </span>
                )}
              </div>

              {/* Status Action Buttons */}
              <div className="grid grid-cols-4 gap-2 pt-1 border-t border-slate-200/50 dark:border-white/[0.04]">
                <button
                  onClick={() => setPrayerStatus(prayer.id as keyof DayPrayerRecord, 'mosque')}
                  className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1 border ${
                    status === 'mosque'
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                      : 'bg-white dark:bg-[#131314] text-[#444746] dark:text-[#c4c7c5] border-slate-200/60 dark:border-white/[0.06] hover:bg-slate-50'
                  }`}
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>{isEnglish ? 'Mosque' : 'مسجد'}</span>
                </button>

                <button
                  onClick={() => setPrayerStatus(prayer.id as keyof DayPrayerRecord, 'ontime')}
                  className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1 border ${
                    status === 'ontime'
                      ? 'bg-[#0b57d0] text-white border-[#0b57d0] shadow-2xs'
                      : 'bg-white dark:bg-[#131314] text-[#444746] dark:text-[#c4c7c5] border-slate-200/60 dark:border-white/[0.06] hover:bg-slate-50'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>{isEnglish ? 'On Time' : 'بوقتها'}</span>
                </button>

                <button
                  onClick={() => setPrayerStatus(prayer.id as keyof DayPrayerRecord, 'late')}
                  className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1 border ${
                    status === 'late'
                      ? 'bg-amber-600 text-white border-amber-600 shadow-2xs'
                      : 'bg-white dark:bg-[#131314] text-[#444746] dark:text-[#c4c7c5] border-slate-200/60 dark:border-white/[0.06] hover:bg-slate-50'
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isEnglish ? 'Late' : 'متأخر'}</span>
                </button>

                <button
                  onClick={() => setPrayerStatus(prayer.id as keyof DayPrayerRecord, 'missed')}
                  className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1 border ${
                    status === 'missed'
                      ? 'bg-red-600 text-white border-red-600 shadow-2xs'
                      : 'bg-white dark:bg-[#131314] text-[#444746] dark:text-[#c4c7c5] border-slate-200/60 dark:border-white/[0.06] hover:bg-slate-50'
                  }`}
                >
                  <span>{isEnglish ? 'Missed' : 'فاتتني'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* 🌟 5. SUNNAH & NAWAFIL CHECKLIST */}
      <div className="space-y-3 mt-6">
        <h3 className="text-sm font-bold text-[#747775] dark:text-[#8e918f] text-start px-1">
          {isEnglish ? 'Sunan Rawatib & Voluntary Prayers' : 'السنن الراتبة والنوافل'}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SUNNAH_LIST.map((sunnah) => {
            const isChecked = !!currentRecord[sunnah.id as keyof DayPrayerRecord];

            return (
              <div
                key={sunnah.id}
                onClick={() => toggleSunnah(sunnah.id as keyof DayPrayerRecord)}
                className={`p-3.5 rounded-[20px] transition-all cursor-pointer flex items-center justify-between gap-3 border ${
                  isChecked
                    ? 'bg-[#e8f5e9] dark:bg-[#0b2912]/30 border-[#c8e6c9] dark:border-[#1b5e20]/40 shadow-2xs'
                    : 'bg-[#f0f4f9] dark:bg-[#1e1f24] hover:bg-[#e4ecf7] dark:hover:bg-[#282a33] border-slate-200/60 dark:border-white/[0.05] shadow-2xs'
                }`}
              >
                <div className="text-start">
                  <h5 className="text-xs font-bold text-[#1f1f1f] dark:text-[#e3e3e3]">
                    {isEnglish ? sunnah.labelEn : sunnah.label}
                  </h5>
                  <p className="text-[10px] text-[#747775] dark:text-[#8e918f]">
                    {sunnah.desc}
                  </p>
                </div>

                <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                  isChecked
                    ? 'bg-[#10b981] text-white'
                    : 'border border-slate-300 dark:border-white/20'
                }`}>
                  {isChecked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default PrayerTrackerView;
