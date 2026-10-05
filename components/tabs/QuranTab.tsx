import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
    getSurahList, 
    getSurahAudioUrl
} from '../../services/quranService';
import useLocalStorage from '../../hooks/useLocalStorage';
import { SURAH_START_PAGES } from '../../constants';
import { matchesSurahQuery } from '../../utils/arabicUtils';
import { AppSearchBar } from '../ui/AppSearchBar';
import type { 
    SurahSummary, 
    QuranUserData, 
    Settings,
    Tab,
    Profile
} from '../../types';
import { useNumberFormatter, toArabicNumerals } from '../../translations';
import { 
    Search, ChevronLeft, ChevronRight, Play, Pause, X, List, 
    Headphones, Target, Share2, Heart, Sparkles, Activity, 
    BookOpen, Sparkle, ChevronDown, Clock, Trophy, Library,
    Moon, Flame, Bookmark, ShieldCheck, Zap, Volume2, VolumeX,
    Compass, ArrowUpRight, CheckCircle2, Award, Hash, Copy, Check,
    Filter, Star
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { UnifiedHeader } from '../ui/UnifiedHeader';
import BackButton from '../ui/BackButton';
import DailyQuranChallenge from '../quran/DailyQuranChallenge';
import QuranLibrary from '../quran/QuranLibrary';
import MushafView from './MushafView';
import AyahByAyahView from './AyahByAyahView';
import ArafahSection from './ArafahSection';
import { logActivity } from '../../services/activityService';
import { useBackButton } from '../../hooks/useBackButton';
import { M3ExpressiveIcon, type M3ShapeKey } from '../ui/m3/M3ExpressiveIcon';
import { M3_SPRINGS } from '../../utils/m3Motion';
import { NobleQuranIcon } from '../icons/IslamicIcons';
import CardShareModal from '../share/CardShareModal';

interface QuranTabProps {
    onBack?: () => void;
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

// Inspired Quranic Daily Ayahs
const DAILY_AYAHS = [
    { verse: "إِنَّ هَٰذَا الْقُرْآنَ يَهْدِي لِلَّتِي هِيَ أَقْوَمُ", surah: "الإسراء", num: 9, page: 282, tafsir: "القرآن يرشد ويهدي للتي هي أحسن وأعدل في العقائد والأعمال والأخلاق." },
    { verse: "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ", surah: "الرعد", num: 28, page: 252, tafsir: "بسكون القلوب إلى محبة الله وحمده ورجائه وزوال الهموم والأحزان." },
    { verse: "وَنُنَزِّلُ مِنَ الْقُرْآنِ مَا هُوَ شِفَاءٌ وَرَحْمَةٌ لِّلْمُؤْمِنِينَ", surah: "الإسراء", num: 82, page: 290, tafsir: "شفاء لأسقام القلوب وشبهاتها وشفاء لأمراض الأبدان ورحمة لمن آمن به." },
    { verse: "وَاللَّهُ يَعْلَمُ مَا فِي قُلُوبِكُمْ", surah: "الأحزاب", num: 51, page: 425, tafsir: "مطلع على السرائر والنيات ويجازي كل عامل بنيته الصادقة." },
    { verse: "إِنَّ مَعَ الْعُسْرِ يُسْرًا", surah: "الشرح", num: 6, page: 596, tafsir: "بشارة عظيمة بأن كل ضيق وشدة يعقبها فرج قريب وتيسير مبارك." },
    { verse: "وَقُل رَّبِّ زِدْنِي عِلْمًا", surah: "طه", num: 114, page: 320, tafsir: "طلب الاستزادة من العلم النافع المقرب إلى رضوان الله وجنته." }
];

export const QuranTab: React.FC<QuranTabProps> = ({ 
    onBack,
    setTabBarVisible, 
    targetSurph, 
    targetSurah, 
    onClearTarget, 
    settings, 
    setSettings, 
    profile, 
    setProfile, 
    onNavigate 
}) => {
    const [surahs, setSurahs] = useState<SurahSummary[]>([]);
    const formatNumber = useNumberFormatter(settings);
    const isEnglish = settings?.language === 'en';
    const [loading, setLoading] = useState(true);
    const [readerOpen, setReaderOpen] = useState(false);
    const [selectedPage, setSelectedPage] = useState(1);
    const [selectedSurahForMode, setSelectedSurahForMode] = useState<number | null>(null);
    const [isModeModalOpen, setIsModeModalOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeTabSub, setActiveTabSub] = useState<'surahs' | 'juz' | 'audio' | 'bookmarks' | 'history'>('surahs');
    const [surahFilter, setSurahFilter] = useState<'all' | 'meccan' | 'medinan' | 'featured'>('all');
    const [copiedVerse, setCopiedVerse] = useState(false);
    const [isCardShareOpen, setIsCardShareOpen] = useState(false);

    // Direct Jump to Page input
    const [jumpPageInput, setJumpPageInput] = useState('');

    // Additional Modal States
    const [isLibraryOpen, setIsLibraryOpen] = useState(false);
    const [isChallengeOpen, setIsChallengeOpen] = useState(false);

    // Random Ayah of the day state
    const todayAyah = useMemo(() => {
        const dayIdx = new Date().getDate() % DAILY_AYAHS.length;
        return DAILY_AYAHS[dayIdx];
    }, []);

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

    // Reciters for Integrated Audio Widget
    const WIDGET_RECITERS = useMemo(() => [
        { id: 104, name: "ماهر المعيقلي", server: "https://server12.mp3quran.net/maher/", letter: "م" },
        { id: 111, name: "مشاري العفاسي", server: "https://server8.mp3quran.net/afs/", letter: "ع" },
        { id: 54, name: "عبد الباسط عبد الصمد", server: "https://server7.mp3quran.net/basit/", letter: "ب" },
        { id: 121, name: "ياسر الدوسري", server: "https://server11.mp3quran.net/yasser/", letter: "د" },
        { id: 28, name: "سعد الغامدي", server: "https://server7.mp3quran.net/s_gmd/", letter: "غ" },
        { id: 96, name: "محمد صديق المنشاوي", server: "https://server10.mp3quran.net/minsh/", letter: "م" },
        { id: 84, name: "محمود خليل الحصري", server: "https://server13.mp3quran.net/hssrs/", letter: "ح" }
    ], []);

    const [widgetReciter, setWidgetReciter] = useState(WIDGET_RECITERS[0]);
    const [widgetSurah, setWidgetSurah] = useState(1);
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
    }, [widgetReciter, widgetSurah]);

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
    }, [isWidgetPlaying]);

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

    useBackButton('quran-tab-reader', true, () => {
        if (isModeModalOpen) {
            setIsModeModalOpen(false);
            return true;
        }
        if (isLibraryOpen) {
            setIsLibraryOpen(false);
            return true;
        }
        if (isChallengeOpen) {
            setIsChallengeOpen(false);
            return true;
        }
        if (isStatsOpen) {
            setIsStatsOpen(false);
            return true;
        }
        if (isKhatmahOpen) {
            setIsKhatmahOpen(false);
            return true;
        }
        if (isArafahOpen) {
            setIsArafahOpen(false);
            return true;
        }
        if (readerOpen) {
            setReaderOpen(false);
            return true;
        }
        if (activeTabSub !== 'surahs') {
            setActiveTabSub('surahs');
            return true;
        }
        if (onBack) {
            onBack();
            return true;
        }
        return false;
    }, 11);

    useEffect(() => {
        setTabBarVisible(!readerOpen);
        return () => setTabBarVisible(true);
    }, [readerOpen, setTabBarVisible]);

    useEffect(() => {
        getSurahList().then(list => { 
            setSurahs(list); 
            setLoading(false); 
        });
    }, []);

    useEffect(() => {
        if (activeSurahTarget) {
            const page = SURAH_START_PAGES[activeSurahTarget];
            setSelectedPage(page || 1);
            setSelectedSurahForMode(activeSurahTarget);
            setReaderOpen(true);
            onClearTarget?.();
        }
    }, [activeSurahTarget, onClearTarget]);

    useEffect(() => {
        const handleOpenSurahEvent = (e: any) => {
            const num = e.detail?.surahNumber || (typeof e.detail === 'number' ? e.detail : null);
            if (num) {
                const page = SURAH_START_PAGES[num] || 1;
                setSelectedPage(page);
                setSelectedSurahForMode(num);
                setReaderOpen(true);
            }
        };
        window.addEventListener('open-surah', handleOpenSurahEvent as EventListener);
        return () => window.removeEventListener('open-surah', handleOpenSurahEvent as EventListener);
    }, []);

    const filteredSurahs = useMemo(() => {
        let result = surahs;
        if (surahFilter === 'meccan') {
            result = result.filter(s => s.revelationType === 'Meccan');
        } else if (surahFilter === 'medinan') {
            result = result.filter(s => s.revelationType === 'Medinan');
        } else if (surahFilter === 'featured') {
            result = result.filter(s => [1, 18, 36, 55, 56, 67, 112, 113, 114].includes(s.number));
        }

        if (!searchQuery.trim()) return result;

        const cleanQuery = searchQuery.trim();
        return result.filter(s => 
            matchesSurahQuery(s, cleanQuery) ||
            (SURAH_START_PAGES[s.number] && SURAH_START_PAGES[s.number].toString().includes(cleanQuery))
        );
    }, [surahs, searchQuery, surahFilter]);

    const handleSurahClick = (surahNumber: number) => {
        if ('vibrate' in navigator) navigator.vibrate(10);
        setSelectedSurahForMode(surahNumber);
        setSelectedPage(SURAH_START_PAGES[surahNumber]);
        setIsModeModalOpen(true);
    };

    const handleJumpPage = (e: React.FormEvent) => {
        e.preventDefault();
        const p = parseInt(jumpPageInput);
        if (p >= 1 && p <= 604) {
            if ('vibrate' in navigator) navigator.vibrate(10);
            setSelectedPage(p);
            setReaderOpen(true);
            setJumpPageInput('');
        }
    };

    const startReading = (mode: 'mushaf' | 'ayah') => {
        if ('vibrate' in navigator) navigator.vibrate(10);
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

    const orbitPercent = useMemo(() => {
        const currentKhatmahPage = userData.khatmah.lastRead ? SURAH_START_PAGES[userData.khatmah.lastRead.surah] : 1;
        return Math.min(100, Math.round((currentKhatmahPage / 604) * 100));
    }, [userData.khatmah.lastRead]);

    const playSurahAudioDirectly = (surahNum: number, e: React.MouseEvent) => {
        e.stopPropagation();
        if ('vibrate' in navigator) navigator.vibrate(10);
        setWidgetSurah(surahNum);
        setIsWidgetPlaying(true);
    };

    // M3 Expressive Shapes list for surahs
    const M3_SHAPES_POOL: M3ShapeKey[] = ['clover', 'arch', 'scallop8', 'pebble', 'sparkle', 'flower5', 'scallop12', 'star6'];

    return (
        <div 
            id="quran-tab-root" 
            className="flex flex-col min-h-screen h-full overflow-y-auto custom-scroll w-full bg-[#f8fafd] dark:bg-[#131314] text-[#1f1f1f] dark:text-[#e3e3e3] relative overflow-hidden font-sans select-none transition-colors" 
            dir={isEnglish ? 'ltr' : 'rtl'}
        >
            {/* Pure M3 Atmospheric Light Aura - Emerald & Deep Cyan (Zero Gold) */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 dark:bg-emerald-500/15 blur-[120px] pointer-events-none rounded-full" />
            <div className="absolute top-1/3 left-0 w-80 h-80 bg-teal-500/10 dark:bg-teal-500/15 blur-[120px] pointer-events-none rounded-full" />

            <div className="pb-36 px-3.5 sm:px-5 relative z-10 max-w-2xl mx-auto w-full space-y-3.5 pt-2">
                
                {/* 🌟 1. MATERIAL DESIGN 3 TOP APP BAR (EMERALD & MINT - NO GOLD) */}
                <header className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 pb-1">
                    <div className="flex items-center gap-3">
                        <M3ExpressiveIcon
                            icon={<NobleQuranIcon className="w-6 h-6" size={26} />}
                            shape="arch"
                            size={48}
                            fillColor="#a7f3d0"
                            iconColor="#065f46"
                        />
                        <div>
                            <h1 className="text-xl sm:text-2xl font-black text-[#1f1f1f] dark:text-[#e3e3e3] leading-tight font-sans tracking-tight">
                                {isEnglish ? 'Holy Quran' : 'القرآن الكريم'}
                            </h1>
                            <p className="text-xs text-[#006c4c] dark:text-[#6cdba3] font-bold mt-0.5 leading-snug">
                                {isEnglish ? 'Recitations, mushaf reading & daily reflections' : 'مصحف المدينة النبوية • تلاوات خاشعة وتدبر'}
                            </p>
                        </div>
                    </div>

                    {/* Secondary Navigation Chips in Header */}
                    <div className="flex items-center gap-1.5 self-start sm:self-center font-sans">
                        <button
                            onClick={() => setIsChallengeOpen(true)}
                            className="h-8 px-3 rounded-full bg-[#d0e8d7] dark:bg-[#005238] text-[#002114] dark:text-[#88f9be] text-xs font-bold flex items-center gap-1.5 border border-emerald-600/20 active:scale-95 transition-all cursor-pointer shadow-2xs hover:brightness-105"
                        >
                            <Trophy className="w-3.5 h-3.5" />
                            <span>{isEnglish ? 'Challenge' : 'تحدي القراءة'}</span>
                        </button>
                        <button
                            onClick={() => setIsLibraryOpen(true)}
                            className="h-8 px-3 rounded-full bg-[#f0f4f9] dark:bg-[#1e1f24] hover:bg-[#e8edf5] dark:hover:bg-[#282a33] border border-slate-200/60 dark:border-white/[0.08] text-[#444746] dark:text-[#c4c7c5] text-xs font-bold flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer shadow-2xs"
                        >
                            <Library className="w-3.5 h-3.5 text-[#006c4c] dark:text-[#6cdba3]" />
                            <span>{isEnglish ? 'Sciences' : 'علوم القرآن'}</span>
                        </button>
                    </div>
                </header>

                {/* 🎴 2. M3 EXPRESSIVE HERO CARD: RESUME RECITATION (NO GOLD) */}
                {(() => {
                    const effectiveLastPage = profile.lastReadPage || (userData.khatmah.lastRead ? SURAH_START_PAGES[userData.khatmah.lastRead.surah] : null);
                    const effectiveLastSurahNum = profile.lastReadSurah || userData.khatmah.lastRead?.surah || 1;
                    const effectiveSurahName = surahs.find(s => s.number === effectiveLastSurahNum)?.name || 'الفاتحة';
                    const progressPercent = effectiveLastPage ? Math.min(100, Math.round((effectiveLastPage / 604) * 100)) : orbitPercent;

                    return (
                        <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={M3_SPRINGS.expressiveSpatial}
                            className="w-full bg-gradient-to-br from-[#e8f5e9]/90 via-[#f0f9f4]/80 to-[#e0f2f1]/90 dark:from-[#0f241c] dark:via-[#132c23] dark:to-[#0a1f18] border border-emerald-500/20 dark:border-emerald-500/25 rounded-[32px] p-5 sm:p-6 text-start shadow-sm relative overflow-hidden backdrop-blur-md"
                        >
                            {/* Inner Radial Ambient Glow */}
                            <div className="absolute -top-12 -end-12 w-40 h-40 bg-emerald-400/20 dark:bg-emerald-400/10 rounded-full blur-2xl pointer-events-none" />

                            <div className="flex justify-between items-center mb-3.5 relative z-10">
                                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 dark:bg-emerald-500/20 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 font-sans shadow-2xs">
                                    <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                    <span className="text-[11px] font-bold">
                                        {effectiveLastPage ? (isEnglish ? "Resume Recitation" : "متابعة التلاوة بالمصحف الشريف") : (isEnglish ? "Start Reciting" : "ابدأ تلاوة كتاب الله")}
                                    </span>
                                </div>
                                {effectiveLastPage && (
                                    <span className="text-[11px] font-mono text-[#006c4c] dark:text-[#88f9be] font-bold px-2 py-0.5 rounded-full bg-white/60 dark:bg-black/30 border border-emerald-500/20">
                                        صفحة {formatNumber(effectiveLastPage)} من ٦٠٤
                                    </span>
                                )}
                            </div>

                            {effectiveLastPage ? (
                                <div className="space-y-3.5 relative z-10">
                                    <div className="flex justify-between items-center">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-emerald-600 dark:text-emerald-400 text-sm font-bold">۞</span>
                                                <h2 className="text-2xl sm:text-3xl font-black font-amiri text-[#1f1f1f] dark:text-[#e3e3e3]">
                                                    سورة {effectiveSurahName}
                                                </h2>
                                            </div>
                                            <p className="text-xs text-[#444746] dark:text-[#a8b0a9] font-sans mt-0.5">
                                                مصحف المدينة النبوية الشريف • الصفحة {formatNumber(effectiveLastPage)}
                                            </p>
                                        </div>

                                        {/* Circular Progress Ring in Emerald */}
                                        <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
                                            <svg className="w-full h-full transform -rotate-90">
                                                <circle cx="28" cy="28" r="23" className="text-emerald-500/15 dark:text-emerald-500/20" strokeWidth="3.5" fill="transparent" stroke="currentColor" />
                                                <circle 
                                                    cx="28" 
                                                    cy="28" 
                                                    r="23" 
                                                    className="text-emerald-600 dark:text-[#6cdba3]" 
                                                    strokeWidth="3.5" 
                                                    fill="transparent" 
                                                    stroke="currentColor" 
                                                    strokeDasharray={2 * Math.PI * 23}
                                                    strokeDashoffset={(2 * Math.PI * 23) - (progressPercent / 100) * (2 * Math.PI * 23)}
                                                    strokeLinecap="round"
                                                />
                                            </svg>
                                            <span className="absolute text-[11px] font-black text-emerald-800 dark:text-[#88f9be] font-mono">{formatNumber(progressPercent)}%</span>
                                        </div>
                                    </div>

                                    {/* Action Buttons Row */}
                                    <div className="flex flex-col sm:flex-row items-center gap-2 pt-1">
                                        <motion.button 
                                            whileTap={{ scale: 0.98 }}
                                            onClick={() => { 
                                                setSelectedPage(effectiveLastPage); 
                                                setSettings(s => ({ ...s, readingMode: 'mushaf' }));
                                                setReaderOpen(true); 
                                            }}
                                            className="w-full sm:flex-1 h-12 bg-[#006c4c] dark:bg-[#6cdba3] hover:bg-[#00573d] dark:hover:bg-[#52c98e] text-white dark:text-[#002114] font-extrabold text-xs sm:text-sm rounded-full shadow-sm flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-98"
                                        >
                                            <BookOpen size={16} />
                                            <span>متابعة القراءة من صفحة {formatNumber(effectiveLastPage)}</span>
                                            <ChevronLeft size={16} className={isEnglish ? 'rotate-180' : ''} />
                                        </motion.button>

                                        <button 
                                            onClick={() => {
                                                setSelectedPage(effectiveLastPage);
                                                setSelectedSurahForMode(effectiveLastSurahNum);
                                                setSettings(s => ({ ...s, readingMode: 'ayah' }));
                                                setReaderOpen(true);
                                            }}
                                            className="w-full sm:w-auto h-12 px-4 rounded-full bg-white/70 dark:bg-black/30 hover:bg-white dark:hover:bg-black/50 text-[#006c4c] dark:text-[#88f9be] border border-emerald-500/30 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-98 shadow-2xs"
                                        >
                                            <List size={15} />
                                            <span>آية بآية وتفسير</span>
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-3.5 text-center py-2 relative z-10">
                                    <p className="font-amiri text-base sm:text-lg text-[#004d35] dark:text-[#c4eed0] font-bold leading-relaxed">
                                        « اقْرَءُوا الْقُرْآنَ فَإِنَّهُ يَأْتِي يَوْمَ الْقِيَامَةِ شَفِيعًا لِأَصْحَابِهِ »
                                    </p>
                                    <motion.button 
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => { 
                                            setSelectedPage(1); 
                                            setSettings(s => ({ ...s, readingMode: 'mushaf' }));
                                            setReaderOpen(true); 
                                        }}
                                        className="w-full h-11 bg-[#006c4c] dark:bg-[#6cdba3] text-white dark:text-[#002114] font-bold text-xs sm:text-sm rounded-full shadow-sm flex items-center justify-center gap-2 cursor-pointer transition-all"
                                    >
                                        <BookOpen size={16} />
                                        <span>بدء القراءة من سورة الفاتحة</span>
                                        <ChevronLeft size={16} className={isEnglish ? 'rotate-180' : ''} />
                                    </motion.button>
                                </div>
                            )}
                        </motion.div>
                    );
                })()}

                {/* 📖 3. INSPIRED AYAH OF THE DAY (M3 TONAL CARD - NO GOLD) */}
                <div className="bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.06] rounded-[26px] p-4 sm:p-5 flex flex-col gap-2.5 shadow-2xs">
                    <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-[#006c4c] dark:text-[#6cdba3] flex items-center gap-1.5 font-sans">
                            <Sparkles size={13} className="text-emerald-600 dark:text-emerald-400" />
                            <span>{isEnglish ? "Verse of the Day" : "آية اليوم المباركة وتدبرها"}</span>
                        </span>

                        <div className="flex items-center gap-1">
                            {/* Share as Card */}
                            <button
                                onClick={() => setIsCardShareOpen(true)}
                                className="h-7 px-2.5 rounded-full bg-white dark:bg-black/30 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-[#006c4c] dark:text-[#88f9be] text-[10.5px] font-bold flex items-center gap-1 border border-emerald-500/20 transition-all cursor-pointer"
                                title="مشاركة كبطاقة مصممة"
                            >
                                <Share2 size={12} />
                                <span className="hidden sm:inline">تصميم بطاقة</span>
                            </button>

                            {/* Copy button */}
                            <button 
                                onClick={() => {
                                    navigator.clipboard?.writeText(`« ${todayAyah.verse} » [سورة ${todayAyah.surah} • آية ${todayAyah.num}]`);
                                    setCopiedVerse(true);
                                    setTimeout(() => setCopiedVerse(false), 2000);
                                }}
                                className="h-7 px-2.5 rounded-full bg-white dark:bg-black/30 hover:bg-slate-100 dark:hover:bg-white/10 text-[#444746] dark:text-[#c4c7c5] text-[10.5px] font-bold flex items-center gap-1 border border-slate-200/60 dark:border-white/10 transition-colors cursor-pointer"
                            >
                                {copiedVerse ? <Check size={12} className="text-emerald-600 dark:text-emerald-400" /> : <Copy size={12} />}
                                <span>{copiedVerse ? (isEnglish ? "Copied" : "تم النسخ") : (isEnglish ? "Copy" : "نسخ")}</span>
                            </button>
                        </div>
                    </div>

                    <div className="py-2 text-center">
                        <p className="font-amiri text-lg sm:text-xl font-bold text-[#1f1f1f] dark:text-[#e3e3e3] leading-loose px-1">
                            « {todayAyah.verse} »
                        </p>
                        {todayAyah.tafsir && (
                            <p className="text-xs text-[#525754] dark:text-[#9ea49f] mt-1.5 leading-relaxed font-sans max-w-lg mx-auto">
                                💡 {todayAyah.tafsir}
                            </p>
                        )}
                    </div>

                    <div className="flex justify-between items-center text-xs text-[#525754] dark:text-[#9ea49f] font-sans pt-2 border-t border-slate-200/60 dark:border-white/[0.06]">
                        <span className="font-medium">{isEnglish ? `Surah ${todayAyah.surah} • Ayah ${todayAyah.num}` : `سورة ${todayAyah.surah} • الآية ${formatNumber(todayAyah.num)}`}</span>
                        <button 
                            onClick={() => {
                                setSelectedPage(todayAyah.page);
                                setReaderOpen(true);
                            }}
                            className="text-[#006c4c] dark:text-[#6cdba3] font-bold hover:underline flex items-center gap-0.5 cursor-pointer"
                        >
                            <span>{isEnglish ? `Page ${todayAyah.page}` : `فتح بالمصحف (صـ ${formatNumber(todayAyah.page)})`}</span>
                            <ArrowUpRight size={13} />
                        </button>
                    </div>
                </div>

                {/* 🎛️ 4. M3 EXPRESSIVE SEGMENTED BUTTON BAR (EMERALD/SLATE - NO GOLD) */}
                <div className="flex items-center gap-1 p-1 bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.06] rounded-[24px] font-sans text-xs font-bold overflow-x-auto no-scrollbar shadow-2xs">
                    {[
                        { id: 'surahs', label: isEnglish ? 'Surahs' : 'السور (١١٤)', icon: List },
                        { id: 'juz', label: isEnglish ? 'Juz' : 'الأجزاء (٣٠)', icon: BookOpen },
                        { id: 'audio', label: isEnglish ? 'Reciters' : 'صوتيات القرآن', icon: Headphones },
                        { id: 'bookmarks', label: isEnglish ? 'Bookmarks' : 'الفواصل', icon: Bookmark },
                        { id: 'history', label: isEnglish ? 'History' : 'سجل التلاوة', icon: Clock }
                    ].map(tab => {
                        const isActive = activeTabSub === tab.id;
                        return (
                            <button 
                                key={tab.id}
                                onClick={() => {
                                    if ('vibrate' in navigator) navigator.vibrate(5);
                                    setActiveTabSub(tab.id as any);
                                }}
                                className={`flex-1 min-w-[65px] py-2 px-2.5 rounded-[18px] flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap select-none relative ${
                                    isActive 
                                        ? 'bg-[#006c4c] dark:bg-[#6cdba3] text-white dark:text-[#002114] font-black shadow-xs' 
                                        : 'text-[#444746] dark:text-[#c4c7c5] hover:text-[#1f1f1f] dark:hover:text-white'
                                }`}
                            >
                                <tab.icon size={13} />
                                <span>{tab.label}</span>
                            </button>
                        );
                    })}
                </div>

                {/* 📜 TAB 1: SURAHS INDEX (M3 EXPRESSIVE) */}
                {activeTabSub === 'surahs' && (
                    <div className="space-y-3 font-sans">
                        {/* Search & Direct Page Jump Row */}
                        <div className="flex items-center gap-1.5">
                            <div className="flex-1 min-w-0">
                                <AppSearchBar 
                                    value={searchQuery}
                                    onChange={setSearchQuery}
                                    placeholder={isEnglish ? "Search surah name or number..." : "ابحث عن اسم السورة أو رقم الصفحة..."}
                                />
                            </div>
                            <form onSubmit={handleJumpPage} className="flex gap-1 shrink-0 items-center">
                                <input 
                                    type="number"
                                    min="1"
                                    max="604"
                                    value={jumpPageInput}
                                    onChange={(e) => setJumpPageInput(e.target.value)}
                                    placeholder="صـ"
                                    className="w-14 h-11 text-center bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.08] focus:border-emerald-600 rounded-[20px] outline-hidden text-xs text-[#1f1f1f] dark:text-[#e3e3e3] placeholder-slate-400 font-bold font-mono"
                                />
                                <button 
                                    type="submit"
                                    disabled={!jumpPageInput}
                                    className="px-3 h-11 bg-[#006c4c] dark:bg-[#6cdba3] text-white dark:text-[#002114] font-bold text-xs rounded-[20px] disabled:opacity-40 transition-colors shrink-0 flex items-center justify-center cursor-pointer shadow-2xs hover:brightness-105"
                                    title="انتقال للصفحة"
                                >
                                    <ArrowUpRight size={14} />
                                </button>
                            </form>
                        </div>

                        {/* Category Filter Chips */}
                        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                            {[
                                { id: 'all', label: isEnglish ? 'All (114)' : 'الكل (١١٤)' },
                                { id: 'featured', label: isEnglish ? '✨ Virtues' : '✨ السور الفاضلة' },
                                { id: 'meccan', label: isEnglish ? '🕋 Meccan' : '🕋 مكية' },
                                { id: 'medinan', label: isEnglish ? '🕌 Medinan' : '🕌 مدنية' }
                            ].map((f) => {
                                const isSelected = surahFilter === f.id;
                                return (
                                    <button
                                        key={f.id}
                                        onClick={() => setSurahFilter(f.id as any)}
                                        className={`px-3.5 py-1.5 rounded-full text-[11.5px] font-bold transition-all cursor-pointer whitespace-nowrap border ${
                                            isSelected 
                                                ? 'bg-[#006c4c] dark:bg-[#6cdba3] border-transparent text-white dark:text-[#002114] shadow-2xs' 
                                                : 'bg-[#f0f4f9] dark:bg-[#1e1f24] border-slate-200/60 dark:border-white/[0.06] text-[#444746] dark:text-[#c4c7c5] hover:text-[#1f1f1f] dark:hover:text-white'
                                        }`}
                                    >
                                        {f.label}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Surahs List with Material 3 Expressive Tiles */}
                        {loading ? (
                            <div className="text-center py-12 text-slate-400 text-xs font-bold">
                                جاري تحميل فهرس القرآن العظيم...
                            </div>
                        ) : (
                            <div className="space-y-2.5 pb-8 font-sans">
                                {filteredSurahs.map((surah, idx) => {
                                    const isMeccan = surah.revelationType === 'Meccan';
                                    const pageNum = SURAH_START_PAGES[surah.number] || 1;
                                    const isFeatured = [1, 18, 36, 55, 56, 67, 112, 113, 114].includes(surah.number);
                                    const shape = M3_SHAPES_POOL[surah.number % M3_SHAPES_POOL.length];

                                    return (
                                        <motion.div
                                            key={surah.number}
                                            whileHover={{ y: -2 }}
                                            transition={M3_SPRINGS.expressiveTouch}
                                            className="w-full bg-[#f0f4f9] dark:bg-[#1e1f24] hover:bg-[#e8edf5] dark:hover:bg-[#282a33] border border-slate-200/60 dark:border-white/[0.06] rounded-[26px] p-3.5 sm:p-4 flex flex-col gap-3 transition-all group shadow-2xs text-start"
                                        >
                                            {/* Main Info Row */}
                                            <div 
                                                className="flex items-center justify-between cursor-pointer"
                                                onClick={() => {
                                                    if ('vibrate' in navigator) navigator.vibrate(10);
                                                    setSelectedPage(pageNum);
                                                    setSelectedSurahForMode(surah.number);
                                                    setSettings(s => ({ ...s, readingMode: 'mushaf' }));
                                                    setReaderOpen(true);
                                                }}
                                            >
                                                <div className="flex items-center gap-3 min-w-0 flex-1">
                                                    {/* Material 3 Expressive Surah Medallion */}
                                                    <M3ExpressiveIcon
                                                        icon={<span className="text-xs font-black font-mono">{formatNumber(surah.number)}</span>}
                                                        shape={shape}
                                                        size={44}
                                                        fillColor={isMeccan ? '#a7f3d0' : '#80deea'}
                                                        iconColor={isMeccan ? '#065f46' : '#004d40'}
                                                    />

                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex items-center gap-2">
                                                            <h3 className="text-lg font-black font-amiri text-[#1f1f1f] dark:text-[#e3e3e3] group-hover:text-[#006c4c] dark:group-hover:text-[#6cdba3] transition-colors leading-tight">
                                                                سورة {surah.name}
                                                            </h3>
                                                            {isFeatured && (
                                                                <span className="text-[9.5px] px-2 py-0.5 rounded-full bg-emerald-500/15 dark:bg-emerald-500/25 text-[#006c4c] dark:text-[#88f9be] font-bold border border-emerald-500/30">
                                                                    فاضلة ✨
                                                                </span>
                                                            )}
                                                        </div>

                                                        <div className="flex items-center gap-2 mt-1 text-[11px] text-[#747775] dark:text-[#8e918f] font-sans flex-wrap">
                                                            <span className="font-serif">{surah.englishName}</span>
                                                            <span>•</span>
                                                            <span>{formatNumber(surah.numberOfAyahs)} آية</span>
                                                            <span>•</span>
                                                            <span className={`px-2 py-0.2 rounded-full text-[10px] font-bold ${
                                                                isMeccan 
                                                                    ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300' 
                                                                    : 'bg-teal-100 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300'
                                                            }`}>
                                                                {isMeccan ? 'مكية 🕋' : 'مدنية 🕌'}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Start Page in Mushaf */}
                                                <div className="bg-white/80 dark:bg-black/30 border border-slate-200/60 dark:border-white/[0.08] px-3 py-1.5 rounded-[16px] text-center shrink-0 shadow-2xs">
                                                    <span className="text-[8px] text-[#747775] dark:text-[#8e918f] block leading-none mb-0.5">الصفحة</span>
                                                    <span className="text-xs font-bold font-mono text-[#006c4c] dark:text-[#88f9be] leading-none">
                                                        {formatNumber(pageNum)}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Quick Action Chips Row */}
                                            <div className="flex items-center justify-between pt-2.5 border-t border-slate-200/50 dark:border-white/[0.06] text-xs font-sans">
                                                <div className="flex items-center gap-2">
                                                    {/* Primary Button: Open Real Mushaf Page */}
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            if ('vibrate' in navigator) navigator.vibrate(10);
                                                            setSelectedPage(pageNum);
                                                            setSelectedSurahForMode(surah.number);
                                                            setSettings(s => ({ ...s, readingMode: 'mushaf' }));
                                                            setReaderOpen(true);
                                                        }}
                                                        className="px-3.5 py-1.5 rounded-full bg-[#006c4c] dark:bg-[#6cdba3] hover:bg-[#005238] dark:hover:bg-[#52c98e] text-white dark:text-[#002114] font-bold text-[11px] flex items-center gap-1.5 shadow-2xs cursor-pointer transition-all active:scale-95"
                                                    >
                                                        <BookOpen size={13} />
                                                        <span>تصفح المصحف (صـ {formatNumber(pageNum)})</span>
                                                    </button>

                                                    {/* Secondary Button: Ayah-by-Ayah */}
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            if ('vibrate' in navigator) navigator.vibrate(10);
                                                            setSelectedPage(pageNum);
                                                            setSelectedSurahForMode(surah.number);
                                                            setSettings(s => ({ ...s, readingMode: 'ayah' }));
                                                            setReaderOpen(true);
                                                        }}
                                                        className="px-3 py-1.5 rounded-full bg-white dark:bg-black/30 hover:bg-slate-100 dark:hover:bg-white/10 text-[#444746] dark:text-[#c4c7c5] border border-slate-200/60 dark:border-white/[0.08] font-bold text-[11px] flex items-center gap-1.5 cursor-pointer transition-all active:scale-95"
                                                    >
                                                        <List size={13} />
                                                        <span>آية بآية</span>
                                                    </button>
                                                </div>

                                                {/* Audio Button */}
                                                <button 
                                                    onClick={(e) => playSurahAudioDirectly(surah.number, e)}
                                                    className="w-8 h-8 rounded-full bg-white dark:bg-black/30 hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-400 dark:hover:text-black border border-slate-200/60 dark:border-white/[0.08] text-[#006c4c] dark:text-[#88f9be] flex items-center justify-center transition-all cursor-pointer shadow-2xs"
                                                    title="استماع للسورة"
                                                >
                                                    <Play size={12} className="ms-0.5 fill-current" />
                                                </button>
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}

                {/* 📑 TAB 2: JUZ LIST (M3 BENTO GRID) */}
                {activeTabSub === 'juz' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pb-8 font-sans">
                        {JUZ_LIST.map((juz) => (
                            <motion.button
                                key={juz.number}
                                whileTap={{ scale: 0.98 }}
                                onClick={() => {
                                    if ('vibrate' in navigator) navigator.vibrate(10);
                                    setSelectedPage(juz.page);
                                    setReaderOpen(true);
                                }}
                                className="w-full p-3.5 bg-[#f0f4f9] dark:bg-[#1e1f24] hover:bg-[#e8edf5] dark:hover:bg-[#282a33] border border-slate-200/60 dark:border-white/[0.06] rounded-[24px] flex items-center justify-between transition-all group cursor-pointer text-start shadow-2xs"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-[16px] bg-[#d0e8d7] dark:bg-[#005238] border border-emerald-500/20 flex items-center justify-center font-bold text-xs text-[#002114] dark:text-[#88f9be] font-mono shadow-2xs">
                                        {formatNumber(juz.number)}
                                    </div>
                                    <div>
                                        <h3 className="text-base font-black font-amiri text-[#1f1f1f] dark:text-[#e3e3e3] group-hover:text-[#006c4c] dark:group-hover:text-[#6cdba3]">
                                            {juz.name}
                                        </h3>
                                        <span className="text-[10px] text-[#747775] dark:text-[#8e918f] font-sans">
                                            يبدأ بسورة {juz.startSurah}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <div className="bg-white/80 dark:bg-black/30 border border-slate-200/60 dark:border-white/[0.08] px-2.5 py-1 rounded-[12px] text-center shadow-2xs">
                                        <span className="text-[8px] text-[#747775] dark:text-[#8e918f] block">الصفحة</span>
                                        <span className="text-xs font-bold font-mono text-[#006c4c] dark:text-[#88f9be]">{formatNumber(juz.page)}</span>
                                    </div>
                                    <ChevronLeft size={16} className={`text-slate-400 group-hover:text-[#006c4c] dark:group-hover:text-[#6cdba3] transition-colors ${isEnglish ? 'rotate-180' : ''}`} />
                                </div>
                            </motion.button>
                        ))}
                    </div>
                )}

                {/* 🎧 TAB 3: AUDIO RECITATIONS (M3 CAPSULE PLAYER - NO GOLD) */}
                {activeTabSub === 'audio' && (
                    <div className="w-full bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.08] rounded-[28px] p-4 sm:p-5 flex flex-col gap-3.5 text-start font-sans mb-8 shadow-xs">
                        <div className="flex justify-between items-center">
                            <div className="flex items-center gap-2.5">
                                <div className="w-10 h-10 rounded-[16px] bg-[#d0e8d7] dark:bg-[#005238] border border-emerald-500/20 flex items-center justify-center text-[#002114] dark:text-[#88f9be] shadow-2xs">
                                    <Headphones size={18} />
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-[#1f1f1f] dark:text-[#e3e3e3]">{isEnglish ? 'Holy Quran Audio Player' : 'المشغل الصوتي للقرآن الكريم'}</h3>
                                    <p className="text-[10px] text-[#747775] dark:text-[#8e918f]">{isEnglish ? 'Choose reciter and surah to listen' : 'اختر القارئ والسورة للاستماع المبارك'}</p>
                                </div>
                            </div>

                            {/* Equalizer Indicator in Emerald */}
                            {isWidgetPlaying && (
                                <div className="flex items-end gap-0.5 h-4 px-2">
                                    {[0.5, 1, 0.4, 0.8, 0.6].map((h, i) => (
                                        <motion.span 
                                            key={i}
                                            animate={{ height: ['20%', '100%', '30%'] }}
                                            transition={{ duration: 0.4 + (i * 0.1), repeat: Infinity, repeatType: "reverse" }}
                                            className="w-0.5 bg-[#006c4c] dark:bg-[#6cdba3] rounded-full"
                                        />
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Reciter Chips */}
                        <div className="flex flex-col gap-1.5">
                            <span className="text-[10px] text-[#747775] dark:text-[#8e918f] font-bold">{isEnglish ? 'Choose Reciter:' : 'اختر القارئ:'}</span>
                            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                                {WIDGET_RECITERS.map((rec) => {
                                    const isSelected = widgetReciter.id === rec.id;
                                    return (
                                        <button 
                                            key={rec.id}
                                            onClick={() => {
                                                if ('vibrate' in navigator) navigator.vibrate(5);
                                                setWidgetReciter(rec);
                                            }}
                                            className={`px-3.5 py-1.5 rounded-full border text-[10.5px] font-bold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                                                isSelected 
                                                    ? 'bg-[#006c4c] dark:bg-[#6cdba3] text-white dark:text-[#002114] border-transparent font-extrabold shadow-2xs' 
                                                    : 'bg-white dark:bg-black/30 border-slate-200/60 dark:border-white/[0.08] text-[#444746] dark:text-[#c4c7c5] hover:text-[#1f1f1f] dark:hover:text-white'
                                            }`}
                                        >
                                            <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[8.5px] font-mono font-bold ${
                                                isSelected ? 'bg-white/20 dark:bg-black/20 text-white dark:text-[#002114]' : 'bg-emerald-500/15 text-[#006c4c] dark:text-[#88f9be]'
                                            }`}>
                                                {rec.letter}
                                            </span>
                                            <span>{rec.name}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Surah Dropdown Selector */}
                        <div className="relative w-full">
                            <select 
                                value={widgetSurah} 
                                onChange={(e) => setWidgetSurah(parseInt(e.target.value))}
                                className="w-full h-11 px-4 text-start ps-9 pe-9 bg-white dark:bg-black/30 border border-slate-200/60 dark:border-white/[0.08] rounded-[20px] outline-hidden focus:border-emerald-600 appearance-none cursor-pointer text-[#1f1f1f] dark:text-[#e3e3e3] text-xs font-bold font-amiri shadow-2xs"
                            >
                                {surahs.map((s) => (
                                    <option key={s.number} value={s.number} className="bg-slate-100 dark:bg-zinc-900 text-slate-900 dark:text-white text-start font-amiri">
                                        سورة {s.name} ({s.revelationType === 'Meccan' ? 'مكية' : 'مدنية'})
                                    </option>
                                ))}
                            </select>
                            <div className="absolute inset-y-0 start-3 flex items-center pointer-events-none text-[#006c4c] dark:text-[#6cdba3]">
                                <BookOpen size={15} />
                            </div>
                            <div className="absolute inset-y-0 end-3 flex items-center pointer-events-none text-slate-400">
                                <ChevronDown size={15} />
                            </div>
                        </div>

                        {/* Progress Bar & Timer */}
                        <div className="flex flex-col gap-1 font-mono">
                            <div 
                                onClick={(e) => {
                                    if (!inlineAudioRef.current || widgetDuration === 0) return;
                                    const rect = e.currentTarget.getBoundingClientRect();
                                    const pos = (e.clientX - rect.left) / rect.width;
                                    inlineAudioRef.current.currentTime = pos * widgetDuration;
                                    setWidgetCurrentTime(pos * widgetDuration);
                                }}
                                className="w-full h-2.5 bg-slate-200/80 dark:bg-white/[0.08] rounded-full overflow-hidden cursor-pointer relative"
                            >
                                <div 
                                    className="bg-[#006c4c] dark:bg-[#6cdba3] h-full rounded-full transition-all duration-100" 
                                    style={{ width: `${(widgetCurrentTime / (widgetDuration || 1)) * 100}%` }} 
                                />
                            </div>
                            <div className="flex justify-between items-center text-[10px] text-[#747775] dark:text-[#8e918f]">
                                <span>{formatTime(widgetCurrentTime)}</span>
                                <span>{formatTime(widgetDuration)}</span>
                            </div>
                        </div>

                        {/* Player Controls */}
                        <div className="flex justify-center items-center gap-4 pt-1">
                            <button 
                                onClick={() => {
                                    if ('vibrate' in navigator) navigator.vibrate(5);
                                    setWidgetSurah(s => Math.max(1, s - 1));
                                }}
                                className="w-10 h-10 rounded-full bg-white dark:bg-black/30 border border-slate-200/60 dark:border-white/[0.08] text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center justify-center cursor-pointer active:scale-95 shadow-2xs"
                            >
                                <ChevronRight size={18} className={isEnglish ? 'rotate-180' : ''} />
                            </button>

                            <motion.button 
                                whileTap={{ scale: 0.95 }}
                                onClick={() => {
                                    if ('vibrate' in navigator) navigator.vibrate(10);
                                    setIsWidgetPlaying(!isWidgetPlaying);
                                }}
                                className="w-13 h-13 rounded-full bg-[#006c4c] dark:bg-[#6cdba3] text-white dark:text-[#002114] flex items-center justify-center shadow-md cursor-pointer font-bold"
                            >
                                {isWidgetPlaying ? <Pause size={20} className="fill-current" /> : <Play size={20} className="fill-current ms-0.5" />}
                            </motion.button>

                            <button 
                                onClick={() => {
                                    if ('vibrate' in navigator) navigator.vibrate(5);
                                    setWidgetSurah(s => Math.min(114, s + 1));
                                }}
                                className="w-10 h-10 rounded-full bg-white dark:bg-black/30 border border-slate-200/60 dark:border-white/[0.08] text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center justify-center cursor-pointer active:scale-95 shadow-2xs"
                            >
                                <ChevronLeft size={18} className={isEnglish ? 'rotate-180' : ''} />
                            </button>
                        </div>
                    </div>
                )}

                {/* 🔖 TAB 4: BOOKMARKS */}
                {activeTabSub === 'bookmarks' && (
                    <div className="space-y-2 pb-8 font-sans">
                        {userData.bookmarks.length === 0 ? (
                            <div className="text-center py-12 bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.06] rounded-[26px] p-6 shadow-2xs">
                                <Bookmark className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                                <p className="text-[#1f1f1f] dark:text-[#e3e3e3] text-sm font-bold font-amiri">المحفوظات فارغة حالياً</p>
                                <p className="text-xs text-[#747775] dark:text-[#8e918f] mt-1">احفظ الآيات الكريمة أثناء القراءة للعودة إليها سريعاً</p>
                            </div>
                        ) : (
                            userData.bookmarks.map((b) => (
                                <motion.button 
                                    key={`bookmark-${b.surah}-${b.ayah}`}
                                    whileTap={{ scale: 0.99 }}
                                    onClick={() => {
                                        setSelectedSurahForMode(b.surah);
                                        setSelectedPage(SURAH_START_PAGES[b.surah]);
                                        setReaderOpen(true);
                                    }}
                                    className="w-full p-3.5 bg-[#f0f4f9] dark:bg-[#1e1f24] hover:bg-[#e8edf5] dark:hover:bg-[#282a33] border border-slate-200/60 dark:border-white/[0.06] rounded-[24px] flex items-center justify-between text-start cursor-pointer shadow-2xs"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-[16px] bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-[#006c4c] dark:text-[#88f9be] shadow-2xs">
                                            <Bookmark size={16} fill="currentColor" />
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-black font-amiri text-[#1f1f1f] dark:text-[#e3e3e3]">سورة {surahs.find(s => s.number === b.surah)?.name || ''}</h4>
                                            <p className="text-xs text-[#747775] dark:text-[#8e918f]">الآية رقم {formatNumber(b.ayah)}</p>
                                        </div>
                                    </div>
                                    <ChevronLeft size={16} className={`text-slate-400 ${isEnglish ? 'rotate-180' : ''}`} />
                                </motion.button>
                            ))
                        )}
                    </div>
                )}

                {/* ⏱️ TAB 5: HISTORY */}
                {activeTabSub === 'history' && (
                    <div className="space-y-2 pb-8 font-sans">
                        {userData.history.length === 0 ? (
                            <div className="text-center py-12 bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.06] rounded-[26px] p-6 shadow-2xs">
                                <Clock className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                                <p className="text-[#1f1f1f] dark:text-[#e3e3e3] text-sm font-bold font-amiri">سجل التلاوة فارغ حالياً</p>
                                <p className="text-xs text-[#747775] dark:text-[#8e918f] mt-1">تسجل جلسات التلاوة والاستماع تلقائياً هنا</p>
                            </div>
                        ) : (
                            userData.history.slice(0, 15).map((h) => (
                                <div key={`${h.id}-${h.timestamp}`} className="p-3.5 bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.06] rounded-[24px] flex items-center justify-between text-start shadow-2xs">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-[16px] bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-[#006c4c] dark:text-[#88f9be] shadow-2xs">
                                            <Activity size={16} />
                                        </div>
                                        <div>
                                            <h4 className="text-xs sm:text-sm font-bold text-[#1f1f1f] dark:text-[#e3e3e3]">{h.target}</h4>
                                            <p className="text-[10px] text-[#747775] dark:text-[#8e918f]">{h.detail}</p>
                                        </div>
                                    </div>
                                    <span className="text-[10px] font-mono text-[#747775] dark:text-[#8e918f]">
                                        {formatNumber(new Date(h.timestamp).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }))}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                )}

            </div>

            {/* Reading Mode Selection Bottom Sheet Modal - M3 Expressive Surfaces */}
            <AnimatePresence>
                {isModeModalOpen && (
                    <div className="fixed inset-0 bg-black/65 backdrop-blur-md z-[300] flex items-end sm:items-center justify-center p-0 sm:p-4 select-none" dir={isEnglish ? 'ltr' : 'rtl'} onClick={() => setIsModeModalOpen(false)}>
                        <motion.div 
                            initial={{ y: "100%", opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: "100%", opacity: 0 }}
                            transition={{ type: "spring", damping: 28, stiffness: 320 }}
                            onClick={e => e.stopPropagation()}
                            className="bg-[#f8fafd] dark:bg-[#181a20] border border-slate-200/80 dark:border-white/[0.08] rounded-t-[32px] sm:rounded-[30px] w-full max-w-md p-5 sm:p-6 flex flex-col gap-4 shadow-[0_24px_64px_rgba(0,0,0,0.5)] relative overflow-hidden text-start"
                        >
                            {/* Top M3 Accent Bar */}
                            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-400 opacity-90 pointer-events-none" />

                            <div className="w-10 h-1.5 bg-slate-300 dark:bg-white/20 rounded-full mx-auto mb-1 sm:hidden shrink-0" />

                            <div className="text-center space-y-1">
                                <h3 className="text-base sm:text-lg font-black font-amiri text-[#1f1f1f] dark:text-[#e3e3e3]">{isEnglish ? 'Select Reading Mode' : 'اختر نمط التلاوة المبارك'}</h3>
                                <p className="text-xs text-[#006c4c] dark:text-[#6cdba3] font-bold font-sans">{isEnglish ? `Surah ${surahs.find(s => s.number === selectedSurahForMode)?.name}` : `سورة ${surahs.find(s => s.number === selectedSurahForMode)?.name}`}</p>
                            </div>

                            <div className="space-y-2.5 font-sans">
                                <button 
                                    onClick={() => startReading('mushaf')}
                                    className="w-full bg-[#f0f4f9] dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.06] hover:bg-[#e8edf5] dark:hover:bg-white/[0.08] p-4 rounded-[22px] flex items-center justify-between transition-all cursor-pointer text-start group active:scale-98 shadow-2xs"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-11 h-11 rounded-[16px] bg-[#d0e8d7] dark:bg-[#005238] border border-emerald-500/20 flex items-center justify-center text-[#002114] dark:text-[#88f9be] shadow-2xs">
                                            <BookOpen size={20} />
                                        </div>
                                        <div>
                                            <span className="text-sm font-bold text-[#1f1f1f] dark:text-[#e3e3e3] group-hover:text-[#006c4c] dark:group-hover:text-[#6cdba3] transition-colors">{isEnglish ? 'Mushaf Mode (Pages)' : 'الوضع الأصلي (المصحف الشريف بالصفحات)'}</span>
                                            <p className="text-[10.5px] text-[#747775] dark:text-[#8e918f]">{isEnglish ? 'Browse standard Madinah Quran pages' : 'تصفح صفحات مصحف المدينة النبوية الورقي بجودة فائقة'}</p>
                                        </div>
                                    </div>
                                    <ChevronLeft size={16} className={`text-slate-400 group-hover:text-[#006c4c] dark:group-hover:text-[#6cdba3] transition-colors ${isEnglish ? 'rotate-180' : ''}`} />
                                </button>

                                <button 
                                    onClick={() => startReading('ayah')}
                                    className="w-full bg-[#f0f4f9] dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.06] hover:bg-[#e8edf5] dark:hover:bg-white/[0.08] p-4 rounded-[22px] flex items-center justify-between transition-all cursor-pointer text-start group active:scale-98 shadow-2xs"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className="w-11 h-11 rounded-[16px] bg-teal-500/15 border border-teal-500/20 flex items-center justify-center text-teal-700 dark:text-teal-300 shadow-2xs">
                                            <List size={20} />
                                        </div>
                                        <div>
                                            <span className="text-sm font-bold text-[#1f1f1f] dark:text-[#e3e3e3] group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">{isEnglish ? 'Ayah-by-Ayah Mode' : 'نمط آية بآية (التفسير والتدبر)'}</span>
                                            <p className="text-[10.5px] text-[#747775] dark:text-[#8e918f]">{isEnglish ? 'Tafsir, translations and individual playback' : 'تفسير ابن كثير والجلالين وتلاوة مكررة لكل آية'}</p>
                                        </div>
                                    </div>
                                    <ChevronLeft size={16} className={`text-slate-400 group-hover:text-teal-500 transition-colors ${isEnglish ? 'rotate-180' : ''}`} />
                                </button>
                            </div>

                            <button 
                                onClick={() => setIsModeModalOpen(false)}
                                className="w-full py-2.5 text-xs font-bold text-[#747775] dark:text-[#8e918f] hover:text-[#1f1f1f] dark:hover:text-white font-sans text-center mt-1 cursor-pointer transition-colors"
                            >
                                {isEnglish ? 'Close' : 'إغلاق'}
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Card Share Modal for Daily Ayah */}
            <CardShareModal
                isOpen={isCardShareOpen}
                onClose={() => setIsCardShareOpen(false)}
                isEnglish={isEnglish}
                data={{
                    type: 'ayah',
                    title: `سورة ${todayAyah.surah} - الآية ${todayAyah.num}`,
                    content: todayAyah.verse,
                    translation: todayAyah.tafsir,
                    source: 'القرآن الكريم • مصحف المدينة النبوية',
                }}
            />

            <ArafahSection isOpen={isArafahOpen} onClose={() => setIsArafahOpen(false)} />

            {/* Reader Overlay */}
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
