import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
    getSurahList, 
    getSurahContent, 
    getAyahTafseer, 
    getAyahAudio, 
    searchAyahs,
    getSurahAudioUrl
} from '../../services/quranService';
import useLocalStorage from '../../hooks/useLocalStorage';
import { SURAH_START_PAGES, RECITERS_DB, TAFSEER_EDITIONS } from '../../constants';
import { FinderSearch } from '../ui/FinderSearch';
import type { 
    SurahSummary, 
    Surah, 
    QuranUserData, 
    Ayah, 
    Bookmark, 
    Settings,
    Tab
} from '../../types';
import Spinner from '../ui/Spinner';
import { useTranslation, toArabicNumerals, useNumberFormatter } from '../../translations';
import { 
    Search, ChevronRight, ChevronLeft, Play, Pause, X, List, 
    Headphones, Settings as SettingsIcon, Target, Share2, Copy, 
    BookOpen, Heart, Sparkles, Activity, Sliders, Eye, EyeOff, 
    Volume2, Music, Download, Trophy, BookMarked, Languages, 
    Sun, Compass, Sparkle, CircleDot, Zap, ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { UnifiedHeader } from '../ui/UnifiedHeader';
import confetti from 'canvas-confetti';
import BackButton from '../ui/BackButton';
import DailyQuranChallenge from '../quran/DailyQuranChallenge';
import QuranLibrary from '../quran/QuranLibrary';
import MushafView from './MushafView';
import AyahByAyahView from './AyahByAyahView';
import ArafahSection from './ArafahSection';
import { toPng } from 'html-to-image';
import { logActivity } from '../../services/activityService';
import { Profile } from '../../types';

const SURAH_PAGES: Record<number, number> = {
    1: 1, 2: 2, 3: 50, 4: 77, 5: 106, 6: 128, 7: 151, 8: 177, 9: 187, 10: 208, 11: 221, 12: 235, 13: 249, 14: 255, 15: 262, 16: 267, 17: 282, 18: 293, 19: 305, 20: 312, 21: 322, 22: 332, 23: 342, 24: 350, 25: 359, 26: 367, 27: 377, 28: 385, 29: 396, 30: 404, 31: 411, 32: 415, 33: 418, 34: 428, 35: 434, 36: 440, 37: 446, 38: 453, 39: 458, 40: 467, 41: 477, 42: 483, 43: 489, 44: 496, 45: 499, 46: 502, 47: 507, 48: 511, 49: 515, 50: 518, 51: 520, 52: 523, 53: 526, 54: 528, 55: 531, 56: 534, 57: 537, 58: 542, 59: 545, 60: 549, 61: 551, 62: 553, 63: 554, 64: 556, 65: 558, 66: 560, 67: 562, 68: 564, 69: 566, 70: 568, 71: 570, 72: 572, 73: 574, 74: 575, 75: 577, 76: 578, 77: 580, 78: 582, 79: 583, 80: 585, 81: 586, 82: 587, 83: 587, 84: 589, 85: 590, 86: 591, 87: 591, 88: 592, 89: 593, 90: 594, 91: 595, 92: 595, 93: 596, 94: 596, 95: 597, 96: 597, 97: 598, 98: 598, 99: 599, 100: 599, 101: 600, 102: 600, 103: 601, 104: 601, 105: 601, 106: 602, 107: 102, 108: 602, 109: 603, 110: 603, 111: 603, 112: 604, 113: 604, 114: 604
};

interface QuranTabProps {
    setTabBarVisible: (visible: boolean) => void;
    targetSurph?: number | null; 
    targetSurah?: number | null;
    onClearTarget?: () => void;
    settings: Settings;
    setSettings: React.Dispatch<React.SetStateAction<Settings>>;
    profile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
    onNavigate?: (tab: Tab) => void;
}

const SURAH_CARD_STYLES: Record<number, string> = {
    1: "from-amber-550/30 to-amber-900/10",
    18: "from-emerald-555/30 to-emerald-900/10",
    36: "from-violet-500/25 to-purple-900/10",
    55: "from-cyan-500/25 to-blue-900/10",
    67: "from-sky-500/25 to-blue-900/10",
    114: "from-rose-400/25 to-red-900/10",
};

const getSurahLiquidColors = (num: number) => {
    switch (num) {
        case 1: // الفاتحة - Amber/Gold
            return {
                blob1: "from-amber-500/20 via-orange-400/15 to-yellow-500/20",
                accent: "text-amber-400 border-amber-500/35",
                bgGlow: "hover:shadow-[0_12px_35px_rgba(245,158,11,0.15)] dark:hover:shadow-[0_12px_35px_rgba(245,158,11,0.22)]"
            };
        case 18: // الكهف - Emerald
            return {
                blob1: "from-emerald-500/20 via-teal-400/15 to-green-500/20",
                accent: "text-emerald-400 border-emerald-500/35",
                bgGlow: "hover:shadow-[0_12px_35px_rgba(16,185,129,0.15)] dark:hover:shadow-[0_12px_35px_rgba(16,185,129,0.22)]"
            };
        case 36: // يس - Purple/Violet
            return {
                blob1: "from-purple-500/20 via-indigo-400/15 to-pink-500/20",
                accent: "text-purple-400 border-purple-500/35",
                bgGlow: "hover:shadow-[0_12px_35px_rgba(139,92,246,0.15)] dark:hover:shadow-[0_12px_35px_rgba(139,92,246,0.22)]"
            };
        case 55: // الرحمن - Cyan/Blue
            return {
                blob1: "from-cyan-500/20 via-sky-400/15 to-teal-500/20",
                accent: "text-cyan-400 border-cyan-500/35",
                bgGlow: "hover:shadow-[0_12px_35px_rgba(6,182,212,0.15)] dark:hover:shadow-[0_12px_35px_rgba(6,182,212,0.22)]"
            };
        case 67: // الملك - Sky/Indigo
            return {
                blob1: "from-sky-500/20 via-blue-400/15 to-indigo-500/20",
                accent: "text-sky-400 border-sky-500/35",
                bgGlow: "hover:shadow-[0_12px_35px_rgba(14,165,233,0.15)] dark:hover:shadow-[0_12px_35px_rgba(14,165,233,0.22)]"
            };
        case 112: // الإخلاص
        case 113: // الفلق
        case 114: // الناس - Rose/Red
            return {
                blob1: "from-rose-500/20 via-pink-400/15 to-red-500/20",
                accent: "text-rose-400 border-rose-500/35",
                bgGlow: "hover:shadow-[0_12px_35px_rgba(244,63,94,0.15)] dark:hover:shadow-[0_12px_35px_rgba(244,63,94,0.22)]"
            };
        default: // Default Emerald/Mint
            return {
                blob1: "from-emerald-500/15 via-teal-500/10 to-indigo-500/15",
                accent: "text-emerald-400 border-emerald-500/25",
                bgGlow: "hover:shadow-[0_12px_35px_rgba(16,185,129,0.1)] dark:hover:shadow-[0_12px_35px_rgba(16,185,129,0.15)]"
            };
    }
};

const SectionHeader: React.FC<{ title: string, subtitle?: string }> = ({ title, subtitle }) => (
    <div className="flex flex-col gap-2 mb-8 px-2 text-right">
        <h2 className="text-3xl font-black text-[var(--card-text)] font-amiri tracking-tight drop-shadow-sm">{title}</h2>
        {subtitle && <p className="text-[10px] text-[var(--theme-accent)]/85 font-black tracking-[0.25em] uppercase opacity-75 font-sans">{subtitle}</p>}
    </div>
);

const ModernSurahCard: React.FC<{ 
    surah: SurahSummary, 
    index: number, 
    onClick: () => void,
    isLarge?: boolean,
    settings: Settings
}> = ({ surah, index, onClick, isLarge, settings }) => {
    const formatNumber = useNumberFormatter(settings);
    const startPage = SURAH_START_PAGES[surah.number];
    const liquidColors = getSurahLiquidColors(surah.number);
    
    return (
        <motion.button
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(index * 0.03, 0.355), type: "spring", stiffness: 120, damping: 14 }}
            whileHover={{ y: -6, scale: 1.01 }}
            onClick={onClick}
            className={`group relative overflow-hidden rounded-[2.5rem] border border-white/30 dark:border-white/[0.08] bg-white/10 dark:bg-black/25 backdrop-blur-[35px] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.3),_inset_0_4px_12px_rgba(255,255,255,0.15)] transition-all duration-300 active:scale-[0.97] text-right w-full flex flex-col hover:border-white/40 ${isLarge ? 'aspect-[1.5] p-8 justify-between col-span-2' : 'aspect-square p-6 justify-between'} ${liquidColors.bgGlow}`}
        >
            {/* Liquid Flowing Blobs Inside each Surah Card */}
            {!settings.isSeniorMode && !settings.reducedMotion && (
                <>
                    {/* Highly-realistic Liquid Glass frosted specular reflections */}
                    <div className="absolute top-1 left-6 right-6 h-[25%] bg-gradient-to-b from-white/20 to-transparent rounded-full opacity-60 dark:opacity-30 blur-[2px] pointer-events-none -z-10" />
                    <div className="absolute inset-2 border-t border-l border-white/20 rounded-[2.3rem] opacity-50 pointer-events-none blur-[1px] -z-10" />

                    <motion.div
                        animate={{
                            x: [-10, 10, -5, -10],
                            y: [-10, 10, -10, -10],
                            scale: [0.9, 1.1, 0.9],
                        }}
                        transition={{ duration: 8 + (surah.number % 5), repeat: Infinity, ease: "easeInOut" }}
                        className={`absolute -right-8 -top-8 w-28 h-28 bg-gradient-to-br ${liquidColors.blob1} blur-[15px] pointer-events-none -z-10`}
                    />
                </>
            )}

            {/* Rub-el-Hizb Geometric Arabic star background outline */}
            <div className="absolute left-[-15%] bottom-[-15%] opacity-[0.03] group-hover:opacity-[0.07] transition-all duration-[8s] group-hover:rotate-180 pointer-events-none w-44 h-44 text-[var(--theme-accent)] select-none">
                <svg viewBox="0 0 100 100" fill="currentColor">
                    <path d="M 50,0 L 64,14 L 85,15 L 86,36 L 100,50 L 86,64 L 85,85 L 64,86 L 50,100 L 36,86 L 15,85 L 14,64 L 0,50 L 14,36 L 15,15 L 36,14 Z" />
                </svg>
            </div>

            <div className="relative z-10 flex justify-between items-start w-full">
                <div className="w-12 h-12 rounded-2xl bg-white/10 dark:bg-black/30 border border-white/25 dark:border-white/[0.05] backdrop-blur-md flex items-center justify-center text-[var(--card-text-muted)] group-hover:text-[var(--theme-accent)] group-hover:scale-110 group-hover:rotate-12 transition-all duration-500 shadow-sm">
                    <span className="text-sm font-mono font-black">{formatNumber(surah.number)}</span>
                </div>
                <div className="bg-white/10 dark:bg-black/30 border border-white/25 dark:border-white/[0.05] backdrop-blur-md px-3.5 py-1.5 rounded-full flex items-center shadow-sm">
                    <span className="text-[10px] font-black font-mono text-[var(--theme-accent)]">ص {formatNumber(startPage)}</span>
                </div>
            </div>

            <div className="relative z-10 mt-auto text-right w-full pt-4">
                <h3 className={`font-black text-[var(--card-text)] font-amiri leading-tight ${isLarge ? 'text-4.5xl mb-1' : 'text-xl'}`}>
                    سورة {surah.name}
                </h3>
                <div className="flex items-center gap-2 mt-1 font-sans">
                    <span className="text-[10px] text-[var(--card-text-muted)] font-black uppercase tracking-wider">{surah.englishName}</span>
                    <span className="w-1 h-1 rounded-full bg-white/40 dark:bg-white/10" />
                    <span className="text-[9px] font-black text-emerald-400 bg-emerald-400/10 dark:bg-emerald-400/15 px-2 py-0.5 rounded-md">
                        {formatNumber(surah.numberOfAyahs)} آية
                    </span>
                    <span className="text-[9px] font-black text-amber-400 bg-amber-400/10 dark:bg-amber-400/15 px-2 py-0.5 rounded-md">{surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'}</span>
                </div>
            </div>
            
            <div className="absolute left-4 bottom-4 w-9 h-9 rounded-full bg-[var(--theme-accent)] text-black flex items-center justify-center translate-x-12 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300 shadow-md">
                <ChevronLeft className="w-4 h-4 stroke-[3]" />
            </div>
        </motion.button>
    );
};

const QuranTab: React.FC<QuranTabProps> = ({ setTabBarVisible, targetSurph, targetSurah, onClearTarget, settings, setSettings, profile, setProfile, onNavigate }) => {
    const [surahs, setSurahs] = useState<SurahSummary[]>([]);
    const formatNumber = useNumberFormatter(settings);
    const [loading, setLoading] = useState(true);
    const [readerOpen, setReaderOpen] = useState(false);
    const [selectedPage, setSelectedPage] = useState(1);
    const [selectedSurahForMode, setSelectedSurahForMode] = useState<number | null>(null);
    const [isModeModalOpen, setIsModeModalOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTabSub, setActiveTabSub] = useState<'surahs' | 'bookmarks' | 'history'>('surahs');

    // Inline Audio Quran Widget states
    const WIDGET_RECITERS = useMemo(() => [
        { id: 104, name: "ماهر المعيقلي", server: "https://server12.mp3quran.net/maher/", letter: "م" },
        { id: 111, name: "مشاري العفاسي", server: "https://server8.mp3quran.net/afs/", letter: "ع" },
        { id: 54, name: "عبد الباسط", server: "https://server7.mp3quran.net/basit/", letter: "ب" },
        { id: 121, name: "ياسر الدوسري", server: "https://server11.mp3quran.net/yasser/", letter: "د" }
    ], []);
    const [widgetReciter, setWidgetReciter] = useState(WIDGET_RECITERS[0]);
    const [widgetSurah, setWidgetSurah] = useState(1); // Default to Surah Al-Fatihah
    const [isWidgetPlaying, setIsWidgetPlaying] = useState(false);
    const [widgetCurrentTime, setWidgetCurrentTime] = useState(0);
    const [widgetDuration, setWidgetDuration] = useState(0);
    const inlineAudioRef = useRef<HTMLAudioElement | null>(null);

    useEffect(() => {
        const audio = new Audio();
        inlineAudioRef.current = audio;

        const onTimeUpdate = () => setWidgetCurrentTime(audio.currentTime || 0);
        const onDurationChange = () => setWidgetDuration(audio.duration || 0);
        const onEnded = () => {
            setIsWidgetPlaying(false);
            setWidgetCurrentTime(0);
        };

        audio.addEventListener('timeupdate', onTimeUpdate);
        audio.addEventListener('durationchange', onDurationChange);
        audio.addEventListener('ended', onEnded);

        return () => {
            audio.pause();
            audio.removeEventListener('timeupdate', onTimeUpdate);
            audio.removeEventListener('durationchange', onDurationChange);
            audio.removeEventListener('ended', onEnded);
        };
    }, []);

    // Sync audio source when reciter or surah changes
    useEffect(() => {
        if (!inlineAudioRef.current) return;
        const url = getSurahAudioUrl(widgetReciter.server, widgetSurah);
        const wasPlaying = isWidgetPlaying;
        
        inlineAudioRef.current.src = url;
        inlineAudioRef.current.load();
        
        if (wasPlaying) {
            inlineAudioRef.current.play().catch(() => setIsWidgetPlaying(false));
        } else {
            setWidgetCurrentTime(0);
        }
    }, [widgetReciter, widgetSurah, WIDGET_RECITERS]);

    // Handle play state
    useEffect(() => {
        if (!inlineAudioRef.current) return;
        if (isWidgetPlaying) {
            inlineAudioRef.current.play().catch(() => setIsWidgetPlaying(false));
            const sName = surahs.find(s => s.number === widgetSurah)?.name || 'الفاتحة';
            logActivity(profile, setProfile, {
                type: 'listen',
                target: `سورة ${sName} - الشيخ ${widgetReciter.name}`,
                value: 1
            });
        } else {
            inlineAudioRef.current.pause();
        }
    }, [isWidgetPlaying, widgetReciter, widgetSurah, surahs]);

    const activeSurahTarget = targetSurah || targetSurph;

    // LocalStorage for Quran Data
    const [userData, setUserData] = useLocalStorage<QuranUserData>('quranUserData_v4', {
        khatmah: { active: false, startDate: null, lastRead: null, targetDays: 30, history: [] },
        highlights: {},
        notes: {},
        bookmarks: [],
        history: [],
        stats: { totalReadingMinutes: 0, totalListeningMinutes: 0, surahsCompleted: 0, ayahsRead: 0 }
    });

    const [isStatsOpen, setIsStatsOpen] = useState(false);
    const [isKhatmahOpen, setIsKhatmahOpen] = useState(false);
    const [isArafahOpen, setIsArafahOpen] = useState(false);
    const [isFloatingMode, setIsFloatingMode] = useState(false);
    const longPressTimer = useRef<NodeJS.Timeout | null>(null);

    const handlePressStart = () => {
        longPressTimer.current = setTimeout(() => {
            setIsFloatingMode(true);
            if ('vibrate' in navigator) navigator.vibrate([100, 50, 100]);
        }, 1500);
    };

    const handlePressEnd = () => {
        if (longPressTimer.current) {
            clearTimeout(longPressTimer.current);
            longPressTimer.current = null;
        }
    };

    useEffect(() => {
        if (isFloatingMode) {
            setTabBarVisible(false);
        } else {
            setTabBarVisible(!readerOpen);
        }
    }, [isFloatingMode, readerOpen, setTabBarVisible]);

    useEffect(() => {
        getSurahList().then(list => { 
            setSurahs(list); 
            setLoading(false); 
        });
    }, []);

    useEffect(() => {
        setTabBarVisible(!readerOpen);
        return () => setTabBarVisible(true);
    }, [readerOpen, setTabBarVisible]);

    useEffect(() => {
        if (activeSurahTarget) {
            const page = SURAH_START_PAGES[activeSurahTarget];
            setSelectedPage(page);
            setSelectedSurahForMode(activeSurahTarget);
            setReaderOpen(true);
            onClearTarget?.();
        }
    }, [activeSurahTarget, onClearTarget]);

    const filteredSurahs = useMemo(() => {
        return surahs.filter(s => 
            s.name.includes(searchQuery) || 
            s.englishName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            s.number.toString().includes(searchQuery)
        );
    }, [surahs, searchQuery]);

    const handleSurahClick = (surahNumber: number) => {
        if ('vibrate' in navigator) {
            navigator.vibrate(10);
        }
        setSelectedSurahForMode(surahNumber);
        setSelectedPage(SURAH_START_PAGES[surahNumber]);
        setIsModeModalOpen(true);
    };

    const startReading = (mode: 'mushaf' | 'ayah') => {
        if ('vibrate' in navigator) {
            navigator.vibrate(10);
        }
        setSettings(s => ({ ...s, readingMode: mode }));
        setIsModeModalOpen(false);
        setReaderOpen(true);

        const surahName = surahs.find(s => s.number === selectedSurahForMode)?.name || '';
        logActivity(profile, setProfile, {
            type: 'read',
            target: `سورة ${surahName}`,
            value: 1,
            detail: `بدأ القراءة في وضع ${mode === 'mushaf' ? 'المصحف' : 'آية بآية'}`
        });
    };

    // Quran Completion Ring Metric (Orbit styling!)
    const orbitPercent = useMemo(() => {
        const currentKhatmahPage = userData.khatmah.lastRead ? SURAH_START_PAGES[userData.khatmah.lastRead.surah] : 1;
        return Math.min(100, Math.round((currentKhatmahPage / 604) * 100));
    }, [userData.khatmah.lastRead]);

    // Senior mode
    if (settings.isSeniorMode && !readerOpen) {
        return (
            <div className="flex flex-col h-full overflow-y-auto custom-scroll  pb-44 select-none bg-transparent">
                <header className="flex flex-col items-center gap-4 mb-8 mt-2">
                    <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center border-2 border-emerald-500/20 shadow-xl">
                        <BookOpen size={32} className="text-emerald-500 animate-pulse" />
                    </div>
                    <div className="text-center">
                        <h1 className="text-3xl font-black font-amiri text-[var(--card-text)]">المصحف الشريف الميسر</h1>
                        <p className="text-sm text-[var(--card-text-muted)] font-semibold mt-2 px-4 leading-relaxed">تصفح وقراءة كلام الله جل جلاله بكل يسر وسكينة وبخط عريض</p>
                    </div>
                </header>

                <div className="space-y-4 max-w-md mx-auto w-full">
                    <FinderSearch 
                        value={searchQuery}
                        onChange={setSearchQuery}
                        placeholder="ابحث عن اسم السورة..."
                    />

                    <div className="grid grid-cols-1 gap-3">
                        {filteredSurahs.map((surah) => (
                            <button 
                                key={surah.number}
                                onClick={() => {
                                    setSelectedSurahForMode(surah.number);
                                    setSelectedPage(SURAH_START_PAGES[surah.number]);
                                    setReaderOpen(true);
                                }}
                                className="w-full p-6 bg-gradient-to-br from-[#121215] to-[#09090b] border-2 border-[var(--card-border)] rounded-3xl flex items-center justify-between active:scale-[0.98] transition-all shadow-xl text-right"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-xl bg-white text-black border-2 border-[var(--card-border)] flex items-center justify-center text-xl font-black shadow-lg">
                                        {formatNumber(surah.number)}
                                    </div>
                                    <div className="flex flex-col leading-tight text-right">
                                        <h3 className="text-2xl font-black font-amiri text-[var(--card-text)]">سورة {surah.name}</h3>
                                        <span className="text-xs font-bold text-[var(--card-text-muted)] mt-1">آياتها {formatNumber(surah.numberOfAyahs)} • ص {formatNumber(SURAH_START_PAGES[surah.number])}</span>
                                    </div>
                                </div>
                                <ChevronLeft size={24} className="text-[var(--card-text-muted)]" />
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full overflow-y-auto custom-scroll w-full bg-transparent relative overflow-hidden rtl font-sans select-none text-[var(--card-text)]">
            <div className="pb-36 px-6">
                
                {/* Unified Minimal Header */}
                <UnifiedHeader title="القرآن الكريم" subtitle="نور القلوب والصدور" icon={<BookOpen className="w-5 h-5" />} color="var(--theme-accent,emerald)" />

                <div className="max-w-md mx-auto space-y-5">
                    {/* Bento Grid Hero Layout */}
                    
                    {/* 1. Main Continue Reading Card */}
                    {userData.khatmah.lastRead ? (
                        <motion.button 
                            whileHover={{ scale: 1.02, translateY: -2 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => { 
                                if (userData.khatmah.lastRead) {
                                    setSelectedPage(SURAH_START_PAGES[userData.khatmah.lastRead.surah]); 
                                    setReaderOpen(true); 
                                }
                            }}
                            className="w-full relative overflow-hidden rounded-[32px] bg-black/40 dark:bg-black/60 border border-white/[0.08] p-6 text-right shadow-[0_15px_35px_rgba(0,0,0,0.3)] transition-all flex flex-col justify-between group cursor-pointer"
                        >
                            {/* Liquid Glowing Blobs Background inside Hero Card */}
                            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none rounded-[32px]">
                                <motion.div 
                                    animate={{ 
                                        x: [0, 25, -15, 0], 
                                        y: [0, -15, 20, 0],
                                    }}
                                    transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
                                    className="absolute -right-6 -top-6 w-36 h-36 bg-gradient-to-br from-emerald-500/20 via-teal-500/15 to-cyan-500/20 blur-[30px] opacity-70 group-hover:opacity-100 transition-opacity"
                                />
                                <motion.div 
                                    animate={{ 
                                        x: [0, -20, 20, 0], 
                                        y: [0, 20, -15, 0],
                                    }}
                                    transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                                    className="absolute -left-6 -bottom-6 w-36 h-36 bg-gradient-to-br from-amber-500/15 via-emerald-500/10 to-teal-500/15 blur-[30px] opacity-60 group-hover:opacity-90 transition-opacity"
                                />
                            </div>
                            <div className="absolute inset-0 z-10 bg-white/[0.01] dark:bg-black/[0.1] backdrop-blur-[20px] shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] pointer-events-none rounded-[32px]" />
                            
                            <div className="flex justify-between items-start relative z-20 w-full mb-4">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-2 opacity-90 mb-1">
                                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/40 dark:bg-white/[0.03] backdrop-blur-md border border-white/40 dark:border-white/[0.05]">
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                            <span className="text-[9px] font-black text-gray-800 dark:text-zinc-200 uppercase tracking-wider font-sans">آخر تلاوة</span>
                                        </div>
                                    </div>
                                    <h2 className="text-3xl font-black font-amiri text-gray-900 dark:text-white drop-shadow-md group-hover:text-emerald-400 transition-colors">
                                        سورة {surahs.find(s => s.number === userData.khatmah.lastRead?.surah)?.name || 'الفاتحة'}
                                    </h2>
                                </div>
                                <div className="w-12 h-12 rounded-[18px] bg-white/40 dark:bg-white/[0.03] backdrop-blur-md border border-white/40 dark:border-white/[0.08] flex items-center justify-center text-gray-800 dark:text-emerald-400 shadow-lg group-hover:scale-105 transition-all">
                                    <Play className="w-5 h-5 fill-current ml-1 text-emerald-500" />
                                </div>
                            </div>

                            <div className="relative z-20 flex items-center justify-between w-full bg-white/40 dark:bg-black/35 backdrop-blur-md rounded-2xl p-3.5 border border-white/40 dark:border-white/[0.06] mt-2 shadow-inner">
                                <div className="flex items-center gap-4 text-xs font-bold text-gray-800 dark:text-white/95 font-mono">
                                    <div className="flex flex-col items-center">
                                        <span className="text-[8px] text-gray-500 dark:text-white/60 mb-0.5 font-sans">الآية</span>
                                        <span>{formatNumber(userData.khatmah.lastRead.ayah)}</span>
                                    </div>
                                    <div className="w-[1px] h-6 bg-gray-200 dark:bg-white/20" />
                                    <div className="flex flex-col items-center">
                                        <span className="text-[8px] text-gray-500 dark:text-white/60 mb-0.5 font-sans">الصفحة</span>
                                        <span>{formatNumber(SURAH_START_PAGES[userData.khatmah.lastRead.surah])}</span>
                                    </div>
                                </div>
                                <span className="text-[10px] font-black bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-4 py-2 rounded-xl shadow-md">إكمال التلاوة</span>
                            </div>
                        </motion.button>
                    ) : (
                        <div className="w-full relative overflow-hidden rounded-[32px] bg-black/40 dark:bg-black/60 border border-white/[0.08] p-8 flex flex-col items-center text-center shadow-[0_15px_35px_rgba(0,0,0,0.3)]">
                            {/* Liquid Glowing Blob for Empty State */}
                            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none rounded-[32px]">
                                <motion.div 
                                    animate={{ 
                                        x: [0, 15, -15, 0], 
                                        y: [0, -10, 15, 0],
                                    }}
                                    transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
                                    className="absolute -right-6 -top-6 w-32 h-32 bg-gradient-to-br from-emerald-500/15 via-teal-500/10 to-indigo-500/15 blur-[25px] opacity-80"
                                />
                            </div>
                            <div className="absolute inset-0 z-10 bg-white/[0.01] dark:bg-black/[0.1] backdrop-blur-[20px] shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] pointer-events-none rounded-[32px]" />

                            <div className="relative z-20 w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4 animate-bounce-slow">
                                <BookOpen size={28} />
                            </div>
                            <h3 className="relative z-20 text-xl font-black font-amiri text-gray-900 dark:text-white leading-relaxed mb-2">ابدأ وردك القرآني اليوم</h3>
                            <p className="relative z-20 text-xs text-gray-500 dark:text-zinc-400 mb-6 font-semibold">استنزل لروحك السكينة بقراءة كتاب الله</p>
                            <button 
                                onClick={() => {
                                    if ('vibrate' in navigator) navigator.vibrate(10);
                                    const randSurah = Math.floor(Math.random() * 114) + 1;
                                    setSelectedPage(SURAH_START_PAGES[randSurah]); 
                                    setReaderOpen(true); 
                                }}
                                className="relative z-20 w-full h-12 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:opacity-90 text-white font-black text-xs transition-opacity shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                            >
                                <Sparkle size={14} />
                                <span>فتح سورة عشوائية مباركة</span>
                            </button>
                        </div>
                    )}

                    {/* 2. Grid of Quick Actions (Audio / Khatmah / Stats) */}
                    <div className="grid grid-cols-2 gap-3.5">
                        {onNavigate && (
                            <motion.button 
                                whileHover={{ scale: 1.02, translateY: -2 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => {
                                    if ('vibrate' in navigator) navigator.vibrate(8);
                                    onNavigate('audio');
                                }}
                                className="w-full relative overflow-hidden bg-black/40 dark:bg-black/60 border border-white/[0.08] hover:border-amber-500/40 rounded-[28px] p-4.5 text-right flex flex-col justify-between h-[135px] shadow-[0_10px_30px_rgba(0,0,0,0.15)] transition-all group cursor-pointer"
                            >
                                {/* Liquid Blob for Action Card */}
                                <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                                    <motion.div 
                                        animate={{ 
                                            x: [0, 15, -10, 0], 
                                            y: [0, -10, 15, 0],
                                        }}
                                        transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                                        className="absolute -left-6 -top-6 w-24 h-24 bg-gradient-to-br from-amber-500/15 via-orange-500/10 to-yellow-500/15 blur-[20px] opacity-60 group-hover:opacity-100 transition-opacity"
                                    />
                                </div>
                                <div className="absolute inset-0 z-10 bg-white/[0.01] dark:bg-black/[0.1] backdrop-blur-[15px] shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] pointer-events-none rounded-[28px]" />

                                <div className="relative z-20 w-11 h-11 rounded-[16px] bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mb-2 group-hover:-translate-y-1 transition-transform">
                                    <Headphones className="w-5.5 h-5.5" />
                                </div>
                                <div className="relative z-20">
                                    <h4 className="text-sm font-black text-gray-900 dark:text-white mb-1 group-hover:text-amber-300 transition-colors">الاستماع للقرآن</h4>
                                    <p className="text-[10px] text-gray-500 dark:text-zinc-400 font-bold leading-tight">بأصوات كبار القراء الخاشعة</p>
                                </div>
                            </motion.button>
                        )}
                        <motion.button 
                            whileHover={{ scale: 1.02, translateY: -2 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => {
                                if ('vibrate' in navigator) navigator.vibrate(8);
                                setIsKhatmahOpen(!isKhatmahOpen);
                            }}
                            className="w-full relative overflow-hidden bg-black/40 dark:bg-black/60 border border-white/[0.08] hover:border-indigo-500/40 rounded-[28px] p-4.5 text-right flex flex-col justify-between h-[135px] shadow-[0_10px_30px_rgba(0,0,0,0.15)] transition-all group cursor-pointer"
                        >
                            {/* Liquid Blob for Action Card */}
                            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                                <motion.div 
                                    animate={{ 
                                        x: [0, -15, 10, 0], 
                                        y: [0, 10, -15, 0],
                                    }}
                                    transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
                                    className="absolute -left-6 -top-6 w-24 h-24 bg-gradient-to-br from-indigo-500/15 via-purple-500/10 to-pink-500/15 blur-[20px] opacity-60 group-hover:opacity-100 transition-opacity"
                                />
                            </div>
                            <div className="absolute inset-0 z-10 bg-white/[0.01] dark:bg-black/[0.1] backdrop-blur-[15px] shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] pointer-events-none rounded-[28px]" />

                            <div className="relative z-20 w-11 h-11 rounded-[16px] bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-2 group-hover:-translate-y-1 transition-transform">
                                <Target className="w-5.5 h-5.5" />
                            </div>
                            <div className="relative z-20">
                                <h4 className="text-sm font-black text-gray-900 dark:text-white mb-1 group-hover:text-indigo-300 transition-colors">تحدي الختمة</h4>
                                <p className="text-[10px] text-gray-500 dark:text-zinc-400 font-bold leading-tight">تابع تقدمك وإنجازاتك اليومية</p>
                            </div>
                        </motion.button>
                    </div>

                    {/* Compact tabs selector */}
                    <div className="flex gap-1 p-1 bg-white/40 dark:bg-zinc-900/35 backdrop-blur-md border border-white/40 dark:border-white/[0.08] rounded-2xl font-sans">
                        {[
                            { id: 'surahs', label: 'الفهرس الشريف', icon: List },
                            { id: 'bookmarks', label: 'الآيات المحفوظة', icon: Heart }
                        ].map(tab => (
                            <button 
                                key={tab.id}
                                onClick={() => {
                                    if ('vibrate' in navigator) navigator.vibrate(10);
                                    setActiveTabSub(tab.id as any);
                                }}
                                className={`relative flex-1 flex items-center justify-center gap-1.5 py-3 rounded-xl text-[10px] font-black transition-all cursor-pointer ${
                                    activeTabSub === tab.id 
                                        ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black shadow-[0_4px_12px_rgba(16,185,129,0.25)]' 
                                        : 'text-[var(--card-text-muted)] hover:text-gray-900 dark:hover:text-white'
                                }`}
                            >
                                <tab.icon className="w-3.5 h-3.5" />
                                <span>{tab.label}</span>
                            </button>
                        ))}
                    </div>

                    <AnimatePresence mode="wait">
                        {activeTabSub === 'surahs' && (
                            <motion.div 
                                key="surahs"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="space-y-4"
                            >
                                {/* Quick Access scroll tags */}
                                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs font-semibold font-sans">
                                    <span className="text-[9px] text-[var(--card-text-muted)] whitespace-nowrap font-black uppercase mr-1">سريع:</span>
                                    {[
                                        { s: 1, n: 'الفاتحة' },
                                        { s: 18, n: 'الكهف' },
                                        { s: 36, n: 'يس' },
                                        { s: 55, n: 'الرحمن' },
                                        { s: 67, n: 'الملك' },
                                        { s: 114, n: 'الناس' }
                                    ].map(tag => (
                                        <button 
                                            key={`tag-${tag.s}`}
                                            onClick={() => handleSurahClick(tag.s)}
                                            className="px-3 py-1.5 bg-white/80 dark:bg-zinc-800/80 backdrop-blur-xl border border-[var(--card-border)] hover:border-[var(--theme-accent)]/35 rounded-full whitespace-nowrap text-[var(--card-text-muted)] hover:text-gray-900 dark:hover:text-white transition-all text-[10px] font-black"
                                        >
                                            {tag.n}
                                        </button>
                                    ))}
                                </div>

                                {/* Search Bar */}
                                <FinderSearch 
                                    value={searchQuery}
                                    onChange={setSearchQuery}
                                    placeholder="ابحث باسم السورة، الترتيب، أو الصفحة..."
                                />

                                {/* Highly modern and responsive vertical Surah list */}
                                <div className="space-y-3 pb-12">
                                    {filteredSurahs.map((surah) => {
                                        const themeColors = getSurahLiquidColors(surah.number);
                                        return (
                                            <motion.button
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                key={surah.number}
                                                onClick={() => handleSurahClick(surah.number)}
                                                className={`w-full p-4.5 bg-black/40 dark:bg-black/60 border border-white/[0.08] hover:border-emerald-500/40 rounded-[28px] flex items-center justify-between transition-all duration-300 group active:scale-[0.98] text-right relative overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.1)] ${themeColors.bgGlow}`}
                                            >
                                                {/* Animated Liquid Blob inside Card */}
                                                <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none rounded-[28px]">
                                                    <motion.div 
                                                        animate={{ 
                                                            x: [0, 15, -15, 0], 
                                                            y: [0, -10, 10, 0],
                                                            borderRadius: [
                                                                "30% 70% 70% 30% / 30% 30% 70% 70%",
                                                                "50% 50% 20% 80% / 20% 80% 30% 70%",
                                                                "30% 70% 70% 30% / 30% 30% 70% 70%"
                                                            ]
                                                        }}
                                                        transition={{ duration: 10 + (surah.number % 5), repeat: Infinity, ease: "linear" }}
                                                        className={`absolute -right-6 -top-6 w-28 h-28 bg-gradient-to-br ${themeColors.blob1} blur-[20px] opacity-50 group-hover:opacity-90 transition-opacity duration-500`}
                                                    />
                                                </div>

                                                {/* Frosted Glass Overlay inside Card */}
                                                <div className="absolute inset-0 z-10 bg-white/[0.01] dark:bg-black/[0.1] backdrop-blur-[15px] shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] pointer-events-none rounded-[28px]" />

                                                {/* Content Layer */}
                                                <div className="relative z-20 flex items-center gap-4 w-full">
                                                    <div className="w-12 h-12 relative flex items-center justify-center shrink-0">
                                                        <div className="absolute inset-0 bg-white/40 dark:bg-white/[0.03] backdrop-blur-md border border-white/40 dark:border-white/[0.06] rounded-[14px] rotate-45 group-hover:bg-emerald-500/10 transition-all duration-500" />
                                                        <span className="relative z-10 text-sm font-black text-gray-800 dark:text-zinc-200 group-hover:text-emerald-500 font-mono">
                                                            {formatNumber(surah.number)}
                                                        </span>
                                                    </div>
                                                    
                                                    <div className="flex flex-col items-start leading-tight gap-1 text-right">
                                                        <h3 className="text-lg font-black font-amiri text-gray-900 dark:text-white group-hover:text-emerald-400 transition-colors">
                                                            سورة {surah.name}
                                                        </h3>
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-[10px] font-black text-gray-500 dark:text-zinc-400">
                                                                {surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'}
                                                            </span>
                                                            <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-zinc-600" />
                                                            <span className="text-[10px] font-black text-gray-500 dark:text-zinc-400">
                                                                {formatNumber(surah.numberOfAyahs)} آية
                                                            </span>
                                                        </div>
                                                    </div>
                                                    
                                                    <div className="flex items-center gap-3 mr-auto">
                                                        <span className="text-[11px] font-black text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-3 py-1.5 rounded-full font-mono">
                                                            ص {formatNumber(SURAH_START_PAGES[surah.number] || 1)}
                                                        </span>
                                                        <ChevronLeft className="w-5 h-5 text-gray-400 group-hover:text-emerald-500 transition-colors shrink-0" />
                                                    </div>
                                                </div>
                                            </motion.button>
                                        );
                                    })}
                                    {filteredSurahs.length === 0 && (
                                        <div className="text-center py-12 text-[var(--card-text-muted)] text-sm font-bold flex flex-col items-center gap-3">
                                            <Search size={32} className="opacity-20" />
                                            <span>عذراً، لم نجد نتائج مطابقة لمصطلح البحث</span>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        )}

                        {activeTabSub === 'bookmarks' && (
                            <motion.div 
                                key="bookmarks"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="space-y-4"
                            >
                                {userData.bookmarks.length === 0 ? (
                                    <div className="text-center py-16 bg-black/40 dark:bg-black/60 border border-white/[0.08] p-8 rounded-3xl relative overflow-hidden">
                                        <div className="absolute inset-0 z-0 bg-white/[0.01] dark:bg-black/[0.1] backdrop-blur-[15px]" />
                                        <div className="relative z-10">
                                            <Heart className="w-10 h-10 text-[var(--card-text-muted)] mx-auto mb-3" strokeWidth={1} />
                                            <h3 className="text-lg font-black text-[var(--card-text-muted)] mb-1">المحفوظات فارغة</h3>
                                            <p className="text-[9px] text-[var(--card-text-muted)] uppercase tracking-wider font-sans">احفظ الآيات للعودة المباشرة إليها</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 gap-3">
                                        {userData.bookmarks.map((b, i) => (
                                            <motion.button 
                                                key={`bookmark-${b.surah}-${b.ayah}`}
                                                whileHover={{ scale: 1.01, translateY: -2 }}
                                                whileTap={{ scale: 0.98 }}
                                                onClick={() => {
                                                    setSelectedSurahForMode(b.surah);
                                                    setSelectedPage(SURAH_START_PAGES[b.surah]);
                                                    setReaderOpen(true);
                                                }}
                                                className="bg-black/40 dark:bg-black/60 border border-white/[0.08] hover:border-rose-500/40 p-5 rounded-3xl flex items-center justify-between text-right relative overflow-hidden group shadow-[0_10px_30px_rgba(0,0,0,0.1)] transition-all cursor-pointer"
                                            >
                                                {/* Liquid Blob for Bookmark */}
                                                <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none rounded-3xl">
                                                    <motion.div 
                                                        animate={{ 
                                                            x: [0, 10, -10, 0], 
                                                            y: [0, -5, 10, 0],
                                                        }}
                                                        transition={{ duration: 10 + (i % 3), repeat: Infinity, ease: "linear" }}
                                                        className="absolute -right-4 -top-4 w-20 h-20 bg-gradient-to-br from-rose-500/10 via-pink-500/5 to-red-500/10 blur-[15px] opacity-70 group-hover:opacity-100 transition-opacity"
                                                    />
                                                </div>
                                                <div className="absolute inset-0 z-10 bg-white/[0.01] dark:bg-black/[0.1] backdrop-blur-[15px] shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] pointer-events-none rounded-3xl" />

                                                <div className="relative z-20 flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 group-hover:scale-105 transition-transform">
                                                        <Heart className="w-4 h-4 fill-current" />
                                                    </div>
                                                    <div className="flex flex-col items-start leading-tight">
                                                        <span className="text-[9px] text-gray-500 dark:text-zinc-400 font-black">سورة {surahs.find(s => s.number === b.surah)?.name}</span>
                                                        <span className="text-sm font-bold text-gray-900 dark:text-white mt-1">آية {formatNumber(b.ayah)}</span>
                                                    </div>
                                                </div>
                                                <ChevronLeft className="relative z-20 w-5 h-5 text-gray-400 group-hover:text-rose-400 transition-colors shrink-0" />
                                            </motion.button>
                                        ))}
                                    </div>
                                )}
                            </motion.div>
                        )}

                        {activeTabSub === 'history' && (
                            <motion.div 
                                key="history"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="space-y-4"
                            >
                                {userData.history.length === 0 ? (
                                    <div className="text-center py-16 bg-gray-50/80 dark:bg-zinc-800/80 backdrop-blur-xl p-8 rounded-3xl border border-[var(--card-border)]">
                                        <Activity className="w-10 h-10 text-[var(--card-text-muted)] mx-auto mb-3 animate-pulse" strokeWidth={1} />
                                        <h3 className="text-lg font-black text-[var(--card-text-muted)] mb-1">السجل فارغ</h3>
                                        <p className="text-[9px] text-[var(--card-text-muted)] uppercase tracking-wider font-sans">سيتم تدوين ورد قراءتك هنا</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 gap-3">
                                        {userData.history.slice(0, 15).map((h) => (
                                            <div 
                                                key={`${h.id}-${h.timestamp}`}
                                                className="bg-[#0e1115]/80 border border-[var(--card-border)] p-5 rounded-3xl flex items-center justify-between"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-xl bg-emerald-500/5 border border-emerald-500/10 flex items-center justify-center text-emerald-400">
                                                        <Activity className="w-4 h-4" />
                                                    </div>
                                                    <div className="flex flex-col items-start leading-tight">
                                                        <span className="text-[9px] text-[var(--card-text-muted)] font-black">{h.target}</span>
                                                        <span className="text-xs font-bold text-[var(--card-text-muted)] mt-1">{h.detail}</span>
                                                    </div>
                                                </div>
                                                <span className="text-[9px] font-mono text-[var(--card-text-muted)]">{formatNumber(new Date(h.timestamp).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }))}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Branding Footer */}
                <div className="py-20 text-center font-sans">
                    <div className="w-1.5 h-6 bg-white/80 dark:bg-zinc-800/80 backdrop-blur-xl rounded-full mx-auto mb-6" />
                    <p className="text-[8px] font-black text-[var(--card-text-muted)] uppercase tracking-[0.4em]">آجر المطور • الإصدار {formatNumber('3.2')}</p>
                </div>
            </div>

            {/* Reading Mode Selection Modal */}
            <AnimatePresence>
                {isModeModalOpen && (
                    <div className="fixed inset-0 bg-gray-50/80 dark:bg-zinc-800/80 backdrop-blur-xl  z-[300] flex items-center justify-center p-6 text-right rtl" onClick={() => setIsModeModalOpen(false)}>
                        <motion.div 
                            initial={{ scale: 0.92, opacity: 0, y: 15 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.92, opacity: 0, y: 15 }}
                            onClick={e => e.stopPropagation()}
                            className="bg-zinc-950 border border-[var(--card-border)] rounded-3xl w-full max-w-sm overflow-hidden p-6 flex flex-col gap-6 shadow-2xl"
                        >
                            <div className="text-center space-y-1">
                                <h3 className="text-xl font-black font-amiri text-[var(--card-text)] leading-normal">اختر نمط القراءة وتلاوة الذكر</h3>
                                <p className="text-[10px] text-[var(--theme-accent)] uppercase tracking-widest font-black font-sans">سورة {surahs.find(s => s.number === selectedSurahForMode)?.name}</p>
                            </div>

                            <div className="space-y-3 font-sans">
                                <button 
                                    onClick={() => startReading('mushaf')}
                                    className="w-full group bg-white/80 dark:bg-zinc-800/80 backdrop-blur-xl hover:bg-gray-50 dark:hover:bg-zinc-800 border border-[var(--card-border)] p-5 rounded-2xl flex flex-col items-start gap-1 transition-all text-right cursor-pointer"
                                >
                                    <div className="w-8 h-8 rounded-xl bg-amber-500/10 flex items-center justify-center text-[var(--theme-accent)] mb-1">
                                        <BookOpen className="w-4.5 h-4.5" />
                                    </div>
                                    <span className="text-base font-black text-[var(--card-text)]">الوضع الأساسي (المصحف)</span>
                                    <p className="text-[10px] text-[var(--card-text-muted)] leading-relaxed italic">تصفح المصحف الورقي الشريف لتمام السكينة</p>
                                </button>

                                <button 
                                    onClick={() => startReading('ayah')}
                                    className="w-full group bg-white/80 dark:bg-zinc-800/80 backdrop-blur-xl hover:bg-gray-50 dark:hover:bg-zinc-800 border border-[var(--card-border)] p-5 rounded-2xl flex flex-col items-start gap-1 transition-all text-right cursor-pointer"
                                >
                                    <div className="w-8 h-8 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 mb-1">
                                        <List className="w-4.5 h-4.5" />
                                    </div>
                                    <span className="text-base font-black text-[var(--card-text)]">نمط آية بآية</span>
                                    <p className="text-[10px] text-[var(--card-text-muted)] leading-relaxed italic">استعراض تفسير وتراجم كل آية بشكل مستقل</p>
                                </button>
                            </div>

                            <button 
                                onClick={() => setIsModeModalOpen(false)}
                                className="w-full py-2.5 text-[9px] font-black uppercase tracking-widest text-[var(--card-text-muted)] hover:text-gray-900 dark:hover:text-white font-sans"
                            >
                                التراجع عن هذا الباب
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Immersive Floating Mode elements (Activated by Long Press of title name) */}
            <AnimatePresence>
                {isFloatingMode && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[400] bg-gray-50/80 dark:bg-zinc-800/80 backdrop-blur-xl  flex flex-col overflow-hidden rtl"
                    >
                        <div className="absolute inset-0 pointer-events-none">
                            <motion.div 
                                animate={{ 
                                    scale: [1, 1.2, 1],
                                    rotate: [0, 45, 0],
                                }}
                                transition={{ duration: 20, repeat: Infinity }}
                                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150vw] h-[150vw] bg-emerald-500/5 blur-[125px] rounded-full"
                            />
                        </div>

                        <header className="relative z-10 p-5 flex justify-between items-center bg-[#07090c] border-b border-[var(--card-border)]">
                            <button 
                                onClick={() => setIsFloatingMode(false)}
                                className="px-5 py-2.5 bg-rose-500/10 text-rose-500 rounded-2xl font-black text-xs border border-rose-500/20 active:scale-95 transition-all text-right cursor-pointer"
                            >
                                خروج من الوضع العائم
                            </button>
                            <div className="flex flex-col items-end">
                                <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest font-sans">تحليق إيماني عائم</span>
                                <h3 className="text-lg font-black font-amiri text-[var(--card-text)]">سوار التلاوة المطرز</h3>
                            </div>
                        </header>

                        <div className="px-5 pt-8 pb-32 relative z-10 custom-scroll">
                            <div className="grid grid-cols-1 gap-10 max-w-xs mx-auto">
                                {surahs.map((surah, idx) => (
                                    <motion.button
                                        key={surah.number}
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        whileInView={{ opacity: 1, scale: 1 }}
                                        viewport={{ once: true, margin: "-100px" }}
                                        onClick={() => {
                                            setSelectedSurahForMode(surah.number);
                                            setSelectedPage(SURAH_START_PAGES[surah.number]);
                                            setReaderOpen(true);
                                            setIsFloatingMode(false);
                                        }}
                                        animate={{ 
                                            y: [0, -10 + Math.sin(idx) * 5, 0],
                                            borderRadius: [
                                                "40% 60% 70% 30% / 40% 50% 60% 50%",
                                                "60% 40% 30% 70% / 50% 60% 40% 60%",
                                                "40% 60% 70% 30% / 40% 50% 60% 50%"
                                            ]
                                        }}
                                        transition={{ 
                                            y: { duration: 4.5 + Math.random() * 2, repeat: Infinity, ease: "easeInOut" },
                                            borderRadius: { duration: 6 + Math.random() * 4, repeat: Infinity, ease: "easeInOut" }
                                        }}
                                        className="relative w-full aspect-[4/5] bg-white/80 dark:bg-zinc-800/80 backdrop-blur-xl border border-[var(--card-border)] shadow-2xl flex flex-col items-center justify-center p-6 text-center group cursor-pointer"
                                    >
                                        <div className="w-14 h-14 rounded-full bg-emerald-500/10 flex items-center justify-center mb-4 border border-emerald-500/20">
                                            <span className="text-xl font-mono font-black text-emerald-400">{toArabicNumerals(surah.number)}</span>
                                        </div>
                                        <h4 className="text-3xl font-black font-amiri text-[var(--card-text)] mb-1">سورة {surah.name}</h4>
                                        <p className="text-[var(--card-text-muted)] text-xs font-bold uppercase">{surah.englishName}</p>
                                    </motion.button>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Premium Stats Modal Overlay */}
            <AnimatePresence>
                {isStatsOpen && (
                    <div className="fixed inset-0 bg-gray-50/80 dark:bg-zinc-800/80 backdrop-blur-xl  z-[350] flex items-center justify-center p-6 rtl text-right" onClick={() => setIsStatsOpen(false)}>
                        <motion.div 
                            initial={{ scale: 0.92, opacity: 0, y: 15 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.92, opacity: 0, y: 15 }}
                            onClick={e => e.stopPropagation()}
                            className="bg-zinc-950 border border-[var(--card-border)] rounded-3xl w-full max-w-sm overflow-hidden p-6 flex flex-col gap-5 shadow-2xl"
                        >
                            <div className="text-center space-y-1">
                                <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto text-emerald-400 shadow-md">
                                    <Activity className="w-5 h-5" />
                                </div>
                                <h3 className="text-xl font-black font-amiri text-[var(--card-text)] leading-normal">الصحيفة والتقدم القراءاتي المحتسب</h3>
                                <p className="text-[9px] text-[var(--card-text-muted)] uppercase tracking-widest font-black font-sans">ملخص طاعات القراءة والتسبيح</p>
                            </div>

                            <div className="grid grid-cols-2 gap-2 font-mono">
                                <div className="bg-white/80 dark:bg-zinc-800/80 backdrop-blur-xl border border-[var(--card-border)] p-4 rounded-xl flex flex-col items-start gap-0.5">
                                    <span className="text-[8px] font-black text-[var(--card-text-muted)] uppercase tracking-wider font-sans text-right">آية متلوة</span>
                                    <span className="text-xl font-black text-[var(--theme-accent)]">{formatNumber(userData.stats.ayahsRead)}</span>
                                </div>
                                <div className="bg-white/80 dark:bg-zinc-800/80 backdrop-blur-xl border border-[var(--card-border)] p-4 rounded-xl flex flex-col items-start gap-0.5">
                                    <span className="text-[8px] font-black text-[var(--card-text-muted)] uppercase tracking-wider font-sans text-right">مدة القراءة</span>
                                    <span className="text-xl font-black text-[var(--theme-accent)]">{formatNumber(userData.stats.totalReadingMinutes || 0)} د</span>
                                </div>
                                <div className="bg-white/80 dark:bg-zinc-800/80 backdrop-blur-xl border border-[var(--card-border)] p-4 rounded-xl flex flex-col items-start gap-0.5">
                                    <span className="text-[8px] font-black text-[var(--card-text-muted)] uppercase tracking-wider font-sans text-right">المحفوظات</span>
                                    <span className="text-xl font-black text-[var(--theme-accent)]">{formatNumber(userData.bookmarks.length)}</span>
                                </div>
                                <div className="bg-white/80 dark:bg-zinc-800/80 backdrop-blur-xl border border-[var(--card-border)] p-4 rounded-xl flex flex-col items-start gap-0.5 font-sans">
                                    <span className="text-[8px] font-black text-[var(--card-text-muted)] uppercase tracking-wider text-right">رتبة الطاعة</span>
                                    <span className="text-xs font-black text-[var(--theme-accent)]">أهل القرآن ✨</span>
                                </div>
                            </div>

                            <button 
                                onClick={() => setIsStatsOpen(false)}
                                className="w-full py-3 text-[10px] font-black uppercase bg-white/80 dark:bg-zinc-800/80 backdrop-blur-xl border border-[var(--card-border)] rounded-xl text-[var(--card-text)] hover:bg-gray-50 dark:hover:bg-zinc-800 transition-all font-sans cursor-pointer"
                            >
                                إغلاق الصحيفة
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Premium Khatmah Modal */}
            <AnimatePresence>
                {isKhatmahOpen && (
                    <div className="fixed inset-0 bg-gray-50/80 dark:bg-zinc-800/80 backdrop-blur-xl  z-[350] flex items-center justify-center p-6 rtl text-right" onClick={() => setIsKhatmahOpen(false)}>
                        <motion.div 
                            initial={{ scale: 0.92, opacity: 0, y: 15 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.92, opacity: 0, y: 15 }}
                            onClick={e => e.stopPropagation()}
                            className="bg-zinc-950 border border-[var(--card-border)] rounded-3xl w-full max-w-sm overflow-hidden p-6 flex flex-col gap-6 shadow-2xl overflow-y-auto max-h-[85vh] custom-scroll"
                        >
                            <div className="text-center space-y-1">
                                <div className="w-10 h-10 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mx-auto text-amber-500">
                                    <Target className="w-5 h-5" />
                                </div>
                                <h3 className="text-xl font-black font-amiri text-[var(--card-text)] leading-normal">الختمة القرآنية المباركة</h3>
                                <p className="text-[9px] text-[var(--card-text-muted)] uppercase tracking-widest font-black font-sans">برمجة أيام ورِد تلاوتك اليومي</p>
                            </div>

                            {userData.khatmah.active ? (
                                <div className="space-y-4 text-right">
                                    {(() => {
                                        const currentKhatmahPage = userData.khatmah.lastRead ? SURAH_START_PAGES[userData.khatmah.lastRead.surah] : 1;
                                        const khatmahPercent = Math.min(100, Math.round((currentKhatmahPage / 604) * 100));
                                        const pagesPerDay = Math.ceil(604 / (userData.khatmah.targetDays || 30));

                                        return (
                                            <>
                                                <div className="bg-white/80 dark:bg-zinc-800/80 backdrop-blur-xl border border-[var(--card-border)] p-5 rounded-2xl relative overflow-hidden">
                                                    <div className="flex justify-between items-center mb-2 font-sans">
                                                        <span className="text-xs font-black text-[var(--card-text)]">نسبة إنجاز الختمة</span>
                                                        <span className="text-lg font-mono font-black text-emerald-400">{formatNumber(khatmahPercent)}%</span>
                                                    </div>
                                                    <div className="w-full h-2 bg-white/80 dark:bg-zinc-800/80 backdrop-blur-xl rounded-full overflow-hidden">
                                                        <div className="bg-[var(--theme-accent)] h-full rounded-full transition-all duration-700 shadow-md" style={{ width: `${khatmahPercent}%` }} />
                                                    </div>
                                                </div>

                                                <div className="bg-[var(--theme-accent)]/5 border border-[var(--theme-accent)]/25 p-4 rounded-xl text-center space-y-0.5">
                                                    <h4 className="text-xl font-black text-[var(--card-text)] font-amiri">قراءة {formatNumber(pagesPerDay)} صفحات يومياً</h4>
                                                    <p className="text-[9px] text-[var(--card-text-muted)] font-sans">للبلوغ المبارك والمتم بتمام {formatNumber(userData.khatmah.targetDays || 30)} يوماً</p>
                                                </div>

                                                <div className="space-y-2 font-sans text-xs font-bold">
                                                    <button 
                                                        onClick={() => {
                                                            setIsKhatmahOpen(false);
                                                            setSelectedPage(currentKhatmahPage);
                                                            setReaderOpen(true);
                                                        }}
                                                        className="w-full py-3 bg-[var(--theme-accent)] text-black font-black rounded-xl hover:bg-amber-400 transition-all flex items-center justify-center gap-1 shadow-md cursor-pointer"
                                                    >
                                                        <Play size={14} className="fill-current ml-0.5" />
                                                        من صفحة {formatNumber(currentKhatmahPage)}
                                                    </button>

                                                    <button 
                                                        onClick={() => {
                                                            if (confirm('هل تود إلغاء الختمة الحالية والبدء من جديد؟')) {
                                                                setUserData({
                                                                    ...userData,
                                                                    khatmah: { active: false, startDate: null, lastRead: null, targetDays: 30, history: [] }
                                                                });
                                                            }
                                                        }}
                                                        className="w-full py-2.5 text-[9px] font-black text-rose-450 hover:text-rose-400 uppercase tracking-widest bg-rose-500/5 hover:bg-rose-500/10 border border-rose-500/10 rounded-xl cursor-pointer"
                                                    >
                                                        حذف خطة الختمة ↺
                                                    </button>
                                                </div>
                                            </>
                                        );
                                    })()}
                                </div>
                            ) : (
                                <div className="space-y-4 text-center font-sans">
                                    <p className="text-xs text-[var(--card-text-muted)] leading-relaxed px-2 font-medium">سجل مدة أيام ختمك للمصحف وسنقوم ببرمجة وردك اليومي ومتابعة تقدمك لقراءة صفحات عثمانية متكاملة</p>
                                    <div className="grid grid-cols-2 gap-2">
                                        {[15, 30, 45, 60].map(days => (
                                            <button
                                                key={days}
                                                onClick={() => {
                                                    setUserData({
                                                        ...userData,
                                                        khatmah: {
                                                            active: true,
                                                            startDate: new Date().toISOString(),
                                                            lastRead: { surah: 1, ayah: 1 },
                                                            targetDays: days,
                                                            history: []
                                                        }
                                                    });
                                                }}
                                                className="p-4 bg-white/80 dark:bg-zinc-800/80 backdrop-blur-xl border border-[var(--card-border)] hover:border-[var(--theme-accent)]/40 rounded-xl transition-all text-center cursor-pointer"
                                            >
                                                <span className="text-lg font-mono font-black text-[var(--card-text)]">{formatNumber(days)}</span>
                                                <span className="text-[8px] font-black text-[var(--card-text-muted)] block mt-1">يــــوم</span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <button 
                                onClick={() => setIsKhatmahOpen(false)}
                                className="w-full py-2.5 text-[9px] font-black text-[var(--card-text-muted)] hover:text-gray-900 dark:hover:text-white font-sans"
                            >
                                التراجع عن هذا الباب
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <ArafahSection isOpen={isArafahOpen} onClose={() => setIsArafahOpen(false)} />

            {/* Luxurious Holy Quran Reader Component Overlay */}
            {readerOpen && (
                settings.readingMode === 'mushaf' ? (
                    <MushafView 
                        initialPage={selectedPage}
                        onClose={() => setReaderOpen(false)}
                        onPageChange={(p) => setSelectedPage(p)}
                        settings={settings}
                        profile={profile}
                        setProfile={setProfile}
                    />
                ) : (
                    <AyahByAyahView 
                        surahNumber={selectedSurahForMode || 1} 
                        onClose={() => setReaderOpen(false)} 
                        surahList={surahs} 
                        settings={settings} 
                        profile={profile}
                        setProfile={setProfile}
                    />
                )
            )}
        </div>
    );
};

export default QuranTab;
