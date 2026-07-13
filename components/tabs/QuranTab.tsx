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
    Sun, Compass, Sparkle, CircleDot, Zap, ChevronDown, Clock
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
            {!settings.reducedMotion && (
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
    const [surahFilter, setSurahFilter] = useState<'all' | 'meccan' | 'medinan' | 'juz'>('all');

    const JUZ_LIST = useMemo(() => [
        { number: 1, name: "الجزء الأول", startSurah: "الفاتحة", page: 1 },
        { number: 2, name: "الجزء الثاني", startSurah: "البقرة", page: 22 },
        { number: 3, name: "الجزء الثالث", startSurah: "البقرة", page: 42 },
        { number: 4, name: "الجزء الرابع", startSurah: "آل عمران", page: 62 },
        { number: 5, name: "الجزء الخامس", startSurah: "النساء", page: 82 },
        { number: 6, name: "الجزء السادس", startSurah: "النساء", page: 102 },
        { number: 7, name: "الجزء السابع", startSurah: "المائدة", page: 121 },
        { number: 8, name: "الجزء الثامن", startSurah: "الأنعام", page: 142 },
        { number: 9, name: "الجزء التاسع", startSurah: "الأعراف", page: 162 },
        { number: 10, name: "الجزء العاشر", startSurah: "الأنفال", page: 182 },
        { number: 11, name: "الجزء الحادي عشر", startSurah: "التوبة", page: 201 },
        { number: 12, name: "الجزء الثاني عشر", startSurah: "هود", page: 221 },
        { number: 13, name: "الجزء الثالث عشر", startSurah: "يوسف", page: 242 },
        { number: 14, name: "الجزء الرابع عشر", startSurah: "الحجر", page: 262 },
        { number: 15, name: "الجزء الخامس عشر", startSurah: "الإسراء", page: 282 },
        { number: 16, name: "الجزء السادس عشر", startSurah: "الكهف", page: 302 },
        { number: 17, name: "الجزء السابع عشر", startSurah: "الأنبياء", page: 322 },
        { number: 18, name: "الجزء الثامن عشر", startSurah: "المؤمنون", page: 342 },
        { number: 19, name: "الجزء التاسع عشر", startSurah: "الفرقان", page: 362 },
        { number: 20, name: "الجزء العشرون", startSurah: "النمل", page: 382 },
        { number: 21, name: "الجزء الحادي والعشرون", startSurah: "العنكبوت", page: 402 },
        { number: 22, name: "الجزء الثاني والعشرون", startSurah: "الأحزاب", page: 422 },
        { number: 23, name: "الجزء الثالث والعشرون", startSurah: "يس", page: 442 },
        { number: 24, name: "الجزء الرابع والعشرون", startSurah: "الزمر", page: 462 },
        { number: 25, name: "الجزء الخامس والعشرون", startSurah: "فصلت", page: 482 },
        { number: 26, name: "الجزء السادس والعشرون", startSurah: "الأحقاف", page: 502 },
        { number: 27, name: "الجزء السابع والعشرون", startSurah: "الذاريات", page: 522 },
        { number: 28, name: "الجزء الثامن والعشرون", startSurah: "المجادلة", page: 542 },
        { number: 29, name: "الجزء التاسع والعشرون", startSurah: "الملك", page: 562 },
        { number: 30, name: "الجزء الثلاثون", startSurah: "النبأ", page: 582 }
    ], []);

    const formatTime = (seconds: number) => {
        if (isNaN(seconds)) return '00:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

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
    const [rawUserData, setUserData] = useLocalStorage<QuranUserData>('quranUserData_v4', {
        khatmah: { active: false, startDate: null, lastRead: null, targetDays: 30, history: [] },
        highlights: {},
        notes: {},
        bookmarks: [],
        history: [],
        stats: { totalReadingMinutes: 0, totalListeningMinutes: 0, surahsCompleted: 0, ayahsRead: 0 }
    });

    const userData = useMemo(() => {
        return {
            khatmah: { active: false, startDate: null, lastRead: null, targetDays: 30, history: [], ...(rawUserData?.khatmah || {}) },
            highlights: rawUserData?.highlights || {},
            notes: rawUserData?.notes || {},
            bookmarks: rawUserData?.bookmarks || [],
            history: rawUserData?.history || [],
            stats: { totalReadingMinutes: 0, totalListeningMinutes: 0, surahsCompleted: 0, ayahsRead: 0, ...(rawUserData?.stats || {}) }
        };
    }, [rawUserData]);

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
        let result = surahs;
        if (surahFilter === 'meccan') {
            result = result.filter(s => s.revelationType === 'Meccan');
        } else if (surahFilter === 'medinan') {
            result = result.filter(s => s.revelationType === 'Medinan');
        }
        return result.filter(s => 
            s.name.includes(searchQuery) || 
            s.englishName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            s.number.toString().includes(searchQuery)
        );
    }, [surahs, searchQuery, surahFilter]);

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

    return (
        <div className="flex flex-col h-full overflow-y-auto custom-scroll w-full bg-transparent relative overflow-hidden rtl font-sans select-none text-[var(--card-text)]">
            {/* Supreme Celestial Starry Background & Deep Glow Orbs - Enhanced for Max Immersion */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 bg-transparent">
                {/* Dynamic Parallax Glow Orbs */}
                <motion.div 
                    animate={{ x: [-20, 20, -20], y: [-20, 20, -20] }} 
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    className="absolute top-[-10%] right-[-20%] w-[120%] aspect-square max-w-[800px] rounded-full bg-gradient-to-br from-amber-500/10 via-emerald-600/[0.04] to-transparent blur-[120px]" 
                />
                <motion.div 
                    animate={{ scale: [1, 1.05, 1], rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-[30%] left-[-30%] w-[100%] aspect-square max-w-[600px] rounded-full bg-gradient-to-tr from-emerald-500/5 via-sky-600/[0.03] to-transparent blur-[100px]" 
                />
                <motion.div 
                    animate={{ x: [20, -20, 20], y: [20, -20, 20] }} 
                    transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                    className="absolute bottom-[10%] right-[-20%] w-[90%] aspect-square max-w-[500px] rounded-full bg-gradient-to-tr from-indigo-500/5 via-purple-500/[0.02] to-transparent blur-[90px]" 
                />

                {/* Highly Elegant vector Islamic Geometric Mesh Overlay with dynamic opacity */}
                <motion.div 
                    animate={{ opacity: [0.03, 0.05, 0.03] }}
                    transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute inset-0" 
                    style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0l30 30-30 30L0 30z' fill='none' stroke='%23ffffff' stroke-width='1.5'/%3E%3C/svg%3E")`, backgroundSize: '40px 40px' }} 
                />
                
                {/* Floating Stardust particles */}
                {Array.from({ length: 12 }).map((_, i) => (
                    <motion.span 
                        key={i}
                        animate={{ 
                            y: [0, -60, 0], 
                            x: [0, (i % 2 === 0 ? 15 : -15), 0],
                            opacity: [0, 0.6, 0] 
                        }}
                        transition={{ 
                            duration: 6 + (i % 4) * 2, 
                            repeat: Infinity, 
                            delay: i * 0.5,
                            ease: "easeInOut" 
                        }}
                        className="absolute w-1 h-1 bg-white rounded-full"
                        style={{ 
                            top: `${15 + (i * 7)}%`, 
                            left: `${10 + (i * 8)}%`,
                        }}
                    />
                ))}
            </div>

            <div className="pb-36 px-4 md:px-6 relative z-10">
                
                {/* Unified Minimal Header with Ambient Sparkles */}
                <div className="relative overflow-hidden rounded-[32px] mb-6 mt-2">
                    <UnifiedHeader title="القرآن الكريم" subtitle="نور القلوب والصدور وجلاء الأحزان" icon={<BookOpen className="w-5 h-5 text-emerald-400" />} color="var(--theme-accent,emerald)" />
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-2xl pointer-events-none rounded-full" />
                </div>

                <div className="max-w-md mx-auto space-y-6">
                    {/* Bento Grid Hero Layout: The Quranic Companion Hub */}
                    
                    {/* 1. Main Continue Reading / Verse of the Day Card */}
                    {userData.khatmah.lastRead ? (
                        <motion.button 
                            whileHover={{ scale: 1.01, translateY: -2 }}
                            whileTap={{ scale: 0.99 }}
                            onClick={() => { 
                                if (userData.khatmah.lastRead) {
                                    setSelectedPage(SURAH_START_PAGES[userData.khatmah.lastRead.surah]); 
                                    setReaderOpen(true); 
                                }
                            }}
                            className="w-full relative overflow-hidden rounded-[2.5rem] border border-white/30 dark:border-white/[0.08] bg-white/10 dark:bg-black/25 backdrop-blur-[35px] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.3),_inset_0_4px_12px_rgba(255,255,255,0.15)] p-6 text-right transition-all flex flex-col justify-between group cursor-pointer"
                        >
                            {/* Highly-realistic Liquid Glass frosted specular reflections */}
                            <div className="absolute top-1 left-6 right-6 h-[25%] bg-gradient-to-b from-white/20 to-transparent rounded-full opacity-60 dark:opacity-30 blur-[2px] pointer-events-none z-10" />
                            <div className="absolute inset-2 border-t border-l border-white/20 rounded-[2.3rem] opacity-50 pointer-events-none blur-[1px] z-10" />

                            {/* Celestial Radial Light Background */}
                            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none rounded-[2.5rem]">
                                <motion.div 
                                    animate={{ 
                                        scale: [1, 1.15, 1],
                                        opacity: [0.3, 0.5, 0.3]
                                    }}
                                    transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
                                    className="absolute -right-12 -top-12 w-48 h-48 bg-emerald-500/10 blur-[40px]"
                                />
                                <motion.div 
                                    animate={{ 
                                        scale: [1, 1.2, 1],
                                        opacity: [0.2, 0.4, 0.2]
                                    }}
                                    transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
                                    className="absolute -left-12 -bottom-12 w-48 h-48 bg-amber-500/10 blur-[40px]"
                                />
                            </div>
                            
                            <div className="flex justify-between items-center relative z-20 w-full mb-5">
                                <div className="space-y-1.5 text-right">
                                    <div className="flex items-center gap-2">
                                        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 shadow-sm">
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                                            <span className="text-[9px] font-black text-emerald-400 uppercase tracking-wider font-sans">واصل الورد اليومي</span>
                                        </div>
                                    </div>
                                    <h2 className="text-3xl font-black font-amiri text-white leading-none tracking-wide group-hover:text-amber-400 transition-colors">
                                        سورة {surahs.find(s => s.number === userData.khatmah.lastRead?.surah)?.name || 'الفاتحة'}
                                    </h2>
                                </div>
                                
                                {/* Dynamic SVG Celestial Ring Progress Indicator */}
                                <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                                    <svg className="w-full h-full transform -rotate-90">
                                        {/* Background Track */}
                                        <circle 
                                            cx="32" 
                                            cy="32" 
                                            r="26" 
                                            className="text-white/5 dark:text-white/[0.03]" 
                                            strokeWidth="3.5" 
                                            fill="transparent" 
                                            stroke="currentColor" 
                                        />
                                        {/* Progress Path */}
                                        <motion.circle 
                                            cx="32" 
                                            cy="32" 
                                            r="26" 
                                            className="text-amber-400" 
                                            strokeWidth="3.5" 
                                            fill="transparent" 
                                            stroke="currentColor" 
                                            strokeDasharray={2 * Math.PI * 26}
                                            strokeDashoffset={(2 * Math.PI * 26) - (orbitPercent / 100) * (2 * Math.PI * 26)}
                                            strokeLinecap="round"
                                            initial={{ pathLength: 0 }}
                                            animate={{ pathLength: 1 }}
                                            transition={{ duration: 1.5, ease: "easeOut" }}
                                        />
                                    </svg>
                                    <div className="absolute inset-0 flex flex-col items-center justify-center font-sans">
                                        <span className="text-xs font-black text-white">{formatNumber(orbitPercent)}%</span>
                                        <span className="text-[7px] text-zinc-400 font-bold -mt-0.5">الخَتمة</span>
                                    </div>
                                </div>
                            </div>

                            <div className="relative z-20 flex items-center justify-between w-full bg-white/5 dark:bg-black/35 backdrop-blur-md rounded-2xl p-4 border border-white/10 dark:border-white/5 shadow-inner">
                                <div className="flex items-center gap-5 text-xs font-bold text-white font-mono">
                                    <div className="flex flex-col items-start">
                                        <span className="text-[8px] text-zinc-400 mb-0.5 font-sans">الآية</span>
                                        <span className="text-sm font-black text-amber-400">{formatNumber(userData.khatmah.lastRead.ayah)}</span>
                                    </div>
                                    <div className="w-[1px] h-7 bg-white/10" />
                                    <div className="flex flex-col items-start">
                                        <span className="text-[8px] text-zinc-400 mb-0.5 font-sans">الصفحة</span>
                                        <span className="text-sm font-black text-amber-400">{formatNumber(SURAH_START_PAGES[userData.khatmah.lastRead.surah])}</span>
                                    </div>
                                </div>
                                <span className="text-[10px] font-black bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-4 py-2.5 rounded-xl shadow-md flex items-center gap-1">
                                    متابعة التلاوة <ChevronLeft size={12} className="mr-0.5 animate-pulse" />
                                </span>
                            </div>
                        </motion.button>
                    ) : (
                        <div className="w-full relative overflow-hidden rounded-[2.5rem] border border-white/30 dark:border-white/[0.08] bg-white/10 dark:bg-black/25 backdrop-blur-[35px] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.3),_inset_0_4px_12px_rgba(255,255,255,0.15)] p-6 flex flex-col items-center text-center">
                            {/* Highly-realistic Liquid Glass frosted specular reflections */}
                            <div className="absolute top-1 left-6 right-6 h-[25%] bg-gradient-to-b from-white/20 to-transparent rounded-full opacity-60 dark:opacity-30 blur-[2px] pointer-events-none z-10" />
                            <div className="absolute inset-2 border-t border-l border-white/20 rounded-[2.3rem] opacity-50 pointer-events-none blur-[1px] z-10" />

                            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none rounded-[2.5rem]">
                                <div className="absolute -right-6 -top-6 w-32 h-32 bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-indigo-500/10 blur-3xl opacity-80" />
                            </div>
                            <div className="absolute inset-0 z-10 bg-black/10 backdrop-blur-[20px] pointer-events-none rounded-[2.5rem]" />

                            {/* Geometric star design */}
                            <div className="relative z-20 w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4 animate-pulse">
                                <Sparkles size={24} />
                            </div>
                            
                            {/* Verse of the day */}
                            <p className="relative z-20 font-amiri text-lg text-amber-400 font-bold leading-relaxed mb-2 px-2">
                                "إِنَّ هَٰذَا الْقُرْآنَ يَهْدِي لِلَّتِي هِيَ أَقْوَمُ"
                            </p>
                            <p className="relative z-20 text-[9px] text-zinc-400 font-bold mb-5 font-sans uppercase tracking-wider">سورة الإسراء • الآية ٩</p>
                            
                            <button 
                                onClick={() => {
                                    if ('vibrate' in navigator) navigator.vibrate(10);
                                    const randSurah = Math.floor(Math.random() * 114) + 1;
                                    setSelectedPage(SURAH_START_PAGES[randSurah]); 
                                    setReaderOpen(true); 
                                }}
                                className="relative z-20 w-full h-12 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-white font-black text-xs transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
                            >
                                <Sparkle size={14} className="animate-spin-slow" />
                                <span>فتح سورة عشوائية مباركة</span>
                            </button>
                        </div>
                    )}

                    {/* 2. Bento Actions Grid (Khatmah / Quick Stats) */}
                    <div className="grid grid-cols-2 gap-3.5">
                        <motion.button 
                            whileHover={{ scale: 1.01, translateY: -1 }}
                            whileTap={{ scale: 0.99 }}
                            onClick={() => {
                                if ('vibrate' in navigator) navigator.vibrate(8);
                                setIsKhatmahOpen(!isKhatmahOpen);
                            }}
                            className="w-full relative overflow-hidden border border-white/30 dark:border-white/[0.08] bg-white/10 dark:bg-black/25 backdrop-blur-[35px] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.3),_inset_0_4px_12px_rgba(255,255,255,0.15)] hover:border-white/40 rounded-[2rem] p-5 text-right flex flex-col justify-between h-[130px] transition-all group cursor-pointer"
                        >
                            {/* Highly-realistic Liquid Glass frosted specular reflections */}
                            <div className="absolute top-1 left-5 right-5 h-[25%] bg-gradient-to-b from-white/20 to-transparent rounded-full opacity-50 pointer-events-none -z-10 blur-[1px]" />
                            <div className="absolute inset-2 border-t border-l border-white/20 rounded-[1.8rem] opacity-35 pointer-events-none blur-[0.5px] -z-10" />

                            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                                <div className="absolute -left-6 -top-6 w-20 h-20 bg-emerald-500/10 blur-2xl" />
                            </div>
                            <div className="relative z-20 w-10 h-10 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center text-emerald-400 mb-2 group-hover:scale-110 transition-transform">
                                <Target className="w-5 h-5" />
                            </div>
                            <div className="relative z-20">
                                <h4 className="text-xs font-black text-white group-hover:text-emerald-400 transition-colors">برنامج الختم</h4>
                                <p className="text-[9px] text-zinc-400 font-semibold mt-0.5">برمجة أيام التلاوة والورد</p>
                            </div>
                        </motion.button>

                        <motion.button 
                            whileHover={{ scale: 1.01, translateY: -1 }}
                            whileTap={{ scale: 0.99 }}
                            onClick={() => {
                                if ('vibrate' in navigator) navigator.vibrate(8);
                                setIsStatsOpen(!isStatsOpen);
                            }}
                            className="w-full relative overflow-hidden border border-white/30 dark:border-white/[0.08] bg-white/10 dark:bg-black/25 backdrop-blur-[35px] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.3),_inset_0_4px_12px_rgba(255,255,255,0.15)] hover:border-white/40 rounded-[2rem] p-5 text-right flex flex-col justify-between h-[130px] transition-all group cursor-pointer"
                        >
                            {/* Highly-realistic Liquid Glass frosted specular reflections */}
                            <div className="absolute top-1 left-5 right-5 h-[25%] bg-gradient-to-b from-white/20 to-transparent rounded-full opacity-50 pointer-events-none -z-10 blur-[1px]" />
                            <div className="absolute inset-2 border-t border-l border-white/20 rounded-[1.8rem] opacity-35 pointer-events-none blur-[0.5px] -z-10" />

                            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                                <div className="absolute -right-6 -top-6 w-20 h-20 bg-amber-500/10 blur-2xl" />
                            </div>
                            <div className="relative z-20 w-10 h-10 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center text-amber-400 mb-2 group-hover:scale-110 transition-transform">
                                <Activity className="w-5 h-5" />
                            </div>
                            <div className="relative z-20">
                                <h4 className="text-xs font-black text-white group-hover:text-amber-400 transition-colors">صحيفة تلاواتي</h4>
                                <p className="text-[9px] text-zinc-400 font-semibold mt-0.5">سجل عدد الصفحات والآيات</p>
                            </div>
                        </motion.button>
                    </div>

                    {/* 3. Deeply Integrated Premium Audio Quran Widget */}
                    <motion.div 
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="w-full relative overflow-hidden rounded-[2.5rem] border border-white/30 dark:border-white/[0.08] bg-white/10 dark:bg-black/25 backdrop-blur-[35px] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.3),_inset_0_4px_12px_rgba(255,255,255,0.15)] p-5 flex flex-col gap-4 text-right"
                    >
                        {/* Highly-realistic Liquid Glass frosted specular reflections */}
                        <div className="absolute top-1 left-6 right-6 h-[25%] bg-gradient-to-b from-white/20 to-transparent rounded-full opacity-60 dark:opacity-30 blur-[2px] pointer-events-none z-10" />
                        <div className="absolute inset-2 border-t border-l border-white/20 rounded-[2.3rem] opacity-50 pointer-events-none blur-[1px] z-10" />

                        {/* Audio Glowing Background Aura */}
                        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                            <motion.div 
                                animate={isWidgetPlaying ? {
                                    scale: [1, 1.2, 1],
                                    opacity: [0.3, 0.5, 0.3]
                                } : {}}
                                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                                className="absolute -left-16 top-1/2 -translate-y-1/2 w-44 h-44 bg-emerald-500/5 blur-[40px]"
                            />
                        </div>

                        {/* Widget Header */}
                        <div className="relative z-10 flex justify-between items-center w-full">
                            <div className="flex flex-col items-start leading-none gap-1">
                                <span className="text-[8px] text-emerald-400 font-black uppercase tracking-wider font-sans">مذياع التلاوة المباشر</span>
                                <h3 className="text-sm font-black font-amiri text-white">الاستماع للقرآن الكريم</h3>
                            </div>
                            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 shadow-sm">
                                <span className={`w-1.5 h-1.5 rounded-full ${isWidgetPlaying ? 'bg-emerald-400 animate-pulse' : 'bg-zinc-650'}`} />
                                <span className="text-[8px] font-bold text-zinc-400 font-mono">BETA LIVE</span>
                            </div>
                        </div>

                        {/* Reciter Avatar Selectors (Beautiful row) */}
                        <div className="relative z-10 flex flex-col gap-1.5">
                            <span className="text-[9px] text-zinc-400 font-black">اختر القارئ المبارك:</span>
                            <div className="flex items-center justify-between gap-2">
                                {WIDGET_RECITERS.map((rec) => {
                                    const isSelected = widgetReciter.id === rec.id;
                                    return (
                                        <button 
                                            key={rec.id}
                                            onClick={() => {
                                                if ('vibrate' in navigator) navigator.vibrate(5);
                                                setWidgetReciter(rec);
                                            }}
                                            className={`flex-1 py-2.5 rounded-xl border transition-all text-center flex flex-col items-center justify-center gap-1 ${
                                                isSelected 
                                                    ? 'bg-amber-500/10 border-amber-500/40 text-amber-400 shadow-md scale-[1.03]' 
                                                    : 'bg-white/5 border-white/10 dark:border-white/5 text-zinc-400 hover:text-white hover:bg-white/10'
                                            }`}
                                        >
                                            <span className="w-7 h-7 rounded-full bg-white/10 border border-white/20 flex items-center justify-center font-black text-xs font-mono text-amber-500">
                                                {rec.letter}
                                            </span>
                                            <span className="text-[9px] font-black truncate max-w-[64px]">{rec.name.split(' ')[0]}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Surah Dropdown Selector */}
                        <div className="relative z-10 flex flex-col gap-1.5">
                            <span className="text-[9px] text-zinc-400 font-black">اختر السورة:</span>
                            <div className="relative w-full">
                                <select 
                                    value={widgetSurah} 
                                    onChange={(e) => {
                                        const val = parseInt(e.target.value);
                                        setWidgetSurah(val);
                                    }}
                                    className="w-full h-11 px-4 text-right pr-9 bg-white/5 border border-white/10 rounded-xl outline-none focus:border-amber-500/30 appearance-none cursor-pointer text-white text-xs font-black"
                                >
                                    {surahs.map((s) => (
                                        <option key={s.number} value={s.number} className="bg-zinc-950 text-white text-right">
                                            سورة {s.name} ({s.revelationType === 'Meccan' ? 'مكية' : 'مدنية'})
                                        </option>
                                    ))}
                                </select>
                                <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-amber-400">
                                    <BookOpen size={14} />
                                </div>
                                <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-zinc-500">
                                    <ChevronDown size={14} />
                                </div>
                            </div>
                        </div>

                        {/* Interactive Play Timeline */}
                        <div className="relative z-10 flex flex-col gap-1 mt-1 font-mono">
                            <div 
                                onClick={(e) => {
                                    if (!inlineAudioRef.current || widgetDuration === 0) return;
                                    const rect = e.currentTarget.getBoundingClientRect();
                                    const pos = (e.clientX - rect.left) / rect.width;
                                    inlineAudioRef.current.currentTime = pos * widgetDuration;
                                    setWidgetCurrentTime(pos * widgetDuration);
                                }}
                                className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden cursor-pointer relative group border border-white/10"
                            >
                                <div 
                                    className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full rounded-full transition-all duration-100" 
                                    style={{ width: `${(widgetCurrentTime / (widgetDuration || 1)) * 100}%` }} 
                                />
                                <div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white opacity-0 group-hover:opacity-100 transition-opacity" style={{ left: `${(widgetCurrentTime / (widgetDuration || 1)) * 100}%` }} />
                            </div>
                            <div className="flex justify-between items-center text-[8px] text-zinc-500 mt-0.5">
                                <span>{formatTime(widgetCurrentTime)}</span>
                                <span>{formatTime(widgetDuration)}</span>
                            </div>
                        </div>

                        {/* Player Media Controls */}
                        <div className="relative z-10 flex justify-center items-center gap-5 mt-1">
                            {/* Skip Back */}
                            <button 
                                onClick={() => {
                                    if ('vibrate' in navigator) navigator.vibrate(5);
                                    setWidgetSurah(s => Math.max(1, s - 1));
                                }}
                                className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 text-zinc-400 hover:text-white flex items-center justify-center cursor-pointer active:scale-95 transition-all"
                                title="السورة السابقة"
                            >
                                <ChevronRight size={18} />
                            </button>

                            {/* Center Play button */}
                            <motion.button 
                                whileTap={{ scale: 0.95 }}
                                onClick={() => {
                                    if ('vibrate' in navigator) navigator.vibrate(10);
                                    setIsWidgetPlaying(!isWidgetPlaying);
                                }}
                                className="w-13 h-13 rounded-full bg-gradient-to-br from-amber-400 to-amber-500 text-black flex items-center justify-center shadow-lg cursor-pointer active:brightness-110 relative"
                            >
                                {isWidgetPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-1" />}
                                {isWidgetPlaying && (
                                    <div className="absolute -inset-1 rounded-full border border-amber-400/30 animate-ping pointer-events-none" />
                                )}
                            </motion.button>

                            {/* Skip Forward */}
                            <button 
                                onClick={() => {
                                    if ('vibrate' in navigator) navigator.vibrate(5);
                                    setWidgetSurah(s => Math.min(114, s + 1));
                                }}
                                className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 text-zinc-400 hover:text-white flex items-center justify-center cursor-pointer active:scale-95 transition-all"
                                title="السورة التالية"
                            >
                                <ChevronLeft size={18} />
                            </button>
                        </div>
                    </motion.div>

                    {/* 4. Elegant Three-Segment Tabs Selector (Index / Saved / History) */}
                    <div className="flex gap-1.5 p-1.5 border border-white/20 dark:border-white/[0.05] bg-white/5 dark:bg-black/25 backdrop-blur-[25px] rounded-[1.5rem] font-sans mt-2 shadow-sm relative z-10">
                        {[
                            { id: 'surahs', label: 'الفهرس الشريف', icon: List },
                            { id: 'bookmarks', label: 'المحفوظات', icon: Heart },
                            { id: 'history', label: 'السجل', icon: Clock }
                        ].map(tab => (
                            <button 
                                key={tab.id}
                                onClick={() => {
                                    if ('vibrate' in navigator) navigator.vibrate(10);
                                    setActiveTabSub(tab.id as any);
                                }}
                                className={`relative flex-1 flex items-center justify-center gap-1.5 py-3 rounded-xl text-[10px] font-black transition-all cursor-pointer ${
                                    activeTabSub === tab.id 
                                        ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black shadow-[0_8px_20px_rgba(16,185,129,0.3)]' 
                                        : 'text-zinc-400 hover:text-white'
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
                                    <span className="text-[9px] text-zinc-400 whitespace-nowrap font-black uppercase mr-1">سريع:</span>
                                    {[
                                        { s: 1, n: 'الفاتحة' },
                                        { s: 18, n: 'الكهف' },
                                        { s: 36, n: 'يس' },
                                        { s: 55, n: 'الرحمن' },
                                        { s: 56, n: 'الواقعة' },
                                        { s: 67, n: 'الملك' },
                                        { s: 114, n: 'الناس' }
                                    ].map((sc) => (
                                        <button
                                            key={sc.s}
                                            onClick={() => handleSurahClick(sc.s)}
                                            className="px-3.5 py-1.5 bg-white/5 border border-white/10 hover:border-emerald-500/30 rounded-full text-zinc-400 hover:text-emerald-400 text-[10px] font-black whitespace-nowrap active:scale-95 transition-all cursor-pointer shadow-sm"
                                        >
                                            {sc.n}
                                        </button>
                                    ))}
                                </div>

                                {/* Custom Elegant Category Filter Bar */}
                                <div className="grid grid-cols-4 gap-1.5 p-1.5 border border-white/20 dark:border-white/[0.05] bg-white/5 dark:bg-black/25 backdrop-blur-[25px] rounded-2xl font-sans text-[10px] font-black">
                                    {[
                                        { id: 'all', label: 'الكل' },
                                        { id: 'meccan', label: 'مكية' },
                                        { id: 'medinan', label: 'مدنية' },
                                        { id: 'juz', label: 'الأجزاء' }
                                    ].map((f) => (
                                        <button
                                            key={f.id}
                                            onClick={() => {
                                                if ('vibrate' in navigator) navigator.vibrate(5);
                                                setSurahFilter(f.id as any);
                                            }}
                                            className={`py-2 rounded-lg text-center transition-all cursor-pointer ${
                                                surahFilter === f.id 
                                                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black shadow-sm' 
                                                    : 'text-zinc-500 hover:text-zinc-300'
                                            }`}
                                        >
                                            {f.label}
                                        </button>
                                    ))}
                                </div>

                                {surahFilter !== 'juz' ? (
                                    <div className="space-y-3.5">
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
                                                        className="w-full p-4 border border-white/30 dark:border-white/[0.08] bg-white/10 dark:bg-black/25 backdrop-blur-[35px] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.3),_inset_0_4px_12px_rgba(255,255,255,0.15)] hover:border-amber-500/25 rounded-[22px] flex items-center justify-between transition-all duration-300 group active:scale-[0.98] text-right relative overflow-hidden cursor-pointer"
                                                    >
                                                        {/* Specular reflections inside */}
                                                        <div className="absolute top-1 left-4 right-4 h-[25%] bg-gradient-to-b from-white/15 to-transparent rounded-full opacity-50 pointer-events-none z-10 blur-[1px]" />
                                                        
                                                        {/* Ambient Fluid Glow of Surah Specific Colors */}
                                                        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none rounded-[22px]">
                                                            <div className={`absolute -right-10 -top-10 w-28 h-28 bg-gradient-to-br ${themeColors.blob1} blur-3xl opacity-[0.12] group-hover:opacity-[0.25] transition-opacity duration-500`} />
                                                            {/* Subtle diagonal shine line across card */}
                                                            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.01] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                                                        </div>

                                                        {/* Content Layer */}
                                                        <div className="relative z-10 flex items-center gap-3.5 w-full">
                                                            {/* Star Index Design */}
                                                            <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
                                                                {/* Pulsing Outer Ring */}
                                                                <div className="absolute inset-0 rounded-full border border-dashed border-zinc-700 group-hover:border-amber-500/30 group-hover:rotate-45 transition-all duration-700" />
                                                                {/* Inner Islamic Geometric Rub-el-Hizb Star */}
                                                                <svg viewBox="0 0 100 100" className="absolute inset-1.5 w-9 h-9 text-zinc-900 fill-current transition-colors duration-300">
                                                                    <path d="M 50,0 L 64,14 L 85,15 L 86,36 L 100,50 L 86,64 L 85,85 L 64,86 L 50,100 L 36,86 L 15,85 L 14,64 L 0,50 L 14,36 L 15,15 L 36,14 Z" className="fill-zinc-900 dark:fill-black stroke-zinc-800 dark:stroke-zinc-700 stroke-[4] group-hover:stroke-amber-500/40" />
                                                                </svg>
                                                                {/* Glowing circle behind the text */}
                                                                <div className="absolute w-6 h-6 rounded-full bg-white/10 dark:bg-black border border-white/[0.08] group-hover:border-amber-500/30 flex items-center justify-center">
                                                                    <span className="text-[10px] font-mono font-black text-zinc-400 group-hover:text-amber-400 transition-colors">
                                                                        {formatNumber(surah.number)}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                            
                                                            {/* Surah Details (Name, translation, verses) */}
                                                            <div className="flex flex-col items-start leading-none gap-1.5 text-right flex-1 min-w-0">
                                                                <h3 className="text-lg font-black font-amiri text-white group-hover:text-amber-300 transition-colors leading-normal">
                                                                    سورة {surah.name}
                                                                </h3>
                                                                <div className="flex items-center gap-1.5 flex-wrap">
                                                                    {/* English Name */}
                                                                    <span className="text-[9px] text-zinc-400 tracking-wider font-semibold uppercase truncate max-w-[85px]">
                                                                        {surah.englishName}
                                                                    </span>
                                                                    <span className="text-zinc-700 text-[8px] font-sans">•</span>
                                                                    {/* Verses Count */}
                                                                    <span className="text-[8px] font-bold text-zinc-500 font-mono">
                                                                        {formatNumber(surah.numberOfAyahs)} آية
                                                                    </span>
                                                                    <span className="text-zinc-700 text-[8px] font-sans">•</span>
                                                                    {/* Meccan or Medinan badge */}
                                                                    <span className={`inline-flex items-center gap-1 text-[8px] font-black px-2 py-0.5 rounded-md ${
                                                                        surah.revelationType === 'Meccan' 
                                                                            ? 'bg-amber-500/10 text-amber-500 border border-amber-500/10 shadow-[0_0_10px_rgba(245,158,11,0.05)]' 
                                                                            : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/10 shadow-[0_0_10px_rgba(16,185,129,0.05)]'
                                                                    }`}>
                                                                        <span className={`w-1 h-1 rounded-full ${surah.revelationType === 'Meccan' ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                                                                        {surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                            
                                                            {/* Left Side: Starting Page & Navigation Arrow */}
                                                            <div className="flex items-center gap-2 shrink-0">
                                                                {/* Sleek luxury page tag */}
                                                                <div className="bg-white/5 border border-white/10 group-hover:border-amber-500/30 rounded-xl px-2.5 py-1.5 flex flex-col items-center justify-center min-w-[50px] transition-colors">
                                                                    <span className="text-[7px] text-zinc-500 font-sans font-bold leading-none mb-0.5">الصفحة</span>
                                                                    <span className="text-xs font-black text-emerald-400 font-mono leading-none">
                                                                        {formatNumber(SURAH_START_PAGES[surah.number] || 1)}
                                                                    </span>
                                                                </div>
                                                                {/* Sleek navigation arrow */}
                                                                <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 group-hover:border-amber-500/20 flex items-center justify-center text-zinc-500 group-hover:text-amber-400 group-hover:bg-amber-500/5 group-hover:-translate-x-0.5 transition-all duration-300">
                                                                    <ChevronLeft className="w-4 h-4" />
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </motion.button>
                                                );
                                            })}
                                            {filteredSurahs.length === 0 && (
                                                <div className="text-center py-12 text-zinc-500 text-sm font-bold flex flex-col items-center gap-3">
                                                    <Search size={32} className="opacity-20 animate-bounce" />
                                                    <span>عذراً، لم نجد نتائج مطابقة لمصطلح البحث</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    /* The 30 Juz' (Parts) selection Grid */
                                    <div className="grid grid-cols-1 gap-3 pb-12 animate-fade-in">
                                        {JUZ_LIST.map((juz) => (
                                            <motion.button
                                                initial={{ opacity: 0, y: 10 }}
                                                whileInView={{ opacity: 1, y: 0 }}
                                                viewport={{ once: true }}
                                                key={juz.number}
                                                onClick={() => {
                                                    if ('vibrate' in navigator) navigator.vibrate(10);
                                                    setSelectedPage(juz.page);
                                                    setReaderOpen(true);
                                                }}
                                                className="w-full p-4 border border-white/30 dark:border-white/[0.08] bg-white/10 dark:bg-black/25 backdrop-blur-[35px] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.3),_inset_0_4px_12px_rgba(255,255,255,0.15)] hover:border-amber-500/25 rounded-[22px] flex items-center justify-between transition-all duration-300 group active:scale-[0.98] text-right relative overflow-hidden cursor-pointer"
                                            >
                                                {/* Specular reflections inside */}
                                                <div className="absolute top-1 left-4 right-4 h-[25%] bg-gradient-to-b from-white/15 to-transparent rounded-full opacity-50 pointer-events-none z-10 blur-[1px]" />

                                                {/* Ambient fluid glow of emerald */}
                                                <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none rounded-[22px]">
                                                    <div className="absolute -right-10 -top-10 w-28 h-28 bg-gradient-to-br from-emerald-500/10 to-teal-500/5 blur-3xl opacity-[0.12] group-hover:opacity-[0.25] transition-opacity duration-500" />
                                                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.01] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                                                </div>

                                                <div className="relative z-10 flex items-center gap-3.5 w-full">
                                                    {/* Star Index Design */}
                                                    <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
                                                        <div className="absolute inset-0 rounded-full border border-dashed border-zinc-800 group-hover:border-amber-500/30 group-hover:rotate-45 transition-all duration-700" />
                                                        <svg viewBox="0 0 100 100" className="absolute inset-1.5 w-9 h-9 text-zinc-900 fill-current transition-colors duration-300">
                                                            <path d="M 50,0 L 64,14 L 85,15 L 86,36 L 100,50 L 86,64 L 85,85 L 64,86 L 50,100 L 36,86 L 15,85 L 14,64 L 0,50 L 14,36 L 15,15 L 36,14 Z" className="fill-zinc-900 dark:fill-black stroke-zinc-800 dark:stroke-zinc-700 stroke-[4] group-hover:stroke-amber-500/40" />
                                                        </svg>
                                                        <div className="absolute w-6 h-6 rounded-full bg-white/10 dark:bg-black border border-white/[0.08] group-hover:border-amber-500/30 flex items-center justify-center">
                                                            <span className="text-[10px] font-mono font-black text-zinc-400 group-hover:text-amber-400 transition-colors">
                                                                {formatNumber(juz.number)}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-col items-start leading-none gap-1.5 text-right flex-1 min-w-0">
                                                        <h3 className="text-lg font-black font-amiri text-white group-hover:text-amber-300 transition-colors leading-normal">
                                                            {juz.name}
                                                        </h3>
                                                        <span className="text-[9px] font-bold text-zinc-500 font-sans truncate">
                                                            يبدأ بسورة {juz.startSurah}
                                                        </span>
                                                    </div>

                                                    {/* Left Side starting page & arrow */}
                                                    <div className="flex items-center gap-2 shrink-0">
                                                        <div className="bg-white/5 border border-white/10 group-hover:border-amber-500/30 rounded-xl px-2.5 py-1.5 flex flex-col items-center justify-center min-w-[50px] transition-colors">
                                                            <span className="text-[7px] text-zinc-500 font-sans font-bold leading-none mb-0.5">الصفحة</span>
                                                            <span className="text-xs font-black text-emerald-400 font-mono leading-none">
                                                                {formatNumber(juz.page)}
                                                            </span>
                                                        </div>
                                                        <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 group-hover:border-amber-500/20 flex items-center justify-center text-zinc-500 group-hover:text-amber-400 group-hover:bg-amber-500/5 group-hover:-translate-x-0.5 transition-all duration-300">
                                                            <ChevronLeft className="w-4 h-4" />
                                                        </div>
                                                    </div>
                                                </div>
                                            </motion.button>
                                        ))}
                                    </div>
                                )}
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
                                    <div className="text-center py-16 bg-zinc-950 border border-white/[0.05] p-8 rounded-3xl relative overflow-hidden">
                                        <div className="absolute inset-0 z-0 bg-white/[0.01] backdrop-blur-[15px]" />
                                        <div className="relative z-10">
                                            <Heart className="w-10 h-10 text-zinc-600 mx-auto mb-3" strokeWidth={1.5} />
                                            <h3 className="text-lg font-black text-zinc-400 mb-1 font-amiri">المحفوظات فارغة</h3>
                                            <p className="text-[9px] text-zinc-500 uppercase tracking-wider font-sans">احفظ الآيات الكريمة للعودة إليها سريعاً</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 gap-3 pb-12">
                                        {userData.bookmarks.map((b, i) => (
                                            <motion.button 
                                                key={`bookmark-${b.surah}-${b.ayah}`}
                                                whileHover={{ scale: 1.01, translateY: -2 }}
                                                whileTap={{ scale: 0.99 }}
                                                onClick={() => {
                                                    setSelectedSurahForMode(b.surah);
                                                    setSelectedPage(SURAH_START_PAGES[b.surah]);
                                                    setReaderOpen(true);
                                                }}
                                                className="bg-gradient-to-l from-zinc-950 via-zinc-900 to-zinc-950 border border-white/[0.05] hover:border-rose-500/30 p-5 rounded-2xl flex items-center justify-between text-right relative overflow-hidden group shadow-md transition-all cursor-pointer"
                                            >
                                                <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none rounded-2xl">
                                                    <div className="absolute -right-4 -top-4 w-20 h-20 bg-rose-500/5 blur-xl group-hover:bg-rose-500/10 transition-colors" />
                                                </div>

                                                <div className="relative z-10 flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 group-hover:scale-105 transition-transform">
                                                        <Heart className="w-4 h-4 fill-current" />
                                                    </div>
                                                    <div className="flex flex-col items-start leading-none gap-1.5">
                                                        <span className="text-[9px] text-zinc-500 font-black">سورة {surahs.find(s => s.number === b.surah)?.name || '...'}</span>
                                                        <span className="text-sm font-black text-white">الآية رقم {formatNumber(b.ayah)}</span>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2 relative z-10">
                                                    <span className="text-[9px] font-black text-rose-400 bg-rose-500/10 px-2 py-1 rounded-md font-mono">قراءة</span>
                                                    <ChevronLeft className="w-4 h-4 text-zinc-500 group-hover:text-rose-400 transition-colors shrink-0" />
                                                </div>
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
                                    <div className="text-center py-16 bg-zinc-950 p-8 rounded-3xl border border-white/[0.05]">
                                        <Activity className="w-10 h-10 text-zinc-600 mx-auto mb-3 animate-pulse" strokeWidth={1.5} />
                                        <h3 className="text-lg font-black text-zinc-400 mb-1 font-amiri">سجل التلاوة فارغ</h3>
                                        <p className="text-[9px] text-zinc-500 uppercase tracking-wider font-sans">سيتم تدوين السجل المبارك عند بدء القراءة والتدبر</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 gap-3 pb-12">
                                        {userData.history.slice(0, 15).map((h) => (
                                            <div 
                                                key={`${h.id}-${h.timestamp}`}
                                                className="bg-gradient-to-l from-zinc-950 via-zinc-900 to-zinc-950 border border-white/[0.04] p-5 rounded-2xl flex items-center justify-between shadow-sm text-right"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                                                        <Activity className="w-4 h-4" />
                                                    </div>
                                                    <div className="flex flex-col items-start leading-none gap-1.5">
                                                        <span className="text-[9px] text-zinc-500 font-black">{h.target}</span>
                                                        <span className="text-xs font-bold text-white/90">{h.detail}</span>
                                                    </div>
                                                </div>
                                                <span className="text-[8px] font-mono text-zinc-500 whitespace-nowrap shrink-0">{formatNumber(new Date(h.timestamp).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }))}</span>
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
                    <div className="w-1.5 h-6 bg-zinc-800 rounded-full mx-auto mb-6" />
                    <p className="text-[8px] font-black text-zinc-500 uppercase tracking-[0.4em]">آجر المطور والسامعين والمشاهدين • الإصدار {formatNumber('3.2')}</p>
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
