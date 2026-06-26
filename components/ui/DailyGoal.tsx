import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Target, CheckCircle2, Circle } from 'lucide-react';
import TiltCard from './TiltCard';
import { toArabicNumerals } from '../../translations';

const goals = [
    { id: 1, text: 'قراءة سورة الكهف', type: 'quran' },
    { id: 2, text: 'صلاة الضحى', type: 'prayer' },
    { id: 3, text: 'الصدقة', type: 'deed' },
    { id: 4, text: 'الاستغفار 100 مرة', type: 'dhikr' },
];

const DailyGoal: React.FC = () => {
    const [completedGoals, setCompletedGoals] = useState<number[]>([]);

    const toggleGoal = (id: number) => {
        setCompletedGoals(prev => 
            prev.includes(id) ? prev.filter(gId => gId !== id) : [...prev, id]
        );
    };

    const progress = (completedGoals.length / goals.length) * 100;

    return (
        <TiltCard>
            <div className="relative overflow-hidden rounded-3xl p-4 bg-[var(--card-bg)] border border-black/5 dark:border-[var(--card-border)]  shadow-[0_40px_80px_-20px_rgba(0,0,0,0.4)] group">
                {/* Decorative Elements */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-rose-500/10 to-orange-500/10 rounded-full blur-[60px] -translate-y-1/2 translate-x-1/2 group-hover:opacity-100 opacity-50 transition-opacity duration-1000"></div>
                
                <div className="relative z-10">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-3xl bg-rose-500/10 flex items-center justify-center text-rose-400 border border-rose-500/20 shadow-[0_10px_30px_rgba(244,63,94,0.15)]">
                                <Target className="w-4.5 h-4.5" />
                            </div>
                            <div>
                                <h3 className="text-base font-black text-white tracking-tight">أهداف اليوم</h3>
                                <p className="text-[7px] text-[var(--card-text-muted)] uppercase tracking-[0.3em] font-black mt-0.5">DAILY STEPS</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="flex items-baseline justify-end">
                                <span className="text-2xl font-black text-white font-mono tracking-tighter leading-none">{toArabicNumerals(completedGoals.length)}</span>
                                <span className="text-xs text-rose-400 font-black ml-1">/{toArabicNumerals(goals.length)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Progress Bar - Luxury Style */}
                    <div className="h-1.5 w-full bg-[var(--card-bg)] rounded-full mb-6 overflow-hidden shadow-inner relative">
                        <motion.div 
                            className="h-full bg-gradient-to-r from-rose-500 via-orange-500 to-rose-500 bg-[size:200%_100%] rounded-full shadow-[0_0_20px_rgba(244,63,94,0.4)]"
                            initial={{ width: 0 }}
                            animate={{ 
                                width: `${progress}%`,
                                backgroundPosition: ['0% 50%', '100% 50%', '0% 50%']
                            }}
                            transition={{ 
                                width: { duration: 1, ease: [0.22, 1, 0.36, 1] },
                                backgroundPosition: { duration: 5, repeat: Infinity, ease: "linear" }
                            }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />
                    </div>

                    {/* Goals List */}
                    <div className="grid grid-cols-1 gap-4">
                        {goals.map((goal) => {
                            const isCompleted = completedGoals.includes(goal.id);
                            return (
                                <motion.button
                                    key={goal.id}
                                    onClick={() => toggleGoal(goal.id)}
                                    whileHover={{ scale: 1.02, backgroundColor: 'rgba(255, 255, 255, 0.06)' }}
                                    whileTap={{ scale: 0.98 }}
                                    className={`w-full flex items-center justify-between p-4 rounded-3xl border border-black/5 dark:border-[var(--card-border)] transition-all duration-700 ${
                                        isCompleted 
                                            ? 'bg-emerald-500/10 shadow-[0_15px_30px_rgba(16,185,129,0.1)] border-emerald-500/20' 
                                            : 'bg-[var(--card-bg)] hover:bg-[var(--card-bg)]'
                                    }`}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`w-8 h-8 rounded-3xl flex items-center justify-center transition-all duration-700 ${
                                            isCompleted ? 'bg-emerald-500/20 text-emerald-400' : 'bg-[var(--card-bg)] text-[var(--card-text-muted)]'
                                        }`}>
                                            {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
                                        </div>
                                        <span className={`text-sm font-black transition-all duration-700 ${isCompleted ? 'text-emerald-400/60 line-through translate-x-2' : 'text-[var(--card-text-muted)]'}`}>
                                            {goal.text}
                                        </span>
                                    </div>
                                    <div className={`text-[9px] font-black uppercase tracking-widest transition-all duration-700 ${isCompleted ? 'text-emerald-400 opacity-100' : 'text-[var(--card-text-muted)] opacity-0'}`}>
                                        DONE
                                    </div>
                                </motion.button>
                            );
                        })}
                    </div>
                </div>
            </div>
        </TiltCard>
    );
};

export default DailyGoal;
