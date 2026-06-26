import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Wind, Activity } from 'lucide-react';

interface BreathingDhikrProps {
    isOpen: boolean;
    onClose: () => void;
}

type Phase = 'inhale' | 'hold' | 'exhale';

const PHASES: Record<Phase, { duration: number; text: string; dhikr: string; scale: number; color: string; next: Phase }> = {
    inhale: { duration: 4000, text: 'شهيق', dhikr: 'سُبْحَانَ اللَّهِ', scale: 1.5, color: 'from-emerald-400 to-teal-500', next: 'hold' },
    hold: { duration: 4000, text: 'احتفاظ', dhikr: 'الْحَمْدُ لِلَّهِ', scale: 1.5, color: 'from-amber-400 to-orange-500', next: 'exhale' },
    exhale: { duration: 4000, text: 'زفير', dhikr: 'اللَّهُ أَكْبَرُ', scale: 1, color: 'from-sky-400 to-indigo-500', next: 'inhale' },
};

const BreathingDhikr: React.FC<BreathingDhikrProps> = ({ isOpen, onClose }) => {
    const [isActive, setIsActive] = useState(false);
    const [phase, setPhase] = useState<Phase>('inhale');
    const [cycleCount, setCycleCount] = useState(0);

    useEffect(() => {
        let timer: NodeJS.Timeout;
        if (isActive) {
            timer = setTimeout(() => {
                setPhase(current => {
                    const nextPhase = PHASES[current].next;
                    if (nextPhase === 'inhale') {
                        setCycleCount(c => c + 1);
                    }
                    return nextPhase;
                });
            }, PHASES[phase].duration);
        }
        return () => clearTimeout(timer);
    }, [isActive, phase]);

    // Cleanup on unmount or close
    useEffect(() => {
        if (!isOpen) {
            setIsActive(false);
            setPhase('inhale');
            setCycleCount(0);
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const currentPhase = PHASES[phase];

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                transition={{ duration: 0.5, ease: "easeInOut" }}
                className="fixed inset-0 z-[200] bg-black flex flex-col items-center justify-center overflow-hidden"
            >
                {/* Dynamic Aurora Background */}
                <motion.div 
                    animate={{ 
                        background: phase === 'inhale' ? 'radial-gradient(circle at 50% 50%, rgba(16, 185, 129, 0.3) 0%, transparent 70%)' : 
                                     phase === 'hold' ? 'radial-gradient(circle at 50% 50%, rgba(245, 158, 11, 0.3) 0%, transparent 70%)' : 
                                     'radial-gradient(circle at 50% 50%, rgba(14, 165, 233, 0.3) 0%, transparent 70%)' 
                    }}
                    transition={{ duration: 2 }}
                    className="absolute inset-0 transition-colors duration-1000"
                />

                {/* Particles/Stars */}
                <div className="absolute inset-0 opacity-40 pointer-events-none">
                    {[...Array(50)].map((_, i) => (
                        <motion.div
                            key={i}
                            className="absolute w-1 h-1 bg-white rounded-full"
                            style={{
                                left: `${Math.random() * 100}%`,
                                top: `${Math.random() * 100}%`,
                            }}
                            animate={{
                                y: [0, -30, 0],
                                opacity: [0.1, 0.8, 0.1],
                                scale: [1, 2, 1],
                            }}
                            transition={{
                                duration: 3 + Math.random() * 3,
                                repeat: Infinity,
                                delay: Math.random() * 2,
                            }}
                        />
                    ))}
                </div>

                {/* Header */}
                <div className="absolute top-12 left-6 right-6 flex justify-between items-center z-10">
                    <button 
                        onClick={onClose}
                        className="w-12 h-12 rounded-full bg-[var(--card-bg)] flex items-center justify-center text-[var(--card-text-muted)] hover:bg-[var(--card-bg)] hover:text-white transition-all  border border-[var(--card-border)] shadow-lg"
                    >
                        <X className="w-6 h-6" />
                    </button>
                    <div className="text-center">
                        <h2 className="text-xl font-black text-white tracking-widest drop-shadow-md">لحظات السكينة</h2>
                        <p className="text-sm text-[var(--card-text-muted)] font-medium">تأمل وذكر لتهدئة النفس</p>
                    </div>
                    <div className="w-12 h-12 flex items-center justify-center">
                        <div className="px-4 py-2 rounded-full bg-[var(--card-bg)] text-sm font-bold text-[var(--card-text-muted)] border border-[var(--card-border)] shadow-lg ">
                            {cycleCount}
                        </div>
                    </div>
                </div>

                {/* Main Breathing Circle */}
                <div className="relative w-full max-w-md aspect-square flex items-center justify-center z-10">
                    {/* Outer Glow Rings */}
                    <motion.div
                        animate={{ 
                            scale: isActive ? currentPhase.scale * 1.2 : 1,
                            opacity: isActive ? (phase === 'hold' ? 0.4 : 0.2) : 0.1
                        }}
                        transition={{ duration: currentPhase.duration / 1000, ease: "easeInOut" }}
                        className={`absolute inset-10 rounded-full bg-gradient-to-br ${currentPhase.color} blur-3xl`}
                    />
                    <motion.div
                        animate={{ 
                            scale: isActive ? currentPhase.scale * 1.1 : 1,
                            opacity: isActive ? (phase === 'hold' ? 0.6 : 0.4) : 0.2
                        }}
                        transition={{ duration: currentPhase.duration / 1000, ease: "easeInOut" }}
                        className={`absolute inset-20 rounded-full border-2 border-[var(--card-border)]`}
                    />
                    
                    {/* Inner Circle */}
                    <motion.div
                        animate={{ 
                            scale: isActive ? currentPhase.scale : 1,
                        }}
                        transition={{ duration: currentPhase.duration / 1000, ease: "easeInOut" }}
                        className={`relative w-48 h-48 md:w-64 md:h-64 rounded-full bg-gradient-to-br ${currentPhase.color} shadow-[0_0_80px_rgba(0,0,0,0.5)] flex flex-col items-center justify-center border border-[var(--card-border)]  overflow-hidden`}
                    >
                        {/* Inner subtle pulse */}
                        <motion.div 
                            animate={{ scale: [1, 1.05, 1], opacity: [0.5, 0.8, 0.5] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className="absolute inset-0 bg-[var(--card-bg)] rounded-full"
                        />

                        <AnimatePresence mode="wait">
                            <motion.div
                                key={isActive ? phase : 'idle'}
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 1.2 }}
                                transition={{ duration: 0.5 }}
                                className="text-center relative z-10"
                            >
                                <h3 className="text-4xl md:text-5xl font-black text-white font-amiri drop-shadow-2xl mb-4">
                                    {isActive ? currentPhase.dhikr : 'ابدأ'}
                                </h3>
                                <p className="text-sm md:text-base font-bold text-[var(--card-text-muted)] uppercase tracking-[0.3em] drop-shadow-md">
                                    {isActive ? currentPhase.text : 'التنفس الواعي'}
                                </p>
                            </motion.div>
                        </AnimatePresence>
                    </motion.div>
                </div>

                {/* Controls */}
                <div className="absolute bottom-20 left-0 right-0 flex justify-center z-10">
                    <button
                        onClick={() => setIsActive(!isActive)}
                        className={`px-16 py-5 rounded-full font-black text-xl transition-all duration-300 shadow-[0_0_40px_rgba(255,255,255,0.2)] ${
                            isActive 
                                ? 'bg-[var(--card-bg)] text-white hover:bg-[var(--card-bg)] border border-[var(--card-border)] ' 
                                : 'bg-white text-black hover:scale-105 hover:shadow-[0_0_60px_rgba(255,255,255,0.4)]'
                        }`}
                    >
                        {isActive ? 'إيقاف' : 'ابدأ التأمل'}
                    </button>
                </div>
            </motion.div>
        </AnimatePresence>
    );
};

export default BreathingDhikr;
