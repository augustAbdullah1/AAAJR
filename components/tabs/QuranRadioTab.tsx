import React, { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Radio, Search, Heart, Play, Pause, Volume2, VolumeX, 
    Clock, Sparkles, Share2, Sliders, Music, Check, X, 
    Moon, ShieldCheck, Zap, RefreshCw, AlertCircle, Headphones, History,
    Signal, Mic2, BookOpen, ChevronRight, Bookmark
} from 'lucide-react';
import { UnifiedHeader } from '../ui/UnifiedHeader';
import { FinderSearch } from '../ui/FinderSearch';
import { useTranslation, useNumberFormatter, toArabicNumerals } from '../../translations';
import { logActivity } from '../../services/activityService';
import type { Profile, Settings } from '../../types';

interface RadioStation {
    id: number;
    name: string;
    url: string;
    category?: 'general' | 'reciter' | 'popular';
}

interface QuranRadioTabProps {
    onBack?: () => void;
    profile?: Profile;
    setProfile?: React.Dispatch<React.SetStateAction<Profile>>;
    settings: Settings;
}

const popularStationIds = [1, 2, 128, 55, 33, 111, 115, 6, 7, 4];

export const QuranRadioTab: React.FC<QuranRadioTabProps> = ({ onBack, profile, setProfile, settings }) => {
    const is3D = false;
    const isEnglish = settings.language === 'en';
    const formatNumber = useNumberFormatter(settings);

    const [stations, setStations] = useState<RadioStation[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [activeCategory, setActiveCategory] = useState<'all' | 'popular' | 'reciters' | 'general' | 'favorites' | 'history'>('all');
    
    // Playback state
    const [playingStation, setPlayingStation] = useState<RadioStation | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [volume, setVolume] = useState(0.85);
    const [isMuted, setIsMuted] = useState(false);
    const [buffering, setBuffering] = useState(false);
    const [showVolumeSlider, setShowVolumeSlider] = useState(false);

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

    // Toast notifications
    const [toastMessage, setToastMessage] = useState<string | null>(null);

    const audioRef = useRef<HTMLAudioElement | null>(null);
    const sleepIntervalRef = useRef<NodeJS.Timeout | null>(null);

    // Sync localStorage
    useEffect(() => {
        localStorage.setItem('ajar_radio_favorites', JSON.stringify(favorites));
    }, [favorites]);

    useEffect(() => {
        localStorage.setItem('ajar_radio_history', JSON.stringify(listeningHistory));
    }, [listeningHistory]);

    const showToast = (message: string) => {
        setToastMessage(message);
        setTimeout(() => setToastMessage(null), 3200);
    };

    // Sleep Timer countdown
    useEffect(() => {
        if (sleepMinutes !== null && isPlaying) {
            setSleepTimeRemaining(sleepMinutes * 60);
            showToast(isEnglish 
                ? `Broadcast will automatically pause in ${formatNumber(sleepMinutes)} minutes` 
                : `سيتم إيقاف البث تلقائياً بعد ${formatNumber(sleepMinutes)} دقيقة`
            );
            
            if (sleepIntervalRef.current) clearInterval(sleepIntervalRef.current);
            
            sleepIntervalRef.current = setInterval(() => {
                setSleepTimeRemaining(prev => {
                    if (prev === null || prev <= 1) {
                        if (sleepIntervalRef.current) clearInterval(sleepIntervalRef.current);
                        if (audioRef.current) {
                            audioRef.current.pause();
                        }
                        setIsPlaying(false);
                        setSleepMinutes(null);
                        showToast(isEnglish ? "Radio stopped for sleep rest" : "تم إيقاف الإذاعة تلقائياً لوقت النوم");
                        return null;
                    }
                    return prev - 1;
                });
            }, 1000);
        } else if (!isPlaying) {
            if (sleepIntervalRef.current) clearInterval(sleepIntervalRef.current);
            setSleepMinutes(null);
            setSleepTimeRemaining(null);
        }

        return () => {
            if (sleepIntervalRef.current) clearInterval(sleepIntervalRef.current);
        };
    }, [sleepMinutes, isPlaying]);

    const fetchStations = async () => {
        try {
            setLoading(true);
            const response = await fetch('https://mp3quran.net/api/v3/radios?language=ar');
            const data = await response.json();
            if (data.radios && Array.isArray(data.radios)) {
                const list = data.radios.map((r: any) => {
                    const idVal = Number(r.id);
                    let cat: 'general' | 'reciter' | 'popular' = 'reciter';
                    
                    if (r.name.includes('إذاعة') || r.name.includes('العامة') || r.name.includes('الفتاوى') || r.name.includes('عطر') || r.name.includes('تفسير') || r.name.includes('دروس')) {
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
                { id: 1, name: 'إذاعة القرآن الكريم - القاهرة (البث العام)', url: 'https://n03.radiojar.com/8s5u5tpdtwzuv?1709583600000', category: 'popular' },
                { id: 2, name: 'إذاعة الفتاوى والأحكام الشرعية', url: 'https://live.mp3quran.net:9718/;stream.mp3', category: 'general' },
                { id: 3, name: 'إذاعة الرقية الشرعية المباشرة', url: 'https://live.mp3quran.net:9912/;stream.mp3', category: 'general' },
                { id: 4, name: 'إذاعة الشيخ عبد الباسط عبد الصمد', url: 'https://live.mp3quran.net:9958/;stream.mp3', category: 'reciter' },
                { id: 5, name: 'إذاعة الشيخ مشاري العفاسي', url: 'https://live.mp3quran.net:9980/;stream.mp3', category: 'reciter' },
                { id: 6, name: 'إذاعة الشيخ ماهر المعيقلي', url: 'https://live.mp3quran.net:9996/;stream.mp3', category: 'popular' },
                { id: 7, name: 'إذاعة الشيخ سعد الغامدي', url: 'https://live.mp3quran.net:9902/;stream.mp3', category: 'reciter' }
            ]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStations();
    }, []);

    // Sync volume with audio element
    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.volume = isMuted ? 0 : volume;
        }
    }, [volume, isMuted]);

    const handlePlayStation = (station: RadioStation) => {
        if (playingStation?.id === station.id && isPlaying) {
            if (audioRef.current) audioRef.current.pause();
            setIsPlaying(false);
            return;
        }

        if (audioRef.current) {
            audioRef.current.pause();
        }

        const newAudio = new Audio(station.url);
        newAudio.volume = isMuted ? 0 : volume;
        
        setBuffering(true);
        setPlayingStation(station);
        setIsPlaying(true);

        newAudio.oncanplay = () => setBuffering(false);
        newAudio.onwaiting = () => setBuffering(true);
        newAudio.onerror = () => {
            setBuffering(false);
            setIsPlaying(false);
            showToast(isEnglish ? "Unable to connect to this station" : "تعذر الاتصال بهذه الإذاعة، حاول مجدداً بعد قليل.");
        };

        newAudio.play().then(() => {
            setBuffering(false);
            setIsPlaying(true);
        }).catch(err => {
            console.error("Playback error:", err);
            setBuffering(false);
            setIsPlaying(false);
            showToast(isEnglish ? "Auto-play restricted by browser" : "تعذر تشغيل الصوت تلقائياً.");
        });

        audioRef.current = newAudio;

        // Add to history
        setListeningHistory(prev => [station.id, ...prev.filter(id => id !== station.id)].slice(0, 20));

        logActivity(profile, setProfile, {
            type: 'audio',
            target: station.name,
            detail: `استمع لبث: ${station.name}`
        });

        if ('vibrate' in navigator) navigator.vibrate(10);
    };

    const toggleFavorite = (id: number, e?: React.MouseEvent) => {
        if (e) e.stopPropagation();
        setFavorites(prev => {
            const isFav = prev.includes(id);
            const updated = isFav ? prev.filter(fId => fId !== id) : [...prev, id];
            showToast(isFav 
                ? (isEnglish ? "Station removed from favorites" : "تمت إزالة الإذاعة من المفضلة") 
                : (isEnglish ? "Station added to favorites" : "تمت إضافة الإذاعة للمفضلة")
            );
            return updated;
        });
        if ('vibrate' in navigator) navigator.vibrate(8);
    };

    const filteredStations = useMemo(() => {
        return stations.filter(st => {
            const matchesSearch = !search.trim() || st.name.toLowerCase().includes(search.trim().toLowerCase());
            
            if (!matchesSearch) return false;

            if (activeCategory === 'favorites') return favorites.includes(st.id);
            if (activeCategory === 'history') return listeningHistory.includes(st.id);
            if (activeCategory === 'popular') return st.category === 'popular' || popularStationIds.includes(st.id);
            if (activeCategory === 'reciters') return st.category === 'reciter';
            if (activeCategory === 'general') return st.category === 'general';

            return true;
        });
    }, [stations, search, activeCategory, favorites, listeningHistory]);

    const formatTimerDisplay = (sec: number): string => {
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        return `${formatNumber(m)}:${formatNumber(s.toString().padStart(2, '0'))}`;
    };

    return (
        <div 
            id="quran-radio-tab" 
            className={`flex flex-col h-full overflow-y-auto custom-scroll w-full relative font-sans select-none pb-32 ${
                is3D 
                    ? 'bg-[#181a20] text-zinc-100' 
                    : 'bg-[#f8fafc] dark:bg-[#12141a] text-slate-800 dark:text-zinc-100'
            }`}
        >
            {/* Ambient Lighting for 3D Theme */}
            {is3D && (
                <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
                    <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-500/[0.04] rounded-full blur-[140px]" />
                    <div className="absolute top-1/2 right-0 w-80 h-80 bg-teal-500/[0.03] rounded-full blur-[120px]" />
                </div>
            )}

            {/* HEADER */}
            <div className="pt-3 w-full z-20 relative px-3.5 sm:px-5 max-w-2xl mx-auto">
                <UnifiedHeader 
                    title={isEnglish ? "Holy Quran Radios" : "إذاعات القرآن الكريم"} 
                    subtitle={isEnglish ? "Live 24/7 broadcasts of reciters & Islamic channels" : "بث مباشر مستمر لكبار القراء والإذاعات الإسلامية"} 
                    icon={<Radio className="w-5 h-5 text-cyan-500 dark:text-cyan-400" />} 
                    color="#06b6d4" 
                    onBack={onBack}
                />
            </div>

            {/* Floating Toast Notification */}
            <AnimatePresence>
                {toastMessage && (
                    <motion.div
                        initial={{ opacity: 0, y: -20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -15, scale: 0.95 }}
                        className="fixed top-6 left-6 right-6 z-[250] flex justify-center pointer-events-none"
                    >
                        <div className={`pointer-events-auto backdrop-blur-xl shadow-2xl px-5 py-3 rounded-2xl flex items-center gap-2 max-w-md text-center border ${
                            is3D
                                ? 'bg-[#21252d]/95 border-cyan-500/30 text-cyan-200 shadow-[0_12px_28px_rgba(0,0,0,0.5)]'
                                : 'bg-slate-900/90 dark:bg-[#1a1d24]/95 border-slate-700/50 text-white dark:text-cyan-200'
                        }`}>
                            <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
                            <p className="text-xs font-bold leading-snug">{toastMessage}</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="px-3.5 sm:px-5 relative z-10 max-w-2xl mx-auto w-full mt-3 space-y-4">

                {/* ACTIVE NOW MINI PLAYER CARD */}
                {playingStation && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className={`p-4 sm:p-5 rounded-3xl relative overflow-hidden transition-all ${
                            is3D
                                ? 'bg-gradient-to-b from-[#21252d] to-[#181a20] border border-white/[0.08] shadow-[0_24px_48px_-12px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.06)]'
                                : 'bg-white dark:bg-[#1a1d24] border border-cyan-500/30 dark:border-cyan-500/20 shadow-lg shadow-cyan-500/5'
                        }`}
                    >
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3.5 min-w-0 flex-1">
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 relative transition-transform ${
                                    is3D
                                        ? 'bg-gradient-to-b from-cyan-500/20 to-cyan-500/5 border border-cyan-500/30 text-cyan-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]'
                                        : 'bg-cyan-50 dark:bg-cyan-950/40 border border-cyan-200 dark:border-cyan-800/60 text-cyan-600 dark:text-cyan-400'
                                }`}>
                                    {buffering ? (
                                        <RefreshCw size={22} className="animate-spin text-cyan-400" />
                                    ) : (
                                        <Radio size={22} className={isPlaying ? "animate-pulse" : ""} />
                                    )}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 border ${
                                            is3D
                                                ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
                                                : 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/40'
                                        }`}>
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                                            {isEnglish ? "LIVE" : "مباشر"}
                                        </span>
                                        {sleepTimeRemaining !== null && (
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 border ${
                                                is3D
                                                    ? 'bg-amber-500/10 text-amber-300 border-amber-500/20'
                                                    : 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/40'
                                            }`}>
                                                <Moon size={10} />
                                                {formatTimerDisplay(sleepTimeRemaining)}
                                            </span>
                                        )}
                                    </div>
                                    <h3 className={`text-xs sm:text-sm font-bold truncate mt-1 ${
                                        is3D ? 'text-white' : 'text-slate-900 dark:text-white'
                                    }`}>
                                        {playingStation.name}
                                    </h3>
                                </div>
                            </div>

                            {/* Player Controls */}
                            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                                {/* Volume Slider Toggle */}
                                <div className="relative">
                                    <button
                                        onClick={() => setShowVolumeSlider(!showVolumeSlider)}
                                        className={`p-2.5 rounded-xl border transition-all ${
                                            is3D
                                                ? 'bg-[#21252d] border-white/[0.08] text-zinc-300 hover:text-white hover:bg-[#282d38]'
                                                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-zinc-300'
                                        }`}
                                        title={isEnglish ? "Volume" : "الصوت"}
                                    >
                                        {isMuted || volume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
                                    </button>

                                    {/* Volume Slider Popover */}
                                    {showVolumeSlider && (
                                        <div className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-2 p-3 rounded-2xl border shadow-xl z-50 flex items-center gap-2 ${
                                            is3D
                                                ? 'bg-[#21252d] border-white/[0.08] shadow-[0_12px_24px_rgba(0,0,0,0.5)]'
                                                : 'bg-white dark:bg-[#1a1d24] border-slate-200 dark:border-slate-700'
                                        }`}>
                                            <button 
                                                onClick={() => setIsMuted(!isMuted)} 
                                                className="text-cyan-500 hover:text-cyan-400"
                                            >
                                                {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                                            </button>
                                            <input 
                                                type="range"
                                                min="0"
                                                max="1"
                                                step="0.05"
                                                value={isMuted ? 0 : volume}
                                                onChange={(e) => {
                                                    setVolume(parseFloat(e.target.value));
                                                    if (isMuted) setIsMuted(false);
                                                }}
                                                className="w-24 h-1.5 bg-slate-200 dark:bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
                                            />
                                        </div>
                                    )}
                                </div>

                                {/* Sleep Timer Button */}
                                <button
                                    onClick={() => setIsSleepModalOpen(true)}
                                    className={`p-2.5 rounded-xl border transition-all ${
                                        sleepMinutes !== null
                                            ? 'bg-amber-500/20 border-amber-500/40 text-amber-400'
                                            : is3D
                                                ? 'bg-[#21252d] border-white/[0.08] text-zinc-300 hover:text-white hover:bg-[#282d38]'
                                                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-zinc-300'
                                    }`}
                                    title={isEnglish ? "Sleep Timer" : "مؤقت النوم"}
                                >
                                    <Clock size={16} />
                                </button>

                                {/* Favorite Button */}
                                <button
                                    onClick={() => toggleFavorite(playingStation.id)}
                                    className={`p-2.5 rounded-xl border transition-all ${
                                        favorites.includes(playingStation.id)
                                            ? 'bg-rose-500/20 border-rose-500/40 text-rose-500 dark:text-rose-400'
                                            : is3D
                                                ? 'bg-[#21252d] border-white/[0.08] text-zinc-300 hover:text-white hover:bg-[#282d38]'
                                                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-zinc-300'
                                    }`}
                                    title={isEnglish ? "Favorite" : "المفضلة"}
                                >
                                    <Heart size={16} fill={favorites.includes(playingStation.id) ? "currentColor" : "none"} />
                                </button>

                                {/* Play / Pause Big Button */}
                                <button
                                    onClick={() => handlePlayStation(playingStation)}
                                    className={`w-11 h-11 rounded-2xl flex items-center justify-center font-bold transition-transform active:scale-95 ${
                                        is3D
                                            ? 'bg-gradient-to-b from-cyan-400 to-cyan-600 text-slate-950 shadow-[0_8px_20px_rgba(6,182,212,0.4),inset_0_1px_0_rgba(255,255,255,0.3)]'
                                            : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-md shadow-cyan-600/20'
                                    }`}
                                >
                                    {buffering ? (
                                        <RefreshCw size={20} className="animate-spin text-slate-950" />
                                    ) : isPlaying ? (
                                        <Pause size={20} fill="currentColor" />
                                    ) : (
                                        <Play size={20} fill="currentColor" className="ml-0.5" />
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Equalizer Visualizer Bars when Playing */}
                        {isPlaying && (
                            <div className="flex items-center justify-center gap-1.5 mt-3 pt-3 border-t border-slate-200/50 dark:border-white/[0.06]">
                                {[0.35, 0.75, 0.5, 1, 0.65, 0.9, 0.4, 0.8, 0.55, 0.95, 0.45].map((h, i) => (
                                    <motion.div
                                        key={i}
                                        animate={{ height: ['4px', `${14 * h}px`, '4px'] }}
                                        transition={{ repeat: Infinity, duration: 0.7 + (i * 0.08), ease: 'easeInOut' }}
                                        className="w-1 bg-cyan-500 rounded-full"
                                    />
                                ))}
                            </div>
                        )}
                    </motion.div>
                )}

                {/* SEARCH & FILTERS BAR */}
                <div className="space-y-3">
                    <FinderSearch
                        value={search}
                        onChange={setSearch}
                        placeholder={isEnglish ? "Search station or reciter (Cairo, Afasy, Muaiqly)..." : "ابحث عن قارئ أو إذاعة (القاهرة، العفاسي، المعيقلي)..."}
                        buttonText={isEnglish ? "Search" : "ابحث"}
                        size="sm"
                    />

                    {/* Category Filter Chips */}
                    <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                        {[
                            { id: 'all', label: isEnglish ? 'All' : 'الكل', count: stations.length, icon: Radio },
                            { id: 'favorites', label: isEnglish ? 'Favorites' : 'المفضلة', count: favorites.length, icon: Heart },
                            { id: 'popular', label: isEnglish ? 'Popular' : 'الأكثر استماعاً', count: popularStationIds.length, icon: Zap },
                            { id: 'reciters', label: isEnglish ? 'Reciters' : 'كبار القراء', count: stations.filter(s => s.category === 'reciter').length, icon: Mic2 },
                            { id: 'general', label: isEnglish ? 'General & Fatwa' : 'الإذاعات العامة', count: stations.filter(s => s.category === 'general').length, icon: BookOpen },
                            { id: 'history', label: isEnglish ? 'History' : 'السجل', count: listeningHistory.length, icon: History }
                        ].map((cat) => {
                            const IconComponent = cat.icon;
                            const isActive = activeCategory === cat.id;

                            return (
                                <button
                                    key={cat.id}
                                    onClick={() => setActiveCategory(cat.id as any)}
                                    className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition-all whitespace-nowrap border flex items-center gap-1.5 active:scale-95 cursor-pointer ${
                                        isActive
                                            ? is3D
                                                ? 'bg-gradient-to-b from-cyan-500 to-cyan-600 text-slate-950 border-cyan-400/50 shadow-[0_4px_16px_rgba(6,182,212,0.35),inset_0_1px_0_rgba(255,255,255,0.3)]'
                                                : 'bg-cyan-600 text-white border-cyan-600 shadow-sm'
                                            : is3D
                                                ? 'bg-[#21252d] border-white/[0.08] text-zinc-400 hover:text-white hover:bg-[#282d38] shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]'
                                                : 'bg-white dark:bg-[#1a1d24] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                                    }`}
                                >
                                    <IconComponent size={13} className={isActive ? 'text-slate-950 dark:text-slate-950' : 'text-zinc-400'} />
                                    <span>{cat.label}</span>
                                    <span className="text-[10px] opacity-75">({toArabicNumerals(cat.count)})</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* STATIONS LIST */}
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-20 gap-3">
                        <RefreshCw size={32} className="text-cyan-500 animate-spin" />
                        <p className="text-xs font-bold text-slate-500 dark:text-zinc-400 font-sans">
                            {isEnglish ? "Loading Holy Quran stations..." : "جاري تحميل إذاعات القرآن الكريم..."}
                        </p>
                    </div>
                ) : filteredStations.length === 0 ? (
                    <div className={`p-10 rounded-3xl border text-center space-y-3 ${
                        is3D 
                            ? 'bg-[#21252d] border-white/[0.08] shadow-[0_12px_24px_rgba(0,0,0,0.4)]' 
                            : 'bg-white dark:bg-[#1a1d24] border-slate-200 dark:border-slate-800'
                    }`}>
                        <Radio size={36} className="text-zinc-400 dark:text-zinc-600 mx-auto" />
                        <p className="text-xs sm:text-sm font-bold text-slate-600 dark:text-zinc-400">
                            {isEnglish ? "No radio stations match your search" : "لا توجد إذاعات مطابقة لبحثك"}
                        </p>
                        <button
                            onClick={() => { setSearch(''); setActiveCategory('all'); }}
                            className="px-4 py-2 rounded-xl bg-cyan-500/10 text-cyan-500 dark:text-cyan-400 text-xs font-bold border border-cyan-500/20"
                        >
                            {isEnglish ? "Clear Filters" : "إعادة ضبط البحث"}
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {filteredStations.map((st) => {
                            const isCurrent = playingStation?.id === st.id;
                            const isFav = favorites.includes(st.id);

                            return (
                                <motion.div
                                    key={st.id}
                                    whileHover={{ y: -2 }}
                                    onClick={() => handlePlayStation(st)}
                                    className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 group relative overflow-hidden ${
                                        isCurrent && isPlaying
                                            ? is3D
                                                ? 'bg-gradient-to-b from-[#252b36] to-[#1c2027] border-cyan-500/50 shadow-[0_12px_28px_-6px_rgba(6,182,212,0.25),inset_0_1px_0_rgba(255,255,255,0.08)]'
                                                : 'bg-cyan-50/70 dark:bg-cyan-950/20 border-cyan-400 dark:border-cyan-700/60 shadow-md'
                                            : is3D
                                                ? 'bg-[#21252d] border-white/[0.08] hover:border-white/15 hover:bg-[#282d38] shadow-[0_8px_16px_-4px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.03)]'
                                                : 'bg-white dark:bg-[#1a1d24] border-slate-200/90 dark:border-slate-800/90 hover:border-slate-300 dark:hover:border-slate-700 shadow-xs'
                                    }`}
                                >
                                    <div className="flex items-center gap-3 min-w-0 flex-1">
                                        <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border transition-all ${
                                            isCurrent && isPlaying 
                                                ? is3D
                                                    ? 'bg-gradient-to-b from-cyan-400 to-cyan-600 text-slate-950 border-cyan-300 shadow-[0_4px_12px_rgba(6,182,212,0.4)]'
                                                    : 'bg-cyan-600 text-white border-cyan-500'
                                                : is3D
                                                    ? 'bg-[#181a20] border-white/[0.08] text-cyan-400 group-hover:border-cyan-500/30'
                                                    : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-cyan-600 dark:text-cyan-400'
                                        }`}>
                                            {isCurrent && buffering ? (
                                                <RefreshCw size={18} className="animate-spin" />
                                            ) : isCurrent && isPlaying ? (
                                                <Pause size={18} fill="currentColor" />
                                            ) : (
                                                <Play size={18} fill="currentColor" className="ml-0.5" />
                                            )}
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <h4 className={`text-xs sm:text-sm font-bold truncate font-sans ${
                                                isCurrent 
                                                    ? 'text-cyan-600 dark:text-cyan-300' 
                                                    : is3D ? 'text-zinc-100' : 'text-slate-800 dark:text-zinc-100'
                                            }`}>
                                                {st.name}
                                            </h4>
                                            <div className="flex items-center gap-2 mt-0.5">
                                                <span className="text-[10px] text-zinc-400 font-sans flex items-center gap-1">
                                                    <Signal size={10} className="text-emerald-500" />
                                                    {isEnglish ? "24/7 Broadcast" : "بث مباشر 24/7"}
                                                </span>
                                                {st.category === 'popular' && (
                                                    <span className="text-[9px] px-1.5 py-0.2 rounded-md bg-cyan-500/10 text-cyan-500 dark:text-cyan-400 font-semibold border border-cyan-500/20">
                                                        {isEnglish ? "Popular" : "رائج"}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Favorite Toggle Button */}
                                    <button
                                        onClick={(e) => toggleFavorite(st.id, e)}
                                        className={`p-2.5 rounded-xl transition-all cursor-pointer ${
                                            isFav 
                                                ? 'text-rose-500 dark:text-rose-400 bg-rose-500/10' 
                                                : is3D
                                                    ? 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5'
                                                    : 'text-slate-400 hover:text-slate-600 dark:text-zinc-500 dark:hover:text-zinc-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                                        }`}
                                        title={isEnglish ? "Favorite" : "المفضلة"}
                                    >
                                        <Heart size={16} fill={isFav ? "currentColor" : "none"} />
                                    </button>
                                </motion.div>
                            );
                        })}
                    </div>
                )}

            </div>

            {/* SLEEP TIMER MODAL (M3 & Minimal UI Kit 3D) */}
            {isSleepModalOpen && (
                <div className="fixed inset-0 z-[300] bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }} 
                        animate={{ opacity: 1, scale: 1 }} 
                        className={`rounded-3xl p-5 max-w-sm w-full space-y-4 border ${
                            is3D
                                ? 'bg-[#181a20] border-white/[0.08] shadow-[0_24px_48px_-12px_rgba(0,0,0,0.7)] text-zinc-100'
                                : 'bg-white dark:bg-[#1a1d24] border-slate-200 dark:border-slate-800 shadow-2xl text-slate-800 dark:text-zinc-100'
                        }`}
                    >
                        <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-3">
                            <div className="flex items-center gap-2">
                                <Moon size={18} className="text-cyan-500 dark:text-cyan-400" />
                                <h3 className="text-sm font-bold">
                                    {isEnglish ? "Sleep Timer" : "ضبط مؤقت النوم"}
                                </h3>
                            </div>
                            <button 
                                onClick={() => setIsSleepModalOpen(false)} 
                                className="text-slate-400 hover:text-slate-600 dark:text-zinc-400 dark:hover:text-white"
                            >
                                <X size={18} />
                            </button>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
                            {isEnglish 
                                ? "Select duration to automatically turn off radio broadcast before sleeping:" 
                                : "اختر المدة الزمنية لإيقاف بث الإذاعة تلقائياً قبل النوم:"}
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                            {[15, 30, 45, 60, 90, 120].map((mins) => (
                                <button
                                    key={mins}
                                    onClick={() => {
                                        setSleepMinutes(mins);
                                        setIsSleepModalOpen(false);
                                    }}
                                    className={`py-3 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
                                        sleepMinutes === mins 
                                            ? is3D
                                                ? 'bg-gradient-to-b from-cyan-400 to-cyan-600 text-slate-950 border-cyan-300 shadow-[0_4px_12px_rgba(6,182,212,0.35)]'
                                                : 'bg-cyan-600 text-white border-cyan-500 shadow-sm'
                                            : is3D
                                                ? 'bg-[#21252d] border-white/[0.08] text-zinc-300 hover:bg-[#282d38]'
                                                : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-zinc-300 hover:bg-slate-100'
                                    }`}
                                >
                                    {toArabicNumerals(mins)} {isEnglish ? "Minutes" : "دقيقة"}
                                </button>
                            ))}
                        </div>
                        {sleepMinutes !== null && (
                            <button
                                onClick={() => {
                                    setSleepMinutes(null);
                                    setIsSleepModalOpen(false);
                                    showToast(isEnglish ? "Sleep timer cancelled" : "تم إلغاء مؤقت النوم");
                                }}
                                className="w-full py-2.5 rounded-2xl bg-rose-500/10 text-rose-500 dark:text-rose-300 border border-rose-500/20 text-xs font-bold mt-2 hover:bg-rose-500/20 transition-colors cursor-pointer"
                            >
                                {isEnglish ? "Cancel Timer" : "إلغاء المؤقت"}
                            </button>
                        )}
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default QuranRadioTab;
