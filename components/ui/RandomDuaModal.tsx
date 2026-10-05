import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, X, HandHeart, Volume2, Pause, Copy, Check, Sparkles } from 'lucide-react';
import { DUAS_DATA } from '../../constants/duasData';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { triggerHaptic } from '../../utils/haptics';
import { M3_SPRINGS } from '../../utils/m3Motion';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  settings: any;
}

export const RandomDuaModal: React.FC<Props> = ({ isOpen, onClose, settings }) => {
    useBodyScrollLock(isOpen);
    const isEnglish = settings?.language === 'en';
    const [randomDua, setRandomDua] = useState<{ id: number; text: string; source: string; categoryTitle: string } | null>(null);
    const [isAnimating, setIsAnimating] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [copied, setCopied] = useState(false);

    const loadRandomDua = () => {
        triggerHaptic('light');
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
                    source: dua.TRANSLATED_TEXT || 'حصن المسلم',
                    categoryTitle: category.TITLE
                });
            });
        });

        if (allDuas.length > 0) {
            const randomIndex = Math.floor(Math.random() * allDuas.length);
            setTimeout(() => {
                setRandomDua(allDuas[randomIndex]);
                setIsAnimating(false);
            }, 250);
        } else {
            setIsAnimating(false);
        }
    };

    const handleCopy = () => {
        if (!randomDua) return;
        triggerHaptic('light');
        navigator.clipboard.writeText(`« ${randomDua.text} »\n[${randomDua.categoryTitle} - ${randomDua.source}]\n\nتطبيق أجر - دليلك الإيماني`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handlePlayPause = () => {
        if (!randomDua) return;
        triggerHaptic('light');

        if (isPlaying) {
            window.speechSynthesis.pause();
            setIsPlaying(false);
        } else if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
            setIsPlaying(true);
        } else {
            const utterance = new SpeechSynthesisUtterance(randomDua.text);
            utterance.lang = 'ar-SA';
            utterance.rate = 0.85;
            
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
        };
    }, [isOpen]);

    if (!isOpen) return null;

    return (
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
                        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 opacity-90 pointer-events-none" />

                        {/* Header */}
                        <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-slate-100 dark:border-white/[0.06]">
                            <div className="flex items-center gap-2.5">
                                <div className="w-10 h-10 rounded-[14px] bg-rose-500/10 dark:bg-rose-400/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shadow-2xs">
                                    <HandHeart className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white leading-tight">
                                        {isEnglish ? 'Supplication (Dua)' : 'دعاء مستجاب'}
                                    </h3>
                                    <span className="text-[10.5px] font-bold text-slate-500 dark:text-slate-400 block mt-0.5">
                                        {randomDua?.categoryTitle || (isEnglish ? 'From Fortress of the Muslim' : 'من حصن المسلم')}
                                    </span>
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

                        {/* Dua Text Surface */}
                        <div className="p-4 sm:p-5 rounded-[22px] bg-slate-50/80 dark:bg-white/[0.03] border border-slate-200/60 dark:border-white/[0.05] text-center mb-4 min-h-[110px] max-h-[42vh] overflow-y-auto flex items-center justify-center">
                            {isAnimating || !randomDua ? (
                                <div className="flex items-center gap-2 text-slate-400 text-xs font-bold">
                                    <RefreshCw className="w-4 h-4 animate-spin text-rose-500" />
                                    <span>{isEnglish ? 'Selecting dua...' : 'جاري اختيار الدعاء...'}</span>
                                </div>
                            ) : (
                                <p className="text-base sm:text-lg font-bold font-amiri leading-loose text-slate-900 dark:text-slate-100">
                                    « {randomDua.text} »
                                </p>
                            )}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center justify-between gap-2">
                            <button 
                                type="button"
                                onClick={loadRandomDua} 
                                disabled={isAnimating}
                                className="flex-1 h-11 px-3 rounded-full bg-rose-600 hover:bg-rose-500 dark:bg-rose-500 dark:hover:bg-rose-400 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95 disabled:opacity-50 shadow-2xs"
                            >
                                <RefreshCw className={`w-3.5 h-3.5 ${isAnimating ? 'animate-spin' : ''}`} />
                                <span>{isEnglish ? 'Another Dua' : 'دعاء آخر'}</span>
                            </button>

                            <button 
                                type="button"
                                onClick={handlePlayPause}
                                className="h-11 px-3.5 rounded-full bg-slate-100 dark:bg-white/[0.07] hover:bg-slate-200 dark:hover:bg-white/[0.12] text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
                                title="استماع"
                            >
                                {isPlaying ? <Pause className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4" />}
                                <span>{isPlaying ? (isEnglish ? 'Pause' : 'إيقاف') : (isEnglish ? 'Listen' : 'استماع')}</span>
                            </button>

                            <button 
                                type="button"
                                onClick={handleCopy}
                                className="h-11 px-3.5 rounded-full bg-slate-100 dark:bg-white/[0.07] hover:bg-slate-200 dark:hover:bg-white/[0.12] text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
                                title="نسخ"
                            >
                                {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                                <span>{copied ? (isEnglish ? 'Copied' : 'تم النسخ') : (isEnglish ? 'Copy' : 'نسخ')}</span>
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default RandomDuaModal;
