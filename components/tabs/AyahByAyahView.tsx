import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import BackButton from '../ui/BackButton';
import { 
    Play, 
    Pause, 
    BookOpen, 
    Copy, 
    Share2, 
    Bookmark, 
    BookmarkCheck,
    ArrowRight,
    ArrowLeft,
    Sparkles,
    Eye,
    EyeOff,
    Check,
    Volume2,
    Info,
    ChevronDown
} from 'lucide-react';
import { getSurahContent, getAyahAudio } from '../../services/quranService';
import { toArabicNumerals } from '../../translations';
import type { Ayah, SurahSummary, Settings, Profile } from '../../types';
import { logActivity } from '../../services/activityService';
import { QuranCapsulePlayer, RECITERS_CATALOG, type ReciterOption, type RepeatMode } from './QuranCapsulePlayer';
import { TafseerSheet } from './TafseerSheet';

interface AyahByAyahViewProps {
    surahNumber: number;
    onClose: () => void;
    surahList: SurahSummary[];
    settings: Settings;
    profile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
}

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
    const [isAudioLoading, setIsAudioLoading] = useState(false);
    
    // Tafseer Sheet State
    const [tafseerAyahIndex, setTafseerAyahIndex] = useState<number | null>(null);
    const isTafseerOpen = tafseerAyahIndex !== null;

    // Reciter & Audio Loop State
    const [selectedReciter, setSelectedReciter] = useState<ReciterOption>(RECITERS_CATALOG[0]);
    const [repeatMode, setRepeatMode] = useState<RepeatMode>('off');
    const repeatCounterRef = useRef<number>(0);

    // Zen Mode State
    const [isZenMode, setIsZenMode] = useState(false);
    const [showZenControls, setShowZenControls] = useState(true);

    // Toast Notification State
    const [toastMessage, setToastMessage] = useState<string | null>(null);

    const audioRef = useRef<HTMLAudioElement | null>(null);
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const ayahRefs = useRef<(HTMLDivElement | null)[]>([]);

    const currentSurah = useMemo(() => 
        surahList.find(s => s.number === surahNumber), 
    [surahList, surahNumber]);

    const showToast = (msg: string) => {
        setToastMessage(msg);
        setTimeout(() => setToastMessage(null), 2500);
    };

    const triggerHaptic = () => {
        if ('vibrate' in navigator) {
            navigator.vibrate(12);
        }
    };

    // Fetch Surah content when surahNumber changes
    useEffect(() => {
        let isMounted = true;
        setLoading(true);
        setPlayingAyahIndex(null);
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current = null;
        }

        const fetchSurah = async () => {
            try {
                const data = await getSurahContent(surahNumber);
                if (isMounted && data && data.ayahs) {
                    setAyahs(data.ayahs.map(a => ({
                        ...a,
                        surah: {
                            number: data.number,
                            name: data.name,
                            revelationType: data.revelationType,
                            numberOfAyahs: data.numberOfAyahs
                        }
                    })));

                    // Update last read in profile
                    setProfile(prev => ({
                        ...prev,
                        lastReadSurah: surahNumber,
                        lastReadAyah: 1
                    }));
                }
            } catch (error) {
                console.error('Error fetching surah:', error);
            } finally {
                if (isMounted) {
                    setLoading(false);
                    if (scrollContainerRef.current) {
                        scrollContainerRef.current.scrollTop = 0;
                    }
                }
            }
        };

        fetchSurah();

        return () => {
            isMounted = false;
        };
    }, [surahNumber]);

    // Audio playback logic with auto-scroll, repeat mode, and next verse chaining
    const playAyahByIndex = async (index: number) => {
        if (index < 0 || index >= ayahs.length) {
            setPlayingAyahIndex(null);
            return;
        }

        triggerHaptic();

        // If currently playing this ayah, toggle pause
        if (playingAyahIndex === index && audioRef.current && !audioRef.current.paused) {
            audioRef.current.pause();
            setPlayingAyahIndex(null);
            return;
        }

        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current = null;
        }

        const ayah = ayahs[index];
        setIsAudioLoading(true);

        try {
            logActivity(profile, setProfile, {
                type: 'audio',
                target: `الآية ${ayah.numberInSurah}`,
                detail: `استمع إلى تلاوة الآية بصوت ${selectedReciter.name} (سورة ${currentSurah?.name})`
            });

            // Fast URL generation via EveryAyah or AlQuran fallback
            const audioUrl = await getAyahAudio(
                surahNumber, 
                ayah.numberInSurah, 
                selectedReciter.id, 
                selectedReciter.folder
            );

            if (!audioUrl) {
                showToast('تعذر تحميل تلاوة هذه الآية');
                setIsAudioLoading(false);
                return;
            }

            const audio = new Audio(audioUrl);
            audioRef.current = audio;

            audio.oncanplay = () => {
                setIsAudioLoading(false);
                setPlayingAyahIndex(index);
                // Smooth scroll active ayah to center
                ayahRefs.current[index]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            };

            audio.onended = () => {
                // Check repeat mode for memorization
                if (repeatMode === 'single') {
                    if (repeatCounterRef.current < 1) {
                        repeatCounterRef.current += 1;
                        audio.currentTime = 0;
                        audio.play();
                        return;
                    }
                    repeatCounterRef.current = 0;
                } else if (repeatMode === 'triple') {
                    if (repeatCounterRef.current < 2) {
                        repeatCounterRef.current += 1;
                        audio.currentTime = 0;
                        audio.play();
                        return;
                    }
                    repeatCounterRef.current = 0;
                } else if (repeatMode === 'infinite') {
                    audio.currentTime = 0;
                    audio.play();
                    return;
                }

                // Advance to next ayah
                if (index < ayahs.length - 1) {
                    playAyahByIndex(index + 1);
                } else {
                    setPlayingAyahIndex(null);
                    showToast(`اكتملت تلاوة سورة ${currentSurah?.name}`);
                }
            };

            audio.onerror = () => {
                setIsAudioLoading(false);
                setPlayingAyahIndex(null);
                showToast('حدث خطأ أثناء تشغيل الملف الصوتي');
            };

            await audio.play();
            setPlayingAyahIndex(index);
        } catch (error) {
            console.error('Audio play error:', error);
            setIsAudioLoading(false);
            setPlayingAyahIndex(null);
        }
    };

    const handleTogglePlay = () => {
        if (playingAyahIndex !== null) {
            // Stop current playback
            if (audioRef.current) {
                audioRef.current.pause();
            }
            setPlayingAyahIndex(null);
        } else {
            // Start from beginning or first visible
            playAyahByIndex(0);
        }
    };

    const handleNextAyah = () => {
        const nextIndex = playingAyahIndex !== null ? playingAyahIndex + 1 : 0;
        if (nextIndex < ayahs.length) {
            repeatCounterRef.current = 0;
            playAyahByIndex(nextIndex);
        }
    };

    const handlePrevAyah = () => {
        const prevIndex = playingAyahIndex !== null ? playingAyahIndex - 1 : 0;
        if (prevIndex >= 0) {
            repeatCounterRef.current = 0;
            playAyahByIndex(prevIndex);
        }
    };

    const handleToggleRepeat = () => {
        triggerHaptic();
        repeatCounterRef.current = 0;
        setRepeatMode(prev => {
            if (prev === 'off') return 'single';
            if (prev === 'single') return 'triple';
            if (prev === 'triple') return 'infinite';
            return 'off';
        });
    };

    // Clean up audio on unmount
    useEffect(() => {
        return () => {
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current = null;
            }
        };
    }, []);

    const handlePrevSurah = () => {
        triggerHaptic();
        if (surahNumber > 1) {
            setSurahNumber(surahNumber - 1);
        }
    };

    const handleNextSurah = () => {
        triggerHaptic();
        if (surahNumber < 114) {
            setSurahNumber(surahNumber + 1);
        }
    };

    // Bookmark handler
    const isAyahBookmarked = (ayahNum: number) => {
        return profile.bookmarks?.some(b => b.surah === surahNumber && b.ayah === ayahNum) || false;
    };

    const handleToggleBookmark = (ayahNum: number, ayahText: string) => {
        triggerHaptic();
        const exists = isAyahBookmarked(ayahNum);
        if (exists) {
            setProfile(prev => ({
                ...prev,
                bookmarks: (prev.bookmarks || []).filter(b => !(b.surah === surahNumber && b.ayah === ayahNum))
            }));
            showToast('تمت إزالة العلامة المرجعية');
        } else {
            const newBookmark = {
                id: `${surahNumber}_${ayahNum}_${Date.now()}`,
                surah: surahNumber,
                ayah: ayahNum,
                timestamp: new Date().toISOString(),
                title: `سورة ${currentSurah?.name}: الآية ${ayahNum}`
            };
            setProfile(prev => ({
                ...prev,
                bookmarks: [...(prev.bookmarks || []), newBookmark]
            }));
            showToast('تم حفظ العلامة المرجعية بنجاح');
        }
    };

    // Copy Ayah text
    const handleCopyAyah = async (ayah: Ayah) => {
        triggerHaptic();
        const textToCopy = `﴿ ${ayah.text} ﴾ [سورة ${currentSurah?.name}: ${ayah.numberInSurah}]`;
        try {
            await navigator.clipboard.writeText(textToCopy);
            showToast('تم نسخ نص الآية الكريمة');
        } catch (e) {
            showToast('تعذر النسخ');
        }
    };

    // Share Ayah
    const handleShareAyah = async (ayah: Ayah) => {
        triggerHaptic();
        const textToShare = `﴿ ${ayah.text} ﴾ [سورة ${currentSurah?.name}: ${ayah.numberInSurah}]\n— تطبيق آجر`;
        if (navigator.share) {
            try {
                await navigator.share({
                    title: `سورة ${currentSurah?.name} - الآية ${ayah.numberInSurah}`,
                    text: textToShare
                });
            } catch (e) {
                // Ignore cancel
            }
        } else {
            handleCopyAyah(ayah);
        }
    };

    const activeAyah = tafseerAyahIndex !== null ? ayahs[tafseerAyahIndex] : null;

    return (
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.4 }}
            className={`fixed inset-0 z-[250] flex flex-col font-sans transition-colors duration-500 select-text ${
                isZenMode 
                    ? 'bg-[#0B0C0E] text-zinc-100' 
                    : 'bg-[#FBF8EF] dark:bg-[#0E0F14] text-zinc-900 dark:text-zinc-100'
            }`}
        >
            {/* Subtle spiritual arabesque texture */}
            <div className="absolute inset-0 bg-[radial-gradient(#d97706_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.03] dark:opacity-[0.05] pointer-events-none" />

            {/* Top Header - Fades out seamlessly in Zen Mode */}
            <AnimatePresence>
                {!isZenMode && (
                    <motion.header 
                        initial={{ y: -60, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -60, opacity: 0 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 260 }}
                        className="relative z-20 px-4 sm:px-6 pt-6 pb-3 flex items-center justify-between border-b border-black/5 dark:border-white/5 bg-[#FBF8EF]/80 dark:bg-[#0E0F14]/80 backdrop-blur-xl shrink-0"
                    >
                        <BackButton 
                            onClick={onClose}
                            relative
                            className="w-10 h-10 rounded-full bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-zinc-700 dark:text-zinc-300 flex items-center justify-center transition-colors"
                        />

                        <div className="flex flex-col items-center">
                            <h1 className="text-xl sm:text-2xl font-black font-amiri text-zinc-900 dark:text-amber-100 leading-tight">
                                سورة {currentSurah?.name}
                            </h1>
                            <div className="flex items-center gap-2 mt-0.5 text-[11px] text-zinc-500 font-sans">
                                <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 font-bold">
                                    {currentSurah?.revelationType === 'Meccan' ? 'مكية' : 'مدنية'}
                                </span>
                                <span>•</span>
                                <span>{toArabicNumerals(currentSurah?.numberOfAyahs || 0)} آية</span>
                            </div>
                        </div>

                        {/* Top Right: Zen Mode / Distraction-Free Toggle */}
                        <button
                            onClick={() => {
                                triggerHaptic();
                                setIsZenMode(true);
                                showToast('تم تفعيل نمط عدم التشتيت (انقر في أي مكان للخروج)');
                            }}
                            className="h-9 px-3 rounded-full bg-amber-500/10 hover:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/20 flex items-center gap-1.5 text-xs font-bold transition-all"
                            title="تفعيل نمط عدم التشتيت"
                        >
                            <Eye className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">عدم التشتيت</span>
                        </button>
                    </motion.header>
                )}
            </AnimatePresence>

            {/* Floating Zen Mode Exit Pill when in Zen Mode */}
            <AnimatePresence>
                {isZenMode && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="fixed top-5 left-1/2 -translate-x-1/2 z-50 pointer-events-auto"
                    >
                        <button
                            onClick={() => {
                                triggerHaptic();
                                setIsZenMode(false);
                            }}
                            className="px-4 py-1.5 rounded-full bg-[#121319]/90 border border-amber-500/30 text-amber-300 text-xs font-bold backdrop-blur-xl shadow-xl flex items-center gap-2 hover:bg-[#121319] transition-all"
                        >
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>خروج من نمط عدم التشتيت</span>
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Main Ayah Reading Canvas */}
            <div 
                ref={scrollContainerRef}
                onClick={() => {
                    if (isZenMode) {
                        // Toggle control visibility
                        setShowZenControls(prev => !prev);
                    }
                }}
                className={`flex-1 overflow-y-auto no-scrollbar scroll-smooth transition-all duration-500 ${
                    isZenMode ? 'px-4 sm:px-12 md:px-24 pt-16 pb-36' : 'px-4 sm:px-6 pt-4 pb-44'
                }`}
            >
                <div className={`w-full mx-auto ${isZenMode ? 'max-w-3xl' : 'max-w-2xl'} space-y-6`}>
                    
                    {/* Bismillah Banner */}
                    {surahNumber !== 1 && surahNumber !== 9 && !loading && (
                        <div className="py-8 text-center select-none opacity-90">
                            <p className="font-amiri text-3xl sm:text-4xl text-amber-900 dark:text-amber-200 font-bold leading-relaxed drop-shadow-sm">
                                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                            </p>
                            <div className="w-24 h-0.5 bg-gradient-to-r from-transparent via-amber-500/40 to-transparent mx-auto mt-4" />
                        </div>
                    )}

                    {loading ? (
                        <div className="py-32 flex flex-col items-center justify-center gap-4">
                            <div className="w-10 h-10 rounded-full border-3 border-amber-500/20 border-t-amber-500 animate-spin" />
                            <span className="text-xs font-bold text-amber-600 dark:text-amber-400 font-amiri text-lg">
                                جاري استحضار الآيات الكريمة...
                            </span>
                        </div>
                    ) : (
                        ayahs.map((ayah, index) => {
                            const isPlaying = playingAyahIndex === index;
                            const bookmarked = isAyahBookmarked(ayah.numberInSurah);

                            return (
                                <motion.div
                                    key={ayah.number}
                                    ref={el => { ayahRefs.current[index] = el; }}
                                    initial={{ opacity: 0, y: 12 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, margin: "-40px" }}
                                    transition={{ duration: 0.4 }}
                                    className={`relative transition-all duration-500 ${
                                        isZenMode
                                            ? `p-6 sm:p-8 rounded-3xl border transition-all ${
                                                isPlaying 
                                                    ? 'bg-amber-500/10 border-amber-500/40 shadow-[0_0_50px_rgba(245,158,11,0.15)] text-white' 
                                                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                                            }`
                                            : `p-6 sm:p-7 rounded-3xl border transition-all ${
                                                isPlaying 
                                                    ? 'bg-amber-500/[0.08] dark:bg-amber-400/[0.06] border-amber-500/40 shadow-xl shadow-amber-500/5' 
                                                    : 'bg-white/80 dark:bg-[#13141B]/60 border-black/5 dark:border-white/5 hover:border-amber-500/20 shadow-sm'
                                            }`
                                    }`}
                                >
                                    {/* Top Metadata Row in Non-Zen Mode */}
                                    {!isZenMode && (
                                        <div className="flex items-center justify-between mb-4 pb-2 border-b border-black/5 dark:border-white/5">
                                            {/* Verse badge with Arabic numeral */}
                                            <div className="flex items-center gap-2">
                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-colors ${
                                                    isPlaying 
                                                        ? 'bg-amber-500 text-black font-black shadow-md shadow-amber-500/20' 
                                                        : 'bg-amber-500/10 text-amber-700 dark:text-amber-300 font-mono'
                                                }`}>
                                                    {toArabicNumerals(ayah.numberInSurah)}
                                                </div>
                                                <span className="text-[11px] text-zinc-400 font-sans">
                                                    الآية {toArabicNumerals(ayah.numberInSurah)}
                                                </span>
                                            </div>

                                            {/* Playing pulse indicator */}
                                            {isPlaying && (
                                                <span className="flex items-center gap-1.5 text-[11px] font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-full">
                                                    <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                                                    جاري التلاوة
                                                </span>
                                            )}
                                        </div>
                                    )}

                                    {/* Quranic Verse Calligraphy */}
                                    <p 
                                        className={`text-right font-amiri leading-[2.6] sm:leading-[2.8] select-text transition-colors duration-300 ${
                                            isZenMode
                                                ? (isPlaying ? 'text-3xl sm:text-4xl text-amber-100 font-bold' : 'text-2xl sm:text-3xl text-zinc-400')
                                                : (isPlaying ? 'text-3xl sm:text-4xl text-zinc-950 dark:text-amber-100 font-bold' : 'text-2xl sm:text-3xl text-zinc-900 dark:text-zinc-100')
                                        }`}
                                        style={{ direction: 'rtl' }}
                                    >
                                        {ayah.text}
                                        {/* Traditional Verse End Ornament ﴿ ۝ ﴾ */}
                                        <span className="inline-flex items-center justify-center w-8 h-8 mx-2 rounded-full border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs font-mono font-bold align-middle bg-amber-500/5">
                                            {toArabicNumerals(ayah.numberInSurah)}
                                        </span>
                                    </p>

                                    {/* Quick Action Bar (Hides in Zen mode unless hovering/playing) */}
                                    {(!isZenMode || isPlaying) && (
                                        <div className="mt-5 pt-3 border-t border-black/5 dark:border-white/5 flex items-center justify-between gap-2">
                                            {/* Left: Audio & Tafseer */}
                                            <div className="flex items-center gap-2">
                                                {/* Play Button */}
                                                <button
                                                    onClick={() => playAyahByIndex(index)}
                                                    className={`h-9 px-3.5 rounded-full flex items-center gap-1.5 text-xs font-bold transition-all ${
                                                        isPlaying
                                                            ? 'bg-amber-500 text-black font-black shadow-md shadow-amber-500/25'
                                                            : 'bg-black/5 dark:bg-white/5 hover:bg-amber-500/15 hover:text-amber-600 dark:hover:text-amber-400 text-zinc-600 dark:text-zinc-400'
                                                    }`}
                                                    title={isPlaying ? 'إيقاف التلاوة' : 'استماع لهذه الآية'}
                                                >
                                                    {isPlaying ? (
                                                        <>
                                                            <Pause className="w-3.5 h-3.5" />
                                                            <span>إيقاف</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Play className="w-3.5 h-3.5 translate-x-[1px]" />
                                                            <span>استماع</span>
                                                        </>
                                                    )}
                                                </button>

                                                {/* Tafseer Button */}
                                                <button
                                                    onClick={() => {
                                                        triggerHaptic();
                                                        setTafseerAyahIndex(index);
                                                    }}
                                                    className="h-9 px-3.5 rounded-full bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5 text-xs font-bold transition-colors"
                                                    title="عرض التفسير المبارك"
                                                >
                                                    <BookOpen className="w-3.5 h-3.5 text-amber-500" />
                                                    <span>تفسير</span>
                                                </button>
                                            </div>

                                            {/* Right: Copy, Share, Bookmark */}
                                            <div className="flex items-center gap-1">
                                                <button
                                                    onClick={() => handleToggleBookmark(ayah.numberInSurah, ayah.text)}
                                                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${
                                                        bookmarked
                                                            ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                                                            : 'text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-black/5 dark:hover:bg-white/5'
                                                    }`}
                                                    title={bookmarked ? 'إزالة العلامة المرجعية' : 'حفظ علامة مرجعية'}
                                                >
                                                    {bookmarked ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                                                </button>

                                                <button
                                                    onClick={() => handleCopyAyah(ayah)}
                                                    className="w-9 h-9 rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-black/5 dark:hover:bg-white/5 flex items-center justify-center transition-colors"
                                                    title="نسخ نص الآية"
                                                >
                                                    <Copy className="w-4 h-4" />
                                                </button>

                                                <button
                                                    onClick={() => handleShareAyah(ayah)}
                                                    className="w-9 h-9 rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-black/5 dark:hover:bg-white/5 flex items-center justify-center transition-colors"
                                                    title="مشاركة الآية"
                                                >
                                                    <Share2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </motion.div>
                            );
                        })
                    )}

                    {/* Surah End & Next/Prev Navigation */}
                    {!loading && ayahs.length > 0 && !isZenMode && (
                        <div className="pt-8 pb-12 text-center">
                            <div className="w-16 h-0.5 bg-amber-500/30 mx-auto mb-4" />
                            <p className="text-xs text-zinc-500 font-sans mb-6">
                                تمت بحمد الله سورة {currentSurah?.name}
                            </p>

                            <div className="flex items-center justify-center gap-3">
                                <button
                                    onClick={handlePrevSurah}
                                    disabled={surahNumber <= 1}
                                    className="h-11 px-5 rounded-2xl border border-black/10 dark:border-white/10 text-zinc-700 dark:text-zinc-300 disabled:opacity-30 flex items-center gap-2 text-xs font-bold hover:bg-black/5 dark:hover:bg-white/5 transition-all"
                                >
                                    <ArrowRight className="w-4 h-4" />
                                    <span>السورة السابقة</span>
                                </button>

                                <button
                                    onClick={handleNextSurah}
                                    disabled={surahNumber >= 114}
                                    className="h-11 px-5 rounded-2xl bg-amber-500 text-black font-black disabled:opacity-30 flex items-center gap-2 text-xs shadow-md shadow-amber-500/20 hover:bg-amber-400 transition-all"
                                >
                                    <span>السورة التالية</span>
                                    <ArrowLeft className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Floating Capsule Player at Bottom Center */}
            <QuranCapsulePlayer
                isPlaying={playingAyahIndex !== null}
                currentAyahNumberInSurah={playingAyahIndex !== null ? ayahs[playingAyahIndex]?.numberInSurah : null}
                totalAyahs={ayahs.length}
                surahName={currentSurah?.name}
                selectedReciter={selectedReciter}
                onSelectReciter={(reciter) => {
                    setSelectedReciter(reciter);
                    // If currently playing, restart with new reciter voice
                    if (playingAyahIndex !== null) {
                        playAyahByIndex(playingAyahIndex);
                    }
                    showToast(`تم اختيار القارئ الشيخ ${reciter.name}`);
                }}
                onTogglePlay={handleTogglePlay}
                onNextAyah={handleNextAyah}
                onPrevAyah={handlePrevAyah}
                repeatMode={repeatMode}
                onToggleRepeat={handleToggleRepeat}
                isZenMode={isZenMode}
                onToggleZenMode={() => {
                    triggerHaptic();
                    setIsZenMode(z => !z);
                }}
                isVisible={!isZenMode || showZenControls}
            />

            {/* Authoritative Tafseer Bottom Sheet */}
            <TafseerSheet
                isOpen={isTafseerOpen}
                onClose={() => setTafseerAyahIndex(null)}
                ayah={activeAyah}
                surahName={currentSurah?.name}
                isPlaying={tafseerAyahIndex !== null && playingAyahIndex === tafseerAyahIndex}
                onPlayAyah={() => {
                    if (tafseerAyahIndex !== null) {
                        playAyahByIndex(tafseerAyahIndex);
                    }
                }}
                onPrevAyah={() => {
                    if (tafseerAyahIndex !== null && tafseerAyahIndex > 0) {
                        setTafseerAyahIndex(tafseerAyahIndex - 1);
                    }
                }}
                onNextAyah={() => {
                    if (tafseerAyahIndex !== null && tafseerAyahIndex < ayahs.length - 1) {
                        setTafseerAyahIndex(tafseerAyahIndex + 1);
                    }
                }}
                hasPrevAyah={tafseerAyahIndex !== null && tafseerAyahIndex > 0}
                hasNextAyah={tafseerAyahIndex !== null && tafseerAyahIndex < ayahs.length - 1}
            />

            {/* Global Toast Notification */}
            <AnimatePresence>
                {toastMessage && (
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[400] bg-zinc-900/95 text-white border border-white/10 px-4 py-2 rounded-full text-xs font-bold shadow-2xl backdrop-blur-md pointer-events-none flex items-center gap-2"
                    >
                        <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span>{toastMessage}</span>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default AyahByAyahView;
