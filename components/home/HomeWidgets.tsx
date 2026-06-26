import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useTranslation, toArabicNumerals, useNumberFormatter } from '../../translations';
import type { PrayerTimes, WidgetStyle, WidgetInstance } from '../../types';
import { Heart, Palette, Maximize2, GripVertical, Check, Settings2, X, Clock, Sun, Moon, Sunrise, Sunset } from 'lucide-react';
import { ASMA_UL_HUSNA, SURAH_START_PAGES } from '../../constants';
import type { Settings } from '../../types';

// --- Reusable Glass Card ---

export const GlassCard: React.FC<{ 
    children: React.ReactNode; 
    className?: string; 
    onClick?: () => void; 
    style?: WidgetStyle;
    settings?: Settings 
}> = ({ children, className = '', onClick }) => {
    return (
        <motion.div
            whileHover={onClick ? { y: -2, scale: 1.01 } : {}}
            whileTap={onClick ? { scale: 0.98 } : {}}
            onClick={onClick}
            className={`relative overflow-hidden transition-all duration-300 ${onClick ? 'cursor-pointer' : ''} bg-[var(--card-bg)] border border-[var(--card-border)] shadow-sm rounded-3xl text-[var(--card-text)] ${className}`}
        >
            <div className="relative z-10 w-full p-2">{children}</div>
        </motion.div>
    );
};

// --- Greeting Header ---
export const GreetingHeader: React.FC<{ name: string; scrollY: any }> = ({ name = '', scrollY }) => {
    const t = useTranslation();
    const hour = new Date().getHours();
    let greeting = t('good_morning');
    if (hour < 12) greeting = t('good_morning');
    else if (hour < 17) greeting = t('good_afternoon');
    else greeting = t('good_evening');

    return (
        <motion.div 
            className="flex justify-between items-center px-4 py-4 origin-top-right"
        >
            <div className="text-right">
                <div className="flex items-center gap-3 justify-end mb-2">
                    <span className="w-8 h-[1px] bg-gradient-to-l from-[var(--theme-accent)] to-transparent"></span>
                    <p className="text-[var(--theme-accent)] text-[9px] font-black uppercase tracking-[0.4em]">
                        {greeting}
                    </p>
                </div>
                <h1 className="text-3xl font-black text-white tracking-tighter leading-none font-amiri">
                    {(name || '').split(' ')[0]} <span className="text-[var(--theme-accent)] drop-shadow-[0_0_20px_var(--theme-accent-glow)]">👋</span>
                </h1>
            </div>
        </motion.div>
    );
};

// --- Helper for 12-hour format ---
const format12Hour = (timeStr: string, formatNumber: (n: string | number) => string) => {
    if (!timeStr) return '';
    const [h, m] = timeStr.split(':').map(Number);
    const ampm = h >= 12 ? 'م' : 'ص';
    const hours12 = h % 12 || 12;
    return `${formatNumber(hours12)}:${formatNumber(m.toString().padStart(2, '0'))} ${ampm}`;
};

export const NextPrayerHero: React.FC<{ prayerTimes: PrayerTimes | null, settings: Settings }> = ({ prayerTimes, settings }) => {
    const t = useTranslation();
    const formatNumber = useNumberFormatter(settings);
    const [currentTime, setCurrentTime] = useState(new Date());
    
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const schedule = useMemo(() => {
        if (!prayerTimes) return [];
        return [
            { key: 'Fajr', name: t('fajr'), time: prayerTimes.Fajr, icon: <Sunrise className="w-5 h-5" /> },
            { key: 'Sunrise', name: t('sunrise'), time: prayerTimes.Sunrise, icon: <Sun className="w-5 h-5" /> },
            { key: 'Dhuhr', name: t('dhuhr'), time: prayerTimes.Dhuhr, icon: <Sun className="w-5 h-5" /> },
            { key: 'Asr', name: t('asr'), time: prayerTimes.Asr, icon: <Sun className="w-5 h-5 opacity-70" /> },
            { key: 'Maghrib', name: t('maghrib'), time: prayerTimes.Maghrib, icon: <Sunset className="w-5 h-5" /> },
            { key: 'Isha', name: t('isha'), time: prayerTimes.Isha, icon: <Moon className="w-5 h-5" /> },
        ].map(p => {
             if (!p.time) return { ...p, date: new Date() };
             const [h, m] = p.time.split(':').map(Number);
             const date = new Date();
             date.setHours(h, m, 0, 0);
             return { ...p, date };
        });
    }, [prayerTimes, t]);

    const nextPrayerData = useMemo(() => {
        if (!prayerTimes || schedule.length === 0) return null;
        const now = currentTime;
        let nextPrayerIndex = schedule.findIndex(p => p.date > now);
        let isNextDay = false;
        
        if (nextPrayerIndex === -1) {
            nextPrayerIndex = 0;
            isNextDay = true;
        }

        const nextPrayer = schedule[nextPrayerIndex];

        let diffMs = nextPrayer.date.getTime() - now.getTime();
        if (isNextDay) diffMs += 24 * 60 * 60 * 1000;
        
        const hours = Math.floor(diffMs / (1000 * 60 * 60));
        const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);
        
        return { nextPrayer, hours, minutes, seconds, nextPrayerIndex };
    }, [schedule, currentTime, prayerTimes]);

    if (!prayerTimes || schedule.length === 0 || !nextPrayerData) {
        return (
            <div className="w-full aspect-square rounded-[32px] animate-pulse bg-gray-50 dark:bg-[#0f0f0f] border border-[var(--card-border)] flex items-center justify-center">
                <Clock className="w-6 h-6 text-[var(--card-text-muted)] animate-spin" />
            </div>
        );
    }

    const { nextPrayer, hours, minutes, seconds, nextPrayerIndex } = nextPrayerData;
    const activeAccentColor = settings.primaryColor || '#10b981'; // Emerald Default

    return (
        <div className="relative w-full rounded-[2rem] overflow-hidden p-6 flex flex-col group border border-[var(--card-border)] shadow-sm bg-white dark:bg-[#0f0f0f] text-right font-sans">
            {/* Soft Ambient Glow */}
            <div className="absolute top-0 right-0 w-48 h-48 rounded-full blur-[80px] pointer-events-none opacity-20 dark:opacity-10 transition-colors"
                 style={{ backgroundColor: activeAccentColor }}
            />
            
            <div className="flex justify-between items-start mb-6 relative z-10 w-full flex-row-reverse">
                <div className="text-right">
                    <span className="text-[10px] text-[var(--card-text-muted)] font-bold tracking-widest uppercase">{t('next_prayer')}</span>
                    <h2 className="text-3xl font-black text-[var(--card-text)] mt-1 font-amiri tracking-tight">{nextPrayer.name}</h2>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-[var(--card-bg)]/80 hover:bg-[var(--card-bg)]/50 border border-[var(--card-border)] flex items-center justify-center transition-colors shadow-sm"
                     style={{ color: activeAccentColor }}
                >
                    {nextPrayer.icon}
                </div>
            </div>

            <div className="flex flex-row-reverse items-center justify-start gap-3 mb-8 relative z-10">
                <div className="flex items-center gap-1.5 font-mono text-4xl font-black" style={{ color: activeAccentColor }}>
                    <span>{formatNumber(hours)}</span>
                    <span className="animate-pulse text-gray-300 dark:text-zinc-700">:</span>
                    <span>{formatNumber(minutes.toString().padStart(2, '0'))}</span>
                </div>
                <div className="flex flex-col items-start gap-1 justify-center mt-1 text-right">
                    <span className="text-[9px] font-black uppercase tracking-widest text-[var(--card-text-muted)]">
                        {formatNumber(seconds.toString().padStart(2, '0'))} ثانية
                    </span>
                    <span className="text-[10px] font-black text-[var(--card-text-muted)] uppercase tracking-widest bg-[var(--card-border)]/80 px-2 py-0.5 rounded-md">متبقي للأذان</span>
                </div>
            </div>

            {/* Timelines and upcoming sequence */}
            <div className="relative pt-6 border-t border-[var(--card-border)]/60 z-10 w-full">
                 <div className="flex flex-row-reverse justify-between items-end w-full relative">
                    {/* Background track line */}
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 h-[2px] w-full bg-[var(--card-border)]/80 rounded-full z-0" />
                    
                    {schedule.map((prayer, idx) => {
                         const isNext = idx === nextPrayerIndex;
                         const isPast = idx < nextPrayerIndex || (nextPrayerIndex === 0 && idx !== 0); // basic logic: if Next is Fajr(0), others are past (yesterday technically) or future (today). Let's refine.
                         // Accurate past/future calculation based on time:
                         const now = currentTime.getTime();
                         const pTime = prayer.date.getTime();
                         const _isPast = pTime < now;

                         return (
                             <div key={prayer.key} className="flex flex-col items-center gap-2 relative z-10 group/item">
                                 <div className={`w-3 h-3 rounded-full flex items-center justify-center transition-all duration-500 ${
                                     isNext 
                                         ? 'w-4 h-4 shadow-[0_0_15px_rgba(var(--theme-accent-rgb),0.5)] border-2 border-white dark:border-zinc-900 animate-pulse' 
                                         : _isPast ? 'bg-gray-300 dark:bg-zinc-700' : 'bg-gray-200 dark:bg-zinc-800'
                                 }`}
                                 style={{ backgroundColor: isNext ? activeAccentColor : undefined }}
                                 />
                                 
                                 <span className={`text-[8px] font-bold transition-all ${
                                     isNext ? 'text-[var(--card-text)] transform scale-110' : 'text-gray-400 dark:text-zinc-600'
                                 }`}>
                                    {prayer.name}
                                 </span>
                                 <span className={`text-[8px] font-mono transition-all ${
                                     isNext ? 'text-gray-600 dark:text-zinc-300 font-black' : 'text-gray-300 dark:text-zinc-700'
                                 }`}>
                                     {format12Hour(prayer.time, formatNumber)}
                                 </span>
                             </div>
                         );
                    })}
                 </div>
            </div>
            
            {/* Subtle Texture */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none mix-blend-overlay bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
        </div>
    );
};

// --- Sun Path Mini ---
export const SunPathMini: React.FC<{ prayerTimes: PrayerTimes | null, settings: Settings }> = ({ prayerTimes, settings }) => {
    if (!prayerTimes) return null;
    
    const formatNumber = useNumberFormatter(settings);
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    
    const getMinutes = (timeStr: string) => {
        const [h, m] = timeStr.split(':').map(Number);
        return h * 60 + m;
    };
    
    const sunrise = getMinutes(prayerTimes.Sunrise);
    const sunset = getMinutes(prayerTimes.Maghrib);
    
    // Calculate sun position on arc (0 to 1)
    let progress = 0;
    if (currentMinutes >= sunrise && currentMinutes <= sunset) {
        progress = (currentMinutes - sunrise) / (sunset - sunrise);
    } else if (currentMinutes > sunset) {
        progress = 1;
    }
    
    return (
        <div className="w-full py-6 relative flex flex-col items-center">
            <div className="w-full max-w-[240px] h-24 relative flex items-end justify-center">
                {/* The Arc */}
                <svg className="w-full h-full overflow-visible">
                    <defs>
                        <linearGradient id="arc-gradient-mini" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="rgba(251,191,36,0.05)" />
                            <stop offset="50%" stopColor="rgba(251,191,36,0.6)" />
                            <stop offset="100%" stopColor="rgba(251,191,36,0.05)" />
                        </linearGradient>
                    </defs>
                    <path 
                        d="M 10 90 A 110 110 0 0 1 230 90" 
                        fill="none" 
                        stroke="url(#arc-gradient-mini)" 
                        strokeWidth="1.5" 
                        strokeDasharray="6,10"
                        strokeLinecap="round"
                    />
                    <motion.circle 
                        initial={{ offsetDistance: "0%" }}
                        animate={{ offsetDistance: `${progress * 100}%` }}
                        transition={{ duration: 4, ease: [0.22, 1, 0.36, 1] }}
                        r="8" 
                        fill="#fbbf24" 
                        style={{ 
                            offsetPath: "path('M 10 90 A 110 110 0 0 1 230 90')",
                            filter: 'drop-shadow(0 0 15px #fbbf24)'
                        }}
                    />
                </svg>
                
                <div className="absolute -bottom-2 left-0 w-full flex justify-between px-2">
                    <div className="flex flex-col items-start">
                        <span className="text-[8px] text-[var(--card-text-muted)] font-black uppercase tracking-[0.2em] mb-1">SUNRISE</span>
                        <span className="text-xs font-black text-white font-mono drop-shadow-md">{format12Hour(prayerTimes.Sunrise, formatNumber)}</span>
                    </div>
                    <div className="flex flex-col items-end">
                        <span className="text-[8px] text-[var(--card-text-muted)] font-black uppercase tracking-[0.2em] mb-1">SUNSET</span>
                        <span className="text-xs font-black text-white font-mono drop-shadow-md">{format12Hour(prayerTimes.Maghrib, formatNumber)}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- Quick Action ---
export const QuickAction: React.FC<{ label: string; Icon: React.FC<any>; onClick: () => void; color: string; style?: WidgetStyle; settings?: Settings }> = ({ label, Icon, onClick, color, style = 'glass', settings }) => {
    const colorClasses: Record<string, string> = {
        sky: 'text-[var(--theme-accent)]',
        rose: 'text-rose-400',
        emerald: 'text-emerald-400',
        indigo: 'text-indigo-400',
        purple: 'text-purple-400',
    };

    const activeColor = colorClasses[color] || colorClasses.sky;
    const radiusVal = settings?.widgetBorderRadius ?? 32;

    return (
        <motion.button 
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={onClick}
            className="flex flex-col items-center gap-3 group min-w-[64px]"
        >
            <div 
                className="w-12 h-12 border border-black/5 dark:border-[var(--card-border)] flex items-center justify-center shadow-sm transition-all group-hover:bg-[var(--card-bg)] bg-[var(--card-bg)] relative overflow-hidden"
                style={{ borderRadius: `${radiusVal/2}px` }}
            >
                <Icon className={`w-5 h-5 transition-colors ${activeColor}`} />
            </div>
            <span className="text-[9px] font-bold text-[var(--card-text-muted)] group-hover:text-white transition-colors uppercase tracking-widest">{label}</span>
        </motion.button>
    );
};
