import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, X, HandHeart, Volume2, Pause } from 'lucide-react';
import { DUAS_DATA } from '../../constants/duasData';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  settings: any;
}

export const RandomDuaModal: React.FC<Props> = ({ isOpen, onClose, settings }) => {
    const [randomDua, setRandomDua] = useState<{ id: number; text: string; source: string; categoryTitle: string } | null>(null);
    const [isAnimating, setIsAnimating] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);

    const loadRandomDua = () => {
        setIsAnimating(true);
        window.speechSynthesis.cancel();
        setIsPlaying(false);
        
        // Flatten all duas from DUAS_DATA
        const allDuas: { id: number; text: string; source: string; categoryTitle: string }[] = [];
        DUAS_DATA.forEach(category => {
            category.duas.forEach(dua => {
                allDuas.push({
                    id: dua.ID,
                    text: dua.ARABIC_TEXT,
                    source: dua.TRANSLATED_TEXT || 'دعاء',
                    categoryTitle: category.TITLE
                });
            });
        });

        if (allDuas.length > 0) {
            const randomIndex = Math.floor(Math.random() * allDuas.length);
            setTimeout(() => {
                setRandomDua(allDuas[randomIndex]);
                setIsAnimating(false);
            }, 300);
        } else {
            setIsAnimating(false);
        }
    };

    const handlePlayPause = () => {
        if (!randomDua) return;

        if (isPlaying) {
            window.speechSynthesis.pause();
            setIsPlaying(false);
        } else if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
            setIsPlaying(true);
        } else {
            const utterance = new SpeechSynthesisUtterance(randomDua.text);
            utterance.lang = 'ar-SA';
            utterance.rate = 0.8; // slightly slower for reverence
            
            utterance.onend = () => setIsPlaying(false);
            utterance.onerror = () => setIsPlaying(false);

            window.speechSynthesis.speak(utterance);
            setIsPlaying(true);
        }
    };

    useEffect(() => {
        if (isOpen) {
            loadRandomDua();
        } else {
            window.speechSynthesis.cancel();
            setIsPlaying(false);
        }
        
        return () => {
            window.speechSynthesis.cancel();
        }
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            {randomDua && (
                <motion.div
                    initial={{ opacity: 0, y: -50 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -50 }}
                    className="fixed top-1/2 left-4 right-4 -translate-y-1/2 z-[120] font-sans rtl pointer-events-auto flex justify-center"
                >
                    <div className="w-full max-w-md bg-[#111]/90  border border-[var(--card-border)] shadow-[0_20px_40px_rgba(0,0,0,0.8)] rounded-3xl p-6 flex flex-col items-center overflow-hidden relative">
                        {/* Background glow */}
                        <div className="absolute top-[-20%] left-[-10%] w-32 h-32 rounded-full bg-[var(--theme-accent)]/20 blur-[60px]" />
                        
                        <div className="flex justify-between items-center w-full mb-6 z-10">
                            <div className="flex items-center gap-2 text-[var(--theme-accent)]">
                                <HandHeart className="w-5 h-5" />
                                <span className="text-xs font-bold tracking-widest uppercase">{randomDua.categoryTitle}</span>
                            </div>
                            <button onClick={onClose} className="text-[var(--card-text-muted)] hover:text-white transition-colors bg-[var(--card-bg)] rounded-full p-2">
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        
                        <motion.div 
                            key={randomDua.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="flex flex-col items-center z-10 w-full"
                        >
                            <p className="text-2xl font-amiri font-bold text-white text-center leading-loose mb-4 min-h-[6rem] flex justify-center items-center drop-shadow-md">
                                {randomDua.text}
                            </p>
                            
                            <p className="text-sm font-bold text-[var(--theme-accent)]/80 mb-8 border border-[var(--theme-accent)]/20 bg-[var(--theme-accent)]/5 px-4 py-1.5 rounded-full">
                                {randomDua.source}
                            </p>
                        </motion.div>
                        
                        <div className="flex items-center justify-center gap-6 w-full z-10 pb-2">
                            <button 
                                onClick={loadRandomDua} 
                                disabled={isAnimating}
                                className="p-3 text-[var(--card-text-muted)] hover:text-white transition-colors disabled:opacity-50"
                            >
                                <RefreshCw className={`w-5 h-5 ${isAnimating ? 'animate-spin' : ''}`} />
                            </button>
                            
                            <button 
                                onClick={handlePlayPause}
                                className="w-14 h-14 rounded-full bg-gradient-to-br from-[var(--theme-accent)] to-[var(--theme-accent)]/80 text-black flex items-center justify-center shadow-[0_0_20px_var(--theme-accent-glow)] transform transition active:scale-95 hover:scale-105"
                            >
                                {isPlaying ? <Pause className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
                            </button>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
