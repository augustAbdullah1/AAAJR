import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Target, CheckCircle2, Play, Award, Sparkles } from 'lucide-react';
import { useNumberFormatter } from '../../translations';
import type { Settings } from '../../types';

const DailyQuranChallenge: React.FC<{ settings: Settings }> = ({ settings }) => {
    const formatNumber = useNumberFormatter(settings);
    const [progress, setProgress] = useState(65); // Example progress
    const [isCompleted, setIsCompleted] = useState(false);

    const handleComplete = () => {
        setProgress(100);
        setIsCompleted(true);
    };

    return (
        <div className="w-full my-10 relative overflow-hidden rounded-3xl bg-[var(--card-bg)]  border-none shadow-[0_40px_80px_-20px_rgba(0,0,0,0.4)] group">
            {/* Background Effects */}
            <div className="absolute inset-0 bg-gradient-to-br from-[var(--theme-accent)]/10 via-transparent to-transparent opacity-40" />
            <div className="absolute -top-32 -right-32 w-80 h-80 bg-[var(--theme-accent)]/15 rounded-full blur-[100px] group-hover:bg-[var(--theme-accent)]/25 transition-all duration-1000" />
            <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-indigo-500/10 rounded-full blur-[100px]" />

            <div className="relative z-10 p-10">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-10">
                    
                    {/* Header & Info */}
                    <div className="flex-1">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-14 h-14 rounded-3xl bg-[var(--theme-accent)]/10 border-none flex items-center justify-center text-[var(--theme-accent)] shadow-[0_15px_30px_var(--theme-accent-glow)] group-hover:scale-110 transition-transform duration-700">
                                <Target className="w-7 h-7" />
                            </div>
                            <div>
                                <h2 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
                                    تحدي اليوم
                                    {isCompleted && <Sparkles className="w-6 h-6 text-[var(--theme-accent)] animate-pulse" />}
                                </h2>
                                <p className="text-[11px] text-[var(--card-text-muted)] font-black uppercase tracking-[0.3em] mt-1.5">Daily Challenge</p>
                            </div>
                        </div>
                        
                        <h3 className="text-2xl font-amiri text-[var(--theme-accent)] mb-3 drop-shadow-md">قراءة سورة الملك</h3>
                        <p className="text-base text-[var(--card-text-muted)] leading-relaxed max-w-md font-medium">
                            "سورة تبارك هي المانعة من عذاب القبر". خصص 5 دقائق من وقتك لقراءتها قبل النوم.
                        </p>
                    </div>

                    {/* Progress & Action */}
                    <div className="w-full md:w-auto flex flex-col items-center gap-6 bg-[var(--card-bg)]  p-8 rounded-3xl border-none shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]">
                        {/* Circular Progress */}
                        <div className="relative w-28 h-28 flex items-center justify-center">
                            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                                <circle 
                                    cx="50" cy="50" r="45" 
                                    fill="none" 
                                    stroke="rgba(255,255,255,0.05)" 
                                    strokeWidth="8" 
                                />
                                <motion.circle 
                                    cx="50" cy="50" r="45" 
                                    fill="none" 
                                    stroke="var(--theme-accent)" 
                                    strokeWidth="8"
                                    strokeLinecap="round"
                                    initial={{ strokeDasharray: "0 283" }}
                                    animate={{ strokeDasharray: `${(progress / 100) * 283} 283` }}
                                    transition={{ duration: 1.5, ease: [0.23, 1, 0.32, 1] }}
                                    className="drop-shadow-[0_0_12px_var(--theme-accent-glow)]"
                                />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                {isCompleted ? (
                                    <Award className="w-10 h-10 text-[var(--theme-accent)] drop-shadow-[0_0_10px_var(--theme-accent-glow)]" />
                                ) : (
                                    <div className="flex flex-col items-center">
                                        <span className="text-2xl font-black text-white font-mono tabular-nums">{formatNumber(progress)}%</span>
                                        <span className="text-[9px] text-[var(--card-text-muted)] font-bold uppercase tracking-widest">التقدم</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Action Button */}
                        <motion.button
                            whileHover={{ scale: 1.05, y: -2 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleComplete}
                            disabled={isCompleted}
                            className={`w-full py-4 px-8 rounded-3xl font-black text-sm flex items-center justify-center gap-3 transition-all duration-500 ${
                                isCompleted 
                                ? 'bg-[var(--card-bg)] text-[var(--theme-accent)] border-none cursor-default opacity-80' 
                                : 'bg-gradient-to-r from-[var(--theme-accent)] to-indigo-500 text-white shadow-[0_15px_30px_var(--theme-accent-glow)] hover:shadow-[0_20px_40px_var(--theme-accent-glow)]'
                            }`}
                        >
                            {isCompleted ? (
                                <>
                                    <CheckCircle2 className="w-5 h-5" /> تم الإنجاز
                                </>
                            ) : (
                                <>
                                    <Play className="w-5 h-5 fill-current" /> ابدأ التحدي
                                </>
                            )}
                        </motion.button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DailyQuranChallenge;
