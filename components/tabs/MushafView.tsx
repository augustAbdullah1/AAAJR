import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import BackButton from '../ui/BackButton';
import { 
    ChevronRight, ChevronLeft, Settings as SettingsIcon, Play, Pause, 
    Bookmark, List, Volume2, X, ZoomIn, ZoomOut, Sparkles, Sliders,
    Compass, AlertCircle, RefreshCw, Eye, EyeOff, BookOpen, VolumeX, 
    Maximize2, Minimize2, Check, Share2, Copy, Layers, FileText,
    ArrowRight, ArrowLeft, Headphones, Info
} from 'lucide-react';
import { toArabicNumerals } from '../../translations';
import { 
    getQuranPage, 
    getQuranPageSvgUrl, 
    getQuranPagePngUrl, 
    getQuranPageMirrors, 
    preloadAdjacentPages, 
    getPageInfo,
    SURAH_NAMES_AR,
    getAyahAudio
} from '../../services/quranService';
import type { Ayah, Settings, Profile } from '../../types';
import AyahActionPanel from '../ui/AyahActionPanel';
import { logActivity } from '../../services/activityService';
import { 
    QuranCapsulePlayer, 
    RECITERS_CATALOG, 
    type ReciterOption, 
    type RepeatMode 
} from './QuranCapsulePlayer';

interface MushafViewProps {
    initialPage: number;
    onClose: () => void;
    onPageChange: (page: number) => void;
    settings: Settings;
    profile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
}

type ParchmentType = 'classic_medina' | 'classic_kaaba' | 'ancient_parchment' | 'olive_garden' | 'pure_white';
type DisplayMode = 'mushaf_page' | 'uthmani_text';

const MushafView: React.FC<MushafViewProps> = ({ 
    initialPage, 
    onClose, 
    onPageChange, 
    settings, 
    profile, 
    setProfile 
}) => {
    const [pageNumber, setPageNumber] = useState<number>(Math.max(1, Math.min(604, initialPage || 1)));
    const [displayMode, setDisplayMode] = useState<DisplayMode>('mushaf_page');
    const [pageContent, setPageContent] = useState<Ayah[]>([]);
    const [loadingText, setLoadingText] = useState(false);
    const [imageLoading, setImageLoading] = useState(true);
    const [imageError, setImageError] = useState(false);
    const [mirrorIndex, setMirrorIndex] = useState(0);
    const [zoomLevel, setZoomLevel] = useState(1);
    
    // Page turning & controls
    const [turnDirection, setTurnDirection] = useState<'next' | 'prev'>('next');
    const [showControls, setShowControls] = useState(true);
    const [selectedAyah, setSelectedAyah] = useState<Ayah | null>(null);
    const [playingAyah, setPlayingAyah] = useState<Ayah | null>(null);
    const [isPagePlaying, setIsPagePlaying] = useState(false);
    const [currentAudioIndex, setCurrentAudioIndex] = useState(0);

    // Bookmarking state
    const isBookmarked = useMemo(() => {
        return profile.bookmarks?.some(b => b.surah === pageInfo.surahNumber && b.ayah === 1) || false;
    }, [profile.bookmarks, pageNumber]);

    // Quick scrubber & jump dialog
    const [sliderValue, setSliderValue] = useState(pageNumber);
    const [isJumpDialogOpen, setIsJumpDialogOpen] = useState(false);
    const [jumpInput, setJumpInput] = useState('');
    const [isPageAyahsSheetOpen, setIsPageAyahsSheetOpen] = useState(false);

    // Distraction-Free & Quiet States
    const [isQuietMode, setIsQuietMode] = useState(false);
    const [parchment, setParchment] = useState<ParchmentType>('classic_medina');
    const [fontSize, setFontSize] = useState(22);
    const [autoScrollActive, setAutoScrollActive] = useState(false);
    const [autoScrollSpeed, setAutoScrollSpeed] = useState(1);
    const [serenitySound, setSerenitySound] = useState<'none' | 'rain' | 'breeze' | 'echo'>('none');
    const [isFocusBoardOpen, setIsFocusBoardOpen] = useState(false);
    const [lastInteractionTime, setLastInteractionTime] = useState<number>(Date.now());
    const [isReciterDrawerOpen, setIsReciterDrawerOpen] = useState(false);

    // Realistic Paper Drag & Two-Finger Pinch-to-Zoom State
    const [dragOffset, setDragOffset] = useState<number>(0);
    const [isDraggingPage, setIsDraggingPage] = useState<boolean>(false);
    const [showZoomBadge, setShowZoomBadge] = useState<boolean>(false);
    const initialPinchDistanceRef = useRef<number | null>(null);
    const initialPinchZoomRef = useRef<number>(1);
    const lastTapTimeRef = useRef<number>(0);
    const zoomBadgeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    const triggerZoomBadge = () => {
        setShowZoomBadge(true);
        if (zoomBadgeTimeoutRef.current) clearTimeout(zoomBadgeTimeoutRef.current);
        zoomBadgeTimeoutRef.current = setTimeout(() => {
            setShowZoomBadge(false);
        }, 1600);
    };

    const handleTouchStart = (e: React.TouchEvent) => {
        if (e.touches.length === 2) {
            const touch1 = e.touches[0];
            const touch2 = e.touches[1];
            const dist = Math.hypot(touch1.clientX - touch2.clientX, touch1.clientY - touch2.clientY);
            initialPinchDistanceRef.current = dist;
            initialPinchZoomRef.current = zoomLevel;
        } else if (e.touches.length === 1) {
            initialPinchDistanceRef.current = null;
            const now = Date.now();
            if (now - lastTapTimeRef.current < 280) {
                triggerHaptic();
                setZoomLevel(prev => {
                    const next = prev > 1.15 ? 1.0 : 1.35;
                    triggerZoomBadge();
                    return next;
                });
                lastTapTimeRef.current = 0;
            } else {
                lastTapTimeRef.current = now;
            }
        }
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        if (e.touches.length === 2 && initialPinchDistanceRef.current !== null) {
            const touch1 = e.touches[0];
            const touch2 = e.touches[1];
            const currentDist = Math.hypot(touch1.clientX - touch2.clientX, touch1.clientY - touch2.clientY);
            const scaleFactor = currentDist / initialPinchDistanceRef.current;
            const newZoom = Math.min(2.5, Math.max(0.8, Number((initialPinchZoomRef.current * scaleFactor).toFixed(2))));
            setZoomLevel(newZoom);
            triggerZoomBadge();
        }
    };

    const handleTouchEnd = (e: React.TouchEvent) => {
        if (e.touches.length < 2) {
            initialPinchDistanceRef.current = null;
        }
    };

    // Reciters State & Repeat Mode
    const [selectedReciter, setSelectedReciter] = useState<ReciterOption>(RECITERS_CATALOG[0]);
    const [repeatMode, setRepeatMode] = useState<RepeatMode>('off');
    const repeatCounterRef = useRef<number>(0);
    const wasPlayingRef = useRef<boolean>(false);
    const quietModeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    const audioRef = useRef<HTMLAudioElement | null>(null);
    const serenityAudioRef = useRef<HTMLAudioElement | null>(null);
    const scrollContainerRef = useRef<HTMLDivElement | null>(null);
    const autoScrollIntervalRef = useRef<NodeJS.Timeout | null>(null);

    // Contextual Page Metadata (Surah, Juz, Hizb)
    const pageInfo = useMemo(() => getPageInfo(pageNumber), [pageNumber]);
    const mirrorUrls = useMemo(() => getQuranPageMirrors(pageNumber), [pageNumber]);

    const triggerHaptic = () => {
        if ('vibrate' in navigator) {
            navigator.vibrate(12);
        }
    };

    // Load Ayah Text Data (for audio, tafseer, search & text fallback)
    const loadTextData = async (page: number) => {
        setLoadingText(true);
        try {
            const data = await getQuranPage(page);
            if (data && data.length > 0) {
                setPageContent(data);
            }
        } catch (error) {
            console.error('Failed to load Quran text data:', error);
        } finally {
            setLoadingText(false);
        }
    };

    useEffect(() => {
        setImageLoading(true);
        setImageError(false);
        setMirrorIndex(0);
        setSliderValue(pageNumber);
        loadTextData(pageNumber);
        preloadAdjacentPages(pageNumber);
        onPageChange(pageNumber);

        // Save last read position in profile
        setProfile(prev => ({
            ...prev,
            lastReadSurah: pageInfo.surahNumber,
            lastReadAyah: 1,
            lastReadPage: pageNumber
        }));
    }, [pageNumber]);

    // Handle seamless audio continuation across page turn
    useEffect(() => {
        if (pageContent.length > 0 && wasPlayingRef.current) {
            wasPlayingRef.current = false;
            playAyahAtIndex(0);
        }
    }, [pageContent]);

    // Page Navigation
    const handleNextPage = () => {
        if (pageNumber < 604) {
            triggerHaptic();
            setTurnDirection('next');
            setPageNumber(prev => prev + 1);
            if (scrollContainerRef.current) {
                scrollContainerRef.current.scrollTop = 0;
            }
        }
    };

    const handlePrevPage = () => {
        if (pageNumber > 1) {
            triggerHaptic();
            setTurnDirection('prev');
            setPageNumber(prev => prev - 1);
            if (scrollContainerRef.current) {
                scrollContainerRef.current.scrollTop = 0;
            }
        }
    };

    const handleJumpSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const p = parseInt(jumpInput);
        if (p >= 1 && p <= 604) {
            triggerHaptic();
            setTurnDirection(p > pageNumber ? 'next' : 'prev');
            setPageNumber(p);
            setIsJumpDialogOpen(false);
            setJumpInput('');
        }
    };

    const toggleBookmark = () => {
        triggerHaptic();
        const existingIndex = profile.bookmarks?.findIndex(b => b.surah === pageInfo.surahNumber && b.ayah === 1) ?? -1;
        let updated = [...(profile.bookmarks || [])];

        if (existingIndex >= 0) {
            updated.splice(existingIndex, 1);
        } else {
            updated.push({
                id: `bm-${pageInfo.surahNumber}-1-${Date.now()}`,
                surah: pageInfo.surahNumber,
                ayah: 1,
                page: pageNumber,
                timestamp: new Date().toISOString(),
                label: `سورة ${pageInfo.surahName} • صـ ${pageNumber}`
            });
            logActivity(profile, setProfile, {
                type: 'action',
                target: `علامة صفحة ${pageNumber}`,
                detail: `حفظ علامة في سورة ${pageInfo.surahName}`
            });
        }

        setProfile(prev => ({ ...prev, bookmarks: updated }));
    };

    // Continuous Full Page Audio Recitation with Instant CDN & Repeat
    const playAyahAtIndex = async (index: number) => {
        if (index >= pageContent.length) {
            // End of current page reached
            if (pageNumber < 604 && repeatMode !== 'single') {
                wasPlayingRef.current = true;
                setTurnDirection('next');
                setPageNumber(prev => prev + 1);
            } else {
                setIsPagePlaying(false);
                setPlayingAyah(null);
            }
            return;
        }

        const ayah = pageContent[index];
        setPlayingAyah(ayah);
        setCurrentAudioIndex(index);
        setIsPagePlaying(true);

        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current = null;
        }

        const sNum = ayah.surah?.number || pageInfo.surahNumber;
        const aNum = ayah.numberInSurah;
        const audioUrl = await getAyahAudio(sNum, aNum, selectedReciter.id, selectedReciter.folder);
        const targetUrl = audioUrl || `https://cdn.islamic.network/quran/audio/128/${selectedReciter.idFallback || selectedReciter.id}/${ayah.number}.mp3`;

        const audio = new Audio(targetUrl);
        audioRef.current = audio;
        audio.play().catch(e => console.log('Audio play error:', e));

        audio.onended = () => {
            if (repeatMode === 'single' || repeatMode === 'infinite') {
                playAyahAtIndex(index);
            } else if (repeatMode === 'triple') {
                if (repeatCounterRef.current < 2) {
                    repeatCounterRef.current += 1;
                    playAyahAtIndex(index);
                } else {
                    repeatCounterRef.current = 0;
                    playAyahAtIndex(index + 1);
                }
            } else {
                playAyahAtIndex(index + 1);
            }
        };
    };

    const handleTogglePlay = () => {
        triggerHaptic();
        if (isPagePlaying) {
            audioRef.current?.pause();
            setIsPagePlaying(false);
            setPlayingAyah(null);
        } else {
            if (pageContent.length === 0) return;
            setIsPagePlaying(true);
            const startIdx = playingAyah ? pageContent.findIndex(a => a.number === playingAyah.number) : 0;
            playAyahAtIndex(startIdx >= 0 ? startIdx : 0);
        }
    };

    const handleNextAyah = () => {
        triggerHaptic();
        if (isPagePlaying && pageContent.length > 0) {
            if (currentAudioIndex < pageContent.length - 1) {
                playAyahAtIndex(currentAudioIndex + 1);
            } else if (pageNumber < 604) {
                wasPlayingRef.current = true;
                handleNextPage();
            }
        } else {
            handleNextPage();
        }
    };

    const handlePrevAyah = () => {
        triggerHaptic();
        if (isPagePlaying && pageContent.length > 0) {
            if (currentAudioIndex > 0) {
                playAyahAtIndex(currentAudioIndex - 1);
            } else if (pageNumber > 1) {
                wasPlayingRef.current = true;
                handlePrevPage();
            }
        } else {
            handlePrevPage();
        }
    };

    const handleToggleRepeat = () => {
        triggerHaptic();
        setRepeatMode(prev => {
            if (prev === 'off') return 'single';
            if (prev === 'single') return 'triple';
            if (prev === 'triple') return 'infinite';
            return 'off';
        });
    };

    const handleToggleZenMode = () => {
        triggerHaptic();
        setIsQuietMode(prev => {
            const next = !prev;
            if (next) {
                setShowControls(false);
            } else {
                setShowControls(true);
            }
            return next;
        });
    };

    const handlePlayAyah = async (ayah: Ayah) => {
        triggerHaptic();
        if (playingAyah?.number === ayah.number) {
            audioRef.current?.pause();
            setPlayingAyah(null);
            setIsPagePlaying(false);
            return;
        }

        if (audioRef.current) {
            audioRef.current.pause();
        }

        const idx = pageContent.findIndex(a => a.number === ayah.number);
        if (idx !== -1) {
            playAyahAtIndex(idx);
        } else {
            setPlayingAyah(ayah);
            setIsPagePlaying(true);

            logActivity(profile, setProfile, {
                type: 'audio',
                target: `الآية ${ayah.numberInSurah}`,
                detail: `استمع إلى صوت الآية من سورة ${ayah.surah?.name}`
            });

            const sNum = ayah.surah?.number || pageInfo.surahNumber;
            const aNum = ayah.numberInSurah;
            const audioUrl = await getAyahAudio(sNum, aNum, selectedReciter.id, selectedReciter.folder);
            const targetUrl = audioUrl || `https://cdn.islamic.network/quran/audio/128/${selectedReciter.idFallback || selectedReciter.id}/${ayah.number}.mp3`;
            const audio = new Audio(targetUrl);
            audioRef.current = audio;
            audio.play().catch(e => console.log('Audio error:', e));

            audio.onended = () => {
                setPlayingAyah(null);
                setIsPagePlaying(false);
            };
        }
    };

    // Auto Scroll handler for text mode
    useEffect(() => {
        if (autoScrollIntervalRef.current) {
            clearInterval(autoScrollIntervalRef.current);
            autoScrollIntervalRef.current = null;
        }

        if (autoScrollActive && displayMode === 'uthmani_text' && scrollContainerRef.current) {
            const intervalMs = autoScrollSpeed === 1 ? 42 : autoScrollSpeed === 2 ? 26 : 14;

            autoScrollIntervalRef.current = setInterval(() => {
                if (scrollContainerRef.current) {
                    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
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
    }, [autoScrollActive, autoScrollSpeed, displayMode, pageNumber]);

    // Ambient Audio controller
    useEffect(() => {
        if (serenityAudioRef.current) {
            serenityAudioRef.current.pause();
            serenityAudioRef.current = null;
        }

        if (serenitySound !== 'none') {
            let soundUrl = '';
            if (serenitySound === 'rain') {
                soundUrl = 'https://assets.mixkit.co/active_storage/sfx/2433/2433-500.wav'; 
            } else if (serenitySound === 'breeze') {
                soundUrl = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3';
            } else if (serenitySound === 'echo') {
                soundUrl = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3';
            }

            try {
                serenityAudioRef.current = new Audio(soundUrl);
                serenityAudioRef.current.loop = true;
                serenityAudioRef.current.volume = 0.35;
                serenityAudioRef.current.play().catch(e => console.log('Autoplay constraint:', e));
            } catch (err) {
                console.error('Failed to load serenity audio', err);
            }
        }

        return () => {
            if (serenityAudioRef.current) {
                serenityAudioRef.current.pause();
                serenityAudioRef.current = null;
            }
        };
    }, [serenitySound]);

    // Auto-hide controls in quiet mode (paused when reciter selection sheet is open)
    useEffect(() => {
        if (!isQuietMode || isReciterDrawerOpen) {
            setShowControls(true);
            return;
        }

        const timer = setInterval(() => {
            if (Date.now() - lastInteractionTime > 3500) {
                setShowControls(false);
            }
        }, 1000);

        return () => clearInterval(timer);
    }, [isQuietMode, isReciterDrawerOpen, lastInteractionTime]);

    const handleCanvasInteraction = () => {
        if (isReciterDrawerOpen) return;
        setLastInteractionTime(Date.now());
        if (isQuietMode) {
            setShowControls(prev => !prev);
        }
    };

    // Cleanup audio on exit
    useEffect(() => {
        return () => {
            if (audioRef.current) audioRef.current.pause();
            if (serenityAudioRef.current) serenityAudioRef.current.pause();
        };
    }, []);

    // Color Styles for authentic physical Quran presentation
    const parchmentStyles = useMemo(() => {
        switch (parchment) {
            case 'classic_medina':
                return {
                    bg: 'bg-[#FBF8EF]',
                    pagePaperBg: '#FCFAF3',
                    text: 'text-[#1F1E19]',
                    gold: '#C59A41',
                    goldBorder: 'border-[#D9B464]',
                    cartoucheBg: 'bg-[#F5EED8]/90 border-[#D4AF37]/40 text-[#543F15]',
                    headerBg: 'bg-[#FAF4E4]/95 backdrop-blur-md border-[#E5D7B7]',
                    footerBg: 'bg-[#FAF4E4]/90 border-[#E5D7B7]',
                    imageFilter: 'contrast(102%) brightness(99%)',
                    ribbonColor: '#B91C1C'
                };
            case 'classic_kaaba':
                return {
                    bg: 'bg-[#0B0C0E]',
                    pagePaperBg: '#101216',
                    text: 'text-amber-100',
                    gold: '#D4AF37',
                    goldBorder: 'border-[#D4AF37]/50',
                    cartoucheBg: 'bg-[#181A20]/90 border-[#D4AF37]/40 text-amber-300',
                    headerBg: 'bg-[#0F1014]/95 backdrop-blur-md border-amber-900/30',
                    footerBg: 'bg-[#0F1014]/90 border-amber-900/30',
                    imageFilter: 'invert(90%) hue-rotate(185deg) contrast(115%) brightness(95%)',
                    ribbonColor: '#D97706'
                };
            case 'ancient_parchment':
                return {
                    bg: 'bg-[#F5EED9]',
                    pagePaperBg: '#F8F2E2',
                    text: 'text-[#2D1E0F]',
                    gold: '#A37A2C',
                    goldBorder: 'border-[#C8A966]',
                    cartoucheBg: 'bg-[#EDE1C3] border-[#C8A966] text-[#3E2B15]',
                    headerBg: 'bg-[#EFE6CE]/95 backdrop-blur-md border-[#DDCFA9]',
                    footerBg: 'bg-[#EFE6CE]/90 border-[#DDCFA9]',
                    imageFilter: 'sepia(35%) contrast(105%)',
                    ribbonColor: '#991B1B'
                };
            case 'olive_garden':
                return {
                    bg: 'bg-[#0B1A14]',
                    pagePaperBg: '#0F241C',
                    text: 'text-emerald-100',
                    gold: '#E0C56E',
                    goldBorder: 'border-[#E0C56E]/40',
                    cartoucheBg: 'bg-[#153328]/90 border-[#E0C56E]/30 text-emerald-200',
                    headerBg: 'bg-[#0C1E17]/95 backdrop-blur-md border-emerald-900/40',
                    footerBg: 'bg-[#0C1E17]/90 border-emerald-900/40',
                    imageFilter: 'invert(88%) hue-rotate(110deg) brightness(90%) contrast(110%)',
                    ribbonColor: '#10B981'
                };
            case 'pure_white':
            default:
                return {
                    bg: 'bg-[#F8FAFC]',
                    pagePaperBg: '#FFFFFF',
                    text: 'text-slate-900',
                    gold: '#0F172A',
                    goldBorder: 'border-slate-300',
                    cartoucheBg: 'bg-slate-100 border-slate-300 text-slate-800',
                    headerBg: 'bg-white/95 backdrop-blur-md border-slate-200',
                    footerBg: 'bg-white/90 border-slate-200',
                    imageFilter: 'none',
                    ribbonColor: '#2563EB'
                };
        }
    }, [parchment]);

    // Switch image mirrors if one CDN fails
    const handleImageError = () => {
        if (mirrorIndex < mirrorUrls.length - 1) {
            setMirrorIndex(prev => prev + 1);
        } else {
            setImageError(true);
            setImageLoading(false);
        }
    };

    return (
        <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className={`fixed inset-0 z-[200] ${parchmentStyles.bg} flex flex-col items-center justify-between overflow-hidden select-none transition-colors duration-500`}
            dir="rtl"
        >
            {/* Ambient Pattern */}
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] opacity-[0.035] pointer-events-none z-0" />

            {/* FLOATING ZOOM LEVEL BADGE (Visible during pinch or double tap) */}
            <AnimatePresence>
                {showZoomBadge && (
                    <motion.div
                        initial={{ opacity: 0, y: -15, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -15, scale: 0.9 }}
                        className="fixed top-20 left-1/2 -translate-x-1/2 z-[240] pointer-events-none"
                    >
                        <div className="bg-[#121316]/90 text-white backdrop-blur-xl border border-white/20 px-4 py-1.5 rounded-full text-xs font-mono font-bold shadow-2xl flex items-center gap-2.5">
                            <span>تكبير: {Math.round(zoomLevel * 100)}%</span>
                            {zoomLevel !== 1 && (
                                <button
                                    onClick={() => {
                                        setZoomLevel(1);
                                        triggerZoomBadge();
                                    }}
                                    className="text-[10px] text-amber-300 font-sans pointer-events-auto cursor-pointer underline hover:text-amber-200"
                                >
                                    إعادة ضبط
                                </button>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* FLOATING ACTION BUTTONS (TOP) - Material 3 Modern Floating Controls (No Header) */}
            <AnimatePresence>
                {(!isQuietMode || showControls) && (
                    <motion.div
                        initial={{ opacity: 0, y: -25 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -25 }}
                        transition={{ duration: 0.2 }}
                        className="fixed top-4 inset-x-0 z-[230] px-3 sm:px-6 flex items-center justify-between pointer-events-none"
                        dir="rtl"
                    >
                        {/* Right Group: Floating Back Button & Surah/Page Chip */}
                        <div className="flex items-center gap-2 pointer-events-auto">
                            {/* زر الرجوع للخلف */}
                            <motion.button
                                whileTap={{ scale: 0.92 }}
                                onClick={() => {
                                    triggerHaptic();
                                    onClose();
                                }}
                                className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/90 dark:bg-[#15161A]/90 backdrop-blur-xl border border-black/10 dark:border-white/12 shadow-[0_8px_24px_rgba(0,0,0,0.18)] flex items-center justify-center text-zinc-800 dark:text-zinc-100 hover:bg-amber-400 hover:text-black dark:hover:bg-amber-400 dark:hover:text-black hover:border-amber-400 transition-all cursor-pointer"
                                title="الرجوع للخلف"
                            >
                                <ArrowRight size={18} />
                            </motion.button>

                            {/* Floating Surah & Page Title Capsule */}
                            <div className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/90 dark:bg-[#15161A]/90 backdrop-blur-xl border border-black/10 dark:border-white/12 shadow-[0_8px_24px_rgba(0,0,0,0.16)]">
                                <span className="text-amber-500 font-bold text-xs">۞</span>
                                <span className="font-amiri font-bold text-sm sm:text-base text-zinc-900 dark:text-zinc-100 leading-none">
                                    سورة {pageInfo.surahName}
                                </span>
                                <span className="text-zinc-300 dark:text-zinc-600 text-xs">•</span>
                                <span className="text-xs font-sans text-zinc-500 dark:text-zinc-400 font-bold">
                                    صـ {toArabicNumerals(pageNumber)}
                                </span>
                            </div>
                        </div>

                        {/* Left Group: Floating Action Pill with Requested Buttons */}
                        <div className="flex items-center gap-1 sm:gap-1.5 p-1 rounded-full bg-white/90 dark:bg-[#15161A]/90 backdrop-blur-xl border border-black/10 dark:border-white/12 shadow-[0_8px_24px_rgba(0,0,0,0.18)] pointer-events-auto">
                            {/* 1. زر الحفظ (Bookmark) */}
                            <motion.button
                                whileTap={{ scale: 0.9 }}
                                onClick={toggleBookmark}
                                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                                    isBookmarked
                                        ? 'bg-rose-500 text-white shadow-xs'
                                        : 'text-zinc-600 dark:text-zinc-300 hover:text-rose-500 hover:bg-black/5 dark:hover:bg-white/10'
                                }`}
                                title={isBookmarked ? "إزالة العلامة المرجعية" : "حفظ علامة القراءة في هذه الصفحة"}
                            >
                                <Bookmark size={16} fill={isBookmarked ? "currentColor" : "none"} />
                            </motion.button>

                            {/* 2. زر عرض الآيات والتفسير */}
                            <motion.button
                                whileTap={{ scale: 0.9 }}
                                onClick={() => {
                                    triggerHaptic();
                                    setIsPageAyahsSheetOpen(true);
                                }}
                                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:text-amber-500 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                                title="عرض آيات وتفسير الصفحة"
                            >
                                <List size={16} />
                            </motion.button>

                            {/* 3. زر إعدادات المصحف ومظهر الورق */}
                            <motion.button
                                whileTap={{ scale: 0.9 }}
                                onClick={() => {
                                    triggerHaptic();
                                    setIsFocusBoardOpen(true);
                                }}
                                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:text-amber-500 hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                                title="إعدادات المصحف ومظهر الورق"
                            >
                                <Sliders size={16} />
                            </motion.button>

                            {/* 4. زر عدم التشتيت (Zen Mode) */}
                            <motion.button
                                whileTap={{ scale: 0.9 }}
                                onClick={handleToggleZenMode}
                                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                                    isQuietMode 
                                        ? 'bg-amber-400 text-neutral-950 font-bold shadow-xs' 
                                        : 'text-zinc-600 dark:text-zinc-300 hover:text-amber-500 hover:bg-black/5 dark:hover:bg-white/10'
                                }`}
                                title={isQuietMode ? "الخروج من وضع عدم التشتيت" : "تفعيل وضع عدم التشتيت (الهدوء)"}
                            >
                                {isQuietMode ? <EyeOff size={16} /> : <Eye size={16} />}
                            </motion.button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* MAIN MUSHAF PAGE CANVAS VIEWPORT */}
            <div 
                ref={scrollContainerRef}
                className="flex-1 w-full overflow-y-auto overflow-x-hidden no-scrollbar flex flex-col items-center justify-center relative z-10 pt-16 pb-28 sm:pb-24 touch-pan-y"
                onClick={handleCanvasInteraction}
            >
                <div className="w-full max-w-2xl px-2 sm:px-6 flex flex-col items-center justify-center min-h-[85vh]">
                    
                    {/* Realistic 3D Paper Stage with Pinch-to-Zoom Touch Listener */}
                    <div 
                        className="w-full relative flex items-center justify-center"
                        style={{ perspective: '1600px' }}
                        onTouchStart={handleTouchStart}
                        onTouchMove={handleTouchMove}
                        onTouchEnd={handleTouchEnd}
                    >
                        {/* Visual Under-Page Sheet (Simulates paper beneath the page being curled) */}
                        <div 
                            className="absolute inset-0 rounded-[28px] sm:rounded-[36px] border pointer-events-none opacity-40 scale-[0.985] translate-y-1.5"
                            style={{
                                backgroundColor: parchmentStyles.pagePaperBg,
                                borderColor: parchmentStyles.gold + '30',
                                boxShadow: '0 10px 30px rgba(0,0,0,0.12)'
                            }}
                        />

                        {/* Authentic Physical Mushaf Book Binding Frame with Real Paper Drag */}
                        <motion.div 
                            key={`page-${pageNumber}-${displayMode}`}
                            drag={zoomLevel <= 1.08 ? "x" : false}
                            dragConstraints={{ left: 0, right: 0 }}
                            dragElastic={0.65}
                            onDragStart={() => setIsDraggingPage(true)}
                            onDrag={(_, info) => {
                                setDragOffset(info.offset.x);
                            }}
                            onDragEnd={(_, info) => {
                                setIsDraggingPage(false);
                                const threshold = 60;
                                const vx = info.velocity.x;
                                if (info.offset.x < -threshold || vx < -220) {
                                    // Dragged Left -> Next page in Arabic RTL Mushaf
                                    if (pageNumber < 604) {
                                        handleNextPage();
                                    }
                                } else if (info.offset.x > threshold || vx > 220) {
                                    // Dragged Right -> Previous page in Arabic RTL Mushaf
                                    if (pageNumber > 1) {
                                        handlePrevPage();
                                    }
                                }
                                setDragOffset(0);
                            }}
                            initial={{ 
                                opacity: 0.5, 
                                rotateY: turnDirection === 'next' ? 32 : -32,
                                scale: 0.97
                            }}
                            animate={{ 
                                opacity: 1, 
                                rotateY: isDraggingPage ? Math.max(-25, Math.min(25, dragOffset * -0.06)) : 0,
                                scale: 1 
                            }}
                            exit={{ 
                                opacity: 0, 
                                rotateY: turnDirection === 'next' ? -32 : 32,
                                scale: 0.97 
                            }}
                            transition={{ type: "spring", stiffness: 320, damping: 28 }}
                            className="w-full relative rounded-[28px] sm:rounded-[36px] overflow-hidden shadow-2xl transition-shadow duration-300 border cursor-grab active:cursor-grabbing select-none"
                            style={{ 
                                backgroundColor: parchmentStyles.pagePaperBg,
                                borderColor: parchmentStyles.gold + '40',
                                transformOrigin: dragOffset < 0 ? 'right center' : 'left center',
                                boxShadow: isDraggingPage 
                                    ? (dragOffset < 0 
                                        ? '-24px 20px 50px rgba(0,0,0,0.35)' 
                                        : '24px 20px 50px rgba(0,0,0,0.35)') 
                                    : undefined
                            }}
                        >
                            {/* Dynamic Paper Curl Light & Shadow Overlay */}
                            {isDraggingPage && Math.abs(dragOffset) > 6 && (
                                <div 
                                    className="absolute inset-0 pointer-events-none z-30 transition-opacity duration-150"
                                    style={{
                                        background: dragOffset < 0
                                            ? `linear-gradient(to left, rgba(0,0,0,0.18) 0%, rgba(255,255,255,0.22) 16%, rgba(0,0,0,0.06) 40%, transparent 70%)`
                                            : `linear-gradient(to right, rgba(0,0,0,0.18) 0%, rgba(255,255,255,0.22) 16%, rgba(0,0,0,0.06) 40%, transparent 70%)`,
                                        boxShadow: dragOffset < 0 
                                            ? `inset 14px 0 28px rgba(0,0,0,0.18)`
                                            : `inset -14px 0 28px rgba(0,0,0,0.18)`
                                    }}
                                />
                            )}
                        {/* Pinned Real Bookmark Satin Ribbon */}
                        {isBookmarked && (
                            <div 
                                className="absolute top-0 right-10 z-30 w-7 h-16 shadow-md transition-all pointer-events-none"
                                style={{ backgroundColor: parchmentStyles.ribbonColor }}
                            >
                                <div 
                                    className="absolute bottom-0 inset-x-0 h-4 bg-transparent border-l-[14px] border-r-[14px] border-b-[10px] border-b-transparent"
                                    style={{
                                        borderLeftColor: parchmentStyles.ribbonColor,
                                        borderRightColor: parchmentStyles.ribbonColor
                                    }}
                                />
                            </div>
                        )}

                        {/* Top Ornate Header Cartouche (ترويسة الصفحة لمصحف المدينة النبوية) */}
                        <div className="w-full px-4 sm:px-8 pt-4 pb-2 border-b flex items-center justify-between"
                             style={{ borderColor: parchmentStyles.gold + '25' }}>
                            {/* Right: Surah Name in Ornate Cartouche */}
                            <div className={`px-3 py-1 rounded-xl border flex items-center gap-1.5 shadow-2xs ${parchmentStyles.cartoucheBg}`}>
                                <span className="text-[10px] text-amber-500 font-bold">۞</span>
                                <span className="font-amiri font-bold text-sm leading-none">
                                    سورة {pageInfo.surahName}
                                </span>
                            </div>

                            {/* Center: Mushaf Medina Emblem */}
                            <div className="hidden sm:flex flex-col items-center opacity-70">
                                <span className="text-[9px] font-amiri font-bold tracking-[0.2em]" style={{ color: parchmentStyles.gold }}>
                                    مُصْحَفُ المَدِينَةِ النَّبَوِيَّةِ
                                </span>
                                <span className="text-[7px] text-zinc-400 font-sans">برواية حفص عن عاصم</span>
                            </div>

                            {/* Left: Juz & Hizb in Ornate Cartouche */}
                            <div className={`px-3 py-1 rounded-xl border flex items-center gap-1.5 shadow-2xs ${parchmentStyles.cartoucheBg}`}>
                                <span className="font-amiri font-bold text-xs leading-none">
                                    الجزء {toArabicNumerals(pageInfo.juz)}
                                </span>
                                <span className="text-[9px] opacity-60">|</span>
                                <span className="font-amiri font-bold text-xs leading-none">
                                    حزب {toArabicNumerals(pageInfo.hizb)}
                                </span>
                            </div>
                        </div>

                        {/* PAGE BODY: Image/SVG or Uthmanic Text */}
                        <div className="w-full p-2 sm:p-5 flex items-center justify-center relative min-h-[520px]">
                            
                            {displayMode === 'mushaf_page' ? (
                                /* 1. AUTHENTIC VECTOR / IMAGE MUSHAF VIEW (مطابق للمصحف الحقيقي) */
                                <div className="w-full relative flex flex-col items-center justify-center">
                                    {imageLoading && (
                                        <div className="absolute inset-0 flex flex-col items-center justify-center z-20 bg-transparent">
                                            <div className="w-10 h-10 border-3 border-amber-500/20 border-t-amber-500 rounded-full animate-spin mb-3" />
                                            <span className="text-xs font-bold font-amiri text-zinc-500">جاري عرض الصفحة المباركة...</span>
                                        </div>
                                    )}

                                    {!imageError ? (
                                        <div 
                                            className="w-full flex items-center justify-center transition-transform duration-200"
                                            style={{ transform: `scale(${zoomLevel})` }}
                                        >
                                            <img 
                                                src={mirrorUrls[mirrorIndex] || getQuranPageSvgUrl(pageNumber)}
                                                alt={`صفحة القرآن الكريم رقم ${pageNumber}`}
                                                className={`w-full max-w-xl h-auto object-contain transition-opacity duration-300 ${
                                                    imageLoading ? 'opacity-0' : 'opacity-100'
                                                }`}
                                                style={{ filter: parchmentStyles.imageFilter }}
                                                onLoad={() => setImageLoading(false)}
                                                onError={handleImageError}
                                                loading="eager"
                                            />
                                        </div>
                                    ) : (
                                        /* Graceful fallback to Uthmani text if network fails completely */
                                        <div className="w-full p-6 text-center space-y-4">
                                            <AlertCircle className="w-10 h-10 text-amber-500 mx-auto" />
                                            <p className="text-sm font-bold text-zinc-600 dark:text-zinc-300 font-amiri">
                                                تعذر تحميل صورة الصفحة، تم تفعيل العرض النصي العثماني المباشر.
                                            </p>
                                            <button 
                                                onClick={() => {
                                                    setImageError(false);
                                                    setImageLoading(true);
                                                    setMirrorIndex(0);
                                                }}
                                                className="px-4 py-2 rounded-full bg-amber-400 text-black text-xs font-bold flex items-center gap-1.5 mx-auto"
                                            >
                                                <RefreshCw size={14} />
                                                <span>إعادة محاولة تحميل الصفحة المصورة</span>
                                            </button>
                                        </div>
                                    )}

                                    {/* Subtle interactive tap hint to read tafseer */}
                                    <div className="mt-2 text-center">
                                        <button
                                            onClick={() => setIsPageAyahsSheetOpen(true)}
                                            className="text-[11px] font-bold text-amber-600 dark:text-amber-400/90 hover:underline flex items-center gap-1 mx-auto cursor-pointer"
                                        >
                                            <Sparkles size={12} />
                                            <span>اضغط لعرض تفسير وتلاوة آيات الصفحة ({pageContent.length} آية)</span>
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                /* 2. UTHMANI TEXT VIEW (النص القرآني التفاعلي) */
                                <div className="w-full px-4 sm:px-6 py-4">
                                    {loadingText ? (
                                        <div className="py-20 text-center text-xs font-bold text-zinc-500">
                                            جاري جلب الآيات الكريمة...
                                        </div>
                                    ) : (
                                        <div 
                                            className="font-amiri text-justify leading-[2.8] select-text"
                                            style={{ 
                                                fontSize: `${fontSize}px`, 
                                                color: parchmentStyles.text === 'text-slate-900' ? '#0f172a' : undefined 
                                            }}
                                        >
                                            {pageContent.map((ayah) => {
                                                const isPlaying = playingAyah?.number === ayah.number;
                                                const showSurahHeader = ayah.numberInSurah === 1;
                                                const showBismillah = showSurahHeader && ayah.surah?.number !== 1 && ayah.surah?.number !== 9;

                                                return (
                                                    <React.Fragment key={ayah.number}>
                                                        {showSurahHeader && (
                                                            <div className="w-full text-center my-8 py-6 rounded-2xl border border-amber-500/30 bg-amber-500/5 relative overflow-hidden shadow-2xs">
                                                                <div className="text-2xl sm:text-3xl font-black font-amiri text-amber-600 dark:text-amber-400 drop-shadow-xs">
                                                                    سورة {ayah.surah?.name}
                                                                </div>
                                                                {showBismillah && (
                                                                    <div className="text-xl font-bold font-amiri text-amber-500/90 mt-2">
                                                                        بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}

                                                        <span 
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                triggerHaptic();
                                                                setSelectedAyah(ayah);
                                                            }}
                                                            className={`inline rounded-xl px-1.5 py-0.5 cursor-pointer transition-colors ${
                                                                isPlaying ? 'bg-amber-500/25 text-amber-400 font-bold' : 'hover:bg-amber-500/10'
                                                            }`}
                                                        >
                                                            {ayah.text}
                                                            {/* Ayah End Medallion */}
                                                            <span className="inline-flex items-center justify-center mx-1.5 px-1.5 py-0.5 rounded-full border border-amber-500/30 text-amber-600 dark:text-amber-400 text-[0.65em] font-sans font-bold translate-y-[-2px]">
                                                                {toArabicNumerals(ayah.numberInSurah)}
                                                            </span>
                                                        </span>
                                                    </React.Fragment>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            )}

                        </div>

                        {/* Bottom Ornate Page Footer (تذييل الصفحة ورقم الصفحة القرآني) */}
                        <div className="w-full py-3 px-6 border-t flex items-center justify-between"
                             style={{ borderColor: parchmentStyles.gold + '25' }}>
                            {/* Previous page trigger */}
                            <button
                                onClick={handlePrevPage}
                                disabled={pageNumber === 1}
                                className="text-[11px] font-bold text-zinc-500 hover:text-amber-500 disabled:opacity-20 flex items-center gap-1 cursor-pointer"
                            >
                                <ChevronRight size={14} />
                                <span>السابقة</span>
                            </button>

                            {/* Centered Page Number Islamic Medallion */}
                            <div className="flex items-center gap-2">
                                <div 
                                    className="w-8 h-8 rounded-full border flex items-center justify-center shadow-xs"
                                    style={{ 
                                        borderColor: parchmentStyles.gold,
                                        backgroundColor: parchmentStyles.gold + '15'
                                    }}
                                >
                                    <span className="font-amiri font-black text-sm" style={{ color: parchmentStyles.gold }}>
                                        {toArabicNumerals(pageNumber)}
                                    </span>
                                </div>
                            </div>

                            {/* Next page trigger */}
                            <button
                                onClick={handleNextPage}
                                disabled={pageNumber === 604}
                                className="text-[11px] font-bold text-zinc-500 hover:text-amber-500 disabled:opacity-20 flex items-center gap-1 cursor-pointer"
                            >
                                <span>التالية</span>
                                <ChevronLeft size={14} />
                            </button>
                        </div>
                    </motion.div>
                    </div>

                </div>
            </div>

            {/* FLOATING PAGE TURN NAVIGATION ARROWS (Google Material 3 FABs) */}
            <AnimatePresence>
                {showControls && !isQuietMode && (
                    <>
                        <motion.button 
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 20 }}
                            onClick={handlePrevPage}
                            disabled={pageNumber === 1}
                            className="fixed right-3 sm:right-6 top-1/2 -translate-y-1/2 z-[210] w-12 h-12 bg-white/90 dark:bg-[#1E1F24]/90 backdrop-blur-xl border border-black/10 dark:border-white/10 rounded-full flex items-center justify-center text-[var(--card-text)] hover:bg-amber-400 hover:text-black transition-all active:scale-90 shadow-xl disabled:opacity-20 cursor-pointer"
                            title="الصفحة السابقة (انتقال للخلف)"
                        >
                            <ChevronRight className="w-5 h-5" />
                        </motion.button>
                        
                        <motion.button 
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            onClick={handleNextPage}
                            disabled={pageNumber === 604}
                            className="fixed left-3 sm:left-6 top-1/2 -translate-y-1/2 z-[210] w-12 h-12 bg-white/90 dark:bg-[#1E1F24]/90 backdrop-blur-xl border border-black/10 dark:border-white/10 rounded-full flex items-center justify-center text-[var(--card-text)] hover:bg-amber-400 hover:text-black transition-all active:scale-90 shadow-xl disabled:opacity-20 cursor-pointer"
                            title="الصفحة التالية (انتقال للأمام)"
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </motion.button>
                    </>
                )}
            </AnimatePresence>

            {/* BOTTOM FLOATING SCRUBBER BAR (Google Material 3) */}
            <AnimatePresence>
                {showControls && !isQuietMode && (
                    <motion.div 
                        initial={{ y: 60, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 60, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed bottom-[5.25rem] sm:bottom-[5.5rem] inset-x-4 max-w-md mx-auto z-[210] bg-white/95 dark:bg-[#1A1B20]/95 backdrop-blur-2xl border border-black/10 dark:border-white/10 rounded-[26px] p-2.5 sm:p-3 shadow-2xl flex flex-col gap-2"
                    >
                        {/* Slider with Arabic Range indicators */}
                        <div className="flex items-center gap-2.5 px-2">
                            <span className="text-[10px] font-mono font-bold text-zinc-400">١</span>
                            <div className="flex-1 relative flex items-center">
                                <input 
                                    type="range"
                                    min="1"
                                    max="604"
                                    value={sliderValue}
                                    onChange={(e) => {
                                        const val = parseInt(e.target.value);
                                        setSliderValue(val);
                                    }}
                                    onMouseUp={() => {
                                        triggerHaptic();
                                        setPageNumber(sliderValue);
                                    }}
                                    onTouchEnd={() => {
                                        triggerHaptic();
                                        setPageNumber(sliderValue);
                                    }}
                                    className="w-full h-1.5 bg-black/10 dark:bg-white/15 rounded-lg appearance-none cursor-pointer accent-amber-400"
                                />
                            </div>
                            <span className="text-[10px] font-mono font-bold text-zinc-400">٦٠٤</span>
                        </div>

                        {/* Bottom Actions Row */}
                        <div className="flex items-center justify-between text-xs pt-1 border-t border-black/5 dark:border-white/5 font-sans">
                            {/* Page Indicator & Direct Jump button */}
                            <button
                                onClick={() => {
                                    triggerHaptic();
                                    setIsJumpDialogOpen(true);
                                }}
                                className="px-3 py-1 rounded-full bg-amber-400/15 hover:bg-amber-400/25 text-amber-800 dark:text-amber-300 font-bold flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all"
                            >
                                <span>صفحة {toArabicNumerals(pageNumber)} من ٦٠٤</span>
                                <span className="text-[10px] opacity-75">(انتقال)</span>
                            </button>

                            {/* Zoom controls for Image view */}
                            {displayMode === 'mushaf_page' && (
                                <div className="flex items-center gap-1 bg-black/5 dark:bg-white/5 rounded-full p-0.5 border border-black/5 dark:border-white/10">
                                    <button 
                                        onClick={() => {
                                            setZoomLevel(prev => {
                                                const next = Math.max(0.8, Number((prev - 0.1).toFixed(2)));
                                                triggerZoomBadge();
                                                return next;
                                            });
                                        }}
                                        className="w-6 h-6 rounded-full flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:text-black dark:hover:text-white active:scale-90"
                                        title="تصغير"
                                    >
                                        <ZoomOut size={12} />
                                    </button>
                                    <span className="text-[10px] font-mono px-1 font-bold">{Math.round(zoomLevel * 100)}%</span>
                                    <button 
                                        onClick={() => {
                                            setZoomLevel(prev => {
                                                const next = Math.min(2.5, Number((prev + 0.1).toFixed(2)));
                                                triggerZoomBadge();
                                                return next;
                                            });
                                        }}
                                        className="w-6 h-6 rounded-full flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:text-black dark:hover:text-white active:scale-90"
                                        title="تكبير"
                                    >
                                        <ZoomIn size={12} />
                                    </button>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* GOOGLE MATERIAL 3 CAPSULE AUDIO PLAYER (CENTERED) */}
            <QuranCapsulePlayer
                isPlaying={isPagePlaying}
                currentAyahNumberInSurah={playingAyah ? playingAyah.numberInSurah : null}
                totalAyahs={pageContent.length}
                surahName={pageInfo.surahName}
                statusLabel={`ص ${toArabicNumerals(pageNumber)}`}
                subStatusLabel={playingAyah ? `آية ${toArabicNumerals(playingAyah.numberInSurah)}` : undefined}
                selectedReciter={selectedReciter}
                onSelectReciter={(r) => {
                    setSelectedReciter(r);
                    if (isPagePlaying && playingAyah) {
                        playAyahAtIndex(currentAudioIndex);
                    }
                }}
                onTogglePlay={handleTogglePlay}
                onNextAyah={handleNextAyah}
                onPrevAyah={handlePrevAyah}
                nextTitle={isPagePlaying ? 'الآية التالية' : 'الصفحة التالية'}
                prevTitle={isPagePlaying ? 'الآية السابقة' : 'الصفحة السابقة'}
                repeatMode={repeatMode}
                onToggleRepeat={handleToggleRepeat}
                isZenMode={isQuietMode}
                onToggleZenMode={handleToggleZenMode}
                isVisible={showControls || isPagePlaying}
                onDrawerOpenChange={(isOpen) => setIsReciterDrawerOpen(isOpen)}
            />

            {/* JUMP TO PAGE DIALOG */}
            <AnimatePresence>
                {isJumpDialogOpen && (
                    <div className="fixed inset-0 z-[300] bg-black/70 backdrop-blur-md flex items-center justify-center p-4"
                         onClick={() => setIsJumpDialogOpen(false)}>
                        <motion.div 
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={e => e.stopPropagation()}
                            className="bg-white dark:bg-zinc-900 border border-black/10 dark:border-white/10 rounded-[28px] p-6 w-full max-w-sm shadow-2xl text-center space-y-4"
                        >
                            <h3 className="text-lg font-black font-amiri text-zinc-900 dark:text-white">الانتقال إلى صفحة في المصحف</h3>
                            <p className="text-xs text-zinc-500 font-sans">أدخل رقم الصفحة من ١ إلى ٦٠٤</p>

                            <form onSubmit={handleJumpSubmit} className="space-y-4">
                                <input 
                                    type="number"
                                    min="1"
                                    max="604"
                                    value={jumpInput}
                                    onChange={(e) => setJumpInput(e.target.value)}
                                    placeholder="رقم الصفحة..."
                                    autoFocus
                                    className="w-full h-12 text-center text-xl font-mono font-bold bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-2xl outline-none focus:border-amber-400 text-zinc-900 dark:text-white"
                                />

                                <div className="flex gap-2">
                                    <button 
                                        type="button"
                                        onClick={() => setIsJumpDialogOpen(false)}
                                        className="flex-1 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 text-xs font-bold text-zinc-600 dark:text-zinc-300"
                                    >
                                        إلغاء
                                    </button>
                                    <button 
                                        type="submit"
                                        disabled={!jumpInput}
                                        className="flex-1 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black text-xs font-bold disabled:opacity-40"
                                    >
                                        انتقال الآن
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* PAGE AYAHS & TAFSEER DRAWER */}
            <AnimatePresence>
                {isPageAyahsSheetOpen && (
                    <div className="fixed inset-0 z-[280] flex items-end">
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                            onClick={() => setIsPageAyahsSheetOpen(false)}
                        />
                        <motion.div 
                            initial={{ y: "100%" }}
                            animate={{ y: 0 }}
                            exit={{ y: "100%" }}
                            transition={{ type: "spring", damping: 28, stiffness: 350 }}
                            className="relative w-full max-w-lg mx-auto bg-white dark:bg-zinc-950 border-t border-black/10 dark:border-white/10 rounded-t-[36px] p-6 z-[290] max-h-[80vh] flex flex-col"
                        >
                            <div className="w-12 h-1 bg-zinc-300 dark:bg-zinc-700 rounded-full mx-auto mb-4" />
                            
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h4 className="text-lg font-black font-amiri text-zinc-900 dark:text-white">
                                        آيات صفحة {toArabicNumerals(pageNumber)} • سورة {pageInfo.surahName}
                                    </h4>
                                    <p className="text-[11px] text-zinc-500 font-sans">اضغط على أي آية لسماع تلاوتها أو قراءة تفسيرها</p>
                                </div>
                                <button 
                                    onClick={() => setIsPageAyahsSheetOpen(false)}
                                    className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/5 flex items-center justify-center text-zinc-500"
                                >
                                    <X size={16} />
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto no-scrollbar space-y-2.5 divide-y divide-black/5 dark:divide-white/5">
                                {pageContent.map((ayah) => (
                                    <div 
                                        key={ayah.number}
                                        onClick={() => {
                                            triggerHaptic();
                                            setSelectedAyah(ayah);
                                            setIsPageAyahsSheetOpen(false);
                                        }}
                                        className="pt-3 first:pt-0 p-3 rounded-2xl hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors"
                                    >
                                        <div className="flex items-center justify-between mb-1.5">
                                            <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 font-sans">
                                                الآية {toArabicNumerals(ayah.numberInSurah)}
                                            </span>
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handlePlayAyah(ayah);
                                                    }}
                                                    className="w-7 h-7 rounded-full bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 flex items-center justify-center"
                                                >
                                                    {playingAyah?.number === ayah.number ? <Pause size={12} /> : <Play size={12} className="ms-0.5" />}
                                                </button>
                                            </div>
                                        </div>
                                        <p className="font-amiri text-base text-zinc-800 dark:text-zinc-200 leading-relaxed text-right">
                                            {ayah.text}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* FOCUS & READING CUSTOMIZATION MODAL */}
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
                            className="relative w-full max-w-lg mx-auto bg-white dark:bg-zinc-950 border-t border-black/10 dark:border-white/10 rounded-t-[36px] p-6 pb-10 z-[290] overflow-y-auto no-scrollbar max-h-[85vh]"
                        >
                            <div className="w-12 h-1 bg-zinc-300 dark:bg-zinc-700 rounded-full mx-auto mb-6" />

                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                                        <Sparkles className="w-5 h-5" />
                                    </div>
                                    <div className="flex flex-col text-right">
                                        <h4 className="text-lg font-black font-amiri text-zinc-900 dark:text-white leading-tight">تخصيص تجربة المصحف</h4>
                                        <span className="text-[10px] text-zinc-500 font-sans">تعديل الورق، الخطوط، والهدوء</span>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => setIsFocusBoardOpen(false)}
                                    className="w-9 h-9 rounded-full bg-black/5 dark:bg-white/5 flex items-center justify-center text-zinc-500 cursor-pointer"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            <div className="space-y-5 font-sans">
                                {/* Parchments / Themes */}
                                <div className="space-y-2">
                                    <span className="text-xs font-black text-zinc-700 dark:text-zinc-300 block text-right">ألوان ورق المصحف المبارك</span>
                                    <div className="grid grid-cols-2 gap-2">
                                        {[
                                            { id: 'classic_medina', name: 'ورق مصحف المدينة', label: 'طبيعي دافئ مريح', bg: '#FBF8EF' },
                                            { id: 'classic_kaaba', name: 'المصحف الليلي الملكي', label: 'داكن مذهب فاخر', bg: '#0B0C0E' },
                                            { id: 'olive_garden', name: 'أخضر الروضة الشريفة', label: 'زمردي هادئ', bg: '#0B1A14' },
                                            { id: 'ancient_parchment', name: 'مخطوطة عتيقة', label: 'تراثي أصيل', bg: '#F5EED9' },
                                            { id: 'pure_white', name: 'النهار الصافي', label: 'أبيض حديث', bg: '#FFFFFF' }
                                        ].map(item => (
                                            <button
                                                key={item.id}
                                                onClick={() => {
                                                    triggerHaptic();
                                                    setParchment(item.id as ParchmentType);
                                                }}
                                                className={`p-3 rounded-2xl border text-right transition-all flex items-center justify-between cursor-pointer ${
                                                    parchment === item.id 
                                                        ? 'bg-amber-500/15 border-amber-500 text-amber-700 dark:text-amber-300 font-bold shadow-xs' 
                                                        : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400'
                                                }`}
                                            >
                                                <div className="flex flex-col">
                                                    <span className="text-xs font-bold">{item.name}</span>
                                                    <span className="text-[8px] text-zinc-500">{item.label}</span>
                                                </div>
                                                <div className="w-5 h-5 rounded-full border border-black/10 dark:border-white/10 shrink-0" style={{ backgroundColor: item.bg }} />
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* 3. Font Sizing (For Text Mode) */}
                                {displayMode === 'uthmani_text' && (
                                    <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 space-y-3">
                                        <div className="flex items-center justify-between text-right">
                                            <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300">حجم الخط القرآني</span>
                                            <span className="text-xs font-bold font-mono text-amber-500">{toArabicNumerals(fontSize)}px</span>
                                        </div>
                                        <div className="flex gap-2">
                                            <button 
                                                onClick={() => { triggerHaptic(); setFontSize(prev => Math.max(16, prev - 2)); }}
                                                className="flex-1 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm font-bold"
                                            >-</button>
                                            <button 
                                                onClick={() => { triggerHaptic(); setFontSize(prev => Math.min(48, prev + 2)); }}
                                                className="flex-1 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-sm font-bold"
                                            >+</button>
                                        </div>
                                    </div>
                                )}

                                {/* Quick Reciter Capsule Notice */}
                                <div className="p-3.5 rounded-2xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-between text-right">
                                    <div className="flex flex-col">
                                        <span className="text-xs font-bold text-amber-900 dark:text-amber-200">القارئ للتلاوة: {selectedReciter.name}</span>
                                        <span className="text-[10px] text-zinc-500 dark:text-zinc-400">يمكنك تبديل القراء مباشرة من كبسولة المشغل السريعة بالأسفل</span>
                                    </div>
                                    <Headphones className="w-5 h-5 text-amber-500 shrink-0" />
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* AYAH ACTION PANEL MODAL */}
            <AnimatePresence>
                {selectedAyah && (
                    <div className="fixed inset-0 z-[320] flex items-end">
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

        </motion.div>
    );
};

export default MushafView;
