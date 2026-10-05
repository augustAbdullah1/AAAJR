import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Flame, Sparkles, Sun, Moon, Sunrise, Sunset, 
    Calendar, User, Clock, MapPin, Bell, BellOff, ShieldCheck, Navigation,
    Share2
} from 'lucide-react';
import { Settings, Profile, PrayerTimes } from '../../types';
import { toArabicNumerals, useNumberFormatter, useTranslation } from '../../translations';
import CardShareModal, { CardShareData } from '../share/CardShareModal';

interface Props {
    settings: Settings;
    setSettings: React.Dispatch<React.SetStateAction<Settings>>;
    profile: Profile;
    greeting: string;
    prayerTimes?: PrayerTimes | null;
    locationName?: string;
    onOpenProfile?: () => void;
    onOpenSearch?: () => void;
    onOpenInfo?: () => void;
    onOpenPrayerTimes?: () => void;
    onOpenQibla?: () => void;
    isEditingWidgets?: boolean;
    setIsEditingWidgets?: (v: boolean) => void;
}

const getHijriDate = (lang?: string) => {
    try {
        const formatter = new Intl.DateTimeFormat((lang === 'en' ? 'en-US' : 'ar-SA') + '-u-ca-islamic', {
            day: 'numeric', month: 'long', year: 'numeric'
        });
        return formatter.format(new Date());
    } catch (e) {
        return 'المحرم ١٤٤٨ هـ';
    }
};

const getGregorianDate = (lang?: string) => {
    try {
        const formatter = new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'ar-SA', {
            day: 'numeric', month: 'long', year: 'numeric'
        });
        return formatter.format(new Date());
    } catch (e) {
        return new Date().toLocaleDateString();
    }
};

export const HomeHeader: React.FC<Props> = (props) => {
    const { 
        profile, onOpenProfile, settings, 
        prayerTimes, locationName = 'الرياض، السعودية', onOpenPrayerTimes 
    } = props;
    
    const activeAccentColor = settings.primaryColor || '#10b981';
    const isEnglish = settings.language === 'en';
    const t = useTranslation();
    const formatNumber = useNumberFormatter(settings);

    const [currentTime, setCurrentTime] = useState(new Date());
    const [notifications, setNotifications] = useState<Record<string, boolean>>(() => {
        try {
            const cached = localStorage.getItem('prayerNotifications');
            return cached ? JSON.parse(cached) : {};
        } catch(e) {
            return {};
        }
    });

    const [toastMessage, setToastMessage] = useState<string | null>(null);
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [shareData, setShareData] = useState<CardShareData | null>(null);

    const handleSharePrayers = () => {
        if (navigator.vibrate) navigator.vibrate(12);
        setShareData({
            type: 'prayer_times',
            title: isEnglish ? "Today's Blessed Prayer Times" : "مواقيت الصلاة المباركة لليوم",
            locationName: locationName,
            hijriDate: getHijriDate(settings.language),
            gregorianDate: getGregorianDate(settings.language),
            badge: isEnglish ? 'Daily Times' : 'مواقيت اليوم',
            prayerSchedule: schedule.map(p => ({
                key: p.key,
                name: p.name,
                time: formatTime(p.time),
                isNext: nextP?.key === p.key,
            })),
            nextPrayer: nextP ? {
                name: nextP.name,
                time: formatTime(nextP.time),
            } : undefined
        });
        setIsShareModalOpen(true);
    };

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const hour = currentTime.getHours();
    const isNight = hour < 5 || hour >= 18;

    // Dynamic Greeting based on hour
    const dynamicGreeting = useMemo(() => {
        if (isEnglish) {
            if (hour >= 5 && hour < 12) return 'Good Morning';
            if (hour >= 12 && hour < 17) return 'Good Afternoon';
            if (hour >= 17 && hour < 22) return 'Good Evening';
            return 'Peace & Blessings';
        } else {
            if (hour >= 5 && hour < 12) return 'صباح الخير والبركة';
            if (hour >= 12 && hour < 17) return 'مساء الخير والرحمة';
            if (hour >= 17 && hour < 22) return 'مساء النور والسكينة';
            return 'طاب مساؤك بالذكر';
        }
    }, [hour, isEnglish]);

    const toggleNotification = (e: React.MouseEvent, key: string) => {
        e.stopPropagation();
        setNotifications(prev => {
            const next = { ...prev, [key]: !prev[key] };
            try {
                localStorage.setItem('prayerNotifications', JSON.stringify(next));
            } catch(e) {}
            
            const names: Record<string, string> = isEnglish ? {
                Fajr: 'Fajr', Sunrise: 'Sunrise', Dhuhr: 'Dhuhr',
                Asr: 'Asr', Maghrib: 'Maghrib', Isha: 'Isha'
            } : {
                Fajr: 'الفجر', Sunrise: 'الشروق', Dhuhr: 'الظهر',
                Asr: 'العصر', Maghrib: 'المغرب', Isha: 'العشاء'
            };
            const pName = names[key] || key;
            const msg = next[key] 
                ? (isEnglish ? `Activated notifications for ${pName}` : `تم تفعيل أدعية وتنبيه صلاة ${pName}`) 
                : (isEnglish ? `Muted notifications for ${pName}` : `تم كتم تنبيه صلاة ${pName}`);
            setToastMessage(msg);
            setTimeout(() => setToastMessage(null), 3000);
            return next;
        });
    };

    // Format time according to user 12h/24h preference and Arabic numerals setting
    const formatTime = (timeStr: string | undefined): string => {
        if (!timeStr) return '--:--';
        const tf = settings.timeFormat || '12';
        if (tf === '12') {
            const [h, m] = timeStr.split(':');
            const hour = parseInt(h);
            const convertedHour = ((hour + 11) % 12 + 1);
            const suffix = hour >= 12 ? (isEnglish ? 'PM' : 'م') : (isEnglish ? 'AM' : 'ص');
            return `${formatNumber(convertedHour.toString())}:${formatNumber(m)} ${suffix}`;
        }
        return formatNumber(timeStr);
    };

    // Construct prayer schedule
    const schedule = useMemo(() => {
        if (!prayerTimes) {
            return [
                { key: 'Fajr', name: isEnglish ? 'Fajr' : 'الفجر', time: '05:00', icon: Sunrise },
                { key: 'Sunrise', name: isEnglish ? 'Sunrise' : 'الشروق', time: '06:30', icon: Sunrise },
                { key: 'Dhuhr', name: isEnglish ? 'Dhuhr' : 'الظهر', time: '12:15', icon: Sun },
                { key: 'Asr', name: isEnglish ? 'Asr' : 'العصر', time: '15:30', icon: Sun },
                { key: 'Maghrib', name: isEnglish ? 'Maghrib' : 'المغرب', time: '18:00', icon: Sunset },
                { key: 'Isha', name: isEnglish ? 'Isha' : 'العشاء', time: '19:30', icon: Moon },
            ].map(p => {
                const [h, m] = p.time.split(':').map(Number);
                const date = new Date();
                date.setHours(h, m, 0, 0);
                return { ...p, date, minutes: h * 60 + m };
            });
        }

        return [
            { key: 'Fajr', name: isEnglish ? 'Fajr' : 'الفجر', time: prayerTimes.Fajr, icon: Sunrise },
            { key: 'Sunrise', name: isEnglish ? 'Sunrise' : 'الشروق', time: prayerTimes.Sunrise, icon: Sunrise },
            { key: 'Dhuhr', name: isEnglish ? 'Dhuhr' : 'الظهر', time: prayerTimes.Dhuhr, icon: Sun },
            { key: 'Asr', name: isEnglish ? 'Asr' : 'العصر', time: prayerTimes.Asr, icon: Sun },
            { key: 'Maghrib', name: isEnglish ? 'Maghrib' : 'المغرب', time: prayerTimes.Maghrib, icon: Sunset },
            { key: 'Isha', name: isEnglish ? 'Isha' : 'العشاء', time: prayerTimes.Isha, icon: Moon },
        ].map(p => {
            if (!p.time) return { ...p, date: new Date(), minutes: 0 };
            const [h, m] = p.time.split(':').map(Number);
            const date = new Date();
            date.setHours(h, m, 0, 0);
            return { ...p, date, minutes: h * 60 + m };
        });
    }, [prayerTimes, isEnglish]);

    // Calculate next prayer, previous prayer & interval progress
    const nextPrayerData = useMemo(() => {
        if (schedule.length === 0) return null;
        const now = currentTime;
        let nextPrayerIndex = schedule.findIndex(p => p.date > now);
        let isNextDay = false;
        
        if (nextPrayerIndex === -1) {
            nextPrayerIndex = 0;
            isNextDay = true;
        }

        const nextPrayer = schedule[nextPrayerIndex];
        let prevPrayerIndex = nextPrayerIndex === 0 ? schedule.length - 1 : nextPrayerIndex - 1;
        const prevPrayer = schedule[prevPrayerIndex];

        let diffMs = nextPrayer.date.getTime() - now.getTime();
        if (isNextDay) diffMs += 24 * 60 * 60 * 1000;
        
        const hours = Math.floor(diffMs / (1000 * 60 * 60));
        const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);

        // Interval calculation
        let prevTime = prevPrayer.date.getTime();
        if (nextPrayerIndex === 0 && !isNextDay) {
            prevTime -= 24 * 60 * 60 * 1000;
        }
        let totalIntervalMs = (nextPrayer.date.getTime() + (isNextDay ? 24 * 60 * 60 * 1000 : 0)) - prevTime;
        let elapsedMs = now.getTime() - prevTime;
        let progressPercent = Math.min(100, Math.max(0, Math.round((elapsedMs / totalIntervalMs) * 100)));
        
        return { nextPrayer, prevPrayer, hours, minutes, seconds, nextPrayerIndex, progressPercent };
    }, [schedule, currentTime]);

    const nextP = nextPrayerData?.nextPrayer;
    const NextIcon = nextP?.icon || Clock;

    // Mood styles per next prayer
    const moodTheme = useMemo(() => {
        const key = nextP?.key || 'Fajr';
        switch (key) {
            case 'Fajr':
                return {
                    bgGrad: 'from-[#07152e] via-[#0f244a] to-[#050e1f]',
                    glowColor: 'rgba(99, 102, 241, 0.3)',
                    borderColor: 'border-indigo-500/35',
                    badgeBg: 'bg-indigo-500/25 text-indigo-200 border-indigo-400/40',
                    timeBg: 'bg-indigo-950/90 text-indigo-200 border-indigo-400/40',
                    barColor: 'from-indigo-500 via-sky-400 to-indigo-300'
                };
            case 'Sunrise':
                return {
                    bgGrad: 'from-[#281505] via-[#422008] to-[#120a03]',
                    glowColor: 'rgba(245, 158, 11, 0.3)',
                    borderColor: 'border-amber-500/35',
                    badgeBg: 'bg-amber-500/25 text-amber-200 border-amber-400/40',
                    timeBg: 'bg-amber-950/90 text-amber-200 border-amber-400/40',
                    barColor: 'from-amber-500 via-yellow-400 to-amber-200'
                };
            case 'Dhuhr':
                return {
                    bgGrad: 'from-[#032d22] via-[#084534] to-[#021a13]',
                    glowColor: 'rgba(16, 185, 129, 0.3)',
                    borderColor: 'border-emerald-500/35',
                    badgeBg: 'bg-emerald-500/25 text-emerald-200 border-emerald-400/40',
                    timeBg: 'bg-emerald-950/90 text-emerald-200 border-emerald-400/40',
                    barColor: 'from-emerald-500 via-teal-300 to-emerald-200'
                };
            case 'Asr':
                return {
                    bgGrad: 'from-[#241704] via-[#3d2708] to-[#100a02]',
                    glowColor: 'rgba(217, 119, 6, 0.3)',
                    borderColor: 'border-orange-500/35',
                    badgeBg: 'bg-orange-500/25 text-orange-200 border-orange-400/40',
                    timeBg: 'bg-orange-950/90 text-orange-200 border-orange-400/40',
                    barColor: 'from-orange-500 via-amber-400 to-orange-200'
                };
            case 'Maghrib':
                return {
                    bgGrad: 'from-[#2d071a] via-[#480c29] to-[#17030e]',
                    glowColor: 'rgba(244, 63, 94, 0.3)',
                    borderColor: 'border-rose-500/35',
                    badgeBg: 'bg-rose-500/25 text-rose-200 border-rose-400/40',
                    timeBg: 'bg-rose-950/90 text-rose-200 border-rose-400/40',
                    barColor: 'from-rose-500 via-pink-400 to-rose-200'
                };
            case 'Isha':
            default:
                return {
                    bgGrad: 'from-[#150738] via-[#240d54] to-[#0e0326]',
                    glowColor: 'rgba(168, 85, 247, 0.3)',
                    borderColor: 'border-purple-500/35',
                    badgeBg: 'bg-purple-500/25 text-purple-200 border-purple-400/40',
                    timeBg: 'bg-purple-950/90 text-purple-200 border-purple-400/40',
                    barColor: 'from-purple-500 via-indigo-400 to-purple-200'
                };
        }
    }, [nextP]);

    return (
        <div className="w-full relative z-20 font-sans my-2 select-none" dir={isEnglish ? 'ltr' : 'rtl'}>
            <motion.div 
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 220, damping: 22 }}
                className={`w-full bg-gradient-to-b ${moodTheme.bgGrad} border ${moodTheme.borderColor} p-4 sm:p-5 flex flex-col gap-4 shadow-2xl relative overflow-hidden backdrop-blur-2xl`}
                style={{ borderRadius: `${settings?.widgetBorderRadius ?? 28}px` }}
            >
                {/* Toast Notification Popup */}
                <AnimatePresence>
                    {toastMessage && (
                        <motion.div
                            initial={{ opacity: 0, y: -10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -10, scale: 0.95 }}
                            className="absolute top-3 inset-x-4 z-50 py-2.5 px-4 bg-emerald-600 text-white font-bold text-xs rounded-2xl shadow-xl text-center border border-emerald-400/30 flex items-center justify-center gap-2"
                        >
                            <Bell className="w-4 h-4" />
                            <span>{toastMessage}</span>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Ambient Soft Mesh Glows */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden z-0" style={{ borderRadius: `${settings?.widgetBorderRadius ?? 28}px` }}>
                    <div 
                        className="absolute -top-20 right-0 w-72 h-72 rounded-full blur-[90px] opacity-30 pointer-events-none" 
                        style={{ backgroundColor: moodTheme.glowColor }}
                    />
                    <div 
                        className="absolute -bottom-20 left-0 w-72 h-72 rounded-full blur-[100px] opacity-25 pointer-events-none" 
                        style={{ backgroundColor: activeAccentColor }}
                    />
                </div>

                {/* ================= SECTION 1: ELEGANT USER PROFILE TOP BAR ================= */}
                <div className="relative z-10 flex items-center justify-between gap-3 pt-1">
                    {/* Profile Avatar & Greeting */}
                    <div 
                        onClick={() => {
                            if (onOpenProfile) {
                                if ('vibrate' in navigator) navigator.vibrate(12);
                                onOpenProfile();
                            }
                        }}
                        className="flex items-center gap-3 cursor-pointer group/avatar active:scale-98 transition-transform min-w-0"
                    >
                        {/* Avatar */}
                        <div className="relative shrink-0">
                            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md border border-white/25 ring-2 ring-emerald-500/25 flex items-center justify-center relative z-10 overflow-hidden shadow-xl group-hover/avatar:border-emerald-400/60 transition-colors">
                                {(profile as any).avatar || profile.profileImage ? (
                                    <img 
                                        src={(profile as any).avatar || profile.profileImage} 
                                        alt={profile.name || "User Avatar"} 
                                        className="w-full h-full object-cover" 
                                        referrerPolicy="no-referrer"
                                    />
                                ) : (
                                    <div className="w-full h-full bg-gradient-to-tr from-emerald-600 via-teal-500 to-emerald-400 flex items-center justify-center text-white font-black text-lg shadow-inner">
                                        {profile.name ? profile.name.trim().charAt(0).toUpperCase() : <User className="w-6 h-6 text-white" />}
                                    </div>
                                )}
                            </div>
                            <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#0a0c12] border border-white/40 flex items-center justify-center z-20">
                                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                            </div>
                        </div>

                        {/* Welcome Text */}
                        <div className="flex flex-col text-start min-w-0">
                            <div className="flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 w-fit mb-0.5">
                                {isNight ? (
                                    <Moon className="w-3 h-3 text-indigo-300" />
                                ) : (
                                    <Sun className="w-3 h-3 text-amber-300" />
                                )}
                                <span className="text-[11px] font-bold text-white/95 font-sans truncate">
                                    {dynamicGreeting}
                                </span>
                            </div>
                            <h1 className="text-base sm:text-lg font-bold font-amiri text-white leading-tight truncate group-hover/avatar:text-emerald-300 transition-colors">
                                {profile.name || (isEnglish ? 'O Seeker of Good' : 'يا باغي الخير')}
                            </h1>
                        </div>
                    </div>

                    {/* Streak & Status Badge */}
                    <div className="flex items-center gap-2 shrink-0">
                        {profile.streak > 0 && (
                            <motion.div 
                                whileTap={{ scale: 0.95 }}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-amber-500/20 border border-amber-500/35 text-amber-300 font-sans shadow-md"
                            >
                                <Flame className="w-4 h-4 fill-current text-amber-400 animate-pulse" />
                                <span className="text-xs font-black font-mono leading-none">
                                    {toArabicNumerals(profile.streak)}
                                </span>
                            </motion.div>
                        )}
                    </div>
                </div>

                {/* ================= SECTION 2: DATES & LOCATION INTEGRATED STRIP ================= */}
                <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {/* Dates Pill */}
                    <div className="flex items-center gap-2 text-start bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl px-3 py-2 justify-between">
                        <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-7 h-7 rounded-xl bg-amber-500/20 border border-amber-500/35 flex items-center justify-center text-amber-300 shrink-0 shadow-sm">
                                <Calendar className="w-4 h-4" />
                            </div>
                            <div className="flex flex-col min-w-0">
                                <span className="text-xs font-bold text-white font-amiri leading-tight truncate">
                                    {getHijriDate(settings.language)}
                                </span>
                                <span className="text-[10px] font-medium text-white/75 font-mono tracking-wider truncate">
                                    {getGregorianDate(settings.language)}
                                </span>
                            </div>
                        </div>

                        <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-300 bg-emerald-500/20 border border-emerald-500/30 px-2 py-0.5 rounded-full shrink-0">
                            <ShieldCheck className="w-3 h-3 text-emerald-300" />
                            <span>مواقيت دقيقة</span>
                        </div>
                    </div>

                    {/* GPS Location Pill */}
                    <div 
                        onClick={() => onOpenPrayerTimes && onOpenPrayerTimes()}
                        className="flex items-center justify-between gap-2 text-emerald-300 text-xs font-bold min-w-0 bg-emerald-500/15 border border-emerald-500/30 hover:border-amber-400/50 transition-all cursor-pointer px-3 py-2 rounded-2xl"
                    >
                        <div className="flex items-center gap-2 min-w-0">
                            <MapPin className="w-4 h-4 text-emerald-400 shrink-0 animate-pulse" />
                            <span className="truncate text-white font-medium">{locationName}</span>
                        </div>
                        <span className="text-[9px] font-mono text-emerald-300/80 bg-emerald-400/10 px-2 py-0.5 rounded-md shrink-0 border border-emerald-400/20">
                            {isEnglish ? "GPS Active" : "محدد بالـ GPS"}
                        </span>
                    </div>
                </div>

                {/* ================= SECTION 3: HERO PRAYER SPOTLIGHT CARD ================= */}
                <div 
                    onClick={() => onOpenPrayerTimes && onOpenPrayerTimes()}
                    className="relative z-10 w-full bg-white/[0.08] backdrop-blur-xl border border-white/20 p-4 sm:p-5 cursor-pointer hover:border-amber-400/50 transition-all group/prayerCard overflow-hidden shadow-xl flex flex-col gap-3.5"
                    style={{ borderRadius: `${Math.max(12, (settings?.widgetBorderRadius ?? 28) - 6)}px` }}
                >
                    {/* Top Row: Next Prayer Spotlight Header & Live Digital Countdown */}
                    <div className="flex items-center justify-between gap-3">
                        {/* Prayer Name & Time Badge */}
                        <div className="flex items-center gap-3 min-w-0">
                            <div className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 shadow-lg ${moodTheme.badgeBg}`}>
                                <NextIcon className="w-5 h-5" />
                            </div>
                            <div className="flex flex-col text-start min-w-0">
                                <span className="text-[11px] font-extrabold text-white/75 uppercase tracking-wider font-sans flex items-center gap-1.5">
                                    <Clock className="w-3.5 h-3.5 text-amber-300" />
                                    {isEnglish ? 'Next Prayer' : 'الصلاة القادمة'}
                                </span>
                                <div className="flex items-center gap-2 mt-1 flex-wrap">
                                    <h3 className="text-xl sm:text-2xl font-bold font-amiri text-white leading-none whitespace-nowrap">
                                        {nextP?.name || (isEnglish ? 'Dhuhr' : 'الظهر')}
                                    </h3>
                                    <span className={`text-xs sm:text-sm font-mono font-bold px-2.5 py-1 rounded-xl border shrink-0 whitespace-nowrap shadow-sm ${moodTheme.timeBg}`}>
                                        {formatTime(nextP?.time)}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Live Countdown Timer & Share Card Trigger */}
                        <div className="flex items-center gap-2 shrink-0">
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleSharePrayers();
                                }}
                                className="w-10 h-10 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white flex items-center justify-center active:scale-90 transition-all cursor-pointer shadow-md"
                                title={isEnglish ? "Share Today's Prayers as Card" : "مشاركة مواقيت اليوم كبطاقة مصممة"}
                            >
                                <Share2 className="w-4 h-4 text-amber-300" />
                            </button>

                            {nextPrayerData && (
                                <div className="flex flex-col items-end text-end shrink-0">
                                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-amber-400/20 border border-amber-400/40 text-amber-300 shadow-md">
                                        <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                                        <span className="text-sm sm:text-base font-black font-mono tracking-wider dir-ltr">
                                            {formatNumber(String(nextPrayerData.hours).padStart(2, '0'))}:
                                            {formatNumber(String(nextPrayerData.minutes).padStart(2, '0'))}:
                                            {formatNumber(String(nextPrayerData.seconds).padStart(2, '0'))}
                                        </span>
                                    </div>
                                    <span className="text-[10px] font-bold text-white/75 mt-1 font-sans">
                                        {isEnglish ? 'Remaining' : 'متبقي على الأذان'}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Progress Bar Toward Next Prayer */}
                    {nextPrayerData && (
                        <div className="w-full">
                            <div className="flex justify-between items-center text-[11px] font-bold text-white/85 mb-1 px-0.5 font-sans">
                                <span>المؤشر إلى أذان {nextP?.name}</span>
                                <span className="font-mono text-amber-300">{formatNumber(nextPrayerData.progressPercent)}%</span>
                            </div>
                            <div className="w-full h-2 rounded-full bg-black/40 overflow-hidden relative border border-white/15">
                                <motion.div 
                                    initial={{ width: 0 }}
                                    animate={{ width: `${nextPrayerData.progressPercent}%` }}
                                    transition={{ duration: 1, ease: "easeOut" }}
                                    className={`h-full rounded-full bg-gradient-to-r ${moodTheme.barColor}`}
                                />
                            </div>
                        </div>
                    )}

                    {/* Organized 3-Column Mobile / 6-Column Desktop Prayer Times Grid */}
                    <div className="w-full grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-2.5 pt-1" dir={isEnglish ? 'ltr' : 'rtl'}>
                        {schedule.map((item) => {
                            const isNext = nextP?.key === item.key;
                            const ItemIcon = item.icon;
                            const isMuted = notifications[item.key] === false;

                            return (
                                <motion.div
                                    key={item.key}
                                    whileTap={{ scale: 0.96 }}
                                    className={`p-2.5 sm:p-3 rounded-2xl border flex flex-col justify-between transition-all relative ${
                                        isNext 
                                            ? 'bg-amber-500/25 border-amber-400/80 text-white shadow-xl ring-1 ring-amber-400/40' 
                                            : 'bg-white/[0.06] border-white/15 hover:bg-white/10 text-white/90'
                                    }`}
                                >
                                    {/* Card Header: Icon + Bell Alert Toggle */}
                                    <div className="flex items-center justify-between w-full mb-1.5">
                                        <div className={`p-1.5 rounded-xl border ${isNext ? 'bg-amber-400/20 border-amber-400/40 text-amber-300' : 'bg-white/10 border-white/15 text-white/70'}`}>
                                            <ItemIcon className="w-3.5 h-3.5" />
                                        </div>
                                        <button
                                            onClick={(e) => toggleNotification(e, item.key)}
                                            className={`p-1.5 rounded-xl border transition-all cursor-pointer ${
                                                isMuted 
                                                    ? 'bg-rose-500/20 border-rose-500/30 text-rose-300' 
                                                    : isNext 
                                                        ? 'bg-amber-400/20 border-amber-400/40 text-amber-300' 
                                                        : 'bg-white/5 border-white/10 text-white/50 hover:text-white'
                                            }`}
                                            title={isMuted ? (isEnglish ? "Enable alert" : "تفعيل التنبيه") : (isEnglish ? "Mute alert" : "كتم التنبيه")}
                                        >
                                            {isMuted ? <BellOff className="w-3 h-3" /> : <Bell className="w-3 h-3" />}
                                        </button>
                                    </div>

                                    {/* Prayer Title */}
                                    <span className={`text-xs sm:text-sm font-bold font-sans tracking-tight mb-1 text-start ${isNext ? 'text-amber-200 font-black' : 'text-white/90'}`}>
                                        {item.name}
                                    </span>

                                    {/* Prayer Time Pill */}
                                    <div className={`text-[11px] sm:text-xs font-bold font-mono px-1.5 py-1 rounded-xl text-center w-full border whitespace-nowrap ${
                                        isNext 
                                            ? 'bg-amber-400/25 border-amber-400/50 text-amber-300 shadow-sm' 
                                            : 'bg-black/25 border-white/10 text-white/85'
                                    }`}>
                                        {formatTime(item.time)}
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            </motion.div>

            <CardShareModal
                isOpen={isShareModalOpen}
                onClose={() => setIsShareModalOpen(false)}
                data={shareData}
                isEnglish={isEnglish}
            />
        </div>
    );
};

export default HomeHeader;
