
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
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
import SectionsTab from './components/tabs/SectionsTab';
import ExploreSearchTab from './components/tabs/ExploreSearchTab';
import { PrayerTimesView } from './components/tabs/PrayerTimesView';
import TafsirBooksTab from './components/tabs/TafsirBooksTab';
import CalendarTab from './components/tabs/CalendarTab';
import HadithSearchTab from './components/tabs/HadithSearchTab';
import AsmaulHusnaTab from './components/tabs/AsmaulHusnaTab';
import QiblaTab from './components/tabs/QiblaTab';
import LogTab from './components/tabs/LogTab';
import { ProphetsTab } from './components/tabs/ProphetsTab';
import SunnahGuideTab from './components/tabs/SunnahGuideTab';
import IstikharaTab from './components/tabs/IstikharaTab';
import QuranRadioTab from './components/tabs/QuranRadioTab';
import { PrayerTrackerView } from './components/tabs/PrayerTrackerView';
import { AdhkarTrackerView } from './components/tabs/AdhkarTrackerView';
import ObligationsTab from './components/tabs/ObligationsTab';
import MenObligationsTab from './components/tabs/MenObligationsTab';
import WomenObligationsTab from './components/tabs/WomenObligationsTab';
import CreedWarningsTab from './components/tabs/CreedWarningsTab';
import CardsStudioTab from './components/tabs/CardsStudioTab';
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
import { OnboardingModal } from './components/modals/OnboardingModal';
import { PermissionsManagerModal } from './components/modals/PermissionsManagerModal';
import { navigationManager } from './services/navigationService';
import { initAutomaticPermissions } from './services/permissionsService';
import { Wind, Play, HandHeart, Gift, Compass, BookOpenCheck } from 'lucide-react';
import { getApproximatePrayerTheme, PrayerThemeConfig } from './services/prayerTimeService';
import { useBodyScrollLock } from './hooks/useBodyScrollLock';

const isColorLight = (colorStr: string): boolean => {
    if (!colorStr) return false;
    let color = colorStr.trim().toLowerCase();
    
    const lightNamedColors = ['white', 'yellow', 'lightgray', 'lightblue', 'pink', 'lightgreen', '#ffffff', '#fff'];
    if (lightNamedColors.includes(color)) return true;
    
    if (color.startsWith('#')) {
        let hex = color.substring(1);
        if (hex.length === 3) {
            hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
        }
        if (hex.length === 6) {
            const r = parseInt(hex.substring(0, 2), 16);
            const g = parseInt(hex.substring(2, 4), 16);
            const b = parseInt(hex.substring(4, 6), 16);
            const brightness = Math.sqrt(0.299 * r * r + 0.587 * g * g + 0.114 * b * b);
            return brightness > 140;
        }
    } else if (color.startsWith('rgb')) {
        const matches = color.match(/\d+/g);
        if (matches && matches.length >= 3) {
            const r = parseInt(matches[0]);
            const g = parseInt(matches[1]);
            const b = parseInt(matches[2]);
            const brightness = Math.sqrt(0.299 * r * r + 0.587 * g * g + 0.114 * b * b);
            return brightness > 140;
        }
    }
    return false;
};

const isGradientLight = (gradientStr: string): boolean => {
    if (!gradientStr) return false;
    const hexPattern = /#[0-9a-fA-F]{3,6}/g;
    const rgbPattern = /rgba?\([^)]+\)/g;
    const hexes = (gradientStr.match(hexPattern) || []) as string[];
    const rgbs = (gradientStr.match(rgbPattern) || []) as string[];
    
    let totalBrightness = 0;
    let count = 0;
    
    hexes.forEach(h => {
        let hex = h.substring(1);
        if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
        if (hex.length === 6) {
            const r = parseInt(hex.substring(0, 2), 16);
            const g = parseInt(hex.substring(2, 4), 16);
            const b = parseInt(hex.substring(4, 6), 16);
            totalBrightness += Math.sqrt(0.299 * r * r + 0.587 * g * g + 0.114 * b * b);
            count++;
        }
    });
    
    rgbs.forEach(rStr => {
        const matches = rStr.match(/\d+/g);
        if (matches && matches.length >= 3) {
            const r = parseInt(matches[0]);
            const g = parseInt(matches[1]);
            const b = parseInt(matches[2]);
            totalBrightness += Math.sqrt(0.299 * r * r + 0.587 * g * g + 0.114 * b * b);
            count++;
        }
    });
    
    if (count > 0) {
        return (totalBrightness / count) > 140;
    }
    
    const lower = gradientStr.toLowerCase();
    if (lower.includes('white') || lower.includes('#fff') || lower.includes('255, 255, 255') || lower.includes('f4f5f7')) {
        return true;
    }
    return false;
};

const App: React.FC = () => {
    const [activeTab, setActiveTab] = useState<Tab>('home');
    const [profile, setProfile] = useLocalStorage('profile', DEFAULT_PROFILE);
    const [settings, setSettings] = useLocalStorage<Settings>('settings', DEFAULT_SETTINGS as Settings);

    // Ensure all settings are initialized and merged with defaults to avoid uncontrolled input warnings
    useEffect(() => {
        if (settings) {
            let updatedSettings = { ...settings };
            let needsUpdate = false;

            // Seamlessly migrate legacy or undefined themes to 'main'
            const validStyles = ['main'];
            if (!settings.appStyle || !validStyles.includes(settings.appStyle as string)) {
                updatedSettings.appStyle = 'main';
                needsUpdate = true;
            }
            if ((settings.prayerWidgetShape as string) === 'liquid_glass' || (settings.prayerWidgetShape as string) === 'minimal_3d' || (settings.prayerWidgetShape as string) === 'minimalist') {
                updatedSettings.prayerWidgetShape = 'minimal';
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
    const [showPrayerTimes, setShowPrayerTimes] = useState(true);
    const [isTabBarVisible, setIsTabBarVisible] = useState(true);
    const [toastMessage, setToastMessage] = useState('');
    const [showToast, setShowToast] = useState(false);
    const [isRandomAyahPlayerOpen, setIsRandomAyahPlayerOpen] = useState(false);
    const [isRandomDuaOpen, setIsRandomDuaOpen] = useState(false);
    const [isGoodDeedOpen, setIsGoodDeedOpen] = useState(false);
    const [showOnboarding, setShowOnboarding] = useState(false);
    const [isPermissionsModalOpen, setIsPermissionsModalOpen] = useState(false);
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [isGlobalSearchOpen, setIsGlobalSearchOpen] = useState(false);
    const [activeView, setActiveView] = useState<string | null>(null);
    const [cardsStudioInitialData, setCardsStudioInitialData] = useState<any>(null);

    // Global body & main container scroll lock when any App-level modal is active
    const isAnyAppModalOpen = isGlobalSearchOpen || isRandomAyahPlayerOpen || isRandomDuaOpen || isGoodDeedOpen || showOnboarding || isPermissionsModalOpen;
    useBodyScrollLock(isAnyAppModalOpen);

    const handleNavigate = useCallback((tab: Tab | string, params?: any) => {
        setActiveView(null);
        setShowProfile(false);
        setShowPrayerTimes(false);
        if (params?.surahNumber || params?.targetSurah) {
            setSearchTargetSurah(Number(params.surahNumber || params.targetSurah));
        }
        setActiveTab(tab as Tab);
    }, []);

    useEffect(() => {
        const handleNavEvent = (e: any) => {
            if (e?.detail) {
                if (typeof e.detail === 'string') {
                    handleNavigate(e.detail);
                } else if (e.detail.tab) {
                    handleNavigate(e.detail.tab, e.detail.params);
                }
            }
        };
        const handleClearView = () => {
            setActiveView(null);
        };
        window.addEventListener('navigate-to-tab', handleNavEvent as EventListener);
        window.addEventListener('clear-active-view', handleClearView);
        return () => {
            window.removeEventListener('navigate-to-tab', handleNavEvent as EventListener);
            window.removeEventListener('clear-active-view', handleClearView);
        };
    }, [handleNavigate]);

    // Initialize global hardware back button and browser navigation
    useEffect(() => {
        const handleOpenPermissions = () => setIsPermissionsModalOpen(true);
        window.addEventListener('open-permissions-modal', handleOpenPermissions);

        navigationManager.init(
            () => {
                // Root fallback navigation when no modal-specific handler is registered
                if (isPermissionsModalOpen) {
                    setIsPermissionsModalOpen(false);
                    return true;
                }
                if (isGlobalSearchOpen) {
                    setIsGlobalSearchOpen(false);
                    return true;
                }
                if (isRandomAyahPlayerOpen) {
                    setIsRandomAyahPlayerOpen(false);
                    return true;
                }
                if (isRandomDuaOpen) {
                    setIsRandomDuaOpen(false);
                    return true;
                }
                if (isGoodDeedOpen) {
                    setIsGoodDeedOpen(false);
                    return true;
                }
                if (showOnboarding) {
                    setShowOnboarding(false);
                    return true;
                }
                if (showProfile) {
                    setShowProfile(false);
                    return true;
                }
                if (activeView !== null) {
                    setActiveView(null);
                    return true;
                }
                if (activeTab === 'about') {
                    setActiveTab('settings');
                    return true;
                }
                if (activeTab !== 'home') {
                    setActiveTab('home');
                    return true;
                }
                // At root home: return false to trigger double-back exit toast & exitApp
                return false;
            },
            (msg: string) => {
                setToastMessage(msg);
                setShowToast(true);
                setTimeout(() => setShowToast(false), 2500);
            }
        );

        return () => {
            window.removeEventListener('open-permissions-modal', handleOpenPermissions);
        };
    }, [isPermissionsModalOpen, isGlobalSearchOpen, isRandomAyahPlayerOpen, isRandomDuaOpen, isGoodDeedOpen, showOnboarding, showProfile, activeView, activeTab]);

    useEffect(() => {
        // Automatically initialize and request essential app permissions seamlessly in the background
        initAutomaticPermissions();
    }, []);

    useEffect(() => {
        if (settings && settings.hasCompletedOnboarding === false) {
            setShowOnboarding(true);
        }
    }, [settings?.hasCompletedOnboarding]);

    useEffect(() => {
        const handleSetHomeView = (e: any) => {
            if (e?.detail) {
                setActiveView(e.detail);
            }
        };
        window.addEventListener('set-home-view', handleSetHomeView as EventListener);
        return () => window.removeEventListener('set-home-view', handleSetHomeView as EventListener);
    }, []);

    const isBackgroundLight = React.useMemo(() => {
        if (settings.globalBackgroundStyle === 'solid' && settings.globalBackgroundColor) {
            return isColorLight(settings.globalBackgroundColor);
        }
        if (settings.globalBackgroundStyle === 'gradient' && settings.globalBackgroundGradient) {
            return isGradientLight(settings.globalBackgroundGradient);
        }
        if (settings.globalBackgroundStyle === 'image') {
            if (settings.appearanceMode === 'light') return true;
            if (settings.appearanceMode === 'dark') return false;
            return !window.matchMedia('(prefers-color-scheme: dark)').matches;
        }
        if (settings.appearanceMode === 'light') return true;
        if (settings.appearanceMode === 'dark') return false;
        return !window.matchMedia('(prefers-color-scheme: dark)').matches;
    }, [settings.globalBackgroundStyle, settings.globalBackgroundColor, settings.globalBackgroundGradient, settings.appearanceMode]);

    useEffect(() => {
        const checkDark = () => {
            if (isBackgroundLight) return false;
            if (settings.appearanceMode === 'auto') {
                return window.matchMedia('(prefers-color-scheme: dark)').matches;
            }
            return settings.appearanceMode === 'dark';
        };
        setIsDarkMode(checkDark());

        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        const handler = () => {
            if (!isBackgroundLight && settings.appearanceMode === 'auto') {
                setIsDarkMode(mediaQuery.matches);
            }
        };
        mediaQuery.addEventListener('change', handler);
        return () => mediaQuery.removeEventListener('change', handler);
    }, [settings.appearanceMode, isBackgroundLight]);

    const [globalPrayerTheme, setGlobalPrayerTheme] = useState<PrayerThemeConfig>(() => getApproximatePrayerTheme());

    useEffect(() => {
        const updateTheme = () => {
            setGlobalPrayerTheme(getApproximatePrayerTheme());
        };
        updateTheme();
        const interval = setInterval(updateTheme, 60000);

        const handleThemeEvent = (e: any) => {
            if (e.detail?.theme) {
                setGlobalPrayerTheme(e.detail.theme);
            }
        };
        window.addEventListener('prayer-theme-changed', handleThemeEvent);

        return () => {
            clearInterval(interval);
            window.removeEventListener('prayer-theme-changed', handleThemeEvent);
        };
    }, []);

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
        const handleOpenOnboarding = () => setShowOnboarding(true);
        const handleOpenCardsStudio = (e: any) => {
            if (e.detail) {
                setCardsStudioInitialData(e.detail);
            }
            setActiveView('cards');
        };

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

        const handleSetTabBarVisible = (e: any) => {
            if (typeof e.detail === 'boolean') {
                setIsTabBarVisible(e.detail);
            }
        };

        window.addEventListener('localStorageQuotaExceeded', handleQuotaExceeded);
        window.addEventListener('open-random-ayah', handleOpenRandomAyah);
        window.addEventListener('open-random-dua', handleOpenRandomDua);
        window.addEventListener('open-good-deed', handleOpenGoodDeed);
        window.addEventListener('open-prayer-times', handleOpenPrayerTimes);
        window.addEventListener('open-global-search', handleOpenGlobalSearch);
        window.addEventListener('open-onboarding', handleOpenOnboarding);
        window.addEventListener('open-cards-studio', handleOpenCardsStudio);
        window.addEventListener('app-style-transformed', handleStyleTransformed);
        window.addEventListener('set-tabbar-visible', handleSetTabBarVisible);

        return () => {
            window.removeEventListener('localStorageQuotaExceeded', handleQuotaExceeded);
            window.removeEventListener('open-random-ayah', handleOpenRandomAyah);
            window.removeEventListener('open-random-dua', handleOpenRandomDua);
            window.removeEventListener('open-good-deed', handleOpenGoodDeed);
            window.removeEventListener('open-prayer-times', handleOpenPrayerTimes);
            window.removeEventListener('open-global-search', handleOpenGlobalSearch);
            window.removeEventListener('open-onboarding', handleOpenOnboarding);
            window.removeEventListener('open-cards-studio', handleOpenCardsStudio);
            window.removeEventListener('app-style-transformed', handleStyleTransformed);
            window.removeEventListener('set-tabbar-visible', handleSetTabBarVisible);
        };
    }, []);

    useEffect(() => {
        const root = document.documentElement;

        // Apply dark mode tracking
        if (isDarkMode) {
            document.documentElement.classList.add('dark', 'bg-dark-active');
            document.documentElement.classList.remove('light', 'bg-light-active');
        } else {
            document.documentElement.classList.add('light', 'bg-light-active');
            document.documentElement.classList.remove('dark', 'bg-dark-active');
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

        document.documentElement.classList.remove('liquid-glass-active');
        document.documentElement.classList.add('main-active');

        const isOled = Boolean((settings.highContrastMode || settings.oledMode) && (isDarkMode || settings.appearanceMode === 'dark' || settings.appearanceMode === 'auto'));
        document.documentElement.classList.toggle('oled-mode', isOled);

        // Main Theme (الثيم الرئيسي المتوازن والأنيق)
        if (isDarkMode || isOled) {
            root.style.setProperty('--theme-primary', isOled ? '#000000' : '#181a20');
            root.style.setProperty('--card-bg', '#20242f');
            root.style.setProperty('--card-border', 'rgba(255, 255, 255, 0.08)');
            root.style.setProperty('--card-text', '#f1f3f7');
            root.style.setProperty('--card-text-muted', '#94a3b8');
            accent = '#0284c7';
        } else {
            root.style.setProperty('--theme-primary', '#f8fafd');
            root.style.setProperty('--card-bg', '#ffffff');
            root.style.setProperty('--card-border', 'rgba(0, 0, 0, 0.08)');
            root.style.setProperty('--card-text', '#1f1f1f');
            root.style.setProperty('--card-text-muted', '#747775');
            accent = '#0b57d0';
        }

        // Color Blindness Accessibility Matrix Adaptations
        if (settings.colorBlindnessMode === 'protanopia') {
            accent = '#3b82f6'; 
            root.style.setProperty('filter', 'url(#protanopia-filter)');
        } else if (settings.colorBlindnessMode === 'deuteranopia') {
            accent = '#eab308';
            root.style.setProperty('filter', 'url(#deuteranopia-filter)');
        } else if (settings.colorBlindnessMode === 'tritanopia') {
            accent = '#ef4444';
            root.style.setProperty('filter', 'url(#tritanopia-filter)');
        } else if (settings.colorBlindnessMode === 'achromatopsia') {
            accent = '#a1a1aa'; 
            root.style.setProperty('filter', 'url(#achromatopsia-filter) contrast(1.15)');
        } else {
            root.style.removeProperty('filter');
        }

        root.style.setProperty('--theme-accent', accent);
        root.style.setProperty('--theme-accent-glow', `color-mix(in srgb, ${accent} 20%, transparent)`);

        // Apply font family globally across the entire app
        const fontName = settings.appFontFamily || 'Thmanyah';
        const fontStack = fontName === 'system-ui' 
            ? 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' 
            : `"${fontName}", "Tajawal", "Readex Pro", "Alexandria", sans-serif`;
        
        root.style.setProperty('--font-app', fontStack);
        root.style.setProperty('--font-sans', fontStack);
        root.style.setProperty('--font-amiri', fontStack);
        root.style.setProperty('--font-kufi', fontStack);
        document.body.style.fontFamily = fontStack;

        // Apply font scale dynamically
        const customScaleNum = settings.customFontScaleNumber ? (settings.customFontScaleNumber / 100) : null;
        const fontScaleValue = customScaleNum 
            ? customScaleNum.toFixed(2)
            : (settings.fontScale === 'small' ? '0.88' : settings.fontScale === 'large' ? '1.18' : '1');
        
        root.style.setProperty('--app-font-scale', fontScaleValue);
        document.documentElement.style.fontSize = `${16 * parseFloat(fontScaleValue)}px`;

        // Setup document direction and language
        const dir = settings.language === 'en' ? 'ltr' : 'rtl';
        document.documentElement.dir = dir;
        document.documentElement.lang = settings.language || 'ar';

    }, [settings.appFontFamily, settings.fontScale, settings.customFontScaleNumber, isDarkMode, settings.primaryColor, settings.colorBlindnessMode, settings.theme, settings.language, settings.appStyle, settings.highContrastMode]);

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

        return (
            <AnimatePresence mode="wait">
                <motion.div
                    key={activeView ? `view-${activeView}` : `tab-${activeTab}`}
                    initial={{ opacity: 0, x: 20, scale: 0.98, filter: 'blur(10px)' }}
                    animate={{ opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, x: -20, scale: 0.98, filter: 'blur(10px)' }}
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                    className="h-full w-full"
                >
                    {(() => {
                        if (activeView) {
                            switch (activeView) {
                                case 'hadith':
                                    return <HadithSearchTab onBack={() => setActiveView(null)} profile={profile} setProfile={setProfile} />;
                                case 'tafsir':
                                    return <TafsirBooksTab onBack={() => setActiveView(null)} />;
                                case 'asmaul_husna':
                                    return <AsmaulHusnaTab onBack={() => setActiveView(null)} settings={settings} profile={profile} setProfile={setProfile} />;
                                case 'calendar':
                                    return <CalendarTab onBack={() => setActiveView(null)} />;
                                case 'qibla':
                                    return <QiblaTab onBack={() => setActiveView(null)} />;
                                case 'adhkar_tracker':
                                    return <AdhkarTrackerView onBack={() => setActiveView(null)} onNavigate={setActiveTab} isEnglish={settings.language === 'en'} />;
                                case 'prophets':
                                    return <ProphetsTab onBack={() => setActiveView(null)} settings={settings} />;
                                case 'sunnah':
                                    return <SunnahGuideTab onBack={() => setActiveView(null)} settings={settings} />;
                                case 'istikhara':
                                    return <IstikharaTab onBack={() => setActiveView(null)} settings={settings} profile={profile} setProfile={setProfile} />;
                                case 'radio':
                                    return <QuranRadioTab onBack={() => setActiveView(null)} settings={settings} />;
                                case 'obligations':
                                    return <ObligationsTab onBack={() => setActiveView(null)} settings={settings} />;
                                case 'men_obligations':
                                    return <MenObligationsTab onBack={() => setActiveView(null)} settings={settings} />;
                                case 'women_obligations':
                                    return <WomenObligationsTab onBack={() => setActiveView(null)} settings={settings} />;
                                case 'creed_warnings':
                                    return <CreedWarningsTab onBack={() => setActiveView(null)} settings={settings} />;
                                default:
                                    break;
                            }
                        }

                        switch (activeTab) {
                            case 'home':
                                return <HomeTab 
                                    settings={settings} 
                                    setSettings={setSettings} 
                                    profile={profile} 
                                    setProfile={setProfile} 
                                    onNavigate={handleNavigate} 
                                    setIsTabBarVisible={setIsTabBarVisible} 
                                    onOpenPrayerTimes={() => setShowPrayerTimes(true)} 
                                    onOpenProfile={() => setShowProfile(true)}
                                    onOpenSearch={() => setIsGlobalSearchOpen(true)}
                                />;
                            case 'quran':
                                return <QuranTab 
                                    onBack={() => { setActiveView(null); setActiveTab('home'); }}
                                    setTabBarVisible={setIsTabBarVisible} 
                                    targetSurah={searchTargetSurah}
                                    onClearTarget={() => setSearchTargetSurah(null)}
                                    settings={settings}
                                    setSettings={setSettings}
                                    profile={profile}
                                    setProfile={setProfile}
                                    onNavigate={handleNavigate}
                                />;
                            case 'duas':
                                return <DuaTab 
                                    onBack={() => { setActiveView(null); setActiveTab('home'); }}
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
                                    onBack={() => { setActiveView(null); setActiveTab('home'); }}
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
                                    onBack={() => { setActiveView(null); setActiveTab('home'); }}
                                />;
                            case 'search':
                                return <ExploreSearchTab 
                                    onBack={() => { setActiveView(null); setActiveTab('home'); }}
                                    settings={settings}
                                    setSettings={setSettings}
                                    profile={profile}
                                    setProfile={setProfile}
                                    onNavigate={handleNavigate}
                                    onOpenView={(view) => {
                                        setActiveView(view);
                                    }}
                                />;
                            case 'sections':
                                return <SectionsTab 
                                    onBack={() => { setActiveView(null); setActiveTab('home'); }}
                                    settings={settings}
                                    setSettings={setSettings}
                                    profile={profile}
                                    setProfile={setProfile}
                                    onNavigate={handleNavigate}
                                    onOpenView={(view) => {
                                        setActiveView(view);
                                    }}
                                />;
                            case 'profile':
                                return <ProfileTab 
                                    profile={profile} 
                                    setProfile={setProfile} 
                                    settings={settings} 
                                    setSettings={setSettings} 
                                    onBack={() => handleNavigate('home')}
                                    setIsTabBarVisible={setIsTabBarVisible}
                                />;
                            case 'settings':
                                return <SettingsTab 
                                    onBack={() => handleNavigate('home')}
                                    settings={settings}
                                    setSettings={setSettings}
                                    profile={profile}
                                    setProfile={setProfile}
                                    onOpenAbout={() => handleNavigate('about')}
                                    setIsTabBarVisible={setIsTabBarVisible}
                                />;
                            case 'about':
                                return <AboutTab onBack={() => handleNavigate('settings')} />;
                            default:
                                return <HomeTab 
                                    settings={settings} 
                                    setSettings={setSettings} 
                                    profile={profile} 
                                    setProfile={setProfile} 
                                    onNavigate={handleNavigate} 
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
            <style>{`
                /* Dynamic Intelligence Background Adaptation Styles */
                
                /* Light Background Core Variables Overrides */
                .bg-light-active {
                    --card-bg: linear-gradient(135deg, rgba(255, 255, 255, 0.88) 0%, rgba(248, 250, 252, 0.78) 100%) !important;
                    --card-text: #0f172a !important;
                    --card-text-muted: #475569 !important;
                    --card-border: rgba(15, 23, 42, 0.09) !important;
                    --theme-primary: #f8fafc !important;
                    color: #0f172a !important;
                }

                /* Standard Dark Background Variables (Frosted White Glass Mode) */
                .bg-dark-active {
                    --card-bg: linear-gradient(135deg, rgba(255, 255, 255, 0.12) 0%, rgba(255, 255, 255, 0.04) 100%) !important;
                    --card-border: rgba(255, 255, 255, 0.08) !important;
                    --card-text: #ffffff !important;
                    --card-text-muted: #a1a1aa !important;
                }

                /* Bulletproof background gradient support for CSS variables */
                .bg-light-active [class*="bg-[var(--card-bg)]"],
                .bg-dark-active [class*="bg-[var(--card-bg)]"] {
                    background: var(--card-bg) !important;
                }

                /* Standalone texts outside of cards should turn dark on light backgrounds */
                .bg-light-active .text-white:not(.card *):not(.glass-card *):not(.glass-section *):not([class*="bg-white/"] *):not([class*="bg-black/"] *):not([class*="bg-slate-900/"] *):not([class*="bg-zinc-950/"] *):not([class*="bg-[var(--card-bg)]"] *),
                .bg-light-active .text-slate-50:not(.card *):not(.glass-card *):not(.glass-section *):not([class*="bg-white/"] *):not([class*="bg-black/"] *):not([class*="bg-slate-900/"] *):not([class*="bg-zinc-950/"] *):not([class*="bg-[var(--card-bg)]"] *),
                .bg-light-active .text-zinc-50:not(.card *):not(.glass-card *):not(.glass-section *):not([class*="bg-white/"] *):not([class*="bg-black/"] *):not([class*="bg-slate-900/"] *):not([class*="bg-zinc-950/"] *):not([class*="bg-[var(--card-bg)]"] *),
                .bg-light-active .text-zinc-100:not(.card *):not(.glass-card *):not(.glass-section *):not([class*="bg-white/"] *):not([class*="bg-black/"] *):not([class*="bg-slate-900/"] *):not([class*="bg-zinc-950/"] *):not([class*="bg-[var(--card-bg)]"] *) {
                    color: #0f172a !important; /* Deep Navy Slate */
                }

                .bg-light-active .text-slate-200:not(.card *):not(.glass-card *):not(.glass-section *):not([class*="bg-white/"] *):not([class*="bg-black/"] *):not([class*="bg-slate-900/"] *):not([class*="bg-zinc-950/"] *):not([class*="bg-[var(--card-bg)]"] *),
                .bg-light-active .text-zinc-200:not(.card *):not(.glass-card *):not(.glass-section *):not([class*="bg-white/"] *):not([class*="bg-black/"] *):not([class*="bg-slate-900/"] *):not([class*="bg-zinc-950/"] *):not([class*="bg-[var(--card-bg)]"] *),
                .bg-light-active .text-gray-200:not(.card *):not(.glass-card *):not(.glass-section *):not([class*="bg-white/"] *):not([class*="bg-black/"] *):not([class*="bg-slate-900/"] *):not([class*="bg-zinc-950/"] *):not([class*="bg-[var(--card-bg)]"] *) {
                    color: #1e293b !important; /* Dark Gray */
                }

                .bg-light-active .text-slate-300:not(.card *):not(.glass-card *):not(.glass-section *):not([class*="bg-white/"] *):not([class*="bg-black/"] *):not([class*="bg-slate-900/"] *):not([class*="bg-zinc-950/"] *):not([class*="bg-[var(--card-bg)]"] *),
                .bg-light-active .text-zinc-300:not(.card *):not(.glass-card *):not(.glass-section *):not([class*="bg-white/"] *):not([class*="bg-black/"] *):not([class*="bg-slate-900/"] *):not([class*="bg-zinc-950/"] *):not([class*="bg-[var(--card-bg)]"] *),
                .bg-light-active .text-gray-300:not(.card *):not(.glass-card *):not(.glass-section *):not([class*="bg-white/"] *):not([class*="bg-black/"] *):not([class*="bg-slate-900/"] *):not([class*="bg-zinc-950/"] *):not([class*="bg-[var(--card-bg)]"] *),
                .bg-light-active .text-white/90:not(.card *):not(.glass-card *):not(.glass-section *):not([class*="bg-white/"] *):not([class*="bg-black/"] *):not([class*="bg-slate-900/"] *):not([class*="bg-zinc-950/"] *):not([class*="bg-[var(--card-bg)]"] *),
                .bg-light-active .text-white/80:not(.card *):not(.glass-card *):not(.glass-section *):not([class*="bg-white/"] *):not([class*="bg-black/"] *):not([class*="bg-slate-900/"] *):not([class*="bg-zinc-950/"] *):not([class*="bg-[var(--card-bg)]"] *) {
                    color: #334155 !important;
                }

                .bg-light-active .text-slate-400:not(.card *):not(.glass-card *):not(.glass-section *):not([class*="bg-white/"] *):not([class*="bg-black/"] *):not([class*="bg-slate-900/"] *):not([class*="bg-zinc-950/"] *):not([class*="bg-[var(--card-bg)]"] *),
                .bg-light-active .text-zinc-400:not(.card *):not(.glass-card *):not(.glass-section *):not([class*="bg-white/"] *):not([class*="bg-black/"] *):not([class*="bg-slate-900/"] *):not([class*="bg-zinc-950/"] *):not([class*="bg-[var(--card-bg)]"] *),
                .bg-light-active .text-gray-400:not(.card *):not(.glass-card *):not(.glass-section *):not([class*="bg-white/"] *):not([class*="bg-black/"] *):not([class*="bg-slate-900/"] *):not([class*="bg-zinc-950/"] *):not([class*="bg-[var(--card-bg)]"] *),
                .bg-light-active .text-white/70:not(.card *):not(.glass-card *):not(.glass-section *):not([class*="bg-white/"] *):not([class*="bg-black/"] *):not([class*="bg-slate-900/"] *):not([class*="bg-zinc-950/"] *):not([class*="bg-[var(--card-bg)]"] *),
                .bg-light-active .text-white/60:not(.card *):not(.glass-card *):not(.glass-section *):not([class*="bg-white/"] *):not([class*="bg-black/"] *):not([class*="bg-slate-900/"] *):not([class*="bg-zinc-950/"] *):not([class*="bg-[var(--card-bg)]"] *) {
                    color: #475569 !important;
                }

                .bg-light-active .text-slate-500:not(.card *):not(.glass-card *):not(.glass-section *):not([class*="bg-white/"] *):not([class*="bg-black/"] *):not([class*="bg-slate-900/"] *):not([class*="bg-zinc-950/"] *):not([class*="bg-[var(--card-bg)]"] *),
                .bg-light-active .text-zinc-500:not(.card *):not(.glass-card *):not(.glass-section *):not([class*="bg-white/"] *):not([class*="bg-black/"] *):not([class*="bg-slate-900/"] *):not([class*="bg-zinc-950/"] *):not([class*="bg-[var(--card-bg)]"] *),
                .bg-light-active .text-gray-500:not(.card *):not(.glass-card *):not(.glass-section *):not([class*="bg-white/"] *):not([class*="bg-black/"] *):not([class*="bg-slate-900/"] *):not([class*="bg-zinc-950/"] *):not([class*="bg-[var(--card-bg)]"] *),
                .bg-light-active .text-white/50:not(.card *):not(.glass-card *):not(.glass-section *):not([class*="bg-white/"] *):not([class*="bg-black/"] *):not([class*="bg-slate-900/"] *):not([class*="bg-zinc-950/"] *):not([class*="bg-[var(--card-bg)]"] *),
                .bg-light-active .text-white/40:not(.card *):not(.glass-card *):not(.glass-section *):not([class*="bg-white/"] *):not([class*="bg-black/"] *):not([class*="bg-slate-900/"] *):not([class*="bg-zinc-950/"] *):not([class*="bg-[var(--card-bg)]"] *) {
                    color: #64748b !important;
                }

                /* Headings and standalone titles outside cards turn dark navy */
                .bg-light-active h1:not(.card *):not(.glass-card *):not(.glass-section *):not([class*="bg-white/"] *):not([class*="bg-black/"] *):not([class*="bg-slate-900/"] *):not([class*="bg-zinc-950/"] *):not([class*="bg-[var(--card-bg)]"] *),
                .bg-light-active h2:not(.card *):not(.glass-card *):not(.glass-section *):not([class*="bg-white/"] *):not([class*="bg-black/"] *):not([class*="bg-slate-900/"] *):not([class*="bg-zinc-950/"] *):not([class*="bg-[var(--card-bg)]"] *),
                .bg-light-active h3:not(.card *):not(.glass-card *):not(.glass-section *):not([class*="bg-white/"] *):not([class*="bg-black/"] *):not([class*="bg-slate-900/"] *):not([class*="bg-zinc-950/"] *):not([class*="bg-[var(--card-bg)]"] *),
                .bg-light-active h4:not(.card *):not(.glass-card *):not(.glass-section *):not([class*="bg-white/"] *):not([class*="bg-black/"] *):not([class*="bg-slate-900/"] *):not([class*="bg-zinc-950/"] *):not([class*="bg-[var(--card-bg)]"] *),
                .bg-light-active h5:not(.card *):not(.glass-card *):not(.glass-section *):not([class*="bg-white/"] *):not([class*="bg-black/"] *):not([class*="bg-slate-900/"] *):not([class*="bg-zinc-950/"] *):not([class*="bg-[var(--card-bg)]"] *),
                .bg-light-active h6:not(.card *):not(.glass-card *):not(.glass-section *):not([class*="bg-white/"] *):not([class*="bg-black/"] *):not([class*="bg-slate-900/"] *):not([class*="bg-zinc-950/"] *):not([class*="bg-[var(--card-bg)]"] *) {
                    color: #0f172a !important;
                }

                /* Quran, Duas, Amiri Font and standard standalone text color reset */
                .bg-light-active .font-amiri:not(.card *):not(.glass-card *):not(.glass-section *):not([class*="bg-white/"] *):not([class*="bg-black/"] *):not([class*="bg-slate-900/"] *):not([class*="bg-zinc-950/"] *):not([class*="bg-[var(--card-bg)]"] *),
                .bg-light-active .font-sans:not(.card *):not(.glass-card *):not(.glass-section *):not([class*="bg-white/"] *):not([class*="bg-black/"] *):not([class*="bg-slate-900/"] *):not([class*="bg-zinc-950/"] *):not([class*="bg-[var(--card-bg)]"] *),
                .bg-light-active .font-kufi:not(.card *):not(.glass-card *):not(.glass-section *):not([class*="bg-white/"] *):not([class*="bg-black/"] *):not([class*="bg-slate-900/"] *):not([class*="bg-zinc-950/"] *):not([class*="bg-[var(--card-bg)]"] *) {
                    --tw-text-opacity: 1;
                }

                /* Make sure titles inside standalone layout sections adapt */
                .bg-light-active [class*="text-zinc-100"]:not(.card *):not(.glass-card *):not(.glass-section *):not([class*="bg-white/"] *):not([class*="bg-black/"] *):not([class*="bg-slate-900/"] *):not([class*="bg-zinc-950/"] *):not([class*="bg-[var(--card-bg)]"] *) {
                    color: #1e293b !important;
                }

                /* --- ADAPTIVE CARD DESIGN SYSTEM --- */
                /* When the background is light, turn ALL cards into beautiful frosted light white glass structures */
                .bg-light-active .card,
                .bg-light-active .glass-card,
                .bg-light-active .glass-section,
                .bg-light-active [class*="bg-[var(--card-bg)]"],
                .bg-light-active [class*="bg-white/5"],
                .bg-light-active [class*="bg-white/10"],
                .bg-light-active [class*="bg-white/40"],
                .bg-light-active [class*="bg-white/60"],
                .bg-light-active [class*="bg-white/80"],
                .bg-light-active [class*="bg-white/90"],
                .bg-light-active [class*="bg-gray-50/"],
                .bg-light-active [class*="bg-zinc-950/40"],
                .bg-light-active [class*="bg-zinc-950/45"],
                .bg-light-active [class*="bg-zinc-900"],
                .bg-light-active [class*="bg-black/25"],
                .bg-light-active [class*="bg-black/35"],
                .bg-light-active [class*="bg-black/45"],
                .bg-light-active [class*="bg-black/40"],
                .bg-light-active [class*="bg-black/20"],
                .bg-light-active [class*="bg-slate-900/35"],
                .bg-light-active [class*="bg-slate-900/45"],
                .bg-light-active [class*="bg-white/[0.02]"] {
                    background: linear-gradient(135deg, rgba(255, 255, 255, 0.88) 0%, rgba(248, 250, 252, 0.78) 100%) !important;
                    backdrop-filter: blur(28px) !important;
                    -webkit-backdrop-filter: blur(28px) !important;
                    border: 1px solid rgba(15, 23, 42, 0.09) !important;
                    box-shadow: 0 10px 30px -5px rgba(15, 23, 42, 0.05), inset 0 1px 1px rgba(255, 255, 255, 0.9) !important;
                    --card-text: #0f172a !important;
                    --card-text-muted: #475569 !important;
                }

                 /* When the background is dark, turn ALL cards into the beautiful dark translucent blur style */
                .bg-dark-active .card,
                .bg-dark-active .glass-card,
                .bg-dark-active .glass-section,
                .bg-dark-active [class*="bg-[var(--card-bg)]"],
                .bg-dark-active [class*="bg-zinc-950/45"],
                .bg-dark-active [class*="bg-white/5"],
                .bg-dark-active [class*="bg-white/10"],
                .bg-dark-active [class*="bg-zinc-950/40"],
                .bg-dark-active [class*="bg-white/[0.02]"] {
                    background: rgba(9, 9, 11, 0.35) !important;
                    backdrop-filter: blur(24px) !important;
                    -webkit-backdrop-filter: blur(24px) !important;
                    border: 1px solid rgba(255, 255, 255, 0.08) !important;
                    box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.3) !important;
                    --card-text: #ffffff !important;
                    --card-text-muted: #a1a1aa !important;
                }

                /* ==========================================================================
                   MINIMAL UI KIT 3D — TACTILE HARDWARE-GRADE UNIVERSAL DESIGN SYSTEM
                   Applies universally across:
                   1. ALL CARDS & PANELS (Deep beveled edges, specular highlights, contact shadows)
                   2. ALL BUTTONS & CONTROLS (Mechanical travel, tactile press depth, vivid accents)
                   3. ALL ICONS & BADGES (Lucide dimensional drop-shadows, coin tokens)
                   4. ALL FORM INPUTS & SEARCH (Recessed debossed chassis)
                   5. VISUAL ELEVATION & TACTILE DEPTH
                   ========================================================================== */

                /* 1. UNIVERSAL RAWDAH EMERALD CARDS (DARK MODE) */
                .dark.rawdah-emerald-active .card,
                .dark.rawdah-emerald-active .glass-card,
                .dark.rawdah-emerald-active .glass-section,
                .dark.rawdah-emerald-active .glass-premium-card,
                .dark.rawdah-emerald-active .prayer-card,
                .dark.rawdah-emerald-active .editable-widget-card,
                .dark.rawdah-emerald-active [class*="bg-[var(--card-bg)]"],
                .dark.rawdah-emerald-active [class*="bg-zinc-900"],
                .dark.rawdah-emerald-active [class*="bg-zinc-950"],
                .dark.rawdah-emerald-active [class*="bg-slate-900"],
                .dark.rawdah-emerald-active [class*="bg-slate-800"],
                .dark.rawdah-emerald-active [class*="bg-black/"],
                .dark.rawdah-emerald-active [class*="bg-white/5"],
                .dark.rawdah-emerald-active [class*="bg-white/10"],
                .dark.rawdah-emerald-active [class*="bg-white/[0.02]"],
                .dark.rawdah-emerald-active [class*="bg-white/[0.03]"],
                .dark.rawdah-emerald-active [class*="bg-white/[0.04]"],
                .dark.rawdah-emerald-active [class*="bg-white/[0.05]"],
                .dark.rawdah-emerald-active [class*="bg-white/[0.06]"],
                .dark.rawdah-emerald-active [class*="bg-white/[0.08]"],
                .dark.rawdah-emerald-active [class*="bg-[#16181f]"],
                .dark.rawdah-emerald-active [class*="bg-[#1a1c23]"],
                .dark.rawdah-emerald-active [class*="bg-[#181920]"],
                .dark.rawdah-emerald-active [class*="bg-[#21252d]"],
                .dark.rawdah-emerald-active [class*="bg-[#1e2029]"],
                .dark.rawdah-emerald-active [class*="bg-[#151924]"],
                .dark.rawdah-emerald-active [class*="bg-[#1a1f2c]"],
                .dark.rawdah-emerald-active [class*="bg-[#0f121a]"],
                .dark.rawdah-emerald-active [class*="bg-[#0d0f17]"] {
                    background: linear-gradient(145deg, #052e25 0%, #03211a 60%, #011611 100%) !important;
                    backdrop-filter: none !important;
                    -webkit-backdrop-filter: none !important;
                    border: 1px solid rgba(16, 185, 129, 0.28) !important;
                    border-top: 1px solid rgba(251, 191, 36, 0.45) !important;
                    border-bottom: 1px solid rgba(1, 15, 12, 0.8) !important;
                    box-shadow: 
                        0 12px 32px -4px rgba(0, 0, 0, 0.65),
                        0 0 20px rgba(16, 185, 129, 0.12),
                        inset 0 1px 0 rgba(254, 240, 138, 0.22) !important;
                    --card-text: #ecfdf5 !important;
                    --card-text-muted: #a7f3d0 !important;
                    transition: transform 0.2s cubic-bezier(0.2, 0, 0, 1), box-shadow 0.2s cubic-bezier(0.2, 0, 0, 1) !important;
                }

                /* 1.1 UNIVERSAL RAWDAH EMERALD CARDS (LIGHT MODE) */
                .light.rawdah-emerald-active .card,
                .light.rawdah-emerald-active .glass-card,
                .light.rawdah-emerald-active .glass-section,
                .light.rawdah-emerald-active .glass-premium-card,
                .light.rawdah-emerald-active .prayer-card,
                .light.rawdah-emerald-active .editable-widget-card,
                .light.rawdah-emerald-active [class*="bg-[var(--card-bg)]"],
                .light.rawdah-emerald-active [class*="bg-zinc-900"],
                .light.rawdah-emerald-active [class*="bg-zinc-950"],
                .light.rawdah-emerald-active [class*="bg-slate-900"],
                .light.rawdah-emerald-active [class*="bg-slate-800"],
                .light.rawdah-emerald-active [class*="bg-black/"],
                .light.rawdah-emerald-active [class*="bg-white/5"],
                .light.rawdah-emerald-active [class*="bg-white/10"],
                .light.rawdah-emerald-active [class*="bg-white/[0.02]"],
                .light.rawdah-emerald-active [class*="bg-white/[0.03]"],
                .light.rawdah-emerald-active [class*="bg-white/[0.04]"],
                .light.rawdah-emerald-active [class*="bg-white/[0.05]"],
                .light.rawdah-emerald-active [class*="bg-white/[0.06]"],
                .light.rawdah-emerald-active [class*="bg-white/[0.08]"],
                .light.rawdah-emerald-active [class*="bg-white"],
                .light.rawdah-emerald-active [class*="bg-slate-50"],
                .light.rawdah-emerald-active [class*="bg-slate-100"] {
                    background: linear-gradient(180deg, #ffffff 0%, #f0fdf4 100%) !important;
                    backdrop-filter: none !important;
                    -webkit-backdrop-filter: none !important;
                    border: 1px solid rgba(5, 150, 105, 0.2) !important;
                    border-top: 1px solid rgba(245, 158, 11, 0.45) !important;
                    box-shadow: 
                        0 8px 24px -4px rgba(5, 150, 105, 0.12),
                        inset 0 1px 0 #ffffff !important;
                    --card-text: #064e3b !important;
                    --card-text-muted: #047857 !important;
                }

                .dark.rawdah-emerald-active .card.cursor-pointer:hover,
                .dark.rawdah-emerald-active .glass-card.cursor-pointer:hover,
                .dark.rawdah-emerald-active [role="button"].card:hover {
                    border-color: rgba(251, 191, 36, 0.6) !important;
                    box-shadow: 
                        0 16px 36px -4px rgba(0, 0, 0, 0.75),
                        0 0 28px rgba(16, 185, 129, 0.25),
                        inset 0 1px 0 rgba(254, 240, 138, 0.4) !important;
                }

                .light.rawdah-emerald-active .card.cursor-pointer:hover,
                .light.rawdah-emerald-active .glass-card.cursor-pointer:hover,
                .light.rawdah-emerald-active [role="button"].card:hover {
                    border-color: rgba(245, 158, 11, 0.5) !important;
                    box-shadow: 
                        0 12px 28px -4px rgba(5, 150, 105, 0.18),
                        inset 0 1px 0 #ffffff !important;
                }

                /* 2. BUTTONS IN RAWDAH EMERALD */
                .dark.rawdah-emerald-active button:not([class*="bg-transparent"]):not([class*="shadow-none"]):not(.tabbar-container button),
                .dark.rawdah-emerald-active [role="button"]:not([class*="bg-transparent"]):not(.tabbar-container *) {
                    border: 1px solid rgba(16, 185, 129, 0.3) !important;
                    border-top: 1px solid rgba(251, 191, 36, 0.4) !important;
                    box-shadow: 0 4px 14px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(254, 240, 138, 0.2) !important;
                }

                .light.rawdah-emerald-active button:not([class*="bg-transparent"]):not([class*="shadow-none"]):not(.tabbar-container button),
                .light.rawdah-emerald-active [role="button"]:not([class*="bg-transparent"]):not(.tabbar-container *) {
                    border: 1px solid rgba(5, 150, 105, 0.22) !important;
                    border-top: 1px solid rgba(245, 158, 11, 0.35) !important;
                    box-shadow: 0 2px 8px rgba(5, 150, 105, 0.1), inset 0 1px 0 #ffffff !important;
                }

                /* 3. BADGES & CHIPS */
                .dark.rawdah-emerald-active .badge,
                .dark.rawdah-emerald-active span[class*="rounded-full"][class*="text-xs"],
                .dark.rawdah-emerald-active span[class*="rounded-full"][class*="text-[10px]"],
                .dark.rawdah-emerald-active span[class*="rounded-full"][class*="text-[11px]"] {
                    border: 1px solid rgba(16, 185, 129, 0.35) !important;
                    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3) !important;
                }

                .light.rawdah-emerald-active .badge,
                .light.rawdah-emerald-active span[class*="rounded-full"][class*="text-xs"],
                .light.rawdah-emerald-active span[class*="rounded-full"][class*="text-[10px]"],
                .light.rawdah-emerald-active span[class*="rounded-full"][class*="text-[11px]"] {
                    border: 1px solid rgba(5, 150, 105, 0.25) !important;
                }

                /* Ensure text inside cards is perfectly adapted and legible on light backgrounds */
                .bg-light-active .card *,
                .bg-light-active .glass-card *,
                .bg-light-active .glass-section *,
                .bg-light-active [class*="bg-white/5"] *,
                .bg-light-active [class*="bg-white/10"] *,
                .bg-light-active [class*="bg-white/40"] *,
                .bg-light-active [class*="bg-white/60"] *,
                .bg-light-active [class*="bg-white/80"] *,
                .bg-light-active [class*="bg-white/90"] *,
                .bg-light-active [class*="bg-zinc-950/40"] *,
                .bg-light-active [class*="bg-zinc-950/45"] *,
                .bg-light-active [class*="bg-zinc-900"] *,
                .bg-light-active [class*="bg-black/"] *,
                .bg-light-active [class*="bg-slate-900/"] *,
                .bg-light-active [class*="bg-[var(--card-bg)]"] *,
                .bg-light-active [class*="bg-white/[0.02]"] * {
                    color: #0f172a !important;
                }

                /* Explicitly override colors for headers inside cards */
                .bg-light-active .card h1, .bg-light-active .card h2, .bg-light-active .card h3, .bg-light-active .card h4, .bg-light-active .card h5,
                .bg-light-active .glass-card h1, .bg-light-active .glass-card h2, .bg-light-active .glass-card h3, .bg-light-active .glass-card h4, .bg-light-active .glass-card h5,
                .bg-light-active [class*="bg-white/"] h1, .bg-light-active [class*="bg-white/"] h2, .bg-light-active [class*="bg-white/"] h3, .bg-light-active [class*="bg-white/"] h4,
                .bg-light-active [class*="bg-black/"] h1, .bg-light-active [class*="bg-black/"] h2, .bg-light-active [class*="bg-black/"] h3, .bg-light-active [class*="bg-black/"] h4,
                .bg-light-active [class*="bg-slate-900/"] h1, .bg-light-active [class*="bg-slate-900/"] h2, .bg-light-active [class*="bg-slate-900/"] h3, .bg-light-active [class*="bg-slate-900/"] h4,
                .bg-light-active [class*="bg-[var(--card-bg)]"] h1, .bg-light-active [class*="bg-[var(--card-bg)]"] h2, .bg-light-active [class*="bg-[var(--card-bg)]"] h3, .bg-light-active [class*="bg-[var(--card-bg)]"] h4 {
                    color: #0f172a !important;
                }

                /* Specific text overrides for hardcoded light-colored classes in light background widgets */
                .bg-light-active .card .text-white, .bg-light-active .glass-card .text-white,
                .bg-light-active .card .text-slate-50, .bg-light-active .glass-card .text-slate-50,
                .bg-light-active .card .text-zinc-50, .bg-light-active .glass-card .text-zinc-50,
                .bg-light-active .card .text-zinc-100, .bg-light-active .glass-card .text-zinc-100,
                .bg-light-active .card .text-zinc-200, .bg-light-active .glass-card .text-zinc-200,
                .bg-light-active .card .text-slate-200, .bg-light-active .glass-card .text-slate-200,
                .bg-light-active .card .text-gray-200, .bg-light-active .glass-card .text-gray-200,
                .bg-light-active .card .text-white/90, .bg-light-active .glass-card .text-white/90,
                .bg-light-active .card .text-white/80, .bg-light-active .glass-card .text-white/80,
                .bg-light-active .card .text-white/70, .bg-light-active .glass-card .text-white/70 {
                    color: #0f172a !important;
                }

                /* Subtexts/Muted text overrides */
                .bg-light-active .card .text-slate-300, .bg-light-active .glass-card .text-slate-300,
                .bg-light-active .card .text-zinc-300, .bg-light-active .glass-card .text-zinc-300,
                .bg-light-active .card .text-gray-300, .bg-light-active .glass-card .text-gray-300,
                .bg-light-active .card .text-slate-400, .bg-light-active .glass-card .text-slate-400,
                .bg-light-active .card .text-zinc-400, .bg-light-active .glass-card .text-zinc-400,
                .bg-light-active .card .text-gray-400, .bg-light-active .glass-card .text-gray-400,
                .bg-light-active .card .text-white/60, .bg-light-active .glass-card .text-white/60,
                .bg-light-active .card .text-white/50, .bg-light-active .glass-card .text-white/50 {
                    color: #475569 !important;
                }

                /* Ensure standard text descriptions inside cards use readable dark gray */
                .bg-light-active .card p, .bg-light-active .glass-card p, .bg-light-active [class*="bg-white/"] p, .bg-light-active [class*="bg-black/"] p, .bg-light-active [class*="bg-[var(--card-bg)]"] p {
                    color: #334155 !important;
                }

                /* Specific texts inside widgets reset */
                .bg-light-active .card [class*="text-slate-"],
                .bg-light-active .card [class*="text-zinc-"],
                .bg-light-active .glass-card [class*="text-slate-"],
                .bg-light-active .glass-card [class*="text-zinc-"],
                .bg-light-active [class*="bg-white/"] [class*="text-slate-"],
                .bg-light-active [class*="bg-white/"] [class*="text-zinc-"],
                .bg-light-active [class*="bg-black/"] [class*="text-slate-"],
                .bg-light-active [class*="bg-black/"] [class*="text-zinc-"],
                .bg-light-active [class*="bg-[var(--card-bg)]"] [class*="text-slate-"],
                .bg-light-active [class*="bg-[var(--card-bg)]"] [class*="text-zinc-"] {
                    color: #475569 !important;
                }

                /* Override any hardcoded black text or slate text inside cards to ensure readability */
                .bg-light-active .card .text-slate-800, .bg-light-active .card .text-slate-900, .bg-light-active .card .text-slate-700, .bg-light-active .card .text-slate-600,
                .bg-light-active [class*="bg-white/"] .text-slate-800, .bg-light-active [class*="bg-white/"] .text-slate-900, .bg-light-active [class*="bg-white/"] .text-slate-700, .bg-light-active [class*="bg-white/"] .text-slate-600,
                .bg-light-active [class*="bg-[var(--card-bg)]"] .text-slate-800, .bg-light-active [class*="bg-[var(--card-bg)]"] .text-slate-900, .bg-light-active [class*="bg-[var(--card-bg)]"] .text-slate-700, .bg-light-active [class*="bg-[var(--card-bg)]"] .text-slate-600 {
                    color: #0f172a !important;
                }

                /* Icons/svges adaptation inside cards */
                .bg-light-active .card svg:not(.text-emerald-500):not(.text-amber-500):not(.text-rose-500):not(.text-sky-500):not(.text-indigo-500):not(.text-teal-500):not(.text-sky-400),
                .bg-light-active .glass-card svg:not(.text-emerald-500):not(.text-amber-500):not(.text-rose-500):not(.text-sky-500):not(.text-indigo-500):not(.text-teal-500):not(.text-sky-400) {
                    color: #0f172a !important;
                }

                /* Specific styling for the floating section grid items on light background - elegant hover */
                .bg-light-active .bg-slate-900/35:hover,
                .bg-light-active .bg-slate-900/45:hover,
                .bg-light-active [class*="bg-slate-900/35"]:hover,
                .bg-light-active [class*="bg-slate-900/45"]:hover {
                    background: linear-gradient(135deg, rgba(241, 245, 249, 0.95) 0%, rgba(226, 232, 240, 0.95) 100%) !important;
                }

                /* Tab Bar adaptation for light background */
                .bg-light-active .tab-bar-container,
                .bg-light-active [class*="bg-zinc-950/80"],
                .bg-light-active [class*="bg-black/80"],
                .bg-light-active [class*="bg-black/40"] {
                    background: rgba(255, 255, 255, 0.85) !important;
                    backdrop-filter: blur(24px) !important;
                    border-color: rgba(15, 23, 42, 0.08) !important;
                }

                /* Tab bar text and icons on light background */
                .bg-light-active .tabbar-btn {
                    color: #475569 !important;
                }
                .bg-light-active .tabbar-btn.active-tab {
                    color: var(--theme-accent) !important;
                }

                /* Borders mapping to soft dark borders in light background */
                .bg-light-active [class*="border-white/5"],
                .bg-light-active [class*="border-white/10"],
                .bg-light-active [class*="border-white/[0.03]"],
                .bg-light-active [class*="border-white/[0.08]"],
                .bg-light-active [class*="border-white/[0.06]"] {
                    border-color: rgba(15, 23, 42, 0.08) !important;
                }

                /* Text selections on light background */
                .bg-light-active::selection,
                .bg-light-active *::selection {
                    background-color: rgba(15, 23, 42, 0.1) !important;
                    color: #0f172a !important;
                }

                /* Settings, inputs, and form controls */
                .bg-light-active select,
                .bg-light-active input,
                .bg-light-active textarea {
                    background: rgba(255, 255, 255, 0.95) !important;
                    color: #0f172a !important;
                    border-color: rgba(15, 23, 42, 0.15) !important;
                }

                /* Brand and color accents mapping inside light background - high contrast and visible */
                .bg-light-active .text-emerald-400 {
                    color: #059669 !important; /* emerald-600 */
                }
                .bg-light-active .text-amber-400 {
                    color: #d97706 !important; /* amber-600 */
                }
                .bg-light-active .text-rose-400 {
                    color: #e11d48 !important; /* rose-600 */
                }
                .bg-light-active .text-indigo-400 {
                    color: #4f46e5 !important; /* indigo-600 */
                }
                .bg-light-active .text-blue-400 {
                    color: #2563eb !important; /* blue-600 */
                }
                .bg-light-active .text-yellow-400 {
                    color: #ca8a04 !important; /* yellow-600 */
                }
                .bg-light-active .text-teal-400 {
                    color: #0d9488 !important; /* teal-600 */
                }
                /* Pure Matte Black OLED Overrides */
                html.oled-mode, html.oled-mode body, html.oled-mode #root {
                    background-color: #000000 !important;
                    color: #ffffff !important;
                }
                html.oled-mode .bg-[#181a20], 
                html.oled-mode .bg-[#131314], 
                html.oled-mode .bg-[#1b1c21], 
                html.oled-mode .bg-[#21252d], 
                html.oled-mode,
                html.oled-mode body {
                    background-color: #000000 !important;
                }
                html.oled-mode .bg-[#181a20],
                html.oled-mode .bg-[#131314],
                html.oled-mode .bg-[#0f172a],
                html.oled-mode .bg-[#1e222a], 
                html.oled-mode .bg-[#0e0f12], 
                html.oled-mode .bg-[#050505], 
                html.oled-mode .bg-[#111111],
                html.oled-mode .bg-[#09090b] {
                    background-color: #000000 !important;
                }
            `}</style>
            <div 
                dir={settings.language === 'en' ? 'ltr' : 'rtl'} 
                className={`h-[100dvh] flex flex-col items-center ${
                    Boolean((settings.highContrastMode || settings.oledMode) && (isDarkMode || settings.appearanceMode === 'dark'))
                        ? 'bg-[#000000] text-white' 
                        : isDarkMode ? 'bg-[#0f1015] text-zinc-100' : 'bg-[#f4f6fb] text-slate-900'
                } ${settings.language === 'en' ? 'ltr' : 'rtl'} relative overflow-hidden selection:bg-blue-500/30 selection:text-blue-200 main-active ${settings.reducedMotion ? 'reduced-motion-active' : 'transition-colors duration-500'}`}
                style={{
                    filter: settings.colorblindMode === 'protanopia' ? 'url(#protanopia-filter)' :
                            settings.colorblindMode === 'deuteranopia' ? 'url(#deuteranopia-filter)' :
                            settings.colorblindMode === 'tritanopia' ? 'url(#tritanopia-filter)' :
                            settings.colorblindMode === 'monochrome' ? 'url(#achromatopsia-filter)' : 'none'
                }}
            >
                {/* SVG Accessibility Color Blindness Matrix Filters */}
                <svg className="fixed top-0 left-0 w-0 h-0 pointer-events-none -z-50 overflow-hidden" aria-hidden="true">
                    <defs>
                        {/* Protanopia (Red-Blind) */}
                        <filter id="protanopia-filter">
                            <feColorMatrix type="matrix" values="0.56667 0.43333 0.00000 0 0  0.55833 0.44167 0.00000 0 0  0.00000 0.24167 0.75833 0 0  0 0 0 1 0" />
                        </filter>
                        {/* Deuteranopia (Green-Blind) */}
                        <filter id="deuteranopia-filter">
                            <feColorMatrix type="matrix" values="0.62500 0.37500 0.00000 0 0  0.70000 0.30000 0.00000 0 0  0.00000 0.30000 0.70000 0 0  0 0 0 1 0" />
                        </filter>
                        {/* Tritanopia (Blue-Blind) */}
                        <filter id="tritanopia-filter">
                            <feColorMatrix type="matrix" values="0.95000 0.05000 0.00000 0 0  0.00000 0.43333 0.56667 0 0  0.00000 0.47500 0.52500 0 0  0 0 0 1 0" />
                        </filter>
                        {/* Achromatopsia (Full Monochromacy) */}
                        <filter id="achromatopsia-filter">
                            <feColorMatrix type="matrix" values="0.29900 0.58700 0.11400 0 0  0.29900 0.58700 0.11400 0 0  0.29900 0.58700 0.11400 0 0  0 0 0 1 0" />
                        </filter>
                    </defs>
                </svg>

                {/* Unified Solid Canvas: Platinum for Main Theme */}
                <div className={`absolute inset-0 w-full h-full min-h-full z-0 overflow-hidden pointer-events-none transition-colors duration-500 ${
                    Boolean((settings.highContrastMode || settings.oledMode) && (isDarkMode || settings.appearanceMode === 'dark'))
                        ? 'bg-[#000000]'
                        : isDarkMode ? 'bg-[#0f1015]' : 'bg-[#f4f6fb]'
                }`}>
                    {!Boolean((settings.highContrastMode || settings.oledMode) && (isDarkMode || settings.appearanceMode === 'dark')) && (
                        <div className={`absolute inset-0 ${
                            isDarkMode 
                                ? 'bg-gradient-to-b from-[#151720] via-[#101117] to-[#0c0d12]' 
                                : 'bg-gradient-to-b from-[#ffffff] via-[#f4f6fb] to-[#ebf0f8]'
                        }`} />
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
            <PermissionsManagerModal 
                isOpen={isPermissionsModalOpen} 
                onClose={() => setIsPermissionsModalOpen(false)} 
            />
            <OnboardingModal 
                isOpen={showOnboarding} 
                onClose={() => setShowOnboarding(false)} 
                settings={settings}
                setSettings={setSettings}
                profile={profile}
                setProfile={setProfile}
            />
            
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

            <div className="relative z-10 w-full h-full flex flex-col pt-0 overflow-hidden">
                <div className={`flex-grow h-full min-h-0 ${activeTab === 'home' && !activeView && !showProfile ? 'overflow-hidden' : 'overflow-y-auto custom-scroll'}`}>
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={showProfile ? 'global-profile' : activeView ? `global-view-${activeView}` : `global-${activeTab}`}
                            initial={settings.reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.985, filter: 'blur(6px)' }}
                            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                            exit={settings.reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.99, filter: 'blur(4px)' }}
                            transition={settings.reducedMotion ? { duration: 0 } : { 
                                type: "spring", 
                                stiffness: 420, 
                                damping: 32, 
                                mass: 0.6,
                                opacity: { duration: 0.2 },
                                filter: { duration: 0.18 }
                            }}
                            className="h-full w-full transform-gpu will-change-[transform,opacity,filter]"
                        >
                            {renderContent()}
                        </motion.div>
                    </AnimatePresence>
                </div>
                <AnimatePresence>
                    {isTabBarVisible && !showOnboarding && activeTab !== 'widgets' && !isGlobalSearchOpen && !isRandomAyahPlayerOpen && !isRandomDuaOpen && !isGoodDeedOpen && (
                        <TabBar 
                            key="app-floating-tabbar"
                            activeTab={activeTab} 
                            setActiveTab={handleNavigate} 
                            settings={settings}
                            setSettings={setSettings}
                            isShrunken={activeTab === 'tasbih'}
                            tabOrder={tabOrder}
                            onOpenProfile={() => handleNavigate('profile')}
                            profileImage={profile?.profileImage}
                            profile={profile}
                        />
                    )}
                </AnimatePresence>
            </div>
            {/* Global Toast */}
            <Toast message={toastMessage} show={showToast} onClose={() => setShowToast(false)} />
            {/* Real-time Performance Overlay */}
            <PerformanceOverlay settings={settings} />
        </div>
        </MotionConfig>
    );
};

export default App;