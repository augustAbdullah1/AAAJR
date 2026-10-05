import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, X, RefreshCw, Volume2, AudioLines, BookOpen, Sparkles } from 'lucide-react';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { triggerHaptic } from '../../utils/haptics';
import { M3_SPRINGS } from '../../utils/m3Motion';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  settings: any;
}

export const RandomAyahPlayer: React.FC<Props> = ({ isOpen, onClose, settings }) => {
    useBodyScrollLock(isOpen);
    const isEnglish = settings?.language === 'en';
    const [audioUrl, setAudioUrl] = useState<string | null>(null);
    const [ayahTitle, setAyahTitle] = useState(isEnglish ? 'Loading noble ayah...' : 'جاري تحميل آية كريمة...');
    const [ayahText, setAyahText] = useState('');
    const [isPlaying, setIsPlaying] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    
    const audioRef = useRef<HTMLAudioElement | null>(null);

    const loadRandomAyah = useCallback(async () => {
        setIsLoading(true);
        setAudioUrl(null);
        setAyahTitle(isEnglish ? 'Loading...' : 'جاري التحميل...');
        setAyahText('');
        try {
            const randomAyahNumber = Math.floor(Math.random() * 6236) + 1;
            const response = await fetch(`https://api.alquran.cloud/v1/ayah/${randomAyahNumber}/ar.alafasy`);
            const data = await response.json();
            if (data.code === 200 && data.data) {
                const ayah = data.data;
                const surahClean = ayah.surah.name.replace('سُورَةُ ', '');
                setAyahTitle(isEnglish 
                    ? `Surah ${ayah.surah.englishName} • Ayah ${ayah.numberInSurah}` 
                    : `سورة ${surahClean} • آية ${ayah.numberInSurah}`
                );
                setAyahText(ayah.text);
                setAudioUrl(ayah.audio);
            } else {
                setAyahTitle(isEnglish ? 'Failed to load' : 'تعذر التحميل');
            }
        } catch (error) {
            setAyahTitle(isEnglish ? 'Connection error' : 'تعذر الاتصال');
        } finally {
            setIsLoading(false);
        }
    }, [isEnglish]);

    useEffect(() => {
        if (isOpen) {
            loadRandomAyah();
        } else {
            if (audioRef.current) {
                audioRef.current.pause();
            }
            setIsPlaying(false);
        }
    }, [isOpen, loadRandomAyah]);

    const handlePlayPause = () => {
        triggerHaptic('light');
        if (!audioRef.current) return;
        if (isPlaying) {
            audioRef.current.pause();
        } else {
            audioRef.current.play().catch(console.error);
        }
    };

    const handleEnded = () => {
        setIsPlaying(false);
    };

    if (!isOpen) return null;

    return (
        <>
            {audioUrl && (
                <audio 
                    ref={audioRef} 
                    src={audioUrl} 
                    autoPlay 
                    onPlay={() => setIsPlaying(true)} 
                    onPause={() => setIsPlaying(false)}
                    onEnded={handleEnded}
                    onError={(e) => {
                        console.warn("Random Ayah audio media load error safely handled:", e);
                    }}
                />
            )}
            
            {/* Modern Material 3 Dialog Pop-up */}
            <AnimatePresence>
                {isOpen && (
                    <div 
                        className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 dark:bg-black/75 backdrop-blur-md"
                        onClick={onClose}
                        dir={isEnglish ? 'ltr' : 'rtl'}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.93, y: 16 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.93, y: 12 }}
                            transition={M3_SPRINGS.expressiveSpatial}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-md rounded-[30px] p-5 sm:p-6 bg-white/95 dark:bg-[#181a20]/95 backdrop-blur-2xl border border-slate-200/80 dark:border-white/[0.08] shadow-[0_24px_64px_-12px_rgba(0,0,0,0.25)] dark:shadow-[0_32px_80px_-16px_rgba(0,0,0,0.85)] relative overflow-hidden text-start select-none"
                        >
                            {/* Top Ambient Glow */}
                            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-blue-500 opacity-90 pointer-events-none" />

                            {/* Header */}
                            <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-slate-100 dark:border-white/[0.06]">
                                <div className="flex items-center gap-2.5">
                                    <div className="w-10 h-10 rounded-[14px] bg-emerald-500/10 dark:bg-emerald-400/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-2xs">
                                        <BookOpen className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white leading-tight">
                                            {isEnglish ? 'Ayah & Reflection' : 'آية وتدبر'}
                                        </h3>
                                        <div className="flex items-center gap-1.5 mt-0.5">
                                            {isPlaying ? (
                                                <AudioLines className="w-3 h-3 text-emerald-500 animate-pulse" />
                                            ) : (
                                                <Volume2 className="w-3 h-3 text-slate-400" />
                                            )}
                                            <span className="text-[10.5px] font-bold text-slate-500 dark:text-slate-400 truncate">
                                                {ayahTitle}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="w-8 h-8 rounded-full bg-slate-100 dark:bg-white/[0.08] hover:bg-slate-200 dark:hover:bg-white/[0.14] flex items-center justify-center text-slate-500 dark:text-slate-400 transition-colors"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Ayah Text Surface */}
                            <div className="p-4 sm:p-5 rounded-[22px] bg-slate-50/80 dark:bg-white/[0.03] border border-slate-200/60 dark:border-white/[0.05] text-center mb-4 min-h-[110px] flex items-center justify-center">
                                {isLoading ? (
                                    <div className="flex items-center gap-2 text-slate-400 text-xs font-bold">
                                        <RefreshCw className="w-4 h-4 animate-spin text-emerald-500" />
                                        <span>{isEnglish ? 'Loading verse...' : 'جاري جلب الآية...'}</span>
                                    </div>
                                ) : (
                                    <p className="text-base sm:text-lg font-bold font-amiri leading-loose text-slate-900 dark:text-slate-100">
                                        « {ayahText || '...'} »
                                    </p>
                                )}
                            </div>

                            {/* Controls */}
                            <div className="flex items-center justify-center gap-4">
                                <button 
                                    type="button"
                                    onClick={() => {
                                        triggerHaptic('light');
                                        loadRandomAyah();
                                    }} 
                                    disabled={isLoading}
                                    className="h-11 px-4 rounded-full bg-slate-100 dark:bg-white/[0.07] hover:bg-slate-200 dark:hover:bg-white/[0.12] text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center gap-2 transition-all cursor-pointer active:scale-95 disabled:opacity-50"
                                >
                                    <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                                    <span>{isEnglish ? 'Another Ayah' : 'آية أخرى'}</span>
                                </button>
                                
                                <button 
                                    type="button"
                                    onClick={handlePlayPause}
                                    disabled={!audioUrl}
                                    className="w-12 h-12 rounded-full bg-emerald-600 hover:bg-emerald-500 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white flex items-center justify-center shadow-md active:scale-95 transition-all cursor-pointer disabled:opacity-40"
                                    title={isPlaying ? (isEnglish ? 'Pause' : 'إيقاف') : (isEnglish ? 'Listen' : 'استماع')}
                                >
                                    {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 rtl:translate-x-[-1px] ltr:translate-x-[1px]" />}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
};

export default RandomAyahPlayer;
