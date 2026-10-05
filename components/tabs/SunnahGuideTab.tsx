import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BookOpen, Heart, Star, CheckCircle2, Sparkles, Quote, Check, 
  Search, Share2, Copy, Flame, Award, ChevronRight, Info, Zap, Bookmark,
  Layers, ArrowRight, X, ExternalLink
} from 'lucide-react';
import { SUNNAHS, SUNNAH_CATEGORIES, Sunnah } from '../../constants/sunnahData';
import useLocalStorage from '../../hooks/useLocalStorage';
import confetti from 'canvas-confetti';
import { toArabicNumerals, useNumberFormatter } from '../../translations';
import { logActivity } from '../../services/activityService';
import { M3_SPRINGS } from '../../utils/m3Motion';
import { AppSearchBar } from '../ui/AppSearchBar';
import type { Profile, Settings } from '../../types';
import CardShareModal, { CardShareData } from '../share/CardShareModal';

interface SunnahGuideTabProps {
  onBack: () => void;
  settings: Settings;
  profile?: Profile;
  setProfile?: React.Dispatch<React.SetStateAction<Profile>>;
}

export const SunnahGuideTab: React.FC<SunnahGuideTabProps> = ({ 
  onBack, 
  settings, 
  profile, 
  setProfile 
}) => {
  const isEnglish = settings?.language === 'en';
  const formatNumber = useNumberFormatter(settings);

  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [selectedSunnah, setSelectedSunnah] = useState<Sunnah | null>(null);
  const [practicedSunnahs, setPracticedSunnahs] = useLocalStorage<string[]>('practiced_sunnahs', []);
  const [bookmarks, setBookmarks] = useLocalStorage<string[]>('sunnah_bookmarks_v1', ['1', '5']);
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [shareCardData, setShareCardData] = useState<CardShareData | null>(null);
  const [isCardShareOpen, setIsCardShareOpen] = useState(false);

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 2500);
  };

  // Daily Sunnah Challenge State
  const dailySunnah = useMemo(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = now.getTime() - start.getTime();
    const oneDay = 1000 * 60 * 60 * 24;
    const dayOfYear = Math.floor(diff / oneDay);
    const index = dayOfYear % SUNNAHS.length;
    return SUNNAHS[index];
  }, []);

  const handleMarkPracticed = (e?: React.MouseEvent, sunnahId?: string) => {
    if (e) e.stopPropagation();
    const idToMark = sunnahId || selectedSunnah?.id;
    if (!idToMark) return;

    const sunnah = SUNNAHS.find(s => s.id === idToMark);
    const isAlreadyPracticed = practicedSunnahs.includes(idToMark);

    if (!isAlreadyPracticed) {
      setPracticedSunnahs(prev => [...prev, idToMark]);
      if ('vibrate' in navigator) navigator.vibrate([15, 30, 15]);
      confetti({
        particleCount: 50,
        spread: 50,
        origin: { y: 0.8 },
        colors: ['#0b57d0', '#10b981', '#ffffff']
      });

      showToast(isEnglish ? 'Sunnah marked as practiced! ✨' : 'تقبل الله منك! تم تسجيل إحياء هذه السنة النبوية 🌱✨');

      if (sunnah && profile && setProfile) {
        logActivity(profile, setProfile, {
          type: 'achievement',
          target: sunnah.title,
          value: 1,
          detail: `أحيى سنة: ${sunnah.title}`
        });
      }
    } else {
      setPracticedSunnahs(prev => prev.filter(id => id !== idToMark));
      if ('vibrate' in navigator) navigator.vibrate(10);
      showToast(isEnglish ? 'Mark removed' : 'تم إلغاء علامة إحياء السنة.');
      
      if (sunnah && profile && setProfile) {
        logActivity(profile, setProfile, {
          type: 'achievement',
          target: sunnah.title,
          value: -1,
          detail: `تراجع عن إحياء سنة: ${sunnah.title}`
        });
      }
    }
  };

  const toggleBookmark = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if ('vibrate' in navigator) navigator.vibrate(10);
    setBookmarks(prev => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter(b => b !== id) : [...prev, id];
      showToast(exists ? (isEnglish ? 'Removed from favorites' : 'تمت الإزالة من المفضلة') : (isEnglish ? 'Saved to favorites' : 'تم الحفظ في المفضلة ⭐'));
      return next;
    });
  };

  const handleCopyHadith = (text: string, title: string) => {
    const textToCopy = `✨ سنة نبوية شريفة: [ ${title} ] ✨\n\nالحديث الشريف:\n"${text}"\n\nتطبيق آجر 💚`;
    navigator.clipboard.writeText(textToCopy);
    if ('vibrate' in navigator) navigator.vibrate(10);
    showToast(isEnglish ? 'Hadith text copied' : 'تم نسخ الحديث الشريف بنجاح! 📋✨');
  };

  const handleShareSunnah = (sunnah: Sunnah, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if ('vibrate' in navigator) navigator.vibrate(8);
    setShareCardData({
      type: 'sunnah',
      title: sunnah.title,
      subtitle: isEnglish ? 'Prophetic Sunnah & Daily Etiquette' : 'سنة نبوية شريفة • إحياء السنن',
      content: sunnah.hadith,
      translation: `${isEnglish ? 'Method of application' : 'طريقة التطبيق'}:\n${sunnah.method}\n\n${isEnglish ? 'Virtue & Reward' : 'فضلها وثوابها'}:\n${sunnah.virtue}`,
      source: sunnah.narrator,
      badge: isEnglish ? 'Prophetic Sunnah' : 'سنة نبوية',
    });
    setIsCardShareOpen(true);
  };

  const filteredSunnahs = useMemo(() => {
    let result = SUNNAHS;
    if (activeCategory === 'bookmarks') {
      result = result.filter(s => bookmarks.includes(s.id));
    } else if (activeCategory !== 'all') {
      result = result.filter(s => s.category === activeCategory);
    }
    if (searchQuery.trim()) {
      const query = searchQuery.trim().toLowerCase();
      result = result.filter(s => 
        s.title.toLowerCase().includes(query) ||
        s.hadith.toLowerCase().includes(query) ||
        s.method.toLowerCase().includes(query) ||
        s.virtue.toLowerCase().includes(query)
      );
    }
    return result;
  }, [activeCategory, bookmarks, searchQuery]);

  const getCategoryIcon = (catId: string) => {
    return SUNNAH_CATEGORIES.find(c => c.id === catId)?.icon || '✨';
  };

  const isDailyChallengeCompleted = practicedSunnahs.includes(dailySunnah.id);
  const progressPercent = Math.round((practicedSunnahs.length / SUNNAHS.length) * 100);

  return (
    <div 
      className="flex flex-col min-h-screen pb-36 pt-2 px-3.5 sm:px-6 max-w-4xl mx-auto w-full select-none bg-[#f8fafd] dark:bg-[#131314] text-[#1f1f1f] dark:text-[#e3e3e3] font-sans transition-colors relative"
      dir={isEnglish ? 'ltr' : 'rtl'}
    >
      {/* 🌟 Floating Toast Notification */}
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
            onClick={selectedSunnah ? () => setSelectedSunnah(null) : onBack}
            className="w-10 h-10 rounded-full flex items-center justify-center bg-[#f0f4f9] hover:bg-[#e4ecf7] dark:bg-[#1e1f24] dark:hover:bg-[#282a33] text-[#444746] dark:text-[#c4c7c5] transition-colors cursor-pointer active:scale-95 border border-slate-200/60 dark:border-white/[0.04] shadow-2xs"
            aria-label="Back"
          >
            <ArrowRight className="w-4 h-4 rtl:rotate-0 ltr:rotate-180" />
          </button>
          
          <div className="flex flex-col text-start">
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1f1f1f] dark:text-[#e3e3e3]">
                {selectedSunnah ? selectedSunnah.title : (isEnglish ? 'Prophetic Sunnahs & Etiquettes' : 'السنن والآداب النبوية')}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff]">
                {toArabicNumerals(practicedSunnahs.length)} / {toArabicNumerals(SUNNAHS.length)}
              </span>
            </div>
            <p className="text-xs font-medium text-[#747775] dark:text-[#8e918f] mt-0.5">
              {isEnglish ? 'Revive neglected prophetic sunnahs in daily life' : 'دليل إحياء السنن المهجورة والآداب المحمدية العطرة'}
            </p>
          </div>
        </div>

        {/* Practice Progress Pill */}
        <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.04]">
          <span className="text-xs font-bold text-[#0b57d0] dark:text-[#a8c7fa]">
            {toArabicNumerals(progressPercent)}%
          </span>
          <div className="w-12 h-2 bg-slate-200 dark:bg-zinc-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-[#0b57d0] dark:bg-[#a8c7fa] rounded-full transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </header>

      {/* 🌟 2. MAIN CONTENT: DETAIL OR CATALOG */}
      <AnimatePresence mode="wait">
        {selectedSunnah ? (
          /* 🌟 2.1 DETAILED SUNNAH VIEW */
          <motion.div
            key="sunnah-detail-view"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={M3_SPRINGS.expressiveSpatial}
            className="space-y-4 pt-1"
          >
            {/* Category & Status Card */}
            <div className="p-5 sm:p-6 rounded-[28px] bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.05] shadow-2xs text-start space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl">
                    {getCategoryIcon(selectedSunnah.category)}
                  </span>
                  <span className="text-xs font-bold text-[#0b57d0] dark:text-[#a8c7fa]">
                    {SUNNAH_CATEGORIES.find(c => c.id === selectedSunnah.category)?.name}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => toggleBookmark(selectedSunnah.id)}
                    className={`p-2 rounded-full transition-colors cursor-pointer ${
                      bookmarks.includes(selectedSunnah.id) ? 'text-amber-500 bg-amber-500/15' : 'text-[#747775] dark:text-[#8e918f] hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" fill={bookmarks.includes(selectedSunnah.id) ? "currentColor" : "none"} />
                  </button>
                  <button
                    onClick={() => handleShareSunnah(selectedSunnah)}
                    className="p-2 rounded-full text-[#747775] dark:text-[#8e918f] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black font-amiri text-[#1f1f1f] dark:text-[#e3e3e3]">
                {selectedSunnah.title}
              </h2>
            </div>

            {/* Hadith Quote Card */}
            <div className="p-5 sm:p-6 rounded-[28px] bg-[#e8f5e9] dark:bg-[#0b2912]/30 border border-[#c8e6c9] dark:border-[#1b5e20]/40 text-start space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#1b5e20] dark:text-[#a5d6a7] flex items-center gap-1.5">
                  <Quote className="w-4 h-4" />
                  <span>{isEnglish ? 'Noble Hadith' : 'نص الحديث الشريف'}</span>
                </span>
                <span className="text-[11px] font-medium text-[#747775] dark:text-[#8e918f] bg-black/5 dark:bg-white/10 px-2.5 py-0.5 rounded-full">
                  {selectedSunnah.narrator}
                </span>
              </div>

              <p className="font-amiri text-lg sm:text-xl font-bold text-[#1f1f1f] dark:text-[#e3e3e3] leading-loose">
                « {selectedSunnah.hadith} »
              </p>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => handleCopyHadith(selectedSunnah.hadith, selectedSunnah.title)}
                  className="px-3.5 py-1.5 rounded-full bg-white dark:bg-[#1e1f24] text-[#1f1f1f] dark:text-[#e3e3e3] border border-slate-200/60 dark:border-white/[0.08] text-xs font-bold flex items-center gap-1.5 shadow-2xs hover:bg-slate-50 cursor-pointer active:scale-95"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{isEnglish ? 'Copy Hadith' : 'نسخ الحديث'}</span>
                </button>
              </div>
            </div>

            {/* How to Practice Card */}
            <div className="p-5 rounded-[26px] bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.05] text-start space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400">
                <Info className="w-4 h-4" />
                <span>{isEnglish ? 'How to practice in daily life:' : 'طريقة التطبيق والعمل بها:'}</span>
              </div>
              <p className="text-xs sm:text-sm text-[#444746] dark:text-[#c4c7c5] font-medium leading-relaxed font-sans">
                {selectedSunnah.method}
              </p>
            </div>

            {/* Virtue & Reward Card */}
            <div className="p-5 rounded-[26px] bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.05] text-start space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#0b57d0] dark:text-[#a8c7fa]">
                <Star className="w-4 h-4" />
                <span>{isEnglish ? 'Virtue & Spiritual Reward:' : 'الفضل والأثر الإيماني:'}</span>
              </div>
              <p className="text-xs sm:text-sm text-[#444746] dark:text-[#c4c7c5] font-medium leading-relaxed font-sans">
                {selectedSunnah.virtue}
              </p>
            </div>

            {/* Action Bar */}
            <div className="pt-2 flex items-center gap-3">
              <button
                onClick={(e) => handleMarkPracticed(e)}
                className={`flex-1 py-3.5 rounded-full font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-2xs active:scale-95 ${
                  practicedSunnahs.includes(selectedSunnah.id)
                    ? 'bg-[#10b981] text-white'
                    : 'bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {practicedSunnahs.includes(selectedSunnah.id)
                    ? (isEnglish ? 'Practiced today ✓' : 'تم إحياء السنة اليوم بنجاح ✓')
                    : (isEnglish ? 'Mark as Practiced' : 'تسجيل إحياء هذه السنة')}
                </span>
              </button>

              <button
                onClick={() => setSelectedSunnah(null)}
                className="px-5 py-3.5 rounded-full bg-black/5 dark:bg-white/10 text-[#1f1f1f] dark:text-[#e3e3e3] font-bold text-xs cursor-pointer active:scale-95"
              >
                {isEnglish ? 'Back' : 'الرجوع'}
              </button>
            </div>
          </motion.div>
        ) : (
          /* 🌟 2.2 CATALOG LIST VIEW */
          <motion.div
            key="catalog-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            {/* 🌟 HERO: DAILY SUNNAH CHALLENGE */}
            <motion.div
              layout
              transition={M3_SPRINGS.expressiveSpatial}
              onClick={() => setSelectedSunnah(dailySunnah)}
              className="w-full rounded-[28px] p-5 sm:p-6 bg-[#f0f4f9] dark:bg-[#1e1f24] hover:bg-[#e4ecf7] dark:hover:bg-[#282a33] border border-slate-200/60 dark:border-white/[0.05] shadow-2xs text-start space-y-3 cursor-pointer transition-all relative overflow-hidden"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0b57d0] dark:text-[#a8c7fa] bg-[#c2e7ff] dark:bg-[#004a77] px-2.5 py-0.5 rounded-full inline-block">
                  {isEnglish ? 'Daily Sunnah Challenge' : 'سنة اليوم المقترحة ✨'}
                </span>

                <button
                  type="button"
                  onClick={(e) => handleMarkPracticed(e, dailySunnah.id)}
                  className={`h-8 px-3 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    isDailyChallengeCompleted
                      ? 'bg-[#10b981] text-white'
                      : 'bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49]'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{isDailyChallengeCompleted ? (isEnglish ? 'Done' : 'أُحييت') : (isEnglish ? 'Practice' : 'إحياء')}</span>
                </button>
              </div>

              <div>
                <h3 className="text-lg sm:text-xl font-black font-amiri text-[#1f1f1f] dark:text-[#e3e3e3]">
                  {dailySunnah.title}
                </h3>
                <p className="text-xs text-[#444746] dark:text-[#c4c7c5] font-medium mt-1 line-clamp-2 leading-relaxed">
                  « {dailySunnah.hadith} »
                </p>
              </div>
            </motion.div>

            {/* 🌟 UNIFIED SEARCH BAR */}
            <AppSearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder={isEnglish ? 'Search sunnahs, hadiths, or etiquettes...' : 'ابحث في السنن، الأحاديث، أو الآداب النبوية...'}
              size="sm"
              themeStyle={settings?.appStyle}
            />

            {/* 🌟 FILTER CHIPS */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              <button
                onClick={() => {
                  if ('vibrate' in navigator) navigator.vibrate(8);
                  setActiveCategory('all');
                }}
                className={`h-9 px-4 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
                  activeCategory === 'all'
                    ? 'bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] shadow-2xs'
                    : 'bg-[#f0f4f9] dark:bg-[#1e1f24] hover:bg-[#e4ecf7] dark:hover:bg-[#282a33] text-[#444746] dark:text-[#c4c7c5] border border-slate-200/60 dark:border-white/[0.04]'
                }`}
              >
                {isEnglish ? 'All Sunnahs' : 'جميع السنن'} ({toArabicNumerals(SUNNAHS.length)})
              </button>

              <button
                onClick={() => {
                  if ('vibrate' in navigator) navigator.vibrate(8);
                  setActiveCategory('bookmarks');
                }}
                className={`h-9 px-3.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
                  activeCategory === 'bookmarks'
                    ? 'bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] shadow-2xs'
                    : 'bg-[#f0f4f9] dark:bg-[#1e1f24] text-[#444746] dark:text-[#c4c7c5] border border-slate-200/60 dark:border-white/[0.04]'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>{isEnglish ? 'Favorites' : 'المفضلة'} ({toArabicNumerals(bookmarks.length)})</span>
              </button>

              {SUNNAH_CATEGORIES.map(cat => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => {
                      if ('vibrate' in navigator) navigator.vibrate(8);
                      setActiveCategory(cat.id);
                    }}
                    className={`h-9 px-3.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
                      isActive
                        ? 'bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] shadow-2xs'
                        : 'bg-[#f0f4f9] dark:bg-[#1e1f24] hover:bg-[#e4ecf7] dark:hover:bg-[#282a33] text-[#444746] dark:text-[#c4c7c5] border border-slate-200/60 dark:border-white/[0.04]'
                    }`}
                  >
                    <span>{cat.icon}</span>
                    <span>{cat.name}</span>
                  </button>
                );
              })}
            </div>

            {/* 🌟 SUNNAHS GRID (M3 TONAL CARDS) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 pt-1">
              <AnimatePresence mode="popLayout">
                {filteredSunnahs.map(sunnah => {
                  const isPracticed = practicedSunnahs.includes(sunnah.id);
                  const isBookmarked = bookmarks.includes(sunnah.id);

                  return (
                    <motion.div
                      key={sunnah.id}
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={M3_SPRINGS.expressiveSpatial}
                      onClick={() => setSelectedSunnah(sunnah)}
                      className={`p-4 sm:p-5 rounded-[24px] border transition-all cursor-pointer text-start space-y-3 flex flex-col justify-between ${
                        isPracticed
                          ? 'bg-[#e8f5e9] dark:bg-[#0b2912]/30 border-[#c8e6c9] dark:border-[#1b5e20]/40 shadow-2xs'
                          : 'bg-[#f0f4f9] dark:bg-[#1e1f24] hover:bg-[#e4ecf7] dark:hover:bg-[#282a33] border-slate-200/60 dark:border-white/[0.05] shadow-2xs'
                      }`}
                    >
                      {/* Top: Icon + Title + Actions */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#0b57d0] dark:text-[#a8c7fa] flex items-center gap-1.5">
                            <span>{getCategoryIcon(sunnah.category)}</span>
                            <span>{SUNNAH_CATEGORIES.find(c => c.id === sunnah.category)?.name}</span>
                          </span>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={(e) => handleShareSunnah(sunnah, e)}
                              className="p-1.5 rounded-full text-[#747775] dark:text-[#8e918f] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                              title={isEnglish ? 'Share as Islamic Card' : 'مشاركة كبطاقة مصممة'}
                            >
                              <Share2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => toggleBookmark(sunnah.id, e)}
                              className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                                isBookmarked ? 'text-amber-500 bg-amber-500/15' : 'text-[#747775] dark:text-[#8e918f] hover:bg-black/5 dark:hover:bg-white/5'
                              }`}
                            >
                              <Bookmark className="w-3.5 h-3.5" fill={isBookmarked ? "currentColor" : "none"} />
                            </button>
                          </div>
                        </div>

                        <h4 className="text-base sm:text-lg font-black font-amiri text-[#1f1f1f] dark:text-[#e3e3e3] leading-snug break-words">
                          {sunnah.title}
                        </h4>

                        <p className="text-xs text-[#747775] dark:text-[#8e918f] leading-relaxed break-words">
                          « {sunnah.hadith} »
                        </p>
                      </div>

                      {/* Bottom Action */}
                      <div className="pt-2 border-t border-slate-200/50 dark:border-white/[0.04] flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={(e) => handleMarkPracticed(e, sunnah.id)}
                          className={`h-8 px-3 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-2xs ${
                            isPracticed
                              ? 'bg-[#10b981] text-white'
                              : 'bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49]'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>{isPracticed ? (isEnglish ? 'Practiced' : 'أُحييت') : (isEnglish ? 'Practice' : 'إحياء')}</span>
                        </button>

                        <span className="text-[11px] font-bold text-[#747775] dark:text-[#8e918f] flex items-center gap-0.5">
                          <span>{isEnglish ? 'Details' : 'التفاصيل'}</span>
                          <ArrowRight className="w-3 h-3 rtl:rotate-180" />
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Islamic Card Share Modal */}
      <CardShareModal
        isOpen={isCardShareOpen}
        onClose={() => setIsCardShareOpen(false)}
        data={shareCardData}
        isEnglish={isEnglish}
      />
    </div>
  );
};

export default SunnahGuideTab;
