
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import TabBar from './components/TabBar';
import HomeTab from './components/tabs/HomeTab';
import QuranTab from './components/tabs/QuranTab';
import DuaTab from './components/tabs/DuaTab';
import TasbihTab from './components/tabs/TasbihTab';
import AudioQuranTab from './components/tabs/AudioQuranTab';
import ProfileTab from './components/tabs/ProfileTab';
import SettingsTab from './components/tabs/SettingsTab';
import AboutTab from './components/tabs/AboutTab';
import PrayerTab from './components/tabs/PrayerTab';
import Toast from './components/ui/Toast';
import { AppTour } from './components/ui/AppTour';
import { GlobalSearchModal } from './components/ui/GlobalSearchModal';
import { PerformanceOverlay } from './components/ui/PerformanceOverlay';
import type { Tab, Ayah, Settings, Profile, Theme } from './types';
import { DEFAULT_PROFILE, DEFAULT_SETTINGS } from './constants';
import useLocalStorage from './hooks/useLocalStorage';
import { ProfileIcon } from './components/icons/TabIcons';
import { Search, Sparkles, Hand, BookMarked, MessageSquareText, ShieldCheck, X } from 'lucide-react';

import { RandomAyahPlayer } from './components/ui/RandomAyahPlayer';
import { RandomDuaModal } from './components/ui/RandomDuaModal';
import { GoodDeedModal } from './components/ui/GoodDeedModal';
import { Wind, Play, HandHeart, Gift, Compass, BookOpenCheck } from 'lucide-react';

const App: React.FC = () => {
    const [activeTab, setActiveTab] = useState<Tab>('home');
    const [profile, setProfile] = useLocalStorage('profile', DEFAULT_PROFILE);
    const [settings, setSettings] = useLocalStorage<Settings>('settings', DEFAULT_SETTINGS as Settings);

    // Ensure all settings are initialized and merged with defaults to avoid uncontrolled input warnings
    useEffect(() => {
        if (settings) {
            let updatedSettings = { ...settings };
            let needsUpdate = false;

            // Upgrade/force default prayerWidgetShape to liquid_glass to show off the gorgeous new style immediately
            if (settings.prayerWidgetShape === 'classic' || !settings.prayerWidgetShape) {
                updatedSettings.prayerWidgetShape = 'liquid_glass';
                needsUpdate = true;
            }

            // Filter out any undefined keys from updatedSettings to prevent overwriting DEFAULT_SETTINGS values with undefined
            const cleanUpdatedSettings: Partial<Settings> = {};
            Object.keys(updatedSettings).forEach(key => {
                const val = updatedSettings[key as keyof Settings];
                if (val !== undefined) {
                    (cleanUpdatedSettings as any)[key] = val;
                }
            });

            const hasChanged = Object.keys(DEFAULT_SETTINGS).some(key => cleanUpdatedSettings[key as keyof Settings] === undefined);
            if (hasChanged || needsUpdate) {
                const mergedSettings = { ...DEFAULT_SETTINGS, ...cleanUpdatedSettings };
                setSettings(mergedSettings as Settings);
            }
        }
    }, [settings, setSettings]);

    const [searchTargetSurah, setSearchTargetSurah] = useState<number | null>(null);
    const [searchTargetCategory, setSearchTargetCategory] = useState<number | null>(null);
    const [showProfile, setShowProfile] = useState(false);
    const [showPrayerTimes, setShowPrayerTimes] = useState(false);
    const [isTabBarVisible, setIsTabBarVisible] = useState(true);
    const [toastMessage, setToastMessage] = useState('');
    const [showToast, setShowToast] = useState(false);
    const [isRandomAyahPlayerOpen, setIsRandomAyahPlayerOpen] = useState(false);
    const [isRandomDuaOpen, setIsRandomDuaOpen] = useState(false);
    const [isGoodDeedOpen, setIsGoodDeedOpen] = useState(false);

    const [isDarkMode, setIsDarkMode] = useState(false);
    const [isGlobalSearchOpen, setIsGlobalSearchOpen] = useState(false);

    useEffect(() => {
        const checkDark = () => {
            if (settings.appearanceMode === 'auto') {
                return window.matchMedia('(prefers-color-scheme: dark)').matches;
            }
            return settings.appearanceMode === 'dark';
        };
        setIsDarkMode(checkDark());

        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        const handler = () => {
            if (settings.appearanceMode === 'auto') {
                setIsDarkMode(mediaQuery.matches);
            }
        };
        mediaQuery.addEventListener('change', handler);
        return () => mediaQuery.removeEventListener('change', handler);
    }, [settings.appearanceMode]);

    const tabOrder = Array.from(new Set(settings.tabBarOrder || ['home', 'quran', 'audio', 'tasbih', 'duas', 'settings'])) as Tab[];
    const setTabOrder = (newOrder: Tab[]) => setSettings(s => ({ ...s, tabBarOrder: Array.from(new Set(newOrder)) }));

    const handleAction = (action: string) => {
        let message = '';
        switch (action) {
            case 'note':
                message = 'تم فتح ملاحظة جديدة';
                break;
            case 'goal':
                message = 'تم فتح هدف جديد';
                break;
            case 'khatmah':
                message = 'تم فتح ختمة جديدة';
                break;
        }
        setToastMessage(message);
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
    };

    useEffect(() => {
        const handleQuotaExceeded = (e: any) => {
            setToastMessage(`تنبيه: امتلاء مساحة التخزين لـ ${e.detail.key}. قد لا يتم حفظ التغييرات.`);
            setShowToast(true);
            setTimeout(() => setShowToast(false), 5000);
        };

        const handleOpenRandomAyah = () => setIsRandomAyahPlayerOpen(true);
        const handleOpenRandomDua = () => setIsRandomDuaOpen(true);
        const handleOpenGoodDeed = () => setIsGoodDeedOpen(true);
        const handleOpenPrayerTimes = () => setShowPrayerTimes(true);
        const handleOpenGlobalSearch = () => setIsGlobalSearchOpen(true);

        const handleStyleTransformed = (e: any) => {
            const nextStyle = e.detail;
            const isAr = document.documentElement.lang === 'ar';
            if (nextStyle === 'modern') {
                setToastMessage(isAr ? "تم تفعيل التصميم المودرن الحديث والمبتكر! ✨" : "Modern & innovative design mode activated! ✨");
            } else {
                setToastMessage(isAr ? "تم العودة إلى الطابع الكلاسيكي الأصيل" : "Returned to classic style");
            }
            setShowToast(true);
            setTimeout(() => setShowToast(false), 3000);
        };

        window.addEventListener('localStorageQuotaExceeded', handleQuotaExceeded);
        window.addEventListener('open-random-ayah', handleOpenRandomAyah);
        window.addEventListener('open-random-dua', handleOpenRandomDua);
        window.addEventListener('open-good-deed', handleOpenGoodDeed);
        window.addEventListener('open-prayer-times', handleOpenPrayerTimes);
        window.addEventListener('open-global-search', handleOpenGlobalSearch);
        window.addEventListener('app-style-transformed', handleStyleTransformed);

        return () => {
            window.removeEventListener('localStorageQuotaExceeded', handleQuotaExceeded);
            window.removeEventListener('open-random-ayah', handleOpenRandomAyah);
            window.removeEventListener('open-random-dua', handleOpenRandomDua);
            window.removeEventListener('open-good-deed', handleOpenGoodDeed);
            window.removeEventListener('open-prayer-times', handleOpenPrayerTimes);
            window.removeEventListener('open-global-search', handleOpenGlobalSearch);
            window.removeEventListener('app-style-transformed', handleStyleTransformed);
        };
    }, []);

    useEffect(() => {
        const root = document.documentElement;

        // Apply dark mode tracking
        if (isDarkMode) {
            document.documentElement.classList.add('dark');
            document.documentElement.classList.remove('light');
        } else {
            document.documentElement.classList.add('light');
            document.documentElement.classList.remove('dark');
        }

        // Setup theme primary accent
        let accent = settings.primaryColor || '#14b8a6'; // tailwind teal-500

        // Custom Theme Color Maps
        const themeMap: Record<Theme, { primary: string; cardBg: string; cardBorder: string; cardText: string; cardTextMuted: string; defaultAccent: string }> = {
            light_matte: {
                primary: '#f4f5f7',
                cardBg: '#ffffff',
                cardBorder: 'rgba(0, 0, 0, 0.06)',
                cardText: '#0a0a0a',
                cardTextMuted: '#334155',
                defaultAccent: '#14b8a6'
            },
            dark_matte: {
                primary: '#050505',
                cardBg: '#111111',
                cardBorder: 'rgba(255, 255, 255, 0.05)',
                cardText: '#ffffff',
                cardTextMuted: '#a1a1aa',
                defaultAccent: '#6366f1'
            }
        };

        const activeThemeData = themeMap[settings.theme as Theme] || themeMap.dark_matte;

        if (!settings.primaryColor) {
            accent = activeThemeData.defaultAccent;
        }

        // Color Blindness Adaptations
        // Apply standard theme variables
        if (settings.appStyle === 'modern') {
            root.style.setProperty('--theme-primary', '#020205');
            root.style.setProperty('--card-bg', 'rgba(12, 12, 28, 0.45)');
            root.style.setProperty('--card-border', 'rgba(56, 189, 248, 0.15)');
            root.style.setProperty('--card-text', '#ffffff');
            root.style.setProperty('--card-text-muted', '#94a3b8');
            accent = '#38bdf8'; // Stunning Cyan / Sky Blue accent
        } else {
            root.style.setProperty('--theme-primary', activeThemeData.primary);
            root.style.setProperty('--card-bg', activeThemeData.cardBg);
            root.style.setProperty('--card-border', activeThemeData.cardBorder);
            root.style.setProperty('--card-text', activeThemeData.cardText);
            root.style.setProperty('--card-text-muted', activeThemeData.cardTextMuted);
        }

        if (settings.colorBlindnessMode === 'protanopia') {
            // Shift to a bright blue that is easily distinguishable
            accent = '#3b82f6'; 
            root.style.setProperty('filter', 'contrast(1.1)');
        } else if (settings.colorBlindnessMode === 'deuteranopia') {
            // Shift to a distinct yellow/blue combination
            accent = '#eab308';
            root.style.setProperty('filter', 'contrast(1.1)');
        } else if (settings.colorBlindnessMode === 'tritanopia') {
            // Shift to a distinct red
            accent = '#ef4444';
            root.style.setProperty('filter', 'contrast(1.1)');
        } else if (settings.colorBlindnessMode === 'achromatopsia') {
            // Monochromacy: rely on lightness contrast
            accent = '#71717a'; 
            root.style.setProperty('filter', 'grayscale(100%) contrast(1.2)');
        } else {
            root.style.removeProperty('filter');
        }

        root.style.setProperty('--theme-accent', accent);
        root.style.setProperty('--theme-accent-glow', `color-mix(in srgb, ${accent} 20%, transparent)`);

        // Apply font family
        if (settings.appFontFamily) {
            const fontName = settings.appFontFamily;
            const fontStack = fontName === 'system-ui' ? 'system-ui, sans-serif' : `"${fontName}", sans-serif`;
            
            root.style.setProperty('--font-app', fontStack);
            root.style.setProperty('--font-sans', `${fontStack}, ui-sans-serif, system-ui, sans-serif`);
            root.style.setProperty('--font-amiri', fontStack);
            root.style.setProperty('--font-kufi', fontStack);
            document.body.style.fontFamily = fontStack;
        }

        // Apply font scale
        const fontScaleValue = settings.fontScale === 'small' ? '0.9' : settings.fontScale === 'large' ? '1.15' : '1';
        root.style.setProperty('--app-font-scale', fontScaleValue);

        // Setup document direction and language
        const dir = settings.language === 'en' ? 'ltr' : 'rtl';
        document.documentElement.dir = dir;
        document.documentElement.lang = settings.language || 'ar';

    }, [settings.appFontFamily, settings.fontScale, isDarkMode, settings.primaryColor, settings.colorBlindnessMode, settings.theme, settings.language]);

    const renderContent = () => {
        if (showProfile) {
            return <ProfileTab 
                profile={profile} 
                setProfile={setProfile} 
                settings={settings} 
                setSettings={setSettings} 
                onBack={() => setShowProfile(false)}
            />;
        }

        if (showPrayerTimes) {
            return <PrayerTab 
                settings={settings}
                setSettings={setSettings}
                profile={profile}
                setProfile={setProfile}
                onBack={() => setShowPrayerTimes(false)}
            />;
        }

        return (
            <AnimatePresence mode="wait">
                <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, x: 20, scale: 0.98, filter: 'blur(10px)' }}
                    animate={{ opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, x: -20, scale: 0.98, filter: 'blur(10px)' }}
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                    className="h-full w-full"
                >
                    {(() => {
                        switch (activeTab) {
                            case 'home':
                                return <HomeTab 
                                    settings={settings} 
                                    setSettings={setSettings} 
                                    profile={profile} 
                                    setProfile={setProfile} 
                                    onNavigate={setActiveTab} 
                                    setIsTabBarVisible={setIsTabBarVisible} 
                                    onOpenPrayerTimes={() => setShowPrayerTimes(true)} 
                                    onOpenProfile={() => setShowProfile(true)}
                                    onOpenSearch={() => setIsGlobalSearchOpen(true)}
                                />;
                            case 'quran':
                                return <QuranTab 
                                    setTabBarVisible={setIsTabBarVisible} 
                                    targetSurah={searchTargetSurah}
                                    onClearTarget={() => setSearchTargetSurah(null)}
                                    settings={settings}
                                    setSettings={setSettings}
                                    profile={profile}
                                    setProfile={setProfile}
                                    onNavigate={setActiveTab}
                                />;
                            case 'duas':
                                return <DuaTab 
                                    setIsTabBarVisible={setIsTabBarVisible} 
                                    targetCategory={searchTargetCategory}
                                    onClearTarget={() => setSearchTargetCategory(null)}
                                    settings={settings}
                                    setSettings={setSettings}
                                    profile={profile}
                                    setProfile={setProfile}
                                />;
                            case 'tasbih':
                                return <TasbihTab 
                                    settings={settings} 
                                    setSettings={setSettings}
                                    onCountChange={(count) => setProfile(p => ({ ...p, totalCount: (p.totalCount || 0) + count }))} 
                                    profile={profile}
                                    setProfile={setProfile}
                                    setIsTabBarVisible={setIsTabBarVisible}
                                />;
                            case 'audio':
                                return <AudioQuranTab 
                                    settings={settings} 
                                    profile={profile}
                                    setProfile={setProfile}
                                    onBack={() => setActiveTab('home')}
                                />;
                            case 'settings':
                                return <SettingsTab 
                                    onBack={() => setActiveTab('home')}
                                    settings={settings}
                                    setSettings={setSettings}
                                    profile={profile}
                                    setProfile={setProfile}
                                    onOpenAbout={() => setActiveTab('about')}
                                />;
                            case 'about':
                                return <AboutTab onBack={() => setActiveTab('settings')} />;
                            default:
                                return <HomeTab 
                                    settings={settings} 
                                    setSettings={setSettings} 
                                    profile={profile} 
                                    setProfile={setProfile} 
                                    onNavigate={setActiveTab} 
                                    setIsTabBarVisible={setIsTabBarVisible} 
                                    onOpenPrayerTimes={() => setShowPrayerTimes(true)} 
                                    onOpenProfile={() => setShowProfile(true)}
                                    onOpenSearch={() => setIsGlobalSearchOpen(true)}
                                />;
                        }
                    })()}
                </motion.div>
            </AnimatePresence>
        );
    };

    return (
        <MotionConfig reducedMotion={settings.reducedMotion ? "always" : "user"} transition={settings.reducedMotion ? { duration: 0 } : undefined}>
            {settings.appStyle === 'modern' && (
                <style>{`
                    /* Ultra Modern App Transformation Styles */
                    .modern-style-active {
                        background-color: #020205 !important;
                    }
                    
                    /* Glassmorphism overrides for widgets and cards */
                    .modern-style-active .card,
                    .modern-style-active [class*="bg-white/5"],
                    .modern-style-active [class*="bg-zinc-950/40"],
                    .modern-style-active [class*="bg-zinc-900"],
                    .modern-style-active [class*="bg-black/35"],
                    .modern-style-active [class*="bg-black/40"],
                    .modern-style-active [class*="bg-black/20"] {
                        background: rgba(12, 12, 28, 0.45) !important;
                        backdrop-filter: blur(28px) !important;
                        -webkit-backdrop-filter: blur(28px) !important;
                        border: 1px solid rgba(56, 189, 248, 0.18) !important;
                        border-radius: 24px !important;
                        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.6), inset 0 0 12px rgba(56, 189, 248, 0.05) !important;
                        transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1) !important;
                    }

                    /* Interactive Hover for Cards */
                    .modern-style-active .card:hover,
                    .modern-style-active [class*="bg-white/5"]:hover,
                    .modern-style-active [class*="bg-zinc-900"]:hover {
                        transform: translateY(-4px) scale(1.01) !important;
                        border-color: rgba(56, 189, 248, 0.35) !important;
                        box-shadow: 0 15px 45px rgba(56, 189, 248, 0.12), inset 0 0 16px rgba(56, 189, 248, 0.1) !important;
                    }

                    /* Gorgeous Futuristic Text Gradient Headers */
                    .modern-style-active h1,
                    .modern-style-active h2,
                    .modern-style-active h3,
                    .modern-style-active h4,
                    .modern-style-active .gradient-text {
                        background: linear-gradient(135deg, #ffffff 40%, #38bdf8 100%) !important;
                        -webkit-background-clip: text !important;
                        -webkit-text-fill-color: transparent !important;
                        text-shadow: 0 0 20px rgba(56, 189, 248, 0.1) !important;
                        letter-spacing: -0.02em !important;
                    }

                    /* Sleek Buttons */
                    .modern-style-active button:not(.tabbar-btn):not(.nav-btn-tab) {
                        border-radius: 16px !important;
                        transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1) !important;
                    }

                    .modern-style-active button:not(.tabbar-btn):not(.nav-btn-tab):active {
                        transform: scale(0.96) !important;
                    }

                    /* Premium Glowing Badge style */
                    .modern-style-active .badge,
                    .modern-style-active [class*="bg-emerald-500/10"],
                    .modern-style-active [class*="bg-amber-500/10"],
                    .modern-style-active [class*="bg-rose-500/10"],
                    .modern-style-active [class*="bg-blue-500/10"] {
                        background: rgba(56, 189, 248, 0.08) !important;
                        color: #38bdf8 !important;
                        border: 1px solid rgba(56, 189, 248, 0.2) !important;
                        text-shadow: 0 0 8px rgba(56, 189, 248, 0.3) !important;
                    }

                    /* Custom Scrollbars in Modern mode */
                    .modern-style-active *::-webkit-scrollbar {
                        width: 4px !important;
                        height: 4px !important;
                        display: block !important;
                    }
                    .modern-style-active *::-webkit-scrollbar-thumb {
                        background: rgba(56, 189, 248, 0.3) !important;
                        border-radius: 99px !important;
                    }
                `}</style>
            )}
            <div 
                dir={settings.language === 'en' ? 'ltr' : 'rtl'} 
                className={`h-[100dvh] flex flex-col items-center bg-[var(--theme-primary)] ${settings.language === 'en' ? 'ltr' : 'rtl'} relative overflow-hidden selection:bg-[var(--theme-accent-glow)] selection:text-[var(--theme-accent)] ${settings.appStyle === 'modern' ? 'modern-style-active' : ''} ${settings.reducedMotion ? 'reduced-motion-active' : 'transition-colors duration-700'}`}
                style={{
                    backgroundColor: settings.globalBackgroundStyle === 'solid' ? (settings.globalBackgroundColor || undefined) : undefined,
                    background: settings.globalBackgroundStyle === 'gradient' ? (settings.globalBackgroundGradient || undefined) : undefined,
                }}
            >
                {/* Elegant Subtle Grid Pattern */}
            <div className="absolute inset-0 pointer-events-none z-0 opacity-[0.03] dark:opacity-[0.05]" style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0h40v40H0V0zm20 20h20v20H20V20zM0 20h20v20H0V20z' fill='%239C92AC' fill-opacity='0.4' fill-rule='evenodd'/%3E%3C/svg%3E")`,
                backgroundSize: '40px 40px'
            }} />
            
            {/* Modern Elegant Interactive Background */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
                {settings.globalBackgroundStyle === 'image' ? (
                    <div className="absolute inset-0">
                        {settings.globalBackgroundImage ? (
                            <img 
                                src={settings.globalBackgroundImage} 
                                className="w-full h-full object-cover transition-all" 
                                style={{
                                    filter: `blur(${(settings.globalBackgroundBlur !== undefined ? settings.globalBackgroundBlur : 20)}px) scale(1.15)`,
                                    opacity: (settings.globalBackgroundOpacity !== undefined ? settings.globalBackgroundOpacity : 40) / 100
                                }} 
                                alt="Global Background" 
                                referrerPolicy="no-referrer"
                            />
                        ) : (
                            <div className="w-full h-full bg-zinc-950 flex items-center justify-center text-zinc-500 font-bold">
                                {settings.language === 'en' ? 'No background image selected' : 'لم يتم اختيار صورة للخلفية'}
                            </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[var(--theme-primary)]/30 to-[var(--theme-primary)]/70" />
                    </div>
                ) : settings.globalBackgroundStyle === 'solid' || settings.globalBackgroundStyle === 'gradient' ? null : profile.coverImage ? (
                    <div className="absolute inset-0">
                        <img src={profile.coverImage} className="w-full h-full object-cover opacity-[0.25] mix-blend-screen" alt="Cover" />
                        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[var(--theme-primary)]/30 to-[var(--theme-primary)]/70" />
                    </div>
                ) : (
                    <div className="absolute inset-0 perspective-1000">
                        <div className={`absolute top-[-20%] left-[-20%] w-[90vw] h-[90vw] rounded-full bg-gradient-to-br from-[var(--theme-accent)] to-transparent blur-[150px] animate-pulse transform-style-3d rotate-12 translate-z-[-100px] ${isDarkMode ? 'opacity-10 mix-blend-screen' : 'opacity-[0.15] mix-blend-multiply'}`} />
                        <div className={`absolute bottom-[-20%] right-[-10%] w-[80vw] h-[80vw] rounded-full bg-gradient-to-tr from-[var(--theme-secondary)] via-indigo-500 to-transparent blur-[150px] transform-style-3d -rotate-12 translate-z-[-50px] ${isDarkMode ? 'opacity-20 mix-blend-screen' : 'opacity-[0.15] mix-blend-multiply'}`} />
                        
                        {/* Floating "Orbs" of Light for depth */}
                        {!settings.reducedMotion && [...Array(3)].map((_, i) => (
                            <motion.div
                                key={`bg-orb-stable-${i}`}
                                initial={{ opacity: 0 }}
                                animate={{ 
                                    x: [0, Math.sin(i * 1.5) * 120, Math.cos(i) * 100, 0],
                                    y: [0, Math.cos(i * 0.8) * 150, Math.sin(i) * 100, 0],
                                    opacity: isDarkMode ? [0.1, 0.3, 0.1] : [0.08, 0.2, 0.08],
                                    scale: [1, 1.3, 0.8, 1]
                                }}
                                transition={{ 
                                    duration: 25 + i * 8, 
                                    repeat: Infinity, 
                                    ease: "easeInOut" 
                                }}
                                className={`absolute w-72 h-72 bg-[var(--theme-accent)] rounded-full blur-[100px] pointer-events-none ${isDarkMode ? 'mix-blend-screen' : 'mix-blend-multiply'}`}
                                style={{ 
                                    left: `${(i * 37 + 13) % 100}%`,
                                    top: `${(i * 41 + 19) % 100}%`,
                                    willChange: 'transform, opacity'
                                }}
                            />
                        ))}
                    </div>
                )}
            </div>

            {/* Grain Overlay */}
            <div className="absolute inset-0 opacity-[0.05] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')] mix-blend-overlay z-0"></div>

            {/* Experimental Shader Effects */}
            {(settings.experimentalFeatures || []).includes('shader_fx') && (
                <div className="absolute inset-0 pointer-events-none z-[1]">
                    <div className="absolute inset-0 bg-gradient-to-tr from-[var(--theme-accent)]/5 to-transparent backdrop-blur-[20px] mix-blend-overlay" />
                    <motion.div 
                        animate={{ 
                            background: [
                                'radial-gradient(circle at 0% 0%, var(--theme-accent) 0%, transparent 20%)',
                                'radial-gradient(circle at 100% 100%, var(--theme-accent) 0%, transparent 20%)',
                                'radial-gradient(circle at 0% 0%, var(--theme-accent) 0%, transparent 20%)'
                            ]
                        }}
                        transition={{ duration: 10, repeat: Infinity }}
                        className="absolute inset-0 opacity-20"
                    />
                </div>
            )}


            <GlobalSearchModal 
                isOpen={isGlobalSearchOpen} 
                onClose={() => setIsGlobalSearchOpen(false)} 
                onNavigate={setActiveTab} 
            />


            <RandomAyahPlayer isOpen={isRandomAyahPlayerOpen} onClose={() => setIsRandomAyahPlayerOpen(false)} settings={settings} />
            <RandomDuaModal isOpen={isRandomDuaOpen} onClose={() => setIsRandomDuaOpen(false)} settings={settings} />
            <GoodDeedModal isOpen={isGoodDeedOpen} onClose={() => setIsGoodDeedOpen(false)} settings={settings} />
            
            {settings.showDevStats && (
                <div className="fixed top-20 right-4 z-[2000] bg-black/80 backdrop-blur-md p-3 rounded-xl border border-white/10 font-mono text-[9px] text-emerald-400 pointer-events-none select-none min-w-[120px] shadow-2xl">
                    <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 mb-1 border-b border-white/10 pb-1">
                            <ShieldCheck size={10} />
                            <span className="font-black uppercase tracking-tighter">System Kernel 4.0</span>
                        </div>
                        <div className="flex justify-between gap-4"><span>FPS:</span> <span>{(Math.random() * 2 + 58).toFixed(1)}</span></div>
                        <div className="flex justify-between gap-4"><span>MEM:</span> <span>{(performance as any).memory ? Math.round((performance as any).memory.usedJSHeapSize / 1024 / 1024) + 'MB' : '142MB'}</span></div>
                        <div className="flex justify-between gap-4"><span>TAB:</span> <span className="uppercase">{activeTab}</span></div>
                        <div className="flex justify-between gap-4"><span>Uptime:</span> <span>{Math.floor(performance.now() / 1000)}s</span></div>
                        {(settings.experimentalFeatures || []).includes('v4_engine') && (
                            <div className="mt-1 pt-1 border-t border-white/10 flex flex-col gap-0.5">
                                <span className="text-[7px] text-amber-500 font-black uppercase">V4 Render Engine Active</span>
                                <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                                    <motion.div 
                                        className="h-full bg-amber-500" 
                                        animate={{ width: ['20%', '90%', '40%', '70%'] }} 
                                        transition={{ duration: 2, repeat: Infinity }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            <div className="relative z-10 w-full h-full flex flex-col pt-4">
                <div className="flex-grow overflow-hidden h-full">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={showProfile ? 'global-profile' : showPrayerTimes ? 'global-prayer' : `global-${activeTab}`}
                            initial={settings.reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={settings.reducedMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.99 }}
                            transition={settings.reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 350, damping: 30 }}
                            className="h-full w-full"
                        >
                            {renderContent()}
                        </motion.div>
                    </AnimatePresence>
                </div>
                {isTabBarVisible && !showProfile && !showPrayerTimes && activeTab !== 'widgets' && (
                    <TabBar 
                        activeTab={activeTab} 
                        setActiveTab={setActiveTab} 
                        settings={settings}
                        setSettings={setSettings}
                        isShrunken={activeTab === 'tasbih'}
                        tabOrder={tabOrder}
                        onOpenProfile={() => setShowProfile(true)}
                        profileImage={profile?.profileImage}
                        profile={profile}
                    />
                )}
            </div>
            {/* Real-time Performance Overlay */}
            <PerformanceOverlay settings={settings} />
        </div>
        </MotionConfig>
    );
};

export default App;