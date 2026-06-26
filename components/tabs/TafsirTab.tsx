import { UnifiedHeader } from '../ui/UnifiedHeader';
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    BookOpen, Play, Pause, Search, ChevronLeft, ChevronRight, Headphones, 
    Star, Sparkles, Clock, Volume2, FastForward, Rewind, Sliders, ArrowDownToLine, Bookmark, X, List, Share2
} from 'lucide-react';
import { getSurahList } from '../../services/quranService';
import { toArabicNumerals, useTranslation } from '../../translations';
import type { SurahSummary } from '../../types';

interface TafsirAudio {
    id: number;
    tafsir_id: number;
    name: string;
    url: string;
    sura_id: number;
}

const PLAYBACK_SPEEDS = [0.75, 1, 1.25, 1.5, 2];

const TafsirTab: React.FC<{ onBack: () => void }> = ({ onBack }) => {
    const t = useTranslation();
    const [tafsirData, setTafsirData] = useState<TafsirAudio[]>([]);
    const [surahList, setSurahList] = useState<SurahSummary[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedSurah, setSelectedSurah] = useState<number | null>(null);
    const [currentPlaying, setCurrentPlaying] = useState<string | null>(null);
    const [playbackSpeed, setPlaybackSpeed] = useState(1);
    const [progress, setProgress] = useState(0);
    const [currentTimeDisplay, setCurrentTimeDisplay] = useState('0:00');
    const [durationDisplay, setDurationDisplay] = useState('0:00');
    const [toastMsg, setToastMsg] = useState<string | null>(null);

    // Bookmarks state
    const [bookmarks, setBookmarks] = useState<string[]>(() => {
        try {
            return JSON.parse(localStorage.getItem('ajar_tafsir_bookmarks') || '[]');
        } catch {
            return [];
        }
    });

    const audioRef = useRef<HTMLAudioElement | null>(null);

    useEffect(() => {
        localStorage.setItem('ajar_tafsir_bookmarks', JSON.stringify(bookmarks));
    }, [bookmarks]);

    const showToast = (msg: string) => {
        setToastMsg(msg);
        setTimeout(() => setToastMsg(null), 3000);
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [tafsirRes, surahs] = await Promise.all([
                    fetch('https://www.mp3quran.net/api/v3/tafsir?language=ar'),
                    getSurahList()
                ]);
                const data = await tafsirRes.json();
                setTafsirData(data.tafasir.soar || []);
                setSurahList(surahs);
            } catch (error) {
                console.error('Error fetching tafsir data:', error);
                showToast("تعذر جلب بيانات التفسير الصوتي من الخادم.");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
        
        audioRef.current = new Audio();
        const audio = audioRef.current;
        
        const updateProgress = () => {
            if (audio.duration) {
                setProgress((audio.currentTime / audio.duration) * 100);
                
                const curM = Math.floor(audio.currentTime / 60);
                const curS = Math.floor(audio.currentTime % 60).toString().padStart(2, '0');
                setCurrentTimeDisplay(`${curM}:${curS}`);

                const durM = Math.floor(audio.duration / 60);
                const durS = Math.floor(audio.duration % 60).toString().padStart(2, '0');
                setDurationDisplay(`${durM}:${durS}`);
            }
        };

        const handleEnded = () => {
            setCurrentPlaying(null);
            setProgress(0);
        };
        
        audio.addEventListener('timeupdate', updateProgress);
        audio.addEventListener('ended', handleEnded);
        
        return () => {
            audio.removeEventListener('timeupdate', updateProgress);
            audio.removeEventListener('ended', handleEnded);
            audio.pause();
            audio.src = '';
        };
    }, []);

    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.playbackRate = playbackSpeed;
        }
    }, [playbackSpeed]);

    const playAudio = (url: string) => {
        const audio = audioRef.current;
        if (!audio) return;

        if (currentPlaying === url) {
            if (audio.paused) {
                audio.play().catch(err => console.log(err));
            } else {
                audio.pause();
                setCurrentPlaying(null);
            }
        } else {
            audio.src = url;
            audio.playbackRate = playbackSpeed;
            audio.play()
                .then(() => {
                    setCurrentPlaying(url);
                })
                .catch(err => {
                    console.error("Audio playback error:", err);
                    showToast("عذراً، لم نتمكن من تشغيل هذا المقطع الصوتي");
                });
        }
    };

    const skipTime = (amount: number) => {
        if (audioRef.current) {
            audioRef.current.currentTime += amount;
        }
    };

    const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (audioRef.current && audioRef.current.duration) {
            const val = parseFloat(e.target.value);
            const newTime = (val / 100) * audioRef.current.duration;
            audioRef.current.currentTime = newTime;
            setProgress(val);
        }
    };

    const toggleBookmark = (url: string) => {
        const isExists = bookmarks.includes(url);
        if (isExists) {
            setBookmarks(prev => prev.filter(b => b !== url));
            showToast("تمت الإزالة من المحفوظات");
        } else {
            setBookmarks(prev => [...prev, url]);
            showToast("تم الحفظ في محفوظات الدرس التفسيري");
        }
    };

    const groupedData = useMemo(() => {
        return tafsirData.reduce((acc, item) => {
            if (!acc[item.sura_id]) acc[item.sura_id] = [];
            acc[item.sura_id].push(item);
            return acc;
        }, {} as Record<number, TafsirAudio[]>);
    }, [tafsirData]);

    const filteredSurahs = useMemo(() => {
        return surahList.filter(s => 
            (s.name.includes(searchQuery) || s.number.toString() === searchQuery) &&
            groupedData[s.number]
        );
    }, [surahList, searchQuery, groupedData]);

    const selectedSurahName = useMemo(() => {
        return surahList.find(s => s.number === selectedSurah)?.name || '';
    }, [surahList, selectedSurah]);

    const currentTrackName = useMemo(() => {
        if (!currentPlaying) return '';
        return tafsirData.find(d => d.url === currentPlaying)?.name || '';
    }, [tafsirData, currentPlaying]);

    return (
        <div id="tafsir-tab" className="flex flex-col h-full overflow-y-auto custom-scroll w-full bg-transparent overflow-hidden text-[var(--card-text)] relative font-sans select-none">
            <div className="pt-4 w-full z-20 relative px-2">
                <UnifiedHeader title="التفسير الصوتي" subtitle="تفسير الطبري" icon={<Sparkles className="w-5 h-5"/>} color="var(--theme-accent, var(--theme-accent))" />
            </div>

            {/* Elegant Background Shadows */}
            <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
                <div className="absolute top-0 left-0 w-[90vw] h-[90vw] bg-indigo-600/10 rounded-full blur-[130px] mix-blend-screen" />
                <div className="absolute bottom-0 right-0 w-[80vw] h-[80vw] bg-purple-600/5 rounded-full blur-[110px] mix-blend-screen" />
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay" />
            </div>

            {/* Custom Interactive Toast Messages */}
            <AnimatePresence>
                {toastMsg && (
                    <motion.div
                        initial={{ opacity: 0, y: -20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -25, scale: 0.95 }}
                        className="absolute top-6 left-6 right-6 z-[250] flex justify-center pointer-events-none"
                    >
                        <div className="pointer-events-auto bg-[#09090b]/90 border border-indigo-500/30 shadow-2xl px-5 py-3 rounded-2xl flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-indigo-400" />
                            <p className="text-xs font-bold text-indigo-200 text-center">{toastMsg}</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Header section */}
            

            {/* Scrollable content block */}
            <div className="px-6 py-4 pb-48 space-y-4 relative z-10">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-24 gap-3">
                        <div className="w-10 h-10 rounded-full border-2 border-indigo-500/30 border-t-indigo-400 animate-spin" />
                        <p className="text-[var(--card-text-muted)] text-xs font-bold leading-normal">جاري الاتصال بقاعدة بيانات التفاسير...</p>
                    </div>
                ) : (
                    <AnimatePresence mode="wait">
                        {!selectedSurah ? (
                            <motion.div 
                                key="list-surahs"
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -15 }}
                                className="grid grid-cols-1 gap-2.5"
                            >
                                {filteredSurahs.map((surah) => {
                                    const audioCount = groupedData[surah.number]?.length || 0;
                                    return (
                                        <button
                                            key={surah.number}
                                            onClick={() => setSelectedSurah(surah.number)}
                                            className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-indigo-500/35 hover:bg-indigo-500/[0.02] transition-all flex items-center justify-between text-right group"
                                        >
                                            <ChevronLeft className="w-5 h-5 text-[var(--card-text-muted)] group-hover:text-indigo-400 transition-colors" />
                                            
                                            <div className="flex items-center gap-3.5 flex-row-reverse text-right flex-1 min-w-0 pr-1">
                                                {/* Visual Arabic seal */}
                                                <div className="w-11 h-11 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] flex items-center justify-center group-hover:bg-indigo-500 group-hover:text-black transition-all">
                                                    <span className="text-base font-black font-mono">{surah.number}</span>
                                                </div>
                                                <div>
                                                    <h4 className="text-base font-black font-amiri text-[var(--card-text)] mb-0.5 group-hover:text-indigo-300 transition-colors">
                                                        سورة {surah.name}
                                                    </h4>
                                                    <p className="text-[10px] text-[var(--card-text-muted)] font-semibold uppercase tracking-wider">
                                                        يحتوي على {toArabicNumerals(audioCount)} حكايات صوتية مشذبة
                                                    </p>
                                                </div>
                                            </div>
                                        </button>
                                    );
                                })}
                            </motion.div>
                        ) : (
                            <motion.div 
                                key="list-audio-files"
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -15 }}
                                className="space-y-4"
                            >
                                {/* Surah details card */}
                                <div className="p-6 rounded-3xl bg-indigo-500/5 border border-indigo-500/10 text-center flex flex-col items-center">
                                    <div className="w-14 h-14 rounded-2xl bg-indigo-500 text-black flex items-center justify-center shadow-lg shadow-indigo-500/20 mb-3 animate-pulse">
                                        <Headphones size={24} />
                                    </div>
                                    <h2 className="text-2xl font-black font-amiri text-[var(--card-text)] mb-1">تفسير سورة {selectedSurahName}</h2>
                                    <p className="text-xs text-indigo-300/60 leading-relaxed font-medium">سلسلة صوتية كاملة تشرح وتفصّل آيات السورة بالتتابع</p>
                                </div>

                                <div className="space-y-2 pb-12">
                                    {groupedData[selectedSurah]?.map((item, index) => {
                                        const isTrackPlaying = currentPlaying === item.url;
                                        const isBookmarked = bookmarks.includes(item.url);
                                        return (
                                            <div 
                                                key={item.id}
                                                className={`p-4 rounded-xl border flex items-center justify-between text-right relative overflow-hidden transition-all ${isTrackPlaying ? 'bg-indigo-500/10 border-indigo-500/40 shadow' : 'bg-[var(--card-bg)] border-[var(--card-border)] hover:bg-gray-50 dark:hover:bg-zinc-800'}`}
                                                onClick={() => playAudio(item.url)}
                                            >
                                                {/* Left controls inside card */}
                                                <div className="flex items-center gap-2 pr-1" onClick={e => e.stopPropagation()}>
                                                    <button 
                                                        onClick={() => toggleBookmark(item.url)}
                                                        className={`p-2 rounded-lg border transition-colors ${isBookmarked ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' : 'text-[var(--card-text-muted)] border-[var(--card-border)]'}`}
                                                    >
                                                        <Bookmark size={14} fill={isBookmarked ? "currentColor" : "none"} />
                                                    </button>
                                                    <button 
                                                        onClick={() => playAudio(item.url)}
                                                        className={`p-2 rounded-lg border transition-all ${isTrackPlaying ? 'bg-indigo-500 text-black border-transparent shadow' : 'text-indigo-400/80 hover:text-indigo-400 border-[var(--card-border)]'}`}
                                                    >
                                                        {isTrackPlaying ? <Pause size={14} /> : <Play size={14} className="translate-x-[0.5px]" />}
                                                    </button>
                                                </div>

                                                {/* Right text details */}
                                                <div className="flex-1 min-w-0 flex items-center gap-3 flex-row-reverse text-right">
                                                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center border text-xs font-black ${isTrackPlaying ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30' : 'bg-[var(--card-bg)] text-[var(--card-text-muted)] border-[var(--card-border)]'}`}>
                                                        {toArabicNumerals(index + 1)}
                                                    </div>
                                                    <div className="min-w-0 pr-1">
                                                        <h4 className={`text-sm font-black truncate leading-tight ${isTrackPlaying ? 'text-indigo-300 font-amiri text-base' : 'text-[var(--card-text-muted)]'}`}>
                                                            {item.name.replace(`سورة ${selectedSurahName}`, '').trim() || `القسم رقم ${toArabicNumerals(index + 1)}`}
                                                        </h4>
                                                        <p className="text-[9px] text-[var(--card-text-muted)] font-semibold select-none">تسجيل استوديو عالي النقاوة</p>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                )}
            </div>

            {/* PREMIER DYNAMIC AUDIO PLAYER BAR AT THE BOTTOM */}
            <AnimatePresence>
                {currentPlaying && (
                    <motion.div 
                        initial={{ y: 150, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 150, opacity: 0 }}
                        className="fixed bottom-24 left-4 right-4 z-50 text-right select-none"
                    >
                        <div className="bg-[#0b0b0e]/95  border border-[var(--card-border)] rounded-3xl p-5 shadow-2xl relative overflow-hidden">
                            {/* Linear scrubbing bar */}
                            <div className="absolute top-0 left-6 right-6 -translate-y-1/2 flex items-center">
                                <input 
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={progress}
                                    onChange={handleProgressChange}
                                    className="w-full accent-indigo-500 h-1 rounded-full cursor-pointer bg-[var(--card-bg)]"
                                />
                            </div>

                            <div className="flex flex-col gap-4">
                                {/* Top track name & details */}
                                <div className="flex items-center justify-between text-right flex-row-reverse">
                                    <div className="flex items-center gap-3 flex-row-reverse text-right min-w-0">
                                        <div className="w-12 h-12 rounded-xl bg-indigo-500 text-black flex items-center justify-center">
                                            <Headphones size={20} className="animate-pulse" />
                                        </div>
                                        <div className="min-w-0">
                                            <span className="text-[10px] uppercase font-black tracking-widest text-indigo-400 block mb-0.5">يتم الاستماع حالياً</span>
                                            <h4 className="text-sm font-black truncate text-[var(--card-text)] leading-tight max-w-[150px]">
                                                {currentTrackName}
                                            </h4>
                                        </div>
                                    </div>

                                    {/* Speed controller dial */}
                                    <div className="flex items-center gap-1 bg-[var(--card-bg)] p-0.5 rounded-lg border border-[var(--card-border)]">
                                        {PLAYBACK_SPEEDS.map(spd => (
                                            <button 
                                                key={spd}
                                                onClick={() => setPlaybackSpeed(spd)}
                                                className={`px-2 py-1 rounded-3xl text-[9px] font-black transition-all ${playbackSpeed === spd ? 'bg-indigo-500 text-black shadow-sm' : 'text-[var(--card-text-muted)] hover:text-gray-900 dark:hover:text-white'}`}
                                            >
                                                {spd}x
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Timer indicators & skipping controls */}
                                <div className="flex justify-between items-center px-1">
                                    {/* Timers */}
                                    <div className="flex items-center gap-1.5 font-mono text-[10px] text-[var(--card-text-muted)]">
                                        <span>{currentTimeDisplay}</span>
                                        <span>/</span>
                                        <span>{durationDisplay}</span>
                                    </div>

                                    {/* Forward, Rewind, Play Buttons */}
                                    <div className="flex items-center gap-4">
                                        <button 
                                            onClick={() => skipTime(-15)}
                                            className="w-8 h-8 rounded-full bg-[var(--card-bg)] flex items-center justify-center text-[var(--card-text-muted)] hover:text-gray-900 dark:hover:text-white border border-[var(--card-border)]"
                                        >
                                            <Rewind size={14} />
                                        </button>
                                        
                                        <button 
                                            onClick={() => playAudio(currentPlaying)}
                                            className="w-12 h-12 rounded-full bg-indigo-500 text-black flex items-center justify-center active:scale-90 transition-all shadow"
                                        >
                                            {audioRef.current?.paused ? <Play size={20} className="translate-x-[0.5px]" /> : <Pause size={20} />}
                                        </button>

                                        <button 
                                            onClick={() => skipTime(15)}
                                            className="w-8 h-8 rounded-full bg-[var(--card-bg)] flex items-center justify-center text-[var(--card-text-muted)] hover:text-gray-900 dark:hover:text-white border border-[var(--card-border)]"
                                        >
                                            <FastForward size={14} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default TafsirTab;
