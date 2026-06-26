
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, ChevronLeft, Share2, Play, Pause, RotateCcw, Quote } from 'lucide-react';
import type { Dua } from '../../types';
import { toArabicNumerals } from '../../translations';

interface DhikrStackProps {
    items: Dua[];
    onComplete: () => void;
    onShare?: (text: string, category: string) => void;
    onTasbihAdd?: (count: number) => void;
}

const DhikrStack: React.FC<DhikrStackProps> = ({ items, onComplete, onShare, onTasbihAdd }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [count, setCount] = useState(0);
    const [isFinished, setIsFinished] = useState(false);

    const currentItem = items[currentIndex];
    const target = currentItem?.repeat || 1;

    useEffect(() => {
        setCount(0);
    }, [currentIndex]);

    const handleTap = () => {
        if (target > 1) {
            if (count + 1 >= target) {
                if (onTasbihAdd) onTasbihAdd(1);
                nextCard();
            } else {
                setCount(count + 1);
                if (onTasbihAdd) onTasbihAdd(1);
            }
        } else {
            nextCard();
        }
        
        // Haptic feedback
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }
    };

    const nextCard = () => {
        if (currentIndex + 1 < items.length) {
            setCurrentIndex(currentIndex + 1);
        } else {
            setIsFinished(true);
        }
    };

    const prevCard = () => {
        if (currentIndex > 0) {
            setCurrentIndex(currentIndex - 1);
        }
    };

    if (isFinished) {
        return (
            <motion.div 
                initial={{ opacity: 0, scale: 0.9, filter: 'blur(30px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                className="absolute inset-0 z-50 flex flex-col items-center justify-center text-center p-8 bg-black overflow-hidden"
            >
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay pointer-events-none" />
                <div className="absolute inset-x-0 -top-40 h-[500px] bg-[var(--theme-accent)]/20 blur-[150px] rounded-full pointer-events-none" />
                
                <motion.div
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", bounce: 0.6, duration: 1.2 }}
                    className="relative"
                >
                    <div className="absolute inset-0 bg-[var(--theme-accent)] blur-[50px] opacity-30 rounded-full animate-pulse" />
                    <CheckCircle2 className="w-32 h-32 text-[var(--theme-accent)] mb-8 relative z-10 drop-shadow-[0_0_20px_var(--theme-accent-glow)]" strokeWidth={1} />
                </motion.div>
                
                <motion.h2 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-white/50 mb-4 font-amiri tracking-tight"
                >
                    تقبل الله طاعتكم
                </motion.h2>
                
                <motion.p 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="text-[var(--card-text-muted)] mb-16 text-lg font-bold"
                >
                    لقد أتممت قراءة الأذكار بنجاح. جعله الله في ميزان حسناتك.
                </motion.p>
                
                <motion.button 
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ delay: 0.5, type: "spring", stiffness: 400 }}
                    onClick={onComplete} 
                    className="px-14 py-5 bg-gradient-to-r from-[var(--theme-accent)] to-[#4ade80] text-black rounded-3xl font-black uppercase tracking-widest shadow-[0_0_40px_rgba(74,222,128,0.3)] transition-all text-sm flex items-center gap-3 relative overflow-hidden group"
                >
                    <div className="absolute inset-0 bg-[var(--card-bg)] -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out skew-x-12" />
                    <span className="relative z-10">العودة للقائمة</span>
                </motion.button>
            </motion.div>
        );
    }

    const progressPercentage = ((currentIndex) / items.length) * 100;

    return (
        <div className="absolute inset-0 z-50 bg-[#000] flex flex-col font-sans overflow-hidden">
            <div className="absolute inset-x-0 -top-40 h-[400px] bg-gradient-to-b from-white/5 to-transparent blur-[80px] pointer-events-none" />

            {/* Header */}
            <div className="flex items-center justify-between p-6 pt-12 relative z-10">
                <button 
                    onClick={onComplete}
                    className="w-12 h-12 rounded-full bg-[var(--card-bg)]  border border-[var(--card-border)] flex items-center justify-center text-[var(--card-text-muted)] hover:bg-[var(--card-bg)] hover:text-white hover:scale-105 active:scale-95 transition-all shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
                >
                    <ChevronLeft className="w-6 h-6" />
                </button>
                <div className="flex items-center gap-2 bg-[var(--card-bg)] px-4 py-2 rounded-full  border border-[var(--card-border)] shadow-inner">
                    <span className="text-xs font-black text-[var(--card-text-muted)] tracking-[0.2em]">{toArabicNumerals(currentIndex + 1)} <span className="text-[var(--card-text-muted)] mx-1">/</span> {toArabicNumerals(items.length)}</span>
                </div>
                <div className="w-12 h-12 flex items-center justify-center">
                    {onShare && (
                        <button 
                            onClick={() => onShare(currentItem.ARABIC_TEXT, "ذكر")}
                            className="w-12 h-12 rounded-full bg-[var(--card-bg)]  border border-[var(--card-border)] flex items-center justify-center text-[var(--card-text-muted)] hover:bg-[var(--card-bg)] hover:text-white hover:scale-105 active:scale-95 transition-all shadow-[0_10px_30px_rgba(0,0,0,0.5)]"
                        >
                            <Share2 className="w-5 h-5" />
                        </button>
                    )}
                </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full px-8 mb-4">
                <div className="h-1 w-full bg-[var(--card-bg)] rounded-full overflow-hidden border border-[var(--card-border)] shadow-inner">
                    <motion.div 
                        className="h-full bg-gradient-to-r from-white/10 via-[var(--theme-accent)] to-white pointer-events-none relative"
                        initial={{ width: 0 }}
                        animate={{ width: `${progressPercentage}%` }}
                        transition={{ duration: 0.5, ease: "easeInOut" }}
                    >
                        <div className="absolute top-0 right-0 w-10 h-full bg-white blur-sm opacity-50" />
                    </motion.div>
                </div>
            </div>

            {/* Card Content */}
            <div className="flex-1 relative px-6 pb-40 flex flex-col items-center justify-center">
                <AnimatePresence mode="popLayout">
                    <motion.div
                        key={currentItem.ID}
                        initial={{ opacity: 0, y: 50, scale: 0.9, rotateX: 10 }}
                        animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
                        exit={{ opacity: 0, y: -50, scale: 0.9, rotateX: -10, filter: 'blur(10px)' }}
                        transition={{ type: "spring", stiffness: 200, damping: 25 }}
                        className="w-full max-w-lg bg-gray-50 dark:bg-zinc-900 shadow-[0_40px_100px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(255,255,255,0.1)]  border border-black/5 dark:border-[var(--card-border)] rounded-3xl p-10 md:p-12 flex flex-col items-center justify-center text-center relative overflow-hidden min-h-[480px]"
                        style={{ perspective: 1000 }}
                    >
                        {/* Shimmer Effect */}
                        <div className="absolute inset-0 bg-gradient-to-tr from-white/5 via-transparent to-transparent opacity-50 pointer-events-none" />
                        
                        <div className="flex-1 flex flex-col items-center justify-center w-full z-10 pb-4">
                            <p className="text-4xl md:text-5xl font-black text-white font-amiri leading-[1.9] mb-8 drop-shadow-lg text-pretty">
                                {currentItem.ARABIC_TEXT}
                            </p>
                            {currentItem.TRANSLATED_TEXT && (
                                <div className="mt-4 pt-8 border-t border-[var(--card-border)] w-full relative">
                                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-black px-4 text-[var(--card-text-muted)]">
                                        <Quote className="w-4 h-4 rotate-180" />
                                    </div>
                                    <p className="text-sm text-[var(--card-text-muted)] font-bold leading-loose text-balance">
                                        {currentItem.TRANSLATED_TEXT}
                                    </p>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Interaction Area (Counter / Next) */}
            <div className="absolute bottom-0 left-0 w-full p-8 md:p-12 flex justify-center items-end pointer-events-none bg-gradient-to-t from-black via-black/80 to-transparent pt-32">
                <div className="pointer-events-auto flex items-center gap-8 bg-[#111]/80  p-3 pl-8 border border-[var(--card-border)] rounded-full shadow-[0_20px_60px_rgba(0,0,0,0.5)]">
                    {currentIndex > 0 && (
                        <motion.button 
                            whileHover={{ scale: 1.1, rotate: -15 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={prevCard}
                            className="w-12 h-12 rounded-full flex items-center justify-center text-[var(--card-text-muted)] hover:text-white transition-all mr-2"
                        >
                            <RotateCcw className="w-6 h-6" />
                        </motion.button>
                    )}

                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleTap}
                        className={`relative flex items-center justify-center rounded-full shadow-2xl transition-all duration-500 overflow-hidden group border border-[var(--card-border)] ${
                            target > 1 
                                ? 'w-28 h-28 bg-[#1a1a1a] text-white shadow-[0_0_30px_rgba(0,0,0,0.8)]' 
                                : 'w-24 h-24 bg-white text-black hover:bg-gray-100 shadow-[0_0_30px_rgba(255,255,255,0.2)]'
                        }`}
                    >
                        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay pointer-events-none" />
                        <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        
                        {target > 1 ? (
                            <div className="flex flex-col items-center relative z-10">
                                <span className="text-5xl font-black font-mono tracking-tighter bg-clip-text text-transparent bg-gradient-to-b from-white to-white/50">{toArabicNumerals(target - count)}</span>
                                <span className="text-[9px] font-black text-[var(--theme-accent)] uppercase tracking-[0.3em] mt-1">متبقي</span>
                            </div>
                        ) : (
                            <span className="text-lg font-black uppercase tracking-widest relative z-10 flex flex-col items-center gap-1">
                                <span>التالي</span>
                                <ChevronLeft className="w-5 h-5 opacity-50" />
                            </span>
                        )}
                        
                        {/* Circular Progress for Counter */}
                        {target > 1 && (
                            <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none drop-shadow-[0_0_10px_var(--theme-accent-glow)]" viewBox="0 0 100 100">
                                <circle 
                                    cx="50" cy="50" r="48" 
                                    fill="none" 
                                    stroke="rgba(255,255,255,0.05)" 
                                    strokeWidth="2" 
                                />
                                <motion.circle 
                                    cx="50" cy="50" r="48" 
                                    fill="none" 
                                    stroke="var(--theme-accent)" 
                                    strokeWidth="4"
                                    strokeDasharray="301.59"
                                    initial={{ strokeDashoffset: 301.59 }}
                                    animate={{ strokeDashoffset: 301.59 - (301.59 * (count / target)) }}
                                    transition={{ duration: 0.6, ease: "easeOut" }}
                                    strokeLinecap="round"
                                />
                            </svg>
                        )}
                    </motion.button>
                </div>
            </div>
        </div>
    );
};

export default DhikrStack;
