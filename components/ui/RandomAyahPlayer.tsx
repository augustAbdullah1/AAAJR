import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, X, RefreshCw, Volume2, AudioLines } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  settings: any;
}

export const RandomAyahPlayer: React.FC<Props> = ({ isOpen, onClose, settings }) => {
    const [audioUrl, setAudioUrl] = useState<string | null>(null);
    const [ayahTitle, setAyahTitle] = useState('جاري تحميل آية عشوائية...');
    const [ayahText, setAyahText] = useState('');
    const [isPlaying, setIsPlaying] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    
    const audioRef = useRef<HTMLAudioElement | null>(null);

    const loadRandomAyah = useCallback(async () => {
        setIsLoading(true);
        setAudioUrl(null);
        setAyahTitle('جاري التحميل...');
        setAyahText('');
        try {
            const randomAyahNumber = Math.floor(Math.random() * 6236) + 1;
            const response = await fetch(`https://api.alquran.cloud/v1/ayah/${randomAyahNumber}/ar.alafasy`);
            const data = await response.json();
            if (data.code === 200 && data.data) {
                const ayah = data.data;
                setAyahTitle(`سورة ${ayah.surah.name.replace('سُورَةُ ', '')} - آية ${ayah.numberInSurah}`);
                setAyahText(ayah.text);
                setAudioUrl(ayah.audio);
            } else {
                setAyahTitle('فشل التحميل');
            }
        } catch (error) {
            setAyahTitle('تعذر الاتصال');
        } finally {
            setIsLoading(false);
        }
    }, []);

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
            
            {/* Standalone Minimalist Player */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -50 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -50 }}
                        className="fixed top-16 left-4 right-4 z-[120] font-sans rtl pointer-events-auto"
                    >
                        <div className="bg-[#111]/90  border border-[var(--card-border)] shadow-[0_20px_40px_rgba(0,0,0,0.5)] rounded-3xl p-4 flex flex-col items-center">
                            <div className="flex justify-between items-center w-full mb-3 px-2">
                                <div className="flex items-center gap-2 text-[var(--theme-accent)]">
                                    {isPlaying ? <AudioLines className="w-4 h-4 animate-pulse" /> : <Volume2 className="w-4 h-4 opacity-50" />}
                                    <span className="text-xs font-bold tracking-widest uppercase">{ayahTitle}</span>
                                </div>
                                <button onClick={onClose} className="text-[var(--card-text-muted)] hover:text-white transition-colors bg-[var(--card-bg)] rounded-full p-2">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                            
                            <p className="text-lg font-amiri font-bold text-white text-center leading-loose mb-5 px-4 min-h-[4rem] flex justify-center items-center">
                                {ayahText || '...'}
                            </p>
                            
                            <div className="flex items-center justify-center gap-6 pb-2 w-full">
                                <button 
                                    onClick={loadRandomAyah} 
                                    disabled={isLoading}
                                    className="p-3 text-[var(--card-text-muted)] hover:text-white transition-colors disabled:opacity-50"
                                >
                                    <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
                                </button>
                                
                                <button 
                                    onClick={handlePlayPause}
                                    className="w-14 h-14 rounded-full bg-gradient-to-br from-[var(--theme-accent)] to-[var(--theme-accent)]/80 text-black flex items-center justify-center shadow-[0_0_20px_var(--theme-accent-glow)] transform transition active:scale-95 hover:scale-105"
                                >
                                    {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-1" />}
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};
