import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar as CalendarIcon, 
  Moon, 
  Sun, 
  Star, 
  Clock, 
  Info, 
  Sparkles,
  ChevronRight,
  ChevronLeft,
  CalendarDays,
  CheckCircle2,
  Bell,
  Layers,
  Flame,
  Award,
  ArrowRight,
  Compass,
  Bookmark,
  Share2,
  RotateCcw
} from 'lucide-react';
import MoonPhase from '../ui/MoonPhase';
import useLocalStorage from '../../hooks/useLocalStorage';
import { DEFAULT_SETTINGS } from '../../constants';
import { toArabicNumerals } from '../../translations';
import { M3_SPRINGS } from '../../utils/m3Motion';

interface CalendarTabProps {
  onBack: () => void;
}

type EventCategory = 'all' | 'white_days' | 'ramadan' | 'eids' | 'fasting';

export const CalendarTab: React.FC<CalendarTabProps> = ({ onBack }) => {
  const [settings] = useLocalStorage('settings', DEFAULT_SETTINGS);
  const isEnglish = settings.language === 'en';

  const [currentMonthOffset, setCurrentMonthOffset] = useState(0);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [activeCategory, setActiveCategory] = useState<EventCategory>('all');

  const [hijriDate, setHijriDate] = useState<{ day: string; month: string; year: string; numericDay: number }>({ 
    day: '', 
    month: '', 
    year: '', 
    numericDay: 1 
  });
  const [gregorianDate, setGregorianDate] = useState<{ day: string; month: string; year: string; weekday: string }>({ 
    day: '', 
    month: '', 
    year: '',
    weekday: '' 
  });

  useEffect(() => {
    const date = new Date();
    const locale = isEnglish ? 'en-US' : 'ar-SA';
    
    // Hijri using Umm al-Qura standard
    try {
      const hFormatter = new Intl.DateTimeFormat(locale + '-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' });
      const hParts = hFormatter.formatToParts(date);
      const hDay = hParts.find(p => p.type === 'day')?.value || '';
      const hMonth = hParts.find(p => p.type === 'month')?.value || '';
      const hYear = hParts.find(p => p.type === 'year')?.value || '';

      const arabicNumbers = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
      const numStr = hDay.split('').map(char => {
        const index = arabicNumbers.indexOf(char);
        return index !== -1 ? index : char;
      }).join('');
      const numericDay = parseInt(numStr, 10) || 1;

      setHijriDate({ day: hDay, month: hMonth, year: hYear, numericDay });
      setSelectedDay(numericDay);
    } catch {
      const hDay = new Intl.DateTimeFormat(locale + '-u-ca-islamic', { day: 'numeric' }).format(date);
      const hMonth = new Intl.DateTimeFormat(locale + '-u-ca-islamic', { month: 'long' }).format(date);
      const hYear = new Intl.DateTimeFormat(locale + '-u-ca-islamic', { year: 'numeric' }).format(date);
      setHijriDate({ day: hDay, month: hMonth, year: hYear, numericDay: 1 });
      setSelectedDay(1);
    }
    
    // Gregorian
    const gDay = new Intl.DateTimeFormat(locale, { day: 'numeric' }).format(date);
    const gMonth = new Intl.DateTimeFormat(locale, { month: 'long' }).format(date);
    const gYear = new Intl.DateTimeFormat(locale, { year: 'numeric' }).format(date);
    const gWeekday = new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(date);

    setGregorianDate({ day: gDay, month: gMonth, year: gYear, weekday: gWeekday });
  }, [isEnglish]);

  const upcomingEvents = useMemo(() => isEnglish ? [
    { 
      id: 'white_days',
      title: 'Al-Ayyam Al-Beed (White Days)', 
      date: '13th, 14th, 15th of Hijri Month', 
      desc: 'Sunnah fasting days carrying tremendous reward as if fasting the entire year.',
      icon: Moon, 
      category: 'white_days',
      badge: 'Monthly Sunnah',
      tonalLight: 'bg-[#ede7f6]',
      tonalDark: 'dark:bg-[#4a148c]/25',
      iconBg: 'bg-[#e8def8] dark:bg-[#4a4458]',
      iconColor: 'text-[#6750a4] dark:text-[#e8def8]',
      badgeBg: 'bg-[#6750a4] text-white'
    },
    { 
      id: 'ramadan',
      title: 'Holy Month of Ramadan', 
      date: '1st Ramadan 1448 AH', 
      desc: 'The blessed month of obligatory fasting, Quran revelation, and Laylat al-Qadr.',
      icon: Sparkles, 
      category: 'ramadan',
      badge: 'Fasting Pillar',
      tonalLight: 'bg-[#fff8e1]',
      tonalDark: 'dark:bg-[#ff6f00]/20',
      iconBg: 'bg-[#ffecb3] dark:bg-[#ff8f00]',
      iconColor: 'text-[#e65100] dark:text-[#fff8e1]',
      badgeBg: 'bg-[#ef6c00] text-white'
    },
    { 
      id: 'eid_fitr',
      title: 'Eid al-Fitr Mubarak', 
      date: '1st Shawwal', 
      desc: 'Islamic celebration upon completing Ramadan with communal joy, prayer, and Zakat.',
      icon: Star, 
      category: 'eids',
      badge: 'Islamic Holiday',
      tonalLight: 'bg-[#e6f4ea]',
      tonalDark: 'dark:bg-[#0f5132]/25',
      iconBg: 'bg-[#c4eed0] dark:bg-[#00522b]',
      iconColor: 'text-[#00210e] dark:text-[#c4eed0]',
      badgeBg: 'bg-[#137333] text-white'
    },
    { 
      id: 'arafah',
      title: 'Blessed Day of Arafah', 
      date: '9th Dhu al-Hijjah', 
      desc: 'The most sacred day of the year; fasting it expiates sins of previous and subsequent years.',
      icon: Sun, 
      category: 'fasting',
      badge: 'Major Virtues',
      tonalLight: 'bg-[#e8f0fe]',
      tonalDark: 'dark:bg-[#004a77]/30',
      iconBg: 'bg-[#c2e7ff] dark:bg-[#004a77]',
      iconColor: 'text-[#001d35] dark:text-[#c2e7ff]',
      badgeBg: 'bg-[#0b57d0] text-white'
    },
    { 
      id: 'eid_adha',
      title: 'Eid al-Adha & Tashreeq Days', 
      date: '10th–13th Dhu al-Hijjah', 
      desc: 'Feast of Sacrifice commemorating Prophet Ibrahim (AS) and Hajj pilgrimage.',
      icon: Award, 
      category: 'eids',
      badge: 'Islamic Holiday',
      tonalLight: 'bg-[#fce8e6]',
      tonalDark: 'dark:bg-[#8c1d18]/25',
      iconBg: 'bg-[#ffd8e4] dark:bg-[#633b48]',
      iconColor: 'text-[#31111d] dark:text-[#ffd8e4]',
      badgeBg: 'bg-[#b3261e] text-white'
    },
    { 
      id: 'ashura',
      title: 'Day of Ashura', 
      date: '10th Muharram', 
      desc: 'Sunnah fasting expiating past year sins in gratitude for saving Prophet Moses (AS).',
      icon: Flame, 
      category: 'fasting',
      badge: 'Sunnah Fast',
      tonalLight: 'bg-[#e0f7fa]',
      tonalDark: 'dark:bg-[#006064]/25',
      iconBg: 'bg-[#b2ebf2] dark:bg-[#00838f]',
      iconColor: 'text-[#004d40] dark:text-[#e0f7fa]',
      badgeBg: 'bg-[#00838f] text-white'
    }
  ] : [
    { 
      id: 'white_days',
      title: 'الأيام البيض (صيام النفل)', 
      date: '١٣، ١٤، ١٥ من كل شهر هجري', 
      desc: 'صيام ثلاثة أيام من كل شهر تعدل صيام الدهر كله وتطهر القلب وتضاعف الحسنات.',
      icon: Moon, 
      category: 'white_days',
      badge: 'سنة شهرية',
      tonalLight: 'bg-[#ede7f6]',
      tonalDark: 'dark:bg-[#4a148c]/25',
      iconBg: 'bg-[#e8def8] dark:bg-[#4a4458]',
      iconColor: 'text-[#6750a4] dark:text-[#e8def8]',
      badgeBg: 'bg-[#6750a4] text-white'
    },
    { 
      id: 'ramadan',
      title: 'شهر رمضان المبارك', 
      date: '١ رمضان ١٤٤٨ هـ', 
      desc: 'شهر الصيام والقيام ونزول القرآن وليلة القدر المباركة التي هي خير من ألف شهر.',
      icon: Sparkles, 
      category: 'ramadan',
      badge: 'ركن الصيام',
      tonalLight: 'bg-[#fff8e1]',
      tonalDark: 'dark:bg-[#ff6f00]/20',
      iconBg: 'bg-[#ffecb3] dark:bg-[#ff8f00]',
      iconColor: 'text-[#e65100] dark:text-[#fff8e1]',
      badgeBg: 'bg-[#ef6c00] text-white'
    },
    { 
      id: 'eid_fitr',
      title: 'عيد الفطر السعيد', 
      date: '١ شوال', 
      desc: 'يوم الجائزة وإتمام فريضة الصيام وصلة الرحم وإخراج زكاة الفطر والتكبير.',
      icon: Star, 
      category: 'eids',
      badge: 'عيد إسلامي',
      tonalLight: 'bg-[#e6f4ea]',
      tonalDark: 'dark:bg-[#0f5132]/25',
      iconBg: 'bg-[#c4eed0] dark:bg-[#00522b]',
      iconColor: 'text-[#00210e] dark:text-[#c4eed0]',
      badgeBg: 'bg-[#137333] text-white'
    },
    { 
      id: 'arafah',
      title: 'يوم عرفة المبارك', 
      date: '٩ ذو الحجة', 
      desc: 'أعظم أيام الدنيا، صيامه يكفر سنة ماضية وسنة باقية وأفضل الدعاء دعاء يوم عرفة.',
      icon: Sun, 
      category: 'fasting',
      badge: 'فضل عظيم',
      tonalLight: 'bg-[#e8f0fe]',
      tonalDark: 'dark:bg-[#004a77]/30',
      iconBg: 'bg-[#c2e7ff] dark:bg-[#004a77]',
      iconColor: 'text-[#001d35] dark:text-[#c2e7ff]',
      badgeBg: 'bg-[#0b57d0] text-white'
    },
    { 
      id: 'eid_adha',
      title: 'عيد الأضحى وأيام التشريق', 
      date: '١٠ - ١٣ ذو الحجة', 
      desc: 'أيام أكل وشرب وذكر لله تعالى وتأدية مناسك الحج العظام وذبح الأضاحي.',
      icon: Award, 
      category: 'eids',
      badge: 'عيد إسلامي',
      tonalLight: 'bg-[#fce8e6]',
      tonalDark: 'dark:bg-[#8c1d18]/25',
      iconBg: 'bg-[#ffd8e4] dark:bg-[#633b48]',
      iconColor: 'text-[#31111d] dark:text-[#ffd8e4]',
      badgeBg: 'bg-[#b3261e] text-white'
    },
    { 
      id: 'ashura',
      title: 'يوم عاشوراء ويوماً قبله', 
      date: '١٠ محرم', 
      desc: 'صيامه يكفر السنة التي قبله شكراً لله تعالى على نجاة نبي الله موسى عليه السلام.',
      icon: Flame, 
      category: 'fasting',
      badge: 'سنة مؤكدة',
      tonalLight: 'bg-[#e0f7fa]',
      tonalDark: 'dark:bg-[#006064]/25',
      iconBg: 'bg-[#b2ebf2] dark:bg-[#00838f]',
      iconColor: 'text-[#004d40] dark:text-[#e0f7fa]',
      badgeBg: 'bg-[#00838f] text-white'
    }
  ], [isEnglish]);

  // Filter events
  const filteredEvents = useMemo(() => {
    if (activeCategory === 'all') return upcomingEvents;
    return upcomingEvents.filter(ev => ev.category === activeCategory);
  }, [upcomingEvents, activeCategory]);

  // Days in Hijri Month (1..30)
  const hijriMonthDays = Array.from({ length: 30 }, (_, i) => i + 1);

  return (
    <div 
      className="flex flex-col min-h-screen pb-36 pt-2 px-3.5 sm:px-6 max-w-4xl mx-auto w-full select-none bg-[#f8fafd] dark:bg-[#131314] text-[#1f1f1f] dark:text-[#e3e3e3] font-sans transition-colors" 
      dir={isEnglish ? 'ltr' : 'rtl'}
    >
      
      {/* 🌟 1. GOOGLE MATERIAL 3 TOP APP BAR */}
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
                {isEnglish ? 'Islamic Calendar' : 'التقويم الهجري'}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff]">
                {hijriDate.year || '١٤٤٨ هـ'}
              </span>
            </div>
            <p className="text-xs font-medium text-[#747775] dark:text-[#8e918f] mt-0.5">
              {isEnglish ? 'Umm al-Qura lunar dates & sacred occasions' : 'أيام الله والمواسم الإيمانية وأطوار القمر'}
            </p>
          </div>
        </div>

        {/* Jump to Today Button */}
        <button
          onClick={() => {
            if ('vibrate' in navigator) navigator.vibrate(10);
            setSelectedDay(hijriDate.numericDay);
          }}
          className="h-9 px-3.5 rounded-full bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff] font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-2xs border border-[#7fcfff]/30"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{isEnglish ? 'Today' : 'اليوم'}</span>
        </button>
      </header>

      {/* 🌟 2. MASTERPIECE M3 HERO CARD (HIJRI + MOON PHASE + GREGORIAN) */}
      <motion.div 
        layout
        transition={M3_SPRINGS.expressiveSpatial}
        className="w-full mt-2 rounded-[28px] p-5 sm:p-6 bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.05] shadow-2xs relative overflow-hidden flex flex-col items-center text-center"
      >
        {/* Soft Tonal Glow */}
        <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-[#c2e7ff]/40 dark:bg-[#004a77]/30 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-48 h-48 rounded-full bg-[#ffd8e4]/30 dark:bg-[#633b48]/20 blur-3xl pointer-events-none" />

        {/* Top Moon Phase Capsule */}
        <div className="inline-flex items-center gap-2 mb-3 bg-[#e8f0fe] dark:bg-[#004a77]/30 border border-[#d3e3fd] dark:border-[#a8c7fa]/20 px-3.5 py-1 rounded-full text-xs font-bold text-[#0b57d0] dark:text-[#a8c7fa] shadow-2xs">
          <Sparkles className="w-3.5 h-3.5" />
          <span>{isEnglish ? 'Lunar Phase & Crescent' : 'طور القمر ومنازل الهلال'}</span>
        </div>

        {/* 3D Realistic Moon Phase Display */}
        <div className="mb-3 p-2 rounded-full bg-white/70 dark:bg-black/40 border border-slate-200/50 dark:border-white/[0.06] shadow-2xs">
          <MoonPhase day={selectedDay || hijriDate.numericDay} />
        </div>

        {/* Big Hijri Date */}
        <div className="space-y-0.5 mb-3.5">
          <h2 className="text-2xl sm:text-3xl font-black font-amiri text-[#1f1f1f] dark:text-[#e3e3e3] tracking-wide">
            {hijriDate.month || 'شهر الله المحرم'}
          </h2>
          <div className="text-5xl sm:text-6xl font-black font-amiri text-[#0b57d0] dark:text-[#a8c7fa] leading-tight drop-shadow-sm">
            {toArabicNumerals(selectedDay || hijriDate.numericDay)}
          </div>
          <h3 className="text-sm font-bold text-[#747775] dark:text-[#8e918f]">
            {hijriDate.year || '١٤٤٨ هـ'}
          </h3>
        </div>

        {/* Unified Gregorian & Weekday Bar */}
        <div className="w-full max-w-md flex items-center justify-center gap-2 text-xs sm:text-[13px] font-bold bg-white dark:bg-[#282a33] px-4 py-2 rounded-full border border-slate-200/60 dark:border-white/[0.06] text-[#1f1f1f] dark:text-[#e3e3e3] shadow-2xs">
          <span className="text-[#0b57d0] dark:text-[#a8c7fa]">{gregorianDate.weekday}</span>
          <span className="text-slate-300 dark:text-slate-600">•</span>
          <span>{gregorianDate.day}</span>
          <span className="text-teal-700 dark:text-teal-300">{gregorianDate.month}</span>
          <span>{gregorianDate.year} م</span>
        </div>
      </motion.div>

      {/* 🌟 3. HIJRI MONTH INTERACTIVE DAYS GRID */}
      <div className="mt-4 p-4 sm:p-5 rounded-[24px] bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.05] shadow-2xs space-y-3">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-[#0b57d0] dark:text-[#a8c7fa]" />
            <h3 className="text-sm font-bold text-[#1f1f1f] dark:text-[#e3e3e3]">
              {isEnglish ? 'Hijri Month Days' : 'أيام الشهر الهجري'}
            </h3>
          </div>
          <span className="text-[11px] font-medium text-[#747775] dark:text-[#8e918f]">
            {isEnglish ? 'Tap any day to preview' : 'انقر على أي يوم لمعاينة المناسبة'}
          </span>
        </div>

        {/* Days Matrix (1 to 30) */}
        <div className="grid grid-cols-6 sm:grid-cols-10 gap-1.5 sm:gap-2">
          {hijriMonthDays.map(dayNum => {
            const isToday = dayNum === hijriDate.numericDay;
            const isSelected = dayNum === selectedDay;
            const isWhiteDay = dayNum === 13 || dayNum === 14 || dayNum === 15;

            return (
              <button
                key={dayNum}
                type="button"
                onClick={() => {
                  if ('vibrate' in navigator) navigator.vibrate(8);
                  setSelectedDay(dayNum);
                }}
                className={`py-2 px-1 rounded-[14px] flex flex-col items-center justify-center transition-all cursor-pointer relative ${
                  isSelected
                    ? 'bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] font-black shadow-2xs scale-105 z-10'
                    : isToday
                      ? 'bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff] font-bold border border-[#7fcfff]/50'
                      : isWhiteDay
                        ? 'bg-[#ede7f6] dark:bg-[#4a148c]/30 text-[#6750a4] dark:text-[#e8def8] font-bold'
                        : 'bg-white dark:bg-[#282a33] text-[#1f1f1f] dark:text-[#e3e3e3] hover:bg-[#e4ecf7] dark:hover:bg-[#31333d] border border-slate-200/50 dark:border-white/[0.04]'
                }`}
              >
                <span className="text-xs sm:text-[13px]">{toArabicNumerals(dayNum)}</span>
                {isWhiteDay && (
                  <span className="w-1 h-1 rounded-full bg-[#6750a4] dark:bg-[#e8def8] mt-0.5" />
                )}
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-4 pt-1 text-[11px] font-medium text-[#747775] dark:text-[#8e918f] flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0b57d0] dark:bg-[#a8c7fa]" />
            <span>{isEnglish ? 'Selected' : 'المحدد'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#c2e7ff] dark:bg-[#004a77]" />
            <span>{isEnglish ? 'Today' : 'اليوم الحالي'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#6750a4]" />
            <span>{isEnglish ? 'White Days (13, 14, 15)' : 'الأيام البيض (١٣، ١٤، ١٥)'}</span>
          </div>
        </div>
      </div>

      {/* 🌟 4. MATERIAL 3 FILTER CHIPS */}
      <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {[
          { id: 'all', label: isEnglish ? 'All Events' : 'جميع المناسبات', icon: CalendarDays },
          { id: 'white_days', label: isEnglish ? 'White Days' : 'الأيام البيض', icon: Moon },
          { id: 'ramadan', label: isEnglish ? 'Ramadan' : 'رمضان والفضائل', icon: Sparkles },
          { id: 'eids', label: isEnglish ? 'Eids' : 'الأعياد الإسلامية', icon: Star },
          { id: 'fasting', label: isEnglish ? 'Fasting' : 'أيام الصيام', icon: Flame },
        ].map(chip => {
          const Icon = chip.icon;
          const isActive = activeCategory === chip.id;
          return (
            <button
              key={chip.id}
              onClick={() => {
                if ('vibrate' in navigator) navigator.vibrate(8);
                setActiveCategory(chip.id as EventCategory);
              }}
              className={`h-9 px-3.5 rounded-full flex items-center gap-1.5 text-xs font-bold transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
                isActive
                  ? 'bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] shadow-2xs'
                  : 'bg-[#f0f4f9] dark:bg-[#1e1f24] hover:bg-[#e4ecf7] dark:hover:bg-[#282a33] text-[#444746] dark:text-[#c4c7c5] border border-slate-200/60 dark:border-white/[0.04]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{chip.label}</span>
            </button>
          );
        })}
      </div>

      {/* 🌟 5. ISLAMIC EVENTS & SEASONS LIST (M3 TONAL CARDS) */}
      <div className="mt-3.5 space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-sm font-bold text-[#1f1f1f] dark:text-[#e3e3e3] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#0b57d0] dark:text-[#a8c7fa]" />
            <span>{isEnglish ? 'Sacred Occasions & Seasons' : 'المناسبات والأيام المباركة'}</span>
          </h3>
          <span className="text-[11px] font-medium text-[#747775] dark:text-[#8e918f]">
            {filteredEvents.length} {isEnglish ? 'Occasions' : 'مناسبة'}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          {filteredEvents.map(event => {
            const Icon = event.icon;
            return (
              <div
                key={event.id}
                className="p-4 rounded-[22px] bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.05] shadow-2xs flex items-start gap-3.5 transition-all text-start"
              >
                <div className={`w-11 h-11 rounded-[16px] flex items-center justify-center shrink-0 ${event.iconBg} ${event.iconColor} shadow-2xs`}>
                  <Icon className="w-5 h-5" />
                </div>

                <div className="flex flex-col min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h4 className="text-sm font-bold text-[#1f1f1f] dark:text-[#e3e3e3] truncate">
                      {event.title}
                    </h4>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${event.badgeBg} shrink-0`}>
                      {event.badge}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 text-[11.5px] font-bold text-[#0b57d0] dark:text-[#a8c7fa] mb-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{event.date}</span>
                  </div>

                  <p className="text-xs text-[#444746] dark:text-[#c4c7c5] leading-relaxed font-medium">
                    {event.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 🌟 6. SCIENTIFIC & RELIGIOUS NOTICE */}
      <div className="mt-4 p-3.5 rounded-[20px] bg-[#e8f0fe] dark:bg-[#004a77]/25 border border-[#d3e3fd] dark:border-[#a8c7fa]/20 flex items-start gap-3 text-start">
        <div className="w-8 h-8 rounded-[12px] bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
          <Info className="w-4 h-4" />
        </div>
        <p className="text-xs text-[#041e49] dark:text-[#c2e7ff] leading-relaxed font-medium">
          {isEnglish 
            ? 'The Hijri calendar depends on the actual crescent moon sighting. Dates align with the Umm al-Qura standard and may vary by one day according to regional Islamic authorities.' 
            : 'يعتمد التقويم الهجري الشرعي على رؤية الهلال والمحاذاة الفلكية لتقويم أم القرى، وقد يختلف التاريخ الفعلي بيوم واحد بحسب ثبوت الرؤية الشرعية في بلدك.'}
        </p>
      </div>

    </div>
  );
};

export default CalendarTab;
