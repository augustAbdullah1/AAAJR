import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, X, Gift, BookOpen, Heart } from 'lucide-react';
import { GOOD_DEEDS } from '../../constants/goodDeeds';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  settings: any;
}

export const GoodDeedModal: React.FC<Props> = ({ isOpen, onClose, settings }) => {
    const [randomDeed, setRandomDeed] = useState<{ id: number; title: string; description: string; evidence: string } | null>(null);
    const [isAnimating, setIsAnimating] = useState(false);

    const loadRandomDeed = () => {
        setIsAnimating(true);
        
        if (GOOD_DEEDS.length > 0) {
            let randomIndex;
            // Prevent showing the same deed twice in a row if possible
            do {
                randomIndex = Math.floor(Math.random() * GOOD_DEEDS.length);
            } while (GOOD_DEEDS.length > 1 && randomDeed && GOOD_DEEDS[randomIndex].id === randomDeed.id);
            
            setTimeout(() => {
                setRandomDeed(GOOD_DEEDS[randomIndex]);
                setIsAnimating(false);
            }, 300); // Simulate brief loading effect
        } else {
            setIsAnimating(false);
        }
    };

    useEffect(() => {
        if (isOpen) {
            loadRandomDeed();
        }
    }, [isOpen]);

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            {randomDeed && (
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
                                <Gift className="w-5 h-5" />
                                <span className="text-xs font-bold tracking-widest uppercase">اقتراح عمل صالح</span>
                            </div>
                            <button onClick={onClose} className="text-[var(--card-text-muted)] hover:text-white transition-colors bg-[var(--card-bg)] rounded-full p-2">
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        
                        <motion.div 
                            key={randomDeed.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="flex flex-col items-center z-10 w-full"
                        >
                            <div className="flex items-center justify-center gap-3 w-full mb-3">
                                <h3 className="text-xl font-bold text-white text-center">
                                    {randomDeed.title}
                                </h3>
                                <Heart className="w-5 h-5 text-[var(--theme-accent)] animate-pulse" />
                            </div>
                            
                            <p className="text-base font-medium text-[var(--card-text-muted)] text-center leading-relaxed mb-6 min-h-[4rem] flex justify-center items-center drop-shadow-md bg-[var(--card-bg)] p-4 rounded-3xl w-full border border-[var(--card-border)]">
                                {randomDeed.description}
                            </p>
                            
                            <div className="w-full bg-[var(--theme-accent)]/10 border border-[var(--theme-accent)]/20 rounded-3xl p-4 mb-8">
                                <div className="flex items-start gap-2 mb-2 text-[var(--theme-accent)]">
                                    <BookOpen className="w-4 h-4 mt-0.5 shrink-0" />
                                    <span className="text-xs font-bold uppercase tracking-wider">الدليل من السنة</span>
                                </div>
                                <p className="text-sm font-amiri font-bold text-[var(--card-text-muted)] leading-loose">
                                    {randomDeed.evidence}
                                </p>
                            </div>
                        </motion.div>
                        
                        <div className="flex items-center justify-center gap-4 w-full z-10">
                            <button 
                                onClick={loadRandomDeed} 
                                disabled={isAnimating}
                                className="px-6 py-3 rounded-full bg-[var(--card-bg)] border border-[var(--card-border)] text-white flex items-center gap-2 shadow-lg hover:bg-[var(--card-bg)] transition-all font-bold text-sm active:scale-95 disabled:opacity-50"
                            >
                                <RefreshCw className={`w-4 h-4 ${isAnimating ? 'animate-spin' : ''}`} />
                                <span>اقتراح آخر</span>
                            </button>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
