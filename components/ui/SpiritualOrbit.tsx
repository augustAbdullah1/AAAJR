import React from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, BookOpen, Star } from 'lucide-react';

interface SpiritualOrbitProps {
    dhikrProgress: number;
    quranProgress: number;
}

const SpiritualOrbit: React.FC<SpiritualOrbitProps> = ({ dhikrProgress, quranProgress }) => {
    const { t } = useTranslation();
    
    const radius = 120;
    const circumference = 2 * Math.PI * radius;
    const dhikrStrokeDashoffset = circumference - (dhikrProgress / 100) * circumference;
    const quranStrokeDashoffset = circumference - (quranProgress / 100) * circumference;

    return (
        <div className="relative w-full flex justify-center items-center py-8">
            <div className="relative w-[300px] h-[300px] flex justify-center items-center">
                {/* Background Glow */}
                <div className="absolute inset-0 rounded-full bg-[var(--theme-accent)]/10 blur-3xl animate-pulse"></div>
                
                {/* SVG Orbits */}
                <svg className="absolute inset-0 w-full h-full -rotate-90 drop-shadow-2xl" viewBox="0 0 300 300">
                    {/* Dhikr Orbit Background */}
                    <circle 
                        cx="150" cy="150" r={radius} 
                        fill="none" 
                        stroke="var(--theme-secondary)" 
                        strokeWidth="12" 
                        strokeOpacity="0.2"
                        strokeLinecap="round"
                    />
                    {/* Dhikr Orbit Progress */}
                    <motion.circle 
                        cx="150" cy="150" r={radius} 
                        fill="none" 
                        stroke="var(--theme-accent)" 
                        strokeWidth="12" 
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        initial={{ strokeDashoffset: circumference }}
                        animate={{ strokeDashoffset: dhikrStrokeDashoffset }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        className="drop-shadow-[0_0_15px_var(--theme-accent)]"
                    />
                    
                    {/* Quran Orbit Background */}
                    <circle 
                        cx="150" cy="150" r={radius - 24} 
                        fill="none" 
                        stroke="var(--theme-secondary)" 
                        strokeWidth="12" 
                        strokeOpacity="0.2"
                        strokeLinecap="round"
                    />
                    {/* Quran Orbit Progress */}
                    <motion.circle 
                        cx="150" cy="150" r={radius - 24} 
                        fill="none" 
                        stroke="url(#quranGradient)" 
                        strokeWidth="12" 
                        strokeLinecap="round"
                        strokeDasharray={2 * Math.PI * (radius - 24)}
                        initial={{ strokeDashoffset: 2 * Math.PI * (radius - 24) }}
                        animate={{ strokeDashoffset: 2 * Math.PI * (radius - 24) - (quranProgress / 100) * (2 * Math.PI * (radius - 24)) }}
                        transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
                        className="drop-shadow-[0_0_15px_rgba(250,204,21,0.5)]"
                    />
                    
                    <defs>
                        <linearGradient id="quranGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#facc15" />
                            <stop offset="100%" stopColor="#fbbf24" />
                        </linearGradient>
                    </defs>
                </svg>

                {/* Center Content */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center z-10">
                    <motion.div 
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.5, type: "spring" }}
                        className="w-20 h-20 rounded-full bg-gradient-to-tr from-[var(--theme-accent)] to-[var(--theme-secondary)] flex items-center justify-center shadow-[0_0_30px_var(--theme-accent-glow)] mb-2"
                    >
                        <Star className="w-10 h-10 text-white fill-white/20" />
                    </motion.div>
                    <h3 className="text-xl font-bold text-white tracking-wide">
                        {t('daily_progress') || 'إنجاز اليوم'}
                    </h3>
                </div>

                {/* Floating Labels */}
                <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1 }}
                    className="absolute -left-4 top-1/4 bg-[var(--card-bg)]  px-3 py-1.5 rounded-3xl border-none flex items-center gap-2 shadow-[0_15px_35px_-5px_rgba(0,0,0,0.6),inset_0_1px_3px_rgba(255,255,255,0.03)]"
                >
                    <CheckCircle2 className="w-4 h-4 text-[var(--theme-accent)]" />
                    <span className="text-xs font-medium text-[var(--card-text-muted)]">{dhikrProgress}% {t('dhikr') || 'ذكر'}</span>
                </motion.div>

                <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1.2 }}
                    className="absolute -right-4 bottom-1/4 bg-[var(--card-bg)]  px-3 py-1.5 rounded-3xl border-none flex items-center gap-2 shadow-[0_15px_35px_-5px_rgba(0,0,0,0.6),inset_0_1px_3px_rgba(255,255,255,0.03)]"
                >
                    <BookOpen className="w-4 h-4 text-yellow-400" />
                    <span className="text-xs font-medium text-[var(--card-text-muted)]">{quranProgress}% {t('quran') || 'قرآن'}</span>
                </motion.div>
            </div>
        </div>
    );
};

export default SpiritualOrbit;
