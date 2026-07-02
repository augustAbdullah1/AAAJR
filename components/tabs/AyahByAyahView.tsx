import { UnifiedHeader } from '../ui/UnifiedHeader';
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import BackButton from '../ui/BackButton';
import { 
    ChevronRight, 
    ChevronLeft, 
    Play, 
    Pause, 
    X, 
    BookOpen, 
    Languages, 
    Type, 
    Volume2, 
    Copy, 
    Share2, 
    Bookmark, 
    Search,
    Sliders,
    Settings as SettingsIcon,
    ArrowRight,
    ArrowLeft,
    Headphones,
    Sparkles,
    Maximize2,
    CheckCircle2,
    Info,
    EyeOff,
    Eye
} from 'lucide-react';
import { 
    getSurahContent, 
    getAyahTafseer, 
    getAyahAudio, 
    getAyahTranslation, 
    getAyahTransliteration 
} from '../../services/quranService';
import { toArabicNumerals } from '../../translations';
import type { Ayah, SurahSummary, Settings, Profile } from '../../types';
import { logActivity } from '../../services/activityService';

interface AyahByAyahViewProps {
    surahNumber: number;
    onClose: () => void;
    surahList: SurahSummary[];
    settings: Settings;
    profile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
}

const RECITERS = [
    { id: 'ar.alafasy', name: 'مشاري العفاسي', style: 'مرتل' },
    { id: 'ar.abdurrahmaansudais', name: 'عبد الرحمن السديس', style: 'مرتل' },
    { id: 'ar.husary', name: 'خليل الحصري', style: 'مرتل' },
    { id: 'ar.minshawi', name: 'محمد صديق المنشاوي', style: 'مجود' },
    { id: 'ar.abdulbasitmurattal', name: 'عبد الباسط عبد الصمد', style: 'مرتل' }
];

const AyahByAyahView: React.FC<AyahByAyahViewProps> = ({ 
    surahNumber: initialSurahNumber, 
    onClose, 
    surahList, 
    settings,
    profile,
    setProfile
}) => {
    const [surahNumber, setSurahNumber] = useState(initialSurahNumber);
    const [ayahs, setAyahs] = useState<Ayah[]>([]);
    const [loading, setLoading] = useState(true);
    const [playingAyahIndex, setPlayingAyahIndex] = useState<number | null>(null);
    const [expandedAyahIndex, setExpandedAyahIndex] = useState<number | null>(null);
    const [activeDetailTab, setActiveDetailTab] = useState<'tafsir' | 'translation' | 'spelling'>('tafsir');
    const [selectedReciter, setSelectedReciter] = useState(RECITERS[0]);
    const [showReciterModal, setShowReciterModal] = useState(false);
    const [isZenMode, setIsZenMode] = useState(false);
    const [lastInteractionTime, setLastInteractionTime] = useState(Date.now());
    
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const ayahRefs = useRef<(HTMLDivElement | null)[]>([]);

    const currentSurah = useMemo(() => 
        surahList.find(s => s.number === surahNumber), 
    [surahList, surahNumber]);

    const triggerHaptic = () => {
        if ('vibrate' in navigator) {
            navigator.vibrate(10);
        }
    };

    // Auto-hide controls in Zen Mode if user is idle
    useEffect(() => {
        const checkIdle = setInterval(() => {
            if (!isZenMode && Date.now() - lastInteractionTime > 5000 && playingAyahIndex === null && expandedAyahIndex === null) {
                // We're leaving it manual for now to give users control, but they can toggle
            }
        }, 1000);
        return () => clearInterval(checkIdle);
    }, [isZenMode, lastInteractionTime, playingAyahIndex, expandedAyahIndex]);

    const handleInteraction = () => {
        setLastInteractionTime(Date.now());
    };

    useEffect(() => {
        const fetchSurah = async () => {
            setLoading(true);
            try {
                const data = await getSurahContent(surahNumber);
                if (data && data.ayahs) {
                    setAyahs(data.ayahs.map(a => ({
                        ...a,
                        surah: {
                            number: data.number,
                            name: data.name,
                            revelationType: data.revelationType,
                            numberOfAyahs: data.numberOfAyahs
                        }
                    })));
                }
            } catch (error) {
                console.error('Error fetching surah:', error);
            } finally {
                setLoading(false);
                if (scrollContainerRef.current) {
                    scrollContainerRef.current.scrollTop = 0;
                }
            }
        };

        fetchSurah();
    }, [surahNumber]);

    const handlePlayAyah = async (index: number) => {
        triggerHaptic();
        if (playingAyahIndex === index) {
            audioRef.current?.pause();
            setPlayingAyahIndex(null);
            return;
        }

        if (audioRef.current) {
            audioRef.current.pause();
        }

        const ayah = ayahs[index];
        try {
            logActivity(profile, setProfile, {
                type: 'audio',
                target: `الآية ${ayah.numberInSurah}`,
                detail: `استمع إلى صوت الآية من سورة ${ayah.surah?.name}`
            });

            const audioUrl = await getAyahAudio(surahNumber, ayah.numberInSurah, selectedReciter.id);
            if (audioUrl) {
                audioRef.current = new Audio(audioUrl);
                audioRef.current.play();
                setPlayingAyahIndex(index);

                // Ensure the active ayah is scrolled to with a beautiful offset
                ayahRefs.current[index]?.scrollIntoView({ behavior: 'smooth', block: 'center' });

                audioRef.current.onended = () => {
                    if (index < ayahs.length - 1) {
                        handlePlayAyah(index + 1);
                    } else {
                        setPlayingAyahIndex(null);
                    }
                };
            }
        } catch (error) {
            console.error('Playback error:', error);
            setPlayingAyahIndex(null);
        }
    };

    useEffect(() => {
        return () => {
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current = null;
            }
        };
    }, []);

    const handlePrevSurah = (e?: React.MouseEvent) => {
        if(e) e.stopPropagation();
        triggerHaptic();
        if (surahNumber > 1) {
            setSurahNumber(surahNumber - 1);
            setPlayingAyahIndex(null);
            setExpandedAyahIndex(null);
        }
    };

    const handleNextSurah = (e?: React.MouseEvent) => {
        if(e) e.stopPropagation();
        triggerHaptic();
        if (surahNumber < 114) {
            setSurahNumber(surahNumber + 1);
            setPlayingAyahIndex(null);
            setExpandedAyahIndex(null);
        }
    };

    return (
        <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            transition={{ duration: 0.5, ease: "circOut" }}
            className={`fixed inset-0 z-[250] flex flex-col font-sans transition-colors duration-700 ease-in-out ${
                isZenMode 
                ? 'bg-[#FCFDFD] dark:bg-[#0A0A0A] text-gray-900 dark:text-gray-100' 
                : 'bg-[var(--theme-primary)] text-[var(--card-text)]'
            }`}
        >
            {/* Minimalist Texture overlay for Zen mode */}
            {isZenMode && (
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] opacity-[0.015] dark:opacity-[0.03] pointer-events-none mix-blend-multiply dark:mix-blend-lighten" />
            )}

            {/* Elegant Top Header - Hides in Zen Mode */}
            <AnimatePresence>
                {!isZenMode && (
                    <motion.div 
                        initial={{ y: -100, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -100, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 200, damping: 25 }}
                        className="relative z-10 px-6 pt-10 pb-6 bg-gradient-to-b from-[var(--theme-primary)] to-transparent"
                    >
                        <div className="max-w-xl mx-auto flex items-center justify-between">
                            <BackButton 
                                onClick={onClose}
                                relative
                                className="w-12 h-12 rounded-full bg-[var(--card-text-muted)]/5 hover:bg-[var(--card-text-muted)]/10 text-[var(--card-text-muted)] flex items-center justify-center transition-all shadow-sm backdrop-blur-md"
                            />
                            
                            <div className="flex flex-col items-center flex-1">
                                <h1 className="text-3xl font-black text-[var(--card-text)] font-amiri tracking-tight drop-shadow-sm">
                                    سورة {currentSurah?.name}
                                </h1>
                                <p className="text-[10px] text-[var(--theme-accent)]/80 font-black tracking-widest mt-1 uppercase">
                                    {currentSurah?.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} • {toArabicNumerals(currentSurah?.numberOfAyahs || 0)} آية
                                </p>
                            </div>

                            <button
                                onClick={() => setShowReciterModal(true)}
                                className="w-12 h-12 rounded-full bg-[var(--theme-accent)]/10 text-[var(--theme-accent)] flex items-center justify-center hover:bg-[var(--theme-accent)]/20 transition-all shadow-sm"
                            >
                                <Headphones size={20} />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Zen Mode Toggle Overlay Button (Floating) */}
            <AnimatePresence>
                {isZenMode && !loading && (
                    <motion.button
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 0.4, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        whileHover={{ opacity: 1 }}
                        onClick={(e) => { e.stopPropagation(); setIsZenMode(false); }}
                        className="absolute top-10 right-6 z-50 w-12 h-12 rounded-full bg-black/5 dark:bg-white/5 backdrop-blur-md flex items-center justify-center text-gray-400 hover:text-gray-900 dark:hover:text-white transition-all shadow-sm"
                    >
                        <EyeOff size={20} />
                    </motion.button>
                )}
            </AnimatePresence>

            {/* Main Content Area */}
            <motion.div 
                ref={scrollContainerRef}
                onClick={() => {
                    handleInteraction();
                    // Toggle zen mode purely on background tap
                    if(!playingAyahIndex && !expandedAyahIndex) {
                        setIsZenMode(!isZenMode);
                    }
                }}
                className={`no-scrollbar scroll-smooth flex-1 overflow-y-auto w-full transition-all duration-700 ease-in-out ${
                    isZenMode ? 'px-4 sm:px-12 md:px-24' : 'px-5'
                }`}
            >
                <div className={`w-full mx-auto pb-48 transition-all duration-700 ${isZenMode ? 'max-w-4xl pt-24' : 'max-w-xl pt-4'}`}>
                    <AnimatePresence mode="wait">
                        {loading ? (
                            <motion.div 
                                key="loader"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="flex flex-col items-center justify-center py-40 gap-6"
                            >
                                <div className="relative w-16 h-16">
                                    <div className="absolute inset-0 border-4 border-gray-200/20 rounded-full" />
                                    <div className="absolute inset-0 border-4 border-t-[var(--theme-accent)] rounded-full animate-spin" />
                                </div>
                                <span className="text-[10px] font-black text-[var(--theme-accent)]/60 uppercase tracking-[0.4em] animate-pulse">جاري الاستحضار...</span>
                            </motion.div>
                        ) : (
                            <motion.div 
                                key={surahNumber}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6 }}
                                className="space-y-6"
                            >
                                {/* Bismillah */}
                                {surahNumber !== 1 && surahNumber !== 9 && (
                                    <div className="py-12 flex flex-col items-center select-none opacity-90">
                                        <div className={`text-5xl font-amiri leading-[2.5] transition-colors duration-700 ${isZenMode ? 'text-gray-800 dark:text-gray-200' : 'text-[var(--mushaf-text)]/90 drop-shadow-sm'}`}>بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>
                                        <div className="h-px w-32 bg-gradient-to-r from-transparent via-[var(--theme-accent)]/30 to-transparent mt-8" />
                                    </div>
                                )}

                                {ayahs.map((ayah, index) => {
                                    const isPlaying = playingAyahIndex === index;
                                    const isExpanded = expandedAyahIndex === index;

                                    return (
                                        <motion.div 
                                            key={ayah.number}
                                            ref={el => { ayahRefs.current[index] = el; }}
                                            initial={{ opacity: 0, y: 10 }}
                                            whileInView={{ opacity: 1, y: 0 }}
                                            viewport={{ once: true, margin: "-50px" }}
                                            transition={{ duration: 0.5 }}
                                            onClick={(e) => isZenMode && e.stopPropagation()} // Prevent toggling zen mode when clicking ayah
                                            className={`group relative overflow-hidden transition-all duration-700 ${
                                                isZenMode 
                                                ? `py-8 px-4 border-b border-[var(--card-border)]/50 hover:bg-gray-50/50 dark:hover:bg-zinc-900/30 ${isPlaying ? 'bg-amber-50/30 dark:bg-amber-900/10' : ''}`
                                                : `rounded-3xl border p-7 pt-12 ${
                                                    isPlaying 
                                                    ? 'bg-[var(--theme-accent)]/5 border-[var(--theme-accent)]/30 shadow-[0_0_40px_rgba(16,185,129,0.05)]' 
                                                    : isExpanded 
                                                        ? 'bg-[var(--card-bg)] border-[var(--card-border)] shadow-xl' 
                                                        : 'bg-[var(--card-bg)]/30 border-transparent hover:bg-[var(--card-bg)]/50 hover:border-[var(--card-text-muted)]/10 shadow-sm'
                                                }`
                                            }`}
                                        >
                                            {/* Ayah Number Marker */}
                                            {(!isZenMode || isPlaying || isExpanded) && (
                                                <div className={`absolute top-6 left-6 flex items-center gap-2 transition-opacity duration-300 ${isZenMode && !isPlaying && !isExpanded ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'}`}>
                                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold transition-all shadow-sm ${
                                                        isPlaying 
                                                        ? 'bg-[var(--theme-accent)] text-white shadow-[var(--theme-accent)]/20 shadow-lg scale-110' 
                                                        : isZenMode ? 'bg-white dark:bg-zinc-800 border border-gray-100 dark:border-zinc-700 text-gray-500' : 'bg-[var(--card-text-muted)]/10 text-[var(--card-text-muted)]/60'
                                                    }`}>
                                                        {toArabicNumerals(ayah.numberInSurah)}
                                                    </div>
                                                </div>
                                            )}

                                            <div className="relative pt-2">
                                                {/* Text Display */}
                                                <p 
                                                    className={`text-right font-amiri leading-[2.6] transition-all duration-700 ease-out select-text ${
                                                        isZenMode
                                                        ? (isPlaying ? 'text-[2.75rem] text-black dark:text-white' : 'text-[2.5rem] text-gray-800 dark:text-gray-300')
                                                        : (settings.isSeniorMode 
                                                            ? (isPlaying ? 'text-5xl text-black' : 'text-4xl text-black/80')
                                                            : (isPlaying ? 'text-4xl md:text-[2.75rem] text-black dark:text-white' : 'text-3xl md:text-4xl text-[var(--mushaf-text)]/90')
                                                        )
                                                    }`}
                                                    style={{ direction: 'rtl' }}
                                                >
                                                    {ayah.text} 
                                                    {/* Inline Ayah Marker for Zen Mode */}
                                                    {isZenMode && !isPlaying && !isExpanded && (
                                                        <span className="inline-flex items-center justify-center w-9 h-9 mx-2 rounded-full border border-gray-200 dark:border-zinc-700 text-[var(--card-text-muted)] text-[11px] font-bold opacity-40 group-hover:opacity-100 transition-opacity bg-transparent align-middle">
                                                            {toArabicNumerals(ayah.numberInSurah)}
                                                        </span>
                                                    )}
                                                </p>
                                                
                                                {isPlaying && !isZenMode && (
                                                    <motion.div 
                                                        layoutId="glow_ayah"
                                                        className="absolute -inset-4 bg-[var(--theme-accent)]/5 blur-2xl rounded-full pointer-events-none" 
                                                    />
                                                )}

                                                {/* Quick Action Bar */}
                                                <div className={`flex items-center justify-between pt-6 transition-all duration-500 ${isZenMode ? (isExpanded || isPlaying ? 'opacity-100 mt-6 border-t border-[var(--card-border)]' : 'opacity-0 h-0 overflow-hidden pt-0') : 'mt-8 border-t border-[var(--card-border)]'}`}>
                                                    <div className="flex items-center gap-3">
                                                        <button 
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handlePlayAyah(index);
                                                            }}
                                                            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                                                                isPlaying 
                                                                ? 'bg-[var(--theme-accent)] text-white shadow-lg shadow-[var(--theme-accent)]/30 scale-105' 
                                                                : 'bg-[var(--card-border)] text-gray-600 dark:text-zinc-400 hover:bg-gray-200 dark:hover:bg-zinc-700'
                                                            }`}
                                                        >
                                                            {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="translate-x-[2px]" />}
                                                        </button>
                                                        
                                                        <button 
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                triggerHaptic();
                                                                setExpandedAyahIndex(isExpanded ? null : index);
                                                                if (!isExpanded) {
                                                                    logActivity(profile, setProfile, {
                                                                        type: 'read',
                                                                        target: `الآية ${ayah.numberInSurah}`,
                                                                        detail: `فتح تفاصيل الآية من سورة ${ayah.surah?.name}`
                                                                    });
                                                                }
                                                            }}
                                                            className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                                                                isExpanded 
                                                                ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' 
                                                                : 'bg-transparent border border-[var(--card-border)] text-gray-500 hover:bg-gray-50 dark:hover:bg-zinc-800'
                                                            }`}
                                                        >
                                                            <BookOpen size={20} />
                                                        </button>
                                                    </div>

                                                    <div className="flex items-center gap-1">
                                                        <button className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors" title="حفظ الآية">
                                                            <Bookmark size={18} />
                                                        </button>
                                                        <button className="w-10 h-10 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors" title="نسخ الآية">
                                                            <Copy size={18} />
                                                        </button>
                                                    </div>
                                                </div>

                                                {/* Expanded Content with Tabs */}
                                                <AnimatePresence>
                                                    {isExpanded && (
                                                        <motion.div 
                                                            initial={{ height: 0, opacity: 0 }}
                                                            animate={{ height: 'auto', opacity: 1 }}
                                                            exit={{ height: 0, opacity: 0 }}
                                                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                                                            className="overflow-hidden"
                                                        >
                                                                                                  <div className={`mt-6 rounded-3xl border overflow-hidden ${isZenMode ? 'bg-[var(--card-bg)] border-[var(--card-border)] shadow-xl' : 'bg-[var(--card-text-muted)]/5 border-[var(--card-border)]'}`}>
                                                                <div className="flex p-1.5 gap-1 border-b border-[var(--card-border)] dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-900/50">
                                                                    {(['tafsir', 'translation', 'spelling'] as const).map(tab => (
                                                                        <button 
                                                                            key={tab}
                                                                            onClick={(e) => {
                                                                                e.stopPropagation();
                                                                                triggerHaptic();
                                                                                setActiveDetailTab(tab);
                                                                            }}
                                                                            className={`flex-1 py-3 px-2 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                                                                                activeDetailTab === tab 
                                                                                ? 'bg-white dark:bg-zinc-800 text-[var(--theme-accent)] shadow-sm' 
                                                                                : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                                                                            }`}
                                                                        >
                                                                            {tab === 'tafsir' ? 'التفسير والميسر' : tab === 'translation' ? 'Translation' : 'Transliteration'}
                                                                        </button>
                                                                    ))}
                                                                </div>
                                                                
                                                                <div className="p-8">
                                                                    <DetailContent 
                                                                        ayah={ayah} 
                                                                        type={activeDetailTab} 
                                                                    />
                                                                </div>
                                                            </div>
                                                        </motion.div>
                                                    )}
                                                </AnimatePresence>
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>

            {/* Sequential Control & Navigation Bar - Hides in Zen Mode */}
            <AnimatePresence>
                {!isZenMode && (
                    <motion.footer 
                        initial={{ y: 100, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 100, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 200, damping: 25 }}
                        className="relative z-10 bg-[var(--theme-primary)]/90 backdrop-blur-xl border-t border-[var(--card-border)] pb-8 px-6 pt-6 select-none shadow-[0_-20px_40px_rgba(0,0,0,0.05)]"
                    >
                        <div className="max-w-xl mx-auto flex items-center justify-between gap-5">
                            <button 
                                onClick={handleNextSurah}
                                disabled={surahNumber === 114 || loading}
                                className="flex-1 py-4 px-4 rounded-2xl bg-gray-50 dark:bg-zinc-900 border border-[var(--card-border)] flex items-center justify-center gap-3 text-gray-500 hover:text-gray-900 dark:hover:text-white disabled:opacity-20 transition-all font-bold text-[10px] uppercase tracking-wider"
                            >
                                السورة التالية
                                <ArrowLeft size={16} />
                            </button>

                            <div className="flex flex-col items-center min-w-[90px] cursor-pointer hover:scale-105 transition-transform" onClick={() => setIsZenMode(true)}>
                                <span className="w-10 h-10 rounded-full bg-[var(--theme-accent)]/10 text-[var(--theme-accent)] flex items-center justify-center mb-2 shadow-sm border border-[var(--theme-accent)]/20">
                                    <Eye size={18} />
                                </span>
                                <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-none">وضع القراءة</span>
                            </div>

                            <button 
                                onClick={handlePrevSurah}
                                disabled={surahNumber === 1 || loading}
                                className="flex-1 py-4 px-4 rounded-2xl bg-gray-50 dark:bg-zinc-900 border border-[var(--card-border)] flex items-center justify-center gap-3 text-gray-500 hover:text-gray-900 dark:hover:text-white disabled:opacity-20 transition-all font-bold text-[10px] uppercase tracking-wider"
                            >
                                <ArrowRight size={16} />
                                السورة السابقة
                            </button>
                        </div>
                    </motion.footer>
                )}
            </AnimatePresence>

            {/* Reciter Selector Modal */}
            <AnimatePresence>
                {showReciterModal && (
                    <>
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowReciterModal(false)}
                            className="fixed inset-0 z-[300] bg-gray-900/40 backdrop-blur-sm" 
                        />
                        <motion.div 
                            initial={{ y: '100%' }}
                            animate={{ y: 0 }}
                            exit={{ y: '100%' }}
                            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                            className="fixed bottom-0 inset-x-0 z-[310] max-w-xl mx-auto bg-[var(--card-bg)] border-t border-[var(--card-border)] rounded-t-[3rem] p-8 pb-12 shadow-2xl"
                        >
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 rounded-2xl bg-[var(--theme-accent)]/10 border border-[var(--theme-accent)]/20 flex items-center justify-center text-[var(--theme-accent)]">
                                        <Headphones size={28} />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-bold font-arabic text-[var(--card-text)]">القراء المتاحون</h3>
                                        <p className="text-[10px] text-gray-400 font-black tracking-widest uppercase mt-1">Select Recitation Voice</p>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => setShowReciterModal(false)}
                                    className="w-12 h-12 rounded-full bg-[var(--card-bg)]/80 hover:bg-[var(--card-bg)] flex items-center justify-center text-gray-400 hover:bg-gray-100 dark:hover:bg-zinc-700 transition-colors"
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            <div className="space-y-3 max-h-[50vh] overflow-y-auto no-scrollbar pb-4 pr-1">
                                {RECITERS.map(reciter => (
                                    <button 
                                        key={reciter.id}
                                        onClick={() => {
                                            setSelectedReciter(reciter);
                                            setShowReciterModal(false);
                                            setPlayingAyahIndex(null); // Reset playing when reciter changes
                                        }}
                                        className={`w-full p-5 rounded-3xl flex justify-between items-center transition-all border ${
                                            selectedReciter.id === reciter.id 
                                            ? 'bg-emerald-500 text-white border-emerald-500 shadow-xl shadow-emerald-500/20' 
                                            : 'bg-[var(--card-bg)]/50 border-[var(--card-border)] text-gray-500 hover:bg-gray-50 dark:hover:bg-zinc-800'
                                        }`}
                                    >
                                        <div className="text-right flex flex-col justify-center">
                                            <div className="font-bold font-arabic text-xl">{reciter.name}</div>
                                            <div className={`text-[11px] font-black uppercase tracking-widest mt-1 ${selectedReciter.id === reciter.id ? 'opacity-80' : 'text-[var(--theme-accent)]'}`}>{reciter.style}</div>
                                        </div>
                                        {selectedReciter.id === reciter.id ? (
                                            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-md">
                                                <CheckCircle2 size={24} className="text-white" />
                                            </div>
                                        ) : (
                                            <div className="w-12 h-12 rounded-full bg-[var(--card-bg)]/80 hover:bg-[var(--card-bg)] flex items-center justify-center">
                                                <Play size={18} className="text-gray-300 dark:text-zinc-600 translate-x-[2px]" />
                                            </div>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

const DetailContent: React.FC<{ ayah: Ayah; type: 'tafsir' | 'translation' | 'spelling' }> = ({ ayah, type }) => {
    const [content, setContent] = useState<string>('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDetail = async () => {
            setLoading(true);
            try {
                let text = '';
                if (type === 'tafsir') {
                    const data = await getAyahTafseer(ayah.surah?.number || 1, ayah.numberInSurah, 'ar.jalalayn');
                    text = data?.text || 'تعذر جلب التفسير، حاول مرة أخرى';
                } else if (type === 'translation') {
                    text = await getAyahTranslation(ayah.surah?.number || 1, ayah.numberInSurah, 'en') || 'Translation not found';
                } else if (type === 'spelling') {
                    text = await getAyahTransliteration(ayah.surah?.number || 1, ayah.numberInSurah) || 'Transliteration not found';
                }
                setContent(text);
            } catch (error) {
                console.error('Error fetching detail:', error);
                setContent('حدث خطأ أثناء جلب البيانات');
            } finally {
                setLoading(false);
            }
        };

        fetchDetail();
    }, [ayah.surah?.number, ayah.numberInSurah, type]);

    if (loading) {
        return (
            <div className="py-8 flex flex-col items-center justify-center w-full gap-4">
                <div className="w-8 h-8 rounded-full border-2 border-gray-200 border-t-emerald-500 animate-spin" />
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest animate-pulse">جاري التحميل...</span>
            </div>
        );
    }

    return (
        <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`leading-loose font-medium ${
                type === 'tafsir'
                ? 'text-right font-arabic text-lg md:text-xl text-gray-800 dark:text-gray-200' 
                : 'text-left font-sans text-base md:text-lg text-gray-700 dark:text-gray-300'
            }`}
             style={type === 'tafsir' ? { direction: 'rtl' } : { direction: 'ltr' }}
        >
            <div className="relative">
                {/* Decorative quote mark */}
                <div className="absolute -top-4 -right-4 w-12 h-12 text-[var(--theme-accent)]/10 rotate-180 select-none z-0">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                    </svg>
                </div>
                <div className="relative z-10 whitespace-pre-line font-medium leading-[2.2]">
                    {content}
                </div>
            </div>
        </motion.div>
    );
};

export default AyahByAyahView;
