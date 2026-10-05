import React, { useRef, useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  RotateCcw, 
  Clock, 
  Sun, 
  Moon, 
  ChevronRight, 
  ChevronLeft, 
  Calendar, 
  X,
  Eye,
  Bell,
  LayoutGrid,
  Globe
} from 'lucide-react';
import { CelestialSunMesh, CelestialMoonMesh } from '../../prayer/CelestialBodiesMesh';
import type { Settings } from '../../../types';
import { M3_SPRINGS } from '../../../utils/m3Motion';
import { triggerHaptic } from '../../../utils/haptics';

interface PrayerHeroM3CardProps {
  displayedPrayerKey: string;
  prayerNameAr: string;
  prayerNameEn: string;
  prayerTimeFormatted: string;
  countdownStr: string;
  progressPercent: number;
  isAutoNext: boolean;
  onResetToAutoNext: () => void;
  sliderPercent: number;
  isDragging: boolean;
  dragInfo?: { key: string; timeFormatted: string };
  formatNumber: (num: any) => string;
  onCyclePrayer: () => void;
  onDirectDrag: (pct: number) => void;
  onDirectDragEnd: () => void;
  settings: Settings;
  isEnglish?: boolean;
  // Date Exploration Mode Props (معاينة مواقيت الأيام القادمة بالضغط المطول)
  dateOffset: number;
  onNextDay: () => void;
  onPrevDay: () => void;
  onResetDateToToday: () => void;
  isPreviewMode: boolean;
  onTogglePreviewMode: (val?: boolean) => void;
  formattedPreviewDate?: string;
  relativeDayLabel?: string;
  // Adhan proximity pulse prop
  isNearAdhan?: boolean;
}

export const PrayerHeroM3Card: React.FC<PrayerHeroM3CardProps> = ({
  displayedPrayerKey,
  prayerNameAr,
  prayerNameEn,
  prayerTimeFormatted,
  countdownStr,
  progressPercent,
  isAutoNext,
  onResetToAutoNext,
  sliderPercent,
  isDragging,
  dragInfo,
  formatNumber,
  onCyclePrayer,
  onDirectDrag,
  onDirectDragEnd,
  settings,
  isEnglish = false,
  dateOffset,
  onNextDay,
  onPrevDay,
  onResetDateToToday,
  isPreviewMode,
  onTogglePreviewMode,
  formattedPreviewDate,
  relativeDayLabel,
  isNearAdhan = false
}) => {
  const isLuxe = false;
  const isRawdah = false;
  const isOled = Boolean((settings.highContrastMode || settings.oledMode) && (settings.appearanceMode === 'dark' || settings.appearanceMode === 'auto'));
  const enableGradient = settings.prayerWidgetGradient !== false && !isOled;
  const enableProximityPulse = settings.prayerProximityPulse !== false && isNearAdhan && !isPreviewMode && dateOffset === 0;

  const cardRef = useRef<HTMLDivElement>(null);
  const pointerStartRef = useRef<{ x: number; y: number; startPct: number; hasMoved: boolean; lastVibeNode: number } | null>(null);
  const moveRafRef = useRef<number | null>(null);
  const longPressTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isLongPressTriggeredRef = useRef<boolean>(false);

  // Prayer nodes positions along the 0-100% arc for haptic snapping
  const prayerArcNodes = useMemo(() => [
    { key: 'Fajr', pct: 8, nameAr: 'الفجر', nameEn: 'Fajr' },
    { key: 'Sunrise', pct: 24, nameAr: 'الشروق', nameEn: 'Sunrise' },
    { key: 'Dhuhr', pct: 50, nameAr: 'الظهر', nameEn: 'Dhuhr' },
    { key: 'Asr', pct: 70, nameAr: 'العصر', nameEn: 'Asr' },
    { key: 'Maghrib', pct: 86, nameAr: 'المغرب', nameEn: 'Maghrib' },
    { key: 'Isha', pct: 96, nameAr: 'العشاء', nameEn: 'Isha' },
  ], []);

  // Card pointer events for long-press detection
  const handleCardPointerDown = (e: React.PointerEvent) => {
    // Don't trigger if clicked on an interactive button
    if ((e.target as HTMLElement).closest('button')) return;
    
    isLongPressTriggeredRef.current = false;
    if (longPressTimerRef.current) clearTimeout(longPressTimerRef.current);

    longPressTimerRef.current = setTimeout(() => {
      isLongPressTriggeredRef.current = true;
      triggerHaptic('heavy');
      onTogglePreviewMode(true);
    }, 460);
  };

  const handleCardPointerUpOrLeave = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}

    pointerStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      startPct: Math.max(0, Math.min(100, sliderPercent)),
      hasMoved: false,
      lastVibeNode: -1
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerStartRef.current) return;
    const dx = e.clientX - pointerStartRef.current.x;
    const dy = e.clientY - pointerStartRef.current.y;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      pointerStartRef.current.hasMoved = true;
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
      }
    }

    if (pointerStartRef.current.hasMoved && onDirectDrag) {
      const clientX = e.clientX;
      if (moveRafRef.current) cancelAnimationFrame(moveRafRef.current);
      moveRafRef.current = requestAnimationFrame(() => {
        if (!pointerStartRef.current) return;
        const currentDx = clientX - pointerStartRef.current.x;
        const cardW = cardRef.current?.clientWidth || Math.max(300, window.innerWidth * 0.9);
        const deltaPct = (currentDx / (cardW * 0.75)) * 100;
        const newPct = Math.max(0, Math.min(100, pointerStartRef.current.startPct + deltaPct));

        // Haptic feedback on passing prayer nodes
        prayerArcNodes.forEach((node, idx) => {
          if (Math.abs(newPct - node.pct) < 3.5 && pointerStartRef.current?.lastVibeNode !== idx) {
            if (pointerStartRef.current) pointerStartRef.current.lastVibeNode = idx;
            triggerHaptic('tick');
          }
        });

        onDirectDrag(newPct);
      });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (moveRafRef.current) cancelAnimationFrame(moveRafRef.current);
    if (!pointerStartRef.current) return;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {}

    const wasTap = !pointerStartRef.current.hasMoved;
    pointerStartRef.current = null;

    if (wasTap) {
      triggerHaptic('selection');
      onCyclePrayer();
    } else {
      onDirectDragEnd();
    }
  };

  // Parabolic coordinates for celestial body inside hero card
  const clampedPct = Math.max(0, Math.min(100, sliderPercent));
  const celestialPos = useMemo(() => {
    const c = clampedPct;
    const x = 12 + (c / 100) * 76;
    const sinRad = Math.sin((c / 100) * Math.PI);
    const y = 19 - sinRad * 11;
    return {
      x,
      y,
      elevation: Math.round(sinRad * 90)
    };
  }, [clampedPct]);

  const isDayTime = displayedPrayerKey === 'Sunrise' || displayedPrayerKey === 'Dhuhr' || displayedPrayerKey === 'Asr';

  // Real-time celestial descriptor badge text
  const celestialDescriptor = useMemo(() => {
    if (isDayTime) {
      if (displayedPrayerKey === 'Sunrise') return isEnglish ? 'Morning Solar Rise' : 'شمس الإشراق';
      if (displayedPrayerKey === 'Dhuhr') return isEnglish ? 'Zenith Sun' : 'شمس الظهيرة';
      return isEnglish ? 'Golden Afternoon Sun' : 'شمس العصر الذهبية';
    } else {
      if (displayedPrayerKey === 'Fajr') return isEnglish ? 'Dawn Crescent' : 'هلال الفجر الصادق';
      if (displayedPrayerKey === 'Maghrib') return isEnglish ? 'Twilight Moon' : 'قمر الشفق والمغرب';
      return isEnglish ? 'Luminous Night Moon' : 'بدر الليل المنير';
    }
  }, [isDayTime, displayedPrayerKey, isEnglish]);

  // Dynamic atmospheric theme gradients
  const themeGradients: Record<string, { light: string; dark: string; accent: string; glow: string }> = {
    Fajr: {
      light: 'from-indigo-600/18 via-blue-500/10 to-slate-50/50',
      dark: 'from-indigo-950/70 via-[#131726]/60 to-[#12141c]',
      accent: '#6366f1',
      glow: 'rgba(99, 102, 241, 0.4)'
    },
    Sunrise: {
      light: 'from-amber-500/20 via-orange-500/12 to-rose-50/50',
      dark: 'from-amber-950/65 via-[#231713]/60 to-[#141215]',
      accent: '#f59e0b',
      glow: 'rgba(245, 158, 11, 0.45)'
    },
    Dhuhr: {
      light: 'from-sky-500/20 via-blue-500/10 to-indigo-50/50',
      dark: 'from-sky-950/65 via-[#111928]/60 to-[#11141c]',
      accent: '#0284c7',
      glow: 'rgba(2, 132, 199, 0.4)'
    },
    Asr: {
      light: 'from-amber-500/20 via-orange-600/12 to-amber-50/50',
      dark: 'from-amber-950/65 via-[#231a14]/60 to-[#141318]',
      accent: '#ea580c',
      glow: 'rgba(234, 88, 12, 0.4)'
    },
    Maghrib: {
      light: 'from-rose-600/20 via-purple-600/12 to-indigo-50/50',
      dark: 'from-rose-950/70 via-purple-950/40 to-[#12131b]',
      accent: '#f43f5e',
      glow: 'rgba(244, 63, 94, 0.45)'
    },
    Isha: {
      light: 'from-blue-900/20 via-indigo-900/12 to-slate-50/50',
      dark: 'from-blue-950/70 via-indigo-950/45 to-[#10121a]',
      accent: '#38bdf8',
      glow: 'rgba(56, 189, 248, 0.4)'
    }
  };

  const currentGrad = themeGradients[displayedPrayerKey] || themeGradients.Dhuhr;
  const isCustomDate = dateOffset !== 0;

  return (
    <motion.div 
      ref={cardRef}
      layout
      onPointerDown={handleCardPointerDown}
      onPointerUp={handleCardPointerUpOrLeave}
      onPointerCancel={handleCardPointerUpOrLeave}
      onPointerLeave={handleCardPointerUpOrLeave}
      animate={{ 
        scale: isPreviewMode ? 0.96 : 1,
        y: isPreviewMode ? -2 : 0,
        boxShadow: enableProximityPulse
          ? [
              '0 0 0px rgba(245, 158, 11, 0)',
              '0 0 28px rgba(245, 158, 11, 0.45)',
              '0 0 0px rgba(245, 158, 11, 0)'
            ]
          : undefined
      }}
      transition={
        enableProximityPulse
          ? { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }
          : M3_SPRINGS.expressiveSpatial
      }
      className={`relative w-full rounded-[26px] sm:rounded-[30px] overflow-hidden transition-all text-start select-none border ${
        isPreviewMode
          ? 'ring-2 ring-[#0b57d0] dark:ring-[#a8c7fa] border-transparent shadow-[0_12px_36px_rgba(11,87,208,0.25)]'
          : enableProximityPulse
            ? 'border-amber-500/70 dark:border-amber-400/60 shadow-lg'
            : isOled
              ? 'bg-[#000000] border-white/12 shadow-none text-white'
              : 'bg-[#ffffff] dark:bg-[#1a1b22] border-slate-200/80 dark:border-white/[0.08] shadow-[0_8px_28px_rgba(0,0,0,0.04)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.5)] text-[#1f1f1f] dark:text-[#f1f3f7]'
      }`}
    >
      {/* Specular top rim flare for high-end feel */}
      <div className="absolute top-0 inset-x-8 h-[1px] bg-gradient-to-r from-transparent via-white/80 dark:via-white/20 to-transparent pointer-events-none z-20" />

      {/* 1. ATMOSPHERIC SKY BACKDROP WITH STARS & AURORAS (CONTROLLED BY GRADIENT SETTING) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {enableGradient && (
          <>
            <div
              className={`absolute inset-0 bg-gradient-to-b ${currentGrad.light} dark:${currentGrad.dark} transition-opacity duration-700 opacity-95`}
            />

            {/* Ambient Dynamic Celestial Glow Aura */}
            <div
              className="absolute w-52 h-52 rounded-full blur-3xl pointer-events-none transition-all duration-300 opacity-70"
              style={{
                left: `${celestialPos.x}%`,
                top: `${celestialPos.y}%`,
                transform: 'translate(-50%, -50%)',
                backgroundColor: currentGrad.glow
              }}
            />
          </>
        )}

        {/* Night Sky Micro-Stars for Fajr/Isha/Maghrib */}
        {!isDayTime && !isOled && (
          <div className="absolute inset-0 pointer-events-none opacity-75 dark:opacity-90">
            <div className="absolute top-3 left-[12%] w-1.5 h-1.5 rounded-full bg-white animate-pulse" style={{ animationDuration: '3.2s' }} />
            <div className="absolute top-6 left-[28%] w-1.5 h-1.5 rounded-full bg-cyan-200 animate-pulse" style={{ animationDuration: '4.5s' }} />
            <div className="absolute top-2 left-[62%] w-1.5 h-1.5 rounded-full bg-white animate-pulse" style={{ animationDuration: '2.8s' }} />
            <div className="absolute top-7 left-[84%] w-2 h-2 rounded-full bg-indigo-200 shadow-[0_0_6px_#a5b4fc] animate-pulse" style={{ animationDuration: '3.8s' }} />
            <div className="absolute top-12 left-[44%] w-1 h-1 rounded-full bg-white opacity-80" />
            <div className="absolute top-10 left-[72%] w-1 h-1 rounded-full bg-cyan-100 opacity-80" />
          </div>
        )}

        {/* Parabolic Guide Arc in Sky */}
        <svg className="absolute inset-x-0 top-0 w-full h-24 opacity-40 dark:opacity-30" viewBox="0 0 100 45" preserveAspectRatio="none">
          <defs>
            <linearGradient id="arcGlowGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#6366f1" stopOpacity="0.3" />
              <stop offset="50%" stopColor="#fbbf24" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.3" />
            </linearGradient>
          </defs>

          <path
            d="M 10 34 Q 50 14 90 34"
            fill="none"
            stroke={isOled ? '#ffffff' : 'url(#arcGlowGrad)'}
            strokeWidth="1"
            strokeDasharray="2,3"
            opacity={isOled ? 0.3 : 1}
          />

          {prayerArcNodes.map(node => {
            const x = 12 + (node.pct / 100) * 76;
            const sinRad = Math.sin((node.pct / 100) * Math.PI);
            const y = 34 - sinRad * 20;
            const isActive = displayedPrayerKey === node.key;
            return (
              <circle
                key={node.key}
                cx={x}
                cy={y}
                r={isActive ? 2.6 : 1.3}
                className={isActive ? 'fill-[#0b57d0] dark:fill-[#a8c7fa] filter drop-shadow-[0_0_4px_#38bdf8]' : 'fill-slate-400/80 dark:fill-white/50'}
              />
            );
          })}
        </svg>
      </div>

      {/* 2. INTERACTIVE CELESTIAL BODY (SUN / MOON) */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="absolute z-20 flex items-center justify-center pointer-events-auto select-none touch-none cursor-grab active:cursor-grabbing transition-transform active:scale-110"
        style={{
          left: `${celestialPos.x}%`,
          top: `${celestialPos.y}%`,
          transform: 'translate(-50%, -50%)',
          willChange: 'left, top, transform'
        }}
        title={isEnglish ? 'Drag or tap to preview prayer times' : 'اسحب لتغيير موقع الشمس/القمر أو انقر للتنقل'}
      >
        <AnimatePresence>
          {isDragging && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.85 }}
              className="absolute -top-9 bg-[#1f1f1f]/95 dark:bg-white/95 text-white dark:text-[#1f1f1f] font-black text-[11px] px-3 py-1 rounded-full shadow-2xl whitespace-nowrap flex items-center gap-1.5 pointer-events-none z-30 border border-white/20 dark:border-black/10 backdrop-blur-md"
            >
              <span className="font-bold">
                {dragInfo 
                  ? (({ Fajr: 'الفجر', Sunrise: 'الشروق', Dhuhr: 'الظهر', Asr: 'العصر', Maghrib: 'المغرب', Isha: 'العشاء' } as Record<string, string>)[dragInfo.key] || dragInfo.key)
                  : prayerNameAr}
              </span>
              <span>•</span>
              <span className="font-mono font-black">{dragInfo ? dragInfo.timeFormatted : prayerTimeFormatted}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {isDayTime ? (
          <CelestialSunMesh
            size={52}
            elevation={celestialPos.elevation}
            isDragging={isDragging}
          />
        ) : (
          <CelestialMoonMesh
            size={48}
            shadowOffset={0}
            isDragging={isDragging}
          />
        )}
      </div>

      {/* 3. HERO CONTENT CONTAINER */}
      <div className="relative z-10 p-3.5 sm:p-4.5 flex flex-col justify-between min-h-[160px] sm:min-h-[170px]">
        {/* Top Badges & Date Stepper Controls Bar */}
        <div className="flex items-center justify-between gap-2">
          {isPreviewMode || isCustomDate ? (
            /* 🌟 INTERACTIVE DATE STEPPER CONTROLS (معاينة غداً والايام القادمة) */
            <div className="flex items-center gap-1.5 bg-black/50 dark:bg-black/70 px-2.5 py-1 rounded-full border border-white/25 backdrop-blur-md shadow-md z-30">
              {/* Left Arrow: Previous Day */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  triggerHaptic('selection');
                  onPrevDay();
                }}
                className="w-6.5 h-6.5 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-all cursor-pointer active:scale-90"
                title={isEnglish ? "Previous Day" : "اليوم السابق"}
              >
                <ChevronLeft className="w-4 h-4 stroke-[2.5]" />
              </button>

              {/* Center Date Pill */}
              <div className="flex items-center gap-1.5 px-2">
                <Calendar className="w-3.5 h-3.5 text-[#a8c7fa]" />
                <span className="text-[11.5px] font-black font-sans text-white whitespace-nowrap">
                  {relativeDayLabel || formattedPreviewDate || (isEnglish ? 'Date Preview' : 'معاينة التاريخ')}
                </span>
              </div>

              {/* Right Arrow: Next Day */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  triggerHaptic('selection');
                  onNextDay();
                }}
                className="w-6.5 h-6.5 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-all cursor-pointer active:scale-90"
                title={isEnglish ? "Next Day" : "اليوم التالي (غداً)"}
              >
                <ChevronRight className="w-4 h-4 stroke-[2.5]" />
              </button>

              {/* Reset to Today Button */}
              {isCustomDate && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerHaptic('impact');
                    onResetDateToToday();
                  }}
                  className="px-2.5 py-0.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white text-[10px] font-black flex items-center gap-1 transition-all cursor-pointer shadow-xs active:scale-95"
                  title={isEnglish ? "Return to Today" : "العودة لليوم"}
                >
                  <RotateCcw className="w-3 h-3 stroke-[2.5]" />
                  <span>{isEnglish ? 'Today' : 'اليوم'}</span>
                </button>
              )}

              {/* Close Preview Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  triggerHaptic('light');
                  onResetDateToToday();
                  onTogglePreviewMode(false);
                }}
                className="w-5.5 h-5.5 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-all cursor-pointer"
                title={isEnglish ? "Exit Preview" : "إنهاء المعاينة"}
              >
                <X className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>
            </div>
          ) : isNearAdhan ? (
            /* 🌟 GENTLE PROXIMITY ADHAN PULSE BADGE */
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/25 text-amber-900 dark:text-amber-200 text-[11px] font-black shadow-xs border border-amber-500/40">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-80" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
              </span>
              <span>{isEnglish ? 'Adhan Approaching' : 'يقترب موعد الأذان'}</span>
            </div>
          ) : isAutoNext ? (
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff] text-[11px] font-black shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[#001d35] dark:bg-[#c2e7ff] animate-pulse shrink-0" />
              <span>{isEnglish ? 'Next Prayer' : 'الصلاة القادمة'}</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5">
              <div className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-amber-500/20 dark:bg-amber-400/25 text-amber-900 dark:text-amber-200 text-[11px] font-black shadow-2xs">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isEnglish ? 'Previewing' : `معاينة: ${prayerNameAr}`}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  onResetToAutoNext();
                }}
                className="px-2.5 py-0.5 rounded-full bg-white/90 hover:bg-white dark:bg-white/15 text-[#1f1f1f] dark:text-[#e3e3e3] text-[10px] font-bold flex items-center gap-1 cursor-pointer active:scale-95 shadow-2xs"
              >
                <RotateCcw className="w-3 h-3 stroke-[2.5]" />
                <span>{isEnglish ? 'Now' : 'الآن'}</span>
              </button>
            </div>
          )}

          {/* Celestial Elevation & Time Pill */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 dark:bg-white/[0.10] text-[#1f1f1f] dark:text-[#e3e3e3] text-[10.5px] font-bold shadow-2xs backdrop-blur-xs border border-slate-200/40 dark:border-white/[0.06]">
            {isDayTime ? (
              <Sun className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            )}
            <span className="font-bold">{celestialDescriptor}</span>
            <span className="text-[10px] font-mono font-black text-[#0b57d0] dark:text-[#a8c7fa]">({celestialPos.elevation}°)</span>
          </div>
        </div>

        {/* Middle: Large Prayer Display & Scheduled Time */}
        <div className="pt-2.5 pb-1">
          <div className="flex items-baseline justify-between gap-3">
            <div>
              <h2 className="text-[28px] sm:text-[34px] font-black text-[#1f1f1f] dark:text-[#ffffff] tracking-tight leading-tight">
                {prayerNameAr}
              </h2>
              <p className="text-[12px] font-black text-[#0b57d0] dark:text-[#a8c7fa] tracking-widest uppercase mt-0.5 font-sans">
                {prayerNameEn}
              </p>
            </div>

            <div className="text-left" dir="ltr">
              <div 
                className="text-[30px] sm:text-[38px] font-black font-mono tracking-tight leading-none tabular-nums"
                style={{ color: isOled ? '#ffffff' : currentGrad.accent }}
              >
                {prayerTimeFormatted}
              </div>
              <div className="text-[10px] font-black text-[#747775] dark:text-[#8e918f] text-end mt-1 uppercase tracking-wider font-sans">
                {isCustomDate 
                  ? (isEnglish ? 'Date Timing' : 'توقيت اليوم المحدد')
                  : (isEnglish ? 'Scheduled' : 'الوقت المحدد')}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom: Countdown Chip & Material 3 Progress Bar */}
        <div className="pt-2.5 border-t border-slate-200/60 dark:border-white/[0.08] space-y-2">
          <div className="flex items-center justify-between text-[12px]">
            <div className="flex items-center gap-2 font-bold text-[#1f1f1f] dark:text-[#e3e3e3]">
              <Clock className={`w-4 h-4 ${enableProximityPulse ? 'text-amber-500 animate-spin' : 'text-[#0b57d0] dark:text-[#a8c7fa]'}`} style={enableProximityPulse ? { animationDuration: '6s' } : undefined} />
              <span className="font-black">
                {isCustomDate 
                  ? (isEnglish ? 'Viewing Date:' : 'معاينة تاريخ:')
                  : (isEnglish ? 'Remaining:' : 'المتبقي:')}
              </span>
              <span className={`font-mono font-black px-2.5 py-0.5 rounded-full text-xs tracking-tight ${
                enableProximityPulse 
                  ? 'text-amber-950 dark:text-amber-100 bg-amber-500/30' 
                  : 'text-[#041e49] dark:text-[#c2e7ff] bg-[#d3e3fd]/90 dark:bg-[#004a77]/70'
              }`}>
                {isCustomDate ? (relativeDayLabel || formattedPreviewDate) : countdownStr}
              </span>
            </div>

            <span className="text-[12px] font-mono font-black text-[#0b57d0] dark:text-[#a8c7fa]">
              {isCustomDate ? (isEnglish ? 'Offset ' + dateOffset : `اليوم ${dateOffset > 0 ? '+' + dateOffset : dateOffset}`) : `${formatNumber(Math.round(progressPercent))}%`}
            </span>
          </div>

          {/* M3 Linear Progress Bar */}
          <div className="w-full h-2.5 rounded-full bg-slate-200/80 dark:bg-white/10 overflow-hidden relative shadow-inner">
            <motion.div
              className={`h-full rounded-full ${
                enableProximityPulse 
                  ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500' 
                  : 'bg-gradient-to-r from-[#0b57d0] to-[#38bdf8] dark:from-[#a8c7fa] dark:to-[#60a5fa]'
              }`}
              initial={false}
              animate={{ width: `${Math.min(100, Math.max(0, isCustomDate ? 100 : progressPercent))}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default PrayerHeroM3Card;
