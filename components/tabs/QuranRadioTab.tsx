import BackButton from '../ui/BackButton';
import { UnifiedHeader } from '../ui/UnifiedHeader';
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    ChevronRight, Play, Pause, Volume2, VolumeX, Radio, Search, Heart, 
    Share2, Shuffle, RefreshCw, Clock, Sparkles, Sliders, Music, Check, X
} from 'lucide-react';
import { useTranslation, useNumberFormatter } from '../../translations';
import { logActivity } from '../../services/activityService';
import type { Profile, Settings } from '../../types';

interface RadioStation {
    id: number;
    name: string;
    url: string;
    category?: 'general' | 'reciter' | 'popular';
}

interface QuranRadioTabProps {
    onBack: () => void;
    profile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
    settings: Settings;
}

const popularStationIds = [1, 2, 128, 55, 33, 111, 115];

const QuranRadioTab: React.FC<QuranRadioTabProps> = ({ onBack, profile, setProfile, settings }) => {
    const t = useTranslation();
    const formatNumber = useNumberFormatter(settings);
    const [stations, setStations] = useState<RadioStation[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [activeCategory, setActiveCategory] = useState<'all' | 'favorites' | 'history' | 'popular' | 'reciters'>('all');
    
    // Playback state
    const [playing, setPlaying] = useState<number | null>(null);
    const [volume, setVolume] = useState(0.85);
    const [isMuted, setIsMuted] = useState(false);
    const [listeningSessionDuration, setListeningSessionDuration] = useState(0);
    const [totalListeningMinutes, setTotalListeningMinutes] = useState(0);
    const [buffering, setBuffering] = useState(false);

    // Sleep Timer states
    const [sleepMinutes, setSleepMinutes] = useState<number | null>(null);
    const [sleepTimeRemaining, setSleepTimeRemaining] = useState<number | null>(null);
    const [isSleepModalOpen, setIsSleepModalOpen] = useState(false);

    // Persisted favorites & recently played
    const [favorites, setFavorites] = useState<number[]>(() => {
        try {
            return JSON.parse(localStorage.getItem('ajar_radio_favorites') || '[]');
        } catch {
            return [];
        }
    });

    const [listeningHistory, setListeningHistory] = useState<number[]>(() => {
        try {
            return JSON.parse(localStorage.getItem('ajar_radio_history') || '[]');
        } catch {
            return [];
        }
    });

    // Ambient notifications / Toast
    const [toastMessage, setToastMessage] = useState<string | null>(null);

    const audioRef = useRef<HTMLAudioElement | null>(null);
    const toastTimerRef = useRef<NodeJS.Timeout | null>(null);
    const sleepIntervalRef = useRef<NodeJS.Timeout | null>(null);

    // Save favorites
    useEffect(() => {
        localStorage.setItem('ajar_radio_favorites', JSON.stringify(favorites));
    }, [favorites]);

    // Save history
    useEffect(() => {
        localStorage.setItem('ajar_radio_history', JSON.stringify(listeningHistory));
    }, [listeningHistory]);

    // Read total listening minutes initially
    useEffect(() => {
        const loadStats = () => {
            try {
                const globalData = localStorage.getItem('quranUserData_v3');
                if (globalData) {
                    const parsed = JSON.parse(globalData);
                    setTotalListeningMinutes(parsed?.stats?.totalListeningMinutes || 0);
                }
            } catch (err) {
                console.error("Failed to load global listening stats:", err);
            }
        };
        loadStats();
    }, []);

    // Sync volume setting to audio element
    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.volume = isMuted ? 0 : volume;
        }
    }, [volume, isMuted]);

    // Track active listening seconds/minutes
    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (playing) {
            interval = setInterval(() => {
                setListeningSessionDuration(prev => {
                    const next = prev + 1;
                    if (next % 60 === 0) {
                        try {
                            const localDataRaw = localStorage.getItem('quranUserData_v3');
                            if (localDataRaw) {
                                const data = JSON.parse(localDataRaw);
                                if (!data.stats) {
                                    data.stats = { totalReadingMinutes: 0, totalListeningMinutes: 0, surahsCompleted: 0, ayahsRead: 0 };
                                }
                                const currentMinutes = (data.stats.totalListeningMinutes || 0) + 1;
                                data.stats.totalListeningMinutes = currentMinutes;
                                localStorage.setItem('quranUserData_v3', JSON.stringify(data));
                                setTotalListeningMinutes(currentMinutes);
                            }
                        } catch (e) {
                            console.error("Error saving global stats:", e);
                        }
                    }
                    return next;
                });
            }, 1000);
        } else {
            setListeningSessionDuration(0);
        }
        return () => clearInterval(interval);
    }, [playing]);

    const formatDuration = (sec: number): string => {
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        return `${formatNumber(m)}:${formatNumber(s.toString().padStart(2, '0'))}`;
    };

    const showToast = (message: string) => {
        setToastMessage(message);
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        toastTimerRef.current = setTimeout(() => {
            setToastMessage(null);
        }, 3000);
    };

    // Sleep Timer countdown
    useEffect(() => {
        if (sleepMinutes !== null && playing) {
            setSleepTimeRemaining(sleepMinutes * 60);
            showToast(`سأقوم بإغلاق الإذاعة تلقائياً بعد ${formatNumber(sleepMinutes)} دقيقة`);
            
            if (sleepIntervalRef.current) clearInterval(sleepIntervalRef.current);
            
            sleepIntervalRef.current = setInterval(() => {
                setSleepTimeRemaining(prev => {
                    if (prev === null || prev <= 1) {
                        if (sleepIntervalRef.current) clearInterval(sleepIntervalRef.current);
                        if (audioRef.current) {
                            audioRef.current.pause();
                        }
                        setPlaying(null);
                        setSleepMinutes(null);
                        showToast("توقف الإيقاف المؤقت للراحة والنوم الآن.");
                        return null;
                    }
                    return prev - 1;
                });
            }, 1000);
        } else if (!playing) {
            if (sleepIntervalRef.current) clearInterval(sleepIntervalRef.current);
            setSleepMinutes(null);
            setSleepTimeRemaining(null);
        }

        return () => {
            if (sleepIntervalRef.current) clearInterval(sleepIntervalRef.current);
        };
    }, [sleepMinutes, playing]);

    const fetchStations = async () => {
        try {
            setLoading(true);
            const response = await fetch('https://mp3quran.net/api/v3/radios?language=ar');
            const data = await response.json();
            if (data.radios) {
                const list = data.radios.map((r: any) => {
                    const idVal = Number(r.id);
                    let cat: 'general' | 'reciter' | 'popular' = 'reciter';
                    
                    if (r.name.includes('إذاعة') || r.name.includes('العامة') || r.name.includes('الفتاوى') || r.name.includes('عطر')) {
                        cat = 'general';
                    }
                    if (popularStationIds.includes(idVal)) {
                        cat = 'popular';
                    }

                    return {
                        id: idVal,
                        name: r.name,
                        url: r.url,
                        category: cat
                    };
                });
                setStations(list);
            }
        } catch (error) {
            console.error('Error fetching radio stations:', error);
            // High fidelity fallbacks
            setStations([
                { id: 1, name: 'إذاعة القرآن الكريم من القاهرة', url: 'https://n03.radiojar.com/8s5u5tpdtwzuv?1709583600000', category: 'popular' },
                { id: 2, name: 'إذاعة الفتاوى والأحكام - البث العام', url: 'https://live.mp3quran.net:9718/;stream.mp3', category: 'general' },
                { id: 3, name: 'إذاعة الرقية الشرعية للعديد من الشيوخ', url: 'https://live.mp3quran.net:9912/;stream.mp3', category: 'general' },
                { id: 4, name: 'إذاعة القارئ مشاري العفاسي تلاوة خاشعة', url: 'https://live.mp3quran.net:9968/;stream.mp3', category: 'popular' },
                { id: 5, name: 'إذاعة تلاوات تاريخية نادرة', url: 'https://live.mp3quran.net:9992/;stream.mp3', category: 'general' },
                { id: 6, name: 'إذاعة القارئ عبد الباسط عبد الصمد تجويد', url: 'https://live.mp3quran.net:9948/;stream.mp3', category: 'popular' },
                { id: 7, name: 'إذاعة القارئ ماهر المعيقلي الحرم المكي', url: 'https://live.mp3quran.net:9858/;stream.mp3', category: 'popular' }
            ]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStations();
        audioRef.current = new Audio();
        
        return () => {
            if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
            if (sleepIntervalRef.current) clearInterval(sleepIntervalRef.current);
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current.src = '';
            }
        };
    }, []);

    const currentStation = useMemo(() => stations.find(s => s.id === playing), [stations, playing]);

    // Setup audio listeners on active play state
    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const onWaiting = () => setBuffering(true);
        const onPlaying = () => setBuffering(false);
        const onError = () => {
            setBuffering(false);
            showToast("حدث خطأ أثناء الاتصال بالبث المباشر للإذاعة.");
        };

        audio.addEventListener('waiting', onWaiting);
        audio.addEventListener('playing', onPlaying);
        audio.addEventListener('error', onError);

        return () => {
            audio.removeEventListener('waiting', onWaiting);
            audio.removeEventListener('playing', onPlaying);
            audio.removeEventListener('error', onError);
        };
    }, [playing]);

    const filteredStations = useMemo(() => {
        return stations.filter(s => {
            const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase());
            if (!matchesSearch) return false;

            if (activeCategory === 'favorites') return favorites.includes(s.id);
            if (activeCategory === 'history') return listeningHistory.includes(s.id);
            if (activeCategory === 'popular') return s.category === 'popular' || popularStationIds.includes(s.id);
            if (activeCategory === 'reciters') return s.category === 'reciter';
            return true;
        });
    }, [stations, search, activeCategory, favorites, listeningHistory]);

    const togglePlay = (station: RadioStation) => {
        if (playing === station.id) {
            audioRef.current?.pause();
            setPlaying(null);
            setBuffering(false);
            showToast("تم إيقاف الاستماع مؤقتاً");
        } else {
            if (audioRef.current) {
                setBuffering(true);
                audioRef.current.src = station.url;
                setIsMuted(false);
                audioRef.current.muted = false;
                
                audioRef.current.play()
                    .then(() => {
                        setPlaying(station.id);
                        setBuffering(false);
                        
                        setListeningHistory(prev => {
                            const filtered = prev.filter(id => id !== station.id);
                            return [station.id, ...filtered].slice(0, 15);
                        });
                        
                        showToast(`متصل الآن بـ: ${station.name}`);
                        logActivity(profile, setProfile, {
                            type: 'audio',
                            target: station.name,
                            detail: `استمع إلى إذاعة: ${station.name}`
                        });
                    })
                    .catch(err => {
                        console.error("Playback start error:", err);
                        showToast("تعذر تحميل تيار البث، يرجى المحاولة لاحقاً");
                        setPlaying(null);
                        setBuffering(false);
                    });
            }
        }
    };

    const toggleFavorite = (id: number, name: string) => {
        const isFav = favorites.includes(id);
        if (isFav) {
            setFavorites(prev => prev.filter(f => f !== id));
            showToast(`تمت الإزالة من المفضلة: ${name}`);
        } else {
            setFavorites(prev => [...prev, id]);
            showToast(`تمت الإضافة إلى المفضلة: ${name}`);
        }
    };

    const toggleMute = () => {
        setIsMuted(!isMuted);
        showToast(isMuted ? "تم تشغيل الصوت" : "تم كتم الصوت");
    };

    const shareStation = (station: RadioStation) => {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(station.url);
            showToast("تم نسخ رابط البث المباشر للإذاعة بنجاح!");
        } else {
            showToast(station.url);
        }
    };

    return (
        <div id="quran-radio-tab" className="flex flex-col h-full overflow-y-auto custom-scroll w-full bg-transparent overflow-hidden text-[var(--card-text)] relative font-sans select-none">
            <div className="pt-4 w-full z-20 relative px-2">
                <UnifiedHeader title="الإذاعة القرآنية" subtitle="بث مباشر" icon={<Radio className="w-5 h-5" />} color="#F59E0B" />
            </div>

            {/* Ambient Background Glows */}
            <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
                <div className="absolute top-0 right-0 w-[80vw] h-[80vw] bg-amber-500/10 rounded-full blur-[120px] mix-blend-screen" />
                <div className="absolute bottom-0 left-0 w-[70vw] h-[70vw] bg-emerald-500/5 rounded-full blur-[100px] mix-blend-screen" />
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay" />
            </div>

            {/* Custom Interactive Toast */}
            <AnimatePresence>
                {toastMessage && (
                    <motion.div
                        initial={{ opacity: 0, y: -30, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.95 }}
                        className="absolute top-6 left-6 right-6 z-[200] flex justify-center pointer-events-none"
                    >
                        <div className="pointer-events-auto bg-[#121214]/90  border border-amber-500/30 shadow-2xl px-5 py-3 rounded-2xl flex items-center gap-3 max-w-[90%]">
                            <Sparkles className="w-4 h-4 text-amber-400" />
                            <p className="text-xs font-bold text-amber-200 text-center leading-normal">
                                {toastMessage}
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Main Header */}
            

            {/* Scrollable listing / Dynamic player viewport */}
            <div className="px-6 py-4 pb-80 space-y-5 relative z-10">
                
                {/* Embedded Stats Cards */}
                <div className="grid grid-cols-3 gap-3">
                    <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-3 flex flex-col items-center text-center">
                        <Clock className="w-4 h-4 text-amber-400 mb-1" />
                        <span className="text-[9px] text-[var(--card-text-muted)] font-bold mb-0.5">زمن الاستماع</span>
                        <span className="text-xs font-black font-mono text-white-90">{formatNumber(totalListeningMinutes)} د</span>
                    </div>
                    <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-3 flex flex-col items-center text-center">
                        <Heart className="w-4 h-4 text-emerald-400 mb-1" />
                        <span className="text-[9px] text-[var(--card-text-muted)] font-bold mb-0.5">المفضلة</span>
                        <span className="text-xs font-black font-mono text-white-90">{formatNumber(favorites.length)}</span>
                    </div>
                    <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-3 flex flex-col items-center text-center">
                        <Radio className="w-4 h-4 text-sky-400 mb-1" />
                        <span className="text-[9px] text-[var(--card-text-muted)] font-bold mb-0.5">القنوات</span>
                        <span className="text-xs font-black font-mono text-sky-300">{formatNumber(stations.length || 7)}</span>
                    </div>
                </div>

                

                {/* Grid list feedback */}
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-3">
                        <div className="w-12 h-12 rounded-full border-2 border-amber-400/25 border-t-amber-400 animate-spin" />
                        <p className="text-[var(--card-text-muted)] text-[11px] font-black">جاري جلب القنوات الإذاعية...</p>
                    </div>
                ) : filteredStations.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-36">
                        {filteredStations.map((station, idx) => {
                            const isSelected = playing === station.id;
                            const isFav = favorites.includes(station.id);
                            
                            return (
                                <motion.div
                                    key={station.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: Math.min(idx * 0.02, 0.45) }}
                                    className={`relative rounded-2xl border p-4 flex items-center justify-between transition-all cursor-pointer ${isSelected ? 'bg-amber-400/5 border-amber-400/40 shadow-md' : 'bg-[var(--card-bg)] border-[var(--card-border)] hover:border-gray-200 dark:hover:border-zinc-700 hover:bg-gray-50 dark:hover:bg-zinc-800'}`}
                                    onClick={() => togglePlay(station)}
                                >
                                    {/* Content Info */}
                                    <div className="flex items-center gap-3 flex-row-reverse text-right flex-1 min-w-0">
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center border text-xs font-black ${isSelected ? 'bg-amber-400 text-black border-transparent' : 'bg-[var(--card-bg)] text-[var(--card-text-muted)] border-[var(--card-border)]'}`}>
                                            {station.name.slice(0, 2)}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <h3 className={`font-black text-sm truncate leading-tight mb-1 ${isSelected ? 'text-amber-300 font-amiri text-base' : 'text-[var(--card-text)]'}`}>
                                                {station.name}
                                            </h3>
                                            <p className="text-[9px] text-[var(--card-text-muted)] select-none uppercase font-semibold">بث حي ثابت متطابق</p>
                                        </div>
                                    </div>

                                    {/* Action items on card */}
                                    <div className="flex items-center gap-2 pr-2" onClick={(e) => e.stopPropagation()}>
                                        <button 
                                            onClick={() => toggleFavorite(station.id, station.name)}
                                            className={`p-2 rounded-lg transition-colors hover:bg-gray-50 dark:hover:bg-zinc-800 border ${isFav ? 'text-amber-400 border-amber-400/20 bg-amber-400/5' : 'text-[var(--card-text-muted)] border-[var(--card-border)]'}`}
                                        >
                                            <Heart size={14} fill={isFav ? "currentColor" : "none"} />
                                        </button>
                                        <button 
                                            onClick={() => togglePlay(station)}
                                            className={`p-2 rounded-lg transition-colors border ${isSelected ? 'bg-amber-400 text-black border-transparent shadow' : 'text-[var(--card-text-muted)] hover:text-gray-900 dark:hover:text-white border-[var(--card-border)]'}`}
                                        >
                                            {isSelected ? <Pause size={14} /> : <Play size={14} className="translate-x-[0.5px]" />}
                                        </button>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="text-center py-20 flex flex-col items-center">
                        <Radio className="w-12 h-12 text-[var(--card-text-muted)] mb-3 animate-pulse" />
                        <p className="text-[var(--card-text-muted)] text-xs font-bold font-amiri mb-2">عذراً، لم نتكمن من العثور على أي إذاعة مطابقة للبحث</p>
                        <button 
                            onClick={() => { setSearch(''); setActiveCategory('all'); }}
                            className="text-[10px] text-amber-300 bg-amber-400/10 px-4 py-1.5 rounded-full border border-amber-400/20"
                        >
                            تصفير الفلترة
                        </button>
                    </div>
                )}
            </div>

            {/* Custom Sleep Timer interactive Modal */}
            <AnimatePresence>
                {isSleepModalOpen && (
                    <div className="fixed inset-0 z-[300] flex items-end justify-center bg-gray-50 dark:bg-zinc-900 ">
                        <motion.div 
                            initial={{ y: "100%" }}
                            animate={{ y: 0 }}
                            exit={{ y: "100%" }}
                            transition={{ type: "spring", damping: 25, stiffness: 220 }}
                            className="bg-[var(--card-bg)] border-t border-[var(--card-border)] w-full max-w-md rounded-t-[2.5rem] p-6 text-right relative"
                        >
                            <div className="w-12 h-1.5 bg-[var(--card-bg)] rounded-full mx-auto mb-6" />
                            
                            <h3 className="text-xl font-black font-amiri text-[var(--card-text)] mb-2">ضبط مؤقت النوم الذكي</h3>
                            <p className="text-xs text-[var(--card-text-muted)] leading-relaxed mb-6">قم بتحديد عدد الدقائق وسنقوم بإخماد وإغلاق تشغيل الراديو ليلًا لتوفير شحن البطارية وراحتك.</p>
                            
                            <div className="grid grid-cols-4 gap-2 mb-6">
                                {[10, 20, 30, 45, 60, 90, 120].map((mins) => (
                                    <button
                                        key={mins}
                                        onClick={() => {
                                            setSleepMinutes(mins);
                                            setIsSleepModalOpen(false);
                                        }}
                                        className={`py-3 rounded-xl text-center text-xs font-bold transition-all border ${sleepMinutes === mins ? 'bg-amber-400 text-black border-transparent font-black shadow-lg scale-95' : 'bg-[var(--card-bg)] border-[var(--card-border)] text-[var(--card-text-muted)] hover:bg-gray-50 dark:hover:bg-zinc-800'}`}
                                    >
                                        {formatNumber(mins)} د
                                    </button>
                                ))}
                            </div>

                            <div className="flex gap-2">
                                {sleepMinutes && (
                                    <button 
                                        onClick={() => {
                                            setSleepMinutes(null);
                                            setIsSleepModalOpen(false);
                                            showToast("تم إلغاء مؤقت الإيقاف التلقائي.");
                                        }}
                                        className="flex-1 py-3.5 bg-rose-500/15 border border-rose-500/20 text-rose-400 text-xs font-black rounded-xl hover:bg-rose-500/25 transition-colors"
                                    >
                                        إلغاء المؤقت الحالي
                                    </button>
                                )}
                                <button 
                                    onClick={() => setIsSleepModalOpen(false)}
                                    className="flex-1 py-3.5 bg-[var(--card-bg)] border border-[var(--card-border)] text-white-70 text-xs font-black rounded-xl hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors"
                                >
                                    إغلاق
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <audio ref={audioRef} />
        </div>
    );
};

export default QuranRadioTab;
