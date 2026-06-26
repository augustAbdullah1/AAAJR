import React, { useState, useEffect, useMemo, useRef } from 'react';
import type { Settings, Profile, PrayerTimes, QuranUserData, Tab } from '../../types';

interface HomeTabProps {
    settings: Settings;
    setSettings: React.Dispatch<React.SetStateAction<Settings>>;
    profile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
    onNavigate: (tab: Tab, params?: any) => void;
    setIsTabBarVisible: (visible: boolean) => void;
    onOpenPrayerTimes?: () => void;
    onOpenProfile?: () => void;
    onOpenThemes?: () => void;
    onOpenSearch?: () => void;
}
import { getPrayerTimes } from '../../services/prayerTimeService';
import { SURAH_START_PAGES, HADITHS, PREMIUM_BACKGROUNDS } from '../../constants';
import useLocalStorage from '../../hooks/useLocalStorage';
import { getSurahList } from '../../services/quranService';
import { motion, AnimatePresence, useScroll, Reorder } from 'framer-motion';
import { FinderSearch } from '../ui/FinderSearch';
import { QuranIcon, TasbihIcon, DuasIcon } from '../icons/TabIcons'; 
import { useTranslation, toArabicNumerals, useNumberFormatter } from '../../translations';
import { QuickActions } from '../home/QuickActions';
import { Plus, BookOpen, Calendar as CalendarIcon, Star, Sunrise, Sun, Sunset, Moon, Clock, Radio, Play, Pause, Activity, Sparkles, Navigation, Instagram, Youtube, Twitter, Share2, Check, X, RefreshCw, Zap, Link, ExternalLink, HelpCircle, Laptop, Download, ShieldCheck, Copy, BookHeart, Target, Compass, BookOpen as BookOpenIcon, Search, Map, Heart, MapPin, Settings as SettingsIcon, Settings2, Info, Star as StarFull, ChevronLeft, ChevronRight, User, Quote, Layout, Palette, Edit3, MoveUp, MoveDown, Eye, EyeOff, Bell, ListTodo, Volume2, Award, Flame, Headphones, History } from 'lucide-react';
import { EditableWidget } from '../home/EditableWidget';
import ArabChroniclesTab from './ArabChroniclesTab';
import { HomeHeader } from '../home/HomeHeader';
import AsmaulHusnaTab from './AsmaulHusnaTab';
import QuranRadioTab from './QuranRadioTab';
import SettingsTab from './SettingsTab';
import SunnahGuideTab from './SunnahGuideTab';
import AboutTab from './AboutTab';
import CalendarTab from './CalendarTab';
import JourneyMapTab from './JourneyMapTab';
import QiblaTab from './QiblaTab';
import ProphetsTab from './ProphetsTab';
import HadithSearchTab from './HadithSearchTab';
import IstikharaTab from './IstikharaTab';
import TafsirTab from './TafsirTab';
import TafsirBooksTab from './TafsirBooksTab';
import BackButton from '../ui/BackButton';
import TiltCard from '../ui/TiltCard';
import Toast from '../ui/Toast';

import { logActivity } from '../../services/activityService';

const format12Hour = (timeStr: string) => {
    if (!timeStr) return '';
    const [h, m] = timeStr.split(':').map(Number);
    const ampm = h >= 12 ? 'م' : 'ص';
    const hours12 = h % 12 || 12;
    return `${hours12}:${m.toString().padStart(2, '0')} ${ampm}`;
};

const THEME_BG_CLASSES: Record<string, string> = {
    purple: 'bg-purple-500',
    emerald: 'bg-emerald-500',
    sky: 'bg-sky-500',
    amber: 'bg-amber-500',
    indigo: 'bg-indigo-500',
    rose: 'bg-rose-500',
    teal: 'bg-teal-500',
    orange: 'bg-orange-500'
};

const THEME_GRADIENT_CLASSES: Record<string, string> = {
    purple: 'from-purple-500/10',
    emerald: 'from-emerald-500/10',
    sky: 'from-sky-500/10',
    amber: 'from-amber-500/10',
    indigo: 'from-indigo-500/10',
    rose: 'from-rose-500/10',
    teal: 'from-teal-500/10',
    orange: 'from-orange-500/10'
};

const STAT_TEXT_CLASSES: Record<string, string> = {
    indigo: 'text-indigo-400',
    emerald: 'text-emerald-400',
    amber: 'text-amber-400'
};

const GlassCard: React.FC<{ 
    children: React.ReactNode, 
    className?: string, 
    onClick?: () => void, 
    settings: Settings,
    backgroundUrl?: string,
    accentColor?: string,
    styleTheme?: string
}> = ({ children, className = '', onClick, backgroundUrl, accentColor, settings }) => {
    return (
        <motion.div 
            whileHover={onClick ? { y: -2, scale: 1.01 } : {}}
            whileTap={onClick ? { scale: 0.98 } : {}}
            onClick={onClick}
            className={`relative overflow-hidden transition-all duration-300 ${onClick ? 'cursor-pointer' : ''} border border-white/30 dark:border-white/[0.08] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.3),_inset_0_4px_12px_rgba(255,255,255,0.15)] bg-white/10 dark:bg-black/25 backdrop-blur-[35px] rounded-[2.5rem] text-[var(--card-text)] ${className}`}
        >
            {/* Highly-realistic Liquid Glass frosted specular reflections */}
            {!settings.isSeniorMode && (
                <>
                    <div className="absolute top-1 left-6 right-6 h-[25%] bg-gradient-to-b from-white/20 to-transparent rounded-full opacity-60 dark:opacity-30 blur-[2px] pointer-events-none -z-10" />
                    <div className="absolute inset-2 border-t border-l border-white/20 rounded-[2.3rem] opacity-50 pointer-events-none blur-[1px] -z-10" />
                    
                    {/* Floating Fluid Liquid Blob behind inside the card */}
                    {!settings.reducedMotion && (
                        <motion.div
                            animate={{
                                scale: [0.95, 1.1, 0.95],
                                opacity: [0.3, 0.5, 0.3],
                            }}
                            transition={{ duration: 8 + Math.random() * 4, repeat: Infinity, ease: "easeInOut" }}
                            className="absolute -right-12 -bottom-12 w-36 h-36 bg-gradient-to-br from-emerald-500/20 via-teal-500/10 to-transparent blur-[20px] pointer-events-none -z-10"
                        />
                    )}
                </>
            )}

            {/* Illustrative Background */}
            {backgroundUrl && (
                <div className="absolute inset-0 z-0 pointer-events-none">
                    <img src={backgroundUrl} className="w-full h-full object-cover opacity-10 dark:opacity-20 transition-opacity duration-700 scale-105 group-hover:scale-100 mix-blend-luminosity grayscale" />
                    <div className="absolute inset-0 bg-gradient-to-t from-white dark:from-zinc-900 via-white/80 dark:via-zinc-900/80 to-transparent" />
                    {accentColor && <div className="absolute inset-0 opacity-5 mix-blend-overlay" style={{ backgroundColor: accentColor }} />}
                </div>
            )}
            
            <div className="relative z-10 w-full p-2">{children}</div>
        </motion.div>
    );
};

const getHijriDate = () => {
    const hijriFormatter = new Intl.DateTimeFormat('ar-SA-u-ca-islamic', {
        day: 'numeric', month: 'long', year: 'numeric'
    });
    return hijriFormatter.format(new Date());
};

const AppLogo: React.FC<{ style: 'modern' | 'classic' | 'geometric' | 'abstract', size?: number }> = ({ style, size = 32 }) => {
    switch (style) {
        case 'classic':
            return (
                <div className="flex items-center justify-center bg-emerald-900/40 rounded-xl p-2 border border-emerald-500/20">
                    <Sparkles className="text-emerald-500" style={{ width: size, height: size }} />
                </div>
            );
        case 'geometric':
            return (
                <div className="relative" style={{ width: size + 8, height: size + 8 }}>
                    <div className="absolute inset-0 bg-sky-500/20 rotate-45 rounded-lg border border-sky-500/40" />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <Activity className="text-sky-400" style={{ width: size - 4, height: size - 4 }} />
                    </div>
                </div>
            );
        case 'abstract':
            return (
                <div className="relative group" style={{ width: size + 10, height: size + 10 }}>
                    <div className="absolute inset-0 bg-purple-500/20 rounded-full blur-sm group-hover:blur-md transition-all" />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-4 h-4 bg-purple-400 rounded-sm rotate-12" />
                        <div className="w-4 h-4 bg-purple-600 rounded-sm -rotate-12 -ml-2" />
                    </div>
                </div>
            );
        case 'modern':
        default:
            return (
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[var(--theme-accent)] to-[var(--theme-accent)]/60 flex items-center justify-center shadow-lg shadow-[var(--theme-accent)]/20">
                    <Zap className="w-6 h-6 text-[var(--card-text)]" />
                </div>
            );
    }
};

const ElegantSectionHeader: React.FC<{ icon: React.ReactNode; title: string; subtitle?: string; accentColor?: string }> = ({ icon, title, subtitle, accentColor = 'var(--theme-accent)' }) => {
    return (
        <div className="flex items-center justify-between w-full px-2 mb-1.5 select-none" dir="rtl">
            <div className="flex items-center gap-3">
                {/* Accent Point with Ripple effect */}
                <div className="relative flex items-center justify-center shrink-0">
                    <span className="absolute inline-flex h-4 w-4 rounded-full opacity-35 animate-ping" style={{ backgroundColor: accentColor }}></span>
                    <div className="relative w-8.5 h-8.5 rounded-[12px] bg-white/40 dark:bg-white/[0.03] backdrop-blur-md border border-white/40 dark:border-white/[0.06] flex items-center justify-center text-gray-700 dark:text-zinc-300 shadow-[0_4px_12px_rgba(0,0,0,0.04)]">
                        {icon}
                    </div>
                </div>
                <div className="flex flex-col text-right">
                    <h2 className="text-xs font-black text-gray-900 dark:text-white tracking-wide">
                        {title}
                    </h2>
                    {subtitle && (
                        <p className="text-[9px] font-black text-gray-400 dark:text-zinc-500 tracking-wider uppercase mt-0.5 opacity-80 font-mono">
                            {subtitle}
                        </p>
                    )}
                </div>
            </div>
            {/* Elegant fading line divider */}
            <div className="flex-1 h-px bg-gradient-to-l from-transparent via-gray-200/40 dark:via-white/[0.05] to-transparent mr-4" />
        </div>
    );
};

const CustomNextPrayer: React.FC<{ 
    settings: Settings,
    setSettings: React.Dispatch<React.SetStateAction<Settings>>,
    prayerTimes: PrayerTimes | null, 
    onNavigate?: () => void, 
    onOpenProfile?: () => void,
    onOpenThemes?: () => void,
    profile: Profile,
    setProfile?: React.Dispatch<React.SetStateAction<Profile>>,
    isEditingWidgets?: boolean,
    setIsEditingWidgets?: (v: boolean) => void,
    size?: string,
    styleTheme?: string
}> = ({ settings, setSettings, prayerTimes, onNavigate, onOpenProfile, onOpenThemes, profile, setProfile, isEditingWidgets, setIsEditingWidgets, size = '4x2', styleTheme }) => {
    const t = useTranslation();
    const formatNumber = useNumberFormatter(settings);
    
    const formatTime = (timeStr: string | undefined, compact = false): string => {
        if (!timeStr) return '--:--';
        const tf = settings.timeFormat || '12';
        if (tf === '12') {
            const [h, m] = timeStr.split(':');
            const hour = parseInt(h);
            const convertedHour = ((hour + 11) % 12 + 1);
            if (compact) {
                return `${formatNumber(convertedHour.toString())}:${formatNumber(m)}`;
            }
            const suffix = hour >= 12 ? 'م' : 'ص';
            return `${formatNumber(convertedHour.toString())}:${formatNumber(m)} ${suffix}`;
        }
        return formatNumber(timeStr);
    };

    const [currentTime, setCurrentTime] = useState(new Date());
    const [isSocialModalOpen, setIsSocialModalOpen] = useState(false);
    
    // Social Accounts states
    const [instaInput, setInstaInput] = useState(profile.instagramUsername || '');
    const [tiktokInput, setTiktokInput] = useState(profile.tiktokUsername || '');
    const [ytInput, setYtInput] = useState(profile.youtubeUsername || '');
    const [twitterInput, setTwitterInput] = useState(profile.twitterUsername || '');

    const [isSaving, setIsSaving] = useState<Record<string, boolean>>({});
    const [toastMessage, setToastMessage] = useState<string | null>(null);

    // Widget Shape Editing State
    const SHAPES = ['classic', 'modern', 'minimal', 'neon', 'calligraphy', 'liquid_glass'];
    const [isEditingShape, setIsEditingShape] = useState(false);
    const [previewShapeIndex, setPreviewShapeIndex] = useState(() => {
        const currentShape = settings.prayerWidgetShape || 'classic';
        return Math.max(0, SHAPES.indexOf(currentShape));
    });

    const handleSaveShape = () => {
        setSettings(prev => ({ ...prev, prayerWidgetShape: SHAPES[previewShapeIndex] as any }));
        setIsEditingShape(false);
        showToast('تم حفظ الحلة بنجاح! ✨');
    };

    // Compute real stats from localStorage or fall back to default stylized placeholders
    const simulatedStats = useMemo(() => {
        const stats = {
            instagram: { followers: formatNumber('12.5K'), likes: formatNumber('42.2K'), posts: formatNumber('76') + ' منشور' },
            tiktok: { followers: formatNumber('45K'), likes: formatNumber('150K'), videos: formatNumber('34') + ' مقطع' },
            youtube: { subscribers: formatNumber('8.2K'), views: formatNumber('98K'), videos: formatNumber('12') + ' حلقة' },
            twitter: { followers: formatNumber('3.1K'), tweets: formatNumber('212') + ' تغريدة' }
        };

        const platforms = ['instagram', 'tiktok', 'youtube', 'twitter'] as const;
        platforms.forEach(p => {
            try {
                const cached = localStorage.getItem(`${p}_profile_real`);
                if (cached) {
                    const parsed = JSON.parse(cached);
                    if (parsed.followers) {
                        if (p === 'instagram') stats.instagram.followers = parsed.followers;
                        else if (p === 'tiktok') stats.tiktok.followers = parsed.followers;
                        else if (p === 'youtube') stats.youtube.subscribers = parsed.followers;
                        else if (p === 'twitter') stats.twitter.followers = parsed.followers;
                    }
                    if (parsed.postsCount) {
                        if (p === 'instagram') stats.instagram.posts = `${parsed.postsCount} منشور`;
                        else if (p === 'tiktok') stats.tiktok.videos = `${parsed.postsCount} مقطع`;
                        else if (p === 'youtube') stats.youtube.videos = `${parsed.postsCount} حلقة`;
                        else if (p === 'twitter') stats.twitter.tweets = `${parsed.postsCount} تغريدة`;
                    }
                }
            } catch (e) {
                console.error(e);
            }
        });
        return stats;
    }, [profile]);

    const getSocialLink = (platform: string, username: string) => {
        const cleanUser = username.trim().replace(/[@\s]/g, '');
        switch(platform) {
            case 'instagram': return `https://instagram.com/${cleanUser}`;
            case 'tiktok': return `https://tiktok.com/@${cleanUser}`;
            case 'youtube': return `https://youtube.com/@${cleanUser}`;
            case 'twitter': return `https://twitter.com/${cleanUser}`;
            default: return '#';
        }
    };

    const showToast = (msg: string) => {
        setToastMessage(msg);
        setTimeout(() => setToastMessage(null), 3500);
    };

    const handleSaveSocial = async (platform: 'instagram' | 'tiktok' | 'youtube' | 'twitter', value: string) => {
        if (!setProfile) return;
        const cleanVal = value.trim().replace(/[@\s]/g, '');
        if (!cleanVal) {
            showToast('يرجى إدخال اسم الحساب أولاً!');
            return;
        }

        setIsSaving(prev => ({ ...prev, [platform]: true }));
        try {
            const response = await fetch('/api/social/profile', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ platform, username: cleanVal })
            });

            if (!response.ok) throw new Error('Failed to fetch');
            const data = await response.json();

            // Store siphoned info into local storage caches
            localStorage.setItem(`${platform}_profile_real`, JSON.stringify(data));

            setProfile(prev => ({
                ...prev,
                [`${platform}Username`]: cleanVal,
                bio: data.bio || prev.bio,
                name: data.name || prev.name
            }));
            showToast(`تم بنجاح سحب تفاصيل @${cleanVal} ومزامنتها حياً في التطبيق! ⚡`);
        } catch (error) {
            console.error(error);
            // Graceful fallback to connecting the name if server api is loading/key missing
            setProfile(prev => ({
                ...prev,
                [`${platform}Username`]: cleanVal
            }));
            showToast(`تم ربط الحساب @${cleanVal}. يتعذر الاتصال بالخادم لمزامنة البايو حالياً.`);
        } finally {
            setIsSaving(prev => ({ ...prev, [platform]: false }));
        }
    };

    const handleDisconnectSocial = (platform: 'instagram' | 'tiktok' | 'youtube' | 'twitter') => {
        if (!setProfile) return;
        setProfile(prev => ({
            ...prev,
            [`${platform}Username`]: ''
        }));
        localStorage.removeItem(`${platform}_profile_real`);
        showToast(`تم قطع اتصال حساب ${platform === 'instagram' ? 'انستقرام' : platform === 'tiktok' ? 'تيك توك' : platform === 'youtube' ? 'يوتيوب' : 'تويتر/إكس'}`);
    };

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const schedule = useMemo(() => {
        if (!prayerTimes) return [];
        return [
            { key: 'Fajr', name: t('fajr'), time: prayerTimes.Fajr, icon: Sunrise },
            { key: 'Sunrise', name: t('sunrise'), time: prayerTimes.Sunrise, icon: Sunrise },
            { key: 'Dhuhr', name: t('dhuhr'), time: prayerTimes.Dhuhr, icon: Sun },
            { key: 'Asr', name: t('asr'), time: prayerTimes.Asr, icon: Sun },
            { key: 'Maghrib', name: t('maghrib'), time: prayerTimes.Maghrib, icon: Sunset },
            { key: 'Isha', name: t('isha'), time: prayerTimes.Isha, icon: Moon },
        ].map(p => {
             if (!p.time) return { ...p, date: new Date(), minutes: 0 };
             const [h, m] = p.time.split(':').map(Number);
             const date = new Date();
             date.setHours(h, m, 0, 0);
             return { ...p, date, minutes: h * 60 + m };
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

    const prayerProgress = useMemo(() => {
        if (!nextPrayerData) return 0;
        const total = 5;
        const passed = nextPrayerData.nextPrayerIndex === 0 ? 5 : nextPrayerData.nextPrayerIndex;
        return (passed / total) * 100;
    }, [nextPrayerData]);

    const [notifications, setNotifications] = useState<Record<string, boolean>>(() => {
        try {
            const cached = localStorage.getItem('prayerNotifications');
            return cached ? JSON.parse(cached) : {};
        } catch(e) {
            return {};
        }
    });

    const toggleNotification = (key: string) => {
        setNotifications(prev => {
            const next = { ...prev, [key]: !prev[key] };
            localStorage.setItem('prayerNotifications', JSON.stringify(next));
            
            const isEnglish = settings.language === 'en';
            const names: Record<string, string> = isEnglish ? {
                Fajr: 'Fajr',
                Sunrise: 'Sunrise',
                Dhuhr: 'Dhuhr',
                Asr: 'Asr',
                Maghrib: 'Maghrib',
                Isha: 'Isha'
            } : {
                Fajr: 'الفجر',
                Sunrise: 'الشروق',
                Dhuhr: 'الظهر',
                Asr: 'العصر',
                Maghrib: 'المغرب',
                Isha: 'العشاء'
            };
            const pName = names[key] || key;
            showToast(next[key] ? (isEnglish ? `Activated notifications for ${pName}! 🔔` : `تم تفعيل أدعية وتنبيه صلاة ${pName}! 🔔`) : (isEnglish ? `Muted notifications for ${pName} 🔕` : `تم كتم صوت تنبيه صلاة ${pName} 🔕`));
            return next;
        });
    };

    const currentMinutes = useMemo(() => {
        return currentTime.getHours() * 60 + currentTime.getMinutes();
    }, [currentTime]);

    const solarInfo = useMemo(() => {
        if (schedule.length === 0) return { t: 0, sunX: 150, sunY: 130, isNight: true };
        
        const fajrMinutes = schedule.find(p => p.key === 'Fajr')?.minutes || 300;
        const ishaMinutes = schedule.find(p => p.key === 'Isha')?.minutes || 1200;
        
        const isNight = currentMinutes < fajrMinutes || currentMinutes > ishaMinutes;
        
        let t = 0;
        if (!isNight) {
            t = (currentMinutes - fajrMinutes) / (ishaMinutes - fajrMinutes);
        } else {
            if (currentMinutes > ishaMinutes) {
                t = (currentMinutes - ishaMinutes) / (1440 - ishaMinutes + fajrMinutes);
            } else {
                t = (1440 - ishaMinutes + currentMinutes) / (1440 - ishaMinutes + fajrMinutes);
            }
        }
        if (t < 0) t = 0;
        if (t > 1) t = 1;
        
        const x0 = 30, y0 = 120;
        const x1 = 150, y1 = 15;
        const x2 = 270, y2 = 120;
        
        const sunX = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * x1 + t * t * x2;
        const sunY = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * y1 + t * t * y2;
        
        return { t, sunX, sunY, isNight };
    }, [schedule, currentMinutes]);

    const isEnglish = settings.language === 'en';
    const PRAYER_MOODS: Record<string, { gradient: string, glow: string, description: string, tip: string }> = {
        Fajr: {
            gradient: "from-indigo-950/40 via-blue-950/20 to-neutral-950/40 border-indigo-500/15 shadow-[0_20px_50px_rgba(99,102,241,0.08)]",
            glow: "rgba(99,102,241,0.2)",
            description: isEnglish
                ? "Fajr • Your first covenant with your Lord today, light, blessing, and the divine guardian covenant"
                : "الفجر • أول عهدك بربك اليوم، النور والبركة والعهد الإلهي الحافظ",
            tip: isEnglish
                ? "The two cool prayers (Fajr and Asr) guarantee entry to Paradise 🌅"
                : "البردين (الفجر والعصر) ضمان لدخول الجنة 🌅"
        },
        Sunrise: {
            gradient: "from-amber-950/30 via-orange-950/15 to-neutral-950/40 border-amber-500/15 shadow-[0_20px_50px_rgba(245,158,11,0.06)]",
            glow: "rgba(245,158,11,0.15)",
            description: isEnglish
                ? "Sunrise • The beginning of striving and seeking livelihood, fortify yourself with the remembrance of the Creator"
                : "الشروق • بداية السعي وطلب المعاش، حصّن نفسك بذكر الخالق جل وعلا",
            tip: isEnglish
                ? "Duha prayer is charity for every joint in your body ☀️"
                : "صلاة الضحى صدقة عن كل سلامى من مفاصلك ☀️"
        },
        Dhuhr: {
            gradient: "from-yellow-950/20 via-neutral-950/40 to-neutral-950/40 border-yellow-500/10 shadow-[0_20px_50px_rgba(234,179,8,0.04)]",
            glow: "rgba(234,179,8,0.12)",
            description: isEnglish
                ? "Dhuhr • Midday hustle for worldly life, connect with Heaven to gain blessing in your work"
                : "الظهر • انتصاف السعي في طلب الدنيا، تواصل مع السماء تنل البركة في عملك",
            tip: isEnglish
                ? "Four rak'ahs before Dhuhr are pillars to ward off boredom and lethargy 🕌"
                : "أربع ركعات لقبل الظهر ركائز لطرد السأم والفتور 🕌"
        },
        Asr: {
            gradient: "from-amber-900/15 via-zinc-950/50 to-neutral-950/40 border-amber-500/10 shadow-[0_20px_50px_rgba(217,119,6,0.04)]",
            glow: "rgba(217,119,6,0.12)",
            description: isEnglish
                ? "Asr • Observe the middle prayer, and the great reward and preservation for those who strive for it"
                : "العصر • حافظ على الصلاة الوسطى وعظيم الأجر والحفظ للمكافحين عليها",
            tip: isEnglish
                ? "Be keen on evening remembrance; it gives your heart peace, safety, and tranquility 🌿"
                : "احرص على أذكار المساء تمنح قلبك السكينة والأمان والهدوء 🌿"
        },
        Maghrib: {
            gradient: "from-red-950/20 via-neutral-950/40 to-neutral-950/40 border-red-500/15 shadow-[0_20px_50px_rgba(239,68,68,0.06)]",
            glow: "rgba(239,68,68,0.15)",
            description: isEnglish
                ? "Maghrib • Sunset and the advent of night, a pure, answered hour of prayer to thank for blessings"
                : "المغرب • غروب الشمس وإقبال الليل، ساعة دعاء طاهر متكرر مستجاب شكر الأنعام",
            tip: isEnglish
                ? "The time between Adhan and Iqamah is a treasure trove of answered supplications ✨"
                : "بين الأذان والإقامة بمثابة خزانة من كنوز الإجابة الدعوية ✨"
        },
        Isha: {
            gradient: "from-violet-950/30 via-indigo-950/20 to-neutral-950/40 border-violet-500/15 shadow-[0_20px_50px_rgba(139,92,246,0.08)]",
            glow: "rgba(139,92,246,0.2)",
            description: isEnglish
                ? "Isha • Night stillness, the day's harvest, and the record of praise and rest for the bodies"
                : "العشاء • سكون الليل وحصاد اليوم ودفتر الحمد والراحة للأبدان القانتة المتيقظة",
            tip: isEnglish
                ? "Perform Wudu and read Surah Al-Mulk to protect and save you from the grave's punishment 🌌"
                : "توضأ واقرأ سورة الملك تحميك وتنقذك من عذاب القبر 🌌"
        }
    };

    const effectiveStyle = (styleTheme && styleTheme !== 'default') ? styleTheme : (settings.globalWidgetStyle || 'glass');

    const widgetStyle = useMemo(() => {
        const styleClasses: Record<string, {bg: string, border: string, shadow: string}> = {
            glass: { bg: 'bg-[var(--card-bg)] [var(--widget-blur)]', border: 'border border-[var(--card-border)]', shadow: '' },
            neon: { bg: 'bg-[#111] [var(--widget-blur)]', border: 'border border-[var(--theme-accent)]/30 ring-1 ring-[var(--theme-accent)]/20', shadow: 'shadow-[0_0_40px_var(--theme-accent-glow)]' },
            monochrome: { bg: 'bg-gray-50 dark:bg-zinc-900 [var(--widget-blur)]', border: 'border border-[var(--card-border)]', shadow: '' },
            minimalist: { bg: 'bg-transparent ', border: 'border border-[var(--card-border)]', shadow: '' },
            midnight: { bg: 'bg-[var(--theme-primary)] ', border: 'border border-[var(--card-border)]', shadow: '' },
            sunset: { bg: 'bg-gradient-to-br from-orange-500/10 via-rose-500/10 to-purple-500/10 ', border: 'border border-[var(--card-border)]', shadow: '' },
            bordered: { bg: 'bg-transparent ', border: 'border-2 border-[var(--card-border)]', shadow: '' }
        };
        const s = styleClasses[effectiveStyle] || styleClasses.glass;
        
        return {
            radius: settings.widgetBorderRadius ?? 32,
            border: s.border,
            bg: s.bg,
            shadow: s.shadow,
            pattern: null
        };
    }, [settings.widgetBorderRadius, effectiveStyle]);

    // Local State to track checked prayers for today's dynamic habits logs
    const todayStr = new Date().toISOString().split('T')[0];
    const [processedPrayers, setProcessedPrayers] = useState<Record<string, boolean>>(() => {
        try {
            const cached = localStorage.getItem(`prayed_tracker_${todayStr}`);
            return cached ? JSON.parse(cached) : {};
        } catch(e) { return {}; }
    });

    if (!prayerTimes || !nextPrayerData) {
        return (
            <GlassCard settings={settings} className="w-full min-h-[120px] flex flex-col items-center justify-center p-4 animate-pulse">
                <Clock className="w-8 h-8 text-[var(--theme-accent)]/40 mb-2" />
                <div className="h-3 w-1/3 bg-[var(--card-text-muted)]/10 rounded-full mb-2" />
                <div className="h-2 w-1/4 bg-[var(--card-text-muted)]/5 rounded-full" />
            </GlassCard>
        );
    }

    const { nextPrayer, hours, minutes, seconds } = nextPrayerData;
    const NextIcon = nextPrayer.icon;
    const isBetaWidgets = (settings.experimentalFeatures || []).includes('holographic_widgets');

    const togglePrayedStatus = (key: string) => {
        const next = { ...processedPrayers, [key]: !processedPrayers[key] };
        setProcessedPrayers(next);
        try {
            localStorage.setItem(`prayed_tracker_${todayStr}`, JSON.stringify(next));
            if (typeof window !== 'undefined' && window.navigator && window.navigator.vibrate) {
                window.navigator.vibrate([10, 30]);
            }
            // Trigger companion experience update or level up
            if (setProfile) {
                setProfile(prev => {
                    const currentXP = prev.xp ?? 0;
                    const change = next[key] ? 15 : -15;
                    return {
                        ...prev,
                        xp: Math.max(0, currentXP + change),
                        prayersCompleted: Math.max(0, (prev.prayersCompleted ?? 0) + (next[key] ? 1 : -1))
                    };
                });
            }
            showToast(next[key] ? `تقبل الله طاعتك! تم تسجيل صلاة ${schedule.find(s => s.key === key)?.name || key} وإضافة ١٥ نقطة XP 🌟` : `تم حذف تسجيل صلاة ${schedule.find(s => s.key === key)?.name || key}`);
        } catch(e) { console.error(e); }
    };

    // Helper to calculate total prayers completed today
    const completedTodayCount = Object.values(processedPrayers).filter(Boolean).length;

    // --- RENDER SWITCH ON ACCURATE WIDGET SCALE DIMENSIONS ---
    const renderWidgetContent = () => {
        switch (size) {
            case '1x1': {
                // Tiny Square Card
                return (
                    <div className="flex flex-col items-center justify-center h-full w-full p-3 text-center relative overflow-hidden bg-transparent" onClick={onNavigate}>
                        <div className="relative mb-2">
                            <motion.div 
                                animate={{ y: [0, -3, 0] }}
                                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                                className="w-10 h-10 rounded-2xl bg-[var(--theme-accent)]/10 border border-[var(--theme-accent)]/20 flex items-center justify-center"
                            >
                                <NextIcon className="w-5 h-5 text-[var(--theme-accent)]" strokeWidth={2} />
                            </motion.div>
                        </div>
                        <h3 className="text-xs font-black font-amiri text-[var(--card-text)] leading-tight">{nextPrayer.name}</h3>
                        <span className="text-[10px] font-mono font-black text-rose-400 mt-1" dir="ltr">
                            {formatTime(nextPrayer.time, true)}
                        </span>
                    </div>
                );
            }
            case '2x1': {
                // Slim horizontal banner
                return (
                    <div className="flex items-center justify-between w-full h-full px-5 py-3 gap-3" onClick={onNavigate}>
                        {/* Countdown on Left */}
                        <div className="flex flex-col items-start font-mono text-left">
                            <span className="text-[8px] text-[var(--card-text-muted)] font-black tracking-widest uppercase">COUNTDOWN</span>
                            <span className="text-sm font-black text-[var(--card-text)]" dir="ltr">
                                {formatNumber(hours.toString().padStart(2, '0'))}:{formatNumber(minutes.toString().padStart(2, '0'))}
                            </span>
                        </div>
                        {/* Title on Right */}
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-xl bg-[var(--theme-accent)]/10 border border-[var(--theme-accent)]/20 flex items-center justify-center text-[var(--theme-accent)]">
                                <NextIcon className="w-4 h-4" />
                            </div>
                            <div className="text-right">
                                <h3 className="text-sm font-black font-amiri text-[var(--card-text)] leading-tight">{nextPrayer.name}</h3>
                                <p className="text-[9px] text-[var(--card-text-muted)] font-black mt-0.5">بعد قليل • {formatTime(nextPrayer.time)}</p>
                            </div>
                        </div>
                    </div>
                );
            }
            case '1x2': {
                // Slim vertical column layout
                return (
                    <div className="flex flex-col h-full overflow-y-auto custom-scroll w-full p-4 justify-between gap-3 bg-transparent">
                        <div className="flex items-center gap-2 border-b border-[var(--card-border)] pb-2">
                            <NextIcon className="w-4 h-4 text-[var(--theme-accent)]" />
                            <span className="text-[10px] font-black font-amiri text-[var(--card-text)]">الصلوات الخمس</span>
                        </div>
                        <div className="flex flex-col gap-1.5 flex-1 justify-center">
                            {schedule.map(p => {
                                const isNext = nextPrayer.key === p.key;
                                return (
                                    <div key={p.key} className={`flex items-center justify-between py-1 px-1.5 rounded-lg transition-all ${isNext ? 'bg-[var(--theme-accent)]/10 border border-[var(--theme-accent)]/20' : ''}`}>
                                        <span className={`text-[10px] font-bold ${isNext ? 'text-[var(--theme-accent)] font-black' : 'text-[var(--card-text-muted)]/50'}`}>{p.name}</span>
                                        <span className={`text-[9px] font-mono ${isNext ? 'text-[var(--card-text)]' : 'text-[var(--card-text-muted)]/30'}`} dir="ltr">{formatTime(p.time)}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                );
            }
            case '2x2': {
                // Square Widget
                return (
                    <div className="flex flex-col justify-between h-full w-full p-5 relative overflow-hidden bg-transparent">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xs font-black font-amiri text-[var(--card-text-muted)]/60">{isEnglish ? "Next Prayer" : "الصلاة القادمة"}</h3>
                            <button 
                                onClick={(e) => { e.stopPropagation(); toggleNotification(nextPrayer.key); }}
                                className="p-1.5 rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors"
                            >
                                <Bell className={`w-3.5 h-3.5 ${notifications[nextPrayer.key] ? 'text-emerald-400' : 'text-[var(--card-text-muted)]'}`} />
                            </button>
                        </div>
                        <div className="flex flex-col items-center text-center my-2">
                            <motion.div 
                                animate={{ scale: [1, 1.05, 1] }} 
                                transition={{ duration: 4, repeat: Infinity }}
                                className="w-12 h-12 rounded-2xl bg-[var(--theme-accent)]/15 border border-[var(--theme-accent)]/30 flex items-center justify-center mb-3 shadow-lg"
                            >
                                <NextIcon className="w-6 h-6 text-[var(--theme-accent)]" />
                            </motion.div>
                            <h4 className="text-xl font-black font-amiri text-[var(--card-text)] mb-1">{nextPrayer.name}</h4>
                            <span className="text-xs text-[var(--card-text-muted)] font-black uppercase tracking-wider">{formatTime(nextPrayer.time)}</span>
                        </div>
                        <div className="flex justify-center border-t border-[var(--card-border)] pt-3">
                            <span className="text-[10px] font-mono text-emerald-400/80 font-black tracking-widest uppercase">
                                {isEnglish ? "Rem " : "متبقي "}{formatNumber(hours.toString().padStart(2, '0'))}:{formatNumber(minutes.toString().padStart(2, '0'))}
                            </span>
                        </div>
                    </div>
                );
            }
            case '4x1': {
                // Horizontal flight-style Itinerary strip
                return (
                    <div className="flex items-center justify-between w-full h-full px-5 py-4 gap-4 overflow-x-auto scrollbar-hide">
                        <div className="flex flex-col justify-center text-right pr-2 border-l border-[var(--card-border)] ml-2">
                            <h4 className="text-xs font-black font-amiri text-[var(--theme-accent)]">{isEnglish ? "Today's Times" : "مواقيت اليوم"}</h4>
                            <span className="text-[8px] font-mono text-[var(--card-text-muted)]/40 tracking-wider">ITINERARY</span>
                        </div>
                        <div className="flex items-center gap-3 w-full justify-around">
                            {schedule.map(p => {
                                const isNext = nextPrayer.key === p.key;
                                return (
                                    <div key={p.key} className="flex flex-col items-center">
                                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${isNext ? 'bg-[var(--theme-accent)]/20 border border-[var(--theme-accent)]' : 'bg-[var(--card-bg)]'}`}>
                                            <p.icon className={`w-3.5 h-3.5 ${isNext ? 'text-[var(--theme-accent)] scale-115' : 'text-[var(--card-text-muted)]'}`} />
                                        </div>
                                        <span className={`text-[8px] font-black mt-1 ${isNext ? 'text-[var(--theme-accent)]' : 'text-[var(--card-text-muted)]/50'}`}>{p.name}</span>
                                        <span className={`text-[7px] font-mono mt-0.5 ${isNext ? 'text-[var(--card-text)] font-black' : 'text-[var(--card-text-muted)]/20'}`} dir="ltr">{formatTime(p.time)}</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                );
            }
            case '2x4': {
                // Tall Vertical Timeline with Interactive Checklist "صليتها"
                return (
                    <div className="flex flex-col h-full overflow-y-auto custom-scroll w-full p-5 gap-4 justify-between bg-transparent">
                        <div className="flex items-center justify-between border-b border-[var(--card-border)] pb-3">
                            <div className="flex items-center gap-2">
                                <ListTodo className="w-4 h-4 text-[var(--theme-accent)]" />
                                <span className="text-xs font-black font-amiri text-[var(--card-text)]">{isEnglish ? "Prayer Tracker" : "سجل الصلوات"}</span>
                            </div>
                            <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/10 inline-block">
                                {isEnglish ? `${formatNumber(completedTodayCount)}/5 Prayed` : `${formatNumber(completedTodayCount)}/٥ فروض`}
                            </span>
                        </div>

                        <div className="flex flex-col gap-3 flex-1 justify-around">
                            {schedule.filter(s => s.key !== 'Sunrise').map(p => {
                                const isNext = nextPrayer.key === p.key;
                                const isPrayed = processedPrayers[p.key];
                                return (
                                    <div 
                                        key={p.key} 
                                        onClick={() => togglePrayedStatus(p.key)}
                                        className={`flex items-center justify-between p-2 rounded-2xl border transition-all cursor-pointer ${
                                            isPrayed 
                                                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300' 
                                                : isNext 
                                                ? 'bg-[var(--theme-accent)]/5 border-[var(--theme-accent)]/20' 
                                                : 'bg-[var(--card-bg)] border-[var(--card-border)] hover:border-gray-200 dark:hover:border-zinc-700'
                                        }`}
                                    >
                                        <div className="flex items-center gap-2">
                                            <div className={`w-7 h-7 rounded-xl flex items-center justify-center transition-all ${isPrayed ? 'bg-emerald-500 text-black' : 'bg-[var(--card-bg)]'}`}>
                                                {isPrayed ? <Check size={14} className="stroke-[3]" /> : <p.icon size={13} className="text-[var(--card-text-muted)]" />}
                                            </div>
                                            <div className="text-right">
                                                <h5 className="text-xs font-bold leading-none mb-0.5">{p.name}</h5>
                                                <span className="text-[7px] opacity-45 font-mono" dir="ltr">{formatTime(p.time)}</span>
                                            </div>
                                        </div>
                                        <span className={`text-[8px] font-black px-2 py-1 rounded-full ${isPrayed ? 'bg-emerald-500/25 text-emerald-400' : 'bg-[var(--card-bg)] text-[var(--card-text-muted)]'}`}>
                                            {isPrayed ? (isEnglish ? 'Done' : 'تمت') : (isEnglish ? 'Log' : 'قيدت')}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                );
            }
            case '4x4': {
                // Ultimate giant dashboard setup
                return (
                    <div className="grid grid-cols-2 gap-4 h-full w-full p-6 text-[var(--card-text)] overflow-y-auto scrollbar-hide bg-transparent">
                        {/* Upper Right: Countdown & Next */}
                        <div className="col-span-1 bg-[var(--card-bg)] border border-[var(--card-border)] p-4 rounded-3xl flex flex-col justify-around text-right">
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-xl bg-[var(--theme-accent)]/15 flex items-center justify-center text-[var(--theme-accent)]">
                                    <NextIcon className="w-4 h-4" />
                                </div>
                                <div>
                                    <span className="text-[9px] text-[var(--card-text-muted)] font-black uppercase mt-0.5 block leading-none">{isEnglish ? "Next Prayer" : "صلاة قادمة"}</span>
                                    <h4 className="text-base font-black font-amiri mt-0.5">{nextPrayer.name}</h4>
                                </div>
                            </div>
                            <div className="my-2 border-t border-b border-[var(--card-border)] py-3 text-center">
                                <span className="text-2xl font-mono font-black" dir="ltr">
                                    {formatNumber(hours.toString().padStart(2, '0'))}:{formatNumber(minutes.toString().padStart(2, '0'))}:{formatNumber(seconds.toString().padStart(2, '0'))}
                                </span>
                            </div>
                            <p className="text-[8px] text-[var(--card-text-muted)]/60 text-center leading-relaxed">
                                {PRAYER_MOODS[nextPrayer.key]?.tip || ""}
                            </p>
                        </div>

                        {/* Upper Left: Dynamic Solar Movement Chart */}
                        <div className="col-span-1 bg-[var(--card-bg)] border border-[var(--card-border)] p-4 rounded-3xl flex flex-col items-center justify-center relative overflow-hidden">
                            <span className="text-[9px] text-[var(--card-text-muted)]/60 font-black uppercase tracking-widest absolute top-4">{isEnglish ? "Sun Path Today" : "مسار الشمس اليوم"}</span>
                            <div className="w-full h-[80px] relative mt-2">
                                <svg className="w-full h-full" viewBox="0 0 300 150">
                                    <path d="M 30,120 Q 150,15 270,120" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="3" strokeDasharray="5 5" />
                                    <path d="M 30,120 Q 150,15 270,120" fill="none" stroke="var(--theme-accent)" strokeWidth="2" pathLength={1} strokeDasharray={`${solarInfo.t} ${1 - solarInfo.t}`} className="opacity-40" />
                                    <circle cx={solarInfo.sunX} cy={solarInfo.sunY} r="6" fill={solarInfo.isNight ? "#818cf8" : "#fbbf24"} className="shadow-lg animate-pulse" />
                                </svg>
                            </div>
                            <span className="text-[9px] text-[var(--card-text-muted)] block font-black font-amiri mt-1">
                                {solarInfo.isNight ? (isEnglish ? "The sun has set and night has fallen" : "غابت الشمس وانسدل الليل") : (isEnglish ? "The sun is in the celestial dome" : "قرص الشمس في قبة الفلك")}
                            </span>
                        </div>

                        {/* Bottom Full: Habit logging interactive row */}
                        <div className="col-span-2 bg-[var(--card-bg)] border border-[var(--card-border)] p-4 rounded-3xl flex flex-col gap-3">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-black font-amiri">{isEnglish ? "Log your prayers and maintain them to seek reward" : "سجل الصلوات وحافظ عليها لطلب الأجر"}</span>
                                <span className="text-xs text-emerald-400 font-bold">{isEnglish ? `${formatNumber(completedTodayCount)} completed today` : `${completedTodayCount} صلاة مكتملة اليوم`}</span>
                            </div>
                            <div className="grid grid-cols-5 gap-2">
                                {schedule.filter(s => s.key !== 'Sunrise').map(p => {
                                    const isPrayed = processedPrayers[p.key];
                                    return (
                                        <button 
                                            key={p.key} 
                                            onClick={() => togglePrayedStatus(p.key)}
                                            className={`flex flex-col items-center p-3 rounded-2xl border transition-all ${
                                                isPrayed 
                                                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                                                    : 'bg-[var(--card-bg)] border-[var(--card-border)] hover:border-gray-200 dark:hover:border-zinc-700 text-[var(--card-text-muted)]'
                                            }`}
                                        >
                                            <p.icon className={`w-4 h-4 mb-1.5 ${isPrayed ? 'text-emerald-400' : ''}`} />
                                            <span className="text-[9px] font-black font-amiri mb-0.5">{p.name}</span>
                                            <span className="text-[7px] font-mono opacity-40">{formatTime(p.time)}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                );
            }
            default: {
                // Determine Which Shape to Layout base on previewShapeIndex or settings
                const activeShapeName = isEditingShape ? SHAPES[previewShapeIndex] : (settings.prayerWidgetShape || 'classic');
                const activeAccentColor = settings.primaryColor || '#10b981';

                const locationName = isEnglish ? "Your Location" : "موقعك الحالي"; // Ideally from settings or geolocation
                const hijriDate = new Intl.DateTimeFormat(isEnglish ? 'en-US-u-ca-islamic' : 'ar-SA-u-ca-islamic', {day: 'numeric', month: 'long', year: 'numeric'}).format(currentTime);
                const gregorianDate = new Intl.DateTimeFormat(isEnglish ? 'en-US' : 'ar-SA', {day: 'numeric', month: 'long', year: 'numeric'}).format(currentTime);

                const renderActiveShape = () => {
                    switch (activeShapeName) {
                        case 'modern':
                            return (
                                <div className="relative z-10 w-full h-full p-8 flex flex-col justify-between overflow-hidden bg-black text-white rounded-3xl">
                                    <div className="flex justify-between items-start">
                                        <div className="text-right flex-1">
                                            <h2 className="text-6xl font-black tracking-tighter mix-blend-difference">{nextPrayer.name}</h2>
                                            <div className="flex items-center gap-2 mt-2">
                                                <MapPin className="w-3 h-3 text-[var(--theme-accent)]" />
                                                <span className="text-[10px] uppercase font-mono tracking-widest text-zinc-400">{locationName}</span>
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end">
                                            <NextIcon className="w-10 h-10 text-[var(--theme-accent)] opacity-80 mb-2" strokeWidth={1} />
                                            <span className="text-[9px] text-zinc-500 font-mono" dir="ltr">{hijriDate}</span>
                                        </div>
                                    </div>
                                    <div className="flex-1 flex flex-col items-center justify-center py-4">
                                        <div className="font-mono text-7xl font-black tracking-tighter drop-shadow-2xl" style={{ color: activeAccentColor }}>
                                            {formatNumber(hours.toString().padStart(2, '0'))}<span className="opacity-50">:</span>{formatNumber(minutes.toString().padStart(2, '0'))}
                                        </div>
                                        <p className="text-[10px] text-zinc-500 mt-2">{PRAYER_MOODS[nextPrayer.key]?.tip || ""}</p>
                                    </div>
                                    <div className="grid grid-cols-6 gap-1 w-full mt-auto">
                                        {schedule.map((p) => {
                                             const isNext = nextPrayer.key === p.key;
                                             return (
                                                <div key={p.key} className={`h-1.5 rounded-full transition-all duration-700 ${isNext ? 'bg-[var(--theme-accent)] shadow-[0_0_10px_var(--theme-accent)]' : 'bg-white/10'}`} />
                                             )
                                        })}
                                    </div>
                                </div>
                            );
                        case 'minimal':
                            return (
                                <div className="relative z-10 w-full h-full p-10 flex flex-col items-center justify-center text-center font-sans overflow-hidden bg-white dark:bg-[#0f0f0f] border border-[var(--card-border)] rounded-3xl">
                                    <div className="absolute top-4 left-6 right-6 flex justify-between items-center opacity-60">
                                        <span className="text-[9px] font-amiri font-bold text-gray-500">{hijriDate}</span>
                                        <span className="text-[9px] font-sans font-bold text-gray-500">{gregorianDate}</span>
                                    </div>
                                    <div className="w-20 h-20 rounded-full border border-[var(--card-border)] flex items-center justify-center mb-6">
                                        <NextIcon className="w-8 h-8 text-gray-500" />
                                    </div>
                                    <h2 className="text-5xl font-black text-[var(--card-text)] mb-2">{nextPrayer.name}</h2>
                                    <div className="text-base text-[var(--card-text-muted)] font-mono tracking-widest" dir="ltr">
                                        {formatNumber(hours.toString().padStart(2, '0'))}:{formatNumber(minutes.toString().padStart(2, '0'))}:{formatNumber(seconds.toString().padStart(2, '0'))}
                                    </div>
                                </div>
                            );
                        case 'neon':
                            return (
                                <div className="relative z-10 w-full h-full p-8 flex flex-col justify-between items-center text-center overflow-hidden bg-zinc-950 rounded-3xl border border-[var(--theme-accent)]/20 shadow-[inset_0_0_80px_rgba(var(--theme-accent-rgb),0.1)]">
                                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-[var(--theme-accent)] rounded-full blur-[80px] opacity-20 pointer-events-none" />
                                    <div className="flex w-full justify-between items-start opacity-70 mb-4 px-2">
                                        <div className="flex items-center gap-1.5 text-[9px] font-mono text-[var(--theme-accent)]">
                                            <MapPin size={10} />
                                            <span>{locationName}</span>
                                        </div>
                                        <span className="text-[9px] font-mono text-[var(--theme-accent)]">{hijriDate}</span>
                                    </div>
                                    <NextIcon className="w-12 h-12 text-[var(--theme-accent)] mb-2 drop-shadow-[0_0_15px_var(--theme-accent)]" />
                                    <h2 className="text-6xl font-black text-white font-mono tracking-widest drop-shadow-[0_0_15px_var(--theme-accent)]">{nextPrayer.name}</h2>
                                    <div className="text-4xl font-mono text-white/90 mt-4 drop-shadow-lg" dir="ltr">
                                        {formatNumber(hours.toString().padStart(2, '0'))}:{formatNumber(minutes.toString().padStart(2, '0'))}
                                    </div>
                                </div>
                            );
                        case 'calligraphy':
                            return (
                                <div className="relative z-10 w-full h-full p-8 flex flex-col justify-center items-center text-center overflow-hidden bg-[#fbf9f6] dark:bg-[#1a1714] rounded-3xl border-2 border-[#d4af37]/20 border-double">
                                    <div className="absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-[#d4af37]/10 to-transparent" />
                                    <div className="absolute inset-x-0 bottom-0 h-4 bg-gradient-to-t from-[#d4af37]/10 to-transparent" />
                                    <span className="text-[12px] font-bold text-[#d4af37] tracking-widest mb-1 font-amiri">{isEnglish ? "Next Prayer" : "الصلاة القادمة"}</span>
                                    <span className="text-[9px] text-gray-500 mb-4 font-amiri opacity-80">{hijriDate}</span>
                                    <h2 className="text-6xl font-black text-gray-900 dark:text-[#fbf9f6] font-amiri mb-6 drop-shadow-sm">{nextPrayer.name}</h2>
                                    <div className="flex gap-4 items-center">
                                        <div className="h-px w-12 bg-[#d4af37]/40" />
                                        <div className="font-mono text-2xl text-[#d4af37] dark:text-[#d4af37]" dir="ltr">
                                            {formatNumber(hours.toString().padStart(2, '0'))}:{formatNumber(minutes.toString().padStart(2, '0'))}
                                        </div>
                                        <div className="h-px w-12 bg-[#d4af37]/40" />
                                    </div>
                                </div>
                            );
                        case 'liquid_glass':
                            return (
                                <div className="relative z-10 w-full h-full flex flex-col justify-between overflow-hidden bg-zinc-950 dark:bg-black rounded-3xl border border-white/10 p-5 select-none" style={{ minHeight: '260px' }}>
                                    {/* Liquid Glowing Blobs Background */}
                                    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                                        {/* Golden/Amber Liquid Blob */}
                                        <motion.div 
                                            animate={{ 
                                                x: [0, 40, -20, 0], 
                                                y: [0, -30, 20, 0],
                                                borderRadius: [
                                                    "30% 70% 70% 30% / 30% 30% 70% 70%",
                                                    "50% 50% 20% 80% / 20% 80% 30% 70%",
                                                    "60% 40% 70% 30% / 50% 30% 70% 50%",
                                                    "30% 70% 70% 30% / 30% 30% 70% 70%"
                                                ]
                                            }}
                                            transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                                            className="absolute -right-10 -top-10 w-52 h-52 bg-gradient-to-br from-amber-400/30 via-orange-500/20 to-yellow-300/30 blur-[40px]"
                                        />
                                        
                                        {/* Emerald/Cyan Liquid Blob */}
                                        <motion.div 
                                            animate={{ 
                                                x: [0, -30, 40, 0], 
                                                y: [0, 50, -30, 0],
                                                borderRadius: [
                                                    "50% 50% 30% 70% / 50% 60% 40% 60%",
                                                    "30% 70% 70% 30% / 40% 30% 70% 60%",
                                                    "70% 30% 50% 50% / 50% 70% 30% 50%",
                                                    "50% 50% 30% 70% / 50% 60% 40% 60%"
                                                ]
                                            }}
                                            transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
                                            className="absolute -left-10 -bottom-10 w-48 h-48 bg-gradient-to-tr from-emerald-500/25 via-teal-400/20 to-cyan-300/25 blur-[35px]"
                                        />

                                        {/* Violet/Indigo Fluid Orb in Center */}
                                        <motion.div 
                                            animate={{ 
                                                scale: [0.8, 1.1, 0.9, 0.8],
                                                borderRadius: [
                                                    "40% 60% 50% 50% / 40% 40% 60% 60%",
                                                    "60% 40% 60% 40% / 50% 60% 40% 50%",
                                                    "40% 60% 50% 50% / 40% 40% 60% 60%"
                                                ]
                                            }}
                                            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
                                            className="absolute left-1/4 top-1/4 w-40 h-40 bg-gradient-to-br from-violet-600/20 via-indigo-500/15 to-purple-400/20 blur-[45px]"
                                        />
                                    </div>

                                    {/* Frosted Glass Overlay */}
                                    <div className="absolute inset-0 z-10 bg-white/[0.04] dark:bg-black/[0.15] backdrop-blur-[24px] shadow-[inset_0_1px_1px_rgba(255,255,255,0.15),_0_8px_32px_rgba(0,0,0,0.2)] pointer-events-none rounded-3xl" />

                                    {/* Real Content Layer */}
                                    <div className="relative z-20 w-full h-full flex flex-col justify-between text-right font-sans" style={{ direction: 'rtl' }}>
                                        {/* Row 1: Location & Local Islamic Date */}
                                        <div className="flex justify-between items-start w-full">
                                            <div className="flex flex-col items-start text-left font-sans">
                                                <div className="flex items-center gap-1 text-[10px] font-black text-white/50 bg-white/5 px-2 py-0.5 rounded-full border border-white/5">
                                                    <MapPin size={9} className="text-emerald-400" />
                                                    <span>{locationName}</span>
                                                </div>
                                                <span className="text-[10px] text-white/40 mt-1 font-medium">{gregorianDate}</span>
                                            </div>
                                            
                                            <div className="flex flex-col items-end">
                                                <div className="flex items-center gap-1 text-[10px] font-black text-amber-300 font-amiri">
                                                    <Sparkles className="w-3 h-3 text-amber-300" />
                                                    <span>{hijriDate}</span>
                                                </div>
                                                <div className="text-[8px] font-mono font-black tracking-widest text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md mt-1 uppercase animate-pulse">
                                                    iOS 27 Liquid Glass ✦
                                                </div>
                                            </div>
                                        </div>

                                        {/* Row 2: Next Prayer Name & Dynamic Countdown Timer */}
                                        <div className="flex flex-col items-center justify-center my-3 text-center">
                                            {/* Subtitle */}
                                            <span className="text-[10px] font-black tracking-widest text-zinc-400 uppercase mb-1">{isEnglish ? "Next Prayer" : "الصلاة القادمة"}</span>
                                            
                                            {/* Title */}
                                            <div className="flex items-center gap-2 mb-2 justify-center">
                                                <motion.div
                                                    animate={{ rotate: [0, 5, -5, 0] }}
                                                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                                                    className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center border border-white/10 text-white"
                                                >
                                                    <NextIcon className="w-4 h-4 text-amber-300" />
                                                </motion.div>
                                                <h2 className="text-3xl font-black text-white font-amiri tracking-tight drop-shadow-md">
                                                    {nextPrayer.name}
                                                </h2>
                                            </div>

                                            {/* Countdown clock with organic light glow */}
                                            <div className="relative inline-flex items-center justify-center px-4 py-1.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] shadow-[0_4px_24px_rgba(0,0,0,0.15)] overflow-hidden">
                                                <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 via-amber-500/5 to-indigo-500/5" />
                                                <span className="relative z-10 text-2xl font-mono font-black tracking-wider text-white" dir="ltr">
                                                    {formatNumber(hours.toString().padStart(2, '0'))}
                                                    <span className="animate-pulse text-amber-300 font-black mx-0.5">:</span>
                                                    {formatNumber(minutes.toString().padStart(2, '0'))}
                                                    <span className="animate-pulse text-emerald-400 font-black mx-0.5">:</span>
                                                    <span className="text-white/60">{formatNumber(seconds.toString().padStart(2, '0'))}</span>
                                                </span>
                                            </div>
                                            
                                            {/* Tip/Spiritual Insight */}
                                            <p className="text-[9px] text-zinc-400 mt-2.5 font-medium px-4 leading-relaxed max-w-sm">
                                                {PRAYER_MOODS[nextPrayer.key]?.tip || ""}
                                            </p>
                                        </div>

                                        {/* Row 3: Horizontal Timeline with fluid interactive toggle "صليتها" */}
                                        <div className="w-full border-t border-white/[0.08] pt-3 mt-1">
                                            <div className="grid grid-cols-6 gap-1 w-full">
                                                {schedule.map((p) => {
                                                    const isNext = nextPrayer.key === p.key;
                                                    const isPrayed = processedPrayers[p.key];
                                                    
                                                    return (
                                                        <div 
                                                            key={p.key} 
                                                            onClick={(e) => {
                                                                 e.stopPropagation();
                                                                 if (p.key !== 'Sunrise') {
                                                                     togglePrayedStatus(p.key);
                                                                 } else {
                                                                     showToast(isEnglish ? "Sunrise is the time of solar ascent, not an obligatory prayer." : "الشروق وقت طلوع الشمس وليس فرضاً.");
                                                                 }
                                                            }}
                                                            className={`relative flex flex-col items-center justify-between p-1.5 rounded-2xl cursor-pointer border transition-all active:scale-90 select-none ${
                                                                isPrayed 
                                                                    ? 'bg-gradient-to-b from-emerald-500/20 to-teal-600/10 border-emerald-500/30 text-emerald-300' 
                                                                    : isNext 
                                                                    ? 'bg-white/10 border-white/20 text-white' 
                                                                    : 'bg-white/[0.02] border-white/[0.05] text-zinc-500 hover:border-white/10'
                                                            }`}
                                                        >
                                                            {/* Haptic liquid ring indicator */}
                                                            {isNext && (
                                                                <span className="absolute top-1 left-1 w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                                                            )}
                                                            
                                                            <div className="flex flex-col items-center">
                                                                <p.icon className={`w-3.5 h-3.5 mb-1.5 ${isPrayed ? 'text-emerald-400' : isNext ? 'text-amber-300' : 'text-zinc-500'}`} />
                                                                <span className={`text-[8px] font-black ${isPrayed ? 'text-emerald-300' : isNext ? 'text-white' : 'text-zinc-400'}`}>
                                                                    {p.name}
                                                                </span>
                                                            </div>
                                                            
                                                            <span className={`text-[7px] font-mono mt-1 ${isPrayed ? 'text-emerald-400' : isNext ? 'text-zinc-300 font-bold' : 'text-zinc-500'}`} dir="ltr">
                                                                {formatTime(p.time, true)}
                                                            </span>

                                                            {/* Tiny state indicator */}
                                                            {p.key !== 'Sunrise' && (
                                                                <div className={`mt-1 w-1.5 h-1.5 rounded-full ${
                                                                    isPrayed ? 'bg-emerald-400' : 'bg-transparent border border-white/20'
                                                                }`} />
                                                            )}
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        case 'classic':
                        default:
                            return (
                                <div className="relative z-10 w-full h-full p-8 flex flex-col justify-between items-center text-center font-sans overflow-hidden bg-white dark:bg-[#0f0f0f] rounded-3xl">
                                    {/* Soft Ambient Glow overlaying standard glass bg */}
                                    <div className="absolute top-0 right-0 w-64 h-64 rounded-full blur-[100px] pointer-events-none opacity-[0.15] dark:opacity-10 transition-colors"
                                         style={{ backgroundColor: activeAccentColor }}
                                    />
                                    
                                    <div className="absolute top-6 left-6 right-6 flex justify-between items-center opacity-60">
                                        <div className="flex items-center gap-1.5 text-[9px] font-bold text-gray-400">
                                            <MapPin size={10} />
                                            <span>{locationName}</span>
                                        </div>
                                        <span className="text-[9px] font-bold text-gray-400 font-amiri">{hijriDate}</span>
                                    </div>

                                    <div className="flex flex-col items-center justify-center relative z-10 mb-6 w-full mt-8">
                                        <motion.div 
                                            animate={{ y: [0, -4, 0] }}
                                            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                                            className="w-16 h-16 rounded-[24px] flex items-center justify-center mb-4 transition-colors shadow-sm bg-[var(--card-bg)]/80 hover:bg-[var(--card-bg)]/80 border border-[var(--card-border)]"
                                            style={{ color: activeAccentColor }}
                                        >
                                            <NextIcon className="w-8 h-8" strokeWidth={1.5} />
                                        </motion.div>
                                        
                                        <h2 className="text-6xl font-black text-[var(--card-text)] font-amiri tracking-tight">
                                            {nextPrayer.name}
                                        </h2>
                                    </div>

                                    <div className="flex flex-row items-center justify-center gap-3 mb-10 relative z-10 w-full" dir="ltr">
                                        <div className="flex items-center gap-2 font-mono text-5xl font-black drop-shadow-sm" style={{ color: activeAccentColor }}>
                                            <span>{formatNumber(hours.toString().padStart(2, '0'))}</span>
                                            <span className="animate-pulse text-gray-300 dark:text-zinc-700">:</span>
                                            <span>{formatNumber(minutes.toString().padStart(2, '0'))}</span>
                                            <span className="animate-pulse text-gray-300 dark:text-zinc-700">:</span>
                                            <span>{formatNumber(seconds.toString().padStart(2, '0'))}</span>
                                        </div>
                                    </div>

                                    <div className="relative z-10 w-full px-4 mt-auto">
                                        <div className="flex flex-row justify-between items-end w-full relative">
                                            <div className="absolute right-0 top-1/2 -translate-y-1/2 h-[2px] w-full bg-[var(--card-border)]/50 rounded-full z-0" />
                                            {schedule.map((p, idx) => {
                                                 const isNext = nextPrayer.key === p.key;
                                                 const pTime = p.date.getTime();
                                                 const now = currentTime.getTime();
                                                 const isPast = pTime < now && !isNext;

                                                 return (
                                                     <div key={p.key} className="flex flex-col items-center gap-3 relative z-10">
                                                         <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center transition-all duration-500 ${
                                                             isNext 
                                                                 ? 'w-5 h-5 shadow-[0_0_20px_rgba(var(--theme-accent-rgb),0.5)] border-2 border-white dark:border-[#0f0f0f] animate-pulse' 
                                                                 : isPast ? 'bg-gray-300 dark:bg-zinc-800' : 'bg-[var(--card-border)]/50'
                                                         }`}
                                                         style={{ backgroundColor: isNext ? activeAccentColor : undefined }}
                                                         />
                                                         <div className="flex flex-col items-center gap-0.5">
                                                             <span className={`text-[10px] font-bold transition-all ${
                                                                 isNext ? 'text-[var(--card-text)] transform scale-110' : 'text-gray-400 dark:text-zinc-600'
                                                             }`}>
                                                                {p.name}
                                                             </span>
                                                             <span className={`text-[9px] font-mono transition-all ${
                                                                 isNext ? 'text-gray-600 dark:text-zinc-400 font-black' : 'text-gray-300 dark:text-zinc-700'
                                                             }`} dir="ltr">
                                                                 {formatTime(p.time)}
                                                             </span>
                                                         </div>
                                                     </div>
                                                 );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            );
                    }
                };

                return renderActiveShape();
            }
        }
    };

    return (
        <div className="flex flex-col gap-10 w-full h-full relative" dir="rtl">
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0, scale: isEditingShape ? 0.85 : 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className={`relative w-full h-full overflow-hidden group transition-all duration-1000 shadow-2xl ${widgetStyle.bg} ${widgetStyle.border}`}
                style={{ 
                    borderRadius: isBetaWidgets ? '48px' : `${widgetIDRadius(widgetStyle.radius, size)}px`,
                    transformStyle: 'preserve-3d',
                    boxShadow: isBetaWidgets ? '0 40px 100px -20px rgba(var(--theme-accent-rgb), 0.3)' : undefined
                }}
            >
                {widgetStyle.pattern}
                
                {isBetaWidgets && (
                    <div className="absolute top-0 right-0 p-4 z-30">
                        <div className="px-3 py-1 bg-emerald-500 text-black text-[7px] font-black uppercase tracking-widest rounded-full shadow-lg border border-[var(--card-border)]">
                            Beta v4 Active
                        </div>
                    </div>
                )}

                {(size === 'default' || size === '4x2') && !isEditingShape && (
                    <button 
                        onClick={(e) => { e.stopPropagation(); setIsEditingShape(true); }}
                        className="absolute top-2.5 left-2.5 p-2 rounded-full bg-black/40 backdrop-blur-md text-white border border-white/50 z-50 hover:bg-black/60 shadow-[0_0_10px_rgba(255,255,255,0.4)] animate-pulse"
                    >
                        <Settings2 className="w-3.5 h-3.5" />
                    </button>
                )}

                <div 
                    className="absolute inset-0 opacity-60 blur-[40px] pointer-events-none"
                    style={{ background: PRAYER_MOODS[nextPrayer.key]?.glow || PRAYER_MOODS.Fajr.glow }}
                />
                
                {/* Border Beam Effect in Hero */}
                {(settings.enableWidgetBorderBeam || isBetaWidgets) && (
                    <motion.div 
                        className="absolute inset-0 pointer-events-none z-20"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                    >
                        <svg className="absolute inset-0 w-full h-full" style={{ overflow: 'visible' }}>
                            <rect 
                                width="100%" height="100%" 
                                rx={isBetaWidgets ? 48 : (settings.widgetBorderRadius ?? 32)} 
                                fill="none" 
                                stroke={isBetaWidgets ? "var(--theme-accent)" : "var(--theme-accent)"} 
                                strokeWidth={isBetaWidgets ? "6" : "4"}
                                strokeDasharray="100 400"
                                className={isBetaWidgets ? "opacity-100" : "opacity-40"}
                            />
                        </svg>
                    </motion.div>
                )}
                
                <div className="w-full h-full flex flex-col justify-center">
                    {renderWidgetContent()}
                </div>
            </motion.div>

            {isEditingShape && (
               <div className="absolute inset-x-0 inset-y-0 flex items-center justify-between pointer-events-none z-50">
                  <button onClick={() => setPreviewShapeIndex((prev) => (prev + 1) % SHAPES.length)} className="pointer-events-auto w-12 h-12 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center -mr-6 hover:bg-black/70 text-white shadow-xl transition-transform active:scale-95">
                      <ChevronRight className="w-6 h-6" />
                  </button>
                  
                  <div className="absolute bottom-[-10px] left-1/2 -translate-x-1/2 pointer-events-auto flex flex-col items-center gap-2">
                       <span className="text-[10px] font-black uppercase tracking-widest px-3 py-1 bg-black/50 text-white rounded-full backdrop-blur-md">
                           {SHAPES[previewShapeIndex] === 'liquid_glass' ? 'الزجاج السائل (iOS 27) ✦' : SHAPES[previewShapeIndex] === 'classic' ? 'الكلاسيكي الإيماني' : SHAPES[previewShapeIndex] === 'modern' ? 'العصري الأنيق' : SHAPES[previewShapeIndex] === 'minimal' ? 'البسيط الهادئ' : SHAPES[previewShapeIndex] === 'neon' ? 'النيون المتوهج' : SHAPES[previewShapeIndex] === 'calligraphy' ? 'الخط العربي الأصيل' : SHAPES[previewShapeIndex]}
                       </span>
                       <button onClick={handleSaveShape} className="px-6 py-2 bg-[var(--theme-accent)] text-black font-black uppercase text-xs rounded-full shadow-lg">
                           تثبيت الشكل
                       </button>
                  </div>

                  <button onClick={() => setPreviewShapeIndex((prev) => (prev - 1 + SHAPES.length) % SHAPES.length)} className="pointer-events-auto w-12 h-12 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center -ml-6 hover:bg-black/70 text-white shadow-xl transition-transform active:scale-95">
                      <ChevronLeft className="w-6 h-6" />
                  </button>
               </div>
            )}
        </div>
    );
};

// Helper to scale border radius appropriately on tiny sizes
function widgetIDRadius(baseRadius: number, size: string): number {
    if (size === '1x1' || size === '2x1') return Math.min(baseRadius, 20);
    return baseRadius;
}

const SunnahTracker: React.FC<{ settings: Settings, styleTheme?: string }> = ({ settings, styleTheme }) => {
    const formatNumber = useNumberFormatter(settings);
    const [tasks, setTasks] = useLocalStorage<Record<string, boolean>>('daily_sunnah_tasks_v1', {});
    const today = new Date().toISOString().split('T')[0];
    
    const sunnahItems = [
        { id: 'witr', label: 'صلاة الوتر', icon: Moon, color: 'text-indigo-400' },
        { id: 'duha', label: 'صلاة الضحى', icon: Sun, color: 'text-amber-400' },
        { id: 'tahajjud', label: 'قيام الليل', icon: Sparkles, color: 'text-purple-400' },
        { id: 'kahf', label: 'سورة الكهف', icon: BookOpen, color: 'text-emerald-400', day: 5 }, // Friday
    ];

    const toggleTask = (id: string) => {
        const key = `${today}_${id}`;
        setTasks(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const isChecked = (id: string) => tasks[`${today}_${id}`];
    const completedCount = sunnahItems.filter(item => isChecked(item.id)).length;

    return (
        <GlassCard settings={settings} styleTheme={styleTheme} className="p-8">
            <div className="flex items-center justify-between mb-8">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                    <Target className="w-5 h-5 text-emerald-400" />
                </div>
                <div className="text-right">
                    <h3 className="text-xl font-black text-[var(--card-text)] font-amiri">سُننُ اليَوم</h3>
                    <p className="text-[9px] text-[var(--card-text-muted)] font-black tracking-widest uppercase mt-1">تتبع عاداتك الإيمانية</p>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
                {sunnahItems.map((item) => (
                    <button 
                        key={item.id}
                        onClick={() => toggleTask(item.id)}
                        className={`p-4 rounded-3xl border transition-all duration-500 flex flex-col gap-3 group ${
                            isChecked(item.id) 
                            ? 'bg-emerald-500/10 border-emerald-500/30' 
                            : 'bg-[var(--card-text-muted)]/[0.05] border-[var(--card-border)] hover:border-[var(--theme-accent)]/30'
                        }`}
                    >
                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-transform group-active:scale-90 ${isChecked(item.id) ? 'bg-emerald-500 text-[var(--theme-primary)]' : 'bg-[var(--card-text-muted)]/5 text-[var(--card-text-muted)]'}`}>
                            {isChecked(item.id) ? <Check className="w-5 h-5" /> : <item.icon className="w-5 h-5" />}
                        </div>
                        <span className={`text-sm font-bold text-right transition-colors ${isChecked(item.id) ? 'text-[var(--card-text)]' : 'text-[var(--card-text-muted)]'}`}>{item.label}</span>
                    </button>
                ))}
            </div>

            <div className="mt-8 pt-6 border-t border-[var(--card-border)] flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-[var(--card-text-muted)]/5 flex items-center justify-center text-[var(--card-text-muted)]">
                        <Activity className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-black text-[var(--card-text-muted)]/40 uppercase tracking-[0.2em]">إنجاز اليوم</span>
                </div>
                <span className="text-xl font-black text-emerald-400 font-mono tracking-tighter" dir="ltr">
                    {formatNumber(completedCount)} / {formatNumber(sunnahItems.length)}
                </span>
            </div>
        </GlassCard>
    );
};

const RamadanCountdown: React.FC<{ settings: Settings, setSettings: React.Dispatch<React.SetStateAction<Settings>>, styleTheme?: string }> = ({ settings, setSettings, styleTheme }) => {
    const formatNumber = useNumberFormatter(settings);
    const [timeLeft, setTimeLeft] = useState<{ d: number, h: number, m: number, s: number }>({ d: 0, h: 0, m: 0, s: 0 });
    const targetDate = useMemo(() => new Date('2027-02-08T00:00:00'), []);

    const SHAPES = ['classic', 'minimal', 'neon', 'modern'];
    const [isEditingShape, setIsEditingShape] = useState(false);
    const [previewShapeIndex, setPreviewShapeIndex] = useState(() => {
        const currentShape = settings.ramadanWidgetShape || 'classic';
        return Math.max(0, SHAPES.indexOf(currentShape));
    });

    const handleSaveShape = (e: React.MouseEvent) => {
        e.stopPropagation();
        setSettings(prev => ({ ...prev, ramadanWidgetShape: SHAPES[previewShapeIndex] as any }));
        setIsEditingShape(false);
    };

    useEffect(() => {
        const calculate = () => {
            const now = new Date().getTime();
            const diff = targetDate.getTime() - now;
            
            if (diff > 0) {
                setTimeLeft({
                    d: Math.floor(diff / (1000 * 60 * 60 * 24)),
                    h: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
                    m: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
                    s: Math.floor((diff % (1000 * 60)) / 1000)
                });
            }
        };

        calculate();
        const timer = setInterval(calculate, 1000);
        return () => clearInterval(timer);
    }, [targetDate]);

    const totalDays = 255; // Approximate from now to Feb 2027
    const progress = Math.max(0, Math.min(100, (1 - timeLeft.d / totalDays) * 100));
    const activeShape = isEditingShape ? SHAPES[previewShapeIndex] : (settings.ramadanWidgetShape || 'classic');
    
    const renderActiveShape = () => {
        switch (activeShape) {
            case 'minimal':
                return (
                    <div className="relative z-10 flex flex-col items-center justify-center gap-6 h-full p-4">
                        <div className="relative w-36 h-36 flex items-center justify-center">
                            <svg className="w-36 h-36 transform -rotate-90">
                                <circle cx="72" cy="72" r="64" fill="none" stroke="rgba(99,102,241,0.1)" strokeWidth="6" />
                                <circle cx="72" cy="72" r="64" fill="none" stroke="#8b5cf6" strokeWidth="6" strokeDasharray={`${progress * 4.02} 402`} className="transition-all duration-1000" />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                                <span className="text-3xl font-black font-mono text-purple-400">{formatNumber(timeLeft.d)}</span>
                                <span className="text-[10px] text-gray-500 font-bold tracking-widest uppercase">يوم</span>
                            </div>
                        </div>
                        <h3 className="text-xl font-black text-[var(--card-text)] font-amiri">رمضان {formatNumber(1448)}</h3>
                    </div>
                );
            case 'neon':
                return (
                    <div className="relative z-10 flex flex-col items-center justify-center gap-6 h-full p-4 w-full">
                        <h3 className="text-2xl font-black text-fuchsia-400 font-amiri drop-shadow-[0_0_8px_rgba(232,121,249,0.8)]">رمضان يقترب</h3>
                        <div className="flex gap-4 w-full justify-center">
                            {[
                                { val: timeLeft.d, label: 'يوم' },
                                { val: timeLeft.h, label: 'ساعة' },
                                { val: timeLeft.m, label: 'دقيقة' }
                            ].map((u, i) => (
                                <div key={i} className="flex flex-col items-center bg-black/40 border border-fuchsia-500/30 px-4 py-3 rounded-2xl shadow-[0_0_15px_rgba(232,121,249,0.2)]">
                                    <span className="text-3xl font-black font-mono text-fuchsia-300 drop-shadow-[0_0_10px_rgba(232,121,249,0.8)]">{formatNumber(u.val.toString().padStart(2, '0'))}</span>
                                    <span className="text-[10px] text-fuchsia-500/80 font-black mt-1 uppercase">{u.label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                );
            case 'modern':
                return (
                    <div className="relative z-10 flex flex-row items-center justify-between gap-6 h-full w-full p-6 bg-gradient-to-br from-indigo-500/5 to-purple-500/10">
                        <div className="text-right flex-1">
                            <h3 className="text-2xl font-black text-indigo-400 font-amiri mb-2 border-b border-indigo-500/20 pb-2 inline-block">رمضان {formatNumber(1448)}</h3>
                            <p className="text-[11px] text-gray-500 font-bold mb-4">نسأل الله أن يبلغنا وإياكم الشهر الفضيل بالخير والبركات</p>
                            <div className="w-full h-2 bg-indigo-900/20 rounded-full overflow-hidden">
                                <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} className="h-full bg-indigo-500 rounded-full" />
                            </div>
                        </div>
                        <div className="flex flex-col items-center justify-center p-4 bg-indigo-500/10 rounded-3xl border border-indigo-500/20 w-28 h-28 shrink-0 shadow-lg">
                            <Moon className="w-6 h-6 text-indigo-400 mb-1" />
                            <span className="text-3xl font-black font-mono text-indigo-300">{formatNumber(timeLeft.d)}</span>
                            <span className="text-[10px] text-indigo-400 font-black">يوم</span>
                        </div>
                    </div>
                );
            case 'classic':
            default:
                return (
                    <div className="relative z-10 flex flex-col items-center gap-8">
                         <div className="flex items-center justify-between w-full">
                            <div className="flex items-center gap-4 flex-row-reverse">
                                 <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform duration-700">
                                    <Moon className="w-7 h-7 text-indigo-400" />
                                 </div>
                                 <div className="text-right">
                                    <h3 className="text-2xl font-black text-[var(--card-text)] font-amiri leading-none mb-1.5">رمضان {formatNumber(1448)} هـ</h3>
                                    <p className="text-[10px] text-indigo-400/40 font-black tracking-widest uppercase">The Blessed Month Awaits</p>
                                 </div>
                            </div>
                         </div>

                         <div className="flex flex-col items-center w-full gap-6">
                            <div className="grid grid-cols-4 gap-4 w-full" dir="ltr">
                                {[
                                    { label: 'يوم', val: timeLeft.d, color: 'text-indigo-400' },
                                    { label: 'ساعة', val: timeLeft.h, color: 'text-[var(--card-text)]' },
                                    { label: 'دقيقة', val: timeLeft.m, color: 'text-[var(--card-text)]' },
                                    { label: 'ثانية', val: timeLeft.s, color: 'text-[var(--card-text-muted)]' }
                                ].map((unit, i) => (
                                    <div key={`ramadan-unit-${i}`} className="flex flex-col items-center group/unit">
                                        <motion.span 
                                            className={`text-3xl font-black font-mono transition-colors ${unit.color}`}
                                            animate={{ scale: [1, 1.05, 1] }}
                                            transition={{ duration: 2, repeat: Infinity, delay: i * 0.5 }}
                                        >
                                            {formatNumber(unit.val.toString().padStart(2, '0'))}
                                        </motion.span>
                                        <span className="text-[8px] text-[var(--card-text-muted)] font-black tracking-[0.2em] mt-1.5 uppercase opacity-30">{unit.label}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="w-full h-1.5 bg-[var(--card-bg)] rounded-full overflow-hidden border border-[var(--card-border)] p-0.5">
                                <motion.div 
                                    initial={{ width: 0 }}
                                    animate={{ width: `${progress}%` }}
                                    className="h-full bg-gradient-to-r from-indigo-600 to-purple-500 rounded-full shadow-[0_0_15px_rgba(99,102,241,0.3)]"
                                />
                            </div>
                         </div>

                         <div className="flex items-center gap-4 text-[9px] text-indigo-300 font-black tracking-widest uppercase">
                            <div className="h-[1px] w-8 bg-indigo-500/20" />
                            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-500/5 border border-indigo-500/10">
                                <Sparkles className="w-3 h-3 animate-pulse" />
                                <span>اللهم بلّغنا رمضان</span>
                            </div>
                            <div className="h-[1px] w-8 bg-indigo-500/20" />
                         </div>
                    </div>
                );
        }
    };

    return (
        <motion.div 
            whileHover={{ y: -2, scale: 1.01 }}
            className="p-8 relative overflow-hidden group border border-white/30 dark:border-white/[0.08] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.35),_inset_0_4px_12px_rgba(255,255,255,0.15)] bg-white/10 dark:bg-black/20 backdrop-blur-[35px] rounded-[2.5rem] w-full h-full text-[var(--card-text)]"
        >
            {/* Fluid Liquid Flowing Gradients - Violet & Gold for Ramadan */}
            {!settings.reducedMotion && (
                <>
                    {/* Fluid Blob 1 - Indigo/Violet */}
                    <motion.div
                        animate={{
                            x: [-30, 20, -10, -30],
                            y: [-15, 25, -20, -15],
                            scale: [1, 1.25, 0.9, 1],
                            borderRadius: [
                                "42% 58% 70% 30% / 45% 45% 55% 55%",
                                "70% 30% 52% 48% / 60% 40% 60% 40%",
                                "42% 58% 70% 30% / 45% 45% 55% 55%"
                            ]
                        }}
                        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute -right-12 -top-12 w-56 h-56 bg-gradient-to-br from-indigo-500/35 via-purple-500/25 to-pink-500/15 blur-[25px] pointer-events-none -z-10"
                    />
                    {/* Fluid Blob 2 - Gold/Amber */}
                    <motion.div
                        animate={{
                            x: [25, -20, 15, 25],
                            y: [20, -15, 20, 20],
                            scale: [0.9, 1.2, 0.95, 0.9],
                            borderRadius: [
                                "50% 50% 30% 70% / 50% 60% 40% 50%",
                                "30% 70% 70% 30% / 50% 30% 70% 50%",
                                "50% 50% 30% 70% / 50% 60% 40% 50%"
                            ]
                        }}
                        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute -left-12 -bottom-12 w-56 h-56 bg-gradient-to-br from-amber-500/25 via-orange-500/20 to-rose-500/15 blur-[25px] pointer-events-none -z-10"
                    />
                </>
            )}

            {/* Highly-realistic Liquid Glass frosted specular reflections */}
            <div className="absolute top-1 left-6 right-6 h-[25%] bg-gradient-to-b from-white/20 to-transparent rounded-full opacity-60 dark:opacity-30 blur-[2px] pointer-events-none -z-10" />
            <div className="absolute inset-2 border-t border-l border-white/20 rounded-[2.3rem] opacity-50 pointer-events-none blur-[1px] -z-10" />
            
            {!isEditingShape && (
                <button 
                    onClick={(e) => { e.stopPropagation(); setIsEditingShape(!isEditingShape); }}
                    className="absolute top-2.5 left-2.5 p-2 rounded-full bg-black/40 backdrop-blur-md text-white border border-white/50 z-50 hover:bg-black/60 shadow-[0_0_10px_rgba(255,255,255,0.4)] animate-pulse"
                >
                    <Settings2 className="w-3.5 h-3.5" />
                </button>
            )}

            {isEditingShape && (
               <div className="absolute inset-x-0 inset-y-0 flex items-center justify-between pointer-events-none z-50">
                  <button onClick={(e) => { e.stopPropagation(); setPreviewShapeIndex((prev) => (prev + 1) % SHAPES.length); }} className="pointer-events-auto w-12 h-12 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center -mr-6 hover:bg-black/70 text-white shadow-xl transition-transform active:scale-95">
                      <ChevronRight className="w-6 h-6" />
                  </button>
                  
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 pointer-events-auto flex flex-col items-center gap-2">
                       <span className="text-[10px] font-black uppercase tracking-widest px-3 py-1 bg-black/50 text-white rounded-full backdrop-blur-md">
                           {SHAPES[previewShapeIndex]}
                       </span>
                       <button onClick={handleSaveShape} className="px-6 py-2 bg-indigo-500 hover:bg-indigo-600 text-white font-black uppercase text-xs rounded-full shadow-lg">
                           اعتماد المظهر
                       </button>
                  </div>

                  <button onClick={(e) => { e.stopPropagation(); setPreviewShapeIndex((prev) => (prev - 1 + SHAPES.length) % SHAPES.length); }} className="pointer-events-auto w-12 h-12 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center -ml-6 hover:bg-black/70 text-white shadow-xl transition-transform active:scale-95">
                      <ChevronLeft className="w-6 h-6" />
                  </button>
               </div>
            )}

            <div className={`transition-all duration-700 h-full ${isEditingShape ? 'opacity-80 scale-95' : 'opacity-100 scale-100'}`}>
                {renderActiveShape()}
            </div>
        </motion.div>
    );
};

const HomeTab: React.FC<HomeTabProps> = ({ settings, setSettings, profile, setProfile, onNavigate, setIsTabBarVisible, onOpenPrayerTimes, onOpenProfile, onOpenThemes, onOpenSearch }) => {
    const t = useTranslation();
    const formatNumber = useNumberFormatter(settings);
    const [view, setView] = useState<'overview' | 'asmaul_husna' | 'quran_radio' | 'settings' | 'sunnah_guide' | 'about' | 'calendar' | 'qibla' | 'prophets' | 'hadith_search' | 'istikhara' | 'tafsir' | 'tafsir_books' | 'arab_chronicles'>('overview');
    const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
    const [hadithSearchPreQuery, setHadithSearchPreQuery] = useState('');
    const [prayerTimes, setPrayerTimes] = useState<PrayerTimes | null>(null);
    const [quranData] = useLocalStorage<QuranUserData>('quranUserData_v3', { 
        khatmah: { active: false, startDate: null, lastRead: null, targetDays: 30, history: [] }, 
        highlights: {}, notes: {}, bookmarks: [], history: [], 
        stats: { totalReadingMinutes: 0, totalListeningMinutes: 0, surahsCompleted: 0, ayahsRead: 0 } 
    });
    const [surahName, setSurahName] = useState<string>('');
    const [currentTime, setCurrentTime] = useState(new Date());
    const [locationName, setLocationName] = useState<string>('جاري التحديد...');
    const [randomHadith] = useState(() => HADITHS[Math.floor(Math.random() * HADITHS.length)]);
    const [isEditingWidgets, setIsEditingWidgets] = useState(false);
    const [activeCustomizerId, setActiveCustomizerId] = useState<string | null>(null);
    const [tabToastMessage, setTabToastMessage] = useState<string | null>(null);
    const showToast = (msg: string) => {
        setTabToastMessage(msg);
        setTimeout(() => setTabToastMessage(null), 3000);
    };

    const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
    const [tasbihCount, setTasbihCount] = useState<number>(0);
    const [seniorTasbihCount, setSeniorTasbihCount] = useLocalStorage<number>('senior_tasbih_count', 0);
    const [playingSurahKey, setPlayingSurahKey] = useState<string | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const [processedPrayers, setProcessedPrayers] = useState<Record<string, boolean>>({});

    const prayersTodayCount = useMemo(() => {
        return Object.values(processedPrayers).filter(Boolean).length;
    }, [processedPrayers]);

    const dhikrProgress = useMemo(() => {
        const goal = settings.dailyDhikrGoal || 100;
        return Math.min(100, Math.round((tasbihCount / goal) * 100));
    }, [tasbihCount, settings.dailyDhikrGoal]);

    const [particles, setParticles] = useState<{ id: number; x: number; y: number; text: string }[]>([]);

    const spawnParticle = (x: number, y: number, text: string) => {
        if (settings.reducedMotion) return;
        const id = Date.now() + Math.random();
        setParticles(prev => [...prev, { id, x, y, text }]);
        setTimeout(() => {
            setParticles(prev => prev.filter(p => p.id !== id));
        }, 1200);
    };

    // Synchronize daily stats across tabs and storage updates
    useEffect(() => {
        const fetchHomeStats = () => {
            const countStr = localStorage.getItem('tasbihCount') || '0';
            setTasbihCount(parseInt(countStr, 10));

            const prCached = localStorage.getItem(`prayed_tracker_${todayStr}`);
            setProcessedPrayers(prCached ? JSON.parse(prCached) : {});
        };

        fetchHomeStats();
        window.addEventListener('storage', fetchHomeStats);
        window.addEventListener('prayer_updated', fetchHomeStats);
        window.addEventListener('tasbih_updated', fetchHomeStats);

        return () => {
            window.removeEventListener('storage', fetchHomeStats);
            window.removeEventListener('prayer_updated', fetchHomeStats);
            window.removeEventListener('tasbih_updated', fetchHomeStats);
        };
    }, [todayStr]);

    const handlePrayerToggle = (e: React.MouseEvent<HTMLButtonElement>, key: string, label: string) => {
        e.preventDefault();
        e.stopPropagation();

        const rect = e.currentTarget.getBoundingClientRect();
        const container = document.getElementById('home-tab-container');
        let x = rect.left + rect.width / 2;
        let y = rect.top;

        if (container) {
            const cRect = container.getBoundingClientRect();
            x = rect.left - cRect.left + rect.width / 2;
            y = rect.top - cRect.top;
        }

        const nextStatus = !processedPrayers[key];
        const updated = { ...processedPrayers, [key]: nextStatus };
        setProcessedPrayers(updated);
        localStorage.setItem(`prayed_tracker_${todayStr}`, JSON.stringify(updated));

        // Update profile XP & level
        if (setProfile) {
            setProfile(prev => {
                const currentXP = prev.xp ?? 0;
                const change = nextStatus ? 15 : -15;
                let newXP = currentXP + change;
                let newLevel = prev.level ?? 1;

                if (newXP >= 100) {
                    newLevel += Math.floor(newXP / 100);
                    newXP = newXP % 100;
                    spawnParticle(x, y - 40, "ارتقيت رتبةً جديدة! 🎉🕌");
                } else if (newXP < 0) {
                    newXP = 0;
                }

                return {
                    ...prev,
                    xp: newXP,
                    level: newLevel,
                    prayersCompleted: Math.max(0, (prev.prayersCompleted ?? 0) + (nextStatus ? 1 : -1))
                };
            });
        }

        if (nextStatus) {
            spawnParticle(x, y - 10, "➕١٥ أثر إيماني ✨");
            if (typeof window !== 'undefined' && window.navigator && window.navigator.vibrate) {
                window.navigator.vibrate([15, 30]);
            }
        } else {
            spawnParticle(x, y - 10, "➖١٥ أثر ⚠️");
            if (typeof window !== 'undefined' && window.navigator && window.navigator.vibrate) {
                window.navigator.vibrate(20);
            }
        }

        // Notify other widgets about prayer status update
        window.dispatchEvent(new Event('prayer_updated'));
    };

    // Upgraded Widget Audio Stream and play states
    const [widgetRadioActive, setWidgetRadioActive] = useState(false);
    const [widgetRadioSectionIndex, setWidgetRadioSectionIndex] = useState(0);
    const [widgetTafsirActive, setWidgetTafsirActive] = useState(false);
    const [widgetTafsirSectionIndex, setWidgetTafsirSectionIndex] = useState(0);

    const widgetRadioAudioRef = useRef<HTMLAudioElement | null>(null);
    const widgetTafsirAudioRef = useRef<HTMLAudioElement | null>(null);

    const handleWidgetRadioPlay = (url: string) => {
        if (!widgetRadioAudioRef.current) {
            widgetRadioAudioRef.current = new Audio();
        }
        const audio = widgetRadioAudioRef.current;
        if (widgetTafsirActive) {
            if (widgetTafsirAudioRef.current) widgetTafsirAudioRef.current.pause();
            setWidgetTafsirActive(false);
        }

        if (widgetRadioActive) {
            audio.pause();
            setWidgetRadioActive(false);
        } else {
            audio.src = url;
            audio.play().catch(e => console.log("Stream play error:", e));
            setWidgetRadioActive(true);
        }
    };

    const handleWidgetTafsirPlay = (url: string) => {
        if (!widgetTafsirAudioRef.current) {
            widgetTafsirAudioRef.current = new Audio();
        }
        const audio = widgetTafsirAudioRef.current;
        if (widgetRadioActive) {
            if (widgetRadioAudioRef.current) widgetRadioAudioRef.current.pause();
            setWidgetRadioActive(false);
        }

        if (widgetTafsirActive) {
            audio.pause();
            setWidgetTafsirActive(false);
        } else {
            audio.src = url;
            audio.play().catch(e => console.log("Tafsir play error:", e));
            setWidgetTafsirActive(true);
        }
    };

    useEffect(() => {
        if (view !== 'overview') {
            if (widgetRadioAudioRef.current) {
                widgetRadioAudioRef.current.pause();
                setWidgetRadioActive(false);
            }
            if (widgetTafsirAudioRef.current) {
                widgetTafsirAudioRef.current.pause();
                setWidgetTafsirActive(false);
            }
        }
    }, [view]);

    useEffect(() => {
        return () => {
            if (widgetRadioAudioRef.current) widgetRadioAudioRef.current.pause();
            if (widgetTafsirAudioRef.current) widgetTafsirAudioRef.current.pause();
        };
    }, []);

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        setIsTabBarVisible(view === 'overview');
        if (view === 'overview') {
            logActivity(profile, setProfile, {
                type: 'navigate',
                target: 'الرئيسية',
                value: 1
            });
        }
    }, [view, setIsTabBarVisible]);

    useEffect(() => {
        let active = true;
        
        const loadWithCoords = async (lat: number, lon: number, isCached: boolean) => {
            const times = await getPrayerTimes(lat, lon, settings.prayerMethod);
            if (active && times) {
                setPrayerTimes(times);
            }
            if (!isCached) {
                try {
                    const res = await fetch(`/api/proxy/nominatim?lat=${lat}&lon=${lon}`);
                    const data = await res.json();
                    if (active && data && data.address) {
                        const city = data.address.city || data.address.town || data.address.state;
                        const country = data.address.country;
                        const name = city && country ? `${city}، ${country}` : country || 'موقع غير معروف';
                        setLocationName(name);
                        localStorage.setItem('cached_location_name', name);
                    }
                } catch (e) {
                    if (active) setLocationName('تعذر التحديد');
                }
            }
        };

        // 1. Load instantly from cache if available
        const cachedLat = localStorage.getItem('cached_latitude');
        const cachedLon = localStorage.getItem('cached_longitude');
        const cachedLocName = localStorage.getItem('cached_location_name');
        
        if (cachedLat && cachedLon) {
            const lat = parseFloat(cachedLat);
            const lon = parseFloat(cachedLon);
            if (cachedLocName) setLocationName(cachedLocName);
            loadWithCoords(lat, lon, true);
        }

        // 2. Fetch fresh GPS coordinates in the background (Non-blocking, fast timeout)
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                async (pos) => {
                    if (!active) return;
                    const { latitude, longitude } = pos.coords;
                    
                    // Save to cache
                    localStorage.setItem('cached_latitude', latitude.toString());
                    localStorage.setItem('cached_longitude', longitude.toString());
                    
                    // Check if coordinates have changed significantly, or if we had no cached coordinates
                    const hasSignificantChange = !cachedLat || !cachedLon || 
                        Math.abs(parseFloat(cachedLat) - latitude) > 0.05 || 
                        Math.abs(parseFloat(cachedLon) - longitude) > 0.05;
                    
                    if (hasSignificantChange) {
                        loadWithCoords(latitude, longitude, false);
                    }
                },
                () => {
                    if (!active) return;
                    // If GPS failed and we don't have cached data either, load Riyadh defaults to keep it functional
                    if (!cachedLat || !cachedLon) {
                        setLocationName('الرياض، السعودية');
                        loadWithCoords(24.7136, 46.6753, false);
                    }
                },
                { enableHighAccuracy: false, timeout: 5000, maximumAge: 3600000 }
            );
        } else {
            if (!cachedLat || !cachedLon) {
                setLocationName('الرياض، السعودية');
                loadWithCoords(24.7136, 46.6753, false);
            }
        }

        return () => {
            active = false;
        };
    }, [settings.prayerMethod]);

    useEffect(() => {
        if (quranData.khatmah?.lastRead?.surah) {
            getSurahList().then(list => {
                const s = list.find(x => x.number === quranData.khatmah.lastRead?.surah);
                if (s) setSurahName(s.name);
            });
        }
    }, [quranData.khatmah]);

    const widgetOrder = useMemo(() => {
        const defaultOrder = ['prayer', 'hadith', 'audio_radio', 'audio_tafsir', 'spiritual', 'practical', 'knowledge', 'ramadan', 'mosque', 'istikhara', 'hadith_search_bar'];
        const layout = settings.widgetLayout || [];
        return [...defaultOrder].sort((a, b) => {
            const orderA = layout.find(w => w.id === a)?.order ?? defaultOrder.indexOf(a);
            const orderB = layout.find(w => w.id === b)?.order ?? defaultOrder.indexOf(b);
            return (orderA as number) - (orderB as number);
        });
    }, [settings.widgetLayout]);

    const handleReorder = (newOrder: string[]) => {
        setSettings(prev => {
            const currentLayout = (prev.widgetLayout || []).map(w => ({ ...w }));
            newOrder.forEach((id, index) => {
                const existing = currentLayout.find(w => w.id === id);
                if (existing) {
                    existing.order = index;
                } else {
                    currentLayout.push({ id, size: '4x2', hidden: false, order: index, styleTheme: 'default' });
                }
            });
            return { ...prev, widgetLayout: currentLayout };
        });
    };

    const WIDGET_REGISTRY: Record<string, (size: any, styleTheme?: any, config?: any) => React.ReactNode> = {
        prayer: (size, styleTheme) => (
            <CustomNextPrayer 
                settings={settings}
                setSettings={setSettings}
                prayerTimes={prayerTimes} 
                profile={profile} 
                setProfile={setProfile} 
                onNavigate={onOpenPrayerTimes} 
                onOpenProfile={onOpenProfile}
                onOpenThemes={onOpenThemes}
                isEditingWidgets={isEditingWidgets}
                setIsEditingWidgets={setIsEditingWidgets}
                size={size}
                styleTheme={styleTheme}
            />
        ),
        hadith: (size, styleTheme) => {
            const index = currentTime.getDate() % HADITHS.length;
            const hadithItem = HADITHS[index];
            
            const renderHadith = () => {
                switch(size) {
                    case '1x1':
                        return (
                            <div className="flex flex-col items-center justify-center h-full w-full p-2 text-center relative bg-transparent">
                                <span className="text-xl font-bold font-amiri text-[var(--theme-accent)] mb-0.5">“</span>
                                <p className="text-[9px] font-bold font-amiri text-[var(--card-text)] line-clamp-2 leading-relaxed px-1">
                                    {hadithItem.arabic}
                                </p>
                            </div>
                        );
                    case '2x1':
                        return (
                            <div className="flex items-center justify-between w-full h-full px-4 py-2 gap-3">
                                <p className="text-xs font-bold font-amiri text-[var(--card-text)] text-right line-clamp-1 flex-1 leading-normal">
                                    {hadithItem.arabic}
                                </p>
                                <span className="text-[8px] font-black text-[var(--card-text-muted)] border border-[var(--card-border)] px-2 py-0.5 rounded-md">حديث</span>
                            </div>
                        );
                    case '1x2':
                        return (
                            <div className="flex flex-col justify-between h-full w-full p-3 text-center bg-transparent">
                                <span className="text-sm font-black text-[var(--card-text-muted)] border-b border-[var(--card-border)] pb-1 block">حديث شريف</span>
                                <p className="text-xs font-bold font-amiri text-[var(--card-text)] leading-relaxed line-clamp-4 my-2">
                                    {hadithItem.arabic}
                                </p>
                                <span className="text-[8px] font-black text-[var(--theme-accent)]/85 mt-1 block font-amiri">{hadithItem.source}</span>
                            </div>
                        );
                    case '2x2':
                        return (
                            <div className="flex flex-col justify-between h-full w-full p-4 text-right bg-transparent">
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-black text-[var(--card-text-muted)] uppercase">قبس نبوي</span>
                                    <Quote size={14} className="text-[var(--theme-accent)]/60" />
                                </div>
                                <p className="text-xs font-bold font-amiri text-[var(--card-text)] leading-relaxed line-clamp-3 my-2">
                                    {hadithItem.arabic}
                                </p>
                                <div className="flex items-center justify-between border-t border-[var(--card-border)] pt-2 mt-1">
                                    <span className="text-[9px] text-[var(--card-text-muted)] font-amiri">{hadithItem.source}</span>
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(hadithItem.arabic); showToast('تم نسخ الحديث بنجاح 📋'); }}
                                        className="p-1 rounded-lg bg-[var(--card-bg)] hover:bg-gray-50 dark:hover:bg-zinc-800 transition-all text-[var(--theme-accent)]"
                                    >
                                        <Copy size={11} />
                                    </button>
                                </div>
                            </div>
                        );
                    case '4x1':
                        return (
                            <div className="flex items-center justify-between w-full h-full px-5 py-3 gap-6">
                                <div className="flex items-center gap-2 border-l border-[var(--card-border)] pl-3">
                                    <Quote size={14} className="text-[var(--theme-accent)] animate-pulse" />
                                    <span className="text-[10px] font-black font-amiri text-[var(--card-text-muted)]">حديث اليوم</span>
                                </div>
                                <p className="text-xs font-bold font-amiri text-[var(--card-text)] text-right line-clamp-1 flex-1 leading-none">
                                    "{hadithItem.arabic}"
                                </p>
                                <span className="text-[9px] text-[var(--card-text-muted)] italic font-amiri">{hadithItem.source}</span>
                            </div>
                        );
                    case '2x4':
                    case '4x4': {
                        return (
                            <div className="flex flex-col h-full overflow-y-auto custom-scroll w-full p-5 justify-between bg-transparent">
                                <div className="flex items-center justify-between border-b border-[var(--card-border)] pb-3">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-xl bg-[var(--theme-accent)]/15 flex items-center justify-center text-[var(--theme-accent)]">
                                            <Quote size={16} />
                                        </div>
                                        <div className="text-right">
                                            <h4 className="text-sm font-black font-amiri">المكتبة النبوية</h4>
                                            <span className="text-[8px] font-black text-[var(--card-text-muted)] uppercase tracking-[0.1em]">Prophetic Quotes</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(hadithItem.arabic); showToast('تم نسخ الحديث! 📋'); }}
                                            className="p-1.5 rounded-xl bg-[var(--card-bg)] hover:bg-gray-50 dark:hover:bg-zinc-800 text-[var(--card-text-muted)] transition-colors"
                                        >
                                            <Copy size={13} />
                                        </button>
                                    </div>
                                </div>

                                <div className="flex-1 flex flex-col justify-center my-4">
                                    <motion.p 
                                        key={hadithItem.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="text-lg font-bold font-amiri text-[var(--card-text)] text-center leading-relaxed"
                                    >
                                        "{hadithItem.arabic}"
                                    </motion.p>
                                    <span className="text-center text-xs text-amber-400 font-black font-amiri mt-4 block">
                                        {hadithItem.source}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between border-t border-[var(--card-border)] pt-3">
                                    <span className="text-[9px] text-[var(--card-text-muted)]">تصنيف: الآداب والأخلاق</span>
                                    <div className="flex gap-2">
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); handleShare(); }}
                                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--card-bg)] hover:bg-gray-50 dark:hover:bg-zinc-800 font-bold text-[9px] text-[var(--card-text)] transition-colors"
                                        >
                                            <Share2 size={11} />
                                            مشاركة
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    }
                    default: {
                        // Standard Beautiful 4x2
                        return (
                            <div className="flex flex-col relative z-10 gap-6 p-8 h-full justify-between">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-2xl bg-[var(--card-bg)]  flex items-center justify-center text-[var(--theme-accent)]">
                                            <Quote size={20} />
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black text-[var(--card-text-muted)] uppercase tracking-[0.2em]">حديث اليوم</span>
                                            <span className="text-sm font-black text-[var(--card-text-muted)] font-amiri">قبس من النبوة</span>
                                        </div>
                                    </div>
                                    <div className="px-3 py-1 rounded-full bg-[var(--card-bg)] border border-[var(--card-border)] text-[8px] font-black text-[var(--card-text-muted)] uppercase tracking-widest">
                                        SPIRITUAL v2.0
                                    </div>
                                </div>
                                <p className="text-xl text-right font-bold font-amiri text-[var(--card-text)] leading-relaxed line-clamp-3 group-hover/hadith:line-clamp-none transition-all duration-700">
                                    "{hadithItem.arabic}"
                                </p>
                                <div className="flex items-center justify-between mt-2 pt-4 border-t border-[var(--card-border)] opacity-40 group-hover/hadith:opacity-100 transition-opacity">
                                    <span className="text-xs font-black text-[var(--card-text-muted)] italic font-amiri">{hadithItem.source}</span>
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); handleShare(); }}
                                        className="flex items-center gap-2 text-[var(--theme-accent)] text-[10px] font-black uppercase group/btn border border-[var(--theme-accent)]/20 px-3 py-1 rounded-xl bg-[var(--card-bg)] hover:bg-gray-50 dark:hover:bg-zinc-800"
                                    >
                                        مشاركة الأثر
                                        <Share2 size={12} className="group-hover/btn:translate-x-1 transition-transform" />
                                    </button>
                                </div>
                            </div>
                        );
                    }
                }
            };

            return (
                <div className="w-full h-full">
                    <GlassCard 
                        settings={settings} 
                        styleTheme={styleTheme}
                        backgroundUrl={PREMIUM_BACKGROUNDS[4].url} 
                        accentColor="rgba(168, 85, 247, 0.4)"
                        className="group/hadith w-full h-full flex flex-col justify-center"
                    >
                        {renderHadith()}
                    </GlassCard>
                </div>
            );
        },
        spiritual: (size, styleTheme) => {
            const khatmahProgress = Math.round(((quranData.khatmah.lastRead ? SURAH_START_PAGES[quranData.khatmah.lastRead.surah] : 1) / 604) * 100);
            
            const renderContent = () => {
                switch(size) {
                    case '1x1':
                        return (
                            <div className="flex flex-col items-center justify-center h-full w-full p-2 text-center bg-transparent" onClick={() => onNavigate('quran')}>
                                <div className="relative w-12 h-12 flex items-center justify-center">
                                    <svg className="w-12 h-12 transform -rotate-90">
                                        <circle cx="24" cy="24" r="20" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="3" />
                                        <circle cx="24" cy="24" r="20" fill="none" stroke="#10b981" strokeWidth="3" strokeDasharray={`${khatmahProgress * 1.25} 125`} />
                                    </svg>
                                    <BookHeart className="w-5 h-5 text-emerald-400 absolute" />
                                </div>
                                <span className="text-[10px] text-[var(--card-text)] font-mono font-black mt-1.5">{formatNumber(khatmahProgress.toString())}%</span>
                            </div>
                        );
                    case '2x1':
                        return (
                            <div className="flex items-center justify-between w-full h-full px-5 py-3 gap-3" onClick={() => onNavigate('quran')}>
                                <div className="flex-1 flex flex-col gap-1.5">
                                    <div className="flex justify-between items-center text-[8px] font-black text-[var(--card-text-muted)]">
                                        <span>تقدم الورد</span>
                                        <span className="font-mono">{formatNumber(khatmahProgress.toString())}%</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-[var(--card-bg)] rounded-full overflow-hidden border border-[var(--card-border)]">
                                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${khatmahProgress}%` }} />
                                    </div>
                                </div>
                                <div className="flex items-center gap-2 pr-1">
                                    <span className="text-[10px] font-black font-amiri text-[var(--card-text)] leading-none">الورد اليومي</span>
                                    <BookHeart className="w-4 h-4 text-emerald-400" />
                                </div>
                            </div>
                        );
                    case '1x2':
                        return (
                            <div className="flex flex-col justify-between h-full w-full p-4 text-center bg-transparent" onClick={() => onNavigate('quran')}>
                                <span className="text-[10px] font-black text-[var(--card-text-muted)] border-b border-[var(--card-border)] pb-2">وردك اليوم</span>
                                <div className="my-2 flex flex-col items-center">
                                    <BookHeart className="w-8 h-8 text-emerald-400 animate-pulse mb-3" />
                                    <span className="text-2xl font-black text-[var(--card-text)] font-mono">{formatNumber(khatmahProgress.toString())}%</span>
                                </div>
                                <span className="text-[8px] font-black text-emerald-400/80 uppercase">تابع رحلتك</span>
                            </div>
                        );
                    case '2x2':
                        return (
                            <div className="flex flex-col justify-between h-full w-full p-5 text-right bg-transparent" onClick={() => onNavigate('quran')}>
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-black text-[var(--card-text-muted)] opacity-50 uppercase">رحلة الختمة</span>
                                    <BookHeart className="w-5 h-5 text-emerald-400" />
                                </div>
                                <div>
                                    <h4 className="text-base font-black font-amiri text-[var(--card-text)] leading-tight mb-1">الورد القرآني</h4>
                                    <span className="text-[9px] text-[var(--card-text-muted)] font-black uppercase">QURANIC PROGRESS</span>
                                </div>
                                <div className="space-y-1.5 my-1">
                                    <div className="h-1.5 w-full bg-[var(--card-bg)] rounded-full overflow-hidden border border-[var(--card-border)]">
                                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${khatmahProgress}%` }} />
                                    </div>
                                    <div className="flex justify-between items-center text-[8px] font-black text-[var(--card-text-muted)] font-mono">
                                        <span>{surahName || 'بانتظار البدء'}</span>
                                        <span>{formatNumber(khatmahProgress.toString())}%</span>
                                    </div>
                                </div>
                                <button 
                                    onClick={(e) => { e.stopPropagation(); showToast('تقبل الله طاعاتك! تم حفظ وتثبيت وردك الإيماني 💚'); }}
                                    className="w-full py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 rounded-2xl font-bold text-[10px] flex items-center justify-center gap-1.5 transition-all"
                                >
                                    <Sparkles size={11} />
                                    تثبيت ورد اليوم
                                </button>
                            </div>
                        );
                    case '4x1':
                        return (
                            <div className="flex items-center justify-between w-full h-full px-5 py-3 gap-6">
                                <div className="flex flex-col justify-center text-right border-l border-[var(--card-border)] pl-4">
                                    <h4 className="text-xs font-black font-amiri text-emerald-400">إذاعة الروح والورد</h4>
                                    <span className="text-[7px] font-black text-[var(--card-text-muted)] uppercase tracking-widest leading-none mt-1">STREAM & PROGRESS</span>
                                </div>
                                <div className="flex-1 flex items-center gap-4">
                                    <span className="text-[9px] font-mono text-[var(--card-text-muted)]">{formatNumber(khatmahProgress.toString())}%</span>
                                    <div className="h-1 w-full bg-[var(--card-bg)] rounded-full overflow-hidden flex-1">
                                        <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${khatmahProgress}%` }} />
                                    </div>
                                </div>
                                <button 
                                    onClick={(e) => { e.stopPropagation(); setView('quran_radio'); }}
                                    className="px-3 py-1.5 bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 border border-sky-500/10 rounded-xl font-bold text-[9px] flex items-center gap-1.5 transition-colors"
                                >
                                    <Radio size={11} />
                                    الإذاعة المباشرة
                                </button>
                            </div>
                        );
                    case '2x4':
                    case '4x4': {
                        return (
                            <div className="flex flex-col h-full overflow-y-auto custom-scroll w-full p-5 gap-4 justify-between bg-transparent">
                                <div className="flex items-center justify-between border-b border-[var(--card-border)] pb-3">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                                            <BookHeart className="w-4 h-4" />
                                        </div>
                                        <div className="text-right">
                                            <h4 className="text-sm font-black font-amiri">الرفيق القرآني</h4>
                                            <p className="text-[8px] font-black text-[var(--card-text-muted)] uppercase tracking-[0.1em]">Quran Hub</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <span className="text-[9px] text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/10 rounded-full px-2 py-0.5 font-mono">
                                            {formatNumber(khatmahProgress.toString())}% مكتمل
                                        </span>
                                    </div>
                                </div>

                                <div className="flex-1 flex flex-col justify-center gap-4 py-2">
                                    <div className="text-center bg-[var(--card-bg)] p-4 rounded-3xl border border-[var(--card-border)]">
                                        <span className="text-[9px] text-[var(--card-text-muted)] font-black tracking-widest block uppercase">سور ومقاطع متبقية</span>
                                        <h5 className="text-xl font-black font-amiri text-[var(--card-text)] mt-1">{surahName || 'بانتظار البدء'}</h5>
                                        <p className="text-[10px] text-emerald-400/80 font-black font-amiri mt-1">
                                            وصلت إلى الصفحة {formatNumber(Math.round(604 * (khatmahProgress/100)).toString())} من ٦٠٤ في المصحف
                                        </p>
                                    </div>
                                    
                                    <div className="space-y-1">
                                        <div className="h-2 w-full bg-[var(--card-bg)] rounded-full overflow-hidden border border-[var(--card-border)] shadow-inner">
                                            <div className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 rounded-full" style={{ width: `${khatmahProgress}%` }} />
                                        </div>
                                        <div className="flex justify-between items-center text-[7px] text-[var(--card-text-muted)] font-mono">
                                            <span>صفحة ١</span>
                                            <span>صفحة ٦٠٤</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-2 border-t border-[var(--card-border)] pt-3">
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); setView('quran_radio'); }}
                                        className="py-2.5 bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 border border-sky-500/10 rounded-2xl font-bold text-[10px] flex items-center justify-center gap-1.5 transition-all"
                                    >
                                        <Radio size={13} className="animate-pulse" />
                                        الإذاعة
                                    </button>
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); setView('hadith_search'); }}
                                        className="py-2.5 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/10 rounded-2xl font-bold text-[10px] flex items-center justify-center gap-1.5 transition-all"
                                    >
                                        <Search size={13} />
                                        بحث السنن
                                    </button>
                                </div>
                            </div>
                        );
                    }
                    default: {
                        // Classic 4x2 Display
                        return (
                            <div className="p-8 h-full flex flex-col justify-between" onClick={() => onNavigate('quran')}>
                                <div className="flex items-center justify-between mb-8">
                                    <div className="flex items-center gap-5 flex-row-reverse">
                                        <div className="w-16 h-16 rounded-3xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                                            <BookHeart className="w-8 h-8 text-emerald-400" />
                                        </div>
                                        <div className="text-right">
                                            <h3 className="text-2xl font-black font-amiri leading-none mb-1.5">الورد القرآني</h3>
                                            <p className="text-[9px] text-[var(--card-text-muted)] font-black tracking-widest uppercase opacity-40">Quranic Progress</p>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-center">
                                        <span className="text-4xl font-black text-emerald-400 font-mono leading-none">{formatNumber(khatmahProgress.toString())}%</span>
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div className="h-3 w-full bg-[var(--card-bg)] rounded-full overflow-hidden border border-[var(--card-border)]">
                                        <motion.div 
                                            initial={{ width: 0 }}
                                            animate={{ width: `${khatmahProgress}%` }}
                                            className="h-full bg-emerald-500 rounded-full"
                                        />
                                    </div>
                                    <div className="flex justify-between items-center text-[10px] font-black text-[var(--card-text-muted)]/40">
                                        <span>{surahName || 'بانتظار البدء'}</span>
                                        <span>{formatNumber(Math.round(604 * (khatmahProgress/100)).toString())} / {formatNumber('604')}</span>
                                    </div>
                                </div>
                            </div>
                        );
                    }
                }
            };

            return (
                <div className="w-full h-full">
                    <GlassCard settings={settings} styleTheme={styleTheme} className="w-full h-full">
                        {renderContent()}
                    </GlassCard>
                </div>
            );
        },
        practical: (size, styleTheme) => {
            const [localTasbihCount, setLocalTasbihCount] = useLocalStorage<number>('widget_tasbih_count_v1', 0);
            
            const handleTasbihAndPulse = (e: React.MouseEvent) => {
                e.stopPropagation();
                if ('vibrate' in navigator) navigator.vibrate(15);
                setLocalTasbihCount(c => c + 1);
                showToast(`سبحان الله ✨ (العداد الحالي: ${formatNumber((localTasbihCount + 1).toString())})`);
            };

            const renderContent = () => {
                switch(size) {
                    case '1x1':
                        return (
                            <div 
                                onClick={handleTasbihAndPulse}
                                className="flex flex-col items-center justify-center h-full w-full p-2 text-center select-none active:scale-95 transition-transform relative overflow-hidden bg-transparent"
                            >
                                <div className="relative w-12 h-12 flex items-center justify-center">
                                    <svg className="w-12 h-12 absolute scale-105" viewBox="0 0 100 100">
                                        <circle cx="50" cy="50" r="38" fill="none" stroke="rgba(245,158,11,0.1)" strokeWidth="3" />
                                        <g style={{
                                            transform: `rotate(${localTasbihCount * 30}deg)`,
                                            transformOrigin: '50px 50px',
                                            transition: 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)'
                                        }}>
                                            {[...Array(12)].map((_, i) => {
                                                const angle = (i * 30 * Math.PI) / 180;
                                                const cx = 50 + 38 * Math.cos(angle);
                                                const cy = 50 + 38 * Math.sin(angle);
                                                return <circle key={i} cx={cx} cy={cy} r="5" className="fill-amber-500 stroke-amber-300 stroke-[0.5px]" />;
                                            })}
                                        </g>
                                    </svg>
                                    <span className="text-xs font-black text-[var(--card-text)] font-mono z-10 leading-none">{formatNumber(localTasbihCount.toString())}</span>
                                </div>
                                <span className="text-[10px] font-black text-[var(--card-text-muted)] font-amiri leading-none mt-1">المسبحة</span>
                            </div>
                        );
                    case '2x1':
                        return (
                            <div className="grid grid-cols-2 h-full w-full bg-transparent">
                                <div 
                                    onClick={handleTasbihAndPulse}
                                    className="flex items-center justify-center gap-2 border-l border-[var(--card-border)] hover:bg-gray-50 dark:hover:bg-zinc-800 active:bg-[var(--card-bg)] transition-colors cursor-pointer select-none"
                                >
                                    <div className="relative w-9 h-9 flex items-center justify-center">
                                        <svg className="w-9 h-9 absolute" viewBox="0 0 100 100">
                                            <circle cx="50" cy="50" r="38" fill="none" stroke="rgba(245,158,11,0.1)" strokeWidth="3" />
                                            <g style={{
                                                transform: `rotate(${localTasbihCount * 30}deg)`,
                                                transformOrigin: '50px 50px',
                                                transition: 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)'
                                            }}>
                                                {[...Array(12)].map((_, i) => {
                                                    const angle = (i * 30 * Math.PI) / 180;
                                                    const cx = 50 + 38 * Math.cos(angle);
                                                    const cy = 50 + 38 * Math.sin(angle);
                                                    return <circle key={i} cx={cx} cy={cy} r="6" className="fill-amber-500" />;
                                                })}
                                            </g>
                                        </svg>
                                        <span className="text-[10px] font-black text-[var(--card-text)] font-mono leading-none z-10">{formatNumber(localTasbihCount.toString())}</span>
                                    </div>
                                    <span className="text-[10px] font-black font-amiri text-[var(--card-text-muted)]">تَسبيح</span>
                                </div>
                                <div 
                                    onClick={() => setView('qibla')}
                                    className="flex items-center justify-center gap-2 hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                                >
                                    <span className="text-xs font-black text-[var(--card-text)]">القبلة</span>
                                    <Navigation size={13} className="text-rose-400 animate-pulse" />
                                </div>
                            </div>
                        );
                    case '1x2':
                        return (
                            <div className="flex flex-col justify-between h-full w-full p-3 gap-2 bg-transparent">
                                <button 
                                    onClick={handleTasbihAndPulse}
                                    className="flex-1 flex flex-col items-center justify-center rounded-2xl bg-gray-50 dark:bg-zinc-900 border border-[var(--card-border)] hover:bg-gray-50 dark:hover:bg-zinc-800 active:scale-95 transition-all outline-none"
                                >
                                    <div className="relative w-11 h-11 flex items-center justify-center mb-1">
                                        <svg className="w-11 h-11 absolute" viewBox="0 0 100 100">
                                            <circle cx="50" cy="50" r="38" fill="none" stroke="rgba(245,158,11,0.1)" strokeWidth="3" />
                                            <g style={{
                                                transform: `rotate(${localTasbihCount * 30}deg)`,
                                                transformOrigin: '50px 50px',
                                                transition: 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)'
                                            }}>
                                                {[...Array(12)].map((_, i) => {
                                                    const angle = (i * 30 * Math.PI) / 180;
                                                    const cx = 50 + 38 * Math.cos(angle);
                                                    const cy = 50 + 38 * Math.sin(angle);
                                                    return <circle key={i} cx={cx} cy={cy} r="6" className="fill-amber-500" />;
                                                })}
                                            </g>
                                        </svg>
                                        <span className="text-[10px] font-black text-[var(--card-text)] font-mono z-10">{formatNumber(localTasbihCount.toString())}</span>
                                    </div>
                                    <span className="text-[9px] font-black text-[var(--card-text-muted)] font-amiri">المسبحة التفاعلية</span>
                                </button>
                                <button 
                                    onClick={() => setView('qibla')}
                                    className="flex-1 flex flex-col items-center justify-center rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] hover:bg-gray-50 dark:hover:bg-zinc-800 transition-all"
                                >
                                    <Navigation className="w-4 h-4 text-rose-400 mb-1" />
                                    <span className="text-[9px] font-black">القبلة</span>
                                </button>
                            </div>
                        );
                    case '2x2':
                        return (
                            <div className="grid grid-cols-2 gap-2 p-3 h-full w-full bg-transparent">
                                <button 
                                    onClick={handleTasbihAndPulse}
                                    className="flex flex-col items-center justify-center rounded-2xl bg-gray-50 dark:bg-zinc-900 border border-amber-500/10 hover:border-amber-500/30 transition-all p-2 gap-1 text-center select-none active:scale-95"
                                >
                                    <div className="relative w-12 h-12 flex items-center justify-center">
                                        <svg className="w-12 h-12 absolute" viewBox="0 0 100 100">
                                            <circle cx="50" cy="50" r="38" fill="none" stroke="rgba(245,158,11,0.1)" strokeWidth="3" />
                                            <g style={{
                                                transform: `rotate(${localTasbihCount * 30}deg)`,
                                                transformOrigin: '50px 50px',
                                                transition: 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)'
                                            }}>
                                                {[...Array(12)].map((_, i) => {
                                                    const angle = (i * 30 * Math.PI) / 180;
                                                    const cx = 50 + 38 * Math.cos(angle);
                                                    const cy = 50 + 38 * Math.sin(angle);
                                                    return <circle key={i} cx={cx} cy={cy} r="6" className="fill-amber-500 stroke-amber-300 stroke-[1px]" />;
                                                })}
                                            </g>
                                        </svg>
                                        <span className="text-xs font-black text-[var(--card-text)] font-mono z-10">{formatNumber(localTasbihCount.toString())}</span>
                                    </div>
                                    <span className="text-[10px] font-black font-amiri text-amber-500">مسبحة آجر</span>
                                </button>
                                <button 
                                    onClick={() => setView('qibla')}
                                    className="flex flex-col items-center justify-center rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] hover:bg-gray-50 dark:hover:bg-zinc-800 hover:border-rose-500/20 transition-all p-2 gap-1 text-center"
                                >
                                    <Navigation className="w-4 h-4 text-rose-400" />
                                    <span className="text-[10px] font-black font-amiri text-[var(--card-text)]">القبلة</span>
                                    <span className="text-[9px] text-[var(--card-text-muted)]">مكة</span>
                                </button>
                                <button 
                                    onClick={() => onNavigate('duas')}
                                    className="flex flex-col items-center justify-center rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] hover:bg-gray-50 dark:hover:bg-zinc-800 hover:border-purple-500/20 transition-all p-2 gap-1 text-center"
                                >
                                    <Heart className="w-4 h-4 text-purple-400" />
                                    <span className="text-[10px] font-black font-amiri text-[var(--card-text)]">الأدعية</span>
                                    <span className="text-[9px] text-[var(--card-text-muted)]">حصن</span>
                                </button>
                                <button 
                                    onClick={() => setView('calendar')}
                                    className="flex flex-col items-center justify-center rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] hover:bg-gray-50 dark:hover:bg-zinc-800 hover:border-teal-500/20 transition-all p-2 gap-1 text-center"
                                >
                                    <CalendarIcon className="w-4 h-4 text-teal-400" />
                                    <span className="text-[10px] font-black font-amiri text-[var(--card-text)]">المناسبات</span>
                                    <span className="text-[9px] text-[var(--card-text-muted)]">التقويم</span>
                                </button>
                            </div>
                        );
                    case '4x1':
                        return (
                            <div className="flex items-center justify-between w-full h-full px-5 py-2.5 gap-2">
                                <div className="text-right border-l border-[var(--card-border)] pl-4">
                                    <h4 className="text-xs font-black font-amiri text-orange-400 leading-none">الحقيبة السريعة</h4>
                                    <p className="text-[7px] text-[var(--card-text-muted)] font-black uppercase mt-1 leading-none">FAST ACCESS</p>
                                </div>
                                <div className="flex-1 flex gap-2 justify-end">
                                    <button 
                                        onClick={handleTasbihAndPulse}
                                        className="px-3 py-1.5 rounded-xl bg-orange-500/5 hover:bg-orange-500/10 border border-orange-500/10 text-orange-400 font-bold text-[10px] flex items-center gap-1.5 transition-colors"
                                    >
                                        <RefreshCw size={11} />
                                        المسبحة ({formatNumber(localTasbihCount.toString())})
                                    </button>
                                    <button 
                                        onClick={() => setView('qibla')}
                                        className="px-3 py-1.5 rounded-xl bg-rose-500/5 hover:bg-rose-500/10 border border-rose-500/10 text-rose-400 font-bold text-[10px] flex items-center gap-1.5 transition-colors"
                                    >
                                        <Navigation size={11} />
                                        القبلة
                                    </button>
                                    <button 
                                        onClick={() => onNavigate('duas')}
                                        className="px-3 py-1.5 rounded-xl bg-purple-500/5 hover:bg-purple-500/10 border border-purple-500/10 text-purple-400 font-bold text-[10px] flex items-center gap-1.5 transition-colors"
                                    >
                                        <Heart size={11} />
                                        الأدعية
                                    </button>
                                </div>
                            </div>
                        );
                    case '2x4':
                    case '4x4': {
                        return (
                            <div className="flex flex-col h-full overflow-y-auto custom-scroll w-full p-5 gap-4 justify-between bg-transparent">
                                <div className="flex items-center justify-between border-b border-[var(--card-border)] pb-2.5">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400">
                                            <Layout className="w-4 h-4" />
                                        </div>
                                        <div className="text-right">
                                            <h4 className="text-sm font-black font-amiri">المنظم والذاكر</h4>
                                            <p className="text-[8px] font-black text-[var(--card-text-muted)] uppercase">Habit Center</p>
                                        </div>
                                    </div>
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); setLocalTasbihCount(0); }}
                                        className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/10 text-[8px] font-bold"
                                    >
                                        تصفير الذكر
                                    </button>
                                </div>

                                <div className="no-scrollbar py-1">
                                    <SunnahTracker settings={settings} styleTheme={styleTheme} />
                                </div>

                                <div className="grid grid-cols-2 gap-2 border-t border-[var(--card-border)] pt-3">
                                    <button 
                                        onClick={handleTasbihAndPulse}
                                        className="py-2.5 bg-orange-500/10 hover:bg-orange-500/15 text-orange-400 border border-orange-500/10 rounded-2xl font-bold text-[10px] flex items-center justify-center gap-1.5 transition-all active:scale-95"
                                    >
                                        <RefreshCw size={13} className="animate-spin-slow" />
                                        تسبيحة ({formatNumber(localTasbihCount.toString())})
                                    </button>
                                    <button 
                                        onClick={() => setView('qibla')}
                                        className="py-2.5 bg-rose-500/10 hover:bg-rose-500/15 text-rose-400 border border-rose-500/10 rounded-2xl font-bold text-[10px] flex items-center justify-center gap-1.5 transition-all"
                                    >
                                        <Navigation size={13} />
                                        القبلة الشريفة
                                    </button>
                                </div>
                            </div>
                        );
                    }
                    default: {
                        // Standard Widget Layout (4x2 or default)
                        return (
                            <section className="space-y-4 w-full p-6">
                                <div className="flex items-center justify-between px-2">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-400 border border-orange-500/20">
                                            <Layout className="w-4 h-4" />
                                        </div>
                                        <h2 className="text-xl font-black font-amiri tracking-tight">الأدوات اليومية</h2>
                                    </div>
                                </div>
                                <div className="grid gap-4 grid-cols-2">
                                    <div className="col-span-2">
                                        <SunnahTracker settings={settings} />
                                    </div>
                                    <button 
                                        onClick={() => onNavigate('tasbih')} 
                                        className="p-5 flex items-center justify-between group bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl hover:bg-gray-50 dark:hover:bg-zinc-800 transition-all"
                                    >
                                        <div className="text-right">
                                            <h4 className="text-sm font-black font-amiri">المسبحة</h4>
                                            <p className="text-[7px] opacity-30 font-black tracking-widest uppercase">Tasbih</p>
                                        </div>
                                        <RefreshCw className="w-5 h-5 text-orange-400 group-hover:rotate-90 transition-transform" />
                                    </button>
                                    <button 
                                        onClick={() => setView('qibla')} 
                                        className="p-5 flex items-center justify-between group bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl hover:bg-gray-50 dark:hover:bg-zinc-800 transition-all"
                                    >
                                        <div className="text-right">
                                            <h4 className="text-sm font-black font-amiri">القبلة</h4>
                                            <p className="text-[7px] opacity-30 font-black tracking-widest uppercase">Qibla</p>
                                        </div>
                                        <Navigation className="w-5 h-5 text-rose-400 group-hover:scale-110 transition-transform" />
                                    </button>
                                </div>
                            </section>
                        );
                    }
                }
            };

            return (
                <div className="w-full h-full">
                    <GlassCard settings={settings} styleTheme={styleTheme} className="w-full h-full">
                        {renderContent()}
                    </GlassCard>
                </div>
            );
        },
        knowledge: (size, styleTheme) => {
            const renderContent = () => {
                switch(size) {
                    case '1x1':
                        return (
                            <div onClick={() => { if ('vibrate' in navigator) navigator.vibrate(15); setView('asmaul_husna'); }} className="flex flex-col items-center justify-center h-full w-full p-1.5 text-center select-none active:scale-95 transition-all duration-300 cursor-pointer bg-transparent">
                                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-amber-500/20 to-yellow-600/30 border border-amber-500/30 flex items-center justify-center text-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.15)] mb-1">
                                    <Sparkles className="w-4 h-4 animate-pulse text-[var(--theme-accent)]" />
                                </div>
                                <span className="text-[8px] font-black font-amiri text-[var(--card-text-muted)] leading-none">نور العلم</span>
                            </div>
                        );
                    case '2x1':
                        return (
                            <div className="grid grid-cols-2 h-full w-full divide-x divide-white/[0.04] divide-x-reverse bg-transparent" dir="rtl">
                                <button onClick={() => { if ('vibrate' in navigator) navigator.vibrate(10); setView('prophets'); }} className="flex flex-col items-center justify-center gap-1 hover:bg-gray-50 dark:hover:bg-zinc-800 active:  transition-colors h-full w-full px-2 bg-transparent">
                                    <div className="w-6 h-6 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                                        <Sparkles size={11} />
                                    </div>
                                    <span className="text-[10px] font-black font-amiri text-[var(--card-text)]">الأنبياء</span>
                                </button>
                                <button onClick={() => { if ('vibrate' in navigator) navigator.vibrate(10); setView('asmaul_husna'); }} className="flex flex-col items-center justify-center gap-1 hover:bg-gray-50 dark:hover:bg-zinc-800 active:  transition-colors h-full w-full px-2 bg-transparent">
                                    <div className="w-6 h-6 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
                                        <StarFull size={11} />
                                    </div>
                                    <span className="text-[10px] font-black font-amiri text-[var(--card-text)]">الأسماء</span>
                                </button>
                            </div>
                        );
                    case '1x2':
                        return (
                            <div className="flex flex-col justify-between h-full w-full p-2.5 gap-2 bg-transparent" dir="rtl">
                                <button onClick={() => { if ('vibrate' in navigator) navigator.vibrate(10); setView('prophets'); }} className="flex-1 flex flex-col items-center justify-center rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] hover:bg-gray-50 dark:hover:bg-zinc-800 transition-all p-1 text-center">
                                    <Sparkles className="w-4 h-4 text-amber-400 mb-1 animate-pulse" />
                                    <span className="text-[9px] font-black font-amiri text-[var(--card-text)]">قصص الأنبياء</span>
                                </button>
                                <button onClick={() => { if ('vibrate' in navigator) navigator.vibrate(10); setView('asmaul_husna'); }} className="flex-1 flex flex-col items-center justify-center rounded-xl bg-[var(--card-bg)] border border-[var(--card-border)] hover:bg-gray-50 dark:hover:bg-zinc-800 transition-all p-1 text-center">
                                    <StarFull className="w-4 h-4 text-rose-400 mb-1" />
                                    <span className="text-[9px] font-black font-amiri text-[var(--card-text)]">الأسماء الـ99</span>
                                </button>
                            </div>
                        );
                    case '2x2':
                        return (
                            <div className="grid grid-cols-2 gap-2 p-3.5 h-full w-full bg-transparent" dir="rtl">
                                <button onClick={() => { if ('vibrate' in navigator) navigator.vibrate(12); setView('prophets'); }} className="flex flex-col items-center justify-center rounded-2xl bg-gradient-to-b from-white/[0.02] to-amber-500/5 border border-[var(--card-border)] hover:border-amber-500/20 transition-all p-2 gap-1.5 text-center">
                                    <div className="w-8 h-8 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 mb-0.5">
                                        <Sparkles className="w-4 h-4" />
                                    </div>
                                    <span className="text-[10px] font-black font-amiri text-[var(--card-text)]">قصص الأنبياء</span>
                                </button>
                                <button onClick={() => { if ('vibrate' in navigator) navigator.vibrate(12); setView('asmaul_husna'); }} className="flex flex-col items-center justify-center rounded-2xl bg-gradient-to-b from-white/[0.02] to-rose-500/5 border border-[var(--card-border)] hover:border-rose-500/20 transition-all p-2 gap-1.5 text-center">
                                    <div className="w-8 h-8 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-400 mb-0.5">
                                        <StarFull className="w-4 h-4" />
                                    </div>
                                    <span className="text-[10px] font-black font-amiri text-[var(--card-text)]">أسماء الله</span>
                                </button>
                                <button onClick={() => { if ('vibrate' in navigator) navigator.vibrate(12); setView('sunnah_guide'); }} className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-white/[0.02] to-transparent border border-emerald-500/15 hover:border-emerald-500/30 transition-all p-2.5 col-span-2 text-center">
                                    <ShieldCheck className="w-4 h-4 text-emerald-400 animate-pulse" />
                                    <span className="text-[10px] font-black font-amiri text-[var(--card-text)]">دليل الآداب والسنن الكامل</span>
                                </button>
                            </div>
                        );
                    case '4x1':
                        return (
                            <div className="flex items-center justify-between w-full h-full px-5 py-2.5 gap-4" dir="rtl">
                                <div className="text-right border-l border-[var(--card-border)] pl-4">
                                    <h4 className="text-xs font-black font-amiri text-amber-400 leading-none">نور المعرفة</h4>
                                    <p className="text-[7px] text-[var(--card-text-muted)] font-black uppercase mt-1 leading-none">ISLAMIC KNOWLEDGE</p>
                                </div>
                                <div className="flex-1 flex gap-2 justify-end">
                                    <button onClick={() => { if ('vibrate' in navigator) navigator.vibrate(10); setView('prophets'); }} className="px-3 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/15 border border-amber-500/10 text-amber-300 font-bold text-[10px] flex items-center gap-1.5 transition-all">
                                        <Sparkles size={11} />
                                        قصص الأنبياء
                                    </button>
                                    <button onClick={() => { if ('vibrate' in navigator) navigator.vibrate(10); setView('asmaul_husna'); }} className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/15 border border-rose-500/10 text-rose-300 font-bold text-[10px] flex items-center gap-1.5 transition-all">
                                        <StarFull size={11} />
                                        أسماء الله
                                    </button>
                                    <button onClick={() => { if ('vibrate' in navigator) navigator.vibrate(10); setView('sunnah_guide'); }} className="px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/10 text-emerald-300 font-bold text-[10px] flex items-center gap-1.5 transition-all">
                                        <ShieldCheck size={11} />
                                        دليل السنن
                                    </button>
                                </div>
                            </div>
                        );
                    case '2x4':
                    case '4x4': {
                        return (
                            <div className="flex flex-col h-full overflow-y-auto custom-scroll w-full p-5 gap-4 justify-between bg-transparent" dir="rtl">
                                <div className="flex items-center justify-between border-b border-[var(--card-border)] pb-2.5">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400">
                                            <BookOpenIcon className="w-4 h-4" />
                                        </div>
                                        <div className="text-right">
                                            <h4 className="text-sm font-black font-amiri">المكتبة الإيمانية</h4>
                                            <p className="text-[8px] font-black text-[var(--card-text-muted)] tracking-[0.1em] uppercase">Spiritual Reference</p>
                                        </div>
                                    </div>
                                    <span className="text-[9px] text-sky-400 font-bold bg-sky-500/10 border border-sky-500/10 rounded-full px-2.5 py-0.5 leading-none">
                                        اصطفاء وتدقيق
                                    </span>
                                </div>

                                <div className="flex-1 flex flex-col gap-2.5 justify-center">
                                    <button onClick={() => { if ('vibrate' in navigator) navigator.vibrate(12); setView('prophets'); }} className="flex items-center justify-between p-3 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-amber-500/25 transition-all text-right group">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 group-hover:scale-105 transition-transform">
                                                <Sparkles size={15} />
                                            </div>
                                            <div>
                                                <h5 className="text-xs font-black font-amiri text-[var(--card-text)] mb-0.5">قصص الأنبياء والرسل</h5>
                                                <p className="text-[8.5px] text-[var(--card-text-muted)] font-black">العبرة الإيمانية والحكمة الكاملة</p>
                                            </div>
                                        </div>
                                        <ChevronLeft size={14} className="text-[var(--card-text-muted)] group-hover:translate-x-[-2px] transition-transform" />
                                    </button>

                                    <button onClick={() => { if ('vibrate' in navigator) navigator.vibrate(12); setView('asmaul_husna'); }} className="flex items-center justify-between p-3 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-rose-500/25 transition-all text-right group">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 group-hover:scale-105 transition-transform">
                                                <StarFull size={15} />
                                            </div>
                                            <div>
                                                <h5 className="text-xs font-black font-amiri text-[var(--card-text)] mb-0.5">أسماء الله الحسنى الـ 99</h5>
                                                <p className="text-[8.5px] text-[var(--card-text-muted)] font-black">تدبر في صفات الخالق العظيم</p>
                                            </div>
                                        </div>
                                        <ChevronLeft size={14} className="text-[var(--card-text-muted)] group-hover:translate-x-[-2px] transition-transform" />
                                    </button>

                                    <button onClick={() => { if ('vibrate' in navigator) navigator.vibrate(12); setView('sunnah_guide'); }} className="flex items-center justify-between p-3 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-emerald-500/25 transition-all text-right group">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition-transform">
                                                <ShieldCheck size={15} />
                                            </div>
                                            <div>
                                                <h5 className="text-xs font-black font-amiri text-[var(--card-text)] mb-0.5">دليل السنن والآداب والذكر</h5>
                                                <p className="text-[8.5px] text-[var(--card-text-muted)] font-black">تطبيق الممارسات النبوية في تفاصيل اليوم</p>
                                            </div>
                                        </div>
                                        <ChevronLeft size={14} className="text-[var(--card-text-muted)] group-hover:translate-x-[-2px] transition-transform" />
                                    </button>
                                </div>
                            </div>
                        );
                    }
                    default: {
                        // Classic 4x2 beautiful Display Layout
                        return (
                            <section className="space-y-4 w-full p-6" dir="rtl">
                                <div className="flex items-center justify-between px-2">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-xl bg-sky-500/10 flex items-center justify-center text-sky-400 border border-sky-500/20">
                                            <BookOpenIcon className="w-4 h-4" />
                                        </div>
                                        <h2 className="text-xl font-black font-amiri tracking-tight">نور المعرفة</h2>
                                    </div>
                                </div>
                                <div className="grid gap-3 grid-cols-2">
                                    <div className="col-span-2">
                                        <GlassCard settings={settings} styleTheme={styleTheme} onClick={() => { if ('vibrate' in navigator) navigator.vibrate(12); setView('prophets'); }} className="p-6 group relative overflow-hidden transition-all duration-300">
                                            <div className="flex items-center justify-between relative z-10">
                                                <div className="flex items-center gap-4 flex-row">
                                                    <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shadow-lg transition-transform group-hover:scale-110">
                                                        <Sparkles className="w-6 h-6 text-amber-400" />
                                                    </div>
                                                    <div className="text-right">
                                                        <h4 className="text-lg font-black font-amiri mb-0.5">قصص الأنبياء والرسل</h4>
                                                        <p className="text-[9px] text-[var(--card-text-muted)] opacity-40 font-black uppercase tracking-widest">Prophetic Stories</p>
                                                    </div>
                                                </div>
                                                <ChevronLeft className="w-5 h-5 opacity-20 group-hover:opacity-100 group-hover:translate-x-[-4px] transition-all" />
                                            </div>
                                        </GlassCard>
                                    </div>
                                    <button onClick={() => { if ('vibrate' in navigator) navigator.vibrate(10); setView('asmaul_husna'); }} className="p-5 flex flex-col justify-between group bg-[var(--card-bg)]/[0.01] border border-[var(--card-border)] rounded-3xl text-right">
                                        <StarFull className="w-6 h-6 text-rose-400 mb-4" />
                                        <div className="mt-2">
                                            <h4 className="text-base font-black font-amiri leading-tight">أسماء الله</h4>
                                            <p className="text-[8px] opacity-35 font-black uppercase tracking-widest mt-1">99 Names</p>
                                        </div>
                                    </button>
                                    <button onClick={() => { if ('vibrate' in navigator) navigator.vibrate(10); setView('sunnah_guide'); }} className="p-5 flex flex-col justify-between group bg-[var(--card-bg)]/[0.01] border border-[var(--card-border)] rounded-3xl text-right">
                                        <ShieldCheck className="w-6 h-6 text-emerald-400 mb-4" />
                                        <div className="mt-2">
                                            <h4 className="text-base font-black font-amiri leading-tight">دليل السنن</h4>
                                            <p className="text-[8px] opacity-35 font-black uppercase tracking-widest mt-1">Sunnah</p>
                                        </div>
                                    </button>
                                </div>
                            </section>
                        );
                    }
                }
            };

            return (
                <div className="w-full h-full">
                    <GlassCard settings={settings} styleTheme={styleTheme} className="w-full h-full">
                        {renderContent()}
                    </GlassCard>
                </div>
            );
        },
        ramadan: (size, styleTheme) => {
            const renderContent = () => {
                switch(size) {
                    case '1x1':
                        return (
                            <div onClick={() => showToast('هلال رمضان يقترب، نسأل الله أن يبلغنا وإياكم الشهر الفضيل بالخير والبركات! 🌙✨')} className="flex flex-col items-center justify-center h-full w-full p-2 text-center select-none active:scale-95 transition-transform bg-transparent">
                                <Moon className="w-5 h-5 text-indigo-400 mb-1 animate-pulse" />
                                <span className="text-[9px] font-black font-amiri text-[var(--card-text)] leading-none">رمضان</span>
                            </div>
                        );
                    case '2x1':
                    case '4x1':
                        return (
                            <div onClick={() => showToast('هلال رمضان يقترب، نسأل الله أن يبلغنا وإياكم الشهر الفضيل بالخير والبركات! 🌙✨')} className="flex items-center justify-between w-full h-full px-5 py-3 gap-3">
                                <span className="text-[10px] font-black text-indigo-400 bg-indigo-500/10 border border-indigo-500/10 rounded-full px-3 py-1 font-mono">رمضان يقترب</span>
                                <div className="flex items-center gap-2 pr-1">
                                    <span className="text-xs font-black text-[var(--card-text)] leading-none">شوقاً للشهر الكريم</span>
                                    <Moon className="w-4 h-4 text-indigo-400" />
                                </div>
                            </div>
                        );
                    default: {
                        return (
                            <div className="w-full h-full">
                                {size === '1x2' || size === '2x1' ? (
                                    <div className="p-4 flex flex-col items-center justify-center text-center h-full">
                                        <Moon className="w-6 h-6 text-indigo-400 mb-2" />
                                        <h4 className="text-sm font-black font-amiri text-[var(--card-text)]">رمضان يقترب</h4>
                                    </div>
                                ) : (
                                    <RamadanCountdown settings={settings} setSettings={setSettings} styleTheme={styleTheme} />
                                )}
                            </div>
                        );
                    }
                }
            };
            return (
                <div className="w-full h-full">
                    {size === '1x1' || size === '2x1' || size === '4x1' ? (
                        <motion.div 
                            whileHover={{ y: -2, scale: 1.01 }}
                            className="relative overflow-hidden transition-all duration-300 w-full h-full border border-white/30 dark:border-white/[0.08] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.35),_inset_0_4px_12px_rgba(255,255,255,0.15)] bg-white/10 dark:bg-black/20 backdrop-blur-[35px] rounded-[2.5rem] text-[var(--card-text)] flex flex-col justify-between"
                        >
                            {/* Fluid Liquid Flowing Gradients - Violet & Amber theme for Ramadan */}
                            {!settings.reducedMotion && (
                                <>
                                    {/* Fluid Blob 1 - Indigo/Violet */}
                                    <motion.div
                                        animate={{
                                            x: [-20, 20, -10, -20],
                                            y: [-15, 15, -20, -15],
                                            scale: [1, 1.2, 0.9, 1],
                                            borderRadius: [
                                                "40% 60% 70% 30% / 40% 40% 60% 60%",
                                                "70% 30% 50% 50% / 60% 30% 70% 40%",
                                                "40% 60% 70% 30% / 40% 40% 60% 60%"
                                            ]
                                        }}
                                        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                                        className="absolute -right-12 -top-12 w-32 h-32 bg-gradient-to-br from-indigo-500/25 via-purple-500/15 to-pink-500/10 blur-[15px] pointer-events-none -z-10"
                                    />
                                    {/* Fluid Blob 2 - Gold/Amber */}
                                    <motion.div
                                        animate={{
                                            x: [15, -15, 10, 15],
                                            y: [15, -10, 15, 15],
                                            scale: [0.9, 1.15, 0.95, 0.9],
                                            borderRadius: [
                                                "50% 50% 30% 70% / 50% 60% 40% 50%",
                                                "30% 70% 70% 30% / 50% 30% 70% 50%",
                                                "50% 50% 30% 70% / 50% 60% 40% 50%"
                                            ]
                                        }}
                                        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
                                        className="absolute -left-12 -bottom-12 w-32 h-32 bg-gradient-to-br from-amber-500/20 via-orange-500/15 to-rose-500/10 blur-[15px] pointer-events-none -z-10"
                                    />
                                </>
                            )}

                            {/* Highly-realistic Liquid Glass frosted specular reflections */}
                            <div className="absolute top-1 left-6 right-6 h-[25%] bg-gradient-to-b from-white/20 to-transparent rounded-full opacity-60 dark:opacity-30 blur-[2px] pointer-events-none -z-10" />
                            <div className="absolute inset-2 border-t border-l border-white/20 rounded-[2.3rem] opacity-50 pointer-events-none blur-[1px] -z-10" />
                            
                            <div className="relative z-10 w-full h-full flex flex-col justify-between">
                                {renderContent()}
                            </div>
                        </motion.div>
                    ) : (
                        renderContent()
                    )}
                </div>
            );
        },
        mosque: (size, styleTheme) => {
            const isEnglish = settings.language === 'en';
            const renderContent = () => {
                switch(size) {
                    case '1x1':
                        return (
                            <div onClick={handleNearestMosque} className="flex flex-col items-center justify-center h-full w-full p-2 text-center select-none active:scale-95 transition-transform bg-transparent">
                                <MapPin className="w-5 h-5 text-sky-400 mb-1" />
                                <span className="text-[9px] font-black font-amiri text-[var(--card-text)]">{isEnglish ? "Mosque" : "المسجد"}</span>
                            </div>
                        );
                    case '2x1':
                    case '4x1':
                        return (
                            <div onClick={handleNearestMosque} className="flex items-center justify-between w-full h-full px-5 py-3 gap-3">
                                <span className="text-[9px] font-black text-sky-400 bg-sky-500/15 border border-sky-500/10 rounded-full px-3 py-1 font-mono">{isEnglish ? "Geosearch" : "بحث جغرافي"}</span>
                                <div className="flex items-center gap-2 pr-1">
                                    <span className="text-xs font-black text-[var(--card-text)] leading-none">{isEnglish ? "Nearest Mosque" : "أقرب مسجد لك"}</span>
                                    <MapPin className="w-4 h-4 text-sky-400" />
                                </div>
                            </div>
                        );
                    default: {
                        return (
                            <div className="w-full h-full p-6 text-right">
                                <div className="flex justify-between relative z-10 flex-col gap-4 h-full">
                                    <div className="flex items-center justify-between">
                                        <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400">
                                            <MapPin className="w-5 h-5 animate-bounce" />
                                        </div>
                                        <div className="text-right">
                                            <h4 className="text-lg font-black font-amiri text-[var(--card-text)]">{isEnglish ? "Nearest Mosque" : "أقرب مسجد"}</h4>
                                            <span className="text-[8px] opacity-40 font-black uppercase">NEARBY MOSQUE</span>
                                        </div>
                                    </div>
                                    
                                    <div className="my-2 p-3 bg-white/10 dark:bg-black/30 rounded-2xl border border-white/25 dark:border-white/[0.05] text-center backdrop-blur-md">
                                        <p className="text-xs text-[var(--card-text-muted)] leading-relaxed font-amiri">{isEnglish ? "Find prayer mosques around you based on your actual geographic location and walking distance." : "أوجد مساجد وجوامع الصلاة من حولك بناءً على موقعك الجغرافي الفعلي ومسافة السير"}</p>
                                    </div>

                                    <button 
                                        onClick={handleNearestMosque}
                                        className="w-full py-2.5 bg-sky-500/20 hover:bg-sky-500/30 text-sky-400 border border-sky-500/20 rounded-2xl font-black text-xs transition-colors"
                                    >
                                        {isEnglish ? "Find on Google Maps" : "ابحث الآن بخرائط Google"}
                                    </button>
                                </div>
                            </div>
                        );
                    }
                }
            };
            return (
                <div className="w-full h-full select-none">
                    <motion.div 
                        whileHover={{ y: -2, scale: 1.01 }}
                        className="relative overflow-hidden transition-all duration-300 w-full h-full border border-white/30 dark:border-white/[0.08] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.35),_inset_0_4px_12px_rgba(255,255,255,0.15)] bg-white/10 dark:bg-black/20 backdrop-blur-[35px] rounded-[2.5rem] text-[var(--card-text)] flex flex-col justify-between"
                    >
                        {/* Fluid Liquid Flowing Gradients - Emerald & Sky theme for Mosque */}
                        {!settings.reducedMotion && (
                            <>
                                {/* Fluid Blob 1 - Emerald/Teal */}
                                <motion.div
                                    animate={{
                                        x: [-20, 20, -10, -20],
                                        y: [-15, 15, -20, -15],
                                        scale: [1, 1.2, 0.9, 1],
                                        borderRadius: [
                                            "40% 60% 70% 30% / 40% 40% 60% 60%",
                                            "70% 30% 50% 50% / 60% 30% 70% 40%",
                                            "40% 60% 70% 30% / 40% 40% 60% 60%"
                                        ]
                                    }}
                                    transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                                    className="absolute -right-12 -top-12 w-44 h-44 bg-gradient-to-br from-emerald-500/30 via-teal-500/20 to-cyan-500/10 blur-[20px] pointer-events-none -z-10"
                                />
                                {/* Fluid Blob 2 - Sky/Teal */}
                                <motion.div
                                    animate={{
                                        x: [15, -15, 10, 15],
                                        y: [15, -10, 15, 15],
                                        scale: [0.9, 1.15, 0.95, 0.9],
                                        borderRadius: [
                                            "50% 50% 30% 70% / 50% 60% 40% 50%",
                                            "30% 70% 70% 30% / 50% 30% 70% 50%",
                                            "50% 50% 30% 70% / 50% 60% 40% 50%"
                                        ]
                                    }}
                                    transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
                                    className="absolute -left-12 -bottom-12 w-44 h-44 bg-gradient-to-br from-sky-500/25 via-emerald-500/15 to-teal-500/10 blur-[20px] pointer-events-none -z-10"
                                />
                            </>
                        )}

                        {/* Highly-realistic Liquid Glass frosted specular reflections */}
                        <div className="absolute top-1 left-6 right-6 h-[25%] bg-gradient-to-b from-white/20 to-transparent rounded-full opacity-60 dark:opacity-30 blur-[2px] pointer-events-none -z-10" />
                        <div className="absolute inset-2 border-t border-l border-white/20 rounded-[2.3rem] opacity-50 pointer-events-none blur-[1px] -z-10" />
                        
                        <div className="relative z-10 w-full h-full flex flex-col justify-between">
                            {renderContent()}
                        </div>
                    </motion.div>
                </div>
            );
        },
        audio_radio: (size, styleTheme) => {
            const MINI_STATIONS = [
                { name: "إذاعة القاهرة العامة", url: "https://backup.qurango.net/radio/tarabeel" },
                { name: "تلاوات خاشعة متواصلة", url: "https://backup.qurango.net/radio/salma" },
                { name: "الرقية الشرعية", url: "https://backup.qurango.net/radio/ruqiah" }
            ];
            
            const currentStation = MINI_STATIONS[widgetRadioSectionIndex];
            
            const handleCycleStation = (e: React.MouseEvent) => {
                e.stopPropagation();
                const nextIndex = (widgetRadioSectionIndex + 1) % MINI_STATIONS.length;
                setWidgetRadioSectionIndex(nextIndex);
                if (widgetRadioActive) {
                    if (widgetRadioAudioRef.current) {
                        widgetRadioAudioRef.current.pause();
                        widgetRadioAudioRef.current.src = MINI_STATIONS[nextIndex].url;
                        widgetRadioAudioRef.current.play().catch(err => console.log(err));
                    }
                }
            };

            const handlePlayToggle = (e: React.MouseEvent) => {
                e.stopPropagation();
                handleWidgetRadioPlay(currentStation.url);
            };

            const renderContent = () => {
                switch(size) {
                    case '1x1':
                        return (
                            <div onClick={() => setView('quran_radio')} className="flex flex-col items-center justify-center h-full w-full p-2 text-center select-none active:scale-95 transition-transform bg-transparent">
                                <Radio className={`w-5 h-5 text-emerald-400 mb-1 ${widgetRadioActive ? 'animate-pulse' : ''}`} />
                                <span className="text-[10px] font-black font-amiri text-[var(--card-text)] leading-none">الإذاعة</span>
                            </div>
                        );
                    case '2x1':
                    case '4x1':
                        return (
                            <div onClick={() => setView('quran_radio')} className="flex items-center justify-between w-full h-full px-5 py-3">
                                <button onClick={handlePlayToggle} className="w-10 h-10 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                                    {widgetRadioActive ? <Pause size={14} /> : <Play size={14} className="translate-x-[-1px]" />}
                                </button>
                                <div className="flex items-center gap-2 pr-1">
                                    <span className="text-xs font-black text-[var(--card-text)]">{currentStation.name}</span>
                                    <Radio className={`w-4 h-4 text-emerald-400 ${widgetRadioActive ? 'animate-bounce' : ''}`} />
                                </div>
                            </div>
                        );
                    default: {
                        return (
                            <div className="w-full h-full p-6 text-right relative overflow-hidden flex flex-col justify-between">
                                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] opacity-[0.015] pointer-events-none" />
                                
                                <div className="flex items-center justify-between relative z-10 w-full mb-2">
                                    <button 
                                        onClick={() => setView('quran_radio')}
                                        className="px-3 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-[9px] font-black uppercase tracking-widest rounded-full transition-all border border-emerald-500/10"
                                    >
                                        فتح الإذاعة الكاملة
                                    </button>
                                    <div className="flex items-center gap-2.5">
                                        <div className="text-right">
                                            <h4 className="text-md font-black font-amiri text-[var(--card-text)] leading-none">الإذاعة المباشرة</h4>
                                            <span className="text-[8px] opacity-40 font-black tracking-widest uppercase font-mono">LIVE ISLAMIC RADIO</span>
                                        </div>
                                        <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                                            <Radio size={16} className={widgetRadioActive ? 'animate-pulse' : ''} />
                                        </div>
                                    </div>
                                </div>

                                <div className="my-3 p-4 bg-gray-50 dark:bg-zinc-900 rounded-2xl border border-[var(--card-border)] relative flex items-center justify-between gap-4">
                                    <div className="flex items-end gap-[3px] h-6 pl-1">
                                        {[1, 2, 3, 4, 5, 6].map((bar) => (
                                            <motion.div
                                                key={`wave-bar-${bar}`}
                                                animate={widgetRadioActive ? {
                                                    scaleY: [0.3, 1, 0.3],
                                                } : { scaleY: 0.2 }}
                                                transition={{
                                                    duration: 0.6 + bar * 0.1,
                                                    repeat: Infinity,
                                                    ease: "easeInOut"
                                                }}
                                                className="w-[3px] h-full bg-emerald-500 origin-bottom rounded-full"
                                            />
                                        ))}
                                    </div>

                                    <div className="text-right flex-1 min-w-0">
                                        <span className="text-[9px] font-bold text-emerald-400 block mb-0.5">تبث الآن</span>
                                        <h5 className="text-sm font-black font-amiri text-[var(--card-text)] truncate">{currentStation.name}</h5>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 w-full">
                                    <button 
                                        onClick={handleCycleStation}
                                        className="flex-1 py-3 bg-[var(--card-bg)] hover:bg-gray-50 dark:hover:bg-zinc-800 text-[var(--card-text)] rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors border border-[var(--card-border)]"
                                    >
                                        <span>تغيير القناة</span>
                                        <ChevronLeft size={12} />
                                    </button>
                                    
                                    <button 
                                        onClick={handlePlayToggle}
                                        className="w-12 h-12 rounded-full bg-emerald-500 hover:bg-emerald-600 border border-emerald-400/20 flex items-center justify-center text-black shadow-lg shadow-emerald-500/10 transition-transform active:scale-95 duration-100"
                                    >
                                        {widgetRadioActive ? <Pause size={18} /> : <Play size={18} className="translate-x-[-1px]" />}
                                    </button>
                                </div>
                            </div>
                        );
                    }
                }
            };
            return (
                <div className="w-full h-full">
                    <GlassCard settings={settings} styleTheme={styleTheme} className="w-full h-full select-none">
                        {renderContent()}
                    </GlassCard>
                </div>
            );
        },
        audio_tafsir: (size, styleTheme) => {
            const MINI_TAFSIRS = [
                { name: "سورة الفاتحة - ابن كثير", url: "https://server11.mp3quran.net/tafseer/tabari/001.mp3" },
                { name: "سورة الكهف - ابن كثير", url: "https://server11.mp3quran.net/tafseer/tabari/018.mp3" },
                { name: "سورة الملك - ابن كثير", url: "https://server11.mp3quran.net/tafseer/tabari/067.mp3" }
            ];
            
            const currentTafsir = MINI_TAFSIRS[widgetTafsirSectionIndex];
            
            const handleCycleTafsir = (e: React.MouseEvent) => {
                e.stopPropagation();
                const nextIndex = (widgetTafsirSectionIndex + 1) % MINI_TAFSIRS.length;
                setWidgetTafsirSectionIndex(nextIndex);
                if (widgetTafsirActive) {
                    if (widgetTafsirAudioRef.current) {
                        widgetTafsirAudioRef.current.pause();
                        widgetTafsirAudioRef.current.src = MINI_TAFSIRS[nextIndex].url;
                        widgetTafsirAudioRef.current.play().catch(err => console.log(err));
                    }
                }
            };

            const handlePlayToggle = (e: React.MouseEvent) => {
                e.stopPropagation();
                handleWidgetTafsirPlay(currentTafsir.url);
            };

            const renderContent = () => {
                switch(size) {
                    case '1x1':
                        return (
                            <div onClick={() => setView('tafsir')} className="flex flex-col items-center justify-center h-full w-full p-2 text-center select-none active:scale-95 transition-transform bg-transparent">
                                <BookOpen className={`w-5 h-5 text-indigo-400 mb-1 ${widgetTafsirActive ? 'animate-pulse' : ''}`} />
                                <span className="text-[10px] font-black font-amiri text-[var(--card-text)] leading-none">التفسير</span>
                            </div>
                        );
                    case '2x1':
                    case '4x1':
                        return (
                            <div onClick={() => setView('tafsir')} className="flex items-center justify-between w-full h-full px-5 py-3">
                                <button onClick={handlePlayToggle} className="w-10 h-10 rounded-full bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                                    {widgetTafsirActive ? <Pause size={14} /> : <Play size={14} className="translate-x-[-1px]" />}
                                </button>
                                <div className="flex items-center gap-2 pr-1">
                                    <span className="text-xs font-black text-[var(--card-text)]">{currentTafsir.name}</span>
                                    <BookOpen className={`w-4 h-4 text-indigo-400 ${widgetTafsirActive ? 'animate-bounce' : ''}`} />
                                </div>
                            </div>
                        );
                    default: {
                        return (
                            <div className="w-full h-full p-6 text-right relative overflow-hidden flex flex-col justify-between">
                                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] opacity-[0.015] pointer-events-none" />
                                
                                <div className="flex items-center justify-between relative z-10 w-full mb-2">
                                    <button 
                                        onClick={() => setView('tafsir')}
                                        className="px-3 py-1 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 text-[9px] font-black uppercase tracking-widest rounded-full transition-all border border-indigo-500/10"
                                    >
                                        المكتبة الصوتية كاملة
                                    </button>
                                    <div className="flex items-center gap-2.5">
                                        <div className="text-right">
                                            <h4 className="text-md font-black font-amiri text-[var(--card-text)] leading-none">التفسير الصوتي</h4>
                                            <span className="text-[8px] opacity-40 font-black tracking-widest uppercase font-mono">AUDIO TAFSIR CLASSICS</span>
                                        </div>
                                        <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                                            <BookOpen size={16} className={widgetTafsirActive ? 'animate-pulse' : ''} />
                                        </div>
                                    </div>
                                </div>

                                <div className="my-3 p-4 bg-gray-50 dark:bg-zinc-900 rounded-2xl border border-[var(--card-border)] relative flex items-center justify-between gap-4">
                                    <div className="flex items-end gap-[3px] h-6 pl-1">
                                        {[1, 2, 3, 4, 5, 6].map((bar) => (
                                            <motion.div
                                                key={`tafsir-wave-${bar}`}
                                                animate={widgetTafsirActive ? {
                                                    scaleY: [0.3, 1, 0.3],
                                                } : { scaleY: 0.2 }}
                                                transition={{
                                                    duration: 0.6 + bar * 0.1,
                                                    repeat: Infinity,
                                                    ease: "easeInOut"
                                                }}
                                                className="w-[3px] h-full bg-indigo-400 origin-bottom rounded-full"
                                            />
                                        ))}
                                    </div>

                                    <div className="text-right flex-1 min-w-0">
                                        <span className="text-[9px] font-bold text-indigo-400 block mb-0.5">مقطع التفسير المختار</span>
                                        <h5 className="text-sm font-black font-amiri text-[var(--card-text)] truncate">{currentTafsir.name}</h5>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 w-full">
                                    <button 
                                        onClick={handleCycleTafsir}
                                        className="flex-1 py-3 bg-[var(--card-bg)] hover:bg-gray-50 dark:hover:bg-zinc-800 text-[var(--card-text)] rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors border border-[var(--card-border)]"
                                    >
                                        <span>السورة التالية</span>
                                        <ChevronLeft size={12} />
                                    </button>
                                    
                                    <button 
                                        onClick={handlePlayToggle}
                                        className="w-12 h-12 rounded-full bg-indigo-500 hover:bg-indigo-600 border border-indigo-400/20 flex items-center justify-center text-black shadow-lg shadow-indigo-500/10 transition-transform active:scale-95 duration-100"
                                    >
                                        {widgetTafsirActive ? <Pause size={18} /> : <Play size={18} className="translate-x-[-1px]" />}
                                    </button>
                                </div>
                            </div>
                        );
                    }
                }
            };
            return (
                <div className="w-full h-full">
                    <GlassCard settings={settings} styleTheme={styleTheme} className="w-full h-full select-none">
                        {renderContent()}
                    </GlassCard>
                </div>
            );
        },
        istikhara: (size, styleTheme) => {
            const handleNavigate = () => {
                if ('vibrate' in navigator) navigator.vibrate(15);
                setView('istikhara');
            };

            const renderContent = () => {
                switch(size) {
                    case '1x1':
                        return (
                            <div onClick={handleNavigate} className="flex flex-col items-center justify-center h-full w-full p-2 text-center select-none active:scale-95 transition-transform cursor-pointer bg-transparent">
                                <Sparkles className="w-5 h-5 text-emerald-400 mb-1" />
                                <span className="text-[10px] font-black font-amiri text-[var(--card-text)]">الاستخارة</span>
                            </div>
                        );
                    case '2x1':
                    case '4x1':
                        return (
                            <div onClick={handleNavigate} className="flex items-center justify-between w-full h-full px-5 py-3 select-none active:scale-95 transition-transform cursor-pointer" dir="rtl">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                                        <Sparkles size={16} />
                                    </div>
                                    <div className="text-right">
                                        <h4 className="text-xs font-black text-[var(--card-text)] font-sans">تعلم صلاة الاستخارة</h4>
                                        <p className="text-[9px] text-[var(--card-text-muted)] font-bold mt-0.5">الدليل والخطوات التفاعلية البديهية</p>
                                    </div>
                                </div>
                                <ChevronLeft size={16} className="text-[var(--card-text-muted)]" />
                            </div>
                        );
                    case '1x2':
                        return (
                            <div onClick={handleNavigate} className="flex flex-col justify-between h-full w-full p-3.5 text-center select-none active:scale-95 transition-transform cursor-pointer bg-transparent" dir="rtl">
                                <span className="text-[9px] font-black text-[var(--card-text-muted)] tracking-widest uppercase">دليل العبادة</span>
                                <div className="flex flex-col items-center gap-1.5 my-2">
                                    <Sparkles className="w-7 h-7 text-emerald-400 animate-pulse" />
                                    <h4 className="text-xs font-black text-[var(--card-text)] font-amiri">كيفية صلاة الاستخارة</h4>
                                </div>
                                <span className="text-[8px] font-black text-emerald-400/85">ابدأ الدليل ➔</span>
                            </div>
                        );
                    default: { // '2x2', '4x2', '4x4'
                        return (
                            <div onClick={handleNavigate} className="w-full h-full p-6 text-right relative overflow-hidden flex flex-col justify-between select-none active:scale-98 transition-transform cursor-pointer" dir="rtl">
                                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] opacity-[0.015] pointer-events-none" />
                                
                                <div className="flex items-center justify-between relative z-10 w-full mb-2">
                                    <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 text-[9px] font-black uppercase tracking-widest rounded-full border border-emerald-500/10">تفويض الأمور</span>
                                    <div className="flex items-center gap-2.5">
                                        <div className="text-right">
                                            <h4 className="text-md font-black font-amiri text-[var(--card-text)] leading-none">صلاة الاستخارة</h4>
                                            <span className="text-[8px] opacity-40 font-black tracking-widest uppercase font-mono">ISTIKHARA INTERACTIVE</span>
                                        </div>
                                        <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                                            <Sparkles size={16} />
                                        </div>
                                    </div>
                                </div>

                                <div className="my-2.5 space-y-1.5 text-right w-full">
                                    <div className="flex items-center gap-2 text-[var(--card-text-muted)]">
                                        <span className="w-4 h-4 rounded-full bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-[9px] font-black text-emerald-400">١</span>
                                        <span className="text-[11px] font-bold">الوضوء وصلاة ركعتين نافلة بغير الفريضة</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-[var(--card-text-muted)]">
                                        <span className="w-4 h-4 rounded-full bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-[9px] font-black text-emerald-400">٢</span>
                                        <span className="text-[11px] font-bold">تلاوة دعاء الاستخارة بقلب حاضر موقن</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-[var(--card-text-muted)]">
                                        <span className="w-4 h-4 rounded-full bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-[9px] font-black text-emerald-400">٣</span>
                                        <span className="text-[11px] font-bold">السعي والتسليم لقضاء الله والرضا بالنتيجة</span>
                                    </div>
                                </div>

                                <div className="w-full h-11 rounded-2xl bg-emerald-500 hover:bg-emerald-600 font-black text-[11px] text-black flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/20 mt-1 transition-all font-sans">
                                    <span>افتح دليل الاستخارة التفاعلي</span>
                                    <ChevronLeft size={14} />
                                </div>
                            </div>
                        );
                    }
                }
            };

            return (
                <div className="w-full h-full">
                    <GlassCard settings={settings} styleTheme={styleTheme} className="w-full h-full">
                        {renderContent()}
                    </GlassCard>
                </div>
            );
        },
        hadith_search_bar: (size, styleTheme) => {
            const [localQuery, setLocalQuery] = useState('');

            const triggerSearch = (e?: React.FormEvent) => {
                if (e) {
                    e.preventDefault();
                    e.stopPropagation();
                }
                const activeWord = localQuery.trim();
                if (!activeWord) return;
                
                if ('vibrate' in navigator) navigator.vibrate(20);
                setHadithSearchPreQuery(activeWord);
                setView('hadith_search');
            };

            const renderContent = () => {
                switch(size) {
                    case '1x1':
                        return (
                            <div onClick={() => setView('hadith_search')} className="flex flex-col items-center justify-center h-full w-full p-2 text-center select-none active:scale-95 transition-transform cursor-pointer bg-transparent">
                                <Search className="w-5 h-5 text-amber-400 mb-1" />
                                <span className="text-[10px] font-black font-amiri text-[var(--card-text)]">بحث الحديث</span>
                            </div>
                        );
                    case '2x1':
                        return (
                            <div onClick={() => setView('hadith_search')} className="flex items-center justify-between w-full h-full px-5 py-3 select-none active:scale-95 transition-transform cursor-pointer" dir="rtl">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                                        <Search size={16} />
                                    </div>
                                    <div className="text-right">
                                        <h4 className="text-xs font-black text-[var(--card-text)] font-sans">البحث في السنة النبوية</h4>
                                        <p className="text-[9px] text-[var(--card-text-muted)] font-bold mt-0.5">الدرر السنية لتخريج الأحاديث</p>
                                    </div>
                                </div>
                                <ChevronLeft size={16} className="text-[var(--card-text-muted)]" />
                            </div>
                        );
                    default: { // '2x2', '4x2', '4x4', '4x1' etc.
                        return (
                            <div className="w-full h-full p-5 text-right relative overflow-hidden flex flex-col justify-between select-none" dir="rtl" onClick={(e) => e.stopPropagation()}>
                                <div className="absolute inset-0 bg-[#0c0d10]/50 pointer-events-none" />
                                
                                <div className="flex items-center justify-between relative z-10 w-full mb-1">
                                    <span className="px-2.5 py-0.5 bg-amber-500/10 text-amber-400 text-[8px] font-black tracking-wider rounded-lg border border-amber-500/10 font-sans">محرك البحث المباشر</span>
                                    <div className="flex items-center gap-2">
                                        <div className="text-right flex flex-col items-end">
                                            <h4 className="text-xs font-black text-[var(--card-text)] leading-none font-sans">موسوعة الحديث الشريف</h4>
                                            <span className="text-[8px] opacity-40 font-black font-mono mt-1">HADITH SEARCH SERVICE</span>
                                        </div>
                                        <Search size={14} className="text-amber-400 animate-pulse" />
                                    </div>
                                </div>

                                <div className="mt-3 relative z-20 w-full" onClick={(e) => e.stopPropagation()}>
                                    <FinderSearch 
                                        value={localQuery}
                                        onChange={setLocalQuery}
                                        placeholder="اكتب كلمة أو موضوع للبحث بالدرر السنية..."
                                        onSubmit={triggerSearch}
                                        hasButton={true}
                                    />
                                </div>

                                <div className="text-[9px] text-[var(--card-text-muted)] font-bold flex items-center justify-between border-t border-[var(--card-border)] pt-2 font-sans">
                                    <span>صحة الحديث وتخريجه فوراً بالدرر السنية</span>
                                    <span className="text-amber-400/65 underline cursor-pointer" onClick={() => setView('hadith_search')}>تصفّح المفضلة ➔</span>
                                </div>
                            </div>
                        );
                    }
                }
            };

            return (
                <div className="w-full h-full">
                    <GlassCard settings={settings} styleTheme={styleTheme} className="w-full h-full">
                        {renderContent()}
                    </GlassCard>
                </div>
            );
        }
    };

    const khatmahProgress = Math.round(((quranData.khatmah.lastRead ? SURAH_START_PAGES[quranData.khatmah.lastRead.surah] : 1) / 604) * 100);

    const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.1 } } };
    const itemVariants = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };

    const greeting = useMemo(() => {
        const h = currentTime.getHours();
        if (h < 4) return 'ليلٌ يغشاهُ السكون';
        if (h < 11) return 'باحُ البركاتِ والبِشْر';
        if (h < 15) return 'وقتُ السعيِ والحياة';
        if (h < 18) return 'عصرُ النشاطِ والهمة';
        return 'مساءُ الخيراتِ والطاعات';
    }, [currentTime]);

    const handleShare = () => {
        const shareUrl = window.location.href;
        if (navigator.share) {
            navigator.share({
                title: 'تطبيق آجر',
                text: 'كن رفيقي في طريق الصالحين مع تطبيق آجر للذكر والعبادة',
                url: shareUrl,
            }).catch(e => console.log('Share failed:', e));
        } else {
            navigator.clipboard.writeText(shareUrl);
        }
    };

    const handleNearestMosque = () => {
        const openMap = (lat?: number, lng?: number) => {
            const url = lat && lng 
                ? `https://www.google.com/maps/search/mosque/@${lat},${lng},15z`
                : 'https://www.google.com/maps/search/mosque';
            window.open(url, '_blank');
        };

        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    openMap(latitude, longitude);
                },
                (error) => {
                    console.error("Error getting location:", error);
                    openMap();
                }
            );
        } else {
            openMap();
        }
    };

    if (settings.isSeniorMode) {
        // Simple Audio Supplication Reader using browser Web Speech
        const playAudibleDua = () => {
            if ('vibrate' in navigator) navigator.vibrate(30);
            const utterance = new SpeechSynthesisUtterance("اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا. اللهم أسعد قلوب أمهاتنا وآبائنا، واكتب لهم الأجر والقبول والسكينة.");
            utterance.lang = 'ar';
            utterance.rate = 0.8; // Slow for elders
            window.speechSynthesis.cancel();
            window.speechSynthesis.speak(utterance);
        };

        const playSurah = (key: string, url: string) => {
            if ('vibrate' in navigator) navigator.vibrate(20);
            if (playingSurahKey === key) {
                if (audioRef.current) {
                    audioRef.current.pause();
                }
                setPlayingSurahKey(null);
            } else {
                if (audioRef.current) {
                    audioRef.current.pause();
                }
                const audio = new Audio(url);
                audioRef.current = audio;
                audio.play().then(() => {
                    setPlayingSurahKey(key);
                }).catch(err => {
                    console.error("Audio play failed:", err);
                    showToast("خطأ في تشغيل الصوت، يرجى التأكد من اتصال الإنترنت");
                });
                audio.onended = () => {
                    setPlayingSurahKey(null);
                };
            }
        };

        return (
            <div className="flex flex-col h-full overflow-y-auto custom-scroll w-full bg-black text-white text-right rtl overflow-hidden select-none">
                
                {/* Simplified High-Contrast Header */}
                <header className="relative z-10 p-6 bg-zinc-900 border-b-4 border-white flex flex-col xs:flex-row gap-4 justify-between items-center shadow-2xl">
                    <button 
                        onClick={() => {
                            if ('vibrate' in navigator) navigator.vibrate(25);
                            if (audioRef.current) audioRef.current.pause();
                            window.speechSynthesis.cancel();
                            setSettings(s => ({ ...s, isSeniorMode: false }));
                        }}
                        className="px-6 py-4 bg-zinc-950 hover:bg-zinc-800 text-white rounded-2xl font-black text-lg border-4 border-red-500 active:scale-95 transition-all w-full xs:w-auto text-center cursor-pointer"
                    >
                        خروج من الوضع المبسط
                    </button>
                    <div className="flex flex-col items-center xs:items-end gap-1 text-center xs:text-right">
                        <span className="text-sm font-black text-yellow-400 tracking-[0.2em] uppercase">الوضع المبسط عالي التباين 📿</span>
                        <h1 className="text-3xl font-black font-amiri text-white">مرحباً بك يا والدنا العزيز 🌾</h1>
                    </div>
                </header>

                <div className="p-6 pb-44 space-y-8 relative z-10 max-w-2xl mx-auto w-full">
                    
                    {/* Welcome loving message (Pure simplicity) */}
                    <div className="bg-zinc-900 p-8 rounded-[2rem] border-4 border-white text-center shadow-xl">
                        <p className="text-3xl font-black font-amiri text-yellow-400 mb-2 leading-relaxed">"بركة الدار ونورها الوضاء"</p>
                        <p className="text-lg font-bold text-zinc-300 leading-relaxed">نسأل الله أن يحفظك ويمدك بالصحة والعافية ويسر الطاعة.</p>
                    </div>

                    {/* Prayer Times Section - Absolute High-Contrast Design */}
                    <div className="bg-zinc-900 p-8 rounded-[2.5rem] border-4 border-white shadow-2xl relative overflow-hidden">
                        <div className="flex items-center gap-4 mb-6 justify-center">
                            <Clock size={36} className="text-yellow-400" />
                            <h2 className="text-3xl font-black font-amiri text-white">مواقيت الصلاة اليوم</h2>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
                            {prayerTimes ? (
                                Object.entries(prayerTimes).filter(([key]) => ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].includes(key)).map(([key, time]) => {
                                    const names: any = { Fajr: 'الفجر', Dhuhr: 'الظهر', Asr: 'العصر', Maghrib: 'المغرب', Isha: 'العشاء' };
                                    return (
                                        <div key={key} className="bg-black p-6 rounded-2xl border-4 border-white flex flex-col items-center justify-center shadow-md">
                                            <span className="text-xl font-black text-zinc-300 mb-2">{names[key]}</span>
                                            <span className="text-4xl font-black text-yellow-400 font-mono tracking-tight" dir="ltr">{formatNumber(time)}</span>
                                        </div>
                                    );
                                })
                            ) : (
                                <p className="col-span-5 text-center py-6 font-bold text-zinc-300 text-lg">جاري تحديث الأوقات المباركة...</p>
                            )}
                        </div>
                    </div>

                    {/* Giant Instant Tasbih Counter (السبحة الفورية السريعة) */}
                    <div className="bg-zinc-900 p-8 rounded-[2.5rem] border-4 border-white shadow-2xl flex flex-col items-center justify-center gap-6 text-center">
                        <div className="space-y-1">
                            <span className="text-sm font-black text-yellow-400 uppercase tracking-widest block">السبحة الفورية السريعة 📿</span>
                            <p className="text-lg font-bold text-zinc-300">سبّح واذكر الله مباشرة من هنا بلمسة واحدة</p>
                        </div>
                        
                        <div className="flex flex-col items-center justify-center gap-4 w-full">
                            {/* Giant count bubble */}
                            <div className="text-7xl font-black text-white font-mono bg-black border-4 border-white px-8 py-5 rounded-3xl min-w-[200px] shadow-inner">
                                {formatNumber(seniorTasbihCount.toString())}
                            </div>
                            
                            {/* Giant tap button */}
                            <button 
                                onClick={(e) => {
                                    const rect = e.currentTarget.getBoundingClientRect();
                                    const x = rect.left + rect.width / 2;
                                    const y = rect.top + rect.height / 2;
                                    if ('vibrate' in navigator) navigator.vibrate([15]);
                                    setSeniorTasbihCount(prev => prev + 1);
                                    spawnParticle(x, y, "+١ سبحان الله");
                                }}
                                className="w-full max-w-sm py-6 rounded-3xl bg-white hover:bg-zinc-200 text-black font-black text-2xl flex items-center justify-center gap-4 shadow-xl active:scale-95 transition-all cursor-pointer border-4 border-yellow-400"
                            >
                                <span>اضغط هنا للتسبيح</span>
                                <Plus size={28} strokeWidth={3} />
                            </button>

                            {/* Reset counter */}
                            <button 
                                onClick={() => {
                                    if ('vibrate' in navigator) navigator.vibrate([30, 20]);
                                    setSeniorTasbihCount(0);
                                    showToast("تم تصفير المسبحة بنجاح");
                                }}
                                className="px-6 py-2.5 bg-zinc-950 hover:bg-zinc-850 text-red-400 font-black text-sm rounded-xl border-2 border-red-500/50 active:scale-95 transition-all mt-2 cursor-pointer"
                            >
                                إعادة تصفير العداد
                            </button>
                        </div>
                    </div>

                    {/* Interactive Audible Supplication Card */}
                    <div className="bg-zinc-900 p-8 rounded-[2.5rem] border-4 border-white shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="flex-1 text-right space-y-2">
                            <span className="text-sm font-black text-yellow-400 uppercase tracking-widest block">الدعاء المسموع 🔊</span>
                            <p className="text-3xl font-black font-amiri text-white leading-relaxed">
                                "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا"
                            </p>
                        </div>
                        <button 
                            onClick={playAudibleDua}
                            className="w-full md:w-auto px-8 py-5 rounded-2xl bg-white hover:bg-zinc-200 text-black font-black text-xl flex items-center justify-center gap-3 shadow-lg active:scale-95 transition-all cursor-pointer border-4 border-yellow-400 shrink-0"
                        >
                            <span>استمع للدعاء</span>
                            <Volume2 size={28} />
                        </button>
                    </div>

                    {/* Short Loved Surahs Player Section */}
                    <div className="bg-zinc-900 p-8 rounded-[2.5rem] border-4 border-white shadow-2xl space-y-6">
                        <div className="text-center space-y-1">
                            <span className="text-sm font-black text-yellow-400 uppercase tracking-widest block">الاستماع للقرآن الكريم والسكينة 🎧</span>
                            <h2 className="text-2xl font-black font-amiri text-white">استمع لقصار السور المباركة مباشرة</h2>
                        </div>
                        
                        <div className="grid grid-cols-1 gap-4">
                            {[
                                { key: 'fatiha', name: 'سورة الفاتحة المباركة', url: 'https://server8.mp3quran.net/afs/001.mp3', desc: 'بصوت الشيخ أحمد الحذيفي' },
                                { key: 'ikhlas', name: 'سورة الإخلاص والتصديق', url: 'https://server8.mp3quran.net/afs/112.mp3', desc: 'بصوت الشيخ أحمد الحذيفي' },
                                { key: 'falaq_nas', name: 'المعوذتان (الفلق والناس)', url: 'https://server8.mp3quran.net/afs/113.mp3', desc: 'بصوت الشيخ أحمد الحذيفي' }
                            ].map((item) => (
                                <div key={item.key} className="bg-black p-5 rounded-2xl border-2 border-white flex flex-col xs:flex-row items-center justify-between gap-4">
                                    <div className="text-center xs:text-right">
                                        <h3 className="text-xl font-black font-amiri text-white">{item.name}</h3>
                                        <p className="text-xs text-zinc-400 font-bold mt-1">{item.desc}</p>
                                    </div>
                                    <button 
                                        onClick={() => playSurah(item.key, item.url)}
                                        className={`w-full xs:w-auto px-6 py-3 rounded-xl font-black text-base flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer ${
                                            playingSurahKey === item.key 
                                                ? 'bg-red-600 text-white border-2 border-white' 
                                                : 'bg-white text-black border-2 border-yellow-400'
                                        }`}
                                    >
                                        {playingSurahKey === item.key ? (
                                            <>
                                                <span>إيقاف مؤقت</span>
                                                <Pause size={18} strokeWidth={3} />
                                            </>
                                        ) : (
                                            <>
                                                <span>تشغيل الآن</span>
                                                <Play size={18} strokeWidth={3} />
                                            </>
                                        )}
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Main Navigations - Huge High-Contrast Buttons */}
                    <div className="grid grid-cols-1 gap-6">
                        {/* 1. Quran */}
                        <button 
                            onClick={() => {
                                if ('vibrate' in navigator) navigator.vibrate(25);
                                if (audioRef.current) audioRef.current.pause();
                                onNavigate('quran');
                            }}
                            className="w-full p-8 bg-zinc-900 border-4 border-white rounded-[2rem] flex items-center justify-between active:scale-[0.98] transition-all shadow-xl hover:bg-zinc-800 cursor-pointer"
                        >
                            <div className="flex items-center gap-6">
                                <div className="w-20 h-20 rounded-2xl bg-white flex items-center justify-center border-4 border-black shadow-lg shrink-0">
                                    <QuranIcon className="w-12 h-12 text-black" active />
                                </div>
                                <div className="flex flex-col items-start text-right leading-snug">
                                    <span className="text-3xl font-black font-amiri text-white">القرآن الكريم الشريف</span>
                                    <span className="text-base font-bold text-zinc-300 mt-1">قراءة المصحف الشريف بخط كبير جداً مريح للعين</span>
                                </div>
                            </div>
                            <ChevronLeft size={40} className="text-white shrink-0" />
                        </button>

                        {/* 2. Sibha */}
                        <button 
                            onClick={() => {
                                if ('vibrate' in navigator) navigator.vibrate(25);
                                if (audioRef.current) audioRef.current.pause();
                                onNavigate('tasbih');
                            }}
                            className="w-full p-8 bg-zinc-900 border-4 border-white rounded-[2rem] flex items-center justify-between active:scale-[0.98] transition-all shadow-xl hover:bg-zinc-800 cursor-pointer"
                        >
                            <div className="flex items-center gap-6">
                                <div className="w-20 h-20 rounded-2xl bg-white flex items-center justify-center border-4 border-black shadow-lg shrink-0">
                                    <TasbihIcon className="w-12 h-12 text-black" active />
                                </div>
                                <div className="flex flex-col items-start text-right leading-snug">
                                    <span className="text-3xl font-black font-amiri text-white">السبحة الإلكترونية الكبرى</span>
                                    <span className="text-base font-bold text-zinc-300 mt-1">التسبيح والذكر بأرقام هائلة وتصاميم مريحة ليدك</span>
                                </div>
                            </div>
                            <ChevronLeft size={40} className="text-white shrink-0" />
                        </button>

                        {/* 3. Duas & Azkar */}
                        <button 
                            onClick={() => {
                                if ('vibrate' in navigator) navigator.vibrate(25);
                                if (audioRef.current) audioRef.current.pause();
                                onNavigate('duas');
                            }}
                            className="w-full p-8 bg-zinc-900 border-4 border-white rounded-[2rem] flex items-center justify-between active:scale-[0.98] transition-all shadow-xl hover:bg-zinc-800 cursor-pointer"
                        >
                            <div className="flex items-center gap-6">
                                <div className="w-20 h-20 rounded-2xl bg-white flex items-center justify-center border-4 border-black shadow-lg shrink-0">
                                    <DuasIcon className="w-12 h-12 text-black" active />
                                </div>
                                <div className="flex flex-col items-start text-right leading-snug">
                                    <span className="text-3xl font-black font-amiri text-white">حصن المسلم والأنوار اليومية</span>
                                    <span className="text-base font-bold text-zinc-300 mt-1">أذكار الصباح والمساء مكتوبة ومسموعة بوضوح تام</span>
                                </div>
                            </div>
                            <ChevronLeft size={40} className="text-white shrink-0" />
                        </button>

                        {/* 4. Radio */}
                        <button 
                            onClick={() => {
                                if ('vibrate' in navigator) navigator.vibrate(25);
                                if (audioRef.current) audioRef.current.pause();
                                setView('quran_radio');
                            }}
                            className="w-full p-8 bg-zinc-900 border-4 border-white rounded-[2rem] flex items-center justify-between active:scale-[0.98] transition-all shadow-xl hover:bg-zinc-800 cursor-pointer"
                        >
                            <div className="flex items-center gap-6">
                                <div className="w-20 h-20 rounded-2xl bg-white flex items-center justify-center border-4 border-black shadow-lg shrink-0">
                                    <Radio size={40} className="text-black" />
                                </div>
                                <div className="flex flex-col items-start text-right leading-snug">
                                    <span className="text-3xl font-black font-amiri text-white">الإذاعة والقرآن المباشر</span>
                                    <span className="text-base font-bold text-zinc-300 mt-1">الاستماع المباشر لإذاعات القرآن الكريم لكبار القراء</span>
                                </div>
                            </div>
                            <ChevronLeft size={40} className="text-white shrink-0" />
                        </button>

                        <button 
                            onClick={() => {
                                if ('vibrate' in navigator) navigator.vibrate(20);
                                if (audioRef.current) audioRef.current.pause();
                                setView('settings');
                            }}
                            className="w-full p-6 bg-zinc-900 border-4 border-white rounded-[1.5rem] flex items-center justify-center gap-3 active:bg-zinc-800 transition-all mt-4 cursor-pointer"
                        >
                            <SettingsIcon size={28} className="text-zinc-300" />
                            <span className="text-2xl font-black font-amiri text-white">لوحة الإعدادات والمساعد الشامل</span>
                        </button>
                    </div>
                </div>
            </div>
        );
    }
    if (view !== 'overview') {
        return (
            <div className="h-full w-full relative bg-transparent overflow-hidden">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={view}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        transition={{ duration: 0.3 }}
                        className="h-full relative z-10 bg-transparent"
                    >
                        {view === 'asmaul_husna' && <AsmaulHusnaTab onBack={() => setView('overview')} settings={settings} profile={profile} setProfile={setProfile} />}
                        {view === 'hadith_search' && <HadithSearchTab onBack={() => setView('overview')} profile={profile} setProfile={setProfile} initialQuery={hadithSearchPreQuery} onClearInitialQuery={() => setHadithSearchPreQuery('')} />}
                        {view === 'istikhara' && <IstikharaTab onBack={() => setView('overview')} profile={profile} setProfile={setProfile} />}
                        {view === 'quran_radio' && <QuranRadioTab onBack={() => setView('overview')} profile={profile} setProfile={setProfile} settings={settings} />}
                        {view === 'sunnah_guide' && <SunnahGuideTab onBack={() => setView('overview')} settings={settings} profile={profile} setProfile={setProfile} />}
                        {view === 'about' && <AboutTab onBack={() => setView('overview')} />}
                        {view === 'calendar' && <CalendarTab onBack={() => setView('overview')} />}
                        {view === 'qibla' && <QiblaTab onBack={() => setView('overview')} profile={profile} setProfile={setProfile} />}
                        {view === 'prophets' && <ProphetsTab onBack={() => setView('overview')} settings={settings} />}
                        {view === 'arab_chronicles' && <ArabChroniclesTab onBack={() => setView('overview')} settings={settings} />}
                        {view === 'tafsir' && <TafsirTab onBack={() => setView('overview')} />}
                        {view === 'tafsir_books' && <TafsirBooksTab onBack={() => setView('overview')} />}
                        {view === 'settings' && (
                            <SettingsTab 
                                onBack={() => setView('overview')} 
                                settings={settings}
                                setSettings={setSettings}
                                profile={profile}
                                setProfile={setProfile}
                                onOpenThemes={onOpenThemes}
                                onOpenAbout={() => setView('about')}
                            />
                        )}
                        <BackButton onClick={() => setView('overview')} />
                    </motion.div>
                </AnimatePresence>
            </div>
        );
    }

    return (
        <div id="home-tab-container" className={`flex flex-col h-full w-full relative overflow-y-auto custom-scroll pb-32 rtl bg-transparent text-[var(--card-text)] font-sans`}>
            
            {/* Floating XP & Praise Particles Aura */}
            <AnimatePresence>
                {particles.map(p => (
                    <motion.div
                        key={p.id}
                        initial={{ opacity: 1, y: p.y, scale: 0.8 }}
                        animate={{ opacity: 0, y: p.y - 120, scale: 1.25, rotate: [-8, 8, -5] }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1.4, ease: [0.19, 1, 0.22, 1] }}
                        style={{ left: p.x }}
                        className="absolute z-[999] pointer-events-none -translate-x-1/2 text-emerald-400 font-extrabold text-xs font-serif bg-emerald-950/95 border border-emerald-500/25 px-3.5 py-1.5 rounded-full shadow-[0_10px_30px_rgba(16,185,129,0.35)] whitespace-nowrap leading-none"
                    >
                        {p.text}
                    </motion.div>
                ))}
            </AnimatePresence>

            {/* Supreme Celestial Starry Background & Deep Glow Orbs - Enhanced for Max Immersion */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 bg-transparent">
                {/* Dynamic Parallax Glow Orbs */}
                <motion.div 
                    animate={{ x: [-20, 20, -20], y: [-20, 20, -20] }} 
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    className="absolute top-[-10%] right-[-20%] w-[120%] aspect-square max-w-[800px] rounded-full bg-gradient-to-br from-amber-500/10 via-emerald-600/[0.04] to-transparent blur-[120px]" 
                />
                <motion.div 
                    animate={{ scale: [1, 1.05, 1], rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-[30%] left-[-30%] w-[100%] aspect-square max-w-[600px] rounded-full bg-gradient-to-tr from-emerald-500/5 via-sky-600/[0.03] to-transparent blur-[100px]" 
                />
                <motion.div 
                    animate={{ x: [20, -20, 20], y: [20, -20, 20] }} 
                    transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
                    className="absolute bottom-[10%] right-[-20%] w-[90%] aspect-square max-w-[500px] rounded-full bg-gradient-to-tr from-indigo-500/5 via-purple-500/[0.02] to-transparent blur-[90px]" 
                />

                {/* Highly Elegant vector Islamic Geometric Mesh Overlay with dynamic opacity */}
                <motion.div 
                    animate={{ opacity: [0.03, 0.05, 0.03] }}
                    transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute inset-0" 
                    style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0l30 30-30 30L0 30z' fill='none' stroke='%23ffffff' stroke-width='1.5'/%3E%3C/svg%3E")`, backgroundSize: '40px 40px' }} 
                />
                
                {/* Floating Stardust particles */}
                {Array.from({ length: 12 }).map((_, i) => (
                    <motion.span 
                        key={i}
                        animate={{ 
                            y: [0, -60, 0], 
                            x: [0, (i % 2 === 0 ? 15 : -15), 0],
                            opacity: [0, 0.6, 0] 
                        }}
                        transition={{ duration: 6 + (i % 4) * 2, repeat: Infinity, delay: i * 0.8, ease: "easeInOut" }}
                        className={`absolute rounded-full ${i % 3 === 0 ? 'bg-amber-400 animate-pulse' : i % 3 === 1 ? 'bg-emerald-400' : 'bg-indigo-400'} shadow-[0_0_10px_currentColor] blur-[0.5px]`}
                        style={{ 
                            top: `${15 + (i * 7)}%`, 
                            left: `${8 + (i * 8)}%`,
                            width: i % 4 === 0 ? '5px' : '3px',
                            height: i % 4 === 0 ? '5px' : '3px' 
                        }} 
                    />
                ))}
            </div>

            <div className="px-5 pt-10 pb-4 max-w-2xl mx-auto w-full relative z-10 flex flex-col gap-5">
                <HomeHeader 
                    settings={settings}
                    setSettings={setSettings}
                    profile={profile}
                    greeting={greeting}
                    onOpenProfile={onOpenProfile}
                    onOpenThemes={onOpenThemes}
                    onOpenSearch={onOpenSearch}
                    onOpenInfo={() => setIsInfoModalOpen(true)}
                    isEditingWidgets={isEditingWidgets}
                    setIsEditingWidgets={setIsEditingWidgets}
                />
            </div>

            <motion.main 
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className={`px-5 pt-0 pb-24 max-w-2xl mx-auto w-full relative z-10 flex flex-col gap-6`}
            >
                <AnimatePresence>
                    {isEditingWidgets && (
                        <motion.div 
                            initial={{ opacity: 0, height: 0, y: -10 }}
                            animate={{ opacity: 1, height: 'auto', y: 0 }}
                            exit={{ opacity: 0, height: 0, y: -10 }}
                            className="w-full bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-4 flex items-center justify-between gap-4 overflow-hidden shadow-2xl relative z-20"
                            dir="rtl"
                        >
                            <div className="flex items-center gap-3">
                                <span className="relative flex h-2.5 w-2.5">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75 bg-transparent"></span>
                                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
                                </span>
                                <div className="text-right">
                                    <h4 className="text-xs font-black text-[var(--card-text-muted)]">تخصيص الواجهة</h4>
                                    <p className="text-[10px] text-[var(--card-text-muted)] font-bold mt-0.5">المس مع السحب لتغيير الترتيب، واضغط أو اسحب الطرف للتكبير والتصغير</p>
                                </div>
                            </div>
                            
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setIsEditingWidgets(false)}
                                className="px-5 py-2 rounded-xl bg-white text-black font-black text-xs hover:bg-gray-50 dark:hover:bg-zinc-800 transition-all cursor-pointer shadow-lg active:scale-95 select-none font-sans"
                            >
                                تم التعديل
                            </motion.button>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* 1. Prayer Times */}
                <div className="w-full flex flex-col gap-2.5">
                    <ElegantSectionHeader 
                        icon={<Clock className="w-4.5 h-4.5 text-emerald-400" />} 
                        title="مواقيت الصلاة" 
                        subtitle="Prayer Times" 
                        accentColor="#10b981"
                    />
                    {WIDGET_REGISTRY.prayer('default', 'glass')}
                </div>

                {/* 2. Hadith of the Day */}
                <div className="w-full flex flex-col gap-2.5">
                    <ElegantSectionHeader 
                        icon={<Quote className="w-4.5 h-4.5 text-amber-400" />} 
                        title="حديث اليوم" 
                        subtitle="Hadith of the Day" 
                        accentColor="#f59e0b"
                    />
                    {WIDGET_REGISTRY.hadith('default', 'glass')}
                </div>

                {/* 3. App Sections - Completely Redesigned Premium Layout */}
                <div className="w-full flex flex-col gap-3">
                    <ElegantSectionHeader 
                        icon={<Layout className="w-4.5 h-4.5 text-indigo-400" />} 
                        title="أقسام التطبيق ومكتبة الأدوات" 
                        subtitle="Application Sections" 
                        accentColor="#6366f1"
                    />

                    <div className="relative overflow-hidden bg-black/40 dark:bg-black/60 rounded-[32px] border border-white/[0.08] p-5 flex flex-col gap-4 select-none shadow-[0_15px_35px_rgba(0,0,0,0.3)]" dir="rtl">
                        {/* Liquid Glowing Blobs Background inside this panel! */}
                        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                            {/* Blue/Cyan Liquid Blob */}
                            <motion.div 
                                animate={{ 
                                    x: [0, 30, -20, 0], 
                                    y: [0, -20, 30, 0],
                                    borderRadius: [
                                        "30% 70% 70% 30% / 30% 30% 70% 70%",
                                        "50% 50% 20% 80% / 20% 80% 30% 70%",
                                        "30% 70% 70% 30% / 30% 30% 70% 70%"
                                    ]
                                }}
                                transition={{ duration: 16, repeat: Infinity, ease: "linear" }}
                                className="absolute -right-10 -top-10 w-44 h-44 bg-gradient-to-br from-emerald-500/20 via-teal-500/15 to-cyan-400/20 blur-[35px]"
                            />
                            
                            {/* Indigo/Purple Liquid Blob */}
                            <motion.div 
                                animate={{ 
                                    x: [0, -30, 20, 0], 
                                    y: [0, 30, -20, 0],
                                    borderRadius: [
                                        "50% 50% 30% 70% / 50% 60% 40% 60%",
                                        "30% 70% 70% 30% / 40% 30% 70% 60%",
                                        "50% 50% 30% 70% / 50% 60% 40% 60%"
                                    ]
                                }}
                                transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
                                className="absolute -left-10 -bottom-10 w-44 h-44 bg-gradient-to-tr from-indigo-500/20 via-purple-500/15 to-pink-500/20 blur-[35px]"
                            />
                        </div>

                        {/* Frosted Glass Overlay */}
                        <div className="absolute inset-0 z-10 bg-white/[0.02] dark:bg-black/[0.1] backdrop-blur-[24px] shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)] pointer-events-none rounded-[32px]" />

                        {/* Real Content Layer - relative z-20 */}
                        <div className="relative z-20 flex flex-col gap-4">
                            {/* Top Bento Grid for Core Features */}
                            <div className="grid grid-cols-2 gap-3.5 w-full">
                                {/* Quran Card (Large) - Frosted glass with green gradient text & neon glow on hover */}
                                <motion.div
                                    whileHover={{ scale: 1.02, translateY: -2 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => {
                                        if ('vibrate' in navigator) navigator.vibrate(8);
                                        onNavigate('quran');
                                    }}
                                    className="row-span-2 col-span-1 bg-white/[0.04] dark:bg-white/[0.02] border border-white/10 hover:border-emerald-500/30 rounded-[28px] p-5 flex flex-col items-center justify-center text-center cursor-pointer transition-all relative overflow-hidden group shadow-[0_8px_32px_rgba(0,0,0,0.1)]"
                                >
                                    <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-[25px] -mr-8 -mt-8 pointer-events-none transition-all group-hover:bg-emerald-500/20" />
                                    <div className="w-14 h-14 rounded-[18px] bg-emerald-500/10 dark:bg-emerald-500/20 border border-emerald-500/20 flex items-center justify-center mb-3 relative z-10 group-hover:-translate-y-1 transition-transform shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                                        <BookOpen className="w-7 h-7 text-emerald-400" strokeWidth={1.5} />
                                    </div>
                                    <h3 className="text-sm font-black text-white mb-1 z-10 group-hover:text-emerald-300 transition-colors">المصحف الشريف</h3>
                                    <p className="text-[9px] font-bold text-emerald-400/80 uppercase tracking-wider z-10">قراءة وتدبر</p>
                                </motion.div>

                                {/* Audio Card */}
                                <motion.div
                                    whileHover={{ scale: 1.02, translateY: -2 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => {
                                        if ('vibrate' in navigator) navigator.vibrate(8);
                                        onNavigate('audio');
                                    }}
                                    className="col-span-1 bg-white/[0.04] dark:bg-white/[0.02] border border-white/10 hover:border-indigo-500/30 rounded-[22px] p-4 flex flex-col justify-center cursor-pointer transition-all relative overflow-hidden group shadow-[0_8px_32px_rgba(0,0,0,0.1)]"
                                >
                                    <div className="absolute bottom-0 left-0 w-20 h-20 bg-indigo-500/10 rounded-full blur-[20px] -ml-6 -mb-6 pointer-events-none group-hover:bg-indigo-500/20 transition-all" />
                                    <div className="flex items-center gap-3 relative z-10 w-full">
                                        <div className="w-10 h-10 rounded-xl bg-indigo-500/10 dark:bg-indigo-500/20 border border-indigo-500/20 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-[0_0_12px_rgba(99,102,241,0.2)]">
                                            <Headphones className="w-5 h-5 text-indigo-400" />
                                        </div>
                                        <div className="flex flex-col text-right">
                                            <span className="text-xs font-black text-white group-hover:text-indigo-300 transition-colors">الصوتيات</span>
                                            <span className="text-[8px] font-bold text-indigo-400/80 uppercase tracking-widest mt-0.5">تلاوات خاشعة</span>
                                        </div>
                                    </div>
                                </motion.div>

                                {/* Duas Card */}
                                <motion.div
                                    whileHover={{ scale: 1.02, translateY: -2 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => {
                                        if ('vibrate' in navigator) navigator.vibrate(8);
                                        onNavigate('duas');
                                    }}
                                    className="col-span-1 bg-white/[0.04] dark:bg-white/[0.02] border border-white/10 hover:border-rose-500/30 rounded-[22px] p-4 flex flex-col justify-center cursor-pointer transition-all relative overflow-hidden group shadow-[0_8px_32px_rgba(0,0,0,0.1)]"
                                >
                                    <div className="absolute bottom-0 right-0 w-20 h-20 bg-rose-500/10 rounded-full blur-[20px] -mr-6 -mb-6 pointer-events-none group-hover:bg-rose-500/20 transition-all" />
                                    <div className="flex items-center justify-between relative z-10 w-full">
                                        <div className="flex flex-col text-right">
                                            <span className="text-xs font-black text-white group-hover:text-rose-300 transition-colors">الأذكار</span>
                                            <span className="text-[8px] font-bold text-rose-400/80 uppercase tracking-widest mt-0.5">حصن المسلم</span>
                                        </div>
                                        <div className="w-10 h-10 rounded-xl bg-rose-500/10 dark:bg-rose-500/20 border border-rose-500/20 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform shadow-[0_0_12px_rgba(244,63,94,0.2)]">
                                            <Heart className="w-5 h-5 text-rose-400" />
                                        </div>
                                    </div>
                                </motion.div>
                            </div>

                            {/* Middle Action Bar for specific tools */}
                            <div className="grid grid-cols-2 gap-3.5 w-full">
                                <motion.div
                                    whileHover={{ scale: 1.02, translateY: -1 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => {
                                        if ('vibrate' in navigator) navigator.vibrate(8);
                                        onNavigate('tasbih');
                                    }}
                                    className="col-span-1 bg-white/[0.03] dark:bg-white/[0.01] border border-white/[0.08] hover:border-amber-500/30 rounded-[18px] p-3 flex items-center gap-3 cursor-pointer transition-all group shadow-[0_4px_12px_rgba(0,0,0,0.05)]"
                                >
                                    <div className="w-8.5 h-8.5 rounded-full bg-amber-500/10 dark:bg-amber-500/20 border border-amber-500/20 flex items-center justify-center shrink-0 group-hover:rotate-12 transition-transform shadow-[0_0_10px_rgba(245,158,11,0.15)]">
                                        <Sparkles className="w-4 h-4 text-amber-400" />
                                    </div>
                                    <span className="text-xs font-black text-white group-hover:text-amber-300 transition-colors">السبحة</span>
                                </motion.div>

                                <motion.div
                                    whileHover={{ scale: 1.02, translateY: -1 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => {
                                        if ('vibrate' in navigator) navigator.vibrate(8);
                                        setView('qibla');
                                    }}
                                    className="col-span-1 bg-white/[0.03] dark:bg-white/[0.01] border border-white/[0.08] hover:border-blue-500/30 rounded-[18px] p-3 flex items-center gap-3 cursor-pointer transition-all group shadow-[0_4px_12px_rgba(0,0,0,0.05)]"
                                >
                                    <div className="w-8.5 h-8.5 rounded-full bg-blue-500/10 dark:bg-blue-500/20 border border-blue-500/20 flex items-center justify-center shrink-0 group-hover:-rotate-12 transition-transform shadow-[0_0_10px_rgba(59,130,246,0.15)]">
                                        <Compass className="w-4 h-4 text-blue-400" />
                                    </div>
                                    <span className="text-xs font-black text-white group-hover:text-blue-300 transition-colors">القبلة</span>
                                </motion.div>
                            </div>

                            {/* Horizontal Scroll Tools List */}
                            <div className="w-full -mx-4 px-4 select-none touch-pan-x overflow-x-auto no-scrollbar pt-1">
                                <div className="flex items-center gap-4.5 w-max pr-1 pl-4">
                                    {[
                                        { id: 'quran_radio', label: 'إذاعات القرآن', icon: Radio, bg: 'bg-teal-500/10 border-teal-500/20 hover:border-teal-500/40', color: 'text-teal-400' },
                                        { id: 'asmaul_husna', label: 'أسماء الله', icon: Star, bg: 'bg-yellow-500/10 border-yellow-500/20 hover:border-yellow-500/40', color: 'text-yellow-400' },
                                        { id: 'hadith_search', label: 'بحث الحديث', icon: Search, bg: 'bg-purple-500/10 border-purple-500/20 hover:border-purple-500/40', color: 'text-purple-400' },
                                        { id: 'sunnah_guide', label: 'السنن', icon: Flame, bg: 'bg-orange-500/10 border-orange-500/20 hover:border-orange-500/40', color: 'text-orange-400' },
                                        { id: 'istikhara', label: 'الاستخارة', icon: Sparkles, bg: 'bg-pink-500/10 border-pink-500/20 hover:border-pink-500/40', color: 'text-pink-400' },
                                        { id: 'prophets', label: 'قصص', icon: BookHeart, bg: 'bg-emerald-500/10 border-emerald-500/20 hover:border-emerald-500/40', color: 'text-emerald-400' },
                                        { id: 'arab_chronicles', label: 'تاريخ', icon: History, bg: 'bg-amber-500/10 border-amber-500/20 hover:border-amber-500/40', color: 'text-amber-400' },
                                        { id: 'settings', label: 'الإعدادات', icon: SettingsIcon, bg: 'bg-white/10 border-white/20 hover:border-white/40', color: 'text-zinc-300', isTab: true }
                                    ].map((item, idx) => {
                                        const IconNode = item.icon;
                                        return (
                                            <motion.div
                                                key={item.id}
                                                whileHover={{ scale: 1.05 }}
                                                whileTap={{ scale: 0.95 }}
                                                onClick={() => {
                                                    if ('vibrate' in navigator) navigator.vibrate(5);
                                                    if (item.isTab) {
                                                        onNavigate(item.id as Tab);
                                                    } else {
                                                        setView(item.id as any);
                                                    }
                                                }}
                                                className="flex flex-col items-center gap-2 cursor-pointer w-16 group"
                                            >
                                                <div className={`w-13 h-13 rounded-[18px] ${item.bg} flex items-center justify-center shadow-sm border group-hover:shadow-md transition-all group-active:scale-95 group-hover:-translate-y-1`}>
                                                    <IconNode className={`w-5.5 h-5.5 ${item.color} group-hover:scale-110 transition-transform`} strokeWidth={1.5} />
                                                </div>
                                                <span className="text-[10px] font-bold text-zinc-300 group-hover:text-white transition-colors truncate w-full text-center tracking-tight">
                                                    {item.label}
                                                </span>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 4. Ramadan Countdown */}
                <div className="w-full flex flex-col gap-2.5">
                    <ElegantSectionHeader 
                        icon={<Moon className="w-4.5 h-4.5 text-pink-400" />} 
                        title="كم يتبقى لشهر رمضان المبارك" 
                        subtitle="Ramadan Countdown" 
                        accentColor="#ec4899"
                    />
                    {WIDGET_REGISTRY.ramadan('large', 'glass')}
                </div>

                {/* 5. Find Nearby Mosque Finder */}
                <div className="w-full flex flex-col gap-2.5 animate-fade-in">
                    <ElegantSectionHeader 
                        icon={<MapPin className="w-4.5 h-4.5 text-teal-400" />} 
                        title="موقع مساجد قريبة" 
                        subtitle="Nearby Mosques" 
                        accentColor="#14b8a6"
                    />
                    <motion.a
                        href="https://www.google.com/maps/search/?api=1&query=%D9%85%D8%B3%D8%AC%D8%AF"
                        target="_blank"
                        rel="noopener noreferrer"
                        whileHover={{ scale: 1.01, y: -1 }}
                        whileTap={{ scale: 0.99 }}
                        className="w-full flex items-center justify-between p-4 px-4.5 rounded-3xl bg-gradient-to-l from-emerald-500/[0.04] to-transparent border border-emerald-500/10 hover:border-emerald-500/20 shadow-premium transition-all relative overflow-hidden group cursor-pointer text-right"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-white/[0.01] to-transparent pointer-events-none" />
                        <div className="absolute left-0 top-0 w-24 h-full bg-gradient-to-r from-emerald-500/[0.02] to-transparent pointer-events-none" />
                        
                        <div className="flex items-center gap-3 relative z-10">
                            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 shadow-inner group-hover:scale-105 transition-all">
                                <MapPin className="w-4.5 h-4.5" />
                            </div>
                            <div className="flex flex-col">
                                <span className="text-xs font-black text-[var(--card-text)] group-hover:text-emerald-300 transition-colors">العثور على أقرب مسجد</span>
                                <span className="text-[9px] text-[var(--card-text-muted)] font-bold mt-0.5">فتح خرائط Google لتحديد أقرب المساجد من حولك لأداء الصلاة</span>
                            </div>
                        </div>

                        <div className="w-7 h-7 rounded-xl bg-[var(--card-bg)] hover:bg-gray-50 dark:hover:bg-zinc-800 border border-[var(--card-border)] flex items-center justify-center text-[var(--card-text-muted)] group-hover:text-emerald-400 transition-colors">
                            <ChevronLeft className="w-3.5 h-3.5" />
                        </div>
                    </motion.a>
                </div>

                <div className="pt-16 pb-12 flex flex-col items-center" style={{ order: 999 }}>
                    <div className="flex items-center gap-4 mb-6">
                         <button 
                            onClick={() => setView('settings')} 
                            className="px-6 py-3 rounded-full bg-white/40 dark:bg-zinc-900/35 backdrop-blur-md border border-white/40 dark:border-white/[0.08] hover:bg-white/60 dark:hover:bg-zinc-900/60 text-gray-800 dark:text-zinc-200 transition-all flex items-center gap-2 group shadow-lg hover:border-emerald-500/30 active:scale-95 cursor-pointer text-xs font-black select-none"
                         >
                            <SettingsIcon className="w-4 h-4 text-emerald-500 group-hover:rotate-180 transition-transform duration-500" />
                            <span>الإعدادات</span>
                         </button>
                         <button 
                            onClick={handleShare} 
                            className="px-6 py-3 rounded-full bg-white/40 dark:bg-zinc-900/35 backdrop-blur-md border border-white/40 dark:border-white/[0.08] hover:bg-white/60 dark:hover:bg-zinc-900/60 text-gray-800 dark:text-zinc-200 transition-all flex items-center gap-2 group shadow-lg hover:border-emerald-500/30 active:scale-95 cursor-pointer text-xs font-black select-none"
                         >
                            <Share2 className="w-4 h-4 text-emerald-500 group-hover:rotate-12 transition-transform" />
                            <span>نشر التطبيق</span>
                         </button>
                    </div>
                    <div className="w-[1.5px] h-10 bg-gradient-to-b from-emerald-500/30 to-transparent" />
                </div>
            </motion.main>

            <AnimatePresence>
                {isEditingWidgets && !activeCustomizerId && (
                    <motion.div 
                        initial={{ opacity: 0, y: 100 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 100 }}
                        className="fixed bottom-[90px] inset-x-0 mx-auto z-[100] bg-[#0A0A0A]/95  border border-[var(--card-border)] p-4 rounded-3xl flex flex-col gap-4 shadow-[0_40px_80px_-10px_rgba(0,0,0,0.9),0_0_40px_rgba(var(--theme-accent),0.1)] w-[92%] max-w-[400px] ring-1 ring-[var(--theme-accent)]/20"
                        dir="rtl"
                    >
                        <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent rounded-3xl pointer-events-none" />
                        <div className="flex items-center gap-3 w-full justify-between relative z-10">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-2xl bg-[var(--theme-accent)]/10 border border-[var(--theme-accent)]/20 flex items-center justify-center text-[var(--theme-accent)] shadow-[inset_0_0_20px_rgba(var(--theme-accent),0.1)]">
                                    <Layout size={20} className="w-5 h-5 drop-shadow-[0_0_10px_rgba(var(--theme-accent),0.5)]" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[var(--card-text)] font-black text-sm">تخصيص الواجهة</span>
                                    <span className="text-[var(--theme-accent)]/70 text-[9px] uppercase tracking-[0.2em] font-black mt-0.5">Widget Studio</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 pl-1">
                                <button
                                    onClick={() => {
                                        const defaultOrder = ['prayer', 'hadith', 'audio_radio', 'audio_tafsir', 'spiritual', 'practical', 'knowledge', 'ramadan', 'mosque', 'istikhara', 'hadith_search_bar'];
                                        setSettings(prev => ({
                                            ...prev,
                                            widgetLayout: defaultOrder.map((id, index) => ({ id, size: id === 'hadith_search_bar' ? '4x2' : 'large', hidden: false, order: index, styleTheme: 'default' }))
                                        }));
                                    }}
                                    className="w-10 h-10 flex items-center justify-center bg-[var(--card-bg)] hover:bg-rose-500/10 text-[var(--card-text-muted)] hover:text-rose-400 rounded-xl transition-colors border border-[var(--card-border)] hover:border-rose-500/20"
                                    title="إعادة ضبط"
                                >
                                    <RefreshCw className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={() => setIsEditingWidgets(false)}
                                    className="h-10 px-5 bg-[var(--theme-accent)] hover:bg-[var(--theme-accent)]/90 text-[var(--card-text)] rounded-xl font-black text-xs transition-all flex items-center gap-2 shadow-[0_0_20px_rgba(var(--theme-accent),0.4)]"
                                >
                                    حفظ
                                    <Check className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        {/* Hidden Widgets Catalog */}
                        {(() => {
                            const layout = settings.widgetLayout || [];
                            const allWidgets = ['prayer', 'hadith', 'audio_radio', 'audio_tafsir', 'spiritual', 'practical', 'knowledge', 'ramadan', 'mosque', 'istikhara', 'hadith_search_bar'];
                            const hiddenWidgets = allWidgets.filter(wId => {
                                const w = layout.find(item => item.id === wId);
                                return w ? w.hidden : false;
                            });

                            if (hiddenWidgets.length === 0) return null;

                            const translateIdToName = (wid: string) => {
                                const map: any = settings.language === 'en' ? {
                                    prayer: 'Prayer Times',
                                    hadith: 'Hadith of the Day',
                                    audio_radio: 'Audio Radio',
                                    audio_tafsir: 'Audio Tafsir',
                                    spiritual: 'Spiritual tools',
                                    practical: 'Tools & Utilities',
                                    knowledge: 'Knowledge Hub',
                                    ramadan: 'Ramadan Tracker',
                                    mosque: 'Nearby Mosque',
                                    istikhara: 'Istikhara Guide',
                                    hadith_search_bar: 'Hadith Search Engine'
                                } : { 
                                    prayer: 'الصلاة', 
                                    hadith: 'الحديث', 
                                    audio_radio: 'الإذاعة المسموعة',
                                    audio_tafsir: 'التفسير المسموع',
                                    spiritual: 'الروحانيات', 
                                    practical: 'الأدوات', 
                                    knowledge: 'المعرفة', 
                                    ramadan: 'رمضان', 
                                    mosque: 'المسجد',
                                    istikhara: 'دليل الاستخارة',
                                    hadith_search_bar: 'البحث الشافي بالحديث'
                                };
                                return map[wid] || wid;
                            };

                            const getIconForWidget = (wid: string) => {
                                const Icon = {
                                    prayer: Clock,
                                    hadith: Quote,
                                    audio_radio: Radio,
                                    audio_tafsir: BookOpen,
                                    spiritual: Heart,
                                    practical: Compass,
                                    knowledge: BookOpen,
                                    ramadan: Moon,
                                    mosque: MapPin,
                                    istikhara: Sparkles,
                                    hadith_search_bar: Search
                                }[wid as keyof typeof Object] || Star;
                                return <Icon className="w-4 h-4 text-[var(--theme-accent)] group-hover:scale-110 transition-transform" />;
                            };

                            return (
                                <div className="w-full relative z-10 bg-[var(--theme-accent)]/5 p-5 rounded-3xl border border-[var(--theme-accent)]/10 shadow-[inset_0_0_20px_rgba(var(--theme-accent),0.05)]">
                                    <div className="flex items-center gap-2 mb-4">
                                        <Plus className="w-4 h-4 text-[var(--theme-accent)]" />
                                        <span className="text-[10px] font-black tracking-widest text-[var(--theme-accent)]/80 uppercase">
                                            {settings.language === 'en' ? 'Widget Catalog - Add Missing' : 'متجر الودجت - إضافة المفقود'}
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3 max-h-[140px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-white/10">
                                        {hiddenWidgets.map(wId => (
                                            <button
                                                key={`hidden-${wId}`}
                                                onClick={() => {
                                                    setSettings(prev => {
                                                        const currentLayout = prev.widgetLayout || [];
                                                        const nextLayout = currentLayout.map(w => w.id === wId ? { ...w, hidden: false } : w);
                                                        if (!nextLayout.find(w => w.id === wId)) {
                                                            nextLayout.push({ id: wId, size: 'large', hidden: false, order: 99 });
                                                        }
                                                        return { ...prev, widgetLayout: nextLayout };
                                                    });
                                                }}
                                                className="px-4 py-3 rounded-2xl bg-gray-50 dark:bg-zinc-900 border border-[var(--card-border)] hover:bg-gray-50 dark:hover:bg-zinc-800 hover:border-[var(--theme-accent)]/30 transition-all text-sm font-black text-[var(--card-text)] group flex items-center gap-3 shadow-inner text-right"
                                            >
                                                <div className="w-8 h-8 rounded-xl bg-[var(--card-bg)] flex items-center justify-center border border-[var(--card-border)] group-hover:bg-[var(--theme-accent)]/20 transition-colors">
                                                    {getIconForWidget(wId)}
                                                </div>
                                                <span className="flex-1">{translateIdToName(wId)}</span>
                                                <div className="w-6 h-6 rounded-full bg-[var(--theme-accent)]/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <Plus className="w-3 h-3 text-[var(--theme-accent)]" />
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            );
                        })()}
                    </motion.div>
                )}
            </AnimatePresence>
            <Toast message={tabToastMessage || ""} show={!!tabToastMessage} onClose={() => setTabToastMessage(null)} />
        </div>
    );
};

export default HomeTab;
