import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import BackButton from '../ui/BackButton';
import { 
    ChevronRight, ChevronLeft, Settings as SettingsIcon, Play, Pause, 
    Bookmark, List, Volume2, X, ZoomIn, ZoomOut, Sparkles, Sliders,
    Compass, AlertCircle, RefreshCw, Eye, EyeOff, BookOpen, VolumeX, Maximize2, Minimize2
} from 'lucide-react';
import { toArabicNumerals } from '../../translations';
import { getQuranPage } from '../../services/quranService';
import type { Ayah, Settings, Profile } from '../../types';
import AyahActionPanel from '../ui/AyahActionPanel';
import { logActivity } from '../../services/activityService';

interface MushafViewProps {
    initialPage: number;
    onClose: () => void;
    onPageChange: (page: number) => void;
    settings: Settings;
    profile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
}

type ParchmentType = 'classic_kaaba' | 'ancient_parchment' | 'olive_garden' | 'pure_white';

const MushafView: React.FC<MushafViewProps> = ({ initialPage, onClose, onPageChange, settings, profile, setProfile }) => {
    const [pageNumber, setPageNumber] = useState(initialPage);
    const [pageContent, setPageContent] = useState<Ayah[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [fontSize, setFontSize] = useState(settings.isSeniorMode ? 40 : 20);
    const [showControls, setShowControls] = useState(true);
    const [selectedAyah, setSelectedAyah] = useState<Ayah | null>(null);
    const [playingAyah, setPlayingAyah] = useState<Ayah | null>(null);

    // Distraction-Free States
    const [isQuietMode, setIsQuietMode] = useState(false);
    const [parchment, setParchment] = useState<ParchmentType>('ancient_parchment');
    const [autoScrollActive, setAutoScrollActive] = useState(false);
    const [autoScrollSpeed, setAutoScrollSpeed] = useState(1); // 1, 2, 3
    const [serenitySound, setSerenitySound] = useState<'none' | 'rain' | 'breeze' | 'echo'>('none');
    const [isFocusBoardOpen, setIsFocusBoardOpen] = useState(false);
    const [lastInteractionTime, setLastInteractionTime] = useState<number>(Date.now());

    // Reciters State
    const RECITERS = useMemo(() => [
        { id: 'ar.alafasy', name: 'الشيخ مشاري العفاسي' },
        { id: 'ar.mahermuaiqly', name: 'الشيخ ماهر المعيقلي' },
        { id: 'ar.abdulbasitmurattal', name: 'الشيخ عبد الباسط عبد الصمد' },
        { id: 'ar.yasseraldossary', name: 'الشيخ ياسر الدوسري' }
    ], []);
    const [selectedReciter, setSelectedReciter] = useState('ar.alafasy');

    const audioRef = useRef<HTMLAudioElement | null>(null);
    const serenityAudioRef = useRef<HTMLAudioElement | null>(null);
    const scrollContainerRef = useRef<HTMLDivElement | null>(null);
    const autoScrollIntervalRef = useRef<NodeJS.Timeout | null>(null);

    const triggerHaptic = () => {
        if ('vibrate' in navigator) {
            navigator.vibrate(12);
        }
    };

    // Load main Quran Page
    const loadPage = async (page: number) => {
        setLoading(true);
        setError(null);
        try {
            const data = await getQuranPage(page);
            if (data && data.length > 0) {
                setPageContent(data);
            } else {
                setError('حدث خطأ في جلب الآيات الكريمة من الخلق. يرجى التحقق من اتصالك بالإنترنت والضغط على إعادة المحاولة لإعادة التحميل.');
            }
        } catch (error) {
            console.error('Failed to load Quran page:', error);
            setError('حدث خطأ في تحميل الصفحة البرمجية. يرجى إعادة المحاولة.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadPage(pageNumber);
        onPageChange(pageNumber);
    }, [pageNumber]);

    const handleNextPage = () => {
        triggerHaptic();
        if (pageNumber < 604) {
            setPageNumber(prev => prev + 1);
            if (scrollContainerRef.current) {
                scrollContainerRef.current.scrollTop = 0;
            }
        }
    };

    const handlePrevPage = () => {
        triggerHaptic();
        if (pageNumber > 1) {
            setPageNumber(prev => prev - 1);
            if (scrollContainerRef.current) {
                scrollContainerRef.current.scrollTop = 0;
            }
        }
    };

    const handlePlayAyah = (ayah: Ayah) => {
        triggerHaptic();
        if (playingAyah?.number === ayah.number) {
            audioRef.current?.pause();
            setPlayingAyah(null);
            return;
        }

        if (audioRef.current) {
            audioRef.current.pause();
        }

        logActivity(profile, setProfile, {
            type: 'audio',
            target: `الآية ${ayah.numberInSurah}`,
            detail: `استمع إلى صوت الآية من سورة ${ayah.surah?.name}`
        });

        const audioUrl = `https://cdn.islamic.network/quran/audio/128/${selectedReciter}/${ayah.number}.mp3`;
        audioRef.current = new Audio(audioUrl);
        audioRef.current.play();
        setPlayingAyah(ayah);

        audioRef.current.onended = () => {
            setPlayingAyah(null);
        };
    };

    // Auto scroll driver with automated page turn
    useEffect(() => {
        if (autoScrollIntervalRef.current) {
            clearInterval(autoScrollIntervalRef.current);
            autoScrollIntervalRef.current = null;
        }

        if (autoScrollActive && !loading && scrollContainerRef.current) {
            // Speed settings:
            // 1x = scroll 1px every 42ms
            // 2x = scroll 1px every 26ms
            // 3x = scroll 1px every 14ms
            const intervalMs = autoScrollSpeed === 1 ? 42 : autoScrollSpeed === 2 ? 26 : 14;

            autoScrollIntervalRef.current = setInterval(() => {
                if (scrollContainerRef.current) {
                    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
                    // Check if reached the bottom of the page content
                    if (scrollTop + clientHeight >= scrollHeight - 8) {
                        if (pageNumber < 604) {
                            clearInterval(autoScrollIntervalRef.current!);
                            triggerHaptic();
                            setPageNumber(prev => prev + 1);
                        } else {
                            setAutoScrollActive(false);
                        }
                    } else {
                        scrollContainerRef.current.scrollTop += 1;
                    }
                }
            }, intervalMs);
        }

        return () => {
            if (autoScrollIntervalRef.current) {
                clearInterval(autoScrollIntervalRef.current);
            }
        };
    }, [autoScrollActive, autoScrollSpeed, loading, pageNumber]);

    // Background serenity audio controller
    useEffect(() => {
        if (serenityAudioRef.current) {
            serenityAudioRef.current.pause();
            serenityAudioRef.current = null;
        }

        if (serenitySound !== 'none') {
            let soundUrl = '';
            if (serenitySound === 'rain') {
                // High-quality continuous nature & soft raining hums
                soundUrl = 'https://assets.mixkit.co/active_storage/sfx/2433/2433-500.wav'; 
            } else if (serenitySound === 'breeze') {
                // Peaceful light breeze and water loops
                soundUrl = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3';
            } else if (serenitySound === 'echo') {
                // Cosmic spiritual echo
                soundUrl = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3';
            }

            try {
                serenityAudioRef.current = new Audio(soundUrl);
                serenityAudioRef.current.loop = true;
                serenityAudioRef.current.volume = 0.35; // Calming balance
                serenityAudioRef.current.play().catch(e => console.log('Serenity autoplay constraint:', e));
            } catch (err) {
                console.error('Failed to boot environment audio', err);
            }
        }

        return () => {
            if (serenityAudioRef.current) {
                serenityAudioRef.current.pause();
                serenityAudioRef.current = null;
            }
        };
    }, [serenitySound]);

    // Timer to automatically hide controls in quiet mode
    useEffect(() => {
        if (!isQuietMode) {
            setShowControls(true);
            return;
        }

        const checkHide = setInterval(() => {
            if (Date.now() - lastInteractionTime > 3500) {
                setShowControls(false);
            }
        }, 1000);

        return () => clearInterval(checkHide);
    }, [isQuietMode, lastInteractionTime]);

    const handleCanvasInteraction = () => {
        setLastInteractionTime(Date.now());
        if (isQuietMode) {
            setShowControls(prev => !prev);
        }
    };

    // Cleanup audio on exit
    useEffect(() => {
        return () => {
            if (audioRef.current) {
                audioRef.current.pause();
            }
            if (serenityAudioRef.current) {
                serenityAudioRef.current.pause();
            }
        };
    }, []);

    // Color mapper for beautiful simulated parchments
    const parchmentStyles = useMemo(() => {
        switch (parchment) {
            case 'classic_kaaba':
                return {
                    bg: 'bg-[#060608]',
                    text: 'text-amber-100/95',
                    accent: '#d4af37',
                    border: 'border-amber-950/50',
                    cardBg: 'bg-[#0e0e14]/90 border-amber-900/30',
                    headerBg: 'bg-[#0c0c10]/95 backdrop-blur-md border-amber-950/40',
                    panelBg: 'bg-[#0c0c10]/95 backdrop-blur-md border-amber-950/40 border-t text-amber-100',
                    buttonBg: 'bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500/20',
                    frame: 'brightness-125 saturate-150',
                    highlight: 'bg-amber-500/15'
                };
            case 'ancient_parchment':
                return {
                    bg: 'bg-[#faf2db]',
                    text: 'text-[#2b1d0c]',
                    accent: '#b8860b',
                    border: 'border-[#dfcfb0]',
                    cardBg: 'bg-[#eedca4]/50 border-[#b8860b]/20',
                    headerBg: 'bg-[#f4e6c3]/95 backdrop-blur-md border-[#dfcfb0]',
                    panelBg: 'bg-[#f2e1b4] border-[#dfcfb0] border-t text-[#2b1d0c]',
                    buttonBg: 'bg-[#b8860b]/10 text-[#2b1d0c] border-[#b8860b]/20 hover:bg-[#b8860b]/20',
                    frame: 'sepia contrast-125 opacity-40',
                    highlight: 'bg-[#b8860b]/15 border border-[#b8860b]/20'
                };
            case 'olive_garden':
                return {
                    bg: 'bg-[#0f1f1a]',
                    text: 'text-emerald-50/95',
                    accent: '#10b981',
                    border: 'border-emerald-950/50',
                    cardBg: 'bg-[#152e26]/70 border-emerald-800/20',
                    headerBg: 'bg-[#0a1512]/95 backdrop-blur-md border-emerald-950/40',
                    panelBg: 'bg-[#0a1512]/95 backdrop-blur-md border-emerald-950/40 border-t text-emerald-50',
                    buttonBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20',
                    frame: 'brightness-110 hue-rotate-60',
                    highlight: 'bg-emerald-500/20'
                };
            case 'pure_white':
            default:
                return {
                    bg: 'bg-[#fcfdfd]',
                    text: 'text-slate-900',
                    accent: '#0f172a',
                    border: 'border-slate-200',
                    cardBg: 'bg-slate-50 border-slate-200',
                    headerBg: 'bg-white/95 backdrop-blur-md border-slate-200',
                    panelBg: 'bg-white border-slate-200 border-t text-slate-900',
                    buttonBg: 'bg-slate-100 text-slate-800 border-slate-200 hover:bg-slate-200',
                    frame: 'opacity-20 contrast-125',
                    highlight: 'bg-slate-500/10'
                };
        }
    }, [parchment]);

    return (
        <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`fixed inset-0 z-[200] ${parchmentStyles.bg} flex flex-col items-center justify-between overflow-hidden transition-colors duration-700`}
        >
            {/* Soft Arabesque Pattern background */}
            <div className={`absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] opacity-5 pointer-events-none z-0`} />

            {/* Smart Overlay for auto-scroll active mode */}
            {autoScrollActive && (
                <div className="absolute top-24 left-1/2 -translate-x-1/2 z-50 pointer-events-none bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-full  flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    <span className="text-[9.5px] font-black text-emerald-400 font-sans tracking-wider">الانسياب التلقائي مفعل ({autoScrollSpeed}x)</span>
                </div>
            )}

            {/* Header: Smart appearance controls */}
            <AnimatePresence>
                {showControls && (
                    <motion.div 
                        initial={{ y: -100, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -100, opacity: 0 }}
                        className={`w-full p-5 flex items-center justify-between border-b ${parchmentStyles.headerBg} fixed top-0 z-[210] transition-colors`}
                        style={{ borderColor: parchment === 'pure_white' ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.05)' }}
                    >
                        <BackButton 
                            onClick={() => {
                                triggerHaptic();
                                onClose();
                            }}
                            relative
                            className="z-[250] hover:scale-105 active:scale-95 text-[var(--card-text)]"
                        />
                        
                        <div className="flex flex-col items-center text-center">
                            <h3 className={`text-xl font-black font-amiri tracking-tight ${parchmentStyles.text}`}>المصحف الشريف</h3>
                            <div className={`px-3.5 py-0.5 rounded-full bg-black/5 dark:bg-white/5 border ${parchmentStyles.border} mt-1`}>
                                <span className="text-[10px] text-amber-500 font-black tracking-[0.25em]">الـجزء {toArabicNumerals(Math.ceil(pageNumber / 20))} • الصفحة {toArabicNumerals(pageNumber)}</span>
                            </div>
                        </div>

                        {/* Distraction Free & Settings Toggles */}
                        <div className="flex items-center gap-2">
                            {/* Toggle Quiet Mode easily */}
                            <motion.button 
                                whileTap={{ scale: 0.9 }}
                                onClick={() => {
                                    triggerHaptic();
                                    setIsQuietMode(!isQuietMode);
                                    if (!isQuietMode) {
                                        setShowControls(false); // Immediate lock-in
                                    }
                                }}
                                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                                    isQuietMode 
                                    ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20' 
                                    : `bg-black/5 dark:bg-white/5 border ${parchmentStyles.border} text-[var(--card-text-muted)] hover:text-gray-900 dark:hover:text-white`
                                }`}
                                title={isQuietMode ? "إغلاق وضع القراءة الهادئة" : "تفعيل كتم المشتتات والهدوء"}
                            >
                                {isQuietMode ? <EyeOff className="w-4 h-4 text-black" /> : <Eye className={`w-4 h-4 ${parchmentStyles.text}`} />}
                            </motion.button>

                            {/* Control hub button */}
                            <motion.button 
                                whileTap={{ scale: 0.9 }}
                                onClick={() => {
                                    triggerHaptic();
                                    setIsFocusBoardOpen(true);
                                }}
                                className={`w-10 h-10 rounded-xl bg-black/5 dark:bg-white/5 border ${parchmentStyles.border} flex items-center justify-center text-[var(--card-text-muted)] hover:text-gray-900 dark:hover:text-white`}
                            >
                                <Sliders className={`w-4 h-4 ${parchmentStyles.text}`} />
                            </motion.button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Page Content Viewport */}
            <div 
                ref={scrollContainerRef}
                className={`flex-1 w-full overflow-y-auto no-scrollbar scroll-smooth transition-all duration-700 relative z-10 ${
                    selectedAyah ? 'pb-[40vh]' : 'pb-32'
                }`}
                onClick={handleCanvasInteraction}
            >
                <div className="w-full max-w-2xl mx-auto px-6 sm:px-10 pt-28 min-h-screen flex flex-col pb-44">
                    <AnimatePresence mode="wait">
                        {error ? (
                            <motion.div 
                                key="error"
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="flex-1 flex flex-col items-center justify-center gap-6 mt-32 px-6 text-center"
                            >
                                <div className="w-16 h-16 rounded-3xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500">
                                    <AlertCircle className="w-8 h-8" />
                                </div>
                                <div className="space-y-2 max-w-sm">
                                    <h4 className="text-xl font-black font-amiri text-[var(--card-text)]">عذراً، فشل الاتصال بالشبكة</h4>
                                    <p className="text-xs text-[var(--card-text-muted)] font-bold leading-relaxed">{error}</p>
                                </div>
                                <motion.button
                                    whileTap={{ scale: 0.95 }}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        triggerHaptic();
                                        loadPage(pageNumber);
                                    }}
                                    className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs flex items-center gap-2 shadow-lg shadow-amber-500/10 cursor-pointer"
                                >
                                    <RefreshCw className="w-3.5 h-3.5" />
                                    <span>إعادة المحاولة الآن</span>
                                </motion.button>
                            </motion.div>
                        ) : loading ? (
                            <motion.div 
                                key="loading"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="flex-1 flex flex-col items-center justify-center gap-6 mt-32"
                            >
                                <div className="relative">
                                    <div className="w-16 h-16 border-4 border-amber-500/10 border-t-amber-500 rounded-full animate-spin" />
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <div className="w-2.5 h-2.5 bg-amber-500 rounded-full animate-pulse" />
                                    </div>
                                </div>
                                <span className="text-[9px] font-black text-[var(--card-text-muted)] uppercase tracking-[0.5em] font-sans">تنزيل آيات الكرم والسكينة...</span>
                            </motion.div>
                        ) : (
                            <motion.div
                                key={pageNumber}
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, ease: "easeOut" }}
                                className="w-full flex flex-col text-right"
                                dir="rtl"
                            >
                                <div 
                                    className={`w-full ${parchmentStyles.text} font-amiri leading-[2.1] text-justify space-y-4`}
                                    style={{ fontSize: `${fontSize}px` }}
                                >
                                    {pageContent.map((ayah) => {
                                        const isSelected = selectedAyah?.number === ayah.number;
                                        const isPlaying = playingAyah?.number === ayah.number;
                                        
                                        const showSurahHeader = ayah.numberInSurah === 1;
                                        const showBismillah = showSurahHeader && ayah.surah?.number !== 1 && ayah.surah?.number !== 9;

                                        return (
                                            <React.Fragment key={ayah.number}>
                                                {showSurahHeader && (
                                                    <div className={`w-full text-center my-10 py-10 relative group rounded-3xl border ${parchmentStyles.cardBg} ${parchmentStyles.border} overflow-hidden shadow-sm`}>
                                                        {/* Beautiful background arabesque texture wrapper */}
                                                        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] opacity-5 pointer-events-none" />
                                                        
                                                        <div className="relative z-10 space-y-3">
                                                            <div className="flex items-center justify-center gap-3">
                                                                <div className="w-7 h-[1px] bg-amber-500/20" />
                                                                <span className="text-[10px] font-black text-amber-500/70 uppercase tracking-[0.25em] font-sans">سورة</span>
                                                                <div className="w-7 h-[1px] bg-amber-500/20" />
                                                            </div>
                                                            <div className="text-4xl font-black mb-3 text-[var(--card-text)] drop-shadow-md font-amiri leading-none">
                                                                {ayah.surah?.name}
                                                            </div>
                                                            {showBismillah && (
                                                                <div className="text-2.5xl font-black text-amber-500/90 leading-loose pt-1 font-amiri">
                                                                    بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}

                                                <motion.span 
                                                    whileTap={{ scale: 0.98 }}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        triggerHaptic();
                                                        setSelectedAyah(ayah);
                                                    }}
                                                    className={`inline relative cursor-pointer transition-all duration-300 rounded-3xl px-1.5 py-0.5 hover:bg-amber-500/10 ${
                                                        isSelected ? `${parchmentStyles.highlight} ring-1.5 ring-amber-500 text-[var(--card-text)] font-bold shadow-md` : 
                                                        isPlaying ? 'bg-amber-500/20 text-amber-400 font-bold' : ''
                                                    }`}
                                                >
                                                    {ayah.text}
                                                    
                                                    {/* Ayah End Flower Frame */}
                                                    <span className="inline-flex items-center justify-center translate-y-[-2px] mx-1 relative select-none">
                                                         <span className="text-[0.55em] font-sans font-black text-amber-500/80 pt-0.5 relative z-10 drop-shadow-sm">
                                                            {toArabicNumerals(ayah.numberInSurah)}
                                                        </span>
                                                         <div className={`absolute inset-0 w-full h-full scale-[1.3] opacity-25 ${parchmentStyles.frame}`}>
                                                            <img 
                                                                src="https://raw.githubusercontent.com/Gueen/Quran-Images/master/png/ayah_frame.png" 
                                                                className="w-full h-full object-contain"
                                                                alt=""
                                                            />
                                                         </div>
                                                    </span>
                                                </motion.span>
                                            </React.Fragment>
                                        );
                                    })}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Edge Navigation Buttons (Fade away unless showControls is on) */}
            <AnimatePresence>
                {showControls && (
                    <>
                        <motion.button 
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            onClick={handleNextPage}
                            disabled={pageNumber === 604}
                            className="fixed left-4 top-1/2 -translate-y-1/2 z-[210] w-12 h-12 bg-gray-50 dark:bg-zinc-900 border border-[var(--card-border)]  rounded-full flex items-center justify-center text-[var(--card-text)] hover:bg-gray-50 dark:bg-zinc-900 transition-all active:scale-90 pointer-events-auto shadow-2xl disabled:opacity-20"
                        >
                            <ChevronLeft className="w-6 h-6 " />
                        </motion.button>
                        
                        <motion.button 
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            onClick={handlePrevPage}
                            disabled={pageNumber === 1}
                            className="fixed right-4 top-1/2 -translate-y-1/2 z-[210] w-12 h-12 bg-gray-50 dark:bg-zinc-900 border border-[var(--card-border)]  rounded-full flex items-center justify-center text-[var(--card-text)] hover:bg-gray-50 dark:bg-zinc-900 transition-all active:scale-90 pointer-events-auto shadow-2xl disabled:opacity-20"
                        >
                            <ChevronRight className="w-6 h-6" />
                        </motion.button>
                    </>
                )}
            </AnimatePresence>

            {/* Quiet mode floating mini indicator */}
            <AnimatePresence>
                {isQuietMode && !showControls && (
                    <motion.div 
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 40 }}
                        className="fixed bottom-6 right-6 z-[220] p-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400/80 select-none pointer-events-auto cursor-pointer"
                        onClick={() => {
                            triggerHaptic();
                            setShowControls(true);
                            setLastInteractionTime(Date.now());
                        }}
                    >
                        <div className="w-8 h-8 rounded-full flex items-center justify-center bg-zinc-900 text-[10px] font-bold">
                            📖
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
            {/* Comprehensive "Quiet Devotion & Serenity" Bottom Sheet Modal */}
            <AnimatePresence>
                {isFocusBoardOpen && (
                    <div className="fixed inset-0 z-[280] flex items-end">
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                            onClick={() => setIsFocusBoardOpen(false)}
                        />
                        
                        <motion.div 
                            initial={{ y: "100%" }}
                            animate={{ y: 0 }}
                            exit={{ y: "100%" }}
                            transition={{ type: "spring", damping: 28, stiffness: 350 }}
                            className={`relative w-full max-w-lg mx-auto ${parchmentStyles.panelBg} rounded-t-[3rem] p-6 text-right pb-10 z-[290] overflow-y-auto no-scrollbar max-h-[85vh] transition-colors duration-300`}
                            dir="rtl"
                        >
                            <div className="w-12 h-1 bg-black/20 dark:bg-white/20 rounded-full mx-auto mb-6" />

                            <div className="flex items-center justify-between mb-6 flex-row-reverse">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                                        <Sparkles className="w-5 h-5" />
                                    </div>
                                    <div className="flex flex-col items-start">
                                        <h4 className="text-lg font-black font-amiri leading-tight">ستوديو التدبر والهدوء</h4>
                                        <span className="text-[8.5px] opacity-70 uppercase tracking-[0.1em]">Distraction-Free Quiet Reading Controls</span>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => setIsFocusBoardOpen(false)}
                                    className="w-9 h-9 rounded-full bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 flex items-center justify-center text-[var(--card-text-muted)] hover:scale-105 active:scale-95 transition-all"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="space-y-6">
                                
                                {/* 1. Quiet Mode switch */}
                                <div className={`p-4 ${parchmentStyles.cardBg} border ${parchmentStyles.border} rounded-2xl flex items-center justify-between gap-4 transition-all duration-300`}>
                                    <div className="flex flex-col text-right">
                                        <span className="text-xs font-black">الوضع الهادئ الخالي من المشتتات</span>
                                        <span className="text-[8px] opacity-70 mt-0.5 leading-relaxed">إخفاء الأزرار تلقائياً والتجول بين الصفحات بلا عوائق بصرية</span>
                                    </div>
                                    <button
                                        onClick={() => {
                                            triggerHaptic();
                                            setIsQuietMode(!isQuietMode);
                                        }}
                                        className={`w-14 h-8 rounded-full p-1 transition-colors relative ${
                                            isQuietMode ? 'bg-amber-500' : 'bg-black/15 dark:bg-white/10'
                                        }`}
                                    >
                                        <div className={`w-6 h-6 rounded-full bg-white dark:bg-zinc-900 transition-transform duration-300 ${isQuietMode ? '-translate-x-6' : 'translate-x-0'}`} />
                                    </button>
                                </div>

                                {/* 2. Font sizing */}
                                <div className={`p-4 ${parchmentStyles.cardBg} border ${parchmentStyles.border} rounded-2xl space-y-3 transition-all duration-300`}>
                                    <div className="flex items-center justify-between text-right flex-row-reverse">
                                        <div className="flex flex-col">
                                            <span className="text-xs font-black">قياس خط التلاوة الكريمة</span>
                                            <span className="text-[7.5px] opacity-70">Text sizing for relaxed reading</span>
                                        </div>
                                        <span className="text-sm font-bold font-mono text-amber-500">{toArabicNumerals(fontSize)}px</span>
                                    </div>
                                    <div className="flex gap-2">
                                        <button 
                                            onClick={() => { triggerHaptic(); setFontSize(prev => Math.max(16, prev - 2)); }}
                                            className={`flex-1 py-2 rounded-xl border ${parchmentStyles.buttonBg} text-lg font-black transition-all`}
                                        >-</button>
                                        <button 
                                            onClick={() => { triggerHaptic(); setFontSize(prev => Math.min(54, prev + 2)); }}
                                            className={`flex-1 py-2 rounded-xl border ${parchmentStyles.buttonBg} text-lg font-black transition-all`}
                                        >+</button>
                                    </div>
                                </div>

                                {/* 3. Parchments styles */}
                                <div className="space-y-2.5">
                                    <span className="text-[9px] font-black opacity-70 uppercase tracking-widest block">أردية المصحف الورقية الخالصة</span>
                                    <div className="grid grid-cols-2 gap-2">
                                        {[
                                            { id: 'ancient_parchment', name: 'عاج التراث', label: 'ورق دافئ', color: '#b8860b', bg: '#faf2db' },
                                            { id: 'classic_kaaba', name: 'مخطوطة الكعبة', label: 'داكن مذهب', color: '#d4af37', bg: '#060608' },
                                            { id: 'olive_garden', name: 'ظلال الروض', label: 'زيتوني هادئ', color: '#10b981', bg: '#0f1f1a' },
                                            { id: 'pure_white', name: 'النهار النقي', label: 'بياض ساطع', color: '#0f172a', bg: '#fcfdfd' }
                                        ].map(item => (
                                            <button
                                                key={item.id}
                                                onClick={() => {
                                                    triggerHaptic();
                                                    setParchment(item.id as ParchmentType);
                                                }}
                                                className={`p-3 rounded-2xl border text-right transition-all flex flex-col justify-between h-[4.2rem] relative overflow-hidden ${
                                                    parchment === item.id 
                                                    ? 'bg-amber-500/10 border-amber-500 shadow-sm' 
                                                    : 'bg-black/5 dark:bg-white/5 border-transparent opacity-60 hover:opacity-100'
                                                }`}
                                            >
                                                <div className="flex justify-between items-center w-full">
                                                    <span className="text-xs font-black leading-none">{item.name}</span>
                                                    <div className="w-4 h-4 rounded-full border border-black/10 dark:border-white/15" style={{ backgroundColor: item.bg }} />
                                                </div>
                                                <span className="text-[8px] opacity-70 leading-none pb-0.5">{item.label}</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* 4. Auto scroll speed controllers */}
                                <div className={`p-4 ${parchmentStyles.cardBg} border ${parchmentStyles.border} rounded-2xl space-y-3.5 transition-all duration-300`}>
                                    <div className="flex items-center justify-between text-right flex-row-reverse">
                                        <div className="flex flex-col">
                                            <span className="text-xs font-black">الانسياب التلقائي للآيات (Hands-free)</span>
                                            <span className="text-[7.5px] opacity-70">يبسط القراءة من مسافات دون لمس الشاشة</span>
                                        </div>
                                        <button
                                            onClick={() => {
                                                triggerHaptic();
                                                setAutoScrollActive(!autoScrollActive);
                                            }}
                                            className={`px-4 py-1 rounded-full text-[9px] font-black tracking-widest uppercase transition-colors ${
                                                autoScrollActive ? 'bg-emerald-500 text-black font-bold shadow-md' : `bg-black/5 dark:bg-white/5 border ${parchmentStyles.border} text-[var(--card-text-muted)]`
                                            }`}
                                        >
                                            {autoScrollActive ? 'مُشغّل' : 'مُعطّل'}
                                        </button>
                                    </div>

                                    {autoScrollActive && (
                                        <div className="flex gap-2 bg-black/5 dark:bg-black/20 p-1 rounded-xl">
                                            {[1, 2, 3].map(spd => (
                                                <button
                                                    key={`as-spd-${spd}`}
                                                    onClick={() => {
                                                        triggerHaptic();
                                                        setAutoScrollSpeed(spd);
                                                    }}
                                                    className={`flex-1 py-1.5 rounded-lg text-[10px] font-mono transition-all ${
                                                        autoScrollSpeed === spd
                                                        ? 'bg-amber-500 text-black font-black shadow-sm'
                                                        : 'text-[var(--card-text-muted)] hover:text-white'
                                                    }`}
                                                >
                                                    {spd}x (سرعة {spd === 1 ? 'تأنّي' : spd === 2 ? 'معدل' : 'حفز'})
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* 5. Quiet ambient audios sounds */}
                                <div className={`p-4 ${parchmentStyles.cardBg} border ${parchmentStyles.border} rounded-2xl space-y-3 transition-all duration-300`}>
                                    <div className="flex items-center justify-between">
                                        <div className="flex flex-col text-right">
                                            <span className="text-xs font-black">النفحات الصوتية الحانية للتركيز</span>
                                            <span className="text-[7.5px] opacity-70">عزل الأذن عن مشتتات المنزل بأصوات الطبيعة الساكنة</span>
                                        </div>
                                    </div>
                                    
                                    <div className="flex gap-1.5 flex-wrap">
                                        {[
                                            { id: 'none', label: 'كتم الصدى' },
                                            { id: 'breeze', label: 'نسيم مبارك 🍃' },
                                            { id: 'rain', label: 'رثيث المطر 🌧️' },
                                            { id: 'echo', label: 'صدى كوني 🌌' }
                                        ].map(snd => (
                                            <button
                                                key={`env-snd-${snd.id}`}
                                                onClick={() => {
                                                    triggerHaptic();
                                                    setSerenitySound(snd.id as any);
                                                }}
                                                className={`flex-1 min-w-[70px] py-2 rounded-xl text-[9px] font-black border transition-all ${
                                                    serenitySound === snd.id
                                                    ? 'bg-amber-500/15 border-amber-500/30 text-amber-500'
                                                    : 'bg-black/5 dark:bg-white/5 border-transparent text-[var(--card-text-muted)]'
                                                }`}
                                            >
                                                {snd.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* 6. Favorite Reciter selection */}
                                <div className={`p-4 ${parchmentStyles.cardBg} border ${parchmentStyles.border} rounded-2xl space-y-3 transition-colors duration-300`}>
                                    <div className="flex flex-col text-right">
                                        <span className="text-xs font-black">القارئ المفضل لتلاوة الآيات</span>
                                        <span className="text-[7.5px] opacity-70 mt-0.5">اختر الصوت الذي تخشع له عند سماع آية مفردة</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        {RECITERS.map(reciter => (
                                            <button
                                                key={reciter.id}
                                                onClick={() => {
                                                    triggerHaptic();
                                                    setSelectedReciter(reciter.id);
                                                }}
                                                className={`p-2.5 rounded-xl text-[9.5px] font-black border transition-all text-center ${
                                                    selectedReciter === reciter.id
                                                    ? 'bg-amber-500 text-black border-amber-500 shadow-sm font-bold'
                                                    : 'bg-black/5 dark:bg-white/5 text-[var(--card-text-muted)] hover:text-white border-transparent'
                                                }`}
                                            >
                                                {reciter.name}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Standard bottom Ayah Action Panel Drawer overlay */}
            <AnimatePresence>
                {selectedAyah && (
                    <div className="fixed inset-0 z-[250] flex items-end">
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                            onClick={() => setSelectedAyah(null)}
                        />
                        <AyahActionPanel 
                            ayah={selectedAyah}
                            isPlaying={playingAyah?.number === selectedAyah.number}
                            onPlay={handlePlayAyah}
                            onClose={() => setSelectedAyah(null)}
                            profile={profile}
                            setProfile={setProfile}
                        />
                    </div>
                )}
            </AnimatePresence>

            {/* Immersive Floating Exit Button - Always available but extremely subtle */}
            <button
                onClick={() => {
                    triggerHaptic();
                    onClose();
                }}
                className="fixed top-4 left-4 z-[180] w-9 h-9 rounded-full bg-black/10 dark:bg-white/10 backdrop-blur-md flex items-center justify-center text-[var(--card-text-muted)] hover:text-rose-500 hover:bg-rose-500/10 hover:opacity-100 opacity-35 active:scale-95 transition-all duration-300 shadow-sm cursor-pointer"
                title="خروج سريع من المصحف"
            >
                <X size={16} />
            </button>
        </motion.div>
    );
};

export default MushafView;
