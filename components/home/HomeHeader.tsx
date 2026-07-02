import React from 'react';
import { motion } from 'framer-motion';
import { Flame, Sparkles, Search, Sun, Moon, Info, Calendar } from 'lucide-react';
import { Settings, Profile } from '../../types';
import { toArabicNumerals } from '../../translations';

interface Props {
    settings: Settings;
    setSettings: React.Dispatch<React.SetStateAction<Settings>>;
    profile: Profile;
    greeting: string;
    onOpenProfile?: () => void;
    onOpenSearch?: () => void;
    onOpenInfo?: () => void;
    isEditingWidgets?: boolean;
    setIsEditingWidgets?: (v: boolean) => void;
}

const getHijriDate = (lang?: string) => {
    const formatter = new Intl.DateTimeFormat((lang === 'en' ? 'en-US' : 'ar-SA') + '-u-ca-islamic', {
        day: 'numeric', month: 'long', year: 'numeric'
    });
    return formatter.format(new Date());
};

const getGregorianDate = (lang?: string) => {
    const formatter = new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'ar-SA', {
        day: 'numeric', month: 'long', year: 'numeric'
    });
    return formatter.format(new Date());
};

export const HomeHeader: React.FC<Props> = (props) => {
    const { profile, onOpenProfile, settings, onOpenSearch, onOpenInfo } = props;
    const activeAccentColor = settings.primaryColor || '#10b981'; // Default emerging emerald

    const hour = new Date().getHours();
    const isNight = hour < 5 || hour >= 18;
    const isEnglish = settings.language === 'en';

    return (
        <div className="w-full relative z-10 font-sans mb-4 px-3" dir={isEnglish ? 'ltr' : 'rtl'}>
            <motion.div 
                initial={{ opacity: 0, y: -15, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 220, damping: 22 }}
                onClick={(e) => {
                    const isInteractive = (e.target as HTMLElement).closest('button, a, [role="button"]');
                    if (!isInteractive && onOpenInfo) {
                        if ('vibrate' in navigator) navigator.vibrate(15);
                        onOpenInfo();
                    }
                }}
                className="w-full bg-zinc-950/40 dark:bg-black/45 backdrop-blur-3xl border border-white/[0.08] dark:border-white/[0.06] rounded-[28px] p-5 flex flex-col shadow-[0_12px_36px_rgba(0,0,0,0.3)] relative overflow-hidden group cursor-pointer hover:border-white/20 transition-all duration-300"
            >
                {/* Stunning Liquid Islamic Flowing Gradients inside Header */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-[28px] z-0">
                    <motion.div 
                        animate={settings.reducedMotion ? {} : { 
                            x: [0, 25, -15, 0], 
                            y: [0, -20, 20, 0],
                        }}
                        transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                        className="absolute -right-8 -top-8 w-40 h-40 rounded-full blur-[40px] opacity-20 dark:opacity-15"
                        style={{ backgroundColor: activeAccentColor }}
                    />
                    <motion.div 
                        animate={settings.reducedMotion ? {} : { 
                            x: [0, -20, 25, 0], 
                            y: [0, 25, -20, 0],
                        }}
                        transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
                        className="absolute -left-8 -bottom-8 w-36 h-36 rounded-full blur-[35px] opacity-10 bg-indigo-600"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none" />
                </div>

                {/* Top highlight bar */}
                <div className="absolute top-0 inset-x-12 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none" />

                {/* Real Content Layer */}
                <div className="relative z-10 flex items-start justify-between mb-5">
                    <div className="flex items-center gap-3">
                        {/* Beautiful App Avatar Logo with Animated Liquid Ring */}
                        <div className="relative">
                            <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500 to-amber-400 rounded-2xl blur-md opacity-30 animate-pulse" />
                            <div className="w-11 h-11 rounded-2xl bg-zinc-900/90 border border-white/10 flex items-center justify-center relative z-10 shadow-inner group-hover:scale-105 transition-transform duration-500">
                                <span className="font-amiri font-black text-xl bg-gradient-to-tr from-emerald-400 to-amber-300 bg-clip-text text-transparent">آ</span>
                            </div>
                        </div>

                        <div className="flex flex-col items-start justify-center text-start">
                            {/* Greeting Badge */}
                            <div className="flex items-center gap-1 mb-1.5 bg-white/5 px-2 py-0.5 rounded-full border border-white/5">
                                {isNight ? (
                                    <Moon className="w-3 h-3 text-indigo-400 animate-pulse" />
                                ) : (
                                    <Sun className="w-3 h-3 text-amber-500 animate-spin" style={{ animationDuration: '10s' }} />
                                )}
                                <span className="text-[9px] font-black text-zinc-400 tracking-wider flex items-center gap-1 font-sans">
                                    {props.greeting}
                                    <span className="inline-block w-1 h-1 rounded-full bg-emerald-500 animate-ping" />
                                </span>
                            </div>
                            <h1 className="text-lg font-black font-amiri text-white leading-tight">
                                {profile.name || (isEnglish ? 'O Seeker of Good' : 'يا باغي الخير')}
                            </h1>
                        </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                        {onOpenSearch && (
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={(e) => { e.stopPropagation(); onOpenSearch(); }}
                            className="w-9 h-9 rounded-xl bg-white/5 border border-white/[0.08] flex items-center justify-center text-zinc-300 hover:text-white transition-all cursor-pointer shadow-sm active:scale-95"
                          >
                            <Search className="w-4 h-4" />
                          </motion.button>
                        )}

                        {onOpenInfo && (
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={(e) => { e.stopPropagation(); onOpenInfo(); }}
                            className="w-9 h-9 rounded-xl bg-white/5 border border-white/[0.08] flex items-center justify-center text-zinc-300 hover:text-white transition-all cursor-pointer shadow-sm active:scale-95"
                            title={isEnglish ? 'Info' : 'معلومات'}
                          >
                            <Info className="w-4 h-4" />
                          </motion.button>
                        )}
                    </div>
                </div>

                {/* Divider */}
                <div className="w-full h-[1px] bg-white/[0.06] mb-4" />

                {/* Bottom Section with Dates and Actions */}
                <div className="relative z-10 flex items-center justify-between mt-auto">
                    <div className="flex items-center gap-2 text-start">
                        <div className="w-7 h-7 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 text-emerald-400">
                            <Calendar className="w-3.5 h-3.5" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[12px] font-black text-emerald-300 font-amiri leading-none">
                                {getHijriDate(settings.language)}
                            </span>
                            <span className="text-[8px] font-bold text-zinc-400 font-mono tracking-wider mt-1">
                                {getGregorianDate(settings.language)}
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                        {/* Senior Mode Toggle Button */}
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                if ('vibrate' in navigator) navigator.vibrate(10);
                                props.setSettings(s => ({ ...s, isSeniorMode: !s.isSeniorMode }));
                            }}
                            className={`px-2.5 py-1.5 rounded-xl border text-[10px] font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95 ${
                                settings.isSeniorMode 
                                    ? 'bg-amber-500/20 text-amber-400 border-amber-500/30 font-black shadow-[0_4px_12px_rgba(245,158,11,0.15)]' 
                                    : 'bg-white/5 border-white/[0.08] text-zinc-400 hover:text-white'
                            }`}
                        >
                            <Sparkles className="w-3 h-3 text-amber-400" />
                            <span>{isEnglish ? 'Senior' : 'المبسط'}</span>
                        </button>

                        {/* Streak Indicator */}
                        {profile.streak > 0 && (
                            <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-400 font-sans">
                                <Flame className="w-3 h-3 fill-current text-orange-500 animate-pulse" />
                                <span className="text-[10px] font-black font-mono leading-none">{toArabicNumerals(profile.streak)}</span>
                            </div>
                        )}
                    </div>
                </div>
            </motion.div>
        </div>
    );
};
