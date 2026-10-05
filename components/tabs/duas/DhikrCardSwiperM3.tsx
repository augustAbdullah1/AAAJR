import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import { 
  CheckCircle2, ChevronLeft, ChevronRight, Share2, Volume2, 
  RotateCcw, Sparkles, Copy, Check, Heart, ArrowRight, ArrowLeft,
  VolumeX, ZoomIn, ZoomOut, CheckCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';
import type { Dua, DuaCategory, Profile, Settings } from '../../../types';
import { toArabicNumerals } from '../../../translations';
import { M3_SPRINGS } from '../../../utils/m3Motion';
import { logActivity } from '../../../services/activityService';
import CardShareModal, { CardShareData } from '../../share/CardShareModal';

interface DhikrCardSwiperM3Props {
  category: DuaCategory;
  onClose: () => void;
  onShare?: (text: string, category: string) => void;
  favorites: number[];
  onToggleFavorite: (id: number, name: string) => void;
  settings: Settings;
  profile: Profile;
  setProfile: React.Dispatch<React.SetStateAction<Profile>>;
  isEnglish?: boolean;
}

export const DhikrCardSwiperM3: React.FC<DhikrCardSwiperM3Props> = ({
  category,
  onClose,
  onShare,
  favorites,
  onToggleFavorite,
  settings,
  profile,
  setProfile,
  isEnglish = false
}) => {
  const is3D = false;
  const items = category.duas;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1); // 1 for next, -1 for prev
  const [count, setCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [fontSize, setFontSize] = useState<number>(22); // px optimized for legibility
  const [copied, setCopied] = useState(false);
  const [isCardShareOpen, setIsCardShareOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [justCompleted, setJustCompleted] = useState(false);
  const [autoAdvanceTimer, setAutoAdvanceTimer] = useState<NodeJS.Timeout | null>(null);
  const totalPraisesLoggedRef = useRef<number>(0);

  const currentItem = items[currentIndex] || items[0];
  const target = currentItem?.repeat || 1;

  // Reset count whenever card index changes
  useEffect(() => {
    setCount(0);
    setJustCompleted(false);
    if (autoAdvanceTimer) {
      clearTimeout(autoAdvanceTimer);
      setAutoAdvanceTimer(null);
    }
  }, [currentIndex]);

  // Clean speech synthesis on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (autoAdvanceTimer) clearTimeout(autoAdvanceTimer);
    };
  }, []);

  const triggerHaptic = (pattern: number | number[] = 15) => {
    if ('vibrate' in navigator && settings.vibration !== false) {
      navigator.vibrate(pattern);
    }
  };

  // Play audio recitation for current card
  const handlePlayAudio = () => {
    if (!currentItem) return;
    if (isPlaying) {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsPlaying(false);
      return;
    }

    setIsPlaying(true);
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const cleanText = currentItem.ARABIC_TEXT.replace(/[^\u0600-\u06FF\s]/g, '');
        const utterance = new SpeechSynthesisUtterance(cleanText || currentItem.ARABIC_TEXT);
        utterance.lang = 'ar-SA';
        utterance.rate = 0.85;
        utterance.onend = () => setIsPlaying(false);
        utterance.onerror = () => setIsPlaying(false);
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);
      } else {
        setIsPlaying(false);
      }
    } catch {
      setIsPlaying(false);
    }
  };

  const handleCopy = () => {
    if (!currentItem) return;
    triggerHaptic(10);
    navigator.clipboard.writeText(`${currentItem.ARABIC_TEXT}\n[${currentItem.TRANSLATED_TEXT || category.TITLE}]`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Increment mini-tasbih and auto-advance
  const handleTap = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (justCompleted) return;

    triggerHaptic(15);
    const nextCount = count + 1;
    totalPraisesLoggedRef.current += 1;

    // Log progress
    logActivity(profile, setProfile, {
      type: 'tasbih',
      target: currentItem.ARABIC_TEXT.substring(0, 30),
      value: 1,
      detail: `تسبيح: ${category.TITLE}`
    });

    if (nextCount >= target) {
      // Completed this dhikr!
      setCount(target);
      setJustCompleted(true);
      triggerHaptic([30, 40, 30]);

      // Trigger automatic transition to next card after 380ms!
      const timer = setTimeout(() => {
        advanceToNext();
      }, 380);
      setAutoAdvanceTimer(timer);
    } else {
      setCount(nextCount);
    }
  };

  const advanceToNext = () => {
    setDirection(1);
    if (currentIndex + 1 < items.length) {
      setCurrentIndex(prev => prev + 1);
    } else {
      // Completed the entire category!
      setIsFinished(true);
      triggerHaptic([40, 60, 40, 60]);
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#0d9488', '#10b981', '#f59e0b', '#6366f1', '#ffffff']
      });
      logActivity(profile, setProfile, {
        type: 'dua',
        target: category.TITLE,
        value: items.length,
        detail: `أتم كامل أذكار: ${category.TITLE} (${totalPraisesLoggedRef.current} تسبيحة)`
      });
    }
  };

  const goToPrev = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (currentIndex > 0) {
      triggerHaptic(10);
      setDirection(-1);
      setCurrentIndex(prev => prev - 1);
    }
  };

  const goToNextManual = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    triggerHaptic(10);
    advanceToNext();
  };

  const restartDeck = () => {
    setDirection(1);
    setCurrentIndex(0);
    setCount(0);
    setIsFinished(false);
    totalPraisesLoggedRef.current = 0;
  };

  // Celebration Finished Screen
  if (isFinished) {
    return (
      <div 
        className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6 bg-[#0f1117]/95 backdrop-blur-xl text-center select-none"
        dir={isEnglish ? 'ltr' : 'rtl'}
      >
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={M3_SPRINGS.expressiveSpatial}
          className="relative mb-6"
        >
          <div className="w-28 h-28 rounded-[36px] bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center text-white shadow-[0_12px_40px_rgba(13,148,136,0.5)] border border-white/20">
            <CheckCheck className="w-14 h-14" />
          </div>
          <div className="absolute -bottom-2 -end-2 w-10 h-10 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center font-black shadow-md">
            ✨
          </div>
        </motion.div>

        <motion.h2 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl sm:text-4xl font-black font-amiri text-white tracking-tight mb-2"
        >
          {isEnglish ? 'May Allah Accept Your Adhkar' : 'تقبّل الله طاعتكم وأثابكم'}
        </motion.h2>

        <motion.p 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-sm sm:text-base text-slate-300 font-amiri max-w-sm mb-6 leading-relaxed"
        >
          {isEnglish 
            ? `You have successfully completed ${category.TITLE} with all ${items.length} supplications.`
            : `أتممت قراءة كامل ${category.TITLE} بعدد ${items.length} ذِكراً مباركاً، جعله الله حصناً ونوراً لك.`}
        </motion.p>

        {/* Stats Pill */}
        <div className="flex items-center gap-3 mb-8">
          <div className="px-4 py-2 rounded-2xl bg-white/10 border border-white/15 text-white text-xs font-black font-mono">
            <span>{toArabicNumerals(items.length)}</span> {isEnglish ? 'Cards' : 'أذكار'}
          </div>
          <div className="px-4 py-2 rounded-2xl bg-teal-500/20 border border-teal-500/40 text-teal-300 text-xs font-black font-mono">
            <span>{toArabicNumerals(totalPraisesLoggedRef.current)}</span> {isEnglish ? 'Praises' : 'تسبيحة'}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 flex-wrap justify-center">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={restartDeck}
            className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white font-black font-amiri text-sm flex items-center gap-2 cursor-pointer shadow-xs"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{isEnglish ? 'Repeat Category' : 'إعادة الأذكار'}</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onClose}
            className="px-8 py-3.5 rounded-full bg-gradient-to-r from-teal-500 to-emerald-500 text-white font-black font-amiri text-sm flex items-center gap-2 cursor-pointer shadow-[0_8px_30px_rgba(13,148,136,0.4)]"
          >
            <Check className="w-5 h-5" />
            <span>{isEnglish ? 'Done & Return' : 'تم والعودة للأقسام'}</span>
          </motion.button>
        </div>
      </div>
    );
  }

  const progressPercentage = ((currentIndex + 1) / items.length) * 100;
  const isFav = favorites.includes(currentItem.ID);

  // 🎴 3D Card Elevation & Send-To-Back Flip Animation Variants
  const cardStackVariants: Variants = {
    enter: (dir: number) => ({
      scale: dir > 0 ? 0.92 : 1.06,
      y: dir > 0 ? 40 : -50,
      opacity: dir > 0 ? 0.5 : 0,
      rotateX: dir > 0 ? 8 : -8,
      zIndex: dir > 0 ? 10 : 30,
    }),
    center: {
      scale: 1,
      y: 0,
      opacity: 1,
      rotateX: 0,
      zIndex: 20,
      transition: {
        type: 'spring' as const,
        stiffness: 280,
        damping: 26,
        mass: 0.85,
      }
    },
    exit: (dir: number) => ({
      // Current card elevates up into air, scales slightly, and slides back behind the deck
      scale: dir > 0 ? 1.04 : 0.9,
      y: dir > 0 ? -85 : 45,
      opacity: 0,
      rotateX: dir > 0 ? -14 : 10,
      zIndex: dir > 0 ? 30 : 5,
      transition: {
        duration: 0.36,
        ease: [0.32, 0.72, 0, 1]
      }
    })
  };

  return (
    <div 
      className="fixed inset-0 z-50 bg-[#0f1117] flex flex-col font-sans select-none overflow-hidden"
      dir={isEnglish ? 'ltr' : 'rtl'}
      style={{ perspective: 1200 }}
    >
      {/* Dynamic atmospheric lighting */}
      <div className="absolute top-0 inset-x-0 h-64 bg-gradient-to-b from-teal-500/15 via-emerald-500/5 to-transparent blur-3xl pointer-events-none" />

      {/* 1. TOP APP BAR (Fixed shrink-0) */}
      <header className="relative z-20 shrink-0 px-4 pt-[max(env(safe-area-inset-top,0px),16px)] pb-2.5 flex items-center justify-between gap-2 border-b border-white/[0.08]">
        {/* Back / Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/15 active:scale-95 text-white flex items-center justify-center transition-all cursor-pointer border border-white/10 shadow-xs"
          title={isEnglish ? 'Close' : 'إغلاق والعودة'}
        >
          {isEnglish ? <ArrowLeft className="w-5 h-5" /> : <ArrowRight className="w-5 h-5" />}
        </button>

        {/* Category Title & Step Counter */}
        <div className="text-center min-w-0 flex-1">
          <h2 className="text-sm font-black font-amiri text-white tracking-tight truncate">
            {category.TITLE}
          </h2>
          <div className="text-[11px] font-bold font-mono text-teal-400 mt-0.5">
            <span>{toArabicNumerals(currentIndex + 1)}</span>
            <span className="text-white/40 mx-1">/</span>
            <span>{toArabicNumerals(items.length)}</span>
          </div>
        </div>

        {/* Font size & Sound tools */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setFontSize(prev => Math.min(prev + 2, 32))}
            className="w-9 h-9 rounded-full bg-white/[0.08] hover:bg-white/15 text-white text-xs font-black flex items-center justify-center transition-all cursor-pointer"
            title="تكبير الخط"
          >
            A+
          </button>
          <button
            type="button"
            onClick={() => setFontSize(prev => Math.max(prev - 2, 16))}
            className="w-9 h-9 rounded-full bg-white/[0.08] hover:bg-white/15 text-white text-xs font-black flex items-center justify-center transition-all cursor-pointer"
            title="تصغير الخط"
          >
            A-
          </button>
          <button
            type="button"
            onClick={handlePlayAudio}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer ${
              isPlaying 
                ? 'bg-teal-500 text-white animate-pulse' 
                : 'bg-white/[0.08] hover:bg-white/15 text-white'
            }`}
            title="استماع للذكر"
          >
            {isPlaying ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* 2. M3 LINEAR PROGRESS BAR (Fixed shrink-0) */}
      <div className="w-full px-4 pt-2 pb-1 relative z-20 shrink-0">
        <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-teal-500 via-emerald-400 to-teal-400"
            initial={false}
            animate={{ width: `${progressPercentage}%` }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          />
        </div>
      </div>

      {/* 3. MAIN CARD SWIPER CONTAINER (Flex-1 min-h-0 with Physical Card Deck Perspective) */}
      <main 
        onClick={() => handleTap()}
        className="flex-1 min-h-0 relative z-10 px-4 py-2 flex flex-col items-center justify-center cursor-pointer select-none max-w-lg mx-auto w-full"
      >
        <div className="relative w-full h-full max-h-[560px] flex items-center justify-center">
          {/* Card Deck Peeking Background (Next Card in stack behind) */}
          {currentIndex + 1 < items.length && (
            <div 
              aria-hidden="true"
              className="absolute inset-x-2 top-3 bottom-0 rounded-[32px] sm:rounded-[38px] bg-[#14161f] border border-white/[0.06] pointer-events-none transform translate-y-3.5 scale-[0.95] opacity-60 z-0 shadow-lg"
            />
          )}
          {currentIndex + 2 < items.length && (
            <div 
              aria-hidden="true"
              className="absolute inset-x-4 top-6 bottom-0 rounded-[32px] sm:rounded-[38px] bg-[#101218] border border-white/[0.03] pointer-events-none transform translate-y-7 scale-[0.90] opacity-30 -z-10"
            />
          )}

          {/* Active Animated Card with 3D Flip/Elevation */}
          <AnimatePresence mode="popLayout" custom={direction} initial={false}>
            <motion.div
              key={currentItem.ID}
              custom={direction}
              variants={cardStackVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="w-full h-full max-h-full rounded-[32px] sm:rounded-[38px] bg-[#1a1d24] border border-white/10 p-5 sm:p-7 flex flex-col justify-between shadow-[0_20px_50px_rgba(0,0,0,0.65)] relative overflow-hidden text-start will-change-transform"
            >
              {/* Card Background Ambient Glow */}
              <div className="absolute -top-16 -end-16 w-40 h-40 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

              {/* Top Toolbar inside card (shrink-0) */}
              <div className="shrink-0 flex items-center justify-between gap-2 pb-2.5 border-b border-white/[0.08] relative z-10" onClick={e => e.stopPropagation()}>
                {/* Category / Repeat Badge */}
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-black font-amiri bg-teal-500/15 border border-teal-500/30 text-teal-300">
                    {category.TITLE}
                  </span>
                  {target > 1 && (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold font-mono bg-amber-500/15 border border-amber-500/30 text-amber-300">
                      {toArabicNumerals(target)} {isEnglish ? 'times' : 'مرات'}
                    </span>
                  )}
                </div>

                {/* Action Icons: Favorite, Copy, Share */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(currentItem.ID, currentItem.ARABIC_TEXT)}
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                      isFav ? 'bg-rose-500/20 text-rose-400' : 'text-slate-400 hover:text-white hover:bg-white/10'
                    }`}
                    title="المفضلة"
                  >
                    <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                  </button>

                  <button
                    type="button"
                    onClick={handleCopy}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                    title="نسخ الذكر"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(10);
                      setIsCardShareOpen(true);
                      if (onShare) onShare(currentItem.ARABIC_TEXT, category.TITLE);
                    }}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-teal-300 hover:text-white hover:bg-white/10 transition-colors"
                    title={isEnglish ? "Share as Card" : "مشاركة كبطاقة مصممة"}
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Scrollable Dhikr Arabic Body Text Area (Guaranteed no overflow clipping on any device) */}
              <div className="flex-1 min-h-0 overflow-y-auto custom-scroll py-3 sm:py-4 px-1 relative z-10 flex flex-col justify-start">
                <p 
                  className="font-black font-amiri text-white leading-[2.1] sm:leading-[2.2] text-start tracking-wide select-text drop-shadow-sm my-auto"
                  style={{ fontSize: `${fontSize}px` }}
                >
                  {currentItem.ARABIC_TEXT}
                </p>

                {/* Hadith / Reference Attribution */}
                {currentItem.TRANSLATED_TEXT && (
                  <div className="mt-3 pt-2.5 border-t border-white/[0.06] text-xs font-bold text-teal-400/90 font-amiri flex items-center gap-1.5 shrink-0">
                    <Sparkles className="w-3.5 h-3.5 shrink-0 text-teal-400" />
                    <span>{currentItem.TRANSLATED_TEXT}</span>
                  </div>
                )}
              </div>

              {/* Card Footer Touch Hint (shrink-0) */}
              <div className="shrink-0 text-center pt-2 border-t border-white/[0.05] relative z-10 text-[11px] font-bold text-slate-400">
                {target > 1 
                  ? (isEnglish ? 'Tap screen or Tasbih dial to count' : 'المس الشاشة أو المسبحة للتسبيح والانتقال التلقائي')
                  : (isEnglish ? 'Tap screen to advance to next' : 'المس الشاشة للانتقال للذكر التالي')}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* 4. BOTTOM INTERACTION AREA: MINI-TASBIH & NAVIGATION (Strictly Anchored shrink-0) */}
      <footer className="relative z-20 shrink-0 px-4 pb-[max(env(safe-area-inset-bottom,0px),16px)] pt-2 flex items-center justify-between gap-4 max-w-lg mx-auto w-full">
        {/* Previous Card Button */}
        <button
          type="button"
          onClick={goToPrev}
          disabled={currentIndex === 0}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all border ${
            currentIndex === 0
              ? 'opacity-30 border-transparent text-slate-600 cursor-not-allowed'
              : 'bg-white/10 hover:bg-white/20 active:scale-95 text-white border-white/10 cursor-pointer shadow-xs'
          }`}
          title={isEnglish ? 'Previous' : 'السابق'}
        >
          {isEnglish ? <ChevronLeft className="w-6 h-6" /> : <ChevronRight className="w-6 h-6" />}
        </button>

        {/* 🌟 MINI INTERACTIVE DIGITAL TASBIH DIAL (المسبحة المصغرة التفاعلية) 🌟 */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.93 }}
          transition={M3_SPRINGS.expressiveTouch}
          type="button"
          onClick={(e) => handleTap(e)}
          className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#181a20] border-2 border-teal-500/40 flex flex-col items-center justify-center text-white shadow-[0_8px_30px_rgba(13,148,136,0.35)] cursor-pointer overflow-hidden group shrink-0"
        >
          {/* Subtle Ambient Radial Glow */}
          <div className="absolute inset-0 bg-gradient-to-tr from-teal-500/20 via-transparent to-transparent pointer-events-none" />

          {/* SVG Circular Progress Ring */}
          <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none p-1" viewBox="0 0 100 100">
            <circle 
              cx="50" cy="50" r="42" 
              fill="none" 
              stroke="rgba(255,255,255,0.08)" 
              strokeWidth="5" 
            />
            <motion.circle 
              cx="50" cy="50" r="42" 
              fill="none" 
              stroke="#14b8a6" 
              strokeWidth="5"
              strokeDasharray="263.89"
              initial={{ strokeDashoffset: 263.89 }}
              animate={{ strokeDashoffset: 263.89 - (263.89 * (count / target)) }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              strokeLinecap="round"
            />
          </svg>

          {/* Inner Counter Content */}
          <div className="relative z-10 flex flex-col items-center justify-center">
            {target > 1 ? (
              <>
                <span className="text-2xl sm:text-3xl font-black font-mono tracking-tight text-white group-hover:text-teal-300 transition-colors">
                  {toArabicNumerals(target - count)}
                </span>
                <span className="text-[9px] font-black font-amiri text-teal-400 mt-0.5">
                  {count === target ? '✓ تم' : 'متبقي'}
                </span>
              </>
            ) : (
              <div className="flex flex-col items-center">
                <span className="text-xs font-black font-amiri text-teal-300">
                  {isEnglish ? 'Next' : 'التالي'}
                </span>
                <span className="text-[10px] text-white/50">1/1</span>
              </div>
            )}
          </div>
        </motion.button>

        {/* Next Card Button (Manual skip if desired) */}
        <button
          type="button"
          onClick={goToNextManual}
          className="w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 active:scale-95 text-white flex items-center justify-center transition-all border border-white/10 cursor-pointer shadow-xs"
          title={isEnglish ? 'Next' : 'التالي'}
        >
          {isEnglish ? <ChevronRight className="w-6 h-6" /> : <ChevronLeft className="w-6 h-6" />}
        </button>
      </footer>

      {/* 🌟 Card Share Modal with Watermark 🌟 */}
      <CardShareModal
        isOpen={isCardShareOpen}
        onClose={() => setIsCardShareOpen(false)}
        isEnglish={isEnglish}
        data={{
          type: 'dua',
          title: category.TITLE,
          badge: category.TITLE,
          content: currentItem.ARABIC_TEXT,
          translation: currentItem.TRANSLATED_TEXT,
          source: isEnglish ? 'Authentic Dhikr & Supplications' : 'أذكار وأدعية مأثورة',
        }}
      />
    </div>
  );
};

export default DhikrCardSwiperM3;
