import React from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Sparkles, Heart, Settings as SettingsIcon } from 'lucide-react';
import { Tab, Profile } from '../../types';
import TiltCard from '../ui/TiltCard';
import { logActivity } from '../../services/activityService';

interface Action {
    id: string;
    label: string;
    icon: React.ReactNode;
    color: string;
    tab: Tab;
}

const ACTIONS: Action[] = [
    { id: 'quran', label: 'المصحف', icon: <BookOpen className="w-4.5 h-4.5" />, color: 'bg-emerald-500', tab: 'quran' },
    { id: 'tasbih', label: 'السبحة', icon: <Sparkles className="w-4.5 h-4.5" />, color: 'bg-amber-500', tab: 'tasbih' },
    { id: 'duas', label: 'الأذكار', icon: <Heart className="w-4.5 h-4.5" />, color: 'bg-rose-500', tab: 'duas' },
    { id: 'settings', label: 'الإعدادات', icon: <SettingsIcon className="w-4.5 h-4.5" />, color: 'bg-indigo-500', tab: 'settings' },
];

export const QuickActions: React.FC<{ onNavigate: (tab: Tab, params?: any) => void, profile?: Profile, setProfile?: any }> = ({ onNavigate, profile, setProfile }) => {
    return (
        <div id="tour-home-widgets" className="w-full px-4 mb-2" dir="rtl">
            <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-2 pt-1 snap-x scroll-smooth">
                {ACTIONS.map((action, i) => (
                    <TiltCard key={action.id} className="snap-center shrink-0">
                        <motion.button
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.05, type: 'spring', stiffness: 300, damping: 20 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => {
                                if (profile && setProfile) {
                                    logActivity(profile, setProfile, {
                                        type: 'action',
                                        target: action.label,
                                        detail: `استخدم الاختصار السريع: ${action.label}`
                                    });
                                }
                                onNavigate(action.tab);
                            }}
                            className="flex items-center gap-2.5 py-3 px-5 rounded-full bg-[var(--card-bg)]  border border-[var(--card-border)] shadow-xl hover:bg-[var(--card-bg)] hover:border-[var(--card-border)] transition-all group cursor-pointer"
                        >
                            <div 
                                className={`w-8 h-8 rounded-full ${action.color}/15 flex items-center justify-center text-${action.color.split('-')[1]}-400 group-hover:scale-110 transition-all shadow-inner`}
                            >
                                {action.icon}
                            </div>
                            <span className="text-xs font-black tracking-wide text-[var(--card-text-muted)] group-hover:text-white transition-colors">
                                {action.label}
                            </span>
                        </motion.button>
                    </TiltCard>
                ))}
            </div>
        </div>
    );
};
