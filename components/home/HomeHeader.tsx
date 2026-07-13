import React from 'react';
import { motion } from 'framer-motion';
import { Flame, Sparkles, Search, Sun, Moon, Info, Calendar, User } from 'lucide-react';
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
        <div className="w-full relative z-20 font-sans mb-5 px-3 select-none" dir={isEnglish ? 'ltr' : 'rtl'}>
            <motion.div 
                initial={{ opacity: 0, y: -18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                className="w-full bg-zinc-950/45 backdrop-blur-3xl border border-white/[0.08] rounded-[30px] p-5 flex flex-col shadow-[0_16px_40px_rgba(0,0,0,0.35)] relative overflow-hidden group"
            >
                {/* 1. Seamless Liquid Glowing Gradients */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-[30px] z-0">
                    <motion.div 
                        animate={settings.reducedMotion ? {} : { 
                            x: [0, 30, -20, 0], 
                            y: [0, -25, 25, 0],
                        }}
                        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute -right-6 -top-6 w-44 h-44 rounded-full blur-[45px] opacity-[0.18]"
                        style={{ backgroundColor: activeAccentColor }}
                    />
                    <motion.div 
                        animate={settings.reducedMotion ? {} : { 
                            x: [0, -25, 30, 0], 
                            y: [0, 30, -25, 0],
                        }}
                        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute -left-6 -bottom-6 w-40 h-40 rounded-full blur-[40px] opacity-[0.12] bg-amber-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-white/[0.03] to-transparent pointer-events-none" />
                </div>

                {/* 2. Delicate Islamic Star Geometry Pattern Background Overlay */}
                <div className="absolute inset-0 pointer-events-none opacity-[0.03] z-0 mix-blend-overlay flex items-center justify-center overflow-hidden">
                    <svg className="w-96 h-96 text-white" viewBox="0 0 100 100" fill="currentColor">
                        <path d="M50 0 L58 35 L90 20 L68 50 L90 80 L58 65 L50 100 L42 65 L10 80 L32 50 L10 20 L42 35 Z" />
                        <circle cx="50" cy="50" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
                        <path d="M50 15 A 35 35 0 0 1 85 50" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
                        <path d="M50 85 A 35 35 0 0 1 15 50" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
                    </svg>
                </div>

                {/* 3. Subtle top-edge light glare */}
                <div className="absolute top-0 inset-x-16 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/20 to-transparent pointer-events-none" />

                {/* Main Row Layer */}
                <div className="relative z-10 flex items-start justify-between mb-4">
                    {/* User Profile Info Area (Fully Interactive & Clickable) */}
                    <div 
                        onClick={() => {
                            if (onOpenProfile) {
                                if ('vibrate' in navigator) navigator.vibrate(15);
                                onOpenProfile();
                            }
                        }}
                        className="flex items-center gap-3.5 cursor-pointer group/avatar active:opacity-85 transition-opacity"
                    >
                        {/* Elegant App Avatar Logo with Multi-Ring Aura */}
                        <div className="relative">
                            {/* Inner pulsing glow */}
                            <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500 to-amber-500 rounded-2xl blur-md opacity-40 animate-pulse" />
                            
                            {/* Double rotating border rings */}
                            {!settings.reducedMotion && (
                                <motion.div 
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                                    className="absolute -inset-[3px] rounded-[18px] border border-dashed border-emerald-500/30 pointer-events-none"
                                />
                            )}
                            
                            {/* Main avatar container */}
                            <div className="w-[46px] h-[46px] rounded-2xl bg-zinc-900 border border-white/10 flex items-center justify-center relative z-10 shadow-lg group-hover/avatar:scale-105 group-hover/avatar:border-emerald-500/30 transition-all duration-300">
                                <span className="font-amiri font-black text-2xl bg-gradient-to-tr from-emerald-400 to-amber-300 bg-clip-text text-transparent">آ</span>
                            </div>

                            {/* Little profile mini-indicator icon */}
                            <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-zinc-950 border border-zinc-800 flex items-center justify-center z-20 shadow-md">
                                <User className="w-2.5 h-2.5 text-zinc-400" />
                            </div>
                        </div>

                        {/* Welcome Text Block */}
                        <div className="flex flex-col items-start justify-center text-start">
                            {/* Time-based Sun/Moon capsule badge */}
                            <div className="flex items-center gap-1.5 mb-1 px-2.5 py-0.5 rounded-full bg-white/[0.04] border border-white/[0.06] shadow-sm">
                                {isNight ? (
                                    <Moon className="w-3 h-3 text-indigo-400 animate-pulse" />
                                ) : (
                                    <Sun className="w-3 h-3 text-amber-400 animate-spin" style={{ animationDuration: '12s' }} />
                                )}
                                <span className="text-[9px] font-black tracking-wider text-zinc-400 flex items-center gap-1 font-sans">
                                    {props.greeting}
                                    <span className="inline-block w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                                </span>
                            </div>
                            
                            {/* Seeker Name */}
                            <h1 className="text-lg font-black font-amiri text-white leading-tight flex items-center gap-1 group-hover/avatar:text-emerald-300 transition-colors">
                                {profile.name || (isEnglish ? 'O Seeker of Good' : 'يا باغي الخير')}
                            </h1>
                        </div>
                    </div>

                    {/* Action Buttons with solid 44px+ touch target container */}
                    <div className="flex items-center gap-2">
                        {onOpenSearch && (
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={(e) => { e.stopPropagation(); onOpenSearch(); }}
                                className="w-11 h-11 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/[0.08] flex items-center justify-center text-zinc-300 hover:text-white transition-all cursor-pointer shadow-sm active:scale-95"
                                aria-label="Search"
                             >
                                <Search className="w-4.5 h-4.5 text-zinc-300 group-hover:text-white" />
                            </motion.button>
                        )}
                    </div>
                </div>

                {/* Minimal Elegant Divider */}
                <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-white/[0.08] to-transparent mb-4.5" />

                {/* Bottom Section: Dynamic Dates */}
                <div className="relative z-10 flex items-center justify-between mt-auto">
                    {/* Modern Calendar Pill */}
                    <div className="flex items-center gap-2.5 text-start bg-white/[0.03] border border-white/[0.05] rounded-2xl p-2 pr-3 pl-3 shadow-[inset_0_2px_8px_rgba(0,0,0,0.3)]">
                        <div className="w-8 h-8 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 text-emerald-400 shrink-0">
                            <Calendar className="w-4 h-4" />
                        </div>
                        <div className="flex flex-col min-w-0">
                            <span className="text-[13px] font-black text-emerald-300 font-amiri leading-tight whitespace-nowrap overflow-hidden text-ellipsis">
                                {getHijriDate(settings.language)}
                            </span>
                            <span className="text-[9px] font-bold text-zinc-400 font-mono tracking-wider mt-0.5 whitespace-nowrap overflow-hidden text-ellipsis">
                                {getGregorianDate(settings.language)}
                            </span>
                        </div>
                    </div>

                    {/* Compact Interactive Controls */}
                    <div className="flex items-center gap-2">
                        {/* Streak Indicator (Only if active) */}
                        {profile.streak > 0 && (
                            <motion.div 
                                whileHover={{ scale: 1.05 }}
                                className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-orange-500/10 border border-orange-500/20 text-orange-400 font-sans shadow-md"
                            >
                                <Flame className="w-4.5 h-4.5 fill-current text-orange-500 animate-pulse" />
                                <span className="text-[11px] font-black font-mono leading-none">{toArabicNumerals(profile.streak)}</span>
                            </motion.div>
                        )}
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

