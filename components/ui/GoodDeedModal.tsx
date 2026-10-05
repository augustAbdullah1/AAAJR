import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, X, Gift, BookOpen, Heart, Sparkles, Check, Copy } from 'lucide-react';
import { GOOD_DEEDS } from '../../constants/goodDeeds';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { triggerHaptic } from '../../utils/haptics';
import { M3_SPRINGS } from '../../utils/m3Motion';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  settings: any;
}

export const GoodDeedModal: React.FC<Props> = ({ isOpen, onClose, settings }) => {
    useBodyScrollLock(isOpen);
    const isEnglish = settings?.language === 'en';
    const [randomDeed, setRandomDeed] = useState<{ id: number; title: string; description: string; evidence: string } | null>(null);
    const [isAnimating, setIsAnimating] = useState(false);
    const [copied, setCopied] = useState(false);

    const loadRandomDeed = () => {
        triggerHaptic('light');
        setIsAnimating(true);
        
        if (GOOD_DEEDS.length > 0) {
            let randomIndex;
            do {
                randomIndex = Math.floor(Math.random() * GOOD_DEEDS.length);
            } while (GOOD_DEEDS.length > 1 && randomDeed && GOOD_DEEDS[randomIndex].id === randomDeed.id);
            
            setTimeout(() => {
                setRandomDeed(GOOD_DEEDS[randomIndex]);
                setIsAnimating(false);
            }, 250);
        } else {
            setIsAnimating(false);
        }
    };

    const handleCopy = () => {
        if (!randomDeed) return;
        triggerHaptic('light');
        navigator.clipboard.writeText(`« ${randomDeed.title} »\n${randomDeed.description}\n\nالدليل:\n${randomDeed.evidence}\n\nتطبيق أجر - دليلك الإيماني`);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    useEffect(() => {
        if (isOpen) {
            loadRandomDeed();
        }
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
                        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-500 via-emerald-500 to-teal-500 opacity-90 pointer-events-none" />

                        {/* Header */}
                        <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-slate-100 dark:border-white/[0.06]">
                            <div className="flex items-center gap-2.5">
                                <div className="w-10 h-10 rounded-[14px] bg-amber-500/10 dark:bg-amber-400/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shadow-2xs">
                                    <Gift className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white leading-tight">
                                        {isEnglish ? 'Door to Goodness' : 'باب خير وعمل صالح'}
                                    </h3>
                                    <span className="text-[10.5px] font-bold text-slate-500 dark:text-slate-400 block mt-0.5">
                                        {isEnglish ? 'Earn multiplied rewards today' : 'أجر متضاعف وسنة مباركة'}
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

                        {/* Deed Content Surface */}
                        <div className="space-y-3 mb-4">
                            {isAnimating || !randomDeed ? (
                                <div className="p-8 text-center flex items-center justify-center gap-2 text-slate-400 text-xs font-bold">
                                    <RefreshCw className="w-4 h-4 animate-spin text-amber-500" />
                                    <span>{isEnglish ? 'Suggesting deed...' : 'جاري اقتراح عمل صالح...'}</span>
                                </div>
                            ) : (
                                <>
                                    <div className="p-4 rounded-[20px] bg-slate-50/80 dark:bg-white/[0.03] border border-slate-200/60 dark:border-white/[0.05]">
                                        <h4 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-1.5 flex items-center gap-1.5">
                                            <Sparkles className="w-4 h-4 text-amber-500" />
                                            <span>{randomDeed.title}</span>
                                        </h4>
                                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                                            {randomDeed.description}
                                        </p>
                                    </div>

                                    <div className="p-3.5 rounded-[18px] bg-amber-500/10 dark:bg-amber-400/10 border border-amber-500/20 text-slate-800 dark:text-slate-200">
                                        <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-amber-700 dark:text-amber-400 mb-1">
                                            <BookOpen className="w-3.5 h-3.5" />
                                            <span>{isEnglish ? 'Prophetic Evidence:' : 'الدليل والفضل من السنة:'}</span>
                                        </div>
                                        <p className="text-xs font-amiri font-bold text-amber-950 dark:text-amber-200 leading-relaxed">
                                            « {randomDeed.evidence} »
                                        </p>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2">
                            <button 
                                type="button"
                                onClick={loadRandomDeed} 
                                disabled={isAnimating}
                                className="flex-1 h-11 px-3 rounded-full bg-amber-600 hover:bg-amber-500 dark:bg-amber-500 dark:hover:bg-amber-400 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95 disabled:opacity-50 shadow-2xs"
                            >
                                <RefreshCw className={`w-3.5 h-3.5 ${isAnimating ? 'animate-spin' : ''}`} />
                                <span>{isEnglish ? 'Another Good Deed' : 'عمل صالح آخر'}</span>
                            </button>

                            <button 
                                type="button"
                                onClick={handleCopy}
                                className="h-11 px-4 rounded-full bg-slate-100 dark:bg-white/[0.07] hover:bg-slate-200 dark:hover:bg-white/[0.12] text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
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

export default GoodDeedModal;
