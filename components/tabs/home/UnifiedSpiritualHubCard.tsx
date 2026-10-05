import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Moon, 
  MapPin, 
  Sparkles, 
  Copy, 
  Check, 
  Navigation, 
  ChevronLeft, 
  ArrowUpRight, 
  Compass, 
  Clock, 
  Calendar,
  Layers,
  Share2,
  BookOpen,
  Info,
  Flame,
  ChevronDown
} from 'lucide-react';
import type { City } from './CityPickerM3Sheet';
import type { Settings } from '../../../types';
import { M3_SPRINGS } from '../../../utils/m3Motion';
import { triggerHaptic } from '../../../utils/haptics';
import { toArabicNumerals } from '../../../translations';
import { NearbyMosquesModal } from '../../modals/NearbyMosquesModal';
import { getLiveNearbyMosques, MosqueItem } from '../../../services/mosqueService';

export interface UnifiedSpiritualHubCardProps {
  selectedCity?: City;
  settings: Settings;
  formatNumber?: (n: any) => string;
  isEnglish?: boolean;
  onShowToast?: (msg: string) => void;
  initialTab?: 'bento' | 'ramadan' | 'mosque' | 'inspiration';
  className?: string;
}

export const UnifiedSpiritualHubCard: React.FC<UnifiedSpiritualHubCardProps> = ({
  selectedCity = { nameAr: 'الرياض', nameEn: 'Riyadh', lat: 24.7136, lng: 46.6753 },
  settings,
  formatNumber = (n) => String(n),
  isEnglish = false,
  onShowToast,
  initialTab = 'bento',
  className = ''
}) => {
  const isLuxe = false;
  const isRawdah = false;
  const isOled = Boolean((settings.highContrastMode || settings.oledMode) && (settings.appearanceMode === 'dark' || settings.appearanceMode === 'auto'));

  const [activeTab, setActiveTab] = useState<'bento' | 'ramadan' | 'mosque' | 'inspiration'>(initialTab);
  const [copied, setCopied] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  // 1. RAMADAN TIMER STATE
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
      } catch {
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
        return;
      }
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / 1000 / 60) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      setTimeLeft({ days, hours, minutes, seconds });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  // 2. NEAREST MOSQUE STATE
  const [nearestMosque, setNearestMosque] = useState<MosqueItem | null>(null);

  useEffect(() => {
    let isCancelled = false;
    const resolveLocation = async () => {
      try {
        const fallbackMosques = await getLiveNearbyMosques(selectedCity.lat, selectedCity.lng);
        if (!isCancelled && fallbackMosques.length > 0) {
          setNearestMosque(fallbackMosques[0]);
        }
      } catch {
        // ignore
      }

      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (pos) => {
            if (isCancelled) return;
            try {
              const live = await getLiveNearbyMosques(pos.coords.latitude, pos.coords.longitude);
              if (!isCancelled && live.length > 0) {
                setNearestMosque(live[0]);
              }
            } catch {
              // ignore
            }
          },
          () => {
            // keep fallback
          },
          { timeout: 8000, maximumAge: 60000 }
        );
      }
    };
    resolveLocation();
    return () => {
      isCancelled = true;
    };
  }, [selectedCity]);

  // 3. DAILY INSPIRATION STATE
  const quoteText = '« مَنْ قَرَأَ حَرْفًا مِنْ كِتَابِ اللَّهِ فَلَهُ بِهِ حَسَنَةٌ، وَالحَسَنَةُ بِعَشْرِ أَمْثَالِهَا »';
  const quoteExplanation = isEnglish 
    ? 'A profound reminder that every single letter read from the Holy Quran brings multiple rewards and divine tranquility.' 
    : 'تذكير نبوي جليل بأن كل حرف يُتلى من كتاب الله تعالى يضاعف الله به الحسنات ويشرح به الصدور.';
  const sourceText = isEnglish ? 'Sunan At-Tirmidhi • Sahih Hadith' : 'سنن الترمذي - حديث صحيح';

  const handleCopy = () => {
    triggerHaptic('light');
    navigator.clipboard.writeText(`${quoteText}\n${quoteExplanation}\n[${sourceText}]`);
    setCopied(true);
    if (onShowToast) onShowToast(isEnglish ? 'Hadith copied to clipboard' : 'تم نسخ الحديث المبارك بنجاح');
    setTimeout(() => setCopied(false), 2200);
  };

  const handleShare = async () => {
    triggerHaptic('selection');
    if (navigator.share) {
      try {
        await navigator.share({
          title: isEnglish ? 'Daily Prophetic Inspiration' : 'نفحة إيمانية يومية',
          text: `${quoteText}\n\n${quoteExplanation}\n\n📚 ${sourceText}`
        });
      } catch {
        handleCopy();
      }
    } else {
      handleCopy();
    }
  };

  return (
    <>
      <motion.div
        layout
        transition={M3_SPRINGS.expressiveSpatial}
        className={`w-full rounded-[30px] sm:rounded-[34px] p-4 sm:p-5 transition-all text-start relative overflow-hidden border ${
          isRawdah
            ? 'bg-gradient-to-br from-[#06332a] via-[#03231c] to-[#011410] border-emerald-500/40 text-emerald-100 shadow-[0_16px_40px_rgba(2,44,34,0.6)] ring-1 ring-emerald-500/25'
            : isLuxe
            ? 'bg-gradient-to-br from-[#1c2230] via-[#141822] to-[#0e1118] border-amber-500/35 text-amber-100 shadow-[0_16px_40px_rgba(0,0,0,0.65)] ring-1 ring-amber-500/25'
            : isOled
            ? 'bg-black border-white/[0.14] text-white shadow-none'
            : 'bg-gradient-to-br from-white via-[#f8fafe] to-[#eef4fd] dark:from-[#1b1c24] dark:via-[#16171f] dark:to-[#12131a] border-slate-200/90 dark:border-white/[0.09] shadow-[0_14px_36px_rgba(11,87,208,0.1)] dark:shadow-[0_20px_48px_rgba(0,0,0,0.7)]'
        } ${className}`}
        dir={isEnglish ? 'ltr' : 'rtl'}
      >
        {/* Specular Light Flare Reflection on Top Rim */}
        <div className="absolute top-0 inset-x-12 h-[1.5px] bg-gradient-to-r from-transparent via-white/80 dark:via-white/25 to-transparent pointer-events-none rounded-full" />

        {/* Ambient Volumetric Backdrop Aura */}
        <div 
          className={`absolute -top-12 -right-12 w-52 h-52 rounded-full blur-3xl pointer-events-none opacity-45 ${
            isRawdah ? 'bg-emerald-500' : isLuxe ? 'bg-amber-500' : 'bg-blue-500'
          }`} 
        />
        <div 
          className={`absolute -bottom-12 -left-12 w-48 h-48 rounded-full blur-3xl pointer-events-none opacity-25 ${
            isRawdah ? 'bg-teal-500' : isLuxe ? 'bg-yellow-500' : 'bg-indigo-500'
          }`} 
        />

        {/* 🌟 1. MASTER CARD HEADER WITH INTEGRATED SEGMENTED SWITCHER */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-200/60 dark:border-white/[0.06] relative z-10">
          <div className="flex items-center gap-2.5">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${
              isRawdah 
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/35 ring-2 ring-emerald-500/15' 
                : isLuxe 
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/35 ring-2 ring-amber-500/15' 
                : 'bg-blue-500/15 dark:bg-blue-400/20 text-blue-700 dark:text-blue-300 border border-blue-500/30 ring-2 ring-blue-500/10'
            }`}>
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-[15.5px] font-black text-[#1f1f1f] dark:text-white leading-tight">
                  {isEnglish ? 'Unified Spiritual Hub' : 'الواحة الإيمانية الجامعة ✦'}
                </h3>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black flex items-center gap-1 shadow-2xs ${
                  isRawdah
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : isLuxe
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    : 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20'
                }`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping inline-block" />
                  <span>{isEnglish ? 'All-in-One' : 'بطاقة مدمجة'}</span>
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-[#747775] dark:text-[#9ea3ae] mt-0.5 font-medium">
                {isEnglish 
                  ? 'Ramadan countdown, nearest mosque & daily inspiration' 
                  : 'العد التنازلي لرمضان، بوصلة أقرب مسجد، والنفحة النبوية'}
              </p>
            </div>
          </div>

          {/* Segmented Pill Tabs */}
          <div className="flex items-center gap-1 p-1 rounded-full bg-slate-100/95 dark:bg-white/[0.06] border border-slate-200/60 dark:border-white/[0.05] self-start sm:self-auto overflow-x-auto no-scrollbar max-w-full shadow-inner">
            {[
              { id: 'bento', label: isEnglish ? 'All' : 'الكل مدمج', icon: Layers },
              { id: 'ramadan', label: isEnglish ? 'Ramadan' : 'رمضان', icon: Moon },
              { id: 'mosque', label: isEnglish ? 'Mosque' : 'المسجد', icon: MapPin },
              { id: 'inspiration', label: isEnglish ? 'Inspiration' : 'النفحة', icon: Sparkles }
            ].map(tab => {
              const isActive = activeTab === tab.id;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic('selection');
                    setActiveTab(tab.id as any);
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap active:scale-95 ${
                    isActive
                      ? isRawdah
                        ? 'bg-emerald-500 text-white shadow-xs font-black'
                        : isLuxe
                        ? 'bg-amber-500 text-[#12151e] shadow-xs font-black'
                        : 'bg-blue-600 dark:bg-blue-500 text-white shadow-xs font-black'
                      : 'text-[#595c62] dark:text-[#a0a5b2] hover:text-[#1f1f1f] dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 🌟 2. CONTENT SECTIONS ACCORDING TO ACTIVE VIEW */}
        <AnimatePresence mode="wait">
          {activeTab === 'bento' && (
            <motion.div
              key="view-bento"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="pt-3.5 space-y-3 relative z-10"
            >
              {/* Top Sub-Row: Ramadan Countdown Banner */}
              <div className={`p-4 rounded-2xl border transition-all relative overflow-hidden ${
                isRawdah 
                  ? 'bg-[#042820]/90 border-emerald-500/30' 
                  : isLuxe 
                  ? 'bg-[#181d26]/90 border-amber-500/30' 
                  : 'bg-white/90 dark:bg-[#1a1b24]/90 border-slate-200/70 dark:border-white/[0.08]'
              }`}>
                {/* Crescent Accent Watermark */}
                <Moon className="absolute -left-6 -bottom-6 w-28 h-28 opacity-[0.06] text-amber-400 pointer-events-none" />

                <div className="flex items-center justify-between mb-3 relative z-10">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-xl bg-amber-400/20 text-amber-400 flex items-center justify-center">
                      <Moon className="w-4 h-4 fill-amber-400" />
                    </div>
                    <div>
                      <span className="text-xs sm:text-[13px] font-black text-[#1f1f1f] dark:text-white block">
                        {isEnglish ? 'Ramadan Mubarak Countdown' : 'العد التنازلي لهلال رمضان المبارك'}
                      </span>
                      <span className="text-[10.5px] text-[#747775] dark:text-[#9ea3ae]">
                        {isEnglish ? 'Anticipating the blessed month' : 'ترقب نسائم الشهر الفضيل'}
                      </span>
                    </div>
                  </div>
                  <span className="text-xs font-black text-amber-500 dark:text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">
                    {isEnglish ? `${timeLeft.days} Days Left` : `باقٍ ${toArabicNumerals(timeLeft.days)} يوماً`}
                  </span>
                </div>

                {/* 4 Pillars of countdown numbers */}
                <div className="grid grid-cols-4 gap-2 text-center relative z-10">
                  {[
                    { label: isEnglish ? 'Days' : 'يوم', val: timeLeft.days },
                    { label: isEnglish ? 'Hours' : 'ساعة', val: timeLeft.hours },
                    { label: isEnglish ? 'Mins' : 'دقيقة', val: timeLeft.minutes },
                    { label: isEnglish ? 'Secs' : 'ثانية', val: timeLeft.seconds }
                  ].map((unit, i) => (
                    <div 
                      key={i} 
                      className={`p-2.5 rounded-2xl border transition-all ${
                        isRawdah
                          ? 'bg-[#021813]/95 border-emerald-500/35 text-emerald-200'
                          : isLuxe
                          ? 'bg-[#0f1218]/95 border-amber-500/35 text-amber-200'
                          : 'bg-slate-100/95 dark:bg-[#12131a]/95 border-slate-200/60 dark:border-white/[0.05] text-[#1f1f1f] dark:text-white'
                      }`}
                    >
                      <div className="text-base sm:text-xl font-black font-mono leading-none tracking-tight">
                        {toArabicNumerals(String(unit.val).padStart(2, '0'))}
                      </div>
                      <div className="text-[10px] text-[#747775] dark:text-[#8e918f] font-semibold mt-1">
                        {unit.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom Split Row: Mosque Finder + Daily Inspiration */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* 🕌 Mosque Mini Box */}
                <div className={`p-4 rounded-2xl border flex flex-col justify-between transition-all ${
                  isRawdah 
                    ? 'bg-[#042820]/90 border-emerald-500/30' 
                    : isLuxe 
                    ? 'bg-[#181d26]/90 border-amber-500/30' 
                    : 'bg-white/90 dark:bg-[#1a1b24]/90 border-slate-200/70 dark:border-white/[0.08]'
                }`}>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                          <MapPin className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-xs font-black text-[#1f1f1f] dark:text-white">
                          {isEnglish ? 'Nearest Mosque' : 'أقرب مسجد إليك'}
                        </span>
                      </div>
                      {nearestMosque && (
                        <span className="text-[10.5px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 px-2.5 py-0.5 rounded-full border border-emerald-500/25">
                          {isEnglish ? nearestMosque.distanceFormattedEn : nearestMosque.distanceFormatted}
                        </span>
                      )}
                    </div>

                    <p className="text-xs sm:text-[13px] font-black text-[#1f1f1f] dark:text-white line-clamp-1 mt-1">
                      {nearestMosque ? nearestMosque.name : (isEnglish ? 'Locating mosque...' : 'جارٍ تحديد أقرب مسجد...')}
                    </p>
                    <p className="text-[11px] text-[#747775] dark:text-[#8e918f] line-clamp-1 mt-0.5">
                      {nearestMosque?.address || selectedCity.name}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 mt-3 pt-2.5 border-t border-slate-200/60 dark:border-white/[0.06]">
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('selection');
                        setIsModalOpen(true);
                      }}
                      className="flex-1 py-1.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] text-xs font-bold text-[#1f1f1f] dark:text-white flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95"
                    >
                      <Compass className="w-3.5 h-3.5 text-blue-500" />
                      <span>{isEnglish ? 'Browse All' : 'استكشاف المساجد'}</span>
                    </button>
                    {nearestMosque && (
                      <button
                        type="button"
                        onClick={() => {
                          triggerHaptic('light');
                          const url = `https://www.google.com/maps/dir/?api=1&destination=${nearestMosque.lat},${nearestMosque.lng}`;
                          window.open(url, '_blank');
                        }}
                        className="py-1.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-sm"
                        title={isEnglish ? 'Navigate' : 'اتجاهات السير'}
                      >
                        <Navigation className="w-3.5 h-3.5" />
                        <span>{isEnglish ? 'Route' : 'انطلق'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* ✨ Daily Inspiration Mini Box */}
                <div className={`p-4 rounded-2xl border flex flex-col justify-between transition-all ${
                  isRawdah 
                    ? 'bg-[#042820]/90 border-emerald-500/30' 
                    : isLuxe 
                    ? 'bg-[#181d26]/90 border-amber-500/30' 
                    : 'bg-white/90 dark:bg-[#1a1b24]/90 border-slate-200/70 dark:border-white/[0.08]'
                }`}>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
                          <Sparkles className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-xs font-black text-[#1f1f1f] dark:text-white">
                          {isEnglish ? 'Daily Inspiration' : 'نفحة اليوم الشريفة'}
                        </span>
                      </div>
                      <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-500/15 px-2 py-0.5 rounded-full border border-amber-500/20">
                        {isEnglish ? 'Hadith' : 'حديث شريف'}
                      </span>
                    </div>

                    <p className="text-xs sm:text-[13px] font-bold text-[#1f1f1f] dark:text-amber-100/90 line-clamp-2 leading-relaxed mt-1 font-amiri">
                      {quoteText}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-200/60 dark:border-white/[0.06]">
                    <span className="text-[10.5px] text-[#747775] dark:text-[#8e918f] truncate max-w-[55%]">
                      {sourceText}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleShare}
                        className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] text-[#1f1f1f] dark:text-white transition-all cursor-pointer active:scale-95"
                        title={isEnglish ? 'Share' : 'مشاركة'}
                      >
                        <Share2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="py-1 px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] text-[11px] font-bold text-[#1f1f1f] dark:text-white flex items-center gap-1 transition-all cursor-pointer active:scale-95"
                      >
                        {copied ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-500" />
                            <span>{isEnglish ? 'Copied' : 'تم'}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>{isEnglish ? 'Copy' : 'نسخ'}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'ramadan' && (
            <motion.div
              key="view-ramadan"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="pt-3.5 space-y-3 relative z-10"
            >
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                    <Moon className="w-5 h-5 fill-amber-400" />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-[#1f1f1f] dark:text-white">
                      {isEnglish ? 'Blessed Month of Ramadan' : 'أيام قليلة تفصلنا عن شهر الخير والبركات'}
                    </h4>
                    <p className="text-xs text-[#747775] dark:text-[#9ea3ae] mt-0.5">
                      {isEnglish ? 'Prepare your heart with prayers and Quran' : 'استعدوا لاستقبال ضيف الرحمن بالطاعات وختم القرآن'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Large Digital Clock Layout for Ramadan */}
              <div className="grid grid-cols-4 gap-2.5 text-center">
                {[
                  { label: isEnglish ? 'Days' : 'يوم', val: timeLeft.days, color: 'text-amber-400' },
                  { label: isEnglish ? 'Hours' : 'ساعة', val: timeLeft.hours, color: 'text-emerald-400' },
                  { label: isEnglish ? 'Minutes' : 'دقيقة', val: timeLeft.minutes, color: 'text-blue-400' },
                  { label: isEnglish ? 'Seconds' : 'ثانية', val: timeLeft.seconds, color: 'text-rose-400' }
                ].map((item, idx) => (
                  <div 
                    key={idx} 
                    className="p-3.5 rounded-2xl bg-white/70 dark:bg-black/40 border border-slate-200/60 dark:border-white/10 shadow-sm flex flex-col items-center justify-center"
                  >
                    <span className={`text-2xl sm:text-3xl font-black font-mono leading-none ${item.color}`}>
                      {toArabicNumerals(String(item.val).padStart(2, '0'))}
                    </span>
                    <span className="text-[11px] font-bold text-[#747775] dark:text-[#8e918f] mt-1.5">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>

              {/* Fasting Preparation Note */}
              <div className="p-3 rounded-xl bg-slate-100/80 dark:bg-white/[0.05] text-xs text-[#595c62] dark:text-[#9ea3ae] leading-relaxed flex items-center gap-2">
                <Calendar className="w-4 h-4 text-amber-500 shrink-0" />
                <span>
                  {isEnglish 
                    ? 'Target Estimated: 1st of Ramadan 1448 AH (Calculated astronomically based on global lunar data).'
                    : 'التاريخ المقدر: غرة شهر رمضان المبارك ١٤٤٨ هـ (المواقيت مبنية على الحسابات الفلكية العالمية).'}
                </span>
              </div>
            </motion.div>
          )}

          {activeTab === 'mosque' && (
            <motion.div
              key="view-mosque"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="pt-3.5 space-y-3 relative z-10"
            >
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-[#1f1f1f] dark:text-white">
                      {nearestMosque?.name || (isEnglish ? 'Nearest Mosque' : 'أقرب مسجد')}
                    </h4>
                    <p className="text-xs text-[#747775] dark:text-[#9ea3ae] mt-0.5">
                      {nearestMosque?.address || selectedCity.name}
                    </p>
                  </div>
                </div>
                {nearestMosque && (
                  <span className="text-sm font-black text-emerald-500 bg-emerald-500/15 px-3 py-1 rounded-full border border-emerald-500/30">
                    {isEnglish ? nearestMosque.distanceFormattedEn : nearestMosque.distanceFormatted}
                  </span>
                )}
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(true)}
                  className="py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.08] dark:hover:bg-white/[0.14] text-xs font-bold text-[#1f1f1f] dark:text-white flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-95"
                >
                  <Compass className="w-4 h-4 text-blue-500" />
                  <span>{isEnglish ? 'Explore Nearby Mosques' : 'استعراض كل المساجد المحيطة'}</span>
                </button>
                {nearestMosque && (
                  <button
                    type="button"
                    onClick={() => {
                      const url = `https://www.google.com/maps/dir/?api=1&destination=${nearestMosque.lat},${nearestMosque.lng}`;
                      window.open(url, '_blank');
                    }}
                    className="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-95 shadow-md"
                  >
                    <Navigation className="w-4 h-4" />
                    <span>{isEnglish ? 'Open Directions' : 'الاتجاهات في خرائط Google'}</span>
                  </button>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'inspiration' && (
            <motion.div
              key="view-inspiration"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="pt-3.5 space-y-3 relative z-10"
            >
              {/* Full Calligraphy Box */}
              <div className="p-4 sm:p-5 rounded-2xl bg-white/70 dark:bg-[#1a1b24]/90 border border-slate-200/70 dark:border-white/[0.08] text-center relative overflow-hidden">
                <Sparkles className="w-5 h-5 text-amber-400 mx-auto mb-2 animate-bounce" />
                <p className="text-base sm:text-lg font-amiri font-bold text-[#1f1f1f] dark:text-amber-100 leading-loose">
                  {quoteText}
                </p>
                <p className="text-xs text-[#747775] dark:text-[#9ea3ae] mt-2 font-medium">
                  {quoteExplanation}
                </p>
                <div className="mt-3 pt-2.5 border-t border-slate-200/60 dark:border-white/[0.06] flex items-center justify-between text-xs text-[#747775] dark:text-[#8e918f]">
                  <span>📚 {sourceText}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleShare}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] text-xs font-bold text-[#1f1f1f] dark:text-white flex items-center gap-1 cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>{isEnglish ? 'Share' : 'مشاركة'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="px-3 py-1 rounded-lg bg-blue-600 text-white text-xs font-bold flex items-center gap-1 cursor-pointer active:scale-95 shadow-sm"
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? (isEnglish ? 'Copied' : 'تم النسخ') : (isEnglish ? 'Copy Hadith' : 'نسخ الحديث')}</span>
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Modal for All Mosques */}
      {isModalOpen && (
        <NearbyMosquesModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          settings={settings}
          userCoords={{ lat: selectedCity.lat, lng: selectedCity.lng }}
          cityName={selectedCity.name}
          isEnglish={isEnglish}
        />
      )}
    </>
  );
};

export default UnifiedSpiritualHubCard;
