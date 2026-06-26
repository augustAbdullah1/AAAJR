import React from 'react';
import { motion } from 'framer-motion';
import { User, Flame, Palette, Sparkles, Search, Sun, Moon, Info } from 'lucide-react';
import { Settings, Profile } from '../../types';
import { toArabicNumerals } from '../../translations';

interface Props {
    settings: Settings;
    setSettings: React.Dispatch<React.SetStateAction<Settings>>;
    profile: Profile;
    greeting: string;
    onOpenProfile?: () => void;
    onOpenThemes?: () => void;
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
    const { profile, onOpenProfile, settings, onOpenThemes, onOpenSearch, onOpenInfo } = props;
    const activeAccentColor = settings.primaryColor || '#10b981'; // Default emerging emerald

    const hour = new Date().getHours();
    const isNight = hour < 5 || hour >= 18;
    const isEnglish = settings.language === 'en';

    return (
        <div className="w-full relative z-10 font-sans mb-4 px-2" dir={isEnglish ? 'ltr' : 'rtl'}>
            <motion.div 
                initial={{ opacity: 0, y: -20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                onClick={(e) => {
                    const isInteractive = (e.target as HTMLElement).closest('button, a, [role="button"]');
                    if (!isInteractive && onOpenInfo) {
                        if ('vibrate' in navigator) navigator.vibrate(15);
                        onOpenInfo();
                    }
                }}
                whileHover={settings.reducedMotion ? undefined : { scale: 1.01, y: -1 }}
                whileTap={settings.reducedMotion ? undefined : { scale: 0.99 }}
                className="w-full bg-white/60 dark:bg-zinc-950/45 backdrop-blur-[20px] border border-white/20 dark:border-white/[0.08] rounded-[32px] p-6 flex flex-col shadow-[0_20px_40px_rgba(0,0,0,0.15)] relative overflow-hidden group cursor-pointer hover:border-white/40 transition-all duration-300"
            >
                {/* Beautiful Liquid Flowing Background inside Header */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-[32px] z-0">
                    <motion.div 
                        animate={settings.reducedMotion ? {} : { 
                            x: [0, 20, -10, 0], 
                            y: [0, -15, 15, 0],
                        }}
                        transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
                        className="absolute -right-6 -top-6 w-36 h-36 rounded-full blur-[35px] opacity-25 dark:opacity-20"
                        style={{ backgroundColor: activeAccentColor }}
                    />
                    <motion.div 
                        animate={settings.reducedMotion ? {} : { 
                            x: [0, -15, 20, 0], 
                            y: [0, 20, -15, 0],
                        }}
                        transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                        className="absolute -left-6 -bottom-6 w-36 h-36 rounded-full blur-[35px] opacity-15 dark:opacity-10 bg-indigo-500"
                    />
                    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.02] mix-blend-overlay" />
                </div>

                {/* Real Content Layer */}
                <div className="relative z-10 flex items-start justify-between mb-6">
                    <div className="flex items-center gap-4">
                        {/* Profile/App Avatar Logo with Liquid Ring */}
                        <div className="relative">
                            <div className="absolute inset-0 bg-gradient-to-tr from-emerald-400 to-amber-300 rounded-2xl blur-md opacity-35 dark:opacity-50 animate-pulse" />
                            <div className="w-12 h-12 rounded-2xl bg-white/85 dark:bg-zinc-900/90 border border-white/40 dark:border-white/10 flex items-center justify-center relative z-10 shadow-inner group-hover:scale-105 transition-transform duration-500">
                                <span className="font-amiri font-black text-lg bg-gradient-to-tr from-emerald-600 to-emerald-400 dark:from-emerald-400 dark:to-amber-300 bg-clip-text text-transparent animate-pulse">آ</span>
                            </div>
                        </div>

                        <div className="flex flex-col items-start justify-center text-start">
                            <div className="flex items-center gap-1.5 mb-1 bg-white/40 dark:bg-white/[0.03] px-2.5 py-0.5 rounded-full border border-white/50 dark:border-white/[0.05]">
                                {isNight ? (
                                    <Moon className="w-3 h-3 text-indigo-400 animate-pulse" />
                                ) : (
                                    <Sun className="w-3 h-3 text-amber-500 animate-spin" style={{ animationDuration: '8s' }} />
                                )}
                                <span className="text-[9px] font-black text-[var(--card-text-muted)] tracking-wider flex items-center gap-1">
                                    {props.greeting}
                                    <span className="inline-block w-1 h-1 rounded-full bg-emerald-500 animate-ping" />
                                </span>
                            </div>
                            <h1 className="text-xl font-black font-amiri text-gray-900 dark:text-white leading-none mt-1">
                                {profile.name || (isEnglish ? 'O Seeker of Good' : 'يا باغي الخير')}
                            </h1>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {onOpenThemes && (
                            <motion.button
                                whileHover={{ scale: 1.05, translateY: -1 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={(e) => { e.stopPropagation(); onOpenThemes(); }}
                                className="w-10 h-10 rounded-2xl bg-white/80 dark:bg-zinc-900/85 border border-gray-200/50 dark:border-white/10 flex items-center justify-center text-gray-600 dark:text-zinc-300 hover:text-[var(--theme-accent)] dark:hover:text-emerald-400 hover:border-emerald-500/30 transition-all cursor-pointer shadow-sm"
                            >
                                <Palette className="w-4.5 h-4.5" />
                            </motion.button>
                        )}
                        
                        {onOpenSearch && (
                            <motion.button
                                whileHover={{ scale: 1.05, translateY: -1 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={(e) => { e.stopPropagation(); onOpenSearch(); }}
                                className="hidden xs:flex w-10 h-10 rounded-2xl bg-white/80 dark:bg-zinc-900/85 border border-gray-200/50 dark:border-white/10 items-center justify-center text-gray-600 dark:text-zinc-300 hover:text-white hover:bg-emerald-500 hover:border-transparent transition-all cursor-pointer shadow-sm"
                            >
                                <Search className="w-4.5 h-4.5" />
                            </motion.button>
                        )}

                        {onOpenInfo && (
                            <motion.button
                                whileHover={{ scale: 1.05, translateY: -1 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={(e) => { e.stopPropagation(); onOpenInfo(); }}
                                className="w-10 h-10 rounded-2xl bg-white/80 dark:bg-zinc-900/85 border border-gray-200/50 dark:border-white/10 flex items-center justify-center text-gray-600 dark:text-zinc-300 hover:text-[var(--theme-accent)] dark:hover:text-emerald-400 hover:border-emerald-500/30 transition-all cursor-pointer shadow-sm"
                                title={isEnglish ? 'Application details and information' : 'تفاصيل ومعلومات التطبيق'}
                            >
                                <Info className="w-4.5 h-4.5" />
                            </motion.button>
                        )}
                    </div>
                </div>

                <div className="relative z-10 border-t border-gray-200/50 dark:border-white/[0.06] pt-4.5 mt-auto flex items-center justify-between">
                    <div className="flex flex-col text-start">
                        <span className="text-[14px] font-black text-gray-900 dark:text-emerald-300 font-amiri tracking-wide flex items-center gap-1">
                            <span className="inline-block w-1 h-1 rounded-full bg-emerald-400" />
                            {getHijriDate(settings.language)}
                        </span>
                        <span className="text-[9px] font-bold text-[var(--card-text-muted)] font-mono tracking-widest uppercase mt-0.5">
                            {getGregorianDate(settings.language)}
                        </span>
                    </div>

                    <div className="flex items-center gap-2">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => {
                                if ('vibrate' in navigator) navigator.vibrate(10);
                                props.setSettings(s => ({ ...s, isSeniorMode: !s.isSeniorMode }));
                            }}
                            className={`px-3 py-1.5 rounded-xl border flex items-center gap-2 transition-all cursor-pointer shadow-sm ${
                                settings.isSeniorMode 
                                    ? 'bg-gradient-to-r from-amber-400 to-orange-400 text-black border-transparent shadow-[0_4px_12px_rgba(245,158,11,0.25)] font-bold' 
                                    : 'bg-white/85 dark:bg-zinc-900/85 border-gray-200/50 dark:border-white/10 text-[var(--card-text-muted)] hover:text-white hover:bg-zinc-800'
                            }`}
                        >
                            <Sparkles className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
                            <span className="text-[10px] font-black hidden xs:inline">{isEnglish ? 'Senior Mode' : 'الوضع المبسط'}</span>
                        </motion.button>

                        {profile.streak > 0 && (
                            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-orange-500/10 to-amber-500/10 border border-orange-500/20 text-orange-400 shadow-[0_4px_12px_rgba(239,68,68,0.05)]">
                                <Flame className="w-3.5 h-3.5 fill-current text-orange-500" />
                                <span className="text-[10px] font-black font-mono">{toArabicNumerals(profile.streak)} {isEnglish ? 'days' : 'أيام'}</span>
                            </div>
                        )}
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

