import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Tab, Settings, Profile } from "../types";
import { 
  Home, 
  BookOpenText, 
  HandHeart, 
  Settings as SettingsIcon, 
  Sparkles, 
  Volume2, 
  Heart, 
  Gift, 
  Compass, 
  Search,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  User,
  CircleDashed,
  Calendar,
  Radio,
  BookOpen,
  ListTodo,
  HelpCircle,
  History,
  Award,
  Eye,
  EyeOff,
  Sliders,
  Palette,
  LayoutGrid,
  Upload,
  Zap,
  Clock,
  Coins,
  Tv
} from "lucide-react";

interface TabBarProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  settings: Settings;
  setSettings: React.Dispatch<React.SetStateAction<Settings>>;
  isShrunken?: boolean;
  tabOrder?: Tab[];
  profileImage?: string;
  onOpenProfile?: () => void;
  profile?: Profile;
}

const hexToRgba = (hex: string, alphaPercent: number): string => {
  let c = hex.substring(1).trim();
  if (c.length === 3) {
    c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
  }
  const r = parseInt(c.substring(0, 2), 16) || 0;
  const g = parseInt(c.substring(2, 4), 16) || 0;
  const b = parseInt(c.substring(4, 6), 16) || 0;
  return `rgba(${r}, ${g}, ${b}, ${alphaPercent / 100})`;
};

const TabBar: React.FC<TabBarProps> = ({
  activeTab,
  setActiveTab,
  settings,
  setSettings,
  isShrunken,
  profileImage,
  onOpenProfile,
  profile,
}) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDhikrMode, setIsDhikrMode] = useState(false);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const [isWidgetCustomizeOpen, setIsWidgetCustomizeOpen] = useState(false);
  const [customizingTarget, setCustomizingTarget] = useState<'tabbar' | 'widgets'>('tabbar');
  const [isBgCustomizeOpen, setIsBgCustomizeOpen] = useState(false);
  const [isQuickActionsCustomizeOpen, setIsQuickActionsCustomizeOpen] = useState(false);
  const [dhikrCount, setDhikrCount] = useState(0);
  const [selectedDhikrIndex, setSelectedDhikrIndex] = useState(0);

  const isAr = settings.language !== "en";

  const handleTabBarValueChange = (key: 'tabBarBlur' | 'tabBarOpacity' | 'tabBarGlass' | 'tabBarFrosted' | 'tabBarBorderRadius' | 'tabBarBorderIntensity', val: number) => {
    setSettings(prev => {
      const next = { ...prev, [key]: val };
      if (prev.syncTabBarAndWidgets !== false) {
        if (key === 'tabBarBlur') next.widgetGlassBlur = val;
        if (key === 'tabBarOpacity') next.widgetGlassOpacity = val;
        if (key === 'tabBarGlass') next.widgetGlass = val;
        if (key === 'tabBarFrosted') next.widgetFrosted = val;
        if (key === 'tabBarBorderRadius') next.widgetBorderRadius = val === 99 ? 28 : Math.max(8, Math.min(44, val));
        if (key === 'tabBarBorderIntensity') next.widgetBorderIntensity = val;
      }
      return next;
    });
  };

  const handleWidgetValueChange = (key: 'widgetGlassBlur' | 'widgetGlassOpacity' | 'widgetGlass' | 'widgetFrosted' | 'widgetBorderRadius' | 'widgetBorderIntensity', val: number) => {
    setSettings(prev => {
      const next = { ...prev, [key]: val };
      if (prev.syncTabBarAndWidgets !== false) {
        if (key === 'widgetGlassBlur') next.tabBarBlur = val;
        if (key === 'widgetGlassOpacity') next.tabBarOpacity = val;
        if (key === 'widgetGlass') next.tabBarGlass = val;
        if (key === 'widgetFrosted') next.tabBarFrosted = val;
        if (key === 'widgetBorderRadius') next.tabBarBorderRadius = val;
        if (key === 'widgetBorderIntensity') next.tabBarBorderIntensity = val;
      }
      return next;
    });
  };

  const dhikrPhrases = [
    { ar: "سُبْحَانَ اللَّهِ", en: "Subhan Allah" },
    { ar: "الْحَمْدُ لِلَّهِ", en: "Alhamdulillah" },
    { ar: "اللَّهُ أَكْبَرُ", en: "Allahu Akbar" },
    { ar: "لَا إِلٰهَ إِلَّا اللَّهُ", en: "La ilaha illa Allah" },
    { ar: "أَسْتَغْفِرُ اللَّهَ", en: "Astaghfirullah" },
    { ar: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ", en: "La hawla wa la quwwata illa billah" }
  ];

  const barSize = settings.tabBarSize || 'medium';
  const blurValue = settings.tabBarBlur !== undefined ? settings.tabBarBlur : 24;
  const opacityValue = settings.tabBarOpacity !== undefined ? settings.tabBarOpacity : 30;
  const glassValue = settings.tabBarGlass !== undefined ? settings.tabBarGlass : 20;
  const frostedValue = settings.tabBarFrosted !== undefined ? settings.tabBarFrosted : 15;
  const borderRadiusValue = settings.tabBarBorderRadius !== undefined ? settings.tabBarBorderRadius : 99;
  const borderIntensityValue = settings.tabBarBorderIntensity !== undefined ? settings.tabBarBorderIntensity : 8;

  const widgetBlurValue = settings.widgetGlassBlur !== undefined ? settings.widgetGlassBlur : 24;
  const widgetOpacityValue = settings.widgetGlassOpacity !== undefined ? settings.widgetGlassOpacity : 30;
  const widgetGlassValue = settings.widgetGlass !== undefined ? settings.widgetGlass : 20;
  const widgetFrostedValue = settings.widgetFrosted !== undefined ? settings.widgetFrosted : 15;
  const widgetBorderRadiusValue = settings.widgetBorderRadius !== undefined ? settings.widgetBorderRadius : 28;
  const widgetBorderIntensityValue = settings.widgetBorderIntensity !== undefined ? settings.widgetBorderIntensity : 8;

  const isSynced = settings.syncTabBarAndWidgets !== false;
  const activeTarget = isSynced ? 'tabbar' : customizingTarget;

  // Resolve current slider values based on active target
  const activeBlur = activeTarget === 'tabbar' ? blurValue : widgetBlurValue;
  const activeOpacity = activeTarget === 'tabbar' ? opacityValue : widgetOpacityValue;
  const activeGlass = activeTarget === 'tabbar' ? glassValue : widgetGlassValue;
  const activeFrosted = activeTarget === 'tabbar' ? frostedValue : widgetFrostedValue;
  const activeBorderRadius = activeTarget === 'tabbar' ? borderRadiusValue : widgetBorderRadiusValue;
  const activeBorderIntensity = activeTarget === 'tabbar' ? borderIntensityValue : widgetBorderIntensityValue;

  // Handle slider changes
  const handleBlurChange = (val: number) => {
    if (activeTarget === 'tabbar') {
      handleTabBarValueChange('tabBarBlur', val);
    } else {
      handleWidgetValueChange('widgetGlassBlur', val);
    }
  };
  const handleOpacityChange = (val: number) => {
    if (activeTarget === 'tabbar') {
      handleTabBarValueChange('tabBarOpacity', val);
    } else {
      handleWidgetValueChange('widgetGlassOpacity', val);
    }
  };
  const handleGlassChange = (val: number) => {
    if (activeTarget === 'tabbar') {
      handleTabBarValueChange('tabBarGlass', val);
    } else {
      handleWidgetValueChange('widgetGlass', val);
    }
  };
  const handleFrostedChange = (val: number) => {
    if (activeTarget === 'tabbar') {
      handleTabBarValueChange('tabBarFrosted', val);
    } else {
      handleWidgetValueChange('widgetFrosted', val);
    }
  };
  const handleBorderRadiusChange = (val: number) => {
    if (activeTarget === 'tabbar') {
      handleTabBarValueChange('tabBarBorderRadius', val);
    } else {
      handleWidgetValueChange('widgetBorderRadius', val);
    }
  };
  const handleBorderIntensityChange = (val: number) => {
    if (activeTarget === 'tabbar') {
      handleTabBarValueChange('tabBarBorderIntensity', val);
    } else {
      handleWidgetValueChange('widgetBorderIntensity', val);
    }
  };
  
  const heightClass = 
    barSize === 'small' ? 'h-[46px]' : 
    barSize === 'large' ? 'h-[68px]' : 
    'h-[58px]';

  const iconSize = 
    barSize === 'small' ? 'w-[14px] h-[14px]' : 
    barSize === 'large' ? 'w-[22px] h-[22px]' : 
    'w-[18px] h-[18px]';

  const labelClass = 
    barSize === 'small' ? 'text-[7.5px]' : 
    barSize === 'large' ? 'text-[10px]' : 
    'text-[9px]';

  const profileSize = 
    barSize === 'small' ? 'w-[28px] h-[28px]' : 
    barSize === 'large' ? 'w-[42px] h-[42px]' : 
    'w-[36px] h-[36px]';

  const profileIconSize = 
    barSize === 'small' ? 'w-[13px] h-[13px]' : 
    barSize === 'large' ? 'w-[18px] h-[18px]' : 
    'w-[16px] h-[16px]';

  const btnPadding = 
    barSize === 'small' ? 'py-0.5' : 
    barSize === 'large' ? 'py-1.5' : 
    'py-1';

  // Map our Tab items with appropriate icons requested by user
  const leftTabs = [
    { id: "home" as Tab, label: isAr ? "الرئيسية" : "Home", Icon: Home },
    { id: "quran" as Tab, label: isAr ? "القرآن الكريم" : "Quran", Icon: BookOpenText }
  ];

  const rightTabs = [
    { id: "duas" as Tab, label: isAr ? "الأدعية" : "Duas", Icon: HandHeart },
    { id: "settings" as Tab, label: isAr ? "الإعدادات" : "Settings", Icon: SettingsIcon }
  ];

  const hiddenTabs = settings.hiddenTabs || [];
  const leftTabsFiltered = leftTabs.filter(tab => !hiddenTabs.includes(tab.id));
  const rightTabsFiltered = rightTabs.filter(tab => !hiddenTabs.includes(tab.id));

  const toggleTabVisibility = (tabId: Tab) => {
    const currentHidden = settings.hiddenTabs || [];
    const isCurrentlyHidden = currentHidden.includes(tabId);
    
    let newHidden: Tab[];
    if (isCurrentlyHidden) {
      newHidden = currentHidden.filter(id => id !== tabId);
    } else {
      const visibleCount = 4 - currentHidden.length;
      if (visibleCount <= 1) {
        return;
      }
      newHidden = [...currentHidden, tabId];
    }
    
    setSettings(prev => ({
      ...prev,
      hiddenTabs: newHidden
    }));
    
    if ("vibrate" in navigator) navigator.vibrate(12);
  };

  const toggleQuickActionVisibility = (actionId: string) => {
    setSettings(prev => {
      const currentHidden = prev.hiddenQuickActions || [];
      const newHidden = currentHidden.includes(actionId)
        ? currentHidden.filter(id => id !== actionId)
        : [...currentHidden, actionId];
      return {
        ...prev,
        hiddenQuickActions: newHidden
      };
    });
    if ("vibrate" in navigator) navigator.vibrate(12);
  };

  const setTabBarSize = (size: 'small' | 'medium' | 'large') => {
    setSettings(prev => ({
      ...prev,
      tabBarSize: size
    }));
    if ("vibrate" in navigator) navigator.vibrate(15);
  };

  const handleTabClick = (tabId: Tab) => {
    setActiveTab(tabId);
  };

  const longPressTimer = useRef<any>(null);
  const isLongPressActive = useRef(false);

  const startPress = () => {
    isLongPressActive.current = false;
    longPressTimer.current = setTimeout(() => {
      isLongPressActive.current = true;
      handleLongPress();
    }, 700); // 700ms for long press
  };

  const endPress = (e: any) => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
    }
  };

  const handleLongPress = () => {
    const isCurrentlyModern = settings.appStyle === 'modern';
    const nextStyle = isCurrentlyModern ? 'classic' : 'modern';
    setSettings(prev => ({
      ...prev,
      appStyle: nextStyle
    }));
    
    if ("vibrate" in navigator) {
      navigator.vibrate([100, 50, 100]);
    }
    
    // Dispatch custom event for cool visual animation feedback
    window.dispatchEvent(new CustomEvent("app-style-transformed", { detail: nextStyle }));
  };

  const handleProfileClick = () => {
    if ("vibrate" in navigator) navigator.vibrate(15);
    setIsMenuOpen(true);
  };

  const triggerGlobalEvent = (eventName: string) => {
    if ("vibrate" in navigator) navigator.vibrate(10);
    window.dispatchEvent(new CustomEvent(eventName));
    setIsMenuOpen(false);
  };

  const navigateToHomeView = (viewName: string) => {
    if ("vibrate" in navigator) navigator.vibrate(10);
    setActiveTab("home");
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent("set-home-view", { detail: viewName }));
    }, 50);
    setIsMenuOpen(false);
  };

  const incrementDhikr = () => {
    if ("vibrate" in navigator) {
      navigator.vibrate(12);
    }
    setDhikrCount(prev => prev + 1);
  };

  const resetDhikr = () => {
    if ("vibrate" in navigator) navigator.vibrate(20);
    setDhikrCount(0);
  };

  const totalVisibleItems = leftTabsFiltered.length + rightTabsFiltered.length + 1;
  const dynamicMaxWidth = 
    totalVisibleItems === 5 ? "max-w-[340px]" :
    totalVisibleItems === 4 ? "max-w-[280px]" :
    totalVisibleItems === 3 ? "max-w-[220px]" :
    totalVisibleItems === 2 ? "max-w-[160px]" :
    "max-w-[110px]";

  const tabGap = 
    barSize === 'small' ? 'gap-3' : 
    barSize === 'large' ? 'gap-6' : 
    'gap-5';

  return (
    <>
      {/* Dynamic Tab Bar Glass Capsule Wrapper to perfectly center it regardless of RTL/Motion layouts */}
      <div className="fixed bottom-4 left-0 right-0 z-[90] flex justify-center pointer-events-none">
        <motion.div
          layout
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 24 }}
          className={`w-[90%] ${dynamicMaxWidth} pointer-events-auto`}
        >
          <div 
            className={`tabbar-container ${heightClass} px-3 flex items-center justify-center ${tabGap} shadow-[0_12px_32px_rgba(0,0,0,0.5)] relative overflow-hidden transition-all duration-300 w-full`}
            style={{
              backdropFilter: `blur(${blurValue}px)`,
              WebkitBackdropFilter: `blur(${blurValue}px)`,
              background: `rgba(9, 9, 11, ${opacityValue / 100})`,
              borderRadius: borderRadiusValue === 99 ? '9999px' : `${borderRadiusValue}px`,
              border: `1px solid rgba(255, 255, 255, ${borderIntensityValue / 100})`
            }}
          >
            {/* Glass reflection overlay */}
            {glassValue > 0 && (
              <div 
                className="absolute inset-0 pointer-events-none transition-opacity duration-300"
                style={{
                  opacity: glassValue / 100,
                  background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0) 50%, rgba(255, 255, 255, 0.04) 100%)'
                }}
              />
            )}

            {/* Frosted white overlay */}
            {frostedValue > 0 && (
              <div 
                className="absolute inset-0 pointer-events-none transition-opacity duration-300 mix-blend-overlay"
                style={{
                  backgroundColor: `rgba(255, 255, 255, ${frostedValue / 200})`
                }}
              />
            )}
          
          {/* Ambient Background Light Spill */}
          <div className="absolute top-0 left-1/4 right-1/4 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none" />

          {/* Left Side Tabs */}
          {leftTabsFiltered.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                className={`relative flex flex-col items-center justify-center transition-all duration-300 ${btnPadding} focus:outline-none select-none ${
                  isActive 
                    ? "text-white scale-105" 
                    : "text-zinc-500 hover:text-zinc-300 active:scale-95"
                }`}
                style={{ minWidth: "44px" }}
              >
                {isActive && (
                  <motion.div
                    layoutId="active-tab-glow"
                    className="absolute inset-0 bg-white/10 rounded-full -z-10"
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  />
                )}
                <tab.Icon className={`${iconSize} mb-0.5 transition-all duration-300`} strokeWidth={isActive ? 2.5 : 2} />
                <span className={`${labelClass} font-bold tracking-tight transition-all duration-300`}>{tab.label}</span>
              </button>
            );
          })}

          {/* Personal Account / Profile Action Button in Center */}
          <div className="flex items-center justify-center px-1 shrink-0">
            <button
              onMouseDown={startPress}
              onTouchStart={startPress}
              onMouseUp={endPress}
              onTouchEnd={endPress}
              onMouseLeave={() => {
                if (longPressTimer.current) clearTimeout(longPressTimer.current);
              }}
              onClick={(e) => {
                if (isLongPressActive.current) {
                  e.preventDefault();
                  e.stopPropagation();
                  return;
                }
                handleProfileClick();
              }}
              className="relative focus:outline-none select-none active:scale-95 transition-all duration-300 group"
            >
              {/* Outer Golden/Amber Ring */}
              <div className="absolute inset-0 -m-[2px] rounded-full bg-gradient-to-tr from-amber-500 via-yellow-400 to-emerald-500 opacity-80 group-hover:opacity-100 group-hover:scale-[1.03] transition-all duration-300 shadow-[0_0_12px_rgba(245,158,11,0.25)]" />
              
              {/* Inner Circle Border */}
              <div className={`relative ${profileSize} flex items-center justify-center rounded-full overflow-hidden border border-black/40 bg-zinc-900 shadow-inner z-10`}>
                {profileImage ? (
                  <img 
                    src={profileImage} 
                    alt="Profile" 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <User className={`${profileIconSize} text-zinc-300 transition-all duration-300`} strokeWidth={2} />
                )}
              </div>

              {/* Tiny Premium Floating Zap Indicator */}
              <div className="absolute -bottom-1 -right-1 bg-gradient-to-tr from-amber-500 to-yellow-400 text-black border border-zinc-950 rounded-full p-[3px] shadow-[0_2px_6px_rgba(0,0,0,0.4)] flex items-center justify-center z-20 transition-transform duration-300 group-hover:scale-110">
                <Zap size={7} className="stroke-[3.5] text-black" />
              </div>
            </button>
          </div>

          {/* Right Side Tabs */}
          {rightTabsFiltered.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                className={`relative flex flex-col items-center justify-center transition-all duration-300 ${btnPadding} focus:outline-none select-none ${
                  isActive 
                    ? "text-white scale-105" 
                    : "text-zinc-500 hover:text-zinc-300 active:scale-95"
                }`}
                style={{ minWidth: "44px" }}
              >
                {isActive && (
                  <motion.div
                    layoutId="active-tab-glow"
                    className="absolute inset-0 bg-white/10 rounded-full -z-10"
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  />
                )}
                <tab.Icon className={`${iconSize} mb-0.5 transition-all duration-300`} strokeWidth={isActive ? 2.5 : 2} />
                <span className={`${labelClass} font-bold tracking-tight transition-all duration-300`}>{tab.label}</span>
              </button>
            );
          })}
          </div>
        </motion.div>
      </div>

      {/* Quick Action Bottom Sheet Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            {/* Backdrop Blur Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setIsMenuOpen(false);
                setIsDhikrMode(false);
              }}
              className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100] pointer-events-auto"
            />

            {/* Bottom Sheet Modal */}
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 220 }}
              className="fixed bottom-0 inset-x-0 max-w-[440px] mx-auto border-t rounded-t-[2.5rem] px-6 pt-5 pb-10 z-[101] shadow-[0_-15px_35px_rgba(0,0,0,0.6)] text-white pointer-events-auto font-sans max-h-[92vh] overflow-y-auto no-scrollbar"
              style={{
                backdropFilter: `blur(${blurValue}px)`,
                WebkitBackdropFilter: `blur(${blurValue}px)`,
                background: `rgba(9, 9, 11, ${(opacityValue / 100) * 0.95})`,
                borderColor: `rgba(255, 255, 255, ${borderIntensityValue / 100})`
              }}
            >
              {/* Glass reflection overlay */}
              {glassValue > 0 && (
                <div 
                  className="absolute inset-0 pointer-events-none transition-opacity duration-300 rounded-t-[2.5rem] z-0"
                  style={{
                    opacity: glassValue / 100,
                    background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0) 50%, rgba(255, 255, 255, 0.04) 100%)'
                  }}
                />
              )}

              {/* Frosted white overlay */}
              {frostedValue > 0 && (
                <div 
                  className="absolute inset-0 pointer-events-none transition-opacity duration-300 mix-blend-overlay rounded-t-[2.5rem] z-0"
                  style={{
                    backgroundColor: `rgba(255, 255, 255, ${frostedValue / 200})`
                  }}
                />
              )}

              {/* Pull handle indicator */}
              <div className="w-12 h-1.5 bg-white/20 rounded-full mx-auto mb-5 relative z-10" />

              <AnimatePresence mode="wait">
                {!isDhikrMode ? (
                  /* STANDARD QUICK ACTIONS GRID */
                  <motion.div
                    key="quick-grid"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="flex flex-col relative z-10"
                  >
                    {/* Quick Profile Section at the very top */}
                    {profile && (
                      <div className="mb-5 p-3.5 bg-white/[0.03] border border-white/10 rounded-3xl flex items-center justify-between gap-3 shadow-[0_8px_30px_rgb(0,0,0,0.3)] relative overflow-hidden backdrop-blur-md">
                        <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 via-transparent to-transparent opacity-50 pointer-events-none" />
                        <div className="flex items-center gap-3">
                          <div className="relative w-11 h-11 rounded-full border border-white/20 overflow-hidden bg-zinc-900 shadow-inner">
                            {profileImage ? (
                              <img src={profileImage} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            ) : (
                              <User className="w-5 h-5 text-zinc-400 absolute inset-0 m-auto" />
                            )}
                            <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-amber-500 rounded-full border border-zinc-950 flex items-center justify-center text-[8px] font-black text-black">
                              {profile.level || 1}
                            </div>
                          </div>
                          <div className="flex flex-col text-left">
                            <span className="text-xs font-black text-white truncate max-w-[140px]">
                              {profile.name || (isAr ? "مستخدم آجر" : "Ajar User")}
                            </span>
                            <div className="flex items-center gap-2 mt-0.5">
                              <div className="w-16 h-1 bg-zinc-800 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-amber-500 rounded-full" 
                                  style={{ width: `${Math.min(100, (profile.xp || 0) % 100)}%` }} 
                                />
                              </div>
                              <span className="text-[8px] font-mono text-zinc-400">
                                XP {profile.xp || 0}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-end gap-1">
                          {profile.streak > 0 && (
                            <div className="flex items-center gap-1 px-2 py-0.5 bg-amber-500/10 border border-amber-500/20 rounded-full">
                              <span className="text-xs">🔥</span>
                              <span className="text-[9px] font-black text-amber-400 font-mono">
                                {profile.streak} {isAr ? "أيام" : "days"}
                              </span>
                            </div>
                          )}
                          <button
                            onClick={() => {
                              if (onOpenProfile) onOpenProfile();
                              setIsMenuOpen(false);
                            }}
                            className="text-[10px] font-bold text-amber-400 hover:text-amber-300 transition-colors flex items-center gap-0.5 active:scale-95 mt-1"
                          >
                            <span>{isAr ? "الملف الكامل" : "Full Profile"}</span>
                            <span className="text-[8px]">{isAr ? "◀" : "▶"}</span>
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="text-center mb-5">
                      <h3 className="text-base font-black text-white font-sans">
                        {isAr ? "الخيارات السريعة" : "Quick Actions"}
                      </h3>
                      <p className="text-[11px] text-zinc-400 mt-0.5">
                        {isAr ? "الوصول السريع لخدمات وأذكار متميزة" : "Quick access to premium spiritual actions"}
                      </p>
                    </div>

                    {/* Dynamic customizable Quick Actions grid - 3 columns perfectly aligned */}
                    <div className="grid grid-cols-3 gap-3">
                      {(() => {
                        const hiddenActions = settings.hiddenQuickActions || [];
                        const quickActionsStyle = settings.quickActionsStyle || 'default';

                        const launcherActionsList = [
                          {
                            id: 'quick_dhikr',
                            label: isAr ? "تسبيح سريع" : "Quick Dhikr",
                            icon: <Sparkles className="w-5 h-5" />,
                            colorClass: 'text-amber-400',
                            bgGradient: 'from-amber-500/15 to-yellow-500/5 border-amber-500/20',
                            glowColor: 'rgba(245,158,11,0.2)',
                            onClick: () => {
                              setIsDhikrMode(true);
                            }
                          },
                          {
                            id: 'tasbih_screen',
                            label: isAr ? "السبحة" : "Tasbih Screen",
                            icon: <CircleDashed className="w-5 h-5 animate-pulse" />,
                            colorClass: 'text-indigo-400',
                            bgGradient: 'from-indigo-500/15 to-purple-500/5 border-indigo-500/20',
                            glowColor: 'rgba(99,102,241,0.2)',
                            onClick: () => {
                              handleTabClick("tasbih");
                              setIsMenuOpen(false);
                            }
                          },
                          {
                            id: 'quran_audio',
                            label: isAr ? "القرآن الصوتي" : "Quran Audio",
                            icon: <Volume2 className="w-5 h-5" />,
                            colorClass: 'text-emerald-400',
                            bgGradient: 'from-emerald-500/15 to-teal-500/5 border-emerald-500/20',
                            glowColor: 'rgba(16,185,129,0.2)',
                            onClick: () => {
                              handleTabClick("audio");
                              setIsMenuOpen(false);
                            }
                          },
                          {
                            id: 'random_ayah',
                            label: isAr ? "آية عشوائية" : "Random Ayah",
                            icon: <BookOpen className="w-5 h-5" />,
                            colorClass: 'text-cyan-400',
                            bgGradient: 'from-cyan-500/15 to-blue-500/5 border-cyan-500/20',
                            glowColor: 'rgba(6,182,212,0.2)',
                            onClick: () => triggerGlobalEvent("open-random-ayah")
                          },
                          {
                            id: 'random_dua',
                            label: isAr ? "دعاء عشوائي" : "Random Dua",
                            icon: <Heart className="w-5 h-5" />,
                            colorClass: 'text-rose-400',
                            bgGradient: 'from-rose-500/15 to-orange-500/5 border-rose-500/20',
                            glowColor: 'rgba(244,63,94,0.2)',
                            onClick: () => triggerGlobalEvent("open-random-dua")
                          },
                          {
                            id: 'good_deed',
                            label: isAr ? "عمل صالح" : "Good Deed",
                            icon: <Gift className="w-5 h-5" />,
                            colorClass: 'text-purple-400',
                            bgGradient: 'from-purple-500/15 to-pink-500/5 border-purple-500/20',
                            glowColor: 'rgba(168,85,247,0.2)',
                            onClick: () => triggerGlobalEvent("open-good-deed")
                          },
                          {
                            id: 'qibla_finder',
                            label: isAr ? "اتجاه القبلة" : "Qibla Finder",
                            icon: <Compass className="w-5 h-5" />,
                            colorClass: 'text-rose-400',
                            bgGradient: 'from-rose-500/15 to-red-500/5 border-rose-500/20',
                            glowColor: 'rgba(244,63,94,0.2)',
                            onClick: () => navigateToHomeView("qibla")
                          },
                          {
                            id: 'quran_radio',
                            label: isAr ? "راديو القرآن" : "Quran Radio",
                            icon: <Radio className="w-5 h-5" />,
                            colorClass: 'text-emerald-400',
                            bgGradient: 'from-emerald-500/15 to-green-500/5 border-emerald-500/20',
                            glowColor: 'rgba(16,185,129,0.2)',
                            onClick: () => navigateToHomeView("quran_radio")
                          },
                          {
                            id: 'hijri_calendar',
                            label: isAr ? "التقويم الهجري" : "Hijri Calendar",
                            icon: <Calendar className="w-5 h-5" />,
                            colorClass: 'text-sky-400',
                            bgGradient: 'from-sky-500/15 to-blue-500/5 border-sky-500/20',
                            glowColor: 'rgba(56,189,248,0.2)',
                            onClick: () => navigateToHomeView("calendar")
                          },
                          {
                            id: 'sunnah_guide',
                            label: isAr ? "دليل السنن" : "Sunnah Guide",
                            icon: <ListTodo className="w-5 h-5" />,
                            colorClass: 'text-purple-400',
                            bgGradient: 'from-purple-500/15 to-indigo-500/5 border-purple-500/20',
                            glowColor: 'rgba(168,85,247,0.2)',
                            onClick: () => navigateToHomeView("sunnah_guide")
                          },
                          {
                            id: 'hadith_search',
                            label: isAr ? "البحث بالحديث" : "Hadith Search",
                            icon: <Search className="w-5 h-5" />,
                            colorClass: 'text-cyan-400',
                            bgGradient: 'from-cyan-500/15 to-teal-500/5 border-cyan-500/20',
                            glowColor: 'rgba(6,182,212,0.2)',
                            onClick: () => navigateToHomeView("hadith_search")
                          },
                          {
                            id: 'asmaul_husna',
                            label: isAr ? "الأسماء الحسنى" : "99 Names",
                            icon: <Award className="w-5 h-5" />,
                            colorClass: 'text-amber-400',
                            bgGradient: 'from-amber-500/15 to-orange-500/5 border-amber-500/20',
                            glowColor: 'rgba(245,158,11,0.2)',
                            onClick: () => navigateToHomeView("asmaul_husna")
                          }
                        ];

                        const getLauncherButtonStyle = (action: typeof launcherActionsList[0]) => {
                          switch (quickActionsStyle) {
                            case 'classic_emerald':
                              return {
                                buttonClass: 'bg-emerald-950/20 hover:bg-emerald-900/30 border border-emerald-500/15 hover:border-emerald-400/30 shadow-[inset_0_1px_1px_rgba(255,255,255,0.01),0_4px_10px_rgba(16,185,129,0.05)]',
                                iconClass: 'bg-emerald-500/20 text-yellow-400 border border-emerald-500/30',
                                iconGlow: 'rgba(234,179,8,0.15)'
                              };
                            case 'minimal_glass':
                              return {
                                buttonClass: 'bg-white/[0.02] hover:bg-white/[0.06] border border-white/[0.05] hover:border-white/10 shadow-none',
                                iconClass: 'bg-white/5 text-white border border-white/10',
                                iconGlow: 'rgba(255,255,255,0)'
                              };
                            case 'neon_glow':
                              return {
                                buttonClass: 'bg-black/45 hover:bg-black/60 border border-[var(--theme-accent)]/20 hover:border-[var(--theme-accent)]/45 shadow-[0_0_15px_rgba(var(--theme-accent-rgb),0.1)]',
                                iconClass: 'bg-[var(--theme-accent)]/15 text-[var(--theme-accent)] border border-[var(--theme-accent)]/30',
                                iconGlow: 'var(--theme-accent-glow)'
                              };
                            case 'default':
                            default:
                              return {
                                buttonClass: 'bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.08] hover:border-white/15 shadow-[0_4px_15px_rgba(0,0,0,0.15)]',
                                iconClass: `bg-gradient-to-tr ${action.bgGradient} ${action.colorClass} border shadow-[inset_0_1px_1px_rgba(255,255,255,0.1),0_4px_10px_rgba(0,0,0,0.1)]`,
                                iconGlow: action.glowColor
                              };
                          }
                        };

                        const activeLauncherActions = launcherActionsList.filter(act => !hiddenActions.includes(act.id));
                        const finalLauncherActions = activeLauncherActions.length > 0 ? activeLauncherActions : launcherActionsList.slice(0, 6);

                        return finalLauncherActions.map((action) => {
                          const styleOpts = getLauncherButtonStyle(action);
                          return (
                            <button
                              key={action.id}
                              onClick={() => {
                                if ("vibrate" in navigator) navigator.vibrate(10);
                                action.onClick();
                              }}
                              className={`active:scale-95 rounded-[1.75rem] p-3 flex flex-col items-center justify-center gap-1.5 transition-all duration-300 group relative overflow-hidden backdrop-blur-md cursor-pointer ${styleOpts.buttonClass}`}
                            >
                              <div 
                                className={`w-10 h-10 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-all duration-300 ${styleOpts.iconClass}`}
                                style={{
                                  boxShadow: styleOpts.iconGlow ? `0 4px 10px ${styleOpts.iconGlow}` : undefined
                                }}
                              >
                                {action.icon}
                              </div>
                              <span className="text-[11px] font-black whitespace-nowrap text-zinc-200">
                                {action.label}
                              </span>
                            </button>
                          );
                        });
                      })()}
                    </div>

                    {/* Prominent Universal Search Bar below */}
                    <button
                      onClick={() => triggerGlobalEvent("open-global-search")}
                      className="mt-4 w-full py-3.5 bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.08] rounded-2xl flex items-center justify-center gap-2.5 text-xs font-black text-zinc-200 transition-all active:scale-[0.98] shadow-inner backdrop-blur-md"
                    >
                      <Search className="w-4 h-4 text-zinc-400" />
                      <span>{isAr ? "البحث الشامل والمستكشف" : "Universal App Search"}</span>
                    </button>

                    {/* Quick Prayer Times shortcut */}
                    <button
                      onClick={() => triggerGlobalEvent("open-prayer-times")}
                      className="mt-2.5 w-full py-3.5 bg-gradient-to-r from-teal-500/15 to-emerald-500/15 hover:from-teal-500/25 hover:to-emerald-500/25 border border-teal-500/20 rounded-2xl flex items-center justify-center gap-2 text-xs font-black text-teal-300 transition-all active:scale-[0.98] backdrop-blur-md"
                    >
                      <span>⏱️</span>
                      <span>{isAr ? "عرض مواقيت الصلاة والقبلة" : "View Prayer Times & Qibla"}</span>
                    </button>

                    {/* Partition Header for Unified Navigation Bar & Widgets Customization */}
                    <button
                      onClick={() => {
                        if ("vibrate" in navigator) navigator.vibrate(10);
                        setIsCustomizeOpen(prev => !prev);
                      }}
                      className="w-full text-right mt-5 mb-3 border border-white/10 rounded-2xl py-3 px-4 flex items-center justify-between hover:bg-white/[0.03] active:bg-white/[0.06] transition-all duration-200 group"
                    >
                      <div className="flex items-center gap-1.5 text-zinc-400 group-hover:text-amber-400 transition-colors">
                        {isCustomizeOpen ? (
                          <ChevronUp className="w-4 h-4 text-amber-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-zinc-500 group-hover:text-amber-400" />
                        )}
                        <span className="text-[10px] text-zinc-500 font-bold group-hover:text-amber-400/80">
                          {isCustomizeOpen 
                            ? (isAr ? "انقر للطي" : "Tap to collapse") 
                            : (isAr ? "انقر للتعديل" : "Tap to customize")}
                        </span>
                      </div>
                      <span className="text-xs font-black text-amber-400 font-sans tracking-wider flex items-center gap-2">
                        <span>{isAr ? "تخصيص المظهر والتصميم" : "Customize Layout & Design"}</span>
                        <Sliders size={14} className="text-amber-400" />
                      </span>
                    </button>

                    {/* Animated Collapsible Area for Unified Customization */}
                    <AnimatePresence initial={false}>
                      {isCustomizeOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden flex flex-col gap-3 pb-2 w-full"
                        >
                          {/* 1. Size & General Options card */}
                          <div className="bg-white/5 border border-white/[0.06] rounded-2xl p-3.5 flex flex-col gap-3 text-right" dir="rtl">
                            {/* Tab Bar Sizing Selector */}
                            <div className="flex flex-col gap-2">
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-[10px] text-zinc-400 uppercase font-mono">
                                  {barSize === 'small' ? (isAr ? "صغير" : 'Compact') : barSize === 'large' ? (isAr ? "كبير" : 'Spacious') : (isAr ? "متوسط" : 'Standard')}
                                </span>
                                <span className="font-bold text-zinc-200">
                                  {isAr ? "حجم شريط التنقل" : "Navigation Bar Size"}
                                </span>
                              </div>
                              
                              <div className="grid grid-cols-3 bg-black/40 rounded-xl p-1 border border-white/5">
                                {(['small', 'medium', 'large'] as const).map((size) => (
                                  <button
                                    key={size}
                                    onClick={() => setTabBarSize(size)}
                                    className={`py-1.5 text-xs font-bold rounded-lg transition-all ${
                                      barSize === size
                                        ? "bg-amber-500 text-black shadow-md"
                                        : "text-zinc-400 hover:text-white"
                                    }`}
                                  >
                                    {size === 'small' ? (isAr ? "صغير" : "Small") :
                                     size === 'medium' ? (isAr ? "متوسط" : "Medium") :
                                     (isAr ? "كبير" : "Large")}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Divider */}
                            <div className="h-px bg-white/10 my-1" />

                            {/* Synchronization toggle */}
                            <div className="flex items-center justify-between">
                              <div className="text-right">
                                <span className="text-xs font-bold text-zinc-200 block">
                                  {isAr ? "مزامنة تصميم شريط التنقل والودجتز" : "Sync Nav Bar & Widget Design"}
                                </span>
                                <span className="text-[9px] text-zinc-500 block">
                                  {isAr ? "تطبيق التعديلات على كلاهما معاً بتناغم تلقائي" : "Apply visual edits to both simultaneously"}
                                </span>
                              </div>
                              <input
                                type="checkbox"
                                checked={settings.syncTabBarAndWidgets !== false}
                                onChange={(e) => {
                                  const checked = e.target.checked;
                                  setSettings(prev => {
                                    const updated = { ...prev, syncTabBarAndWidgets: checked };
                                    if (checked) {
                                      // Synchronize immediately
                                      updated.widgetGlassBlur = updated.tabBarBlur || 24;
                                      updated.widgetGlassOpacity = updated.tabBarOpacity || 30;
                                      updated.widgetGlass = updated.tabBarGlass || 20;
                                      updated.widgetFrosted = updated.tabBarFrosted || 15;
                                      updated.widgetBorderRadius = updated.tabBarBorderRadius === 99 ? 28 : Math.max(8, Math.min(44, updated.tabBarBorderRadius || 28));
                                      updated.widgetBorderIntensity = updated.tabBarBorderIntensity || 8;
                                    }
                                    return updated;
                                  });
                                  if ("vibrate" in navigator) navigator.vibrate(15);
                                }}
                                className="w-4 h-4 rounded text-amber-500 bg-black/40 border-white/10 focus:ring-amber-500/50 cursor-pointer"
                              />
                            </div>

                            {/* If widgets are independent, show the Toggle Widget Unification option here as well */}
                            {settings.syncTabBarAndWidgets === false && (
                              <>
                                <div className="h-px bg-white/10 my-1" />
                                <div className="flex items-center justify-between">
                                  <div className="text-right">
                                    <span className="text-xs font-bold text-zinc-200 block">
                                      {isAr ? "توحيد شكل الودجتز الرئيسية" : "Unify Main Widgets Style"}
                                    </span>
                                    <span className="text-[9px] text-zinc-500 block">
                                      {isAr ? "تطبيق تأثير الزجاج الموحد على جميع الودجتز" : "Enforce matching materials on all widgets"}
                                    </span>
                                  </div>
                                  <input
                                    type="checkbox"
                                    checked={settings.unifyWidgetsStyle !== false}
                                    onChange={(e) => setSettings(prev => ({ ...prev, unifyWidgetsStyle: e.target.checked }))}
                                    className="w-4 h-4 rounded text-amber-500 bg-black/40 border-white/10 focus:ring-amber-500/50 cursor-pointer"
                                  />
                                </div>
                              </>
                            )}
                          </div>

                          {/* 2. Independent Segmented Selector (Tab Bar vs Widgets) - Shown ONLY when Sync is OFF */}
                          {settings.syncTabBarAndWidgets === false && (
                            <div className="grid grid-cols-2 bg-black/50 p-1 rounded-xl border border-white/5 mx-0.5" dir="rtl">
                              <button
                                onClick={() => {
                                  setCustomizingTarget('widgets');
                                  if ("vibrate" in navigator) navigator.vibrate(10);
                                }}
                                className={`py-2 text-[11px] font-extrabold rounded-lg transition-all ${
                                  customizingTarget === 'widgets'
                                    ? "bg-amber-500 text-black shadow-md"
                                    : "text-zinc-400 hover:text-white"
                                }`}
                              >
                                {isAr ? "الودجتز والواجهات" : "Widgets Style"}
                              </button>
                              <button
                                onClick={() => {
                                  setCustomizingTarget('tabbar');
                                  if ("vibrate" in navigator) navigator.vibrate(10);
                                }}
                                className={`py-2 text-[11px] font-extrabold rounded-lg transition-all ${
                                  customizingTarget === 'tabbar'
                                    ? "bg-amber-500 text-black shadow-md"
                                    : "text-zinc-400 hover:text-white"
                                }`}
                              >
                                {isAr ? "شريط التنقل (التاب بار)" : "TabBar Style"}
                              </button>
                            </div>
                          )}

                          {/* 3. Unified Material Sliders Card */}
                          <div className="bg-white/5 border border-white/[0.06] rounded-2xl p-4 flex flex-col gap-4 text-right" dir="rtl">
                            {/* Header indicating what we are editing */}
                            <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-1">
                              <span className="text-[10px] uppercase font-black font-sans tracking-wide text-amber-400/95">
                                {settings.syncTabBarAndWidgets !== false
                                  ? (isAr ? "⚡ وضع المزامنة نشط" : "⚡ Synced mode active")
                                  : (customizingTarget === 'tabbar'
                                      ? (isAr ? "🎨 تعديل شريط التنقل فقط" : "🎨 Editing TabBar only")
                                      : (isAr ? "🧩 تعديل الودجتز فقط" : "🧩 Editing Widgets only")
                                    )
                                }
                              </span>
                              <span className="text-xs font-black text-zinc-300">
                                {isAr ? "خصائص وتأثيرات المظهر" : "Visual Effects & Materials"}
                              </span>
                            </div>

                            {/* Slider 1: Blur */}
                            <div className="flex flex-col gap-1.5 w-full text-right">
                              <div className="flex justify-between items-center text-xs font-bold text-zinc-200">
                                <span className="font-mono text-[10px] text-amber-400 font-bold">{activeBlur}px</span>
                                <span>{isAr ? "درجة تشويش الخلفية (Blur)" : "Backdrop Blur"}</span>
                              </div>
                              <input
                                type="range"
                                min="0"
                                max="40"
                                value={activeBlur}
                                onChange={(e) => handleBlurChange(parseInt(e.target.value))}
                                className="w-full h-1.5 bg-black/40 rounded-lg appearance-none cursor-pointer accent-amber-500"
                              />
                            </div>

                            {/* Slider 2: Opacity */}
                            <div className="flex flex-col gap-1.5 w-full text-right">
                              <div className="flex justify-between items-center text-xs font-bold text-zinc-200">
                                <span className="font-mono text-[10px] text-amber-400 font-bold">{activeOpacity}%</span>
                                <span>{isAr ? "درجة شفافية الخلفية (Transparency)" : "Background Transparency"}</span>
                              </div>
                              <input
                                type="range"
                                min="0"
                                max="100"
                                value={activeOpacity}
                                onChange={(e) => handleOpacityChange(parseInt(e.target.value))}
                                className="w-full h-1.5 bg-black/40 rounded-lg appearance-none cursor-pointer accent-amber-500"
                              />
                            </div>

                            {/* Slider 3: Glass Shine */}
                            <div className="flex flex-col gap-1.5 w-full text-right">
                              <div className="flex justify-between items-center text-xs font-bold text-zinc-200">
                                <span className="font-mono text-[10px] text-amber-400 font-bold">{activeGlass}%</span>
                                <span>{isAr ? "نسبة لمعان الزجاج (Glass Ratio)" : "Glass Shine Intensity"}</span>
                              </div>
                              <input
                                type="range"
                                min="0"
                                max="100"
                                value={activeGlass}
                                onChange={(e) => handleGlassChange(parseInt(e.target.value))}
                                className="w-full h-1.5 bg-black/40 rounded-lg appearance-none cursor-pointer accent-amber-500"
                              />
                            </div>

                            {/* Slider 4: Frosted Overlay */}
                            <div className="flex flex-col gap-1.5 w-full text-right">
                              <div className="flex justify-between items-center text-xs font-bold text-zinc-200">
                                <span className="font-mono text-[10px] text-amber-400 font-bold">{activeFrosted}%</span>
                                <span>{isAr ? "نسبة التغبيش والثلج (Frosted Ratio)" : "Frosted Overlay Ratio"}</span>
                              </div>
                              <input
                                type="range"
                                min="0"
                                max="100"
                                value={activeFrosted}
                                onChange={(e) => handleFrostedChange(parseInt(e.target.value))}
                                className="w-full h-1.5 bg-black/40 rounded-lg appearance-none cursor-pointer accent-amber-500"
                              />
                            </div>

                            {/* Slider 5: Border Rounding / Corner Radius */}
                            <div className="flex flex-col gap-1.5 w-full text-right">
                              <div className="flex justify-between items-center text-xs font-bold text-zinc-200">
                                <span className="font-mono text-[10px] text-amber-400 font-bold">
                                  {activeBorderRadius === 99 ? (isAr ? "دائري بالكامل" : "Capsule") : `${activeBorderRadius}px`}
                                </span>
                                <span>{isAr ? "نسبة انحناء الحواف (Border Radius)" : "Border Rounding (Corners)"}</span>
                              </div>
                              <input
                                type="range"
                                min="0"
                                max="99"
                                value={activeBorderRadius}
                                onChange={(e) => handleBorderRadiusChange(parseInt(e.target.value))}
                                className="w-full h-1.5 bg-black/40 rounded-lg appearance-none cursor-pointer accent-amber-500"
                              />
                            </div>

                            {/* Slider 6: Border Line Intensity */}
                            <div className="flex flex-col gap-1.5 w-full text-right">
                              <div className="flex justify-between items-center text-xs font-bold text-zinc-200">
                                <span className="font-mono text-[10px] text-amber-400 font-bold">{activeBorderIntensity}%</span>
                                <span>{isAr ? "نسبة وضوح خط الحواف (Border Glow)" : "Border Line Glow"}</span>
                              </div>
                              <input
                                type="range"
                                min="0"
                                max="100"
                                value={activeBorderIntensity}
                                onChange={(e) => handleBorderIntensityChange(parseInt(e.target.value))}
                                className="w-full h-1.5 bg-black/40 rounded-lg appearance-none cursor-pointer accent-amber-500"
                              />
                            </div>
                          </div>

                          {/* 4. Tab Visibility Toggler */}
                          <div className="bg-white/5 border border-white/[0.06] rounded-2xl p-3.5 mb-1 text-right" dir="rtl">
                            <h5 className="text-[11px] font-black text-zinc-300 mb-3">
                              {isAr ? "إظهار وإخفاء أزرار التحكم" : "Show / Hide Navigation Buttons"}
                            </h5>
                            
                            <div className="grid grid-cols-2 gap-2">
                              {[
                                { id: 'home' as Tab, label: isAr ? "الرئيسية" : "Home", Icon: Home, color: "text-blue-400" },
                                { id: 'quran' as Tab, label: isAr ? "القرآن الكريم" : "QuranSurah", Icon: BookOpenText, color: "text-emerald-400" },
                                { id: 'duas' as Tab, label: isAr ? "الأدعية" : "Duas", Icon: HandHeart, color: "text-purple-400" },
                                { id: 'settings' as Tab, label: isAr ? "الإعدادات" : "Settings", Icon: SettingsIcon, color: "text-amber-400" }
                              ].map((item) => {
                                const isHidden = (settings.hiddenTabs || []).includes(item.id);
                                const canToggle = isHidden || (4 - (settings.hiddenTabs || []).length) > 1;
                                
                                return (
                                  <button
                                    key={item.id}
                                    onClick={() => canToggle && toggleTabVisibility(item.id)}
                                    disabled={!canToggle && !isHidden}
                                    className={`flex items-center justify-between p-2.5 rounded-xl border transition-all text-right ${
                                      isHidden
                                        ? "bg-black/20 border-white/5 text-zinc-500 opacity-60"
                                        : "bg-white/[0.03] border-white/[0.08] hover:border-white/15 text-zinc-200"
                                    } ${(!canToggle && !isHidden) ? "cursor-not-allowed opacity-50" : "active:scale-95"}`}
                                  >
                                    <div className={`p-1 rounded-lg ${isHidden ? 'bg-white/5 text-zinc-600' : 'bg-white/10 ' + item.color}`}>
                                      {isHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <span className="text-[11px] font-bold">{item.label}</span>
                                      <item.Icon className={`w-3.5 h-3.5 ${isHidden ? 'text-zinc-600' : item.color}`} />
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                            
                            <p className="text-[9px] text-zinc-500 text-center mt-2.5">
                              {isAr 
                                ? "يجب إبقاء زر واحد على الأقل ظاهراً للتنقل السليم" 
                                : "At least one navigation button must remain visible"}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Partition Header for Background Customization - Expandable Accordion */}
                    <button
                      onClick={() => {
                        if ("vibrate" in navigator) navigator.vibrate(10);
                        setIsBgCustomizeOpen(prev => !prev);
                      }}
                      className="w-full text-right mt-1 mb-3 border border-white/10 rounded-2xl py-3 px-4 flex items-center justify-between hover:bg-white/[0.03] active:bg-white/[0.06] transition-all duration-200 group"
                    >
                      <div className="flex items-center gap-1.5 text-zinc-400 group-hover:text-amber-400 transition-colors">
                        {isBgCustomizeOpen ? (
                          <ChevronUp className="w-4 h-4 text-amber-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-zinc-500 group-hover:text-amber-400" />
                        )}
                        <span className="text-[10px] text-zinc-500 font-bold group-hover:text-amber-400/80">
                          {isBgCustomizeOpen 
                            ? (isAr ? "انقر للطي" : "Tap to collapse") 
                            : (isAr ? "انقر للتعديل" : "Tap to customize")}
                        </span>
                      </div>
                      <span className="text-xs font-black text-amber-400 font-sans tracking-wider flex items-center gap-2">
                        <span>{isAr ? "تخصيص خلفية التطبيق" : "Customize App Background"}</span>
                        <Palette size={14} className="text-amber-400" />
                      </span>
                    </button>

                    {/* Animated Collapsible Area for Background */}
                    <AnimatePresence initial={false}>
                      {isBgCustomizeOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden flex flex-col gap-3 pb-2 w-full"
                        >
                          <div className="bg-white/5 border border-white/[0.06] rounded-2xl p-4 flex flex-col gap-4 text-right" dir="rtl">
                            {/* Style selection dropdown */}
                            <div className="flex flex-col gap-1.5 text-right">
                              <span className="text-xs font-black text-zinc-200">
                                {isAr ? "شكل وأسلوب الخلفية" : "Background Style"}
                              </span>
                              <select
                                value={settings.globalBackgroundStyle || 'default'}
                                onChange={(e) => setSettings(prev => ({ ...prev, globalBackgroundStyle: e.target.value as any }))}
                                className="w-full bg-black/40 border border-white/10 text-xs font-bold text-zinc-200 rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-amber-500/50 appearance-none cursor-pointer text-center shadow-sm"
                              >
                                <option value="default">{isAr ? 'الافتراضي التفاعلي' : 'Default Ambient'}</option>
                                <option value="image">{isAr ? 'خلفية صورة 🖼️' : 'Image Background'}</option>
                                <option value="gradient">{isAr ? 'تدرج لوني ناعم' : 'Color Gradient'}</option>
                                <option value="solid">{isAr ? 'لون سادة بسيط' : 'Solid Color'}</option>
                              </select>
                            </div>

                            {/* Custom Image background settings */}
                            {settings.globalBackgroundStyle === 'image' && (
                              <div className="flex flex-col gap-4 pt-2 border-t border-white/10">
                                {/* Preset Images */}
                                <div className="flex flex-col gap-2">
                                  <span className="text-[10px] font-black text-zinc-400 block w-full text-right">
                                    {isAr ? 'اختر صورة جاهزة لتطبيقها فوراً:' : 'Choose a preset image:'}
                                  </span>
                                  <div className="grid grid-cols-4 gap-2">
                                    {[
                                      { url: 'https://images.unsplash.com/photo-1578022761797-b8636ac177d7?q=80&w=1000&auto=format&fit=crop', label: isAr ? 'زخرفة' : 'Islamic' },
                                      { url: 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?q=80&w=1000&auto=format&fit=crop', label: isAr ? 'سماء' : 'Sky' },
                                      { url: 'https://images.unsplash.com/photo-1542856391-010fb87dcfed?q=80&w=1000&auto=format&fit=crop', label: isAr ? 'مسجد' : 'Mosque' },
                                      { url: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?q=80&w=1000&auto=format&fit=crop', label: isAr ? 'محاريب' : 'Arches' },
                                    ].map((preset, idx) => (
                                      <button
                                        key={`bg-preset-${idx}`}
                                        onClick={() => {
                                          setSettings(prev => ({ ...prev, globalBackgroundImage: preset.url }));
                                          if (navigator.vibrate) navigator.vibrate(10);
                                        }}
                                        className={`relative aspect-[3/4] rounded-xl overflow-hidden border-2 transition-all group active:scale-95 ${
                                          settings.globalBackgroundImage === preset.url 
                                            ? 'border-amber-500 shadow-[0_0_12px_rgba(245,158,11,0.3)]' 
                                            : 'border-white/10 hover:border-white/30'
                                        }`}
                                      >
                                        <img src={preset.url} className="w-full h-full object-cover" alt={preset.label} />
                                        <div className="absolute inset-x-0 bottom-0 bg-black/60 p-1 text-[8px] font-black text-white text-center truncate">
                                          {preset.label}
                                        </div>
                                      </button>
                                    ))}
                                  </div>
                                </div>

                                {/* Device Gallery Upload */}
                                <div className="flex flex-col gap-2">
                                  <span className="text-[10px] font-black text-zinc-400 block w-full text-right">
                                    {isAr ? 'أو اختر خلفية من معرض الصور بجهازك:' : 'Or upload from gallery:'}
                                  </span>
                                  <input
                                    type="file"
                                    accept="image/*"
                                    id="tabbar-bg-upload-panel"
                                    className="hidden"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        const reader = new FileReader();
                                        reader.onload = (event) => {
                                          const base64Url = event.target?.result as string;
                                          if (base64Url) {
                                            setSettings(prev => ({ ...prev, globalBackgroundImage: base64Url }));
                                          }
                                        };
                                        reader.readAsDataURL(file);
                                      }
                                    }}
                                  />
                                  <label
                                    htmlFor="tabbar-bg-upload-panel"
                                    className="flex items-center justify-center gap-2 w-full bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/20 text-xs font-black text-amber-400 py-2.5 rounded-xl cursor-pointer transition-all active:scale-[0.98]"
                                  >
                                    <Upload size={14} />
                                    <span>{isAr ? 'اختيار صورة من الاستوديو 📱' : 'Choose image from gallery'}</span>
                                  </label>
                                </div>

                                {/* URL Input */}
                                <div className="flex flex-col gap-1.5">
                                  <span className="text-[10px] font-black text-zinc-400 block w-full text-right">
                                    {isAr ? 'أو رابط صورة مخصص:' : 'Or custom image URL:'}
                                  </span>
                                  <input
                                    type="text"
                                    placeholder="https://example.com/image.jpg"
                                    value={settings.globalBackgroundImage || ''}
                                    onChange={(e) => setSettings(prev => ({ ...prev, globalBackgroundImage: e.target.value }))}
                                    className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs font-bold text-zinc-200 outline-none focus:ring-2 focus:ring-amber-500/50 text-right font-sans"
                                  />
                                </div>

                                {/* Blur percentage slider */}
                                <div className="flex flex-col gap-1 w-full text-right">
                                  <div className="flex justify-between items-center text-[10px] font-black text-zinc-400">
                                    <span className="font-mono text-amber-400">{(settings.globalBackgroundBlur !== undefined ? settings.globalBackgroundBlur : 20)}px</span>
                                    <span>{isAr ? 'نسبة تغبيش وضبابية الخلفية (Blur)' : 'Background Blur'}</span>
                                  </div>
                                  <input
                                    type="range"
                                    min="0"
                                    max="40"
                                    value={settings.globalBackgroundBlur !== undefined ? settings.globalBackgroundBlur : 20}
                                    onChange={(e) => setSettings(prev => ({ ...prev, globalBackgroundBlur: parseInt(e.target.value) }))}
                                    className="w-full h-1.5 bg-black/40 rounded-lg appearance-none cursor-pointer accent-amber-500"
                                  />
                                </div>

                                {/* Opacity percentage slider */}
                                <div className="flex flex-col gap-1 w-full text-right">
                                  <div className="flex justify-between items-center text-[10px] font-black text-zinc-400">
                                    <span className="font-mono text-amber-400">{(settings.globalBackgroundOpacity !== undefined ? settings.globalBackgroundOpacity : 40)}%</span>
                                    <span>{isAr ? 'درجة وضوح الخلفية (Opacity)' : 'Background Opacity'}</span>
                                  </div>
                                  <input
                                    type="range"
                                    min="10"
                                    max="100"
                                    value={settings.globalBackgroundOpacity !== undefined ? settings.globalBackgroundOpacity : 40}
                                    onChange={(e) => setSettings(prev => ({ ...prev, globalBackgroundOpacity: parseInt(e.target.value) }))}
                                    className="w-full h-1.5 bg-black/40 rounded-lg appearance-none cursor-pointer accent-amber-500"
                                  />
                                </div>
                              </div>
                            )}

                            {/* Custom Solid Color settings */}
                            {settings.globalBackgroundStyle === 'solid' && (
                              <div className="flex flex-col gap-3 pt-2 border-t border-white/10">
                                <span className="text-[10px] font-black text-zinc-400 block w-full text-right">
                                  {isAr ? 'اختر لون الخلفية السادة المفضل:' : 'Choose Solid Color:'}
                                </span>
                                <div className="flex items-center justify-between gap-3">
                                  <input
                                    type="color"
                                    value={settings.globalBackgroundColor || '#09090b'}
                                    onChange={(e) => setSettings(prev => ({ ...prev, globalBackgroundColor: e.target.value }))}
                                    className="w-12 h-10 bg-transparent border-0 cursor-pointer"
                                  />
                                  <input
                                    type="text"
                                    value={settings.globalBackgroundColor || '#09090b'}
                                    onChange={(e) => setSettings(prev => ({ ...prev, globalBackgroundColor: e.target.value }))}
                                    className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs font-mono font-bold text-center text-zinc-200 outline-none"
                                  />
                                </div>
                              </div>
                            )}

                            {/* Custom Gradient background settings */}
                            {settings.globalBackgroundStyle === 'gradient' && (
                              <div className="flex flex-col gap-4 pt-2 border-t border-white/10">
                                <span className="text-[10px] font-black text-zinc-400 block w-full text-right">
                                  {isAr ? 'اختر تدرجاً لونياً ناعماً ومريحاً للعين:' : 'Choose Preset Gradient:'}
                                </span>
                                <div className="grid grid-cols-3 gap-2 font-sans">
                                  {[
                                    { css: 'linear-gradient(135deg, #09090b 0%, #1e1b4b 100%)', label: isAr ? 'نصف الليل' : 'Indigo' },
                                    { css: 'linear-gradient(135deg, #022c22 0%, #050505 100%)', label: isAr ? 'الزمرد' : 'Emerald' },
                                    { css: 'linear-gradient(135deg, #1c1917 0%, #0c0a09 100%)', label: isAr ? 'الحجر' : 'Stone' },
                                    { css: 'linear-gradient(135deg, #1e1e24 0%, #111115 100%)', label: isAr ? 'الكوني' : 'Cosmic' },
                                    { css: 'linear-gradient(135deg, #1a0b2e 0%, #080314 100%)', label: isAr ? 'البنفسج' : 'Violet' },
                                    { css: 'linear-gradient(135deg, #2e1509 0%, #0c0502 100%)', label: isAr ? 'الغروب' : 'Sunset' }
                                  ].map((gradient, idx) => (
                                    <button
                                      key={`gradient-preset-${idx}`}
                                      onClick={() => {
                                        setSettings(prev => ({ ...prev, globalBackgroundGradient: gradient.css }));
                                        if (navigator.vibrate) navigator.vibrate(10);
                                      }}
                                      className="p-3 rounded-xl border text-[9px] font-black text-white text-center active:scale-95 transition-all truncate"
                                      style={{
                                        background: gradient.css,
                                        borderColor: settings.globalBackgroundGradient === gradient.css ? 'var(--theme-accent)' : 'rgba(255,255,255,0.08)',
                                        boxShadow: settings.globalBackgroundGradient === gradient.css ? '0 0 12px rgba(16,185,129,0.3)' : undefined
                                      }}
                                    >
                                      {gradient.label}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Partition Header for Quick Actions Customization - Expandable Accordion */}
                    <button
                      onClick={() => {
                        if ("vibrate" in navigator) navigator.vibrate(10);
                        setIsQuickActionsCustomizeOpen(prev => !prev);
                      }}
                      className="w-full text-right mt-1 mb-3 border border-white/10 rounded-2xl py-3 px-4 flex items-center justify-between hover:bg-white/[0.03] active:bg-white/[0.06] transition-all duration-200 group"
                    >
                      <div className="flex items-center gap-1.5 text-zinc-400 group-hover:text-amber-400 transition-colors">
                        {isQuickActionsCustomizeOpen ? (
                          <ChevronUp className="w-4 h-4 text-amber-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-zinc-500 group-hover:text-amber-400" />
                        )}
                        <span className="text-[10px] text-zinc-500 font-bold group-hover:text-amber-400/80">
                          {isQuickActionsCustomizeOpen 
                            ? (isAr ? "انقر للطي" : "Tap to collapse") 
                            : (isAr ? "انقر للتعديل" : "Tap to customize")}
                        </span>
                      </div>
                      <span className="text-xs font-black text-amber-400 font-sans tracking-wider flex items-center gap-2">
                        <span>{isAr ? "تخصيص الخيارات السريعة" : "Customize Quick Access"}</span>
                        <Zap size={14} className="text-amber-400 animate-pulse" />
                      </span>
                    </button>

                    {/* Animated Collapsible Area for Quick Actions Customization */}
                    <AnimatePresence initial={false}>
                      {isQuickActionsCustomizeOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden flex flex-col gap-3 pb-2 w-full"
                        >
                          <div className="bg-white/5 border border-white/[0.06] rounded-2xl p-4 flex flex-col gap-4 text-right" dir="rtl">
                            
                            {/* Quick Actions Style Selector */}
                            <div className="flex flex-col gap-2">
                              <span className="text-xs font-black text-zinc-200 block text-right">
                                {isAr ? "نمط وتصميم الخيارات السريعة" : "Quick Actions Design Style"}
                              </span>
                              <span className="text-[9px] text-zinc-500 block text-right -mt-1">
                                {isAr ? "اختر السمة الجمالية والألوان لقائمة الخيارات السريعة" : "Select the visual theme and colors for the actions menu"}
                              </span>
                              
                              <div className="grid grid-cols-2 gap-2.5 font-sans mt-1">
                                {[
                                  { 
                                    id: 'default', 
                                    label: isAr ? "زجاجي مشع" : "Radiant Glass", 
                                    desc: isAr ? "توهج ذهبي دافئ" : "Warm golden glow",
                                    badge: "✨",
                                    classes: "border-amber-500/50 bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent text-amber-300"
                                  },
                                  { 
                                    id: 'classic_emerald', 
                                    label: isAr ? "زمردي كلاسيكي" : "Classic Emerald", 
                                    desc: isAr ? "أخضر روحاني هادئ" : "Peaceful spiritual green",
                                    badge: "💚",
                                    classes: "border-emerald-500/50 bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent text-emerald-300"
                                  },
                                  { 
                                    id: 'minimal_glass', 
                                    label: isAr ? "زجاجي بسيط" : "Minimal Glass", 
                                    desc: isAr ? "مظهر معدني هادئ" : "Silent metallic look",
                                    badge: "◽",
                                    classes: "border-zinc-400/30 bg-gradient-to-br from-zinc-500/10 via-transparent to-transparent text-zinc-300"
                                  },
                                  { 
                                    id: 'neon_glow', 
                                    label: isAr ? "نيون متوهج" : "Neon Glow", 
                                    desc: isAr ? "ألوان عصرية زاهية" : "Vivid modern shades",
                                    badge: "⚡",
                                    classes: "border-purple-500/50 bg-gradient-to-br from-purple-500/10 via-cyan-500/5 to-transparent text-purple-300"
                                  }
                                ].map((styleItem) => {
                                  const isSelected = (settings.quickActionsStyle || 'default') === styleItem.id;
                                  return (
                                    <button
                                      key={styleItem.id}
                                      onClick={() => {
                                        setSettings(prev => ({ ...prev, quickActionsStyle: styleItem.id as any }));
                                        if ("vibrate" in navigator) navigator.vibrate(10);
                                      }}
                                      className={`p-3 rounded-xl border text-right transition-all flex flex-col justify-between gap-1.5 min-h-[70px] relative overflow-hidden group ${
                                        isSelected
                                          ? "bg-zinc-900 border-amber-400 shadow-[0_4px_16px_rgba(245,158,11,0.15)] scale-[1.02]"
                                          : "bg-white/[0.02] border-white/[0.08] hover:border-white/15"
                                      }`}
                                    >
                                      {/* Indicator Highlight Dot */}
                                      {isSelected && (
                                        <div className="absolute top-2 left-2 w-1.5 h-1.5 bg-amber-400 rounded-full animate-pulse" />
                                      )}
                                      
                                      <div className="flex items-center justify-between w-full">
                                        <span className="text-xs font-black text-white group-hover:text-amber-300 transition-colors">
                                          {styleItem.label}
                                        </span>
                                        <span className="text-xs">{styleItem.badge}</span>
                                      </div>
                                      
                                      <span className="text-[8px] text-zinc-400 font-medium block">
                                        {styleItem.desc}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Show/Hide Individual Quick Actions */}
                            <div className="flex flex-col gap-2 mt-2 border-t border-white/10 pt-4">
                              <span className="text-xs font-black text-zinc-200 block text-right">
                                {isAr ? "عرض وإخفاء الأدوات السريعة" : "Show / Hide Quick Tools"}
                              </span>
                              <span className="text-[9px] text-zinc-500 block text-right -mt-1 mb-2">
                                {isAr ? "اضغط على الأداة لتفعيلها أو تعطيلها في شاشة الخيارات السريعة:" : "Toggle the visibility of individual quick access utilities:"}
                              </span>
                              
                              {/* Bento Grid layout with gorgeous styled icons */}
                              <div className="grid grid-cols-2 gap-2 max-h-[220px] overflow-y-auto pr-1 select-none">
                                {[
                                  { id: 'prayer_times', label: isAr ? "مواقيت الصلاة" : "Prayer Times", Icon: Clock, color: "text-amber-400" },
                                  { id: 'dhikr_counter', label: isAr ? "مسبحة الذكر" : "Subhah", Icon: RotateCcw, color: "text-emerald-400" },
                                  { id: 'quran_radio', label: isAr ? "إذاعة القرآن" : "Quran Radio", Icon: Radio, color: "text-blue-400" },
                                  { id: 'islamic_events', label: isAr ? "المناسبات الإسلامية" : "Islamic Events", Icon: Calendar, color: "text-purple-400" },
                                  { id: 'zakat_calc', label: isAr ? "حساب الزكاة" : "Zakat Calc", Icon: Coins, color: "text-yellow-400" },
                                  { id: 'qibla_compass', label: isAr ? "بوصلة القبلة" : "Qibla", Icon: Compass, color: "text-teal-400" },
                                  { id: 'hijri_calendar', label: isAr ? "التقويم الهجري" : "Hijri Calendar", Icon: Calendar, color: "text-pink-400" },
                                  { id: 'audio_library', label: isAr ? "المكتبة الصوتية" : "Audio Library", Icon: Volume2, color: "text-cyan-400" },
                                  { id: 'dua_generator', label: isAr ? "منشئ الأدعية" : "Dua Generator", Icon: HandHeart, color: "text-rose-400" },
                                  { id: 'hadith_day', label: isAr ? "حديث اليوم" : "Hadith of Day", Icon: BookOpen, color: "text-orange-400" },
                                  { id: 'names_of_allah', label: isAr ? "أسماء الله الحسنى" : "Names of Allah", Icon: Award, color: "text-yellow-500" },
                                  { id: 'live_makkah', label: isAr ? "بث مباشر مكة" : "Live Makkah", Icon: Tv, color: "text-red-400" },
                                  { id: 'live_madinah', label: isAr ? "بث مباشر المدينة" : "Live Madinah", Icon: Tv, color: "text-green-400" }
                                ].map((action) => {
                                  const isHidden = (settings.hiddenQuickActions || []).includes(action.id);
                                  const IconComponent = action.Icon;
                                  return (
                                    <button
                                      key={action.id}
                                      onClick={() => toggleQuickActionVisibility(action.id)}
                                      className={`flex items-center justify-between p-2.5 rounded-xl border text-right transition-all group ${
                                        isHidden
                                          ? "bg-black/25 border-white/5 text-zinc-500 opacity-60 hover:opacity-80"
                                          : "bg-white/[0.02] border-white/[0.08] hover:border-white/15 text-zinc-100 active:scale-95 hover:bg-white/[0.04]"
                                      }`}
                                    >
                                      {/* Left action eye visibility state */}
                                      <div className={`p-1 rounded-lg ${
                                        isHidden 
                                          ? 'bg-white/5 text-zinc-600' 
                                          : 'bg-white/10 text-amber-400 group-hover:scale-105 transition-transform'
                                      }`}>
                                        {isHidden ? <EyeOff size={11} /> : <Eye size={11} />}
                                      </div>
                                      
                                      {/* Right action details with custom icon */}
                                      <div className="flex items-center gap-2 max-w-[75%]">
                                        <span className="text-[10px] font-black tracking-tight truncate">
                                          {action.label}
                                        </span>
                                        <IconComponent size={12} className={isHidden ? 'text-zinc-600' : action.color} />
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ) : (
                  /* INTERACTIVE ROSARY / TASBIH VIEW */
                  <motion.div
                    key="dhikr-panel"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="flex flex-col items-center"
                  >
                    {/* Header back button */}
                    <div className="w-full flex items-center justify-between mb-4">
                      <button
                        onClick={() => {
                          if ("vibrate" in navigator) navigator.vibrate(10);
                          setIsDhikrMode(false);
                        }}
                        className="flex items-center gap-1 text-sm text-zinc-400 hover:text-white transition-colors"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>{isAr ? "رجوع" : "Back"}</span>
                      </button>
                      <h4 className="text-sm font-black text-amber-400">
                        {isAr ? "مسبحة الكبسولة الذكية" : "Capsule Subhah"}
                      </h4>
                      <button
                        onClick={resetDhikr}
                        className="p-1.5 rounded-full bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10 transition-all active:scale-90"
                        title={isAr ? "إعادة تعيين" : "Reset Count"}
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Phrase selector */}
                    <div className="w-full bg-white/5 border border-white/10 rounded-2xl p-3 mb-6 flex flex-col gap-1 text-center">
                      <span className="text-[10px] uppercase font-black text-amber-500/80 tracking-widest">
                        {isAr ? "الذكر المحدد" : "Active Dhikr"}
                      </span>
                      <div className="flex items-center justify-between mt-1">
                        <button
                          onClick={() => {
                            if ("vibrate" in navigator) navigator.vibrate(8);
                            setSelectedDhikrIndex(prev => (prev - 1 + dhikrPhrases.length) % dhikrPhrases.length);
                          }}
                          className="p-1 text-zinc-400 hover:text-white transition-colors"
                        >
                          ◀
                        </button>
                        <div className="flex flex-col items-center py-1">
                          <span className="text-lg font-black font-amiri text-white leading-tight">
                            {dhikrPhrases[selectedDhikrIndex].ar}
                          </span>
                          <span className="text-[10px] text-zinc-400 font-mono">
                            {dhikrPhrases[selectedDhikrIndex].en}
                          </span>
                        </div>
                        <button
                          onClick={() => {
                            if ("vibrate" in navigator) navigator.vibrate(8);
                            setSelectedDhikrIndex(prev => (prev + 1) % dhikrPhrases.length);
                          }}
                          className="p-1 text-zinc-400 hover:text-white transition-colors"
                        >
                          ▶
                        </button>
                      </div>
                    </div>

                    {/* Giant Interactive Pulse-Glass Bead Orb */}
                    <div className="relative w-44 h-44 flex items-center justify-center select-none">
                      {/* Pulse waves */}
                      <motion.div
                        animate={{ scale: [1, 1.25, 1], opacity: [0.15, 0.03, 0.15] }}
                        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute inset-0 bg-amber-500/20 rounded-full blur-2xl"
                      />
                      
                      <button
                        onClick={incrementDhikr}
                        className="relative w-36 h-36 rounded-full bg-gradient-to-br from-amber-400/25 to-amber-600/5 hover:from-amber-400/30 hover:to-amber-600/10 active:scale-95 active:shadow-[0_0_40px_rgba(245,158,11,0.4)] border-2 border-amber-500/30 flex flex-col items-center justify-center shadow-[0_15px_30px_rgba(0,0,0,0.4)] transition-all z-10 select-none cursor-pointer"
                      >
                        {/* Shimmer line */}
                        <div className="absolute top-3 left-6 right-6 h-6 bg-gradient-to-b from-white/30 to-transparent rounded-full rotate-[-12deg] blur-[0.2px] pointer-events-none" />
                        
                        <span className="text-4xl font-extrabold tracking-tight font-mono text-amber-300 drop-shadow-[0_2px_10px_rgba(245,158,11,0.5)]">
                          {dhikrCount}
                        </span>
                        <span className="text-[10px] text-amber-500/80 font-black tracking-widest uppercase mt-2">
                          {isAr ? "اضغط للتسبيح" : "Tap to count"}
                        </span>
                      </button>
                    </div>

                    <p className="text-zinc-500 text-[10px] text-center mt-6">
                      {isAr ? "يتم حفظ تسبيحاتك وتحديث إنجازاتك اليومية تلقائياً" : "Your counts are accumulated and automatically sync with daily goals"}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default TabBar;
