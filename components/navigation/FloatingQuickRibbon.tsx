import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  ChevronRight, 
  ChevronLeft,
  Sliders, 
  Plus, 
  Trash2, 
  RotateCcw, 
  Check, 
  Sparkles,
  BookOpen,
  Radio,
  Headphones,
  Compass,
  Calendar,
  Layers,
  ShieldCheck,
  Star,
  Award,
  BookMarked,
  HelpCircle,
  Activity,
  Zap,
  LayoutGrid
} from 'lucide-react';
import { 
  HijabWomanIcon, 
  MuslimManIcon, 
  NobleQuranIcon, 
  MisbahaTasbihIcon, 
  KaabaIcon, 
  HisnMuslimIcon, 
  CreedShieldAlertIcon, 
  MosqueMinaretIcon,
  PropheticSunnahIcon,
  DuaHandsIcon,
  GoodDeedIcon
} from '../icons/IslamicIcons';
import type { Settings, Tab } from '../../types';
import { triggerHaptic } from '../../utils/haptics';
import { M3_SPRINGS } from '../../utils/m3Motion';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';

export interface ShortcutItem {
  id: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  iconName: string;
  type: 'tab' | 'view' | 'action';
  target: string;
  accentColor: string;
  bgLight: string;
  bgDark: string;
  borderTone: string;
  iconBg: string;
}

// Master catalogue of all available Islamic tools & sections for shortcuts
export const ALL_AVAILABLE_SHORTCUTS: ShortcutItem[] = [
  {
    id: 'men_obligations',
    titleAr: 'فرائض الرجل',
    titleEn: "Men's Duties",
    descAr: 'الجمعة والقوامة',
    descEn: 'Jumuah & Rights',
    iconName: 'muslim_man',
    type: 'view',
    target: 'men_obligations',
    accentColor: 'text-sky-600 dark:text-sky-400',
    bgLight: 'bg-sky-50/90 hover:bg-sky-100/90',
    bgDark: 'dark:bg-sky-950/30 dark:hover:bg-sky-950/50',
    borderTone: 'border-sky-200/80 dark:border-sky-500/25',
    iconBg: 'bg-sky-100 text-sky-700 dark:bg-sky-900/60 dark:text-sky-300'
  },
  {
    id: 'women_obligations',
    titleAr: 'فرائض المرأة',
    titleEn: "Women's Duties",
    descAr: 'الحجاب والطهارة',
    descEn: 'Hijab & Purity',
    iconName: 'hijab_woman',
    type: 'view',
    target: 'women_obligations',
    accentColor: 'text-rose-600 dark:text-rose-400',
    bgLight: 'bg-rose-50/90 hover:bg-rose-100/90',
    bgDark: 'dark:bg-rose-950/30 dark:hover:bg-rose-950/50',
    borderTone: 'border-rose-200/80 dark:border-rose-500/25',
    iconBg: 'bg-rose-100 text-rose-700 dark:bg-rose-900/60 dark:text-rose-300'
  },
  {
    id: 'creed_warnings',
    titleAr: 'حصن التوحيد',
    titleEn: 'Creed Alert',
    descAr: 'تحذيرات وحذر الشرك',
    descEn: 'Faith & Warning',
    iconName: 'creed_shield',
    type: 'view',
    target: 'creed_warnings',
    accentColor: 'text-amber-600 dark:text-amber-400',
    bgLight: 'bg-amber-50/90 hover:bg-amber-100/90',
    bgDark: 'dark:bg-amber-950/30 dark:hover:bg-amber-950/50',
    borderTone: 'border-amber-200/80 dark:border-amber-500/25',
    iconBg: 'bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300'
  },
  {
    id: 'quran',
    titleAr: 'المصحف الشريف',
    titleEn: 'Holy Quran',
    descAr: 'تلاوة وتفسير',
    descEn: 'Read & Tafsir',
    iconName: 'quran',
    type: 'tab',
    target: 'quran',
    accentColor: 'text-emerald-600 dark:text-emerald-400',
    bgLight: 'bg-emerald-50/90 hover:bg-emerald-100/90',
    bgDark: 'dark:bg-emerald-950/30 dark:hover:bg-emerald-950/50',
    borderTone: 'border-emerald-200/80 dark:border-emerald-500/25',
    iconBg: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300'
  },
  {
    id: 'duas',
    titleAr: 'حصن المسلم',
    titleEn: 'Fortress & Duas',
    descAr: 'أذكار اليوم والليلة',
    descEn: 'Daily Remembrances',
    iconName: 'hisn_muslim',
    type: 'tab',
    target: 'duas',
    accentColor: 'text-teal-600 dark:text-teal-400',
    bgLight: 'bg-teal-50/90 hover:bg-teal-100/90',
    bgDark: 'dark:bg-teal-950/30 dark:hover:bg-teal-950/50',
    borderTone: 'border-teal-200/80 dark:border-teal-500/25',
    iconBg: 'bg-teal-100 text-teal-700 dark:bg-teal-900/60 dark:text-teal-300'
  },
  {
    id: 'tasbih',
    titleAr: 'السبحة الذكية',
    titleEn: 'Smart Tasbih',
    descAr: 'تسبيح واستغفار',
    descEn: 'Praise Counter',
    iconName: 'tasbih',
    type: 'tab',
    target: 'tasbih',
    accentColor: 'text-violet-600 dark:text-violet-400',
    bgLight: 'bg-violet-50/90 hover:bg-violet-100/90',
    bgDark: 'dark:bg-violet-950/30 dark:hover:bg-violet-950/50',
    borderTone: 'border-violet-200/80 dark:border-violet-500/25',
    iconBg: 'bg-violet-100 text-violet-700 dark:bg-violet-900/60 dark:text-violet-300'
  },
  {
    id: 'qibla',
    titleAr: 'اتجاه القبلة',
    titleEn: 'Qibla Direction',
    descAr: 'بوصلة الكعبة',
    descEn: 'Kaaba Compass',
    iconName: 'kaaba',
    type: 'view',
    target: 'qibla',
    accentColor: 'text-indigo-600 dark:text-indigo-400',
    bgLight: 'bg-indigo-50/90 hover:bg-indigo-100/90',
    bgDark: 'dark:bg-indigo-950/30 dark:hover:bg-indigo-950/50',
    borderTone: 'border-indigo-200/80 dark:border-indigo-500/25',
    iconBg: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300'
  },
  {
    id: 'prayer_tracker',
    titleAr: 'سجل الصلوات',
    titleEn: 'Prayer Tracker',
    descAr: 'الفروض والسنن',
    descEn: 'Daily Habits',
    iconName: 'mosque',
    type: 'view',
    target: 'prayer_tracker',
    accentColor: 'text-cyan-600 dark:text-cyan-400',
    bgLight: 'bg-cyan-50/90 hover:bg-cyan-100/90',
    bgDark: 'dark:bg-cyan-950/30 dark:hover:bg-cyan-950/50',
    borderTone: 'border-cyan-200/80 dark:border-cyan-500/25',
    iconBg: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/60 dark:text-cyan-300'
  },
  {
    id: 'adhkar_tracker',
    titleAr: 'تتبع الأذكار',
    titleEn: 'Adhkar Tracker',
    descAr: 'سلاسل الأوراد',
    descEn: 'Daily Dhikr Streaks',
    iconName: 'activity',
    type: 'view',
    target: 'adhkar_tracker',
    accentColor: 'text-emerald-600 dark:text-emerald-400',
    bgLight: 'bg-emerald-50/90 hover:bg-emerald-100/90',
    bgDark: 'dark:bg-emerald-950/30 dark:hover:bg-emerald-950/50',
    borderTone: 'border-emerald-200/80 dark:border-emerald-500/25',
    iconBg: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300'
  },
  {
    id: 'audio_quran',
    titleAr: 'صوتيات القرآن',
    titleEn: 'Quran Recitations',
    descAr: 'تلاوات خاشعة',
    descEn: 'Audio Reciters',
    iconName: 'headphones',
    type: 'tab',
    target: 'audio',
    accentColor: 'text-sky-600 dark:text-sky-400',
    bgLight: 'bg-sky-50/90 hover:bg-sky-100/90',
    bgDark: 'dark:bg-sky-950/30 dark:hover:bg-sky-950/50',
    borderTone: 'border-sky-200/80 dark:border-sky-500/25',
    iconBg: 'bg-sky-100 text-sky-700 dark:bg-sky-900/60 dark:text-sky-300'
  },
  {
    id: 'quran_radio',
    titleAr: 'إذاعة القرآن',
    titleEn: 'Quran Radio',
    descAr: 'بث مباشر 24/7',
    descEn: 'Live Streams',
    iconName: 'radio',
    type: 'view',
    target: 'radio',
    accentColor: 'text-rose-600 dark:text-rose-400',
    bgLight: 'bg-rose-50/90 hover:bg-rose-100/90',
    bgDark: 'dark:bg-rose-950/30 dark:hover:bg-rose-950/50',
    borderTone: 'border-rose-200/80 dark:border-rose-500/25',
    iconBg: 'bg-rose-100 text-rose-700 dark:bg-rose-900/60 dark:text-rose-300'
  },
  {
    id: 'sunnah',
    titleAr: 'السنن والآداب',
    titleEn: 'Sunnah Guide',
    descAr: 'إحياء السنن',
    descEn: 'Prophetic Habits',
    iconName: 'sunnah',
    type: 'view',
    target: 'sunnah',
    accentColor: 'text-amber-600 dark:text-amber-400',
    bgLight: 'bg-amber-50/90 hover:bg-amber-100/90',
    bgDark: 'dark:bg-amber-950/30 dark:hover:bg-amber-950/50',
    borderTone: 'border-amber-200/80 dark:border-amber-500/25',
    iconBg: 'bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300'
  },
  {
    id: 'asmaul_husna',
    titleAr: 'أسماء الله الحسنى',
    titleEn: '99 Names',
    descAr: 'معاني وفضائل',
    descEn: 'Meanings & Virtues',
    iconName: 'star',
    type: 'view',
    target: 'asmaul_husna',
    accentColor: 'text-amber-600 dark:text-amber-400',
    bgLight: 'bg-amber-50/90 hover:bg-amber-100/90',
    bgDark: 'dark:bg-amber-950/30 dark:hover:bg-amber-950/50',
    borderTone: 'border-amber-200/80 dark:border-amber-500/25',
    iconBg: 'bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300'
  },
  {
    id: 'istikhara',
    titleAr: 'صلاة الاستخارة',
    titleEn: 'Istikhara Prayer',
    descAr: 'الكيفية والدعاء',
    descEn: 'Guide & Dua',
    iconName: 'help',
    type: 'view',
    target: 'istikhara',
    accentColor: 'text-purple-600 dark:text-purple-400',
    bgLight: 'bg-purple-50/90 hover:bg-purple-100/90',
    bgDark: 'dark:bg-purple-950/30 dark:hover:bg-purple-950/50',
    borderTone: 'border-purple-200/80 dark:border-purple-500/25',
    iconBg: 'bg-purple-100 text-purple-700 dark:bg-purple-900/60 dark:text-purple-300'
  },
  {
    id: 'prophets',
    titleAr: 'قصص الأنبياء',
    titleEn: 'Prophet Stories',
    descAr: 'سير وعبر',
    descEn: 'Lessons & History',
    iconName: 'award',
    type: 'view',
    target: 'prophets',
    accentColor: 'text-emerald-600 dark:text-emerald-400',
    bgLight: 'bg-emerald-50/90 hover:bg-emerald-100/90',
    bgDark: 'dark:bg-emerald-950/30 dark:hover:bg-emerald-950/50',
    borderTone: 'border-emerald-200/80 dark:border-emerald-500/25',
    iconBg: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300'
  },
  {
    id: 'hadith',
    titleAr: 'رياض الصالحين',
    titleEn: 'Hadith Library',
    descAr: 'الأحاديث وشرحها',
    descEn: 'Authentic Hadiths',
    iconName: 'book_marked',
    type: 'view',
    target: 'hadith',
    accentColor: 'text-teal-600 dark:text-teal-400',
    bgLight: 'bg-teal-50/90 hover:bg-teal-100/90',
    bgDark: 'dark:bg-teal-950/30 dark:hover:bg-teal-950/50',
    borderTone: 'border-teal-200/80 dark:border-teal-500/25',
    iconBg: 'bg-teal-100 text-teal-700 dark:bg-teal-900/60 dark:text-teal-300'
  },
  {
    id: 'calendar',
    titleAr: 'التقويم الهجري',
    titleEn: 'Hijri Calendar',
    descAr: 'الأيام والمناسبات',
    descEn: 'Dates & Events',
    iconName: 'calendar',
    type: 'view',
    target: 'calendar',
    accentColor: 'text-violet-600 dark:text-violet-400',
    bgLight: 'bg-violet-50/90 hover:bg-violet-100/90',
    bgDark: 'dark:bg-violet-950/30 dark:hover:bg-violet-950/50',
    borderTone: 'border-violet-200/80 dark:border-violet-500/25',
    iconBg: 'bg-violet-100 text-violet-700 dark:bg-violet-900/60 dark:text-violet-300'
  },
  {
    id: 'cards',
    titleAr: 'استوديو البطاقات',
    titleEn: 'Cards Studio',
    descAr: 'تصميم ومشاركة',
    descEn: 'Designer & Cards',
    iconName: 'sparkles',
    type: 'view',
    target: 'cards',
    accentColor: 'text-blue-600 dark:text-blue-400',
    bgLight: 'bg-blue-50/90 hover:bg-blue-100/90',
    bgDark: 'dark:bg-blue-950/30 dark:hover:bg-blue-950/50',
    borderTone: 'border-blue-200/80 dark:border-blue-500/25',
    iconBg: 'bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300'
  }
];

// Helper to render icon by name
const renderShortcutIcon = (iconName: string, className = "w-4 h-4") => {
  switch (iconName) {
    case 'muslim_man':
      return <MuslimManIcon className={className} />;
    case 'hijab_woman':
      return <HijabWomanIcon className={className} />;
    case 'creed_shield':
      return <CreedShieldAlertIcon className={className} />;
    case 'quran':
      return <NobleQuranIcon className={className} />;
    case 'hisn_muslim':
      return <HisnMuslimIcon className={className} />;
    case 'tasbih':
      return <MisbahaTasbihIcon className={className} />;
    case 'kaaba':
      return <KaabaIcon className={className} />;
    case 'mosque':
      return <MosqueMinaretIcon className={className} />;
    case 'activity':
      return <Activity className={className} />;
    case 'headphones':
      return <Headphones className={className} />;
    case 'radio':
      return <Radio className={className} />;
    case 'sunnah':
      return <PropheticSunnahIcon className={className} />;
    case 'star':
      return <Star className={className} />;
    case 'help':
      return <HelpCircle className={className} />;
    case 'award':
      return <Award className={className} />;
    case 'book_marked':
      return <BookMarked className={className} />;
    case 'calendar':
      return <Calendar className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    default:
      return <Zap className={className} />;
  }
};

const DEFAULT_SHORTCUT_IDS = [
  'men_obligations',
  'women_obligations',
  'creed_warnings',
  'quran',
  'duas',
  'tasbih',
  'qibla',
  'prayer_tracker'
];

interface FloatingQuickDialProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  settings: Settings;
  isEnglish?: boolean;
}

export const FloatingQuickDial: React.FC<FloatingQuickDialProps> = ({
  setActiveTab,
  settings,
  isEnglish = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const [activeShortcutIds, setActiveShortcutIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('ajar_user_shortcuts');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_SHORTCUT_IDS;
  });

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  // Lock body scroll when shortcuts drawer is open
  useBodyScrollLock(isOpen);

  // Save shortcuts changes to localStorage
  const saveShortcuts = (ids: string[]) => {
    setActiveShortcutIds(ids);
    try {
      localStorage.setItem('ajar_user_shortcuts', JSON.stringify(ids));
    } catch (e) {
      console.error(e);
    }
  };

  const removeShortcut = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic('medium');
    const updated = activeShortcutIds.filter(item => item !== id);
    saveShortcuts(updated);
  };

  const addShortcut = (id: string) => {
    triggerHaptic('selection');
    if (!activeShortcutIds.includes(id)) {
      const updated = [...activeShortcutIds, id];
      saveShortcuts(updated);
    }
  };

  const resetToDefaults = () => {
    triggerHaptic('impact');
    saveShortcuts(DEFAULT_SHORTCUT_IDS);
  };

  // Map active IDs to item objects
  const activeItems = activeShortcutIds
    .map(id => ALL_AVAILABLE_SHORTCUTS.find(s => s.id === id))
    .filter((item): item is ShortcutItem => Boolean(item));

  // Available items not yet added
  const availableToAdd = ALL_AVAILABLE_SHORTCUTS.filter(
    s => !activeShortcutIds.includes(s.id)
  );

  // Filtered lists for searching inside drawer
  const filteredActiveItems = activeItems.filter(item => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.titleAr.toLowerCase().includes(q) ||
      item.titleEn.toLowerCase().includes(q) ||
      item.descAr.toLowerCase().includes(q) ||
      item.descEn.toLowerCase().includes(q)
    );
  });

  const filteredAvailableToAdd = availableToAdd.filter(item => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.titleAr.toLowerCase().includes(q) ||
      item.titleEn.toLowerCase().includes(q) ||
      item.descAr.toLowerCase().includes(q) ||
      item.descEn.toLowerCase().includes(q)
    );
  });

  const handleShortcutClick = (item: ShortcutItem) => {
    if (isEditMode) return;
    triggerHaptic('selection');
    setIsOpen(false);

    if (item.type === 'tab') {
      setActiveTab(item.target as Tab);
    } else if (item.type === 'view') {
      window.dispatchEvent(new CustomEvent('clear-active-view'));
      setActiveTab('home');
      setTimeout(() => {
        window.dispatchEvent(new CustomEvent('set-home-view', { detail: item.target }));
      }, 50);
    }
  };

  return (
    <>
      {/* 🚀 1. REVOLUTIONARY FLOATING SHORTCUTS ISLAND / CAPSULE TRIGGER */}
      <div className="fixed left-3.5 sm:left-6 top-20 sm:top-24 z-[85] pointer-events-auto select-none">
        <motion.button
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.94 }}
          transition={M3_SPRINGS.expressiveTouch}
          type="button"
          onClick={() => {
            triggerHaptic('selection');
            setIsOpen(true);
          }}
          className="group relative flex items-center gap-2 px-3 py-2 rounded-full bg-white/90 dark:bg-[#1a1d26]/90 backdrop-blur-2xl text-slate-800 dark:text-white shadow-[0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.5)] border border-slate-200/80 dark:border-white/[0.12] cursor-pointer transition-all hover:border-[#0b57d0]/40 dark:hover:border-[#a8c7fa]/40 hover:shadow-[0_10px_28px_rgba(11,87,208,0.22)]"
          title={isEnglish ? "Open Quick Shortcuts" : "اضغط لفتح قائمة الاختصارات السريعة"}
          aria-label={isEnglish ? "Quick Shortcuts" : "الاختصارات السريعة"}
        >
          {/* Subtle Ambient Shimmer Aura */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-r from-[#0b57d0]/10 via-[#38bdf8]/10 to-[#0b57d0]/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

          {/* Luminous Gradient Icon Box */}
          <div className="w-6.5 h-6.5 rounded-full bg-gradient-to-tr from-[#0b57d0] to-[#38bdf8] dark:from-[#a8c7fa] dark:to-[#60a5fa] text-white dark:text-[#041e49] flex items-center justify-center shadow-xs group-hover:rotate-12 transition-transform shrink-0">
            <LayoutGrid className="w-3.5 h-3.5 stroke-[2.5]" />
          </div>

          {/* Label text */}
          <span className="text-[11.5px] font-black tracking-tight text-slate-800 dark:text-slate-100 whitespace-nowrap">
            {isEnglish ? 'Shortcuts' : 'الاختصارات'}
          </span>

          {/* Count Badge Pill */}
          <span className="px-1.5 py-0.2 rounded-full bg-[#d3e3fd] dark:bg-[#004a77] text-[#041e49] dark:text-[#c2e7ff] text-[10px] font-mono font-black shrink-0 border border-[#0b57d0]/20 dark:border-[#a8c7fa]/20">
            {activeItems.length}
          </span>

          {/* Pulse Beacon Dot */}
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
        </motion.button>
      </div>

      {/* 🚀 2. SLIDING LEFT DRAWER SHORTCUTS MANAGER (PORTAL MOUNTED FOR ZERO Z-INDEX / SCROLL ISSUES) */}
      {mounted && createPortal(
        <AnimatePresence>
          {isOpen && (
            <div 
              className="fixed inset-0 z-[3500] pointer-events-auto flex"
              dir={isEnglish ? 'ltr' : 'rtl'}
            >
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => {
                  setIsOpen(false);
                  setIsEditMode(false);
                  setSearchQuery('');
                }}
                className="fixed inset-0 bg-black/60 dark:bg-black/75 backdrop-blur-md transition-opacity"
              />

              {/* Left Sliding Panel */}
              <motion.div
                initial={{ x: isEnglish ? -400 : 400, opacity: 0.6 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: isEnglish ? -400 : 400, opacity: 0 }}
                transition={{ type: "spring", damping: 28, stiffness: 320 }}
                className="relative z-10 w-[90vw] sm:w-[400px] max-w-[420px] h-full bg-[#f8fafd] dark:bg-[#15171e] border-r border-slate-200/80 dark:border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-col justify-between overflow-hidden"
              >
                {/* Upper Subtle Ambient Glow */}
                <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-[#0b57d0]/10 dark:from-[#a8c7fa]/5 to-transparent pointer-events-none" />

                {/* 🌟 DRAWER HEADER */}
                <div className="p-4 sm:p-5 border-b border-slate-200/70 dark:border-white/[0.08] flex items-center justify-between shrink-0 bg-white/70 dark:bg-[#15171e]/85 backdrop-blur-md relative z-10">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-[#0b57d0] to-[#38bdf8] dark:from-[#a8c7fa] dark:to-[#60a5fa] text-white dark:text-[#041e49] flex items-center justify-center shadow-xs">
                      <LayoutGrid className="w-4.5 h-4.5 stroke-[2.5]" />
                    </div>
                    <div>
                      <h3 className="text-[15px] sm:text-base font-black text-slate-900 dark:text-white leading-tight">
                        {isEnglish ? 'Quick Shortcuts' : 'الاختصارات السريعة'}
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 font-bold mt-0.5">
                        {isEditMode 
                          ? (isEnglish ? 'Tap - to remove, + below to add' : 'اضغط - للحذف، و + بالأسفل للإضافة')
                          : (isEnglish ? 'Fast 1-tap launcher for Islamic tools' : 'وصول فوري للأقسام والأدوات')}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* EDIT SHORTCUTS BUTTON */}
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('light');
                        setIsEditMode(!isEditMode);
                      }}
                      className={`h-8.5 px-3 rounded-full text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer border ${
                        isEditMode
                          ? 'bg-[#0b57d0] text-white border-transparent shadow-xs'
                          : 'bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.12] text-slate-800 dark:text-slate-200 border-slate-200/80 dark:border-white/10'
                      }`}
                    >
                      {isEditMode ? (
                        <>
                          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                          <span>{isEnglish ? 'Done' : 'تم'}</span>
                        </>
                      ) : (
                        <>
                          <Sliders className="w-3.5 h-3.5" />
                          <span>{isEnglish ? 'Edit' : 'تخصيص'}</span>
                        </>
                      )}
                    </button>

                    {/* CLOSE BUTTON */}
                    <button
                      type="button"
                      onClick={() => {
                        setIsOpen(false);
                        setIsEditMode(false);
                        setSearchQuery('');
                      }}
                      className="w-8.5 h-8.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] flex items-center justify-center text-slate-500 dark:text-slate-400 transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 🌟 SEARCH BAR INSIDE DRAWER */}
                <div className="px-3.5 pt-3 pb-1 shrink-0">
                  <div className="relative flex items-center">
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={isEnglish ? "Search shortcuts..." : "ابحث في الاختصارات والأدوات..."}
                      className="w-full h-9 pl-3 pr-8 rounded-full bg-white dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/10 text-xs font-bold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0b57d0]/50 shadow-2xs"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="absolute end-2.5 w-4.5 h-4.5 rounded-full bg-slate-200 dark:bg-white/10 text-slate-500 flex items-center justify-center text-[10px]"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>

                {/* 🌟 SCROLLABLE CONTENT AREA */}
                <div className="flex-1 overflow-y-auto custom-scroll p-3.5 sm:p-4 flex flex-col gap-4">
                  {/* ACTIVE SHORTCUTS GRID */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11.5px] font-black text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                        {isEnglish ? `Active Shortcuts (${filteredActiveItems.length})` : `الاختصارات المفعلة (${filteredActiveItems.length})`}
                      </span>
                      {isEditMode && (
                        <button
                          type="button"
                          onClick={resetToDefaults}
                          className="text-[11px] font-black text-[#0b57d0] dark:text-[#a8c7fa] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>{isEnglish ? 'Reset' : 'استعادة الافتراضي'}</span>
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {filteredActiveItems.map((item) => (
                        <motion.div
                          key={item.id}
                          layout
                          whileHover={{ scale: isEditMode ? 1 : 1.02 }}
                          whileTap={{ scale: 0.96 }}
                          onClick={() => handleShortcutClick(item)}
                          className={`relative h-[60px] px-2.5 py-1.5 rounded-[18px] border ${item.borderTone} ${item.bgLight} ${item.bgDark} flex items-center gap-2.5 text-start transition-all cursor-pointer shadow-2xs group overflow-hidden`}
                        >
                          {/* Icon Container */}
                          <div className={`w-9 h-9 rounded-[12px] ${item.iconBg} flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform`}>
                            {renderShortcutIcon(item.iconName, "w-4.5 h-4.5")}
                          </div>

                          {/* Details */}
                          <div className="min-w-0 flex-1 overflow-hidden flex flex-col justify-center">
                            <span className="text-[12.5px] font-black text-slate-900 dark:text-slate-100 truncate leading-tight">
                              {isEnglish ? item.titleEn : item.titleAr}
                            </span>
                            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold truncate leading-tight mt-0.5">
                              {isEnglish ? item.descEn : item.descAr}
                            </span>
                          </div>

                          {/* REMOVE BUTTON IN EDIT MODE */}
                          {isEditMode && (
                            <motion.button
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              exit={{ scale: 0 }}
                              type="button"
                              onClick={(e) => removeShortcut(item.id, e)}
                              className="absolute top-1.5 end-1.5 w-5.5 h-5.5 rounded-full bg-rose-500 hover:bg-rose-600 text-white flex items-center justify-center shadow-sm cursor-pointer z-10"
                              title={isEnglish ? "Remove" : "إزالة"}
                            >
                              <X className="w-3.5 h-3.5 stroke-[2.5]" />
                            </motion.button>
                          )}
                        </motion.div>
                      ))}
                    </div>

                    {filteredActiveItems.length === 0 && (
                      <div className="p-5 rounded-2xl border border-dashed border-slate-300 dark:border-white/10 text-center text-xs font-bold text-slate-500 dark:text-slate-400">
                        {isEnglish ? 'No shortcuts match your search.' : 'لا توجد اختصارات تطابق البحث.'}
                      </div>
                    )}
                  </div>

                  {/* 🌟 ADD MORE SHORTCUTS CATALOG (VISIBLE IN EDIT MODE OR COLLAPSIBLE) */}
                  {isEditMode && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="pt-2 border-t border-slate-200/80 dark:border-white/[0.08]"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11.5px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                          <Plus className="w-3.5 h-3.5" />
                          <span>{isEnglish ? 'Available to Add' : 'إضافة اختصارات أخرى'}</span>
                        </span>
                        <span className="text-[10.5px] text-slate-400 font-mono font-bold">
                          {filteredAvailableToAdd.length} {isEnglish ? 'items' : 'عنصر'}
                        </span>
                      </div>

                      {filteredAvailableToAdd.length > 0 ? (
                        <div className="grid grid-cols-2 gap-2">
                          {filteredAvailableToAdd.map((item) => (
                            <motion.button
                              key={`add-${item.id}`}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.96 }}
                              type="button"
                              onClick={() => addShortcut(item.id)}
                              className="h-[54px] px-2.5 py-1.5 rounded-[16px] border border-dashed border-slate-300 hover:border-[#0b57d0] dark:border-white/15 dark:hover:border-[#a8c7fa] bg-white/50 dark:bg-white/[0.02] hover:bg-[#0b57d0]/5 dark:hover:bg-[#a8c7fa]/5 flex items-center justify-between gap-2 text-start transition-all cursor-pointer group"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <div className={`w-7.5 h-7.5 rounded-[10px] ${item.iconBg} flex items-center justify-center shrink-0`}>
                                  {renderShortcutIcon(item.iconName, "w-3.5 h-3.5")}
                                </div>
                                <div className="min-w-0 truncate">
                                  <div className="text-[11.5px] font-black text-slate-800 dark:text-slate-200 truncate">
                                    {isEnglish ? item.titleEn : item.titleAr}
                                  </div>
                                </div>
                              </div>
                              <div className="w-6 h-6 rounded-full bg-[#0b57d0]/10 dark:bg-[#a8c7fa]/15 text-[#0b57d0] dark:text-[#a8c7fa] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                                <Plus className="w-3.5 h-3.5" />
                              </div>
                            </motion.button>
                          ))}
                        </div>
                      ) : (
                        <div className="p-3 text-center text-xs font-bold text-slate-400">
                          {isEnglish ? 'All available shortcuts are added!' : 'تمت إضافة جميع الاختصارات المتاحة!'}
                        </div>
                      )}
                    </motion.div>
                  )}
                </div>

                {/* 🌟 DRAWER FOOTER: 3 QUICK SPARKS (AYAH, DUA, GOOD DEED) */}
                <div className="p-3.5 sm:p-4 border-t border-slate-200/70 dark:border-white/[0.08] bg-slate-50/80 dark:bg-[#12141a]/90 shrink-0">
                  <span className="text-[10.5px] font-black text-slate-500 dark:text-slate-400 block mb-2 text-center uppercase tracking-wider">
                    {isEnglish ? 'Daily Spiritual Sparks' : 'نفحات إيمانية سريعة'}
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.95 }}
                      type="button"
                      onClick={() => {
                        setIsOpen(false);
                        window.dispatchEvent(new CustomEvent('open-random-ayah'));
                      }}
                      className="h-9.5 rounded-[14px] bg-white dark:bg-white/[0.06] hover:bg-emerald-50 dark:hover:bg-emerald-950/30 text-slate-800 dark:text-slate-200 font-black text-[11px] transition-all flex items-center justify-center gap-1.5 px-2 shadow-2xs border border-slate-200/70 dark:border-white/[0.06] cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span className="truncate">{isEnglish ? 'Ayah' : 'آية وتدبر'}</span>
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.95 }}
                      type="button"
                      onClick={() => {
                        setIsOpen(false);
                        window.dispatchEvent(new CustomEvent('open-random-dua'));
                      }}
                      className="h-9.5 rounded-[14px] bg-white dark:bg-white/[0.06] hover:bg-rose-50 dark:hover:bg-rose-950/30 text-slate-800 dark:text-slate-200 font-black text-[11px] transition-all flex items-center justify-center gap-1.5 px-2 shadow-2xs border border-slate-200/70 dark:border-white/[0.06] cursor-pointer"
                    >
                      <DuaHandsIcon className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                      <span className="truncate">{isEnglish ? 'Dua' : 'دعاء مستجاب'}</span>
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.95 }}
                      type="button"
                      onClick={() => {
                        setIsOpen(false);
                        window.dispatchEvent(new CustomEvent('open-good-deed'));
                      }}
                      className="h-9.5 rounded-[14px] bg-white dark:bg-white/[0.06] hover:bg-amber-50 dark:hover:bg-amber-950/30 text-slate-800 dark:text-slate-200 font-black text-[11px] transition-all flex items-center justify-center gap-1.5 px-2 shadow-2xs border border-slate-200/70 dark:border-white/[0.06] cursor-pointer"
                    >
                      <GoodDeedIcon className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span className="truncate">{isEnglish ? 'Deed' : 'باب خير'}</span>
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
};

export default FloatingQuickDial;
