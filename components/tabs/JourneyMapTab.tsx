import { UnifiedHeader } from '../ui/UnifiedHeader';
import React from 'react';
import BackButton from '../ui/BackButton';
import { motion } from 'framer-motion';
import { ChevronRight, Map, Star, Award, Target, Flag } from 'lucide-react';
import TreeOfDeeds from '../ui/TreeOfDeeds';
import ConstellationOfDeeds from '../ui/ConstellationOfDeeds';
import type { Profile } from '../../types';

interface JourneyMapTabProps {
    onBack: () => void;
    profile: Profile;
}

const JourneyMapTab: React.FC<JourneyMapTabProps> = ({ onBack, profile }) => {
    const totalCount = profile.totalCount || 0;

    const milestones = [
        { id: 1, title: 'البداية', desc: 'أول خطوة في رحلتك الروحية', icon: Flag, completed: true, color: 'text-emerald-400', bg: 'bg-emerald-400/20' },
        { id: 2, title: 'المواظب', desc: '١٠٠٠ تسبيحة', icon: Target, completed: totalCount >= 1000, color: 'text-sky-400', bg: 'bg-sky-400/20' },
        { id: 3, title: 'الذاكر', desc: '١٠,٠٠٠ تسبيحة', icon: Star, completed: totalCount >= 10000, color: 'text-amber-400', bg: 'bg-amber-400/20' },
        { id: 4, title: 'الخاتم', desc: '١٠٠,٠٠٠ تسبيحة', icon: Award, completed: totalCount >= 100000, color: 'text-purple-400', bg: 'bg-purple-400/20' },
    ];

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="flex flex-col h-full overflow-y-auto custom-scroll  custom-scroll pb-32 rtl"
        >
            

            <div className="p-6 space-y-8">
                {/* Constellation Section */}
                <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-6  flex flex-col items-center justify-center relative overflow-hidden">
                    <h2 className="text-xl font-black text-[var(--card-text)] mb-2 relative z-10">كوكبة الحسنات</h2>
                    <p className="text-sm text-[var(--card-text-muted)] mb-6 text-center relative z-10">كل تسبيحة تضيء نجمة في سمائك</p>
                    <ConstellationOfDeeds totalCount={totalCount} />
                </div>

                {/* Tree of Deeds Section */}
                <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-6  flex flex-col items-center justify-center relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-emerald-500/10 to-transparent opacity-50 pointer-events-none" />
                    <h2 className="text-xl font-black text-[var(--card-text)] mb-2 relative z-10">شجرة الأعمال</h2>
                    <p className="text-sm text-[var(--card-text-muted)] mb-6 text-center relative z-10">تنمو شجرتك مع كل تسبيحة وعمل صالح</p>
                    <TreeOfDeeds totalCount={totalCount} />
                </div>

                {/* Milestones Path */}
                <div className="relative">
                    {/* Path Line */}
                    <div className="absolute right-12 top-12 bottom-12 w-1 bg-[var(--card-bg)] rounded-full" />
                    <div className="absolute right-12 top-12 h-1/2 w-1 bg-gradient-to-b from-[var(--theme-accent)] to-transparent rounded-full" />

                    <div className="space-y-12">
                    {milestones.map((milestone, index) => (
                        <motion.div 
                            key={milestone.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="relative flex items-center gap-6"
                        >
                            {/* Milestone Node */}
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center z-10 shadow-xl ${milestone.completed ? 'bg-[var(--theme-accent)] text-black shadow-[0_0_20px_var(--theme-accent-glow)]' : 'bg-[var(--card-bg)] border-2 border-[var(--card-border)] text-[var(--card-text-muted)]'}`}>
                                <milestone.icon className="w-5 h-5" />
                            </div>

                            {/* Milestone Card */}
                            <div className={`flex-1 rounded-3xl p-6  border transition-all ${milestone.completed ? 'bg-[var(--card-bg)] border-[var(--card-border)]' : 'bg-[var(--card-bg)] border-[var(--card-border)] opacity-50'}`}>
                                <div className="flex items-center gap-3 mb-2">
                                    <div className={`w-8 h-8 rounded-3xl flex items-center justify-center ${milestone.bg} ${milestone.color}`}>
                                        <milestone.icon className="w-4 h-4" />
                                    </div>
                                    <h3 className="text-lg font-black text-[var(--card-text)]">{milestone.title}</h3>
                                </div>
                                <p className="text-sm text-[var(--card-text-muted)] font-medium">{milestone.desc}</p>
                                
                                {!milestone.completed && (
                                    <div className="mt-4 h-1.5 bg-[var(--card-bg)] rounded-full overflow-hidden">
                                        <motion.div 
                                            initial={{ width: 0 }}
                                            animate={{ width: `${Math.min(100, (totalCount / (milestone.id === 2 ? 1000 : milestone.id === 3 ? 10000 : 100000)) * 100)}%` }}
                                            transition={{ duration: 1, delay: index * 0.1 + 0.5 }}
                                            className="h-full bg-[var(--card-bg)] rounded-full" 
                                        />
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    ))}
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default JourneyMapTab;
