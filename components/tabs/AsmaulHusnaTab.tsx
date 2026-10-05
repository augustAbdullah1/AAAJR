import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, Star, Copy, Share2, Volume2, CheckCircle2, 
  Sparkles, Pause, Award, X, Check, ArrowRight,
  RefreshCw, RotateCcw, Heart, BookOpen, Layers
} from 'lucide-react';
import { toArabicNumerals, useNumberFormatter } from '../../translations';
import { ASMA_UL_HUSNA } from '../../constants';
import type { NameOfAllah, Settings, Profile } from '../../types';
import useLocalStorage from '../../hooks/useLocalStorage';
import { logActivity } from '../../services/activityService';
import confetti from 'canvas-confetti';
import { M3_SPRINGS } from '../../utils/m3Motion';
import CardShareModal, { CardShareData } from '../share/CardShareModal';

interface AsmaulHusnaTabProps {
  onBack: () => void;
  settings: Settings;
  profile: Profile;
  setProfile: React.Dispatch<React.SetStateAction<Profile>>;
}

export const AsmaulHusnaTab: React.FC<AsmaulHusnaTabProps> = ({ 
  onBack, 
  settings, 
  profile, 
  setProfile 
}) => {
  const isEnglish = settings.language === 'en';
  const formatNumber = useNumberFormatter(settings);
  const [search, setSearch] = useState('');
  const [selectedName, setSelectedName] = useState<NameOfAllah | null>(null);
  const [memorized, setMemorized] = useLocalStorage<number[]>('memorized_asma_v1', []);
  const [filter, setFilter] = useState<'all' | 'memorized' | 'unmemorized'>('all');
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  // Custom dhikr counter for names
  const [dhikrCount, setDhikrCount] = useState(0);
  const [dhikrGoal, setDhikrGoal] = useState<number>(33);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const [copied, setCopied] = useState(false);
  const [shareCardData, setShareCardData] = useState<CardShareData | null>(null);
  const [isCardShareOpen, setIsCardShareOpen] = useState(false);

  // Daily featured Name of Allah
  const featuredDailyName = useMemo(() => {
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
    const index = dayOfYear % ASMA_UL_HUSNA.length;
    return ASMA_UL_HUSNA[index] || ASMA_UL_HUSNA[0];
  }, []);

  useEffect(() => {
    setDhikrCount(0);
  }, [selectedName]);

  const filteredNames = useMemo(() => {
    let result = ASMA_UL_HUSNA;
    
    if (filter === 'memorized') {
      result = result.filter(name => memorized.includes(name.id));
    } else if (filter === 'unmemorized') {
      result = result.filter(name => !memorized.includes(name.id));
    }

    if (search.trim()) {
      const query = search.trim().toLowerCase();
      result = result.filter(name => 
        name.arabic.includes(query) || 
        name.transliteration.toLowerCase().includes(query) ||
        name.meaning.toLowerCase().includes(query)
      );
    }
    return result;
  }, [search, filter, memorized]);

  const toggleMemorized = (id: number, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if ('vibrate' in navigator) navigator.vibrate(15);
    const isCurrentlyMemorized = memorized.includes(id);
    const name = ASMA_UL_HUSNA.find(n => n.id === id);
    
    setMemorized(prev => isCurrentlyMemorized ? prev.filter(f => f !== id) : [...prev, id]);

    if (name) {
      logActivity(profile, setProfile, {
        type: 'achievement',
        target: name.arabic,
        value: isCurrentlyMemorized ? -1 : 1,
        detail: isCurrentlyMemorized ? `أزال من الحفظ: ${name.arabic}` : `حفظ اسم الله الحسنى: ${name.arabic}`
      });
      if (!isCurrentlyMemorized) {
        confetti({
          particleCount: 40,
          spread: 60,
          colors: ['#0b57d0', '#fbbf24', '#ffffff'],
          origin: { y: 0.8 }
        });
      }
    }
  };

  const playAudio = (text: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if ('vibrate' in navigator) navigator.vibrate(8);
    
    logActivity(profile, setProfile, {
      type: 'audio',
      target: 'أسماء الله الحسنى',
      detail: `استماع لنطق اسم: ${text}`
    });

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      if (isSpeaking) {
        setIsSpeaking(false);
        return;
      }
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'ar-SA';
      utterance.rate = 0.85;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleShare = (name: NameOfAllah) => {
    logActivity(profile, setProfile, {
      type: 'action',
      target: 'مشاركة',
      detail: `شارك اسم الله الحسنى: ${name.arabic}`
    });

    setShareCardData({
      type: 'general',
      title: `اسم الله الحسنى: ${name.arabic}`,
      subtitle: `${name.transliteration} • وَلِلَّهِ الْأَسْمَاءُ الْحُسْنَىٰ فَادْعُوهُ بِهَا`,
      content: name.arabic,
      translation: `المعنى والبيان الروحي:\n${name.meaning}`,
      source: 'أسماء الله الحسنى • تطبيق آجر',
      badge: isEnglish ? 'Name of Allah' : 'أسماء الله الحسنى',
    });
    setIsCardShareOpen(true);
  };

  const handleDhikrTap = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    setRipples(prev => [...prev.slice(-8), { id: Date.now(), x, y }]);
    
    if ('vibrate' in navigator) {
      navigator.vibrate(18);
    }

    const nextCount = dhikrCount + 1;
    setDhikrCount(nextCount);

    if (nextCount > 0 && nextCount % dhikrGoal === 0) {
      confetti({
        particleCount: 45,
        spread: 50,
        colors: ['#0b57d0', '#fbbf24', '#ffffff'],
        origin: { y: 0.65 }
      });
      if (selectedName) {
        logActivity(profile, setProfile, {
          type: 'action',
          target: selectedName.arabic,
          value: dhikrGoal,
          detail: `أتم تكرار الذكر باسم الله (${selectedName.arabic}) عدد ${dhikrGoal} مرات`
        });
      }
    }
  };

  const progress = Math.round((memorized.length / 99) * 100);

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
                {isEnglish ? '99 Names of Allah' : 'أسماء الله الحسنى'}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff]">
                {isEnglish ? '99 Names' : '٩٩ اسماً'}
              </span>
            </div>
            <p className="text-xs font-medium text-[#747775] dark:text-[#8e918f] mt-0.5">
              {isEnglish ? 'Meanings, contemplation, audio & memorization' : 'تسعة وتسعون اسماً مباركاً مع المعاني والتسبيح والحفظ'}
            </p>
          </div>
        </div>
      </header>

      {/* 🌟 2. M3 MEMORIZATION TRACKER HERO CARD */}
      <motion.div 
        layout
        transition={M3_SPRINGS.expressiveSpatial}
        className="w-full mt-2 rounded-[28px] p-5 sm:p-6 bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.05] shadow-2xs relative overflow-hidden"
      >
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-[16px] bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff] flex items-center justify-center shadow-2xs">
              <Award className="w-5 h-5" />
            </div>
            <div className="text-start">
              <span className="text-[11px] font-bold text-[#747775] dark:text-[#8e918f] block">
                {isEnglish ? 'Memorization Progress' : 'سجل الحفظ الإيماني'}
              </span>
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <span className="text-2xl font-black text-[#0b57d0] dark:text-[#a8c7fa] font-mono">
                  {formatNumber(memorized.length)}
                </span>
                <span className="text-[#747775] dark:text-[#8e918f] font-bold text-xs">
                  / {formatNumber(99)} {isEnglish ? 'names' : 'اسماً'}
                </span>
              </div>
            </div>
          </div>

          <div className="text-end">
            <span className="text-[11px] font-bold text-[#747775] dark:text-[#8e918f] block">
              {isEnglish ? 'Completion' : 'نسبة الإنجاز'}
            </span>
            <span className="text-2xl font-black font-mono text-[#1f1f1f] dark:text-[#e3e3e3]">
              {formatNumber(progress)}%
            </span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full h-2.5 bg-slate-200/70 dark:bg-white/10 rounded-full overflow-hidden relative">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="h-full bg-[#0b57d0] dark:bg-[#a8c7fa] rounded-full"
          />
        </div>
      </motion.div>

      {/* 🌟 3. FEATURED NAME OF THE DAY */}
      <div 
        onClick={() => setSelectedName(featuredDailyName)}
        className="mt-3.5 p-4 rounded-[24px] bg-[#e8f0fe] dark:bg-[#004a77]/25 border border-[#d3e3fd] dark:border-[#a8c7fa]/20 shadow-2xs flex items-center justify-between gap-3 cursor-pointer hover:bg-[#dce9fd] dark:hover:bg-[#004a77]/35 transition-all text-start"
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="w-10 h-10 rounded-[14px] bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] flex items-center justify-center shrink-0 shadow-2xs">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#0b57d0] text-white">
                {isEnglish ? 'Daily Name' : 'اسم اليوم المبارك'}
              </span>
              <span className="text-xs font-bold text-[#0b57d0] dark:text-[#a8c7fa]">
                #{formatNumber(featuredDailyName.id)}
              </span>
            </div>
            <h3 className="text-lg font-black font-amiri text-[#041e49] dark:text-[#c2e7ff] mt-0.5 truncate">
              {featuredDailyName.arabic} • <span className="text-xs font-sans font-medium opacity-80">{featuredDailyName.meaning}</span>
            </h3>
          </div>
        </div>

        <button 
          onClick={(e) => {
            e.stopPropagation();
            playAudio(featuredDailyName.arabic, e);
          }}
          className="w-9 h-9 rounded-full bg-white dark:bg-[#1e1f24] flex items-center justify-center text-[#0b57d0] dark:text-[#a8c7fa] hover:scale-105 transition-all shadow-2xs shrink-0 cursor-pointer"
        >
          <Volume2 className="w-4 h-4" />
        </button>
      </div>

      {/* 🌟 4. GOOGLE SEARCH BAR */}
      <div className="mt-3.5 w-full relative flex items-center rounded-full px-4 py-2 bg-[#f0f4f9] dark:bg-[#1e1f24] hover:bg-[#e8edf5] dark:hover:bg-[#282a33] transition-all border border-slate-200/60 dark:border-white/[0.04] focus-within:border-[#0b57d0] focus-within:ring-2 focus-within:ring-[#0b57d0]/20 shadow-2xs">
        <Search className="w-4 h-4 text-[#747775] dark:text-[#8e918f] shrink-0 me-2.5" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={isEnglish ? 'Search names of Allah or spiritual meaning...' : 'ابحث عن اسم جليل أو معناه الروحي...'}
          className="w-full min-w-0 bg-transparent text-[#1f1f1f] dark:text-[#e3e3e3] placeholder-[#747775] dark:placeholder-[#8e918f] text-[13px] font-medium focus:outline-none"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="p-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10 text-[#444746] dark:text-[#c4c7c5] transition-colors cursor-pointer shrink-0 ms-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* 🌟 5. FILTER CHIPS */}
      <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {[
          { id: 'all', label: isEnglish ? 'All 99 Names' : 'كافة الأسماء' },
          { id: 'memorized', label: isEnglish ? `Memorized (${memorized.length})` : `المحفوظة (${toArabicNumerals(memorized.length)})` },
          { id: 'unmemorized', label: isEnglish ? `To Memorize (${99 - memorized.length})` : `قيد الحفظ (${toArabicNumerals(99 - memorized.length)})` }
        ].map(f => {
          const isActive = filter === f.id;
          return (
            <button 
              key={f.id}
              onClick={() => {
                if ('vibrate' in navigator) navigator.vibrate(8);
                setFilter(f.id as any);
              }}
              className={`h-9 px-4 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer active:scale-95 ${
                isActive 
                  ? 'bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] shadow-2xs' 
                  : 'bg-[#f0f4f9] dark:bg-[#1e1f24] hover:bg-[#e4ecf7] dark:hover:bg-[#282a33] text-[#444746] dark:text-[#c4c7c5] border border-slate-200/60 dark:border-white/[0.04]'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* 🌟 6. NAMES OF ALLAH GRID (M3 CARDS) */}
      <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
        <AnimatePresence mode="popLayout">
          {filteredNames.map(name => {
            const isMemorized = memorized.includes(name.id);
            return (
              <motion.div
                layout
                key={name.id}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  setSelectedName(name);
                  logActivity(profile, setProfile, {
                    type: 'navigate',
                    target: 'أسماء الله الحسنى',
                    detail: `عرض تفاصيل اسم: ${name.arabic}`
                  });
                }}
                className={`relative rounded-[24px] p-4 flex flex-col justify-between overflow-hidden cursor-pointer transition-all border text-start ${
                  isMemorized 
                    ? 'bg-[#e8f0fe] dark:bg-[#004a77]/30 border-[#a8c7fa]/60 dark:border-[#a8c7fa]/30 shadow-2xs' 
                    : 'bg-[#f0f4f9] dark:bg-[#1e1f24] border-slate-200/60 dark:border-white/[0.05] hover:bg-[#e4ecf7] dark:hover:bg-[#282a33]'
                }`}
              >
                {/* Card Top Row: ID & Favorite Star */}
                <div className="flex items-center justify-between w-full">
                  <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded-full ${
                    isMemorized 
                      ? 'bg-[#0b57d0] text-white' 
                      : 'bg-black/5 dark:bg-white/10 text-[#747775] dark:text-[#8e918f]'
                  }`}>
                    #{formatNumber(name.id.toString().padStart(2, '0'))}
                  </span>
                  
                  <button 
                    onClick={(e) => toggleMemorized(name.id, e)}
                    className={`w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                      isMemorized 
                        ? 'text-amber-500 bg-amber-500/15' 
                        : 'text-[#747775] dark:text-[#8e918f] hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                    title={isMemorized ? (isEnglish ? 'Unmark' : 'أزل من الحفظ') : (isEnglish ? 'Memorize' : 'احفظ الاسم')}
                  >
                    <Star size={14} fill={isMemorized ? "currentColor" : "none"} />
                  </button>
                </div>

                {/* Main Calligraphy */}
                <div className="text-center py-3 flex flex-col items-center">
                  <h3 className={`text-3xl sm:text-4xl font-black font-amiri leading-none tracking-tight pb-1 drop-shadow-xs transition-colors ${
                    isMemorized ? 'text-[#0b57d0] dark:text-[#a8c7fa]' : 'text-[#1f1f1f] dark:text-[#e3e3e3]'
                  }`}>
                    {name.arabic}
                  </h3>
                  <span className="text-[10px] font-bold uppercase text-[#747775] dark:text-[#8e918f] tracking-wider mt-1.5 block">
                    {name.transliteration}
                  </span>
                </div>

                {/* Short meaning snippet */}
                <p className="text-[11px] text-center font-medium text-[#444746] dark:text-[#c4c7c5] leading-snug break-words border-t border-slate-200/40 dark:border-white/[0.04] pt-2">
                  {name.meaning}
                </p>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {filteredNames.length === 0 && (
          <div className="col-span-2 sm:col-span-3 py-16 flex flex-col items-center justify-center text-center rounded-[28px] border border-slate-200/60 dark:border-white/[0.05] bg-[#f0f4f9] dark:bg-[#1e1f24] space-y-2">
            <Sparkles className="w-10 h-10 text-[#747775] dark:text-[#8e918f] mb-1" />
            <p className="text-xs font-bold text-[#1f1f1f] dark:text-[#e3e3e3]">
              {isEnglish ? 'No matching names found' : 'لم يتم العثور على أي اسم مطابق'}
            </p>
            <p className="text-[11px] text-[#747775] dark:text-[#8e918f]">
              {isEnglish ? 'Try checking your search spelling' : 'تأكد من كتابة الاسم بصيغته الصحيحة'}
            </p>
          </div>
        )}
      </div>

      {/* 🌟 7. M3 DETAIL & DHIKR MODAL */}
      <AnimatePresence>
        {selectedName && (
          <div 
            className="fixed inset-0 z-[3000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            dir={isEnglish ? 'ltr' : 'rtl'}
            onClick={() => setSelectedName(null)}
          >
            <motion.div 
              initial={{ scale: 0.94, y: 16, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.94, y: 12, opacity: 0 }}
              transition={M3_SPRINGS.expressiveSpatial}
              className="w-full max-w-md bg-[#f8fafd] dark:bg-[#1f2026] border border-slate-200/80 dark:border-white/[0.08] rounded-[28px] p-6 text-start overflow-hidden shadow-xl relative"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex flex-col items-center text-center w-full relative">
                
                {/* Top Controls */}
                <div className="flex justify-between items-center w-full mb-3 pb-2 border-b border-slate-200/60 dark:border-white/[0.08]">
                  <button 
                    onClick={() => setSelectedName(null)}
                    className="w-9 h-9 rounded-full bg-black/5 hover:bg-black/10 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] text-[#444746] dark:text-[#c4c7c5] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                  
                  <span className="text-[11px] font-bold text-[#0b57d0] dark:text-[#a8c7fa] bg-[#c2e7ff] dark:bg-[#004a77] px-3 py-1 rounded-full">
                    {isEnglish ? `Name #${selectedName.id}` : `الاسم رقم ${formatNumber(selectedName.id)}`}
                  </span>
                  
                  <button 
                    onClick={() => toggleMemorized(selectedName.id)}
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                      memorized.includes(selectedName.id) 
                        ? 'bg-amber-500 text-white font-bold' 
                        : 'bg-black/5 dark:bg-white/[0.06] text-[#444746] dark:text-[#c4c7c5]'
                    }`}
                  >
                    <Star size={15} fill={memorized.includes(selectedName.id) ? "currentColor" : "none"} />
                  </button>
                </div>

                {/* Calligraphy Header */}
                <div className="my-1 py-2 w-full text-center">
                  <h2 className="text-5xl sm:text-6xl font-black font-amiri text-[#0b57d0] dark:text-[#a8c7fa] leading-tight pb-1">
                    {selectedName.arabic}
                  </h2>
                  <p className="text-xs font-bold uppercase text-[#747775] dark:text-[#8e918f] tracking-widest mt-1">
                    {selectedName.transliteration}
                  </p>
                </div>

                {/* Meaning Card */}
                <div className="p-4 rounded-[20px] bg-[#f0f4f9] dark:bg-[#282a33] border border-slate-200/60 dark:border-white/[0.04] w-full mb-4 text-start">
                  <span className="text-[11px] font-bold text-[#0b57d0] dark:text-[#a8c7fa] block mb-1">
                    {isEnglish ? 'Spiritual Meaning:' : 'المعنى والدلالة الإيمانية:'}
                  </span>
                  <p className="text-sm font-bold leading-relaxed text-[#1f1f1f] dark:text-[#e3e3e3]">
                    {selectedName.meaning}
                  </p>
                </div>

                {/* M3 Interactive Tasbih Counter */}
                <div className="w-full relative py-1 mb-4 flex flex-col items-center">
                  <div className="flex justify-between items-center w-full mb-2.5 px-1">
                    <span className="text-[11px] font-bold text-[#747775] dark:text-[#8e918f]">
                      {isEnglish ? 'Repeat Target:' : 'الذكر المردّد بالاسم:'}
                    </span>
                    <div className="flex gap-1.5">
                      {[33, 99, 100].map(goal => (
                        <button 
                          key={goal}
                          onClick={() => { setDhikrGoal(goal); setDhikrCount(0); }}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-bold transition-all cursor-pointer ${
                            dhikrGoal === goal 
                              ? 'bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] shadow-2xs' 
                              : 'bg-black/5 dark:bg-white/10 text-[#444746] dark:text-[#c4c7c5]'
                          }`}
                        >
                          {formatNumber(goal)}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  {/* Circular Dhikr Tapper */}
                  <button 
                    onClick={handleDhikrTap}
                    className="relative w-24 h-24 rounded-full bg-[#f0f4f9] dark:bg-[#282a33] border border-slate-200/80 dark:border-white/[0.08] shadow-2xs flex flex-col items-center justify-center active:scale-95 transition-all overflow-hidden cursor-pointer outline-none"
                  >
                    <svg className="absolute inset-0 w-full h-full transform -rotate-90 pointer-events-none p-1">
                      <circle 
                        cx="44" cy="44" r="38" 
                        fill="transparent" 
                        stroke="rgba(0,0,0,0.06)" 
                        strokeWidth="3.5" 
                      />
                      <motion.circle 
                        cx="44" cy="44" r="38" 
                        fill="transparent" 
                        stroke="#0b57d0" 
                        strokeWidth="4" 
                        strokeDasharray="238"
                        animate={{ strokeDashoffset: Math.max(238 - (238 * (dhikrCount / dhikrGoal)), 0) }}
                        transition={{ duration: 0.1 }}
                        strokeLinecap="round"
                      />
                    </svg>
                    
                    {/* Ripples */}
                    <AnimatePresence>
                      {ripples.map(r => (
                        <motion.span 
                          key={r.id}
                          initial={{ scale: 0.1, opacity: 1 }}
                          animate={{ scale: 2, opacity: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.6, ease: "easeOut" }}
                          style={{ 
                            position: "absolute", 
                            left: r.x - 10, 
                            top: r.y - 10, 
                            width: 20, 
                            height: 20, 
                          }}
                          className="rounded-full bg-[#0b57d0]/25 pointer-events-none"
                        />
                      ))}
                    </AnimatePresence>
                    
                    <span className="text-2xl font-black font-mono text-[#1f1f1f] dark:text-[#e3e3e3] leading-none z-10">
                      {formatNumber(dhikrCount)}
                    </span>
                    <span className="text-[9px] font-bold tracking-wider text-[#747775] dark:text-[#8e918f] uppercase mt-1 z-10">
                      {isEnglish ? 'Tap' : 'تسبيح'}
                    </span>
                  </button>
                </div>

                {/* Bottom Actions */}
                <div className="grid grid-cols-2 gap-2.5 w-full">
                  <button 
                    onClick={(e) => playAudio(selectedName.arabic, e)}
                    className={`py-2.5 rounded-full flex items-center justify-center gap-2 font-bold text-xs transition-all cursor-pointer ${
                      isSpeaking 
                        ? 'bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49]' 
                        : 'bg-[#f0f4f9] hover:bg-[#e4ecf7] dark:bg-[#282a33] dark:hover:bg-[#31333d] border border-slate-200/60 dark:border-white/[0.08] text-[#1f1f1f] dark:text-[#e3e3e3]'
                    }`}
                  >
                    {isSpeaking ? <Pause size={14} className="animate-pulse" /> : <Volume2 size={14} />}
                    <span>{isSpeaking ? (isEnglish ? 'Speaking...' : 'جارِ النطق...') : (isEnglish ? 'Pronounce' : 'استماع للنطق')}</span>
                  </button>
                  
                  <button 
                    onClick={() => handleShare(selectedName)}
                    className="py-2.5 rounded-full flex items-center justify-center gap-2 font-bold text-xs bg-[#f0f4f9] hover:bg-[#e4ecf7] dark:bg-[#282a33] dark:hover:bg-[#31333d] border border-slate-200/60 dark:border-white/[0.08] text-[#1f1f1f] dark:text-[#e3e3e3] transition-all cursor-pointer"
                  >
                    {copied ? <Check size={14} className="text-emerald-600" /> : <Share2 size={14} />}
                    <span>{copied ? (isEnglish ? 'Copied' : 'تم النسخ') : (isEnglish ? 'Share' : 'مشاركة الاسم')}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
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

export default AsmaulHusnaTab;
