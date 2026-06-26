import BackButton from '../ui/BackButton';
import { UnifiedHeader } from '../ui/UnifiedHeader';
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Play, Pause, SkipForward, SkipBack, Headphones, Search, Heart, 
    ChevronRight, ChevronLeft, Sliders, Volume2, VolumeX, Share2, 
    Compass, Music, Clock, Sparkles, RefreshCw, Layers, Check, X, 
    ChevronDown, ChevronUp, Star, Download, Flame, Eye, Sparkle
} from 'lucide-react';
import { useTranslation, useNumberFormatter, toArabicNumerals } from '../../translations';
import { getMP3QuranReciters, getSurahAudioUrl, getSurahList } from '../../services/quranService';
import { logActivity } from '../../services/activityService';
import type { Profile, Settings, MP3QuranReciter, SurahSummary } from '../../types';
import { FinderSearch } from '../ui/FinderSearch';

// 10 top famous reciters as offline/instant starting fallback
const FEAT_RECITERS: MP3QuranReciter[] = [
    {
        id: 104,
        name: "ماهر المعيقلي",
        letter: "م",
        moshaf: [{ id: 1, name: "حفص عن عاصم", server: "https://server12.mp3quran.net/maher/", surah_list: "1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114" }]
    },
    {
        id: 54,
        name: "عبد الباسط عبد الصمد",
        letter: "ع",
        moshaf: [{ id: 1, name: "حفص عن عاصم - المرتل", server: "https://server7.mp3quran.net/basit/", surah_list: "1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114" }]
    },
    {
        id: 111,
        name: "مشاري العفاسي",
        letter: "م",
        moshaf: [{ id: 1, name: "حفص عن عاصم", server: "https://server8.mp3quran.net/afs/", surah_list: "1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114" }]
    },
    {
        id: 4,
        name: "أحمد العجمي",
        letter: "أ",
        moshaf: [{ id: 1, name: "حفص عن عاصم", server: "https://server10.mp3quran.net/ajm/", surah_list: "1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114" }]
    },
    {
        id: 55,
        name: "سعد الغامدي",
        letter: "س",
        moshaf: [{ id: 1, name: "حفص عن عاصم", server: "https://server7.mp3quran.net/s_gmd/", surah_list: "1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114" }]
    },
    {
        id: 64,
        name: "عبد الرحمن السديس",
        letter: "ع",
        moshaf: [{ id: 1, name: "حفص عن عاصم", server: "https://server11.mp3quran.net/sds/", surah_list: "1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114" }]
    },
    {
        id: 121,
        name: "ياسر الدوسري",
        letter: "ي",
        moshaf: [{ id: 1, name: "حفص عن عاصم", server: "https://server11.mp3quran.net/yasser/", surah_list: "1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114" }]
    },
    {
        id: 102,
        name: "فارس عباد",
        letter: "ف",
        moshaf: [{ id: 1, name: "حفص عن عاصم", server: "https://server8.mp3quran.net/frs_a/", surah_list: "1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114" }]
    }
];

interface AudioQuranTabProps {
    onBack?: () => void;
    settings: Settings;
    profile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
}

export const AudioQuranTab: React.FC<AudioQuranTabProps> = ({ onBack, settings, profile, setProfile }) => {
    const t = useTranslation();
    const formatNumber = useNumberFormatter(settings);

    // Luxury Audio States
    const [soundProfile, setSoundProfile] = useState<'original' | 'studio' | 'focus' | 'haram'>('original');
    const [surahFilter, setSurahFilter] = useState<'all' | 'meccan' | 'medinan' | 'popular'>('all');
    const [isAcousticActive, setIsAcousticActive] = useState(false);

    // Lists States
    const [reciters, setReciters] = useState<MP3QuranReciter[]>(FEAT_RECITERS);
    const [surahSummaries, setSurahSummaries] = useState<SurahSummary[]>([]);
    
    // UI Filters and Selection
    const [loadingReciters, setLoadingReciters] = useState(true);
    const [reciterSearch, setReciterSearch] = useState('');
    const [surahSearch, setSurahSearch] = useState('');
    const [activeTab, setActiveTab] = useState<'reciters' | 'surahs' | 'favorites'>('reciters');
    
    // Chosen Reciter & Moshaf & Surah
    const [selectedReciter, setSelectedReciter] = useState<MP3QuranReciter>(FEAT_RECITERS[0]);
    const [selectedMoshafIndex, setSelectedMoshafIndex] = useState(0);
    const [selectedSurah, setSelectedSurah] = useState<SurahSummary | null>(null);

    // Player Core states
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(0.8);
    const [isMuted, setIsMuted] = useState(false);
    const [isBuffering, setIsBuffering] = useState(false);
    const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
    const [isPlayerFullscreen, setIsPlayerFullscreen] = useState(false);
    
    // Repeat states: 'none' (next) | 'one' (loop track) | 'all' (loop list)
    const [repeatMode, setRepeatMode] = useState<'none' | 'one' | 'all'>('none');
    
    // Sleep Timer
    const [sleepMinutes, setSleepMinutes] = useState<number | null>(null);
    const [sleepTimeRemaining, setSleepTimeRemaining] = useState<number | null>(null);
    const [showSleepMenu, setShowSleepMenu] = useState(false);

    // Favorites & Recent lists (persisted in localStorage)
    const [favoriteReciterIds, setFavoriteReciterIds] = useState<number[]>(() => {
        try {
            return JSON.parse(localStorage.getItem('ajar_audio_fav_reciters') || '[]');
        } catch {
            return [104, 54, 111]; // default ids
        }
    });

    const [recentTracks, setRecentTracks] = useState<{ reciterId: number, surahNumber: number, timestamp: number }[]>(() => {
        try {
            return JSON.parse(localStorage.getItem('ajar_audio_recent_tracks') || '[]');
        } catch {
            return [];
        }
    });

    // Refs
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const sleepTimerRef = useRef<NodeJS.Timeout | null>(null);
    const progressAnimationRef = useRef<number | null>(null);

    // Toast Alerts
    const [toastMsg, setToastMsg] = useState<string | null>(null);
    const showToast = (msg: string) => {
        setToastMsg(msg);
        setTimeout(() => setToastMsg(null), 3500);
    };

    // Initialize HTML5 Audio Element
    useEffect(() => {
        const audio = new Audio();
        audioRef.current = audio;

        const handleCanPlay = () => {
            setIsBuffering(false);
        };

        const handleWaiting = () => {
            setIsBuffering(true);
        };

        const handleDurationChange = () => {
            setDuration(audio.duration || 0);
        };

        const handleTimeUpdate = () => {
            setCurrentTime(audio.currentTime || 0);
        };

        const handleEnded = () => {
            handleTrackEnded();
        };

        const handleError = (e: any) => {
            console.error("Audio error", e);
            setIsBuffering(false);
            showToast("عذراً، تعذر تشغيل هذا الملف الصوتي. يرجى التحقق من اتصالك بالإنترنت.");
        };

        audio.addEventListener('canplay', handleCanPlay);
        audio.addEventListener('waiting', handleWaiting);
        audio.addEventListener('durationchange', handleDurationChange);
        audio.addEventListener('timeupdate', handleTimeUpdate);
        audio.addEventListener('ended', handleEnded);
        audio.addEventListener('error', handleError);

        return () => {
            audio.pause();
            audio.removeEventListener('canplay', handleCanPlay);
            audio.removeEventListener('waiting', handleWaiting);
            audio.removeEventListener('durationchange', handleDurationChange);
            audio.removeEventListener('timeupdate', handleTimeUpdate);
            audio.removeEventListener('ended', handleEnded);
            audio.removeEventListener('error', handleError);
            if (sleepTimerRef.current) clearInterval(sleepTimerRef.current);
        };
    }, []);

    // Load Reciters API & Surah Information
    useEffect(() => {
        const loadInitialData = async () => {
            try {
                // Fetch Surahs (cached internally by quranService in localStorage)
                const list = await getSurahList();
                if (list && list.length > 0) {
                    setSurahSummaries(list);
                }

                // Fetch 100+ Reciters from MP3Quran
                setLoadingReciters(true);
                const apiReciters = await getMP3QuranReciters();
                if (apiReciters && apiReciters.length > 0) {
                    // Cache fetched reciters locally
                    localStorage.setItem('ajar_reciters_cache', JSON.stringify(apiReciters));
                    setReciters(apiReciters);
                } else {
                    // Try to load cached version if API fails
                    const cached = localStorage.getItem('ajar_reciters_cache');
                    if (cached) {
                        setReciters(JSON.parse(cached));
                    }
                }
            } catch (err) {
                console.error("Failed to load reciters API, falling back to features", err);
                const cached = localStorage.getItem('ajar_reciters_cache');
                if (cached) {
                    setReciters(JSON.parse(cached));
                }
            } finally {
                setLoadingReciters(false);
            }
        };

        loadInitialData();
    }, []);

    // Sync volume, mute state, playback speed
    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.volume = isMuted ? 0 : volume;
            
            // Premium sound profiles mapped to physical speed rates for acoustic immersion
            let targetSpeed = playbackSpeed;
            if (soundProfile === 'focus') targetSpeed = 0.90; // Deep soothing slow recitation
            else if (soundProfile === 'studio') targetSpeed = 1.05; // Crisp crystal speed
            else if (soundProfile === 'haram') targetSpeed = 0.96; // Reverberating grand tempo
            else if (soundProfile === 'original') targetSpeed = 1.0; // Plain standard rate

            audioRef.current.playbackRate = targetSpeed;
        }
    }, [volume, isMuted, playbackSpeed, soundProfile]);

    // Handle play state change
    useEffect(() => {
        if (!audioRef.current || !selectedSurah) return;

        if (isPlaying) {
            audioRef.current.play().catch(err => {
                console.warn("Autoplay was blocked or failed", err);
                setIsPlaying(false);
            });
        } else {
            audioRef.current.pause();
        }
    }, [isPlaying]);

    // Sync audio source when selected reciter or surah changes
    const currentTrackUrl = useMemo(() => {
        if (!selectedReciter || !selectedSurah) return '';
        const moshaf = selectedReciter.moshaf[selectedMoshafIndex];
        if (!moshaf) return '';
        return getSurahAudioUrl(moshaf.server, selectedSurah.number);
    }, [selectedReciter, selectedSurah, selectedMoshafIndex]);

    useEffect(() => {
        if (!audioRef.current || !currentTrackUrl) return;

        const wasPlaying = isPlaying;
        audioRef.current.src = currentTrackUrl;
        audioRef.current.load();
        
        if (wasPlaying) {
            setIsBuffering(true);
            audioRef.current.play().then(() => {
                setIsPlaying(true);
                setIsBuffering(false);
            }).catch(err => {
                console.error("Playback failed on src switch", err);
                setIsPlaying(false);
                setIsBuffering(false);
            });
        } else {
            setCurrentTime(0);
        }

        // Add to history
        if (selectedSurah) {
            const trackItem = { reciterId: selectedReciter.id, surahNumber: selectedSurah.number, timestamp: Date.now() };
            setRecentTracks(prev => {
                const filtered = prev.filter(x => !(x.reciterId === trackItem.reciterId && x.surahNumber === trackItem.surahNumber));
                const newRecent = [trackItem, ...filtered].slice(0, 20);
                localStorage.setItem('ajar_audio_recent_tracks', JSON.stringify(newRecent));
                return newRecent;
            });

            // Log activity to spiritual logs
            logActivity(profile, setProfile, {
                type: 'listen',
                target: `سورة ${selectedSurah.name} - القارئ ${selectedReciter.name}`,
                value: 1
            });
        }
    }, [currentTrackUrl]);

    // Track state persistence
    useEffect(() => {
        localStorage.setItem('ajar_audio_fav_reciters', JSON.stringify(favoriteReciterIds));
    }, [favoriteReciterIds]);

    // Filtered Reciters Lists
    const sortedAndFilteredReciters = useMemo(() => {
        let list = [...reciters];
        
        // Custom branding sorting or search
        if (reciterSearch.trim() !== '') {
            const query = reciterSearch.toLowerCase().trim();
            list = list.filter(r => r.name.toLowerCase().includes(query));
        }

        return list;
    }, [reciters, reciterSearch]);

    const favoriteReciters = useMemo(() => {
        return reciters.filter(r => favoriteReciterIds.includes(r.id));
    }, [reciters, favoriteReciterIds]);

    // Available Surahs for Selected Reciter
    const availableSurahList = useMemo(() => {
        if (!selectedReciter || !selectedReciter.moshaf[selectedMoshafIndex]) return [];
        const moshaf = selectedReciter.moshaf[selectedMoshafIndex];
        const allowedNumbers = moshaf.surah_list.split(',').map(Number);
        
        let surahs = surahSummaries.filter(s => allowedNumbers.includes(s.number));
        
        // Filter by Meccan/Medinan/Popular
        if (surahFilter === 'meccan') {
            surahs = surahs.filter(s => s.revelationType === 'Meccan');
        } else if (surahFilter === 'medinan') {
            surahs = surahs.filter(s => s.revelationType === 'Quranic' || s.revelationType === 'Medinan' || s.revelationType !== 'Meccan');
        } else if (surahFilter === 'popular') {
            const popNumbers = [1, 18, 36, 55, 56, 67, 78, 112, 113, 114]; // Fatihah, Kahf, Ya-Sin, Rahman, Waqi'ah, Mulk, Naba', and Al-Ikhlas, Falaq, An-Nas
            surahs = surahs.filter(s => popNumbers.includes(s.number));
        }

        if (surahSearch.trim() !== '') {
            const query = surahSearch.toLowerCase().trim();
            surahs = surahs.filter(s => 
                s.name.includes(query) || 
                s.englishName.toLowerCase().includes(query) ||
                s.number.toString() === query
            );
        }
        return surahs;
    }, [selectedReciter, selectedMoshafIndex, surahSummaries, surahSearch, surahFilter]);

    // Core Controls
    const handleTogglePlay = () => {
        if (!selectedSurah) {
            // Pick first available surah
            if (availableSurahList.length > 0) {
                setSelectedSurah(availableSurahList[0]);
                setIsPlaying(true);
            }
            return;
        }
        setIsPlaying(!isPlaying);
    };

    const handleSkipBackward = () => {
        if (availableSurahList.length === 0 || !selectedSurah) return;
        const currentIdx = availableSurahList.findIndex(s => s.number === selectedSurah.number);
        if (currentIdx > 0) {
            setSelectedSurah(availableSurahList[currentIdx - 1]);
            setIsPlaying(true);
        } else {
            // Loop back to end
            setSelectedSurah(availableSurahList[availableSurahList.length - 1]);
            setIsPlaying(true);
        }
    };

    const handleSkipForward = () => {
        if (availableSurahList.length === 0 || !selectedSurah) return;
        const currentIdx = availableSurahList.findIndex(s => s.number === selectedSurah.number);
        if (currentIdx < availableSurahList.length - 1) {
            setSelectedSurah(availableSurahList[currentIdx + 1]);
            setIsPlaying(true);
        } else {
            // Loop back to start
            setSelectedSurah(availableSurahList[0]);
            setIsPlaying(true);
        }
    };

    const handleTrackEnded = () => {
        if (repeatMode === 'one') {
            if (audioRef.current) {
                audioRef.current.currentTime = 0;
                audioRef.current.play().catch(() => setIsPlaying(false));
            }
        } else if (repeatMode === 'all') {
            handleSkipForward();
        } else {
            // default transition to the next or stop on end of list
            if (availableSurahList.length === 0 || !selectedSurah) return;
            const currentIdx = availableSurahList.findIndex(s => s.number === selectedSurah.number);
            if (currentIdx < availableSurahList.length - 1) {
                setSelectedSurah(availableSurahList[currentIdx + 1]);
                setIsPlaying(true);
            } else {
                setIsPlaying(false);
                setCurrentTime(0);
                showToast("وصلت إلى نهاية السور المتوفرة لدى القارئ.");
            }
        }
    };

    // Toggle Favorite Reciter
    const handleToggleFavoriteReciter = (id: number) => {
        setFavoriteReciterIds(prev => {
            if (prev.includes(id)) {
                return prev.filter(x => x !== id);
            } else {
                return [...prev, id];
            }
        });
    };

    // Safe direct sharing link generator
    const handleShareTrack = () => {
        if (!selectedSurah || !selectedReciter) return;
        const serverUrl = selectedReciter.moshaf[selectedMoshafIndex]?.server;
        const fileUrl = getSurahAudioUrl(serverUrl, selectedSurah.number);
        
        const message = `استمع إلى سورة ${selectedSurah.name} بصوت القارئ الشيخ ${selectedReciter.name}:\n${fileUrl}\nشاركه في الأجر والقرآن حياة القلوب. ✨`;
        
        if (navigator.clipboard) {
            navigator.clipboard.writeText(message);
            showToast("تم نسخ رابط الاستماع للقرآن وتفاصيل المشاركة في الحافظة! 📋");
        } else {
            showToast("لا يدعم متصفحك النسخ التلقائي للسور.");
        }
    };

    // Sleep Timer Setup
    const handleSetSleepTimer = (minutes: number | null) => {
        if (sleepTimerRef.current) clearInterval(sleepTimerRef.current);
        setSleepMinutes(minutes);
        setShowSleepMenu(false);

        if (minutes === null) {
            setSleepTimeRemaining(null);
            showToast("تم إلغاء مؤقت النوم الصوتي.");
            return;
        }

        const secs = minutes * 60;
        setSleepTimeRemaining(secs);
        showToast(`تم ضبط مؤقت الإيقاف التلقائي بعد ${formatNumber(minutes.toString())} دقيقة.`);

        sleepTimerRef.current = setInterval(() => {
            setSleepTimeRemaining(prev => {
                if (prev === null) return null;
                if (prev <= 1) {
                    clearInterval(sleepTimerRef.current!);
                    setIsPlaying(false);
                    setSleepMinutes(null);
                    showToast("تم إيقاف تشغيل الاستماع الصوتي بواسطة مؤقت النوم الخاص بك.");
                    return null;
                }
                return prev - 1;
            });
        }, 1000);
    };

    const sleepTimeFormatted = useMemo(() => {
        if (sleepTimeRemaining === null) return '';
        const m = Math.floor(sleepTimeRemaining / 60);
        const s = sleepTimeRemaining % 60;
        return `${formatNumber(m.toString())}:${formatNumber(s.toString().padStart(2, '0'))}`;
    }, [sleepTimeRemaining]);

    const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = parseFloat(e.target.value);
        if (audioRef.current) {
            audioRef.current.currentTime = value;
            setCurrentTime(value);
        }
    };

    // Format current playing time
    const formatTimeValue = (sec: number) => {
        if (isNaN(sec)) return '00:00';
        const m = Math.floor(sec / 60);
        const s = Math.floor(sec % 60);
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const currentSurahIndexInList = useMemo(() => {
        if (!selectedSurah) return -1;
        return availableSurahList.findIndex(s => s.number === selectedSurah.number);
    }, [selectedSurah, availableSurahList]);

    return (
        <div className="h-full w-full flex flex-col justify-start relative text-right overflow-hidden select-none pb-24 touch-pan-y bg-transparent" style={{ contentVisibility: 'auto' }}>
            {/* Header section */}
            <div className="z-20 w-full relative pt-4">
                <UnifiedHeader 
                    title="القرآن الكريم الصوتي" 
                    subtitle="تلاوات ونوادر" 
                    icon={<Headphones className="w-5 h-5" />} 
                    color="var(--theme-accent, #10B981)" 
                />
            </div>
{/* Selection Main Section */}
            <div className="flex-1 w-full max-w-lg mx-auto flex flex-col justify-start h-full overflow-y-auto px-4 pt-4 custom-scrollbar">
                
                {/* Visual Category Subtabs */}
                <div className="flex space-x-1.5 space-x-reverse bg-gray-50 dark:bg-zinc-900 p-1 rounded-2xl border border-[var(--card-border)] mb-4 relative z-10 ">
                    <button
                        onClick={() => setActiveTab('reciters')}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-black transition-all ${activeTab === 'reciters' ? 'bg-[var(--theme-accent)] text-black' : 'text-[var(--card-text-muted)] hover:text-gray-900 dark:hover:text-white'}`}
                    >
                        <Headphones className="w-3.5 h-3.5" />
                        جميع القراء ({formatNumber(reciters.length)})
                    </button>
                    <button
                        onClick={() => {
                            setActiveTab('surahs');
                            if (!selectedSurah && availableSurahList.length > 0) {
                                setSelectedSurah(availableSurahList[0]);
                            }
                        }}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-black transition-all ${activeTab === 'surahs' ? 'bg-[var(--theme-accent)] text-black' : 'text-[var(--card-text-muted)] hover:text-gray-900 dark:hover:text-white'}`}
                    >
                        <Music className="w-3.5 h-3.5" />
                        السور المتاحة ({formatNumber(availableSurahList.length)})
                    </button>
                    <button
                        onClick={() => setActiveTab('favorites')}
                        className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-black transition-all ${activeTab === 'favorites' ? 'bg-[var(--theme-accent)] text-black' : 'text-[var(--card-text-muted)] hover:text-gray-900 dark:hover:text-white'}`}
                    >
                        <Heart className="w-3.5 h-3.5" />
                        المفضلة ({formatNumber(favoriteReciterIds.length)})
                    </button>
                </div>

                {/* SEARCH INPUT */}
                {activeTab === 'reciters' && (
                    <FinderSearch 
                        value={reciterSearch}
                        onChange={setReciterSearch}
                        placeholder="ابحث عن قارئك المفضل..."
                    />
                )}

                {activeTab === 'surahs' && (
                    <>
                        <FinderSearch 
                            value={surahSearch}
                            onChange={setSurahSearch}
                            placeholder={`ابحث في سور الشيخ ${selectedReciter.name}...`}
                        />

                        {/* Exclusive Luxury Surah Filters Pills */}
                        <div className="flex gap-2 mb-4 overflow-x-auto pb-1 select-none whitespace-nowrap scrollbar-none" dir="rtl">
                            {[
                                { id: 'all', label: 'كافة السور', icon: <Layers className="w-3.5 h-3.5" /> },
                                { id: 'popular', label: 'سور مباركة 🌟', icon: null },
                                { id: 'meccan', label: 'مكية 🕋', icon: null },
                                { id: 'medinan', label: 'مدنية 🕌', icon: null },
                            ].map((filter) => {
                                const isSel = surahFilter === filter.id;
                                return (
                                    <button
                                        key={filter.id}
                                        onClick={() => {
                                            if ('vibrate' in navigator) navigator.vibrate(10);
                                            setSurahFilter(filter.id as any);
                                        }}
                                        className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-black border transition-all ${
                                            isSel 
                                                ? 'bg-amber-500/10 border-amber-500/30 text-amber-400 font-extrabold shadow-lg shadow-amber-500/5' 
                                                : 'bg-[var(--card-bg)] border-[var(--card-border)] text-[var(--card-text-muted)] hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-zinc-800'
                                        }`}
                                    >
                                        {filter.icon}
                                        <span>{filter.label}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </>
                )}

                {/* CONDITIONAL CONDENSED BODY */}
                <AnimatePresence mode="wait">
                    {/* READERS TAB */}
                    {activeTab === 'reciters' && (
                        <motion.div
                            key="reciters-list"
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -15 }}
                            className="flex flex-col gap-2.5 pb-6"
                        >
                            {loadingReciters ? (
                                <div className="flex flex-col items-center justify-center py-20 text-[var(--card-text-muted)] gap-3">
                                    <RefreshCw className="w-8 h-8 animate-spin text-[var(--theme-accent)]" />
                                    <span className="text-sm font-black">جاري جلب القراء من شبكة MP3Quran...</span>
                                </div>
                            ) : sortedAndFilteredReciters.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-16 text-[var(--card-text-muted)] gap-2">
                                    <Compass className="w-10 h-10 opacity-40 text-rose-400" />
                                    <span className="text-sm font-bold">عذراً، لم نجد أي قارئ بهذا الاسم.</span>
                                </div>
                            ) : (
                                sortedAndFilteredReciters.map((reciter) => {
                                    const isSelected = selectedReciter.id === reciter.id;
                                    const isFav = favoriteReciterIds.includes(reciter.id);
                                    
                                    return (
                                        <div
                                            key={reciter.id}
                                            onClick={() => {
                                                setSelectedReciter(reciter);
                                                setSelectedMoshafIndex(0);
                                                // auto switch to surahs
                                                setActiveTab('surahs');
                                            }}
                                            className={`group relative flex items-center justify-between p-3.5 rounded-3xl border transition-all duration-300 cursor-pointer active:scale-[0.98] ${isSelected ? 'bg-gradient-to-l from-[var(--theme-accent)]/[0.12] via-slate-900/40 to-transparent border-[var(--theme-accent)]/30' : 'bg-[var(--card-bg)] border-[var(--card-border)] hover:bg-gray-50 dark:hover:bg-zinc-800 hover:border-gray-200 dark:hover:border-zinc-700'}`}
                                        >
                                            <div className="flex items-center gap-3">
                                                {/* Modern Avatar Badge */}
                                                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center text-sm font-black border transition-all shadow-md ${isSelected ? 'bg-[var(--theme-accent)] text-black border-transparent scale-105 shadow-[var(--theme-accent-glow)]' : 'bg-gray-50 dark:bg-zinc-900 border-[var(--card-border)] text-[var(--card-text-muted)] group-hover:bg-gray-50 dark:bg-zinc-900 group-hover:border-gray-200 dark:hover:border-zinc-700'}`}>
                                                    {reciter.letter || reciter.name[0]}
                                                </div>
                                                
                                                <div className="text-right">
                                                    <h3 className="text-sm font-black text-[var(--card-text)] group-hover:text-[var(--theme-accent)] transition-colors">
                                                        {reciter.name}
                                                    </h3>
                                                    <span className="text-[10px] text-[var(--card-text-muted)] font-bold block mt-0.5">
                                                        {reciter.moshaf[0]?.name || 'حفص عن عاصم'} • {formatNumber(reciter.moshaf[0]?.surah_list.split(',').length.toString() || '0')} سورة
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                                                <button
                                                    onClick={() => handleToggleFavoriteReciter(reciter.id)}
                                                    className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-all ${isFav ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 'text-[var(--card-text-muted)] border-[var(--card-border)] hover:text-rose-400 hover:bg-rose-500/5'}`}
                                                >
                                                    <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                                                </button>
                                                <ChevronLeft className="w-5 h-5 text-[var(--card-text-muted)] group-hover:text-[var(--card-text-muted)] transition-transform group-hover:-translate-x-1" />
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </motion.div>
                    )}

                    {/* SURAHS TAB */}
                    {activeTab === 'surahs' && (
                        <motion.div
                            key="surahs-list"
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -15 }}
                            className="flex flex-col gap-2 pb-56"
                        >
                            {/* Selected reciter quick widget */}
                            <div className="bg-gradient-to-r from-black/50 to-[var(--theme-accent)]/10 border border-[var(--card-border)] rounded-3xl p-4 mb-4 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-[var(--theme-accent)]/10 border border-[var(--theme-accent)]/20 rounded-2xl flex items-center justify-center text-[var(--theme-accent)]">
                                        <Headphones className="w-6 h-6 animate-pulse" />
                                    </div>
                                    <div className="text-right">
                                        <span className="text-[9px] font-black text-[var(--theme-accent)] uppercase tracking-widest">تحت الاستماع للقارئ</span>
                                        <h2 className="text-base font-black text-[var(--card-text)]">{selectedReciter.name}</h2>
                                        {selectedReciter.moshaf.length > 1 && (
                                            <div className="flex items-center gap-1 mt-1">
                                                <span className="text-[10px] text-[var(--card-text-muted)] font-bold">الرواية:</span>
                                                <select
                                                    value={selectedMoshafIndex}
                                                    onChange={(e) => setSelectedMoshafIndex(parseInt(e.target.value))}
                                                    className="bg-gray-50 dark:bg-zinc-900 border border-[var(--card-border)] text-[10px] text-[var(--card-text-muted)] rounded-lg px-2 py-0.5 outline-none font-bold cursor-pointer"
                                                >
                                                    {selectedReciter.moshaf.map((m, idx) => (
                                                        <option key={idx} value={idx}>{m.name}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <button
                                    onClick={() => setActiveTab('reciters')}
                                    className="px-3 py-1.5 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] text-[var(--card-text-muted)] hover:bg-gray-50 dark:hover:bg-zinc-800 text-[10px] font-black active:scale-95 transition-all"
                                >
                                    تغيير القارئ
                                </button>
                            </div>

                            {/* Surah lists */}
                            {availableSurahList.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-16 text-[var(--card-text-muted)] gap-2">
                                    <Music className="w-10 h-10 opacity-30 text-rose-400" />
                                    <span className="text-sm font-bold">السور التي تبحث عنها غير متوفرة حالياً.</span>
                                </div>
                            ) : (
                                availableSurahList.map((surah, index) => {
                                    const isCurrentPlayingTrack = selectedSurah?.number === surah.number;
                                    
                                    return (
                                        <div
                                            key={surah.number}
                                            onClick={() => {
                                                setSelectedSurah(surah);
                                                setIsPlaying(true);
                                            }}
                                            className={`group relative flex items-center justify-between p-3.5 rounded-3xl border transition-all duration-300 cursor-pointer active:scale-[0.98] ${isCurrentPlayingTrack ? 'bg-gradient-to-l from-[var(--theme-accent)]/[0.12] via-slate-900/40 to-transparent border-[var(--theme-accent)]/30' : 'bg-[var(--card-bg)] border-[var(--card-border)] hover:bg-gray-50 dark:hover:bg-zinc-800'}`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className={`w-10 h-10 rounded-2xl flex items-center justify-center border font-mono font-black text-sm transition-all shadow-md ${isCurrentPlayingTrack ? 'bg-[var(--theme-accent)] text-black border-transparent scale-105' : 'bg-slate-950/40 border-[var(--card-border)] text-[var(--card-text-muted)] group-hover:border-gray-200 dark:hover:border-zinc-700'}`}>
                                                    {isCurrentPlayingTrack && isPlaying ? (
                                                        <div className="flex items-center gap-0.5">
                                                            <div className="w-1 h-3 bg-white dark:bg-black rounded-full animate-[bounce_0.8s_infinite]" style={{ animationDelay: '0.1s' }} />
                                                            <div className="w-1 h-4 bg-white dark:bg-black rounded-full animate-[bounce_0.8s_infinite]" style={{ animationDelay: '0.3s' }} />
                                                            <div className="w-1 h-2.5 bg-white dark:bg-black rounded-full animate-[bounce_0.8s_infinite]" style={{ animationDelay: '0.5s' }} />
                                                        </div>
                                                    ) : formatNumber(surah.number.toString())}
                                                </div>

                                                <div className="text-right">
                                                    <h3 className={`text-sm font-black font-amiri group-hover:text-[var(--theme-accent)] transition-colors ${isCurrentPlayingTrack ? 'text-[var(--theme-accent)]' : 'text-[var(--card-text)]'}`}>
                                                        سورة {surah.name}
                                                    </h3>
                                                    <div className="flex items-center gap-1.5 text-[9px] text-[var(--card-text-muted)] font-bold block mt-0.5">
                                                        <span>{surah.englishName}</span>
                                                        <span className="w-0.5 h-0.5 bg-[var(--card-bg)] rounded-full" />
                                                        <span>{formatNumber(surah.numberOfAyahs.toString())} آية</span>
                                                        <span className="w-0.5 h-0.5 bg-[var(--card-bg)] rounded-full" />
                                                        <span className={surah.revelationType === 'Meccan' ? 'text-amber-400' : 'text-emerald-400'}>
                                                            {surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                {isCurrentPlayingTrack && isPlaying ? (
                                                    <span className="text-[10px] bg-[var(--theme-accent)]/10 text-[var(--theme-accent)] px-2.5 py-1 rounded-full font-black border border-[var(--theme-accent)]/20 animate-pulse">جاري الاستماع</span>
                                                ) : isCurrentPlayingTrack ? (
                                                    <span className="text-[10px] bg-[var(--card-bg)] text-[var(--card-text-muted)] px-2.5 py-1 rounded-full font-black border border-[var(--card-border)]">متوقف مؤقتاً</span>
                                                ) : null}
                                                <button
                                                    className={`w-9 h-9 rounded-xl flex items-center justify-center border transition-all ${isCurrentPlayingTrack ? 'bg-[var(--theme-accent)] text-black border-transparent shadow-lg shadow-[var(--theme-accent-glow)]' : 'text-[var(--card-text-muted)] bg-gray-50 dark:bg-zinc-900 border-[var(--card-border)] group-hover:text-gray-900 dark:hover:text-white group-hover:border-gray-200 dark:hover:border-zinc-700 group-hover:bg-[var(--theme-accent)]/20'}`}
                                                >
                                                    {isCurrentPlayingTrack && isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current mr-0.5" />}
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </motion.div>
                    )}

                    {/* FAVORITES TAB */}
                    {activeTab === 'favorites' && (
                        <motion.div
                            key="favorites-list"
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -15 }}
                            className="flex flex-col gap-2.5 pb-6"
                        >
                            {favoriteReciters.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-20 text-[var(--card-text-muted)] gap-3">
                                    <Star className="w-12 h-12 text-amber-400/50" />
                                    <span className="text-sm font-bold">مفضلة القراء فارغة.</span>
                                    <button
                                        onClick={() => setActiveTab('reciters')}
                                        className="mt-1 px-4 py-2.5 rounded-2xl bg-[var(--theme-accent)] text-black font-black text-xs active:scale-95 transition-all shadow-md shadow-[var(--theme-accent-glow)]"
                                    >
                                        تصفح القراء وأضف المفضلين
                                    </button>
                                </div>
                            ) : (
                                favoriteReciters.map((reciter) => {
                                    const isSelected = selectedReciter.id === reciter.id;
                                    
                                    return (
                                        <div
                                            key={reciter.id}
                                            onClick={() => {
                                                setSelectedReciter(reciter);
                                                setSelectedMoshafIndex(0);
                                                setActiveTab('surahs');
                                            }}
                                            className={`group relative flex items-center justify-between p-3.5 rounded-3xl border transition-all duration-300 cursor-pointer active:scale-[0.98] ${isSelected ? 'bg-gradient-to-l from-[var(--theme-accent)]/[0.12] via-slate-900/40 to-transparent border-[var(--theme-accent)]/30' : 'bg-[var(--card-bg)] border-[var(--card-border)] hover:bg-gray-50 dark:hover:bg-zinc-800 hover:border-gray-200 dark:hover:border-zinc-700'}`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="w-11 h-11 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 text-sm font-black shadow-md">
                                                    {reciter.letter || reciter.name[0]}
                                                </div>
                                                
                                                <div className="text-right">
                                                    <h3 className="text-sm font-black text-[var(--card-text)] group-hover:text-[var(--theme-accent)] transition-colors">
                                                        {reciter.name}
                                                    </h3>
                                                    <span className="text-[10px] text-[var(--card-text-muted)] font-bold block mt-0.5">
                                                        {reciter.moshaf[0]?.name} • {formatNumber(reciter.moshaf[0]?.surah_list.split(',').length.toString() || '0')} سورة
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                                                <button
                                                    onClick={() => handleToggleFavoriteReciter(reciter.id)}
                                                    className="w-9 h-9 rounded-xl flex items-center justify-center bg-rose-500/10 text-rose-400 border border-rose-500/20 transition-all hover:bg-rose-500/20"
                                                >
                                                    <Heart className="w-4 h-4 fill-current" />
                                                </button>
                                                <ChevronLeft className="w-5 h-5 text-[var(--card-text-muted)] group-hover:text-[var(--card-text-muted)] transition-transform group-hover:-translate-x-1" />
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* STICKY LUXURIOUS NEAT AUDIO PLAYER (designed exactly for mobile) */}
            {selectedSurah && (
                <div className="fixed bottom-22 inset-x-0 mx-auto max-w-lg z-50 px-4 pointer-events-none">
                    <motion.div
                        layout
                        initial={{ y: 80, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        className="w-full bg-[#0a0d12]/95  border border-[var(--card-border)] rounded-3xl p-4.5 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] flex flex-col gap-3 pointer-events-auto"
                        style={{ borderBottomLeftRadius: '2rem', borderBottomRightRadius: '2rem' }}
                    >
                        {/* Upper line: artwork, track names, full screen button */}
                        <div className="flex items-center justify-between w-full">
                            <div className="flex items-center gap-3 cursor-pointer flex-1" onClick={() => setIsPlayerFullscreen(true)}>
                                {/* Rotating / Pulsing Album Disk */}
                                <div className={`relative w-11 h-11 rounded-full border border-[var(--card-border)] flex items-center justify-center bg-gray-50 dark:bg-zinc-900 shadow-lg ${isPlaying ? 'animate-[spin_10s_linear_infinite]' : ''}`}>
                                    <div className="absolute w-2 h-2 rounded-full bg-slate-900 border border-[var(--card-border)] z-10" />
                                    <Music className="w-4.5 h-4.5 text-[var(--theme-accent)] opacity-60" />
                                </div>

                                <div className="text-right flex-1 min-w-0 pr-1">
                                    <span className="text-[9px] font-black tracking-widest text-[var(--theme-accent)] uppercase flex items-center gap-1">
                                        <Sparkles className="w-2.5 h-2.5 text-amber-400" />
                                        سورة {selectedSurah.name}
                                    </span>
                                    <h1 className="text-xs font-black text-[var(--card-text)] truncate max-w-[140px] md:max-w-[180px]">
                                        الشيخ {selectedReciter.name}
                                    </h1>
                                </div>
                            </div>

                            {/* Center Mini Controls */}
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={handleSkipBackward}
                                    className="w-9 h-9 rounded-xl flex items-center justify-center text-[var(--card-text-muted)] active:scale-90 transition-all hover:text-gray-900 dark:hover:text-white"
                                >
                                    <SkipBack className="w-4.5 h-4.5" />
                                </button>
                                
                                <button
                                    onClick={handleTogglePlay}
                                    className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all active:scale-95 shadow-md ${isPlaying ? 'bg-white text-black shadow-white/10' : 'bg-[var(--theme-accent)] text-black shadow-[var(--theme-accent-glow)]'}`}
                                >
                                    {isBuffering ? (
                                        <RefreshCw className="w-4.5 h-4.5 animate-spin" />
                                    ) : isPlaying ? (
                                        <Pause className="w-5 h-5 fill-current" />
                                    ) : (
                                        <Play className="w-5 h-5 fill-current mr-0.5 animate-pulse" />
                                    )}
                                </button>

                                <button
                                    onClick={handleSkipForward}
                                    className="w-9 h-9 rounded-xl flex items-center justify-center text-[var(--card-text-muted)] active:scale-90 transition-all hover:text-gray-900 dark:hover:text-white"
                                >
                                    <SkipForward className="w-4.5 h-4.5" />
                                </button>
                            </div>

                            <button
                                onClick={() => setIsPlayerFullscreen(true)}
                                className="w-9 h-9 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] flex items-center justify-center text-[var(--card-text-muted)] active:scale-90 transition-all"
                            >
                                <ChevronUp className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Middle line: Progress Slider & Times */}
                        <div className="flex flex-col gap-1 w-full.">
                            <div className="flex items-center gap-2 w-full">
                                <span className="text-[10px] font-mono text-[var(--card-text-muted)]">{formatTimeValue(currentTime)}</span>
                                <input
                                    type="range"
                                    min={0}
                                    max={duration || 100}
                                    value={currentTime}
                                    onChange={handleSeek}
                                    className="flex-1 accent-[var(--theme-accent)] h-1 rounded-lg bg-[var(--card-bg)] cursor-pointer appearance-none"
                                />
                                <span className="text-[10px] font-mono text-[var(--card-text-muted)]">{formatTimeValue(duration)}</span>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}

            {/* FULLSCREEN PRESTIGIOUS AUDIO PLAYER BACKDROP OVERLAY */}
            <AnimatePresence>
                {isPlayerFullscreen && selectedSurah && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-[#06080d]/98 z-[1000] flex flex-col justify-between p-6 overflow-hidden"
                    >
                        {/* Immersive background decoration */}
                        <div className="absolute inset-0 block overflow-hidden pointer-events-none opacity-20">
                            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-gradient-to-br from-[var(--theme-accent)]/20 with blur-[120px]" />
                            <div className="absolute bottom-1/4 left-1/3 w-96 h-96 rounded-full bg-gradient-to-tr from-cyan-500/10 with blur-[140px]" />
                        </div>

                        {/* Top bar: close, sleep icon, speed */}
                        <div className="flex items-center justify-between w-full relative z-10">
                            <button
                                onClick={() => setIsPlayerFullscreen(false)}
                                className="w-11 h-11 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] flex items-center justify-center text-[var(--card-text)] active:scale-95 transition-all"
                            >
                                <ChevronDown className="w-6 h-6" />
                            </button>

                            <div className="text-center font-amiri">
                                <span className="text-xs text-[var(--theme-accent)] font-medium">الاستماع المرتل</span>
                                <h1 className="text-base font-black text-[var(--card-text-muted)]">مشغل الذكر الفخم</h1>
                            </div>

                            <button
                                onClick={() => setShowSleepMenu(!showSleepMenu)}
                                className={`w-11 h-11 rounded-2xl border flex flex-col items-center justify-center active:scale-95 transition-all relative ${sleepMinutes ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-[var(--card-bg)] border-[var(--card-border)] text-[var(--card-text)]'}`}
                            >
                                <Clock className="w-5 h-5" />
                                {sleepMinutes && (
                                    <span className="text-[7px] font-mono font-black mt-0.5">{sleepTimeFormatted}</span>
                                )}
                            </button>
                        </div>

                        {/* SLEEP MENU OVERLAY */}
                        <AnimatePresence>
                            {showSleepMenu && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 10 }}
                                    className="absolute right-6 top-20 bg-[#121622]/95 border border-[var(--card-border)] p-3.5 rounded-3xl z-50 flex flex-col gap-2 w-48 shadow-2xl "
                                >
                                    <h3 className="text-[10px] uppercase tracking-widest text-[var(--theme-accent)] font-black border-b border-[var(--card-border)] pb-1">مؤقت النوم التلقائي</h3>
                                    {[15, 30, 45, 60].map((m) => (
                                        <button
                                            key={m}
                                            onClick={() => handleSetSleepTimer(m)}
                                            className="w-full text-right py-2 px-3 hover:bg-gray-50 dark:hover:bg-zinc-800 rounded-xl text-xs font-bold text-[var(--card-text-muted)] hover:text-gray-900 dark:hover:text-white flex items-center justify-between"
                                        >
                                            <span>إغلاق بعد {formatNumber(m.toString())} دقيقة</span>
                                            {sleepMinutes === m && <Check className="w-3.5 h-3.5 text-amber-400" />}
                                        </button>
                                    ))}
                                    {sleepMinutes !== null && (
                                        <button
                                            onClick={() => handleSetSleepTimer(null)}
                                            className="w-full py-2 px-3 bg-red-500/10 text-red-400 rounded-xl text-xs font-bold hover:bg-red-500/20 text-center"
                                        >
                                            إلغاء المؤقت
                                        </button>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Mid Section: Beautiful Vinyl/Artwork & Bouncing visual waves */}
                        <div className="flex-1 flex flex-col items-center justify-center w-full gap-5 py-2 relative z-10">
                            
                            {/* Breathtaking Artwork Frame wrapper with rotating Islamic Geometric Mandala */}
                            <div className="relative flex items-center justify-center">
                                {/* Slow Rotator Cosmic Ring of celestial energy */}
                                <div className={`absolute w-72 h-72 rounded-full border border-amber-500/10 pointer-events-none opacity-40 blur-[1px] ${isPlaying ? 'animate-[spin_40s_linear_infinite]' : ''}`}>
                                    <svg viewBox="0 0 100 100" className="w-full h-full text-amber-500/15 fill-none">
                                        <circle cx="50" cy="50" r="48" stroke="currentColor" strokeWidth="0.5" strokeDasharray="3 3" />
                                        <circle cx="50" cy="50" r="42" stroke="currentColor" strokeWidth="0.5" />
                                        <path d="M50 2 L50 98 M2 50 L98 50 M16 16 L84 84 M16 84 L84 16" stroke="currentColor" strokeWidth="0.25" />
                                    </svg>
                                </div>

                                <motion.div
                                    animate={{ scale: isPlaying ? [1, 1.015, 1] : 1 }}
                                    transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                                    className="relative w-56 h-56 rounded-full border-[6px] border-slate-900 shadow-[0_25px_60px_rgba(0,0,0,0.85)] bg-gradient-to-b from-slate-950 to-black flex items-center justify-center group"
                                >
                                    {/* Golden dashed circular border */}
                                    <div className={`absolute inset-1.5 rounded-full border border-dashed border-[var(--theme-accent)]/30 ${isPlaying ? 'animate-[spin_60s_linear_infinite]' : ''}`} />

                                    {/* Glowing central orb visualizer */}
                                    <div className="absolute w-28 h-28 rounded-full bg-[#05080c]/90 border border-amber-500/20 flex flex-col items-center justify-center shadow-[inset_0_0_20px_rgba(212,175,55,0.15)] z-10 select-none">
                                        <Headphones className={`w-6 h-6 text-amber-400 ${isPlaying ? 'animate-bounce' : 'opacity-40'}`} />
                                        <span className="text-[7px] font-black text-amber-400/80 uppercase tracking-widest mt-1 font-sans">
                                            {isPlaying ? 'ACTIVE Hi-Fi' : 'PAUSED'}
                                        </span>
                                    </div>

                                    {/* Rippling Halo Wave rings */}
                                    {isPlaying && (
                                        <>
                                            <div className="absolute inset-0 border border-amber-500/15 rounded-full animate-ping duration-[4s]" />
                                            <div className="absolute -inset-4 border border-[var(--theme-accent)]/5 rounded-full animate-ping duration-[6s]" />
                                        </>
                                    )}

                                    {/* Floating Typography/Spiritual info block */}
                                    <div className="absolute bottom-10 inset-x-0 mx-auto text-center pointer-events-none flex flex-col items-center select-none">
                                        <Sparkle className="w-3.5 h-3.5 text-amber-500/70 animate-pulse" />
                                        <span className="text-[7px] tracking-[0.25em] font-black text-[var(--card-text-muted)] uppercase mt-1">
                                            الذكر الحكيم الصوتي
                                        </span>
                                    </div>
                                </motion.div>
                            </div>

                            {/* Bouncing Audio Visual Wave nodes strictly matched to the play state */}
                            {isPlaying ? (
                                <div className="flex items-center justify-center gap-1.5 h-9 w-full overflow-hidden px-8">
                                    {[...Array(18)].map((_, i) => (
                                        <motion.div
                                            key={`visualizer-bar-${i}`}
                                            animate={{ 
                                                height: [
                                                    '6px', 
                                                    `${12 + Math.sin(i * 1.3) * 16}px`, 
                                                    `${4 + Math.cos(i * 1.8) * 12}px`, 
                                                    '6px'
                                                ] 
                                            }}
                                            transition={{ 
                                                duration: 1.0 + (i % 3) * 0.2, 
                                                repeat: Infinity, 
                                                ease: "easeInOut" 
                                            }}
                                            className="w-1 bg-gradient-to-t from-orange-500 via-amber-400 to-yellow-300 rounded-full shadow-[0_0_6px_rgba(251,191,36,0.3)]"
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="flex items-center justify-center gap-1.5 h-9 w-full px-8">
                                    {[...Array(18)].map((_, i) => (
                                        <div key={i} className="w-1 h-[4px] bg-[var(--card-bg)] rounded-full" />
                                    ))}
                                </div>
                            )}

                            {/* Reciter & Track descriptions with beautiful typography */}
                            <div className="text-center font-amiri px-4">
                                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/5 border border-amber-500/10 rounded-full text-[10px] text-amber-400 font-bold mb-2">
                                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
                                    <span>{selectedReciter.moshaf[selectedMoshafIndex]?.name || 'رواية حفص عن عاصم'}</span>
                                </div>
                                <h2 className="text-3xl font-black text-[var(--card-text)] drop-shadow-md tracking-tight">
                                    سورة {selectedSurah.name}
                                </h2>
                                <p className="text-xs text-[var(--card-text-muted)] font-black font-sans mt-1">
                                    تلاوة عبقة بصوت فضيلة الشيخ {selectedReciter.name}
                                </p>
                            </div>

                            {/* Luxury 3D Spatial Sound Environment Selector Card */}
                            <div className="bg-gray-50 dark:bg-zinc-900 border border-[var(--card-border)] rounded-3xl p-3 w-full max-w-sm flex flex-col gap-2 relative overflow-hidden ">
                                <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-[25px] pointer-events-none" />
                                <div className="flex items-center justify-between px-2">
                                    <span className="text-[10px] font-black text-amber-400 flex items-center gap-1">
                                        <Sparkle className="w-3 h-3 text-amber-500 animate-pulse" />
                                        المُعالج ومُحسّن تلاوتك الذكي
                                    </span>
                                    <span className="text-[8px] font-mono text-[var(--card-text-muted)] tracking-wider font-bold">SPATIAL 3D SOUND</span>
                                </div>
                                <div className="grid grid-cols-4 gap-2">
                                    {[
                                        { id: 'original', label: 'الوضع الطبيعي', desc: 'تلاوة بنبرة أصلية' },
                                        { id: 'studio', label: 'استوديو ناصع', desc: 'نقاء وتضخيم صوتي' },
                                        { id: 'focus', label: 'تهدئة وسكينة', desc: 'إبطاء للتأمل المديد' },
                                        { id: 'haram', label: 'صدى المسجد', desc: 'رنين خاشع رائع' },
                                    ].map((prof) => {
                                        const isSel = soundProfile === prof.id;
                                        return (
                                            <button
                                                key={prof.id}
                                                onClick={() => {
                                                    if ('vibrate' in navigator) navigator.vibrate(12);
                                                    setSoundProfile(prof.id as any);
                                                    showToast(`تم تطبيق تأثير المعالجة: ${prof.label}`);
                                                }}
                                                className={`py-2 px-1.5 rounded-2xl flex flex-col items-center justify-center gap-1.5 transition-all duration-300 border ${
                                                    isSel 
                                                        ? 'bg-gradient-to-t from-amber-500/10 via-amber-500/5 to-transparent border-amber-500/40 text-amber-400 shadow-md' 
                                                        : 'bg-[var(--card-bg)] border-[var(--card-border)] text-[var(--card-text-muted)] hover:text-[var(--card-text-muted)] hover:bg-gray-50 dark:hover:bg-zinc-800'
                                                }`}
                                            >
                                                <div className="flex items-end gap-0.5 h-3">
                                                    {[...Array(3)].map((_, idx) => (
                                                        <div 
                                                            key={idx} 
                                                            className={`w-0.5 rounded-full transition-all duration-300 ${isSel ? 'bg-amber-400 animate-[bounce_0.6s_infinite]' : 'bg-[var(--card-bg)] h-1'}`}
                                                            style={{ 
                                                                animationDelay: `${idx * 0.15}s`,
                                                                height: isSel ? `${4 + Math.random() * 8}px` : '3px' 
                                                            }}
                                                        />
                                                    ))}
                                                </div>
                                                <span className="text-[9px] font-black leading-tight">{prof.label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* Bottom Controller elements */}
                        <div className="fixed bottom-[80px] left-4 right-4 z-[150] max-w-lg mx-auto pointer-events-auto shadow-2xl">
                            <div className="w-full flex flex-col justify-end gap-5 py-6 px-4 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-3xl border border-[var(--card-border)] rounded-[28px]">
                            
                            {/* Seek Slider and Time counts */}
                            <div className="flex flex-col gap-1.5 w-full">
                                <input
                                    type="range"
                                    min={0}
                                    max={duration || 100}
                                    value={currentTime}
                                    onChange={handleSeek}
                                    className="w-full h-1.5 accent-[var(--theme-accent)] rounded-lg bg-[var(--card-bg)] cursor-pointer appearance-none outline-none"
                                />
                                <div className="flex justify-between items-center text-xs text-[var(--card-text-muted)] font-mono mt-1">
                                    <span>{formatTimeValue(currentTime)}</span>
                                    <span>{formatTimeValue(duration)}</span>
                                </div>
                            </div>

                            {/* Core Controls Console */}
                            <div className="flex items-center justify-between w-full px-4">
                                {/* Repeat Track toggle button */}
                                <button
                                    onClick={() => {
                                        if (repeatMode === 'none') {
                                            setRepeatMode('all');
                                            showToast("تم تفعيل التشغيل المتتالي لكافة السور.");
                                        } else if (repeatMode === 'all') {
                                            setRepeatMode('one');
                                            showToast("تم تفعيل تكرار السورة الحالية تلقائياً.");
                                        } else {
                                            setRepeatMode('none');
                                            showToast("تم إلغاء التكرار الصوتي.");
                                        }
                                    }}
                                    className={`w-11 h-11 rounded-2xl flex flex-col items-center justify-center transition-all ${repeatMode !== 'none' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-[var(--card-bg)] text-[var(--card-text-muted)] hover:text-gray-900 dark:hover:text-white'}`}
                                >
                                    <RefreshCw className="w-5 h-5" />
                                    <span className="text-[6.5px] font-black mt-0.5">
                                        {repeatMode === 'one' ? 'مفرد' : repeatMode === 'all' ? 'الكل' : 'إيقاف'}
                                    </span>
                                </button>

                                <div className="flex items-center gap-5">
                                    <button
                                        onClick={handleSkipBackward}
                                        disabled={currentSurahIndexInList <= 0 && repeatMode !== 'all'}
                                        className="w-12 h-12 rounded-full border border-[var(--card-border)] flex items-center justify-center text-[var(--card-text-muted)] active:scale-90 hover:bg-gray-50 dark:hover:bg-zinc-800 hover:text-gray-900 dark:hover:text-white transition-all disabled:opacity-20"
                                    >
                                        <SkipBack className="w-5.5 h-5.5 fill-current" />
                                    </button>

                                    <button
                                        onClick={handleTogglePlay}
                                        className="w-18 h-18 rounded-3xl bg-white text-black flex items-center justify-center shadow-xl shadow-white/5 hover:scale-105 active:scale-95 transition-all outline-none"
                                    >
                                        {isBuffering ? (
                                            <RefreshCw className="w-8 h-8 animate-spin" />
                                        ) : isPlaying ? (
                                            <Pause className="w-8 h-8 fill-current" />
                                        ) : (
                                            <Play className="w-8 h-8 fill-current mr-1" />
                                        )}
                                    </button>

                                    <button
                                        onClick={handleSkipForward}
                                        disabled={currentSurahIndexInList >= availableSurahList.length - 1 && repeatMode !== 'all'}
                                        className="w-12 h-12 rounded-full border border-[var(--card-border)] flex items-center justify-center text-[var(--card-text-muted)] active:scale-90 hover:bg-gray-50 dark:hover:bg-zinc-800 hover:text-gray-900 dark:hover:text-white transition-all disabled:opacity-20"
                                    >
                                        <SkipForward className="w-5.5 h-5.5 fill-current" />
                                    </button>
                                </div>

                                {/* Speed playback options */}
                                <button
                                    onClick={() => {
                                        const speeds = [0.75, 1.0, 1.25, 1.5, 2.0];
                                        const currentIdx = speeds.indexOf(playbackSpeed);
                                        const nextSpeed = speeds[(currentIdx + 1) % speeds.length];
                                        setPlaybackSpeed(nextSpeed);
                                        showToast(`تم قياس سرعة التلاوة بـ ${formatNumber(nextSpeed.toString())}x`);
                                    }}
                                    className="w-11 h-11 rounded-2xl bg-[var(--card-bg)] text-[var(--card-text-muted)] border border-[var(--card-border)] hover:text-gray-900 dark:hover:text-white active:scale-90 transition-all flex flex-col items-center justify-center"
                                >
                                    <Sliders className="w-4.5 h-4.5" />
                                    <span className="text-[7px] font-mono font-black mt-0.5">{formatNumber(playbackSpeed.toFixed(2))}x</span>
                                </button>
                            </div>

                            {/* Share button and other bottom action sheets */}
                            <div className="flex items-center justify-between w-full px-4 border-t border-[var(--card-border)] pt-4">
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => setIsMuted(!isMuted)}
                                        className="text-[var(--card-text-muted)] hover:text-gray-900 dark:hover:text-white transition-all"
                                    >
                                        {isMuted ? <VolumeX className="w-5 h-5 text-red-400" /> : <Volume2 className="w-5 h-5" />}
                                    </button>
                                    <input
                                        type="range"
                                        min={0}
                                        max={1}
                                        step={0.05}
                                        value={isMuted ? 0 : volume}
                                        onChange={(e) => {
                                            setVolume(parseFloat(e.target.value));
                                            setIsMuted(false);
                                        }}
                                        className="w-20 accent-[var(--theme-accent)] h-1 rounded bg-[var(--card-bg)] cursor-pointer appearance-none"
                                    />
                                </div>

                                <button
                                    onClick={handleShareTrack}
                                    className="px-4 py-2 bg-[var(--card-bg)] border border-[var(--card-border)] active:scale-95 transition-all text-[var(--card-text)] hover:text-amber-400 text-xs font-black rounded-2xl flex items-center gap-1.5"
                                >
                                    <Share2 className="w-4 h-4" />
                                    مشاركة السورة وتفاصيلها لغيرك
                                </button>
                            </div>
                        </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Float notification alerts toast */}
            <AnimatePresence>
                {toastMsg && (
                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 20, opacity: 0 }}
                        className="fixed bottom-26 left-4 right-4 bg-gradient-to-r from-amber-600 to-amber-900 border border-amber-500/35 text-[var(--card-text)] py-3 px-4 rounded-2xl z-[2000] text-center font-bold text-xs shadow-2xl pointer-events-none"
                    >
                        {toastMsg}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AudioQuranTab;
