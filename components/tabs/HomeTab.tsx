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
import { Plus, BookOpen, Calendar as CalendarIcon, Star, Sunrise, Sun, Sunset, Moon, Clock, Radio, Play, Pause, Activity, Sparkles, Navigation, Instagram, Youtube, Twitter, Share2, Check, X, RefreshCw, Zap, Link, ExternalLink, HelpCircle, Laptop, Download, ShieldCheck, Copy, BookHeart, Target, Compass, BookOpen as BookOpenIcon, Search, Map, Heart, MapPin, Settings as SettingsIcon, Settings2, Info, Star as StarFull, ChevronLeft, ChevronRight, User, Quote, Layout, Palette, Edit3, MoveUp, MoveDown, Eye, EyeOff, Bell, ListTodo, Volume2, Award, Flame, Headphones, History, LayoutGrid } from 'lucide-react';
import { EditableWidget } from '../home/EditableWidget';
import ArabChroniclesTab from './ArabChroniclesTab';
import { HomeHeader } from '../home/HomeHeader';
import { NearestMosqueWidget } from '../home/NearestMosqueWidget';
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
import { DUAS_DATA } from '../../constants/duasData';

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

const HadithLiquidBackground: React.FC<{ settings?: Settings }> = ({ settings }) => {
    if (settings?.reducedMotion) return null;
    
    return (
        <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
            {/* Liquid Blob 1 - Indigo */}
            <motion.div
                animate={{
                    x: [0, 30, -15, 0],
                    y: [0, -25, 15, 0],
                    scale: [1, 1.15, 0.9, 1],
                    rotate: [0, 90, 180, 270],
                }}
                transition={{
                    duration: 18,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
                className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-indigo-500/20 dark:bg-indigo-500/15 blur-[35px]"
                style={{ willChange: 'transform' }}
            />
            
            {/* Liquid Blob 2 - Purple */}
            <motion.div
                animate={{
                    x: [0, -30, 25, 0],
                    y: [0, 35, -20, 0],
                    scale: [1, 0.9, 1.15, 1],
                    rotate: [270, 180, 90, 0],
                }}
                transition={{
                    duration: 22,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
                className="absolute -bottom-16 -left-16 w-52 h-52 rounded-full bg-purple-500/20 dark:bg-purple-500/15 blur-[40px]"
                style={{ willChange: 'transform' }}
            />
            
            {/* Subtle light streak / aura reflection */}
            <div className="absolute inset-0 bg-gradient-to-tr from-purple-500/5 via-transparent to-amber-500/5 mix-blend-overlay pointer-events-none" />
            
            {/* Specular glass highlight overlay */}
            <div className="absolute inset-0 bg-white/[0.02] dark:bg-black/[0.05] pointer-events-none" />
        </div>
    );
};

const GlassCard: React.FC<{ 
    children: React.ReactNode, 
    className?: string, 
    onClick?: () => void, 
    settings: Settings,
    backgroundUrl?: string,
    accentColor?: string,
    styleTheme?: string
}> = ({ children, className = '', onClick, backgroundUrl, accentColor, settings, styleTheme }) => {
    const blurValue = settings?.widgetGlassBlur !== undefined ? settings.widgetGlassBlur : 24;
    const opacityValue = settings?.widgetGlassOpacity !== undefined ? settings.widgetGlassOpacity : 30;
    const glassValue = settings?.widgetGlass !== undefined ? settings.widgetGlass : 20;
    const frostedValue = settings?.widgetFrosted !== undefined ? settings.widgetFrosted : 15;
    const borderRadiusValue = settings?.widgetBorderRadius !== undefined ? settings.widgetBorderRadius : 28;
    const borderIntensityValue = settings?.widgetBorderIntensity !== undefined ? settings.widgetBorderIntensity : 8;

    const computedRadius = borderRadiusValue === 99 ? '28px' : `${borderRadiusValue}px`;

    return (
        <motion.div 
            whileHover={onClick ? { y: -2, scale: 1.01 } : {}}
            whileTap={onClick ? { scale: 0.98 } : {}}
            onClick={onClick}
            className={`relative overflow-hidden shadow-[0_15px_35px_rgba(0,0,0,0.5)] transition-all duration-300 ${onClick ? 'cursor-pointer' : ''} text-[var(--card-text)] ${className}`}
            style={{
                backdropFilter: `blur(${blurValue}px)`,
                WebkitBackdropFilter: `blur(${blurValue}px)`,
                background: `rgba(9, 9, 11, ${opacityValue / 100})`,
                borderRadius: computedRadius,
                border: `1px solid rgba(255, 255, 255, ${borderIntensityValue / 100})`
            }}
        >
            {/* Highly-realistic Liquid Glass frosted specular reflections */}
            {glassValue > 0 && (
                <div 
                    className="absolute inset-0 pointer-events-none transition-opacity duration-300"
                    style={{
                        opacity: glassValue / 100,
                        background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0) 50%, rgba(255, 255, 255, 0.04) 100%)'
                    }}
                />
            )}
            {frostedValue > 0 && (
                <div 
                    className="absolute inset-0 pointer-events-none transition-opacity duration-300 mix-blend-overlay"
                    style={{
                        backgroundColor: `rgba(255, 255, 255, ${frostedValue / 200})`
                    }}
                />
            )}
            
            {/* Ambient glows inside the card */}
            <div className="absolute inset-x-0 top-0 h-[25%] bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />

            {/* Illustrative Background */}
            {backgroundUrl && (
                <div className="absolute inset-0 z-0 pointer-events-none">
                    <img src={backgroundUrl} className="w-full h-full object-cover opacity-10 dark:opacity-20 transition-opacity duration-700 scale-105 group-hover:scale-100 mix-blend-luminosity grayscale" />
                    <div className="absolute inset-0 bg-gradient-to-t from-white dark:from-zinc-900 via-white/80 dark:via-zinc-900/80 to-transparent" />
                    {accentColor && <div className="absolute inset-0 opacity-5 mix-blend-overlay" style={{ backgroundColor: accentColor }} />}
                </div>
            )}
            
            <div className="relative z-10 w-full p-2 h-full">{children}</div>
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
        <div className="flex items-center justify-between w-full px-2 mb-2 select-none" dir="rtl">
            <div className="flex items-center gap-3">
                {/* Accent Point with Ripple effect */}
                <div className="relative flex items-center justify-center shrink-0">
                    <span className="absolute inline-flex h-4 w-4 rounded-full opacity-35 animate-ping" style={{ backgroundColor: accentColor }}></span>
                    <div className="relative w-8.5 h-8.5 rounded-[12px] bg-white/5 dark:bg-black/25 backdrop-blur-md border border-white/[0.08] dark:border-white/[0.06] flex items-center justify-center text-zinc-300 shadow-[0_4px_12px_rgba(0,0,0,0.15)]">
                        {icon}
                    </div>
                </div>
                <div className="flex flex-col text-right">
                    <h2 className="text-sm font-black font-amiri text-white tracking-wide leading-tight">
                        {title}
                    </h2>
                    {subtitle && (
                        <p className="text-[8px] font-bold text-zinc-400 tracking-wider uppercase mt-0.5 opacity-80 font-mono leading-none">
                            {subtitle}
                        </p>
                    )}
                </div>
            </div>
            {/* Elegant fading line divider */}
            <div className="flex-1 h-px bg-gradient-to-l from-transparent via-white/[0.08] to-transparent mr-4" />
        </div>
    );
};

const PrayerFluidBackground: React.FC<{ shape: string, primaryColor?: string }> = ({ shape, primaryColor }) => {
    return null;
};

const CustomNextPrayer: React.FC<{ 
    settings: Settings,
    setSettings: React.Dispatch<React.SetStateAction<Settings>>,
    prayerTimes: PrayerTimes | null, 
    onNavigate?: () => void, 
    onOpenProfile?: () => void,
    profile: Profile,
    setProfile?: React.Dispatch<React.SetStateAction<Profile>>,
    isEditingWidgets?: boolean,
    setIsEditingWidgets?: (v: boolean) => void,
    size?: string,
    styleTheme?: string
}> = ({ settings, setSettings, prayerTimes, onNavigate, onOpenProfile, profile, setProfile, isEditingWidgets, setIsEditingWidgets, size = '4x2', styleTheme }) => {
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
        const newShape = SHAPES[previewShapeIndex];
        setSettings(prev => {
            const next = { ...prev, prayerWidgetShape: newShape as any };
            if (prev.unifyWidgetsStyle) {
                next.hadithWidgetShape = newShape as any;
                next.duaWidgetShape = newShape as any;
                next.ramadanWidgetShape = newShape as any;
                next.sectionsWidgetShape = newShape as any;
            }
            return next;
        });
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
            bordered: { bg: 'bg-transparent ', border: 'border-2 border-[var(--card-border)]', shadow: '' },
            siri: { bg: 'bg-black/90 dark:bg-black/95 backdrop-blur-[45px]', border: 'border border-white/12 dark:border-white/[0.06]', shadow: 'shadow-[0_20px_50px_rgba(0,0,0,0.8)]' }
        };
        const s = styleClasses[effectiveStyle] || styleClasses.glass;
        
        const pattern = effectiveStyle === 'siri' ? (
            <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-[2.5rem] z-0 opacity-40">
                {/* Siri Vibrant Red Blob */}
                {!settings.reducedMotion && (
                    <motion.div
                        animate={{
                            x: [-20, 20, -10, -20],
                            y: [-20, 15, -25, -20],
                            scale: [1, 1.25, 0.9, 1],
                        }}
                        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute -right-6 -top-6 w-36 h-36 rounded-full bg-[#EA4335]/25 blur-[25px]"
                    />
                )}
                {/* Siri Vibrant Green Blob */}
                {!settings.reducedMotion && (
                    <motion.div
                        animate={{
                            x: [20, -15, 15, 20],
                            y: [15, -20, 20, 15],
                            scale: [0.9, 1.2, 0.95, 0.9],
                        }}
                        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute -left-8 -bottom-8 w-36 h-36 rounded-full bg-[#34A853]/20 blur-[25px]"
                    />
                )}
                {/* Siri Vibrant Blue Blob */}
                {!settings.reducedMotion && (
                    <motion.div
                        animate={{
                            x: [-25, 15, -15, -25],
                            y: [20, -15, 15, 20],
                            scale: [0.95, 1.15, 0.9, 0.95],
                        }}
                        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute -right-8 -bottom-8 w-36 h-36 rounded-full bg-[#4285F4]/25 blur-[25px]"
                    />
                )}
                {/* Siri Vibrant Yellow Blob */}
                {!settings.reducedMotion && (
                    <motion.div
                        animate={{
                            x: [15, -20, 10, 15],
                            y: [-15, 10, -10, -15],
                            scale: [1.1, 0.9, 1.15, 1.1],
                        }}
                        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute -left-6 -top-6 w-36 h-36 rounded-full bg-[#FBBC05]/20 blur-[25px]"
                    />
                )}
            </div>
        ) : null;
        
        return {
            radius: settings.widgetBorderRadius ?? 32,
            border: s.border,
            bg: s.bg,
            shadow: s.shadow,
            pattern
        };
    }, [settings.widgetBorderRadius, effectiveStyle, settings.reducedMotion]);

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
                                <div className="relative z-10 w-full h-full p-6 flex flex-col justify-between overflow-hidden bg-transparent select-none min-h-[260px]">
                                    {/* Fluid Liquid Motion Background */}
                                    <PrayerFluidBackground shape="modern" primaryColor={activeAccentColor} />

                                    <div className="flex justify-between items-start z-10 relative">
                                        <div className="text-right flex-1">
                                            <span className="text-[10px] font-black tracking-widest text-zinc-400 uppercase">{isEnglish ? "Up Next" : "الصلاة القادمة"}</span>
                                            <h2 className="text-4xl font-black tracking-tight font-amiri mt-1 text-white flex items-center gap-2">
                                                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                                                {nextPrayer.name}
                                            </h2>
                                            <div className="flex items-center gap-1.5 mt-2">
                                                <MapPin className="w-3 h-3 text-zinc-400" />
                                                <span className="text-[9px] uppercase font-mono tracking-wider text-zinc-400">{locationName}</span>
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end shrink-0">
                                            <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mb-1.5">
                                                <NextIcon className="w-4.5 h-4.5 text-amber-300" />
                                            </div>
                                            <span className="text-[9px] text-zinc-400 font-mono" dir="ltr">{hijriDate}</span>
                                        </div>
                                    </div>

                                    <div className="flex-1 flex flex-col items-center justify-center py-4 z-10 relative">
                                        <div className="font-mono text-5xl font-black tracking-tight drop-shadow-[0_4px_16px_rgba(0,0,0,0.5)]" style={{ color: activeAccentColor }}>
                                            {formatNumber(hours.toString().padStart(2, '0'))}
                                            <span className="animate-pulse opacity-80 mx-0.5">:</span>
                                            {formatNumber(minutes.toString().padStart(2, '0'))}
                                            <span className="text-sm font-light text-zinc-500 ml-1">:{formatNumber(seconds.toString().padStart(2, '0'))}</span>
                                        </div>
                                        <p className="text-[10.5px] text-zinc-300 mt-2.5 text-center font-medium max-w-[240px] leading-relaxed font-amiri">{PRAYER_MOODS[nextPrayer.key]?.tip || ""}</p>
                                    </div>

                                    <div className="w-full mt-auto z-10 relative pt-2">
                                        <div className="grid grid-cols-6 gap-2.5">
                                            {schedule.map((p) => {
                                                 const isNext = nextPrayer.key === p.key;
                                                 const isPrayed = processedPrayers[p.key];
                                                 return (
                                                    <div key={p.key} className="flex flex-col gap-1.5">
                                                         <div className={`h-1.5 rounded-full transition-all duration-700 ${
                                                             isPrayed ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : isNext ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)]' : 'bg-white/10'
                                                         }`} />
                                                         <span className={`text-[7px] text-center font-black ${isNext ? 'text-white' : 'text-zinc-500'}`}>{p.name}</span>
                                                    </div>
                                                 );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            );
                        case 'minimal':
                            return (
                                <div className="relative z-10 w-full h-full p-6 flex flex-col items-center justify-center text-center font-sans overflow-hidden bg-white/40 dark:bg-zinc-950/40 border border-white/20 dark:border-white/5 rounded-[2rem] select-none min-h-[260px]">
                                    <PrayerFluidBackground shape="minimal" primaryColor={activeAccentColor} />
                                    
                                    <div className="absolute inset-0 bg-white/20 dark:bg-black/10 backdrop-blur-[20px] -z-10" />

                                    <div className="absolute top-4 inset-x-6 flex justify-between items-center opacity-75 z-10">
                                        <span className="text-[10px] font-amiri font-black text-[var(--card-text-muted)]">{hijriDate}</span>
                                        <span className="text-[10px] font-mono font-black text-[var(--card-text-muted)]">{gregorianDate}</span>
                                    </div>

                                    <div className="relative w-20 h-20 rounded-full border border-white/30 dark:border-white/5 bg-white/15 dark:bg-black/30 flex items-center justify-center mb-4 shadow-md z-10">
                                        <motion.div
                                            animate={{ rotate: 360 }}
                                            transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
                                            className="absolute inset-1.5 border border-dashed border-emerald-500/20 rounded-full"
                                        />
                                        <NextIcon className="w-8 h-8 text-emerald-500 filter drop-shadow-[0_0_8px_rgba(16,185,129,0.4)]" />
                                    </div>

                                    <div className="z-10 text-center">
                                        <span className="text-[10px] font-black text-[var(--card-text-muted)] tracking-widest uppercase mb-0.5 block">{isEnglish ? "Up Next" : "الصلاة القادمة"}</span>
                                        <h2 className="text-4xl font-black text-[var(--card-text)] font-amiri mb-1.5">{nextPrayer.name}</h2>
                                        <div className="text-2xl text-[var(--card-text)] font-mono tracking-widest font-black" dir="ltr">
                                            {formatNumber(hours.toString().padStart(2, '0'))}:{formatNumber(minutes.toString().padStart(2, '0'))}
                                            <span className="text-sm text-emerald-500 font-light ml-1">:{formatNumber(seconds.toString().padStart(2, '0'))}</span>
                                        </div>
                                    </div>
                                </div>
                            );
                        case 'neon':
                            return (
                                <div className="relative z-10 w-full h-full p-6 flex flex-col justify-between items-center text-center overflow-hidden bg-zinc-950 rounded-[2rem] border border-fuchsia-500/20 shadow-[inset_0_0_40px_rgba(232,121,249,0.05)] select-none min-h-[260px]">
                                    <PrayerFluidBackground shape="neon" primaryColor={activeAccentColor} />
                                    
                                    <div className="absolute inset-0 bg-black/60 backdrop-blur-[12px] -z-10" />

                                    <div className="flex w-full justify-between items-start opacity-90 mb-3 px-1 z-10">
                                        <div className="flex items-center gap-1 text-[9px] font-mono text-cyan-400 bg-cyan-950/40 border border-cyan-500/20 px-2 py-0.5 rounded-full">
                                            <MapPin size={9} />
                                            <span>{locationName}</span>
                                        </div>
                                        <span className="text-[9px] font-mono text-fuchsia-400 bg-fuchsia-950/40 border border-fuchsia-500/20 px-2 py-0.5 rounded-full">{hijriDate}</span>
                                    </div>

                                    <div className="flex flex-col items-center z-10">
                                        <motion.div
                                            animate={{ y: [0, -4, 0] }}
                                            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                                            className="w-11 h-11 rounded-xl bg-gradient-to-tr from-fuchsia-500/20 to-cyan-500/15 border border-fuchsia-500/30 flex items-center justify-center mb-2 shadow-[0_0_15px_rgba(232,121,249,0.2)]"
                                        >
                                            <NextIcon className="w-5 h-5 text-fuchsia-400 drop-shadow-[0_0_8px_rgba(232,121,249,0.6)]" />
                                        </motion.div>
                                        <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-300 to-cyan-300 font-mono tracking-widest uppercase drop-shadow-[0_0_12px_rgba(232,121,249,0.4)]">{nextPrayer.name}</h2>
                                        
                                        <div className="text-4xl font-mono text-white mt-2 font-black tracking-wider flex items-center drop-shadow-[0_0_10px_rgba(255,255,255,0.2)]" dir="ltr">
                                            {formatNumber(hours.toString().padStart(2, '0'))}
                                            <span className="animate-pulse text-fuchsia-400 mx-0.5">:</span>
                                            {formatNumber(minutes.toString().padStart(2, '0'))}
                                        </div>
                                    </div>

                                    <div className="w-full mt-4 border-t border-white/5 pt-2 px-1 z-10 flex justify-between gap-1">
                                        {schedule.map(p => {
                                            const isNext = nextPrayer.key === p.key;
                                            return (
                                                <div key={p.key} className={`flex-1 py-1 rounded-md text-center border text-[7px] font-black transition-all ${
                                                    isNext ? 'bg-fuchsia-500/10 border-fuchsia-500/30 text-fuchsia-300 shadow-[0_0_8px_rgba(232,121,249,0.15)]' : 'bg-black/30 border-transparent text-zinc-500'
                                                }`}>
                                                    {p.name}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        case 'calligraphy':
                            return (
                                <div className="relative z-10 w-full h-full p-6 flex flex-col justify-between items-center text-center overflow-hidden bg-[#faf8f5] dark:bg-[#12110f] rounded-[2rem] border-2 border-[#d4af37]/30 shadow-lg select-none min-h-[260px]">
                                    <PrayerFluidBackground shape="calligraphy" primaryColor={activeAccentColor} />
                                    
                                    <div className="absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-[#d4af37]/10 to-transparent" />
                                    <div className="absolute bottom-0 inset-x-0 h-4 bg-gradient-to-t from-[#d4af37]/10 to-transparent" />

                                    <div className="w-full flex justify-between items-center z-10 opacity-80 border-b border-[#d4af37]/10 pb-2">
                                        <span className="text-[8px] font-sans font-black tracking-widest text-[#d4af37]">{gregorianDate}</span>
                                        <span className="text-[10px] font-amiri font-black text-[#d4af37]">{hijriDate}</span>
                                    </div>

                                    <div className="my-auto py-2 z-10">
                                        <span className="text-[10px] font-black text-[#d4af37]/60 tracking-wider font-amiri mb-0.5 block">{isEnglish ? "Next Prayer" : "الصلاة القادمة"}</span>
                                        <h2 className="text-5xl font-black text-zinc-900 dark:text-[#fbf9f6] font-amiri tracking-wide mb-3 drop-shadow-sm">{nextPrayer.name}</h2>
                                        
                                        <div className="flex gap-4 items-center justify-center">
                                            <div className="h-[1px] w-8 bg-gradient-to-r from-transparent to-[#d4af37]/30" />
                                            <div className="font-mono text-2xl text-[#d4af37] font-black tracking-wider" dir="ltr">
                                                {formatNumber(hours.toString().padStart(2, '0'))}:{formatNumber(minutes.toString().padStart(2, '0'))}
                                            </div>
                                            <div className="h-[1px] w-8 bg-gradient-to-l from-transparent to-[#d4af37]/30" />
                                        </div>
                                    </div>

                                    <p className="text-[10.5px] font-amiri text-zinc-500 dark:text-zinc-400 mt-2 z-10 max-w-xs leading-relaxed border-t border-[#d4af37]/10 pt-2 w-full font-medium">
                                        {PRAYER_MOODS[nextPrayer.key]?.description || ""}
                                    </p>
                                </div>
                            );
                        case 'liquid_glass':
                            return (
                                <div className="relative z-10 w-full h-full flex flex-col justify-between overflow-hidden bg-transparent p-5 select-none min-h-[260px]">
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
                                                    Liquid Glass ✦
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
                                <div className="relative z-10 w-full h-full p-6 flex flex-col justify-between items-center text-center font-sans overflow-hidden bg-transparent select-none min-h-[260px]">
                                    {/* Liquid Moving Aura in classic widget matching current prayer mood */}
                                    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none opacity-60">
                                        <motion.div
                                            animate={{
                                                x: [0, 30, -15, 0],
                                                y: [0, -25, 20, 0],
                                                scale: [1, 1.15, 0.9, 1]
                                            }}
                                            transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
                                            className="absolute -right-8 -top-8 w-56 h-56 rounded-full blur-[40px]"
                                            style={{ backgroundColor: `${activeAccentColor}25` }}
                                        />
                                        <motion.div
                                            animate={{
                                                x: [0, -20, 25, 0],
                                                y: [0, 30, -15, 0],
                                                scale: [0.9, 1.1, 0.95, 0.9]
                                            }}
                                            transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
                                            className="absolute -left-12 -bottom-12 w-56 h-56 rounded-full bg-indigo-500/10 blur-[40px]"
                                        />
                                    </div>
                                    
                                    <div className="absolute top-4 inset-x-6 flex justify-between items-center opacity-70 z-10">
                                        <div className="flex items-center gap-1.5 text-[9px] font-black text-[var(--card-text-muted)] bg-white/10 dark:bg-black/20 border border-white/5 px-2 py-0.5 rounded-full">
                                            <MapPin size={10} className="text-[var(--theme-accent)]" />
                                            <span>{locationName}</span>
                                        </div>
                                        <span className="text-[9px] font-black text-[var(--card-text-muted)] font-amiri bg-white/10 dark:bg-black/20 border border-white/5 px-2 py-0.5 rounded-full">{hijriDate}</span>
                                    </div>

                                    <div className="flex flex-col items-center justify-center relative z-10 mb-4 w-full mt-8">
                                        <motion.div 
                                            animate={{ y: [0, -4, 0] }}
                                            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                                            className="w-14 h-14 rounded-2xl flex items-center justify-center mb-2 shadow-md bg-white/40 dark:bg-black/40 border border-white/20 dark:border-white/5 backdrop-blur-md"
                                            style={{ color: activeAccentColor }}
                                        >
                                            <NextIcon className="w-7 h-7" strokeWidth={1.5} />
                                        </motion.div>
                                        
                                        <h2 className="text-4xl font-black text-[var(--card-text)] font-amiri tracking-tight">
                                            {nextPrayer.name}
                                        </h2>
                                    </div>

                                    <div className="flex flex-row items-center justify-center gap-3 mb-4 relative z-10 w-full" dir="ltr">
                                        <div className="flex items-center gap-1 font-mono text-4xl font-black drop-shadow-sm bg-white/20 dark:bg-black/20 px-3.5 py-1 rounded-2xl border border-white/10" style={{ color: activeAccentColor }}>
                                            <span>{formatNumber(hours.toString().padStart(2, '0'))}</span>
                                            <span className="animate-pulse text-gray-400 dark:text-zinc-600 font-bold">:</span>
                                            <span>{formatNumber(minutes.toString().padStart(2, '0'))}</span>
                                        </div>
                                    </div>

                                    <div className="relative z-10 w-full px-1 mt-auto pt-2 border-t border-white/10 w-full">
                                        <div className="flex flex-row justify-between items-center w-full relative">
                                            {schedule.map((p, idx) => {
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
                                                         className="flex flex-col items-center gap-1.5 relative cursor-pointer active:scale-95 transition-transform"
                                                     >
                                                         <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center transition-all duration-500 border ${
                                                             isPrayed 
                                                                 ? 'bg-emerald-400 border-emerald-500/30' 
                                                                 : isNext 
                                                                 ? 'w-4 h-4 shadow-[0_0_12px_rgba(var(--theme-accent-rgb),0.5)] border-white dark:border-zinc-900 animate-pulse' 
                                                                 : 'bg-zinc-300 dark:bg-zinc-800 border-transparent'
                                                         }`}
                                                         style={{ backgroundColor: isNext && !isPrayed ? activeAccentColor : undefined }}
                                                         />
                                                         <div className="flex flex-col items-center">
                                                             <span className={`text-[8px] font-black transition-all ${
                                                                 isNext ? 'text-[var(--card-text)] font-extrabold' : 'text-gray-400 dark:text-zinc-500'
                                                             }`}>
                                                                {p.name}
                                                             </span>
                                                             <span className={`text-[7px] font-mono transition-all ${
                                                                 isNext ? 'text-gray-500 dark:text-zinc-400 font-bold' : 'text-gray-300 dark:text-zinc-600'
                                                             }`} dir="ltr">
                                                                 {formatTime(p.time, true)}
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
        <div className="w-full h-full relative" dir="rtl">
            <GlassCard 
                settings={settings} 
                className="w-full h-full"
            >
                {/* Removed colored glow background */}
                <div className="w-full h-full flex flex-col justify-center">
                    {renderWidgetContent()}
                </div>
            </GlassCard>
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

const useRamadanTimeLeft = () => {
    const targetDate = useMemo(() => new Date('2027-02-08T00:00:00'), []);
    const [timeLeft, setTimeLeft] = useState<{ d: number, h: number, m: number, s: number }>({ d: 0, h: 0, m: 0, s: 0 });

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
            } else {
                setTimeLeft({ d: 0, h: 0, m: 0, s: 0 });
            }
        };

        calculate();
        const timer = setInterval(calculate, 1000);
        return () => clearInterval(timer);
    }, [targetDate]);

    return timeLeft;
};

const RamadanCountdown1x1: React.FC<{ settings: Settings }> = ({ settings }) => {
    const formatNumber = useNumberFormatter(settings);
    const timeLeft = useRamadanTimeLeft();
    const progress = Math.max(1, Math.min(100, (1 - timeLeft.d / 355) * 100));
    const circumference = 2 * Math.PI * 22; // r = 22

    return (
        <div className="flex flex-col items-center justify-center h-full w-full p-2 text-center select-none active:scale-95 transition-transform relative overflow-hidden bg-gradient-to-b from-indigo-950/40 to-[#0e0a25] text-white">
            {/* Glowing background */}
            <div className="absolute -top-6 -right-6 w-14 h-14 rounded-full bg-indigo-500/15 blur-xl pointer-events-none" />
            <div className="absolute -bottom-6 -left-6 w-14 h-14 rounded-full bg-amber-500/15 blur-xl pointer-events-none" />
            
            <div className="relative w-14 h-14 flex items-center justify-center">
                {/* SVG Progress Ring */}
                <svg className="w-14 h-14 transform -rotate-90">
                    <circle cx="28" cy="28" r="22" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="2.5" />
                    <circle 
                        cx="28" 
                        cy="28" 
                        r="22" 
                        fill="none" 
                        stroke="url(#miniRamadanGrad)" 
                        strokeWidth="3.5" 
                        strokeDasharray={circumference}
                        strokeDashoffset={circumference - (progress / 100) * circumference}
                        className="transition-all duration-1000" 
                        strokeLinecap="round" 
                    />
                    <defs>
                        <linearGradient id="miniRamadanGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#818cf8" />
                            <stop offset="50%" stopColor="#db2777" />
                            <stop offset="100%" stopColor="#f59e0b" />
                        </linearGradient>
                    </defs>
                </svg>
                
                {/* Centered moon and countdown */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-sm font-black font-mono leading-none tracking-tight text-amber-300 drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]">
                        {formatNumber(timeLeft.d)}
                    </span>
                    <span className="text-[7px] font-black text-zinc-400 dark:text-zinc-500 mt-0.5 leading-none">يوم</span>
                </div>
            </div>
            
            <div className="mt-1 flex items-center gap-1 justify-center">
                <Moon className="w-2.5 h-2.5 text-indigo-300 animate-pulse" />
                <span className="text-[9px] font-black font-amiri text-zinc-300 leading-none">رمضان</span>
            </div>
        </div>
    );
};

const RamadanCountdownLandscape: React.FC<{ settings: Settings }> = ({ settings }) => {
    const formatNumber = useNumberFormatter(settings);
    const timeLeft = useRamadanTimeLeft();
    const progress = Math.max(1, Math.min(100, (1 - timeLeft.d / 355) * 100));

    return (
        <div className="flex items-center justify-between w-full h-full px-4 py-2 relative overflow-hidden select-none bg-gradient-to-r from-zinc-950 via-[#0d0920] to-[#1d122b] text-white">
            {/* Ambient glows */}
            <div className="absolute -left-12 -top-12 w-28 h-28 rounded-full bg-purple-500/10 blur-2xl pointer-events-none" />
            <div className="absolute -right-12 -bottom-12 w-28 h-28 rounded-full bg-amber-500/10 blur-2xl pointer-events-none" />
            
            {/* Left side: glowing crescent icon */}
            <div className="flex items-center gap-2.5 relative z-10">
                <div className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shadow-inner relative">
                    <Moon className="w-4.5 h-4.5 text-amber-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.5)] animate-pulse" />
                </div>
                <div className="flex flex-col">
                    <span className="text-[8px] text-amber-300 font-bold font-mono tracking-wider uppercase leading-none">Ramadan</span>
                    <h4 className="text-xs font-black font-amiri text-white mt-1 leading-none">شوقاً لنفحات البركة والهدى</h4>
                </div>
            </div>

            {/* Right side: dynamic counts */}
            <div className="flex items-center gap-4 relative z-10">
                {/* Horizontal countdown counters */}
                <div className="flex items-center gap-1.5" dir="ltr">
                    <div className="flex flex-col items-center px-2 py-1 rounded-lg bg-white/5 border border-white/10 min-w-[34px]">
                        <span className="text-sm font-black font-mono text-amber-300 leading-none">{formatNumber(timeLeft.d)}</span>
                        <span className="text-[7px] text-zinc-400 font-bold mt-0.5">يوم</span>
                    </div>
                    <span className="text-amber-500/50 font-bold text-xs animate-pulse">:</span>
                    <div className="flex flex-col items-center px-1.5 py-1 rounded-lg bg-white/5 border border-white/10 min-w-[28px]">
                        <span className="text-sm font-black font-mono text-zinc-200 leading-none">{formatNumber(timeLeft.h.toString().padStart(2, '0'))}</span>
                        <span className="text-[7px] text-zinc-400 font-bold mt-0.5">س</span>
                    </div>
                    <span className="text-amber-500/50 font-bold text-xs animate-pulse">:</span>
                    <div className="flex flex-col items-center px-1.5 py-1 rounded-lg bg-white/5 border border-white/10 min-w-[28px]">
                        <span className="text-sm font-black font-mono text-zinc-200 leading-none">{formatNumber(timeLeft.m.toString().padStart(2, '0'))}</span>
                        <span className="text-[7px] text-zinc-400 font-bold mt-0.5">د</span>
                    </div>
                </div>
            </div>

            {/* Minimal progress line along the bottom */}
            <div className="absolute bottom-0 inset-x-0 h-1 bg-white/[0.04]">
                <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className="h-full bg-gradient-to-r from-indigo-500 via-pink-500 to-amber-400 relative"
                >
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_#fff]" />
                </motion.div>
            </div>
        </div>
    );
};

const RamadanCountdown1x2: React.FC<{ settings: Settings }> = ({ settings }) => {
    const formatNumber = useNumberFormatter(settings);
    const timeLeft = useRamadanTimeLeft();
    const progress = Math.max(1, Math.min(100, (1 - timeLeft.d / 355) * 100));

    return (
        <div className="flex flex-col justify-between items-center h-full w-full p-4 relative overflow-hidden select-none bg-gradient-to-b from-[#0a0618] to-[#1c132f] text-white text-center">
            {/* Hanging star elements */}
            <div className="absolute inset-x-0 top-0 flex justify-center gap-6 opacity-35 pointer-events-none">
                <div className="w-[1px] h-8 bg-amber-500/30 relative flex justify-center items-end">
                    <Star className="w-2.5 h-2.5 text-amber-300 absolute -bottom-1" />
                </div>
                <div className="w-[1px] h-12 bg-amber-500/40 relative flex justify-center items-end">
                    <Moon className="w-3 h-3 text-amber-400 absolute -bottom-1.5" />
                </div>
                <div className="w-[1px] h-6 bg-amber-500/30 relative flex justify-center items-end">
                    <Star className="w-2 h-2 text-amber-300 absolute -bottom-1" />
                </div>
            </div>

            {/* Title */}
            <div className="flex flex-col items-center mt-6">
                <span className="text-[8px] tracking-[0.2em] uppercase font-black text-indigo-300">Countdown</span>
                <h4 className="text-xs font-black font-amiri text-zinc-100 mt-1">رمضان يقترب</h4>
            </div>

            {/* Central big Days display */}
            <div className="flex flex-col items-center my-auto">
                <span className="text-4xl font-black font-mono text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-pink-400 to-indigo-400 leading-none drop-shadow-md">
                    {formatNumber(timeLeft.d)}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-[9px] font-black text-amber-300 mt-2">
                    يوم متبقي
                </span>
            </div>

            {/* Stacked remaining hours & minutes */}
            <div className="flex flex-col gap-1 w-full bg-white/[0.03] border border-white/5 rounded-xl p-2 mb-2">
                <div className="flex justify-between items-center text-[10px] text-zinc-300 font-mono px-1">
                    <span>{formatNumber(timeLeft.h)} ساعة</span>
                    <span className="text-zinc-500">•</span>
                    <span>{formatNumber(timeLeft.m)} دقيقة</span>
                </div>
            </div>

            {/* Micro progress indicator */}
            <div className="w-full bg-white/[0.05] h-1 rounded-full overflow-hidden p-[0.5px]">
                <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className="h-full bg-gradient-to-r from-indigo-500 via-pink-500 to-amber-400 rounded-full"
                />
            </div>
        </div>
    );
};

const RamadanFluidBackground: React.FC<{ shape: string }> = ({ shape }) => {
    return null;
};

const RamadanCountdown: React.FC<{ settings: Settings, setSettings: React.Dispatch<React.SetStateAction<Settings>>, styleTheme?: string }> = ({ settings, setSettings, styleTheme }) => {
    const formatNumber = useNumberFormatter(settings);
    const timeLeft = useRamadanTimeLeft();

    const SHAPES = ['classic', 'minimal', 'neon', 'modern', 'andalusian', 'calligraphy'];
    const [isEditingShape, setIsEditingShape] = useState(false);
    const [previewShapeIndex, setPreviewShapeIndex] = useState(() => {
        const currentShape = settings.ramadanWidgetShape || 'classic';
        return Math.max(0, SHAPES.indexOf(currentShape));
    });

    const handleSaveShape = (e: React.MouseEvent) => {
        e.stopPropagation();
        const newShape = SHAPES[previewShapeIndex];
        setSettings(prev => {
            const next = { ...prev, ramadanWidgetShape: newShape as any };
            if (prev.unifyWidgetsStyle) {
                next.prayerWidgetShape = newShape as any;
                next.hadithWidgetShape = newShape as any;
                next.duaWidgetShape = newShape as any;
                next.sectionsWidgetShape = newShape as any;
            }
            return next;
        });
        setIsEditingShape(false);
    };

    const progress = Math.max(1, Math.min(100, (1 - timeLeft.d / 355) * 100));
    const activeShape = isEditingShape ? SHAPES[previewShapeIndex] : (settings.unifyWidgetsStyle ? (settings.prayerWidgetShape || 'classic') : (settings.ramadanWidgetShape || 'classic'));
    
    const getCardStyle = () => {
        switch (activeShape) {
            case 'andalusian':
                return "border border-amber-500/30 shadow-[0_20px_50px_rgba(1,42,32,0.4)] bg-[#012e25] text-amber-100";
            case 'calligraphy':
                return "border border-[#e6d5bd] dark:border-amber-900/30 shadow-[0_20px_40px_rgba(0,0,0,0.08)] bg-[#fdfaf3] dark:bg-[#141210] text-[#3d2e1f] dark:text-[#efeae0]";
            case 'neon':
                return "border border-fuchsia-500/25 shadow-[0_0_30px_rgba(168,85,247,0.15)] bg-black text-white";
            case 'minimal':
                return "border border-zinc-200 dark:border-white/[0.06] shadow-lg bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl text-zinc-900 dark:text-zinc-100";
            case 'modern':
                return "border border-indigo-500/20 dark:border-indigo-500/10 shadow-2xl bg-gradient-to-br from-[#070513] via-[#100b21] to-[#1c0f2f] backdrop-blur-2xl text-white";
            case 'classic':
            default:
                return "border border-white/30 dark:border-white/[0.08] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.35),_inset_0_4px_12px_rgba(255,255,255,0.15)] bg-white/10 dark:bg-black/20 backdrop-blur-[35px] text-[var(--card-text)]";
        }
    };

    const renderActiveShape = () => {
        switch (activeShape) {
            case 'minimal':
                return (
                    <div className="relative z-10 flex flex-col items-center justify-center gap-4 h-full p-2 text-center select-none">
                        <RamadanFluidBackground shape="minimal" />

                        {/* Central Ring */}
                        <div className="relative w-32 h-32 flex items-center justify-center bg-white/40 dark:bg-black/20 rounded-full border border-zinc-200/50 dark:border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.06)] backdrop-blur-md">
                            <svg className="w-28 h-28 transform -rotate-90">
                                <circle cx="56" cy="56" r="48" fill="none" stroke="rgba(0,0,0,0.04)" strokeWidth="4" />
                                <circle 
                                    cx="56" 
                                    cy="56" 
                                    r="48" 
                                    fill="none" 
                                    stroke="url(#minimalRamadanGrad)" 
                                    strokeWidth="4.5" 
                                    strokeDasharray={2 * Math.PI * 48} 
                                    strokeDashoffset={2 * Math.PI * 48 - (progress / 100) * (2 * Math.PI * 48)}
                                    className="transition-all duration-1000" 
                                    strokeLinecap="round" 
                                />
                                <defs>
                                    <linearGradient id="minimalRamadanGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                        <stop offset="0%" stopColor="#818cf8" />
                                        <stop offset="50%" stopColor="#db2777" />
                                        <stop offset="100%" stopColor="#ea580c" />
                                    </linearGradient>
                                </defs>
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                                <Moon className="w-4 h-4 text-indigo-500 dark:text-indigo-400 animate-pulse mb-0.5" />
                                <motion.span 
                                    animate={{ scale: [1, 1.04, 1] }}
                                    transition={{ duration: 3, repeat: Infinity }}
                                    className="text-3xl font-black font-mono text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-pink-500 to-amber-500 dark:from-purple-400 dark:via-pink-400 dark:to-amber-400"
                                >
                                    {formatNumber(timeLeft.d)}
                                </motion.span>
                                <span className="text-[9px] text-zinc-500 dark:text-zinc-400 font-bold mt-0.5 tracking-wider uppercase">يوم متبقي</span>
                            </div>
                        </div>

                        {/* Mini statistics / list at the bottom */}
                        <div className="flex flex-col items-center gap-1 mt-1">
                            <h3 className="text-sm font-black text-zinc-800 dark:text-zinc-200 font-amiri flex items-center gap-1.5 justify-center">
                                <span>رمضان يقترب {formatNumber(1448)} هـ</span>
                            </h3>
                            <div className="flex gap-2 text-[10px] text-zinc-400 dark:text-zinc-500 font-mono items-center mt-0.5">
                                <span>{formatNumber(timeLeft.h)} ساعة</span>
                                <span>•</span>
                                <span>{formatNumber(timeLeft.m)} دقيقة</span>
                            </div>
                        </div>
                    </div>
                );
            case 'neon':
                return (
                    <div className="relative z-10 flex flex-col items-center justify-between gap-5 h-full p-2 w-full select-none">
                        <RamadanFluidBackground shape="neon" />

                        {/* Top Badge */}
                        <div className="flex items-center gap-2 bg-fuchsia-500/10 border border-fuchsia-500/20 px-3.5 py-1 rounded-full shadow-[0_0_15px_rgba(232,121,249,0.15)] mt-1 animate-pulse">
                            <Sparkles className="w-3.5 h-3.5 text-fuchsia-400" />
                            <h3 className="text-xs font-black text-fuchsia-300 font-amiri tracking-wider">نفحات الهلال تقترب</h3>
                        </div>

                        {/* Neon Counter boxes */}
                        <div className="flex gap-2.5 w-full justify-center">
                            {[
                                { val: timeLeft.d, label: 'يوم', color: 'text-fuchsia-400', glow: 'shadow-[0_0_12px_rgba(232,121,249,0.2)] border-fuchsia-500/20' },
                                { val: timeLeft.h, label: 'ساعة', color: 'text-purple-400', glow: 'shadow-[0_0_12px_rgba(168,85,247,0.2)] border-purple-500/20' },
                                { val: timeLeft.m, label: 'دقيقة', color: 'text-cyan-400', glow: 'shadow-[0_0_12px_rgba(6,182,212,0.2)] border-cyan-500/20' },
                                { val: timeLeft.s, label: 'ثانية', color: 'text-amber-400', glow: 'shadow-[0_0_12px_rgba(245,158,11,0.2)] border-amber-500/20' }
                            ].map((u, i) => (
                                <motion.div 
                                    key={i} 
                                    whileHover={{ scale: 1.05 }}
                                    className={`flex-1 flex flex-col items-center bg-black/60 border rounded-2xl py-3 px-1 ${u.glow} backdrop-blur-md relative overflow-hidden`}
                                >
                                    <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                                    <span className={`text-2xl sm:text-3xl font-black font-mono ${u.color} drop-shadow-[0_0_8px_currentColor]`}>
                                        {formatNumber(u.val.toString().padStart(2, '0'))}
                                    </span>
                                    <span className="text-[8px] text-zinc-500 font-black mt-1.5 uppercase tracking-widest">{u.label}</span>
                                </motion.div>
                            ))}
                        </div>
                        
                        {/* Neon progress bar */}
                        <div className="w-full flex flex-col gap-1.5 mt-1">
                            <div className="flex justify-between items-center text-[8px] text-cyan-400 font-bold tracking-widest px-1">
                                <span>CYBER MOON PROGRESS</span>
                                <span>{formatNumber(Math.round(progress))}%</span>
                            </div>
                            <div className="w-full h-1 bg-zinc-900 rounded-full overflow-hidden relative border border-zinc-800">
                                <motion.div 
                                    initial={{ width: 0 }} 
                                    animate={{ width: `${progress}%` }} 
                                    className="h-full bg-gradient-to-r from-fuchsia-500 via-purple-500 to-cyan-400 rounded-full shadow-[0_0_10px_rgba(6,182,212,0.6)]" 
                                />
                            </div>
                        </div>

                        <p className="text-[9px] text-zinc-400 font-medium text-center max-w-xs leading-relaxed mt-1">
                            اللهم بارك لنا في شعبان وبث السكينة والهدى في قلوبنا وبلغنا شهر رمضان.
                        </p>
                    </div>
                );
            case 'modern':
                return (
                    <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4 h-full w-full p-2 rounded-[2rem] overflow-hidden select-none">
                        <RamadanFluidBackground shape="modern" />

                        {/* Left Side: Elegant Text */}
                        <div className="text-right sm:text-right flex-1 flex flex-col justify-between h-full min-h-[120px] w-full">
                            <div>
                                <div className="inline-block bg-indigo-500/10 border border-indigo-500/20 rounded-full px-2.5 py-0.5 text-[8px] font-bold text-indigo-400 mb-1">
                                    ESTIMATED CHRONICLE
                                </div>
                                <h3 className="text-xl sm:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-amber-300 font-amiri mb-1 block">
                                    رمضان {formatNumber(1448)} هـ
                                </h3>
                                <p className="text-[10px] text-zinc-400 dark:text-zinc-300 font-medium leading-relaxed max-w-[200px] mt-1.5">
                                    تتوق القلوب لروحانية لياليه، واجتماع القلوب على طاعته ورضوانه ونفحاته.
                                </p>
                            </div>
                            
                            {/* Linear progress bar */}
                            <div className="w-full mt-3">
                                <div className="flex justify-between text-[8px] text-zinc-500 dark:text-zinc-400 font-bold mb-1">
                                    <span>بلغنا يا ربّ</span>
                                    <span>{formatNumber(Math.round(progress))}%</span>
                                </div>
                                <div className="w-full h-2 bg-indigo-950/20 dark:bg-indigo-950/40 rounded-full overflow-hidden p-[1px] border border-white/5">
                                    <motion.div 
                                        initial={{ width: 0 }} 
                                        animate={{ width: `${progress}%` }} 
                                        className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-amber-400 rounded-full" 
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Right Side: Floating Bento Cube */}
                        <div className="flex flex-col items-center justify-center p-3.5 bg-gradient-to-b from-white/10 to-white/5 dark:from-zinc-900/40 dark:to-zinc-950/20 rounded-3xl border border-white/10 w-28 h-28 sm:w-32 sm:h-32 shrink-0 shadow-xl backdrop-blur-md relative group/moon overflow-hidden mt-2 sm:mt-0">
                            <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/15 via-transparent to-transparent pointer-events-none" />
                            <motion.div
                                animate={{ rotate: [0, 8, -8, 0], scale: [1, 1.05, 1] }}
                                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                            >
                                <Moon className="w-8 h-8 text-amber-400 mb-1 drop-shadow-[0_0_10px_rgba(245,158,11,0.5)]" />
                            </motion.div>
                            <span className="text-3xl font-black font-mono tracking-tight text-white">{formatNumber(timeLeft.d)}</span>
                            <span className="text-[8px] text-zinc-400 font-bold uppercase tracking-widest mt-0.5">يوم متبقي</span>
                        </div>
                    </div>
                );
            case 'andalusian':
                return (
                    <div className="relative z-10 flex flex-col items-center gap-4 select-none w-full text-white h-full justify-between p-1">
                        <RamadanFluidBackground shape="andalusian" />
                        
                        {/* Elegant Islamic Arch / Mihrab Frame lines */}
                        <div className="absolute inset-0.5 border border-amber-500/20 rounded-[2.1rem] pointer-events-none" />
                        <div className="absolute inset-2 border border-amber-500/5 rounded-[2rem] pointer-events-none" />
                        
                        {/* Upper Arch Decorative Emblem */}
                        <div className="flex flex-col items-center mt-1">
                            <div className="text-amber-300 text-[10px] font-black tracking-[0.2em] uppercase mb-0.5 flex items-center gap-1.5">
                                <span className="text-amber-500/70 text-xs">⚜</span>
                                <span className="font-amiri text-[10px] tracking-normal text-amber-300">النمط الأندلسي الملكي</span>
                                <span className="text-amber-500/70 text-xs">⚜</span>
                            </div>
                            
                            {/* Curved Mihrab Arch Indicator SVG */}
                            <svg className="w-20 h-4 text-amber-500/35 fill-current mb-0.5" viewBox="0 0 100 20">
                                <path d="M0,20 C30,20 40,0 50,0 C60,0 70,20 100,20 Z" />
                            </svg>
                        </div>

                        {/* Top banner: crescent + title */}
                        <div className="flex items-center justify-between w-full px-2">
                            <div className="flex items-center gap-3.5 flex-row-reverse w-full justify-between">
                                 <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-[#022c22] to-teal-950 border border-amber-500/35 flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.25)] relative overflow-hidden shrink-0">
                                    <div className="absolute inset-0 bg-gradient-to-b from-amber-500/5 to-transparent animate-pulse" />
                                    <Moon className="w-5 h-5 text-amber-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.5)] animate-pulse" />
                                 </div>
                                 <div className="text-right">
                                    <h3 className="text-lg sm:text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300 font-amiri leading-none mb-1 flex items-center gap-1.5 justify-end">
                                        <span>شوقاً لهلال رمضان الكريم</span>
                                    </h3>
                                    <p className="text-[9px] text-amber-400/80 font-bold tracking-widest uppercase flex items-center gap-1 justify-end">
                                        <span className="font-amiri text-[9px] text-amber-300">أيام المغفرة والرحمات تقترب</span>
                                        <Sparkles className="w-2.5 h-2.5 text-amber-300" />
                                    </p>
                                 </div>
                            </div>
                         </div>

                         {/* Counts with Luxury Andalusian Frames */}
                         <div className="flex flex-col items-center w-full gap-3">
                            <div className="grid grid-cols-4 gap-2 w-full" dir="ltr">
                                {[
                                    { label: 'يوم', val: timeLeft.d, bg: 'bg-[#033f30]/80 border-amber-500/40 text-amber-200 shadow-[0_4px_10px_rgba(3,63,48,0.3)]' },
                                    { label: 'ساعة', val: timeLeft.h, bg: 'bg-[#013427]/70 border-amber-500/20 text-yellow-100/90' },
                                    { label: 'دقيقة', val: timeLeft.m, bg: 'bg-[#013427]/70 border-amber-500/20 text-yellow-100/90' },
                                    { label: 'ثانية', val: timeLeft.s, bg: 'bg-[#01251c]/60 border-amber-500/10 text-amber-400/80' }
                                ].map((unit, i) => (
                                    <div key={`ramadan-andalusian-${i}`} className={`flex flex-col items-center py-2.5 rounded-xl border ${unit.bg} shadow-md relative overflow-hidden backdrop-blur-sm group/unit`}>
                                        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-amber-400/20 to-transparent" />
                                        <span className="text-xl sm:text-2xl font-black font-mono tracking-tight text-amber-200">
                                            {formatNumber(unit.val.toString().padStart(2, '0'))}
                                        </span>
                                        <span className="text-[9px] text-amber-300/70 font-black font-amiri mt-0.5">{unit.label}</span>
                                    </div>
                                ))}
                            </div>

                            {/* Luxury Progress Bar */}
                            <div className="w-full mt-1.5">
                                <div className="flex justify-between text-[8px] text-amber-400/80 font-bold mb-1 font-amiri px-1">
                                    <span>اللهم بلغنا رمضان وبارك لنا فيه</span>
                                    <span>{formatNumber(Math.round(progress))}%</span>
                                </div>
                                <div className="w-full h-2 bg-[#01251c] rounded-full overflow-hidden p-[1px] border border-amber-500/30 shadow-inner">
                                    <motion.div 
                                        initial={{ width: 0 }} 
                                        animate={{ width: `${progress}%` }} 
                                        className="h-full bg-gradient-to-r from-amber-600 via-amber-400 to-yellow-200 rounded-full shadow-[0_0_8px_rgba(245,158,11,0.5)]" 
                                    />
                                </div>
                            </div>
                         </div>
                    </div>
                );
            case 'calligraphy':
                return (
                    <div className="relative z-10 flex flex-col items-center gap-4 select-none w-full h-full justify-between p-1">
                        <RamadanFluidBackground shape="calligraphy" />
                        
                        {/* Traditional Islamic Borders */}
                        <div className="absolute inset-0.5 border border-amber-700/10 dark:border-amber-500/10 rounded-[2.1rem] pointer-events-none" />
                        <div className="absolute inset-2 border-t border-b border-amber-700/5 dark:border-amber-500/5 pointer-events-none" />

                        {/* Top Verse Quote */}
                        <div className="flex flex-col items-center text-center mt-2 px-1">
                            <span className="text-amber-800/60 dark:text-amber-500/50 text-[11px] font-black leading-none mb-1 text-center font-serif">﷽</span>
                            <p className="font-amiri text-sm sm:text-base font-black text-amber-900 dark:text-amber-200 tracking-wide leading-relaxed max-w-[280px]">
                                "شَهْرُ رَمَضَانَ الَّذِي أُنْزِلَ فِيهِ الْقُرْآنُ"
                            </p>
                            <span className="text-[8px] text-amber-700/50 dark:text-amber-500/40 font-bold mt-1 tracking-widest uppercase">البقرة • ١٨٥</span>
                        </div>

                        {/* Traditional Stacked Counters */}
                        <div className="grid grid-cols-4 gap-2 w-full px-2" dir="ltr">
                            {[
                                { label: 'يوم', val: timeLeft.d, color: 'text-amber-800 dark:text-amber-200 border-amber-800/20 dark:border-amber-500/20 bg-amber-50/50 dark:bg-amber-950/20' },
                                { label: 'ساعة', val: timeLeft.h, color: 'text-amber-900/90 dark:text-amber-200/90 border-amber-800/10 dark:border-amber-500/15 bg-amber-50/20 dark:bg-amber-950/10' },
                                { label: 'دقيقة', val: timeLeft.m, color: 'text-amber-900/90 dark:text-amber-200/90 border-amber-800/10 dark:border-amber-500/15 bg-amber-50/20 dark:bg-amber-950/10' },
                                { label: 'ثانية', val: timeLeft.s, color: 'text-amber-800/70 dark:text-amber-200/70 border-amber-800/10 dark:border-amber-500/10 bg-amber-50/10 dark:bg-amber-950/5' }
                            ].map((unit, i) => (
                                <div key={`ramadan-calligraphy-${i}`} className={`flex flex-col items-center py-2.5 rounded-full border ${unit.color} shadow-sm backdrop-blur-sm relative group/unit`}>
                                    <span className="text-xl sm:text-2xl font-black font-mono tracking-tight text-amber-900 dark:text-amber-300">
                                        {formatNumber(unit.val.toString().padStart(2, '0'))}
                                    </span>
                                    <span className="text-[9px] text-amber-800/70 dark:text-amber-400/60 font-black font-amiri mt-0.5">{unit.label}</span>
                                </div>
                            ))}
                        </div>

                        {/* Simple vintage line progress bar */}
                        <div className="w-full px-4 mb-2">
                            <div className="w-full h-1 bg-amber-900/10 dark:bg-amber-500/10 rounded-full overflow-hidden relative">
                                <motion.div 
                                    initial={{ width: 0 }} 
                                    animate={{ width: `${progress}%` }} 
                                    className="h-full bg-amber-700 dark:bg-amber-500 rounded-full" 
                                />
                            </div>
                            <div className="flex justify-center text-[9px] text-amber-800/50 dark:text-amber-500/40 font-black font-amiri mt-1.5">
                                <span>أهلاً بشهر الصومِ والخيرِ والبركةِ</span>
                            </div>
                        </div>
                    </div>
                );
            case 'classic':
            default:
                return (
                    <div className="relative z-10 flex flex-col items-center gap-5 select-none h-full justify-between">
                        <RamadanFluidBackground shape="classic" />
                        
                        {/* Header Row */}
                        <div className="flex items-center justify-between w-full">
                            <div className="flex items-center gap-3 flex-row-reverse w-full justify-between">
                                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500/20 to-purple-500/10 border border-indigo-500/20 flex items-center justify-center shadow-md group-hover:scale-105 transition-all duration-500 relative overflow-hidden shrink-0">
                                    <div className="absolute inset-0 bg-amber-400/5 animate-pulse" />
                                    <Moon className="w-6 h-6 text-indigo-400 drop-shadow-[0_0_8px_rgba(129,140,248,0.4)]" />
                                </div>
                                <div className="text-right">
                                    <h3 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-900 to-amber-700 dark:from-white dark:to-amber-200 font-amiri leading-none mb-1.5 flex items-center gap-2 justify-end">
                                        <span>رمضان المبارك {formatNumber(1448)} هـ</span>
                                    </h3>
                                    <p className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold tracking-widest uppercase opacity-85 flex items-center gap-1 justify-end">
                                        <span>اللهم بارك لنا وبلغنا باليمن والإيمان</span>
                                        <Sparkles className="w-2.5 h-2.5 text-amber-400 animate-pulse" />
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Bento Counters Grid */}
                        <div className="grid grid-cols-4 gap-2 w-full" dir="ltr">
                            {[
                                { label: 'يوم', val: timeLeft.d, color: 'text-amber-500 dark:text-amber-400 bg-amber-500/5 border-amber-500/10 dark:border-amber-500/20' },
                                { label: 'ساعة', val: timeLeft.h, color: 'text-indigo-600 dark:text-indigo-200 bg-indigo-500/5 border-indigo-500/10 dark:border-white/10' },
                                { label: 'دقيقة', val: timeLeft.m, color: 'text-indigo-600 dark:text-indigo-200 bg-indigo-500/5 border-indigo-500/10 dark:border-white/10' },
                                { label: 'ثانية', val: timeLeft.s, color: 'text-indigo-500/80 dark:text-zinc-400 bg-zinc-500/5 border-zinc-500/10 dark:border-white/10' }
                            ].map((unit, i) => (
                                <div key={`ramadan-unit-${i}`} className={`flex flex-col items-center py-2 rounded-xl border ${unit.color} shadow-sm relative overflow-hidden backdrop-blur-sm group/unit`}>
                                    <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/15 to-transparent" />
                                    <motion.span 
                                        className="text-xl sm:text-2xl font-black font-mono transition-colors"
                                        animate={{ scale: [1, 1.05, 1] }}
                                        transition={{ duration: 2, repeat: Infinity, delay: i * 0.4 }}
                                    >
                                        {formatNumber(unit.val.toString().padStart(2, '0'))}
                                    </motion.span>
                                    <span className="text-[9px] font-black tracking-widest mt-0.5 uppercase opacity-75">{unit.label}</span>
                                </div>
                            ))}
                        </div>

                        {/* Interactive Celestial Progress Bar */}
                        <div className="w-full mt-1 flex flex-col gap-1.5">
                            <div className="flex justify-between items-center text-[9px] text-zinc-500 dark:text-zinc-400 font-bold font-amiri px-0.5">
                                <span className="flex items-center gap-1"><Clock className="w-2.5 h-2.5" /> مسير الأيام</span>
                                <span>{formatNumber(Math.round(progress))}%</span>
                            </div>
                            <div className="w-full h-2.5 bg-indigo-950/10 dark:bg-black/30 rounded-full overflow-hidden border border-zinc-200 dark:border-white/5 p-0.5 shadow-inner relative">
                                <motion.div 
                                    initial={{ width: 0 }}
                                    animate={{ width: `${progress}%` }}
                                    className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-amber-400 rounded-full shadow-[0_0_12px_rgba(139,92,246,0.4)] relative"
                                >
                                    {/* Shining Star/Crescent indicator at the end of progress! */}
                                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full border border-amber-400 flex items-center justify-center -mr-1.5 shadow-[0_0_8px_#fff]">
                                        <Sparkles className="w-2.5 h-2.5 text-amber-500 animate-spin" />
                                    </div>
                                </motion.div>
                            </div>
                        </div>

                        {/* Footer Blessing badge */}
                        <div className="flex items-center justify-center gap-1.5 py-1 px-4 rounded-full bg-amber-500/10 border border-amber-500/10 shadow-sm mt-1">
                            <Sparkles className="w-3 h-3 text-amber-500 animate-pulse" />
                            <span className="font-amiri text-xs font-black text-amber-800 dark:text-amber-200">يا ربّ بلّغنا شهر الصيام لا فاقدين ولا مفقودين</span>
                        </div>
                    </div>
                );
        }
    };

    return (
        <GlassCard settings={settings} className="p-8">
            <div className="w-full h-full">
                {renderActiveShape()}
            </div>
        </GlassCard>
    );
};

const HomeTab: React.FC<HomeTabProps> = ({ settings, setSettings, profile, setProfile, onNavigate, setIsTabBarVisible, onOpenPrayerTimes, onOpenProfile, onOpenSearch }) => {
    const t = useTranslation();
    const isEnglish = settings.language === 'en';
    const formatNumber = useNumberFormatter(settings);
    const [view, setView] = useState<'overview' | 'asmaul_husna' | 'quran_radio' | 'settings' | 'sunnah_guide' | 'about' | 'calendar' | 'qibla' | 'prophets' | 'hadith_search' | 'istikhara' | 'tafsir' | 'tafsir_books' | 'arab_chronicles'>('overview');
    const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
    const [hadithSearchPreQuery, setHadithSearchPreQuery] = useState('');
    const [prayerTimes, setPrayerTimes] = useState<PrayerTimes | null>(null);
    const [rawQuranData] = useLocalStorage<QuranUserData>('quranUserData_v3', { 
        khatmah: { active: false, startDate: null, lastRead: null, targetDays: 30, history: [] }, 
        highlights: {}, notes: {}, bookmarks: [], history: [], 
        stats: { totalReadingMinutes: 0, totalListeningMinutes: 0, surahsCompleted: 0, ayahsRead: 0 } 
    });
    const quranData = useMemo(() => {
        return {
            khatmah: { active: false, startDate: null, lastRead: null, targetDays: 30, history: [], ...(rawQuranData?.khatmah || {}) },
            highlights: rawQuranData?.highlights || {},
            notes: rawQuranData?.notes || {},
            bookmarks: rawQuranData?.bookmarks || [],
            history: rawQuranData?.history || [],
            stats: { totalReadingMinutes: 0, totalListeningMinutes: 0, surahsCompleted: 0, ayahsRead: 0, ...(rawQuranData?.stats || {}) }
        };
    }, [rawQuranData]);
    const [surahName, setSurahName] = useState<string>('');
    const [currentTime, setCurrentTime] = useState(new Date());
    const [locationName, setLocationName] = useState<string>('جاري التحديد...');
    const [randomHadith] = useState(() => HADITHS[Math.floor(Math.random() * HADITHS.length)]);
    const [isEditingWidgets, setIsEditingWidgets] = useState(false);
    const [activeCustomizerId, setActiveCustomizerId] = useState<string | null>(null);
    const [activeDuoTab, setActiveDuoTab] = useState<'mosque' | 'ramadan'>('mosque');
    const [tabToastMessage, setTabToastMessage] = useState<string | null>(null);
    const showToast = (msg: string) => {
        setTabToastMessage(msg);
        setTimeout(() => setTabToastMessage(null), 3000);
    };

    // Unified widget shape fallbacks matching the active global widget style
    const activeDuaShape: string = settings.globalWidgetStyle === 'neon' ? 'neon' : (settings.globalWidgetStyle === 'minimalist' ? 'minimal' : 'liquid_glass');
    const activeSectionsShape: string = settings.globalWidgetStyle === 'neon' ? 'neon' : (settings.globalWidgetStyle === 'minimalist' ? 'minimal' : 'liquid_glass');

    const allDuas = useMemo(() => {
        return DUAS_DATA.flatMap(cat => cat.duas.map(d => ({ ...d, categoryTitle: cat.TITLE })));
    }, []);

    const [currentDuaIndex, setCurrentDuaIndex] = useState(() => {
        return Math.floor(Math.random() * allDuas.length);
    });

    const handleNextDua = (e?: React.MouseEvent) => {
        if (e) e.stopPropagation();
        setCurrentDuaIndex(prev => (prev + 1) % allDuas.length);
        if ('vibrate' in navigator) navigator.vibrate(8);
    };

    const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
    const [tasbihCount, setTasbihCount] = useState<number>(0);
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

    useEffect(() => {
        const handleSetHomeView = (e: Event) => {
            const customEvent = e as CustomEvent;
            if (customEvent.detail && typeof customEvent.detail === 'string') {
                setView(customEvent.detail as any);
            }
        };
        window.addEventListener('set-home-view', handleSetHomeView);
        return () => {
            window.removeEventListener('set-home-view', handleSetHomeView);
        };
    }, []);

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
        let geoTimeout: NodeJS.Timeout | null = null;
        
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

        // 1. Load instantly from cache if available to prevent any layout shift or delay
        const cachedLat = localStorage.getItem('cached_latitude');
        const cachedLon = localStorage.getItem('cached_longitude');
        const cachedLocName = localStorage.getItem('cached_location_name');
        
        if (cachedLat && cachedLon) {
            const lat = parseFloat(cachedLat);
            const lon = parseFloat(cachedLon);
            if (cachedLocName) setLocationName(cachedLocName);
            loadWithCoords(lat, lon, true);
        } else {
            // Load Riyadh defaults instantly so page loads immediately without hanging for GPS
            setLocationName('الرياض، السعودية');
            loadWithCoords(24.7136, 46.6753, true); // Treat default as cached so it doesn't trigger API proxy call
        }

        // 2. Fetch fresh GPS coordinates AFTER the application has fully loaded (delayed by 4 seconds)
        geoTimeout = setTimeout(() => {
            if (!active) return;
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
                        // If GPS failed and we don't have cached data, we already have Riyadh defaults loaded
                    },
                    { enableHighAccuracy: false, timeout: 8000, maximumAge: 3600000 }
                );
            }
        }, 4000); // 4 seconds delay ensures page transitions and resource loading are 100% complete

        return () => {
            active = false;
            if (geoTimeout) clearTimeout(geoTimeout);
        };
    }, [settings.prayerMethod]);

    useEffect(() => {
        const lastReadSurah = quranData?.khatmah?.lastRead?.surah;
        if (lastReadSurah) {
            getSurahList().then(list => {
                const s = list.find(x => x.number === lastReadSurah);
                if (s) setSurahName(s.name);
            });
        }
    }, [quranData?.khatmah]);

    const widgetOrder = useMemo(() => {
        const defaultOrder = ['prayer', 'hadith', 'dua', 'audio_radio', 'audio_tafsir', 'spiritual', 'practical', 'knowledge', 'ramadan', 'mosque', 'istikhara', 'hadith_search_bar'];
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
                isEditingWidgets={isEditingWidgets}
                setIsEditingWidgets={setIsEditingWidgets}
                size={size}
                styleTheme={styleTheme}
            />
        ),
        hadith: (size, styleTheme) => {
            const index = currentTime.getDate() % HADITHS.length;
            const hadithItem = HADITHS[index];
            const activeShape: string = settings.globalWidgetStyle === 'neon' ? 'neon' : (settings.globalWidgetStyle === 'minimalist' ? 'minimal' : 'liquid_glass');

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
                        // Custom styling depending on activeShape
                        const containerClasses = "flex flex-col relative z-10 gap-5 p-7 h-full justify-between";
                        
                        let badgeText = "SPIRITUAL v2.0";
                        let titleText = "حديث اليوم";
                        let subtitleText = "قبس من النبوة";
                        
                        if (activeShape === 'classic') {
                            badgeText = "الهدي النبوي";
                            titleText = "الباب الإيماني";
                            subtitleText = "حديث شريف صحيح";
                        } else if (activeShape === 'modern') {
                            badgeText = "DAILY HADITH";
                            titleText = "حديث اليوم";
                            subtitleText = "Prophetic Guidance";
                        } else if (activeShape === 'minimal') {
                            badgeText = "قبس";
                        } else if (activeShape === 'neon') {
                            badgeText = "NEON SPIRIT ⚡";
                        } else if (activeShape === 'liquid_glass') {
                            badgeText = "FLOWING LIGHT ✦";
                        }

                        return (
                            <div className={containerClasses}>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-all ${
                                            activeShape === 'classic' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 shadow-[0_0_10px_rgba(245,158,11,0.1)]' :
                                            activeShape === 'modern' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/15' :
                                            activeShape === 'minimal' ? 'bg-transparent text-[var(--card-text)] border border-[var(--card-border)]' :
                                            activeShape === 'neon' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.3)]' :
                                            'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                                        }`}>
                                            <Quote size={20} className={activeShape === 'neon' ? 'animate-pulse' : ''} />
                                        </div>
                                        <div className="flex flex-col">
                                            <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${
                                                activeShape === 'classic' ? 'text-amber-400/80' :
                                                activeShape === 'neon' ? 'text-emerald-400' :
                                                'text-[var(--card-text-muted)]'
                                            }`}>{titleText}</span>
                                            <span className="text-xs font-bold text-[var(--card-text-muted)] font-amiri">{subtitleText}</span>
                                        </div>
                                    </div>
                                    <div className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${
                                        activeShape === 'classic' ? 'bg-amber-950/30 border border-amber-500/20 text-amber-400' :
                                        activeShape === 'modern' ? 'bg-indigo-950/30 border border-indigo-500/20 text-indigo-400' :
                                        activeShape === 'minimal' ? 'bg-transparent border border-[var(--card-border)] text-[var(--card-text-muted)]' :
                                        activeShape === 'neon' ? 'bg-emerald-950/40 border border-emerald-500/40 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.2)]' :
                                        'bg-purple-950/30 border border-purple-500/20 text-purple-400'
                                    }`}>
                                        {badgeText}
                                    </div>
                                </div>
                                <p className={`text-lg text-right font-bold font-amiri leading-relaxed line-clamp-3 group-hover/hadith:line-clamp-none transition-all duration-700 ${
                                    activeShape === 'classic' ? 'text-amber-100/90' :
                                    activeShape === 'neon' ? 'text-emerald-500/90 dark:text-emerald-200/90 drop-shadow-[0_0_8px_rgba(16,185,129,0.2)] font-black' :
                                    'text-[var(--card-text)]'
                                }`}>
                                    "{hadithItem.arabic}"
                                </p>
                                <div className="flex items-center justify-between mt-2 pt-4 border-t border-[var(--card-border)] opacity-60 group-hover/hadith:opacity-100 transition-all">
                                    <span className="text-xs font-black text-[var(--card-text-muted)] italic font-amiri">{hadithItem.source}</span>
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); handleShare(); }}
                                        className={`flex items-center gap-2 text-[10px] font-black uppercase group/btn border px-3 py-1 rounded-xl transition-all ${
                                            activeShape === 'classic' ? 'border-amber-500/20 bg-amber-500/5 hover:bg-amber-500/10 text-amber-400' :
                                            activeShape === 'modern' ? 'border-indigo-500/20 bg-indigo-500/5 hover:bg-indigo-500/10 text-indigo-400' :
                                            activeShape === 'minimal' ? 'border-zinc-700 hover:border-zinc-500 text-[var(--card-text)]' :
                                            activeShape === 'neon' ? 'border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.15)]' :
                                            'border-purple-500/20 bg-purple-500/5 hover:bg-purple-500/10 text-purple-400'
                                        }`}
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
                <div className="w-full h-full relative">
                    <GlassCard 
                        settings={settings} 
                        className="group/hadith w-full h-full flex flex-col justify-center relative overflow-hidden"
                    >
                        <HadithLiquidBackground settings={settings} />
                        <div className="relative z-10 w-full h-full">
                            {renderHadith()}
                        </div>
                    </GlassCard>
                </div>
            );
        },
        dua: (size, styleTheme) => {
            const duaItem = allDuas[currentDuaIndex % allDuas.length];
            const activeShape: string = settings.globalWidgetStyle === 'neon' ? 'neon' : (settings.globalWidgetStyle === 'minimalist' ? 'minimal' : 'liquid_glass');

            const renderDua = () => {
                switch(size) {
                    case '1x1':
                        return (
                            <div onClick={handleNextDua} className="flex flex-col items-center justify-center h-full w-full p-2 text-center relative bg-transparent active:scale-95 transition-transform cursor-pointer">
                                <span className="text-lg font-bold font-amiri text-amber-500 mb-0.5">🤲</span>
                                <p className="text-[8px] font-bold font-amiri text-[var(--card-text)] line-clamp-2 leading-relaxed px-0.5">
                                    {duaItem.ARABIC_TEXT}
                                </p>
                            </div>
                        );
                    case '2x1':
                        return (
                            <div onClick={handleNextDua} className="flex items-center justify-between w-full h-full px-4 py-2 gap-2 active:scale-[0.98] transition-transform cursor-pointer">
                                <p className="text-[11px] font-bold font-amiri text-[var(--card-text)] text-right line-clamp-1 flex-1 leading-normal">
                                    {duaItem.ARABIC_TEXT}
                                </p>
                                <span className="text-[8px] font-black text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded-md shrink-0">دعاء ↻</span>
                            </div>
                        );
                    case '1x2':
                        return (
                            <div className="flex flex-col justify-between h-full w-full p-3 text-center bg-transparent">
                                <span className="text-xs font-black text-[var(--card-text-muted)] border-b border-[var(--card-border)] pb-1 block">مناجاة</span>
                                <p className="text-[11px] font-bold font-amiri text-[var(--card-text)] leading-relaxed line-clamp-4 my-2">
                                    {duaItem.ARABIC_TEXT}
                                </p>
                                <button 
                                    onClick={handleNextDua}
                                    className="text-[9px] font-black text-amber-400 hover:text-amber-300 mt-1 flex items-center justify-center gap-1 font-amiri w-full"
                                >
                                    <RefreshCw size={9} className="animate-spin-slow" />
                                    دعاء آخر
                                </button>
                            </div>
                        );
                    case '2x2':
                        return (
                            <div className="flex flex-col justify-between h-full w-full p-4 text-right bg-transparent">
                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-black text-amber-400 uppercase">{duaItem.categoryTitle || 'دعاء مأثور'}</span>
                                    <Heart size={12} className="text-rose-500 animate-pulse" />
                                </div>
                                <p className="text-xs font-bold font-amiri text-[var(--card-text)] leading-relaxed line-clamp-3 my-2">
                                    {duaItem.ARABIC_TEXT}
                                </p>
                                <div className="flex items-center justify-between border-t border-[var(--card-border)] pt-2 mt-1">
                                    <button 
                                        onClick={handleNextDua}
                                        className="flex items-center gap-1 text-[9px] text-amber-400 font-black hover:text-amber-300 font-amiri font-bold"
                                    >
                                        <RefreshCw size={9} />
                                        دعاء آخر
                                    </button>
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(duaItem.ARABIC_TEXT); showToast('تم نسخ الدعاء بنجاح 📋'); }}
                                        className="p-1 rounded-lg bg-[var(--card-bg)] hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all text-[var(--theme-accent)]"
                                    >
                                        <Copy size={11} />
                                    </button>
                                </div>
                            </div>
                        );
                    case '4x1':
                        return (
                            <div className="flex items-center justify-between w-full h-full px-5 py-3 gap-6">
                                <div className="flex items-center gap-2 border-l border-[var(--card-border)] pl-3 shrink-0">
                                    <span className="text-lg">🤲</span>
                                    <span className="text-[10px] font-black font-amiri text-[var(--card-text-muted)]">دعاء مأثور</span>
                                </div>
                                <p className="text-xs font-bold font-amiri text-[var(--card-text)] text-right line-clamp-1 flex-1 leading-none">
                                    "{duaItem.ARABIC_TEXT}"
                                </p>
                                <button 
                                    onClick={handleNextDua}
                                    className="p-1.5 rounded-xl bg-amber-500/15 text-amber-400 hover:bg-amber-500/20 transition-all text-[9px] font-black font-amiri shrink-0 flex items-center gap-1"
                                >
                                    <RefreshCw size={10} />
                                    آخر
                                </button>
                            </div>
                        );
                    default: {
                        const containerClasses = "flex flex-col relative z-10 gap-5 p-7 h-full justify-between";
                        
                        let badgeText = "DUA v2.0";
                        let titleText = "الدعاء المستجاب";
                        let subtitleText = "من جوامع الكلم والذكر";
                        
                        if (activeShape === 'classic') {
                            badgeText = "الدعاء المأثور ⚜️";
                            titleText = "باب الدعاء والذكر";
                            subtitleText = "أدعية صحيحة نافعة";
                        } else if (activeShape === 'modern') {
                            badgeText = "DAILY DUA";
                            titleText = "دعاء المستحب";
                            subtitleText = "Supplications & Azkar";
                        } else if (activeShape === 'minimal') {
                            badgeText = "مناجاة";
                        } else if (activeShape === 'neon') {
                            badgeText = "NEON DUA ⚡";
                        } else if (activeShape === 'liquid_glass') {
                            badgeText = "FLOWING DUA ✦";
                        } else if (activeShape === 'andalusian') {
                            badgeText = "النفحة الأندلسية الملكية ⚜";
                            titleText = "دعاء مستجاب ومأثور";
                            subtitleText = "مخطوطة دعوية أندلسية فريدة";
                        }

                        return (
                            <div className={containerClasses}>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-all ${
                                            activeShape === 'classic' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 shadow-[0_0_10px_rgba(245,158,11,0.1)]' :
                                            activeShape === 'modern' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/15' :
                                            activeShape === 'minimal' ? 'bg-transparent text-[var(--card-text)] border border-[var(--card-border)]' :
                                            activeShape === 'neon' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.3)]' :
                                            activeShape === 'andalusian' ? 'bg-emerald-500/25 text-amber-300 border-2 border-amber-500/40 shadow-[0_0_15px_rgba(245,158,11,0.25)]' :
                                            'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                                        }`}>
                                            <span className="text-xl">🤲</span>
                                        </div>
                                        <div className="flex flex-col text-right">
                                            <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${
                                                activeShape === 'classic' || activeShape === 'andalusian' ? 'text-amber-400/80 font-amiri text-xs' :
                                                activeShape === 'neon' ? 'text-cyan-400' :
                                                'text-[var(--card-text-muted)]'
                                            }`}>{titleText}</span>
                                            <span className="text-xs font-bold text-[var(--card-text-muted)] font-amiri">{subtitleText}</span>
                                        </div>
                                    </div>
                                    <div className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${
                                        activeShape === 'classic' ? 'bg-amber-950/30 border border-amber-500/20 text-amber-400' :
                                        activeShape === 'modern' ? 'bg-indigo-950/30 border border-indigo-500/20 text-indigo-400' :
                                        activeShape === 'minimal' ? 'bg-transparent border border-[var(--card-border)] text-[var(--card-text-muted)]' :
                                        activeShape === 'neon' ? 'bg-cyan-950/40 border border-cyan-500/40 text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.2)]' :
                                        activeShape === 'andalusian' ? 'bg-[#022c22] border border-amber-500/35 text-amber-200' :
                                        'bg-purple-950/30 border border-purple-500/20 text-purple-400'
                                    }`}>
                                        {badgeText}
                                    </div>
                                </div>
                                <p className={`text-xl text-right font-bold font-amiri leading-relaxed line-clamp-3 group-hover/dua:line-clamp-none transition-all duration-700 ${
                                    activeShape === 'classic' ? 'text-amber-100/90' :
                                    activeShape === 'neon' ? 'text-cyan-300/90 drop-shadow-[0_0_8px_rgba(6,182,212,0.2)] font-black' :
                                    activeShape === 'andalusian' ? 'text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300 font-black' :
                                    'text-[var(--card-text)]'
                                }`}>
                                    "{duaItem.ARABIC_TEXT}"
                                </p>
                                <div className="flex items-center justify-between mt-2 pt-4 border-t border-[var(--card-border)] opacity-80 group-hover/dua:opacity-100 transition-all">
                                    <span className="text-xs font-black text-[var(--card-text-muted)] italic font-amiri">
                                        {duaItem.TRANSLATED_TEXT || 'دعاء مبارك'}
                                    </span>
                                    <div className="flex gap-2">
                                        <button 
                                            onClick={handleNextDua}
                                            className={`flex items-center gap-1.5 text-[9px] font-black uppercase group/btn border px-3 py-1.5 rounded-xl transition-all ${
                                                activeShape === 'classic' ? 'border-amber-500/20 bg-amber-500/5 hover:bg-amber-500/10 text-amber-400' :
                                                activeShape === 'modern' ? 'border-indigo-500/20 bg-indigo-500/5 hover:bg-indigo-500/10 text-indigo-400' :
                                                activeShape === 'minimal' ? 'border-zinc-700 hover:border-zinc-500 text-[var(--card-text)]' :
                                                activeShape === 'neon' ? 'border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.15)]' :
                                                activeShape === 'andalusian' ? 'border-amber-500/35 bg-[#033f30] hover:bg-[#044c3a] text-amber-200 shadow-[0_0_10px_rgba(245,158,11,0.15)]' :
                                                'border-purple-500/20 bg-purple-500/5 hover:bg-purple-500/10 text-purple-400'
                                            }`}
                                        >
                                            <RefreshCw size={11} className="animate-spin-slow shrink-0" />
                                            الدعاء التالي
                                        </button>
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(duaItem.ARABIC_TEXT); showToast('تم نسخ الدعاء! 📋'); }}
                                            className={`p-1.5 rounded-xl border transition-all ${
                                                activeShape === 'classic' ? 'border-amber-500/20 bg-amber-500/5 hover:bg-amber-500/10 text-amber-400' :
                                                activeShape === 'andalusian' ? 'border-amber-500/30 bg-[#022c22] text-amber-300 hover:bg-[#033f30]' :
                                                'border-[var(--card-border)] hover:bg-[var(--card-text-muted)]/5 text-[var(--card-text-muted)]'
                                            }`}
                                        >
                                            <Copy size={11} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    }
                }
            };

            return (
                <div className="w-full h-full relative animate-fade-in">
                    <GlassCard 
                        settings={settings} 
                        className="group/dua w-full h-full flex flex-col justify-center relative overflow-hidden"
                    >
                        <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
                            <motion.div
                                animate={{
                                    x: [0, 20, -20, 0],
                                    y: [0, -20, 20, 0],
                                    scale: [1, 1.2, 0.8, 1],
                                }}
                                transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
                                className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-cyan-500/10 blur-[30px]"
                            />
                            <motion.div
                                animate={{
                                    x: [0, -20, 20, 0],
                                    y: [0, 20, -20, 0],
                                    scale: [1.1, 0.9, 1.1],
                                }}
                                transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
                                className="absolute -bottom-12 -left-12 w-48 h-48 rounded-full bg-amber-500/10 blur-[30px]"
                            />
                        </div>
                        <div className="relative z-10 w-full h-full">
                            {renderDua()}
                        </div>
                    </GlassCard>
                </div>
            );
        },
        spiritual: (size, styleTheme) => {
            const lastReadSurah = quranData?.khatmah?.lastRead?.surah;
            const currentKhatmahPage = lastReadSurah ? (SURAH_START_PAGES[lastReadSurah] || 1) : 1;
            const khatmahProgress = Math.round((currentKhatmahPage / 604) * 100);
            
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
                        return <RamadanCountdown1x1 settings={settings} />;
                    case '2x1':
                    case '4x1':
                        return <RamadanCountdownLandscape settings={settings} />;
                    case '1x2':
                        return <RamadanCountdown1x2 settings={settings} />;
                    default: {
                        return (
                            <div className="w-full h-full">
                                <RamadanCountdown settings={settings} setSettings={setSettings} styleTheme={styleTheme} />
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
                            {/* Fluid Liquid Flowing Gradients - Removed colored overlays */}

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
            if (size !== '1x1' && size !== '2x1' && size !== '4x1') {
                return (
                    <div className="w-full h-full select-none">
                        <GlassCard 
                            settings={settings}
                            styleTheme={styleTheme}
                            className="w-full h-full flex flex-col justify-between"
                        >
                            <NearestMosqueWidget settings={settings} handleNearestMosque={handleNearestMosque} />
                        </GlassCard>
                    </div>
                );
            }
            const renderContent = () => {
                switch(size) {
                    case '1x1':
                        return (
                            <div onClick={handleNearestMosque} className="flex flex-col items-center justify-center h-full w-full p-2 text-center select-none active:scale-95 transition-transform bg-transparent">
                                <MapPin className="w-5 h-5 text-emerald-400 mb-1" />
                                <span className="text-[9px] font-black font-amiri text-[var(--card-text)]">{isEnglish ? "Mosque" : "المسجد"}</span>
                            </div>
                        );
                    case '2x1':
                    case '4x1':
                    default:
                        return (
                            <div onClick={handleNearestMosque} className="flex items-center justify-between w-full h-full px-5 py-3 gap-3">
                                <span className="text-[9px] font-black text-emerald-400 bg-emerald-500/15 border border-emerald-500/10 rounded-full px-3 py-1 font-mono">{isEnglish ? "Geosearch" : "بحث جغرافي"}</span>
                                <div className="flex items-center gap-2 pr-1">
                                    <span className="text-xs font-black text-[var(--card-text)] leading-none">{isEnglish ? "Nearest Mosque" : "أقرب مسجد لك"}</span>
                                    <MapPin className="w-4 h-4 text-emerald-400 animate-pulse" />
                                </div>
                            </div>
                        );
                }
            };
            return (
                <div className="w-full h-full select-none">
                    <GlassCard 
                        settings={settings}
                        styleTheme={styleTheme}
                        className="w-full h-full flex flex-col justify-between"
                    >
                        {/* Fluid Liquid Flowing Gradients - Emerald & Sky theme for Mosque */}
                        {(!styleTheme || styleTheme === 'glass' || styleTheme === 'default') && !settings.reducedMotion && (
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
                                    className="absolute -right-12 -top-12 w-44 h-44 bg-gradient-to-br from-emerald-500/20 via-teal-500/10 to-cyan-500/5 blur-[20px] pointer-events-none -z-10"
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
                                    className="absolute -left-12 -bottom-12 w-44 h-44 bg-gradient-to-br from-sky-500/15 via-emerald-500/10 to-teal-500/5 blur-[20px] pointer-events-none -z-10"
                                />
                            </>
                        )}

                        {/* Specular highlights */}
                        <div className="absolute top-0 inset-x-8 h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none" />
                        
                        <div className="relative z-10 w-full h-full flex flex-col justify-between">
                            {renderContent()}
                        </div>
                    </GlassCard>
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
                    case '4x1':
                        return (
                            <form onSubmit={triggerSearch} onClick={() => setView('hadith_search')} className="flex items-center justify-between w-full h-full px-4 py-2 select-none active:scale-95 transition-transform cursor-pointer bg-transparent" dir="rtl">
                                <div className="flex items-center gap-3 w-full">
                                    <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
                                        <Search size={16} />
                                    </div>
                                    <div className="text-right flex-1">
                                        <h4 className="text-xs font-black text-[var(--card-text)] font-sans leading-none">البحث في السنة النبوية</h4>
                                        <p className="text-[9px] text-[var(--card-text-muted)] font-bold mt-1">الدرر السنية والموسوعات المعتمدة</p>
                                    </div>
                                    <ChevronLeft size={16} className="text-[var(--card-text-muted)]" />
                                </div>
                            </form>
                        );
                    case '1x2':
                        return (
                            <div onClick={() => setView('hadith_search')} className="flex flex-col justify-between h-full w-full p-3 text-center select-none active:scale-95 transition-transform cursor-pointer bg-transparent" dir="rtl">
                                <span className="text-[9px] font-black text-[var(--card-text-muted)] tracking-widest uppercase">التحقق العلمي</span>
                                <div className="flex flex-col items-center gap-1.5 my-2">
                                    <Search className="w-7 h-7 text-amber-400 animate-pulse" />
                                    <h4 className="text-xs font-black text-[var(--card-text)] font-amiri leading-normal">تخريج الأحاديث النبوية</h4>
                                </div>
                                <span className="text-[8px] font-black text-amber-400/85">ابحث الآن ➔</span>
                            </div>
                        );
                    default: { // '2x2', '4x2', '4x4'
                        return (
                            <div className="w-full h-full p-5 text-right relative overflow-hidden flex flex-col justify-between select-none" dir="rtl">
                                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] opacity-[0.015] pointer-events-none" />
                                
                                <div className="flex items-center justify-between relative z-10 w-full mb-1">
                                    <span className="px-3 py-1 bg-amber-500/10 text-amber-400 text-[9px] font-black rounded-full border border-amber-500/10">موسوعة الحديث</span>
                                    <div className="flex items-center gap-2.5">
                                        <div className="text-right">
                                            <h4 className="text-md font-black font-amiri text-[var(--card-text)] leading-none">البحث في السنة</h4>
                                            <span className="text-[8px] opacity-40 font-black tracking-widest uppercase font-mono">HADITH ENCYCLOPEDIA</span>
                                        </div>
                                        <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                                            <Search size={16} />
                                        </div>
                                    </div>
                                </div>

                                <div className="my-2 space-y-1.5 text-right w-full z-10">
                                    <p className="text-xs text-[var(--card-text-muted)] font-bold leading-relaxed">ابحث في صحيح البخاري ومسلم وباقي كتب السنن بطريقة سريعة ومبسطة للتأكد من صحة الأحاديث.</p>
                                    
                                    <div className="flex gap-2 mt-2" onClick={(e) => e.stopPropagation()}>
                                        <input
                                            type="text"
                                            value={localQuery}
                                            onChange={(e) => setLocalQuery(e.target.value)}
                                            placeholder="اكتب كلمة من الحديث..."
                                            className="flex-1 px-3 py-2 text-xs rounded-xl bg-black/25 border border-[var(--card-border)] text-[var(--card-text)] focus:outline-none focus:border-amber-500/40 text-right font-bold"
                                            onKeyDown={(e) => e.key === 'Enter' && triggerSearch()}
                                        />
                                        <button
                                            onClick={() => triggerSearch()}
                                            className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-black text-xs font-black rounded-xl transition-all flex items-center justify-center gap-1"
                                        >
                                            <span>بحث</span>
                                        </button>
                                    </div>
                                </div>

                                <button
                                    onClick={() => setView('hadith_search')}
                                    className="w-full h-10 rounded-2xl bg-amber-500/10 hover:bg-amber-500/15 border border-amber-500/20 font-black text-[11px] text-amber-400 flex items-center justify-center gap-1.5 mt-2 transition-all"
                                >
                                    <span>افتح محرك بحث الحديث الكامل</span>
                                    <ChevronLeft size={14} />
                                </button>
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
    };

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
                    greeting={settings.language === 'en' ? 'Welcome' : 'مرحباً بك'}
                    onOpenProfile={onOpenProfile}
                    onOpenSearch={() => setView('hadith_search')}
                    isEditingWidgets={isEditingWidgets}
                    setIsEditingWidgets={setIsEditingWidgets}
                />

                {/* 1. Interactive Custom Widget Manager Ribbon (Visible during custom edit states) */}
                <AnimatePresence>
                    {isEditingWidgets && (
                        <motion.div
                            initial={{ opacity: 0, y: 15, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 15, scale: 0.95 }}
                            className="bg-zinc-900/90 backdrop-blur-xl border border-[var(--card-border)] rounded-3xl p-4 flex items-center justify-between gap-4 overflow-hidden shadow-2xl relative z-20"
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

                {/* 2. Prayer Times - Central Spiritual Status */}
                <div className="w-full flex flex-col gap-2.5">
                    <ElegantSectionHeader 
                        icon={<Clock className="w-4.5 h-4.5 text-emerald-400" />} 
                        title="مواقيت الصلاة" 
                        subtitle="Prayer Times" 
                        accentColor="#10b981"
                    />
                    {WIDGET_REGISTRY.prayer('default', settings.globalWidgetStyle || 'glass')}
                </div>

                {/* 3. App Sections - Completely Redesigned Premium Layout */}
                <div className="w-full flex flex-col gap-3">
                    <ElegantSectionHeader 
                        icon={<Layout className="w-4.5 h-4.5 text-indigo-400 animate-pulse" />} 
                        title="أقسام التطبيق ومكتبة الأدوات" 
                        subtitle="Application Sections" 
                        accentColor="#6366f1"
                    />

                    <div className="w-full relative">
                        <div className="w-full">
                            <GlassCard settings={settings} className="p-6 relative overflow-hidden flex flex-col gap-5 select-none text-right">
                                
                                {/* Geometric Background Grid Ornament (Luxurious Islamic Accent) */}
                                <div className="absolute inset-0 pointer-events-none z-0 opacity-[0.02] dark:opacity-[0.04] transition-all"
                                     style={{
                                         backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M30 0 L60 30 L30 60 L0 30 Z' fill='none' stroke='%23ffffff' stroke-width='1'/%3E%3Ccircle cx='30' cy='30' r='10' fill='none' stroke='%23ffffff' stroke-width='1'/%3E%3C/svg%3E")`,
                                         backgroundSize: '30px 30px'
                                     }}
                                />

                                {/* Siri Ambient Glow for Sections */}
                                {(settings.globalWidgetStyle || 'glass') === 'siri' && (
                                    <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-[32px] z-0 opacity-40">
                                        {!settings.reducedMotion && (
                                            <>
                                                <motion.div
                                                    animate={{ x: [-20, 20, -10, -20], y: [-20, 15, -25, -20], scale: [1, 1.25, 0.9, 1] }}
                                                    transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
                                                    className="absolute -right-6 -top-6 w-36 h-36 rounded-full bg-[#EA4335]/20 blur-[25px]"
                                                />
                                                <motion.div
                                                    animate={{ x: [20, -15, 15, 20], y: [15, -20, 20, 15], scale: [0.9, 1.2, 0.95, 0.9] }}
                                                    transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
                                                    className="absolute -left-8 -bottom-8 w-36 h-36 rounded-full bg-[#34A853]/15 blur-[25px]"
                                                />
                                                <motion.div
                                                    animate={{ x: [-25, 15, -15, -25], y: [20, -15, 15, 20], scale: [0.95, 1.15, 0.9, 0.95] }}
                                                    transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
                                                    className="absolute -right-8 -bottom-8 w-36 h-36 rounded-full bg-[#4285F4]/20 blur-[25px]"
                                                />
                                            </>
                                        )}
                                    </div>
                                )}

                                {/* Background Liquid Blobs for specific styles */}
                                {(settings.globalWidgetStyle || 'glass') === 'glass' && activeSectionsShape === 'liquid_glass' && (
                                    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                                        <motion.div 
                                            animate={{ 
                                                x: [0, 40, -30, 0], 
                                                y: [0, -30, 40, 0],
                                                borderRadius: [
                                                    "30% 70% 70% 30% / 30% 30% 70% 70%",
                                                    "50% 50% 20% 80% / 20% 80% 30% 70%",
                                                    "30% 70% 70% 30% / 30% 30% 70% 70%"
                                                ]
                                            }}
                                            transition={{ duration: 16, repeat: Infinity, ease: "linear" }}
                                            className="absolute -right-12 -top-12 w-52 h-52 bg-gradient-to-br from-emerald-500/25 via-teal-500/20 to-transparent blur-[40px]"
                                        />
                                        <motion.div 
                                            animate={{ 
                                                x: [0, -40, 30, 0], 
                                                y: [0, 40, -30, 0],
                                                borderRadius: [
                                                    "50% 50% 30% 70% / 50% 60% 40% 60%",
                                                    "30% 70% 70% 30% / 40% 30% 70% 60%",
                                                    "50% 50% 30% 70% / 50% 60% 40% 60%"
                                                ]
                                            }}
                                            transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
                                            className="absolute -left-12 -bottom-12 w-52 h-52 bg-gradient-to-tr from-indigo-500/25 via-purple-500/20 to-transparent blur-[40px]"
                                        />
                                    </div>
                                )}

                                {/* Frosted Glass Overlay for glass style */}
                                {(settings.globalWidgetStyle || 'glass') === 'glass' && (
                                    <div className="absolute inset-0 z-10 bg-white/[0.01] dark:bg-black/[0.15] backdrop-blur-[30px] shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)] pointer-events-none rounded-[36px]" />
                                )}

                                {/* Content Grid */}
                                <div className="relative z-20 flex flex-col gap-4 w-full" dir="rtl">
                                    <div className="grid grid-cols-2 gap-4 w-full">
                                        {[
                                            { id: 'quran', title: 'المصحف الشريف', subtitle: 'قراءة وتدبر', icon: BookOpen, color: 'text-emerald-400', bg: 'bg-emerald-500/10', glow: 'from-emerald-500/10', hoverColor: 'group-hover:text-emerald-300' },
                                            { id: 'audio', title: 'الصوتيات', subtitle: 'تلاوات خاشعة', icon: Headphones, color: 'text-indigo-400', bg: 'bg-indigo-500/10', glow: 'from-indigo-500/10', hoverColor: 'group-hover:text-indigo-300' },
                                            { id: 'duas', title: 'الأذكار', subtitle: 'حصن المسلم', icon: Heart, color: 'text-rose-400', bg: 'bg-rose-500/10', glow: 'from-rose-500/10', hoverColor: 'group-hover:text-rose-300' },
                                            { id: 'tasbih', title: 'السبحة الإلكترونية', subtitle: 'أذكار واستغفار', icon: Sparkles, color: 'text-amber-400', bg: 'bg-amber-500/10', glow: 'from-amber-500/10', hoverColor: 'group-hover:text-amber-300' },
                                            { id: 'qibla', title: 'اتجاه القبلة', subtitle: 'تحديد دقيق', icon: Compass, color: 'text-blue-400', bg: 'bg-blue-500/10', glow: 'from-blue-500/10', hoverColor: 'group-hover:text-blue-300', isView: true },
                                            { id: 'asmaul_husna', title: 'أسماء الله الحسنى', subtitle: 'المعاني والفضائل', icon: Star, color: 'text-yellow-400', bg: 'bg-yellow-500/10', glow: 'from-yellow-500/10', hoverColor: 'group-hover:text-yellow-300', isView: true }
                                        ].map((item) => {
                                            const IconComponent = item.icon;
                                            return (
                                                <motion.div
                                                    key={item.id}
                                                    whileHover={{ scale: 1.02, y: -2 }}
                                                    whileTap={{ scale: 0.98 }}
                                                    onClick={() => {
                                                        if ('vibrate' in navigator) navigator.vibrate(8);
                                                        if (item.isView) {
                                                            setView(item.id as any);
                                                        } else {
                                                            onNavigate(item.id as any);
                                                        }
                                                    }}
                                                    className="col-span-1 border border-white/5 dark:border-white/[0.03] rounded-2xl p-4 flex flex-col justify-between cursor-pointer transition-all relative overflow-hidden group shadow-md bg-white/[0.02] dark:bg-black/20 hover:bg-white/[0.05] dark:hover:bg-black/30 select-none min-h-[96px]"
                                                >
                                                    <div className={`absolute bottom-0 left-0 w-16 h-16 bg-gradient-to-tr ${item.glow} to-transparent rounded-full blur-[15px] -ml-4 -mb-4 pointer-events-none group-hover:scale-125 transition-all duration-300`} />
                                                    
                                                    <div className="flex items-center gap-3.5 relative z-10 w-full">
                                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-300 bg-white/5 border border-white/10 ${item.color}`}>
                                                            <IconComponent className="w-5 h-5" />
                                                        </div>
                                                        <div className="flex flex-col text-right">
                                                            <span className={`text-xs font-black text-white ${item.hoverColor} transition-colors font-sans`}>{item.title}</span>
                                                            <span className="text-[9px] text-zinc-400 font-bold mt-0.5">{item.subtitle}</span>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            );
                                        })}
                                    </div>

                                    {/* Scrollable horizontal Tools list (Bento-styled horizontal carousel - SETTINGS REMOVED) */}
                                    <div className="w-full -mx-4 px-4 select-none touch-pan-x overflow-x-auto no-scrollbar pt-2 pb-1">
                                        <div className="flex items-center gap-5 w-max pr-1 pl-4">
                                            {[
                                                { id: 'quran_radio', label: 'إذاعات القرآن', icon: Radio, bg: 'bg-teal-500/10 border-teal-500/20 hover:border-teal-500/40', color: 'text-teal-400' },
                                                { id: 'asmaul_husna', label: 'أسماء الله', icon: Star, bg: 'bg-yellow-500/10 border-yellow-500/20 hover:border-yellow-500/40', color: 'text-yellow-400' },
                                                { id: 'hadith_search', label: 'بحث الحديث', icon: Search, bg: 'bg-purple-500/10 border-purple-500/20 hover:border-purple-500/40', color: 'text-purple-400' },
                                                { id: 'sunnah_guide', label: 'السنن', icon: Flame, bg: 'bg-orange-500/10 border-orange-500/20 hover:border-orange-500/40', color: 'text-orange-400' },
                                                { id: 'istikhara', label: 'الاستخارة', icon: Sparkles, bg: 'bg-pink-500/10 border-pink-500/20 hover:border-pink-500/40', color: 'text-pink-400' },
                                                { id: 'prophets', label: 'قصص وعبر', icon: BookHeart, bg: 'bg-emerald-500/10 border-emerald-500/20 hover:border-emerald-500/40', color: 'text-emerald-400' },
                                                { id: 'arab_chronicles', label: 'تاريخ إسلامي', icon: History, bg: 'bg-amber-500/10 border-amber-500/20 hover:border-amber-500/40', color: 'text-amber-400' },
                                                { id: 'widgets', label: 'الودجات', icon: LayoutGrid, bg: 'bg-indigo-500/10 border-indigo-500/20 hover:border-indigo-500/40', color: 'text-indigo-400', isTab: true }
                                            ].map((item, idx) => {
                                                const IconNode = item.icon;
                                                return (
                                                    <motion.div
                                                        key={item.id}
                                                        whileHover={{ scale: 1.06, y: -2 }}
                                                        whileTap={{ scale: 0.94 }}
                                                        onClick={() => {
                                                            if ('vibrate' in navigator) navigator.vibrate(5);
                                                            if (item.isTab) {
                                                                onNavigate(item.id as Tab);
                                                            } else {
                                                                setView(item.id as any);
                                                            }
                                                        }}
                                                        className="flex flex-col items-center gap-2 cursor-pointer w-18 group"
                                                    >
                                                        <div className={`w-14 h-14 rounded-[22px] ${item.bg} flex items-center justify-center shadow-md border group-hover:shadow-lg transition-all group-hover:-translate-y-1 relative overflow-hidden ${
                                                            activeSectionsShape === 'classic' ? 'border-amber-500/25 bg-amber-500/5' :
                                                            activeSectionsShape === 'minimal' ? 'border-zinc-800' :
                                                            ''
                                                        }`}>
                                                            {/* Mini ambient circle overlay */}
                                                            <div className="absolute inset-0 bg-white/[0.02] dark:bg-black/[0.05] pointer-events-none" />
                                                            <IconNode className={`w-6 h-6 ${
                                                                activeSectionsShape === 'classic' ? 'text-amber-400' : item.color
                                                            } group-hover:scale-110 transition-transform`} strokeWidth={1.5} />
                                                        </div>
                                                        <span className={`text-[10px] font-black text-zinc-300 group-hover:text-white transition-colors truncate w-full text-center tracking-tight ${activeSectionsShape === 'classic' ? 'font-amiri text-[11px] font-black' : ''}`}>
                                                            {item.label}
                                                        </span>
                                                    </motion.div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            </GlassCard>
                        </div>
                    </div>
                </div>

                {/* 3. Interactive Smart Hub Controls (Alternative to Bento Grid) */}
                <div className="w-full flex flex-col gap-3.5 select-none">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full">
                        <ElegantSectionHeader 
                            icon={<Sparkles className="w-4.5 h-4.5 text-amber-400 animate-pulse" />} 
                            title="لوحة الأدوات الذكية" 
                            subtitle="Smart Assistant Hub" 
                            accentColor="#fbbf24"
                        />
                        
                        {/* Premium Segmented Toggle Bar */}
                        <div className="w-full sm:w-auto bg-zinc-950/50 backdrop-blur-3xl border border-white/[0.06] rounded-2xl p-1 flex relative max-w-full sm:min-w-[280px]">
                            <button
                                onClick={() => {
                                    if ('vibrate' in navigator) navigator.vibrate(10);
                                    setActiveDuoTab('mosque');
                                }}
                                className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-black transition-all relative z-10 ${
                                    activeDuoTab === 'mosque' 
                                        ? 'text-teal-300' 
                                        : 'text-zinc-400 hover:text-zinc-200'
                                }`}
                            >
                                <MapPin className={`w-3.5 h-3.5 ${activeDuoTab === 'mosque' ? 'text-teal-400' : 'text-zinc-500'}`} />
                                <span className="font-sans">{isEnglish ? 'Mosques Radar' : 'رادار المساجد'}</span>
                                {activeDuoTab === 'mosque' && (
                                    <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
                                )}
                            </button>
                            <button
                                onClick={() => {
                                    if ('vibrate' in navigator) navigator.vibrate(10);
                                    setActiveDuoTab('ramadan');
                                }}
                                className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-black transition-all relative z-10 ${
                                    activeDuoTab === 'ramadan' 
                                        ? 'text-pink-300' 
                                        : 'text-zinc-400 hover:text-zinc-200'
                                }`}
                            >
                                <Moon className={`w-3.5 h-3.5 ${activeDuoTab === 'ramadan' ? 'text-pink-400' : 'text-zinc-500'}`} />
                                <span className="font-sans">{isEnglish ? 'Ramadan' : 'عدّاد رمضان'}</span>
                            </button>

                            {/* Sliding Active Background Pill */}
                            <motion.div 
                                className="absolute top-1 bottom-1 rounded-xl bg-white/[0.05] border border-white/[0.08] shadow-[inset_0_1px_4px_rgba(255,255,255,0.05),0_4px_12px_rgba(0,0,0,0.5)] pointer-events-none"
                                layout
                                transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                                style={{
                                    left: activeDuoTab === 'mosque' ? '4px' : '50%',
                                    right: activeDuoTab === 'mosque' ? '50%' : '4px',
                                    width: 'calc(50% - 4px)'
                                }}
                            />
                        </div>
                    </div>

                    {/* Animated Tab Content Panel */}
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeDuoTab}
                            initial={{ opacity: 0, y: 12, scale: 0.99 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -12, scale: 0.99 }}
                            transition={{ duration: 0.25, ease: 'easeInOut' }}
                            className="w-full"
                        >
                            {activeDuoTab === 'mosque' ? (
                                <div className="relative">
                                    <div className="absolute -inset-1 bg-gradient-to-tr from-teal-500/10 via-transparent to-transparent blur-xl opacity-30 rounded-3xl pointer-events-none" />
                                    {WIDGET_REGISTRY.mosque('large', settings.globalWidgetStyle || 'glass')}
                                </div>
                            ) : (
                                <div className="relative">
                                    <div className="absolute -inset-1 bg-gradient-to-tr from-pink-500/10 via-transparent to-transparent blur-xl opacity-30 rounded-3xl pointer-events-none" />
                                    {WIDGET_REGISTRY.ramadan('large', settings.globalWidgetStyle || 'glass')}
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* 4. قبس من السنة النبوية (Hadith of the Day) - Poetic Daily Reflection */}
                <div className="w-full flex flex-col gap-2.5">
                    <ElegantSectionHeader 
                        icon={<Quote className="w-4.5 h-4.5 text-amber-400" />} 
                        title="حديث اليوم" 
                        subtitle="Hadith of the Day" 
                        accentColor="#f59e0b"
                    />
                    {WIDGET_REGISTRY.hadith('default', settings.globalWidgetStyle || 'glass')}
                </div>

                <div className="pt-16 pb-12 flex flex-col items-center" style={{ order: 999 }}>
                    <div className="flex items-center gap-4 mb-6">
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
            </div>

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

                        {/* Style Presets Selector */}
                        <div className="w-full relative z-10 flex flex-col gap-2 bg-white/[0.02] p-3 rounded-2xl border border-white/5">
                            <div className="flex items-center gap-1.5 mb-1 justify-between">
                                <div className="flex items-center gap-1.5">
                                    <Palette className="w-4 h-4 text-[var(--theme-accent)]" />
                                    <span className="text-[10px] font-black tracking-wider text-gray-300">
                                        {settings.language === 'en' ? 'WIDGET THEME STYLE' : 'ثيم الودجتز الموحد'}
                                    </span>
                                </div>
                                <span className="text-[9px] font-bold text-[var(--theme-accent)] bg-[var(--theme-accent)]/10 px-2 py-0.5 rounded-full">
                                    {settings.globalWidgetStyle === 'siri' ? 'Siri Theme ✦' : settings.globalWidgetStyle || 'glass'}
                                </span>
                            </div>
                            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none snap-x snap-mandatory">
                                {[
                                    { id: 'glass', nameEn: 'Glassy', nameAr: 'زجاجي' },
                                    { id: 'siri', nameEn: 'Siri Theme', nameAr: 'ثيم Siri ✦' },
                                    { id: 'neon', nameEn: 'Neon Glow', nameAr: 'نيون متوهج' },
                                    { id: 'monochrome', nameEn: 'Monochrome', nameAr: 'أحادي' },
                                    { id: 'minimalist', nameEn: 'Minimalist', nameAr: 'بسيط' },
                                    { id: 'midnight', nameEn: 'Midnight', nameAr: 'داكن' },
                                    { id: 'sunset', nameEn: 'Sunset', nameAr: 'غروب' },
                                    { id: 'bordered', nameEn: 'Bordered', nameAr: 'بإطار' }
                                ].map(themeItem => {
                                    const isSelected = (settings.globalWidgetStyle || 'glass') === themeItem.id;
                                    return (
                                        <button
                                            key={`theme-${themeItem.id}`}
                                            onClick={() => {
                                                if ('vibrate' in navigator) navigator.vibrate(10);
                                                setSettings(prev => ({ ...prev, globalWidgetStyle: themeItem.id as any }));
                                            }}
                                            className={`px-3 py-1.5 rounded-xl text-[10px] font-black whitespace-nowrap transition-all border snap-center ${
                                                isSelected 
                                                    ? 'bg-[var(--theme-accent)] text-black border-[var(--theme-accent)] shadow-[0_0_12px_rgba(var(--theme-accent),0.3)]' 
                                                    : 'bg-zinc-900 text-gray-400 border-zinc-800 hover:text-white hover:border-zinc-700'
                                            }`}
                                        >
                                            {settings.language === 'en' ? themeItem.nameEn : themeItem.nameAr}
                                        </button>
                                    );
                                })}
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
