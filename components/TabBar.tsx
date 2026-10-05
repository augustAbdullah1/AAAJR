import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Tab, Settings, Profile } from "../types";
import { M3Switch } from "./ui/m3/M3Switch";
import { useBodyScrollLock } from "../hooks/useBodyScrollLock";
import { triggerHaptic } from "../utils/haptics";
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
  Tv,
  Flame,
  AlignJustify
} from "lucide-react";
import FloatingQuickRibbon from "./navigation/FloatingQuickRibbon";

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
  const [menuTab, setMenuTab] = useState<'all' | 'worship' | 'explorer' | 'tools'>('all');

  // Lock body & background scroll when any TabBar overlay/modal is open
  useBodyScrollLock(isMenuOpen || isCustomizeOpen || isWidgetCustomizeOpen || isBgCustomizeOpen || isQuickActionsCustomizeOpen);

  // Listen to global open-quick-actions event from HomeTopBar header
  useEffect(() => {
    const handleOpenQuickActions = () => {
      setIsMenuOpen(true);
    };
    window.addEventListener('open-quick-actions', handleOpenQuickActions);
    return () => {
      window.removeEventListener('open-quick-actions', handleOpenQuickActions);
    };
  }, []);

  const [ripples, setRipples] = useState<{ id: string; x: number; y: number }[]>([]);

  const tabContainerRef = useRef<HTMLDivElement>(null);
  const [edgeImpact, setEdgeImpact] = useState<'left' | 'right' | null>(null);
  const [impactKey, setImpactKey] = useState(0);
  const [isDraggingLiquid, setIsDraggingLiquid] = useState(false);
  const [dragHoveredTab, setDragHoveredTab] = useState<string | null>(null);
  const [dragXPos, setDragXPos] = useState<number | null>(null);
  const lastImpactTimeRef = useRef<number>(0);

  const isAr = settings.language !== "en";
  const isLightMode = settings.appearanceMode === 'light' || (settings.appearanceMode === 'auto' && typeof window !== 'undefined' && !window.matchMedia('(prefers-color-scheme: dark)').matches);

  const isLuxe = false;
  const isRawdah = false;
  const is3D = false;
  const activeMorphEnabled = true;

  const triggerLiquidRipple = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const newId = `${Date.now()}-${Math.random()}`;
    setRipples(prev => [...prev.slice(-3), { id: newId, x, y }]);
    setTimeout(() => {
      setRipples(prev => prev.filter(r => r.id !== newId));
    }, 700);
  };

  const checkEdgeImpact = (infoPointX: number) => {
    if (!tabContainerRef.current) return;
    const rect = tabContainerRef.current.getBoundingClientRect();
    const relativeX = infoPointX - rect.left;
    const width = rect.width;
    const now = Date.now();

    // Check edge collision threshold (32px from left or right edge of TabBar)
    if (relativeX <= 32) {
      if (now - lastImpactTimeRef.current > 380) {
        lastImpactTimeRef.current = now;
        setEdgeImpact('left');
        setImpactKey(k => k + 1);
        if ('vibrate' in navigator) navigator.vibrate([25, 45, 25]);
        setTimeout(() => setEdgeImpact(null), 480);
      }
    } else if (relativeX >= width - 32) {
      if (now - lastImpactTimeRef.current > 380) {
        lastImpactTimeRef.current = now;
        setEdgeImpact('right');
        setImpactKey(k => k + 1);
        if ('vibrate' in navigator) navigator.vibrate([25, 45, 25]);
        setTimeout(() => setEdgeImpact(null), 480);
      }
    }

    // Determine closest tab item under pointer
    const tabButtons = tabContainerRef.current.querySelectorAll('[data-tab-id]');
    let closestTabId: string | null = null;
    let minDistance = Infinity;

    tabButtons.forEach(btn => {
      const btnRect = btn.getBoundingClientRect();
      const btnCenterX = btnRect.left + btnRect.width / 2;
      const dist = Math.abs(infoPointX - btnCenterX);
      if (dist < minDistance && dist < 70) {
        minDistance = dist;
        closestTabId = btn.getAttribute('data-tab-id');
      }
    });

    if (closestTabId && closestTabId !== dragHoveredTab) {
      setDragHoveredTab(closestTabId);
      if ('vibrate' in navigator) navigator.vibrate(8);
    }
  };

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
  const frostedValue = settings.tabBarFrosted !== undefined ? settings.tabBarFrosted : 65;
  const borderRadiusValue = settings.tabBarBorderRadius !== undefined ? settings.tabBarBorderRadius : 99;
  const borderIntensityValue = settings.tabBarBorderIntensity !== undefined ? settings.tabBarBorderIntensity : 8;

  const widgetBlurValue = settings.widgetGlassBlur !== undefined ? settings.widgetGlassBlur : 24;
  const widgetOpacityValue = settings.widgetGlassOpacity !== undefined ? settings.widgetGlassOpacity : 30;
  const widgetGlassValue = settings.widgetGlass !== undefined ? settings.widgetGlass : 20;
  const widgetFrostedValue = settings.widgetFrosted !== undefined ? settings.widgetFrosted : 65;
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
    barSize === 'small' ? 'h-[42px]' : 
    barSize === 'large' ? 'h-[58px]' : 
    'h-[50px]';

  const iconSize = 
    barSize === 'small' ? 'w-[13px] h-[13px]' : 
    barSize === 'large' ? 'w-[20px] h-[20px]' : 
    'w-[16px] h-[16px]';

  const labelClass = 
    barSize === 'small' ? 'text-[7.5px]' : 
    barSize === 'large' ? 'text-[9.5px]' : 
    'text-[8px]';

  const profileSize = 
    barSize === 'small' ? 'w-[26px] h-[26px]' : 
    barSize === 'large' ? 'w-[36px] h-[36px]' : 
    'w-[30px] h-[30px]';

  const profileIconSize = 
    barSize === 'small' ? 'w-[12px] h-[12px]' : 
    barSize === 'large' ? 'w-[16px] h-[16px]' : 
    'w-[14px] h-[14px]';

  const btnPadding = 
    barSize === 'small' ? 'py-0.5 px-1.5' : 
    barSize === 'large' ? 'py-1.5 px-3' : 
    'py-1 px-2';

  // Map our Tab items in RTL order requested by user: Profile (الحساب), Home (الرئيسية), Sections (الأقسام), Settings (الإعدادات)
  const navTabs = [
    { id: "profile" as Tab, label: isAr ? "الحساب" : "Account", Icon: User, isAvatar: true },
    { id: "home" as Tab, label: isAr ? "الرئيسية" : "Home", Icon: Home },
    { id: "sections" as Tab, label: isAr ? "الأقسام" : "Sections", Icon: LayoutGrid },
    { id: "settings" as Tab, label: isAr ? "الإعدادات" : "Settings", Icon: SettingsIcon }
  ];

  const hiddenTabs = settings.hiddenTabs || [];
  const navTabsFiltered = navTabs.filter(tab => !hiddenTabs.includes(tab.id));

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
    triggerHaptic('light');
    window.dispatchEvent(new CustomEvent('clear-active-view'));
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
    if ("vibrate" in navigator) {
      navigator.vibrate([40, 30, 40]);
    }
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
    window.dispatchEvent(new CustomEvent('clear-active-view'));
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

  const totalVisibleItems = navTabsFiltered.length;
  const dynamicMaxWidth = 
    totalVisibleItems >= 6 ? "max-w-[340px] w-[90%]" :
    totalVisibleItems === 5 ? "max-w-[300px] w-[86%]" :
    totalVisibleItems === 4 ? "max-w-[270px] sm:max-w-[285px] w-[82%]" :
    totalVisibleItems === 3 ? "max-w-[220px]" :
    totalVisibleItems === 2 ? "max-w-[160px]" :
    "max-w-[120px]";

  const tabGap = 
    barSize === 'small' ? 'gap-2' : 
    barSize === 'large' ? 'gap-4' : 
    'gap-2.5';

  return (
    <>
      {/* Global Liquid Glass SVG Refraction Displacement & Micro-Texture Filter Engine */}
      <svg className="fixed top-0 left-0 w-0 h-0 pointer-events-none -z-50 overflow-hidden" aria-hidden="true" style={{ position: 'absolute' }}>
        <defs>
          {/* Extreme Tactile Noise & Carbon-Glass Micro-Grain Pattern */}
          <filter id="menu-tactile-grain" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="4" stitchTiles="stitch" result="noise" />
            <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.07 0" in="noise" result="coloredNoise" />
            <feComposite operator="in" in="coloredNoise" in2="SourceGraphic" />
          </filter>

          {/* Extreme Specular Bevel 3D Lighting Filter for Menu Tiles & Accents */}
          <filter id="menu-specular-bevel" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="1.5" result="blur" />
            <feSpecularLighting in="blur" surfaceScale="2" specularConstant="1.2" specularExponent="20" lightingColor="#ffffff" result="specOut">
              <fePointLight x="-100" y="-100" z="300" />
            </feSpecularLighting>
            <feComposite in="specOut" in2="SourceAlpha" operator="in" result="specular" />
            <feComposite in="SourceGraphic" in2="specular" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" />
          </filter>

          {/* User provided custom Liquid Glass Filter (#lg-filter) */}
          <filter id="lg-filter" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feImage x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" href="data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22420%22%20height%3D%22280%22%20viewBox%3D%220%200%20420%20280%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22Y%22%20x1%3D%220%22%20x2%3D%220%22%20y1%3D%227%25%22%20y2%3D%2293%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%230F0%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23000%22%2F%3E%3C%2FlinearGradient%3E%3ClinearGradient%20id%3D%22X%22%20x1%3D%225%25%22%20x2%3D%2295%25%22%20y1%3D%220%22%20y2%3D%220%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23F00%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23000%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22420%22%20height%3D%22280%22%20fill%3D%22%23808080%22%2F%3E%3Cg%20filter%3D%22blur(2px)%22%3E%3Crect%20width%3D%22420%22%20height%3D%22280%22%20fill%3D%22%23000080%22%2F%3E%3Crect%20width%3D%22420%22%20height%3D%22280%22%20fill%3D%22url(%23Y)%22%20style%3D%22mix-blend-mode%3Ascreen%22%2F%3E%3Crect%20width%3D%22420%22%20height%3D%22280%22%20fill%3D%22url(%23X)%22%20style%3D%22mix-blend-mode%3Ascreen%22%2F%3E%3Crect%20x%3D%2219%22%20y%3D%2219%22%20width%3D%22382%22%20height%3D%22242%22%20rx%3D%22101%22%20ry%3D%22101%22%20fill%3D%22%23808080%22%20filter%3D%22blur(19px)%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E" result="displacementMap" />
            <feDisplacementMap in="SourceGraphic" in2="displacementMap" scale="28" xChannelSelector="R" yChannelSelector="G" />
            <feColorMatrix type="matrix" result="displacedR" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" />
            <feDisplacementMap in="SourceGraphic" in2="displacementMap" scale="26" xChannelSelector="R" yChannelSelector="G" />
            <feColorMatrix type="matrix" result="displacedG" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" />
            <feDisplacementMap in="SourceGraphic" in2="displacementMap" scale="24" xChannelSelector="R" yChannelSelector="G" />
            <feColorMatrix type="matrix" result="displacedB" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" />
            <feBlend in="displacedR" in2="displacedG" mode="screen" result="rg" />
            <feBlend in="rg" in2="displacedB" mode="screen" />
          </filter>

          {/* Alias Filter ID for backward compatibility */}
          <filter id="liquid-glass-refraction-filter" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feImage x="0" y="0" width="420" height="280" href="data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22420%22%20height%3D%22280%22%20viewBox%3D%220%200%20420%20280%22%3E%3Cdefs%3E%3ClinearGradient%20id%3D%22Y%22%20x1%3D%220%22%20x2%3D%220%22%20y1%3D%223%25%22%20y2%3D%2297%25%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%230F0%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23000%22%2F%3E%3C%2FlinearGradient%3E%3ClinearGradient%20id%3D%22X%22%20x1%3D%222%25%22%20x2%3D%2298%25%22%20y1%3D%220%22%20y2%3D%220%22%3E%3Cstop%20offset%3D%220%25%22%20stop-color%3D%22%23F00%22%2F%3E%3Cstop%20offset%3D%22100%25%22%20stop-color%3D%22%23000%22%2F%3E%3C%2FlinearGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22420%22%20height%3D%22280%22%20fill%3D%22%23808080%22%2F%3E%3Cg%20filter%3D%22blur(2px)%22%3E%3Crect%20width%3D%22420%22%20height%3D%22280%22%20fill%3D%22%23000080%22%2F%3E%3Crect%20width%3D%22420%22%20height%3D%22280%22%20fill%3D%22url(%23Y)%22%20style%3D%22mix-blend-mode%3Ascreen%22%2F%3E%3Crect%20width%3D%22420%22%20height%3D%22280%22%20fill%3D%22url(%23X)%22%20style%3D%22mix-blend-mode%3Ascreen%22%2F%3E%3Crect%20x%3D%2217%22%20y%3D%2217%22%20width%3D%22386%22%20height%3D%22246%22%20rx%3D%2223%22%20ry%3D%2223%22%20fill%3D%22%23808080%22%20filter%3D%22blur(17px)%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E" result="displacementMap" />
            <feDisplacementMap in="SourceGraphic" in2="displacementMap" scale="82" xChannelSelector="R" yChannelSelector="G" />
            <feColorMatrix type="matrix" result="displacedR" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" />
            <feDisplacementMap in="SourceGraphic" in2="displacementMap" scale="80" xChannelSelector="R" yChannelSelector="G" />
            <feColorMatrix type="matrix" result="displacedG" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" />
            <feDisplacementMap in="SourceGraphic" in2="displacementMap" scale="78" xChannelSelector="R" yChannelSelector="G" />
            <feColorMatrix type="matrix" result="displacedB" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" />
            <feBlend in="displacedR" in2="displacedG" mode="screen" result="rg" />
            <feBlend in="rg" in2="displacedB" mode="screen" />
          </filter>
          {/* Metaball Liquid Sticky Bubble Gooey Filter Engine */}
          <filter id="metaball-gooey-filter" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur" />
            <feColorMatrix 
              in="blur" 
              mode="matrix" 
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" 
              result="gooey" 
            />
            <feComposite in="SourceGraphic" in2="gooey" operator="atop" />
          </filter>
        </defs>
      </svg>

      {/* Dynamic Tab Bar Container */}
      <div className="fixed bottom-3 left-0 right-0 z-[90] flex flex-col items-center justify-center pointer-events-none px-2">
        <motion.div 
          initial={{ y: 80, opacity: 0, scale: 0.95 }}
          animate={{ 
            y: isShrunken ? 14 : 0, 
            opacity: 1, 
            scale: isShrunken ? 0.86 : 1 
          }}
          exit={{ 
            y: 90, 
            opacity: 0, 
            scale: 0.88, 
            transition: { duration: 0.22, ease: "easeOut" } 
          }}
          transition={{ type: "spring", stiffness: 340, damping: 26 }}
          className="w-full flex flex-row items-center justify-center gap-3 pointer-events-none"
          style={{ direction: isAr ? 'rtl' : 'ltr' }}
        >
        {/* CodePen iOS26 Liquid Glass Navbar Capsule */}
        <motion.div
          layout
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 24 }}
          className={`w-full ${dynamicMaxWidth} pointer-events-auto relative`}
        >
          {/* Ambient Glow Orb behind Liquid Glass Navbar */}
          <div className="absolute -inset-2 rounded-full pointer-events-none -z-20 opacity-65 blur-2xl transition-all duration-500 bg-gradient-to-r from-blue-500/15 via-sky-400/20 to-indigo-500/15" />

          <motion.div 
            key={`tabbar-impact-${impactKey}`}
            ref={tabContainerRef}
            onPointerDown={(e) => {
              setIsDraggingLiquid(true);
              if (tabContainerRef.current) {
                const rect = tabContainerRef.current.getBoundingClientRect();
                const x = e.clientX - rect.left;
                setDragXPos(x);

                const buttons = Array.from(tabContainerRef.current.querySelectorAll('[data-tab-id]'));
                let minDistance = Infinity;
                let closestId: string | null = null;
                buttons.forEach((btn) => {
                  const bRect = btn.getBoundingClientRect();
                  const center = bRect.left + bRect.width / 2;
                  const dist = Math.abs(e.clientX - center);
                  if (dist < minDistance) {
                    minDistance = dist;
                    closestId = btn.getAttribute('data-tab-id');
                  }
                });
                if (closestId) setDragHoveredTab(closestId);
              }
            }}
            onPointerMove={(e) => {
              if (!isDraggingLiquid || !tabContainerRef.current) return;
              const rect = tabContainerRef.current.getBoundingClientRect();
              const x = e.clientX - rect.left;
              setDragXPos(x);

              const buttons = Array.from(tabContainerRef.current.querySelectorAll('[data-tab-id]'));
              let minDistance = Infinity;
              let closestId: string | null = null;
              buttons.forEach((btn) => {
                const bRect = btn.getBoundingClientRect();
                const center = bRect.left + bRect.width / 2;
                const dist = Math.abs(e.clientX - center);
                if (dist < minDistance) {
                  minDistance = dist;
                  closestId = btn.getAttribute('data-tab-id');
                }
              });
              if (closestId && closestId !== dragHoveredTab) {
                setDragHoveredTab(closestId);
                triggerHaptic('selection');
              }
            }}
            onPointerUp={(e) => {
              if (isDraggingLiquid && tabContainerRef.current) {
                const buttons = Array.from(tabContainerRef.current.querySelectorAll('[data-tab-id]'));
                let minDistance = Infinity;
                let closestTabId: Tab = activeTab;
                buttons.forEach((btn) => {
                  const bRect = btn.getBoundingClientRect();
                  const center = bRect.left + bRect.width / 2;
                  const dist = Math.abs(e.clientX - center);
                  if (dist < minDistance) {
                    minDistance = dist;
                    const tabId = btn.getAttribute('data-tab-id');
                    if (tabId) closestTabId = tabId as Tab;
                  }
                });
                triggerHaptic('light');
                handleTabClick(closestTabId);
              }
              setIsDraggingLiquid(false);
              setDragHoveredTab(null);
              setDragXPos(null);
            }}
            onPointerCancel={() => {
              setIsDraggingLiquid(false);
              setDragHoveredTab(null);
              setDragXPos(null);
            }}
            animate={
              edgeImpact === 'left' ? {
                x: [-14, 10, -5, 2, 0],
                scaleX: [1.08, 0.93, 1.02, 1],
                scaleY: [0.9, 1.06, 0.98, 1],
                rotate: [-1.8, 1.2, -0.6, 0]
              } : edgeImpact === 'right' ? {
                x: [14, -10, 5, -2, 0],
                scaleX: [1.08, 0.93, 1.02, 1],
                scaleY: [0.9, 1.06, 0.98, 1],
                rotate: [1.8, -1.2, 0.6, 0]
              } : { x: 0, scaleX: 1, scaleY: 1, rotate: 0 }
            }
            transition={
              edgeImpact 
                ? { duration: 0.45, ease: [0.22, 1, 0.36, 1] } 
                : { type: "spring", stiffness: 520, damping: 18 }
            }
            className={`ios26-nav-inner h-[48px] sm:h-[50px] p-0.5 sm:p-1 grid grid-cols-4 items-center gap-0.5 rounded-full relative overflow-hidden transition-all duration-300 w-full touch-none select-none cursor-grab ${isDraggingLiquid ? 'cursor-grabbing scale-[1.02]' : ''}`}
            style={{
              backdropFilter: 'blur(12px) saturate(1.4)',
              WebkitBackdropFilter: 'blur(12px) saturate(1.4)',
              background: isLightMode 
                ? 'rgba(238, 242, 248, 0.82)' 
                : `rgba(20, 24, 34, ${Math.max(0.72, (opacityValue / 100))})`,
              boxShadow: isLightMode 
                ? '10px 10px 28px rgba(148, 160, 181, 0.28), -10px -10px 28px rgba(255, 255, 255, 0.90), inset 0 1px 0 rgba(255,255,255,0.95)' 
                : '12px 12px 32px rgba(0, 0, 0, 0.55), -12px -12px 32px rgba(255, 255, 255, 0.04), inset 0 1px 0 rgba(255,255,255,0.20)',
              border: isLightMode ? '1px solid rgba(123, 138, 161, 0.22)' : '1px solid rgba(165, 177, 205, 0.18)',
              transform: 'translateZ(0)'
            }}
          >
            {/* Dynamic Sheen Nav Glow Overlay */}
            <div className="absolute inset-0 rounded-full pointer-events-none z-0 bg-radial from-sky-400/10 via-transparent to-transparent opacity-80" />

            {/* Continuous Free-Drag Refractive Liquid Glass Indicator */}
            {isDraggingLiquid && dragXPos !== null && tabContainerRef.current && (() => {
              const containerW = tabContainerRef.current.getBoundingClientRect().width;
              const totalTabs = navTabsFiltered.length || 4;
              const itemW = containerW / totalTabs;
              const minX = 4;
              const maxX = Math.max(4, containerW - itemW - 4);
              const targetX = Math.max(minX, Math.min(maxX, dragXPos - itemW / 2));

              return (
                <motion.div
                  initial={false}
                  animate={{
                    x: targetX,
                    scale: 1.08,
                    scaleY: 1.05
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 550,
                    damping: 30,
                    mass: 0.25
                  }}
                  className="tab-indicator absolute top-1.5 bottom-1.5 sm:top-2 sm:bottom-2 left-0 rounded-full z-10 overflow-hidden pointer-events-none transform-gpu will-change-transform"
                  style={{
                    left: 0,
                    direction: 'ltr',
                    width: `${100 / totalTabs}%`,
                    background: isLightMode
                      ? 'rgba(255, 255, 255, 0.70)'
                      : 'rgba(255, 255, 255, 0.16)',
                    backdropFilter: 'blur(1.5px) url(#lg-filter) blur(3px) saturate(1.5) brightness(1.1)',
                    WebkitBackdropFilter: 'blur(12px) saturate(1.8) brightness(1.15) contrast(1.05)',
                    boxShadow: isLightMode
                      ? 'inset 0 0 0 1px rgba(255, 255, 255, 0.75), inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.95), inset 0 0 12px rgba(255, 255, 255, 0.50), 0 10px 28px rgba(148, 160, 181, 0.40)'
                      : 'inset 0 0 0 1px rgba(255, 255, 255, 0.22), inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.55), inset 0 0 12px rgba(255, 255, 255, 0.25), 0 10px 32px rgba(0, 0, 0, 0.55)'
                  }}
                />
              );
            })()}

            {/* Main Navigation Tabs */}
            {navTabsFiltered.map((tab) => {
              const targetTab = dragHoveredTab || activeTab;
              const isActive = targetTab === tab.id;
              const userAvatar = profileImage || profile?.profileImage || (profile as any)?.avatar;

              return (
                <button
                  key={tab.id}
                  data-tab-id={tab.id}
                  onClick={(e) => {
                    triggerLiquidRipple(e);
                    handleTabClick(tab.id);
                  }}
                  className={`ios-item relative h-[38px] sm:h-[40px] w-full rounded-full flex flex-col items-center justify-center gap-0.5 focus:outline-none select-none cursor-pointer group z-10 transition-colors duration-200 ${
                    isActive
                      ? (isLightMode ? "text-[#3b82f6] font-extrabold" : "text-[#4f8cff] font-extrabold")
                      : (isLightMode ? "text-slate-600 hover:text-[#3b82f6] active:scale-95" : "text-zinc-400 hover:text-[#4f8cff] active:scale-95")
                  }`}
                >
                  {isActive && !isDraggingLiquid && (
                    <motion.div
                      layoutId="codepen-liquid-tab-indicator"
                      initial={false}
                      className="tab-indicator absolute -inset-0.5 sm:-inset-1 rounded-full z-0 overflow-hidden transform-gpu will-change-transform"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 28,
                        mass: 0.35
                      }}
                      style={{
                        background: isLightMode
                          ? 'rgba(255, 255, 255, 0.65)'
                          : 'rgba(255, 255, 255, 0.12)',
                        backdropFilter: 'blur(1.5px) url(#lg-filter) blur(3px) saturate(1.5) brightness(1.1)',
                        WebkitBackdropFilter: 'blur(12px) saturate(1.8) brightness(1.15) contrast(1.05)',
                        boxShadow: isLightMode
                          ? 'inset 0 0 0 1px rgba(255, 255, 255, 0.65), inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.95), inset 0 0 12px rgba(255, 255, 255, 0.40), 0 8px 24px rgba(148, 160, 181, 0.32)'
                          : 'inset 0 0 0 1px rgba(255, 255, 255, 0.18), inset 1.5px 1.5px 0 rgba(255, 255, 255, 0.50), inset 0 0 12px rgba(255, 255, 255, 0.20), 0 8px 32px rgba(0, 0, 0, 0.45)'
                      }}
                    />
                  )}
                  
                  {/* Interactive Ripple Overlay */}
                  {ripples.map(r => (
                    <motion.span
                      key={r.id}
                      initial={{ scale: 0, opacity: 0.8 }}
                      animate={{ scale: 2.8, opacity: 0 }}
                      transition={{ duration: 0.65, ease: "easeOut" }}
                      style={{ top: r.y, left: r.x }}
                      className="absolute w-8 h-8 -ml-4 -mt-4 rounded-full bg-white/25 backdrop-blur-sm pointer-events-none border border-white/40 z-20"
                    />
                  ))}

                  {/* Icon or Profile Avatar Picture */}
                  {tab.isAvatar ? (
                    <div className="relative z-10 flex items-center justify-center">
                      <div className={`w-[21px] h-[21px] sm:w-[23px] sm:h-[23px] rounded-full p-0.5 transition-transform duration-200 ${
                        isActive 
                          ? 'ring-2 ring-blue-400 dark:ring-blue-400 scale-105 shadow-sm' 
                          : 'border border-slate-400/50 dark:border-white/40 hover:scale-105'
                      } overflow-hidden bg-zinc-800 flex items-center justify-center shrink-0`}>
                        {userAvatar ? (
                          <img 
                            src={userAvatar} 
                            alt={profile?.name || "Profile"} 
                            className="w-full h-full rounded-full object-cover" 
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="w-full h-full rounded-full bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center text-white font-black text-[10px]">
                            {profile?.name ? profile.name.trim().charAt(0).toUpperCase() : <User className="w-3.5 h-3.5 text-white stroke-[2.5]" />}
                          </div>
                        )}
                      </div>
                      {profile?.streak ? (
                        <div className="absolute -bottom-1 -right-1 w-2.5 h-2.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 flex items-center justify-center text-[6px] text-white shadow-xs font-mono">
                          🔥
                        </div>
                      ) : null}
                    </div>
                  ) : (
                    <tab.Icon className={`w-[17px] h-[17px] relative z-10 transition-all duration-200 ${
                      isActive 
                        ? (isLightMode ? 'text-[#3b82f6] scale-105' : 'text-[#4f8cff] scale-105 drop-shadow-[0_2px_8px_rgba(79,140,255,0.4)]') 
                        : ''
                    }`} strokeWidth={isActive ? 2.5 : 1.9} />
                  )}

                  <span className={`text-[9px] tracking-tight relative z-10 transition-all duration-200 ${
                    isActive 
                      ? (isLightMode ? 'text-[#3b82f6] font-black' : 'text-[#4f8cff] font-black') 
                      : 'font-semibold'
                  }`}>{tab.label}</span>
                </button>
              );
            })}
          </motion.div>
        </motion.div>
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

            {/* Bottom Sheet Modal with extreme realistic depth, tactile texture, and hardware acceleration */}
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed bottom-0 inset-x-0 max-w-[440px] mx-auto border-t rounded-t-[2.5rem] px-5 pt-5 pb-8 z-[101] shadow-[0_-20px_60px_rgba(0,0,0,0.85),0_0_0_1px_rgba(255,255,255,0.08)] text-white pointer-events-auto font-sans max-h-[92vh] overflow-y-auto no-scrollbar transform-gpu will-change-transform relative"
              style={{
                backdropFilter: `blur(${Math.min(28, Math.max(16, blurValue))}px) saturate(1.4) brightness(1.04)`,
                WebkitBackdropFilter: `blur(${Math.min(28, Math.max(16, blurValue))}px) saturate(1.4) brightness(1.04)`,
                background: `linear-gradient(180deg, rgba(16, 20, 31, ${(opacityValue / 100) * 0.96}) 0%, rgba(8, 10, 16, ${(opacityValue / 100) * 0.98}) 100%)`,
                borderColor: `rgba(255, 255, 255, ${Math.max(0.12, borderIntensityValue / 80)})`
              }}
            >
              {/* 1. Procedural Micro-Texture Noise Overlay */}
              <div 
                className="absolute inset-0 pointer-events-none rounded-t-[2.5rem] opacity-35 mix-blend-overlay z-0"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.15'/%3E%3C/svg%3E")`,
                  backgroundSize: '120px 120px'
                }}
              />

              {/* 2. Micro-Carbon / Diamond Brushed Weave Tactile Substrate */}
              <div 
                className="absolute inset-0 pointer-events-none rounded-t-[2.5rem] opacity-[0.04] z-0"
                style={{
                  backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.4) 1px, transparent 1px), radial-gradient(rgba(255, 255, 255, 0.2) 1px, transparent 1px)',
                  backgroundSize: '8px 8px',
                  backgroundPosition: '0 0, 4px 4px'
                }}
              />

              {/* 3. Multi-Layered Volumetric Ambient Depth Glows */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-t-[2.5rem] -z-10">
                <div className="absolute top-[-50px] left-[-30px] w-72 h-72 rounded-full bg-amber-500/15 blur-[75px]" />
                <div className="absolute top-[30%] right-[-40px] w-64 h-64 rounded-full bg-emerald-500/10 blur-[80px]" />
                <div className="absolute bottom-[-50px] left-[20%] w-80 h-80 rounded-full bg-sky-500/10 blur-[90px]" />
              </div>

              {/* 4. Realistic Top Rim Specular Highlight & Glass Chamfer Bevel */}
              <div className="absolute top-0 inset-x-8 h-[1.5px] bg-gradient-to-r from-transparent via-white/80 to-transparent rounded-t-[2.5rem] pointer-events-none z-10 opacity-90 shadow-[0_1px_4px_rgba(255,255,255,0.4)]" />
              <div className="absolute top-[2px] inset-x-12 h-[1px] bg-gradient-to-r from-transparent via-amber-400/40 to-transparent pointer-events-none z-10" />

              {/* Glass reflection overlay */}
              {glassValue > 0 && (
                <div 
                  className="absolute inset-0 pointer-events-none transition-opacity duration-300 rounded-t-[2.5rem] z-0"
                  style={{
                    opacity: glassValue / 100,
                    background: 'linear-gradient(145deg, rgba(255, 255, 255, 0.18) 0%, rgba(255, 255, 255, 0.02) 40%, rgba(255, 255, 255, 0.06) 100%)'
                  }}
                />
              )}

              {/* Frosted white overlay */}
              {frostedValue > 0 && (
                <div 
                  className="absolute inset-0 pointer-events-none transition-opacity duration-300 mix-blend-overlay rounded-t-[2.5rem] z-0"
                  style={{
                    backgroundColor: `rgba(255, 255, 255, ${frostedValue / 220})`
                  }}
                />
              )}

              {/* Tactile Pull handle with metallic groove & subtle bevel */}
              <div className="w-14 h-1.5 bg-gradient-to-r from-white/10 via-white/40 to-white/10 rounded-full mx-auto mb-4 relative z-10 shadow-[0_1px_2px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.3)] border border-white/20" />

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
                    {/* Top Sleek Realistic Header & Profile Bar */}
                    <div className="mb-3.5 flex items-center justify-between gap-2.5" dir={isAr ? "rtl" : "ltr"}>
                      {/* Title & Badge */}
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-2xl bg-gradient-to-b from-amber-500/20 to-amber-600/5 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_4px_12px_rgba(245,158,11,0.15)] shrink-0 relative overflow-hidden">
                          <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent pointer-events-none" />
                          <Sparkles className="w-4.5 h-4.5 drop-shadow-[0_2px_4px_rgba(245,158,11,0.5)]" />
                        </div>
                        <div className="flex flex-col text-start">
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-xs sm:text-sm font-black text-white tracking-wide drop-shadow-sm">
                              {isAr ? "الخدمات والخيارات" : "Quick Actions"}
                            </h3>
                            <span className="px-1.5 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/25 text-[8px] font-black text-amber-300 uppercase tracking-wider">
                              PRO
                            </span>
                          </div>
                          <span className="text-[9.5px] font-medium text-zinc-400">
                            {isAr ? "وصول سريع للطاعات والأدوات النورانية" : "Fast access to spiritual tools"}
                          </span>
                        </div>
                      </div>

                      {/* Tactile Realistic Profile Pill */}
                      {profile && (
                        <button
                          onClick={() => {
                            if (onOpenProfile) onOpenProfile();
                            setIsMenuOpen(false);
                          }}
                          className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-b from-white/[0.08] to-white/[0.02] hover:from-white/[0.12] hover:to-white/[0.05] border border-white/15 hover:border-white/25 rounded-full transition-all active:scale-95 cursor-pointer backdrop-blur-xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.15),0_4px_12px_rgba(0,0,0,0.3)] shrink-0 group relative overflow-hidden"
                        >
                          <div className="relative w-6 h-6 rounded-full border border-white/30 overflow-hidden bg-zinc-900 shrink-0 shadow-inner">
                            {profileImage ? (
                              <img src={profileImage} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            ) : (
                              <User className="w-3.5 h-3.5 text-zinc-300 absolute inset-0 m-auto" />
                            )}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[11px] font-bold text-zinc-200 group-hover:text-white truncate max-w-[80px]">
                              {profile.name || (isAr ? "الحساب" : "Profile")}
                            </span>
                            {profile.streak > 0 && (
                              <span className="text-[10px] font-mono text-amber-300 font-black bg-gradient-to-r from-amber-500/20 to-orange-500/20 px-1.5 py-0.2 rounded-full border border-amber-500/30 shadow-[0_0_8px_rgba(245,158,11,0.2)]">
                                🔥{profile.streak}
                              </span>
                            )}
                          </div>
                        </button>
                      )}
                    </div>

                    {/* Realistic Category Segmented Control Switcher with tactile embossed bevel */}
                    <div className="flex gap-1.5 bg-[#0e111a]/80 p-1.5 rounded-2xl border border-white/[0.08] shadow-[inset_0_2px_4px_rgba(0,0,0,0.6),0_1px_0_rgba(255,255,255,0.05)] mb-3.5 backdrop-blur-md" dir={isAr ? "rtl" : "ltr"}>
                      {(['all', 'worship', 'explorer', 'tools'] as const).map((tabId) => {
                        const tabLabel = 
                          tabId === 'all' ? (isAr ? "الكل" : "All") :
                          tabId === 'worship' ? (isAr ? "العبادات" : "Worship") :
                          tabId === 'explorer' ? (isAr ? "النفحات" : "Insights") :
                          (isAr ? "الأدوات" : "Tools");
                        
                        const isActive = menuTab === tabId;
                        
                        return (
                          <button
                            key={tabId}
                            onClick={() => {
                              setMenuTab(tabId);
                              if ("vibrate" in navigator) navigator.vibrate(8);
                            }}
                            className={`flex-1 py-1.5 px-2 text-[11px] font-bold rounded-xl transition-all relative flex items-center justify-center cursor-pointer`}
                          >
                            {isActive && (
                              <motion.div
                                layoutId="activeMenuTabBackground"
                                className="absolute inset-0 bg-gradient-to-b from-white/[0.16] to-white/[0.04] border border-white/20 text-white shadow-[0_2px_8px_rgba(0,0,0,0.4),inset_0_1px_1px_rgba(255,255,255,0.25)] rounded-xl -z-10 backdrop-blur-md"
                                transition={{ type: "spring", stiffness: 400, damping: 28 }}
                              />
                            )}
                            <span className={isActive ? "text-white font-black drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]" : "text-zinc-400 font-bold hover:text-zinc-200"}>
                              {tabLabel}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* 2-Column Extreme Realism & Tactile Textured Grid of Quick Action Tiles */}
                    <div className="grid grid-cols-2 gap-2.5 mb-2.5 max-h-[42vh] overflow-y-auto no-scrollbar pr-0.5" dir={isAr ? "rtl" : "ltr"}>
                      {(() => {
                        const hiddenActions = settings.hiddenQuickActions || [];

                        // Build raw list of quick actions
                        const launcherActionsList = [
                          {
                            id: 'quick_dhikr',
                            category: 'worship',
                            label: isAr ? "تسبيح سريع" : "Quick Dhikr",
                            subtitle: isAr ? "مسبحة تفاعلية عائمة" : "Floating rapid counter",
                            icon: <Sparkles className="w-4.5 h-4.5 text-amber-300" />,
                            iconBg: 'bg-gradient-to-b from-amber-400/20 to-amber-600/5 border-amber-400/30 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.2)]',
                            accentBorder: 'group-hover:border-amber-400/40',
                            glowGrad: 'from-amber-500/10 via-transparent to-transparent',
                            onClick: () => setIsDhikrMode(true)
                          },
                          {
                            id: 'tasbih_screen',
                            category: 'worship',
                            label: isAr ? "السبحة" : "Tasbih Screen",
                            subtitle: isAr ? "عداد التسبيح التفاعلي" : "Spiritual digital counter",
                            icon: <CircleDashed className="w-4.5 h-4.5 text-indigo-300 animate-spin" style={{ animationDuration: '20s' }} />,
                            iconBg: 'bg-gradient-to-b from-indigo-400/20 to-indigo-600/5 border-indigo-400/30 text-indigo-300 shadow-[0_0_12px_rgba(99,102,241,0.2)]',
                            accentBorder: 'group-hover:border-indigo-400/40',
                            glowGrad: 'from-indigo-500/10 via-transparent to-transparent',
                            onClick: () => {
                              handleTabClick("tasbih");
                              setIsMenuOpen(false);
                            }
                          },
                          {
                            id: 'quran_audio',
                            category: 'worship',
                            label: isAr ? "القرآن الصوتي" : "Quran Audio",
                            subtitle: isAr ? "تلاوات بأجمل الأصوات" : "Recitation audios",
                            icon: <Volume2 className="w-4.5 h-4.5 text-emerald-300" />,
                            iconBg: 'bg-gradient-to-b from-emerald-400/20 to-emerald-600/5 border-emerald-400/30 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.2)]',
                            accentBorder: 'group-hover:border-emerald-400/40',
                            glowGrad: 'from-emerald-500/10 via-transparent to-transparent',
                            onClick: () => {
                              handleTabClick("audio");
                              setIsMenuOpen(false);
                            }
                          },
                          {
                            id: 'random_ayah',
                            category: 'explorer',
                            label: isAr ? "آية عشوائية" : "Random Ayah",
                            subtitle: isAr ? "من نفحات التنزيل" : "Divine verse of wisdom",
                            icon: <BookOpen className="w-4.5 h-4.5 text-cyan-300" />,
                            iconBg: 'bg-gradient-to-b from-cyan-400/20 to-cyan-600/5 border-cyan-400/30 text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.2)]',
                            accentBorder: 'group-hover:border-cyan-400/40',
                            glowGrad: 'from-cyan-500/10 via-transparent to-transparent',
                            onClick: () => triggerGlobalEvent("open-random-ayah")
                          },
                          {
                            id: 'random_dua',
                            category: 'explorer',
                            label: isAr ? "دعاء عشوائي" : "Random Dua",
                            subtitle: isAr ? "سؤال الله والابتهال" : "Supplication & prayers",
                            icon: <Heart className="w-4.5 h-4.5 text-rose-300" />,
                            iconBg: 'bg-gradient-to-b from-rose-400/20 to-rose-600/5 border-rose-400/30 text-rose-300 shadow-[0_0_12px_rgba(244,63,94,0.2)]',
                            accentBorder: 'group-hover:border-rose-400/40',
                            glowGrad: 'from-rose-500/10 via-transparent to-transparent',
                            onClick: () => triggerGlobalEvent("open-random-dua")
                          },
                          {
                            id: 'good_deed',
                            category: 'explorer',
                            label: isAr ? "عمل صالح" : "Good Deed",
                            subtitle: isAr ? "فكرة مباركة يومية" : "Daily righteousness",
                            icon: <Gift className="w-4.5 h-4.5 text-purple-300" />,
                            iconBg: 'bg-gradient-to-b from-purple-400/20 to-purple-600/5 border-purple-400/30 text-purple-300 shadow-[0_0_12px_rgba(168,85,247,0.2)]',
                            accentBorder: 'group-hover:border-purple-400/40',
                            glowGrad: 'from-purple-500/10 via-transparent to-transparent',
                            onClick: () => triggerGlobalEvent("open-good-deed")
                          },
                          {
                            id: 'qibla_finder',
                            category: 'tools',
                            label: isAr ? "اتجاه القبلة" : "Qibla Finder",
                            subtitle: isAr ? "بوصلة القبلة بالـ GPS" : "Precise compass view",
                            icon: <Compass className="w-4.5 h-4.5 text-rose-300" />,
                            iconBg: 'bg-gradient-to-b from-rose-400/20 to-rose-600/5 border-rose-400/30 text-rose-300 shadow-[0_0_12px_rgba(244,63,94,0.2)]',
                            accentBorder: 'group-hover:border-rose-400/40',
                            glowGrad: 'from-rose-500/10 via-transparent to-transparent',
                            onClick: () => navigateToHomeView("qibla")
                          },
                          {
                            id: 'quran_radio',
                            category: 'worship',
                            label: isAr ? "راديو القرآن" : "Quran Radio",
                            subtitle: isAr ? "بث مباشر للإذاعات" : "Live stream channels",
                            icon: <Radio className="w-4.5 h-4.5 text-emerald-300" />,
                            iconBg: 'bg-gradient-to-b from-emerald-400/20 to-emerald-600/5 border-emerald-400/30 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.2)]',
                            accentBorder: 'group-hover:border-emerald-400/40',
                            glowGrad: 'from-emerald-500/10 via-transparent to-transparent',
                            onClick: () => navigateToHomeView("quran_radio")
                          },
                          {
                            id: 'hijri_calendar',
                            category: 'tools',
                            label: isAr ? "التقويم الهجري" : "Hijri Calendar",
                            subtitle: isAr ? "التقويم والمناسبات" : "Track lunar schedule",
                            icon: <Calendar className="w-4.5 h-4.5 text-sky-300" />,
                            iconBg: 'bg-gradient-to-b from-sky-400/20 to-sky-600/5 border-sky-400/30 text-sky-300 shadow-[0_0_12px_rgba(56,189,248,0.2)]',
                            accentBorder: 'group-hover:border-sky-400/40',
                            glowGrad: 'from-sky-500/10 via-transparent to-transparent',
                            onClick: () => navigateToHomeView("calendar")
                          },
                          {
                            id: 'sunnah_guide',
                            category: 'tools',
                            label: isAr ? "دليل السنن" : "Sunnah Guide",
                            subtitle: isAr ? "إحياء السنن اليومية" : "Revive prophetic habits",
                            icon: <ListTodo className="w-4.5 h-4.5 text-purple-300" />,
                            iconBg: 'bg-gradient-to-b from-purple-400/20 to-purple-600/5 border-purple-400/30 text-purple-300 shadow-[0_0_12px_rgba(168,85,247,0.2)]',
                            accentBorder: 'group-hover:border-purple-400/40',
                            glowGrad: 'from-purple-500/10 via-transparent to-transparent',
                            onClick: () => navigateToHomeView("sunnah_guide")
                          },
                          {
                            id: 'hadith_search',
                            category: 'tools',
                            label: isAr ? "البحث بالحديث" : "Hadith Search",
                            subtitle: isAr ? "البحث والتحقق" : "Verify narrations",
                            icon: <Search className="w-4.5 h-4.5 text-cyan-300" />,
                            iconBg: 'bg-gradient-to-b from-cyan-400/20 to-cyan-600/5 border-cyan-400/30 text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.2)]',
                            accentBorder: 'group-hover:border-cyan-400/40',
                            glowGrad: 'from-cyan-500/10 via-transparent to-transparent',
                            onClick: () => navigateToHomeView("hadith_search")
                          },
                          {
                            id: 'asmaul_husna',
                            category: 'worship',
                            label: isAr ? "الأسماء الحسنى" : "99 Names",
                            subtitle: isAr ? "أسماء الله الحسنى" : "99 Names of Allah",
                            icon: <Award className="w-4.5 h-4.5 text-amber-300" />,
                            iconBg: 'bg-gradient-to-b from-amber-400/20 to-amber-600/5 border-amber-400/30 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.2)]',
                            accentBorder: 'group-hover:border-amber-400/40',
                            glowGrad: 'from-amber-500/10 via-transparent to-transparent',
                            onClick: () => navigateToHomeView("asmaul_husna")
                          }
                        ];

                        const activeLauncherActions = launcherActionsList.filter(act => !hiddenActions.includes(act.id));
                        const filteredActions = menuTab === 'all' 
                          ? activeLauncherActions 
                          : activeLauncherActions.filter(act => act.category === menuTab);

                        return filteredActions.map((action) => {
                          return (
                            <button
                              key={action.id}
                              onClick={() => {
                                if ("vibrate" in navigator) navigator.vibrate(10);
                                action.onClick();
                              }}
                              className={`active:scale-[0.96] rounded-2xl p-3 flex items-center gap-3 bg-gradient-to-b from-[#191d28]/90 to-[#0e1118]/90 hover:from-[#222838]/90 hover:to-[#141822]/90 border border-white/[0.09] hover:border-white/20 transition-all duration-200 group relative overflow-hidden backdrop-blur-xl cursor-pointer text-start w-full shadow-[0_4px_16px_rgba(0,0,0,0.4),inset_0_1px_1px_rgba(255,255,255,0.1)] ${action.accentBorder}`}
                            >
                              {/* Ambient internal light gradient corner */}
                              <div className={`absolute top-0 end-0 w-24 h-24 bg-gradient-to-bl ${action.glowGrad} pointer-events-none transition-opacity duration-300 opacity-60 group-hover:opacity-100`} />
                              
                              {/* Subtle glass chamfer top border */}
                              <div className="absolute top-0 inset-x-2 h-[1px] bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none" />

                              {/* Icon container with realistic depth & metallic border */}
                              <div className={`w-9 h-9 shrink-0 rounded-xl flex items-center justify-center border transition-all duration-200 group-hover:scale-105 shadow-[inset_0_1px_1px_rgba(255,255,255,0.25)] relative ${action.iconBg}`}>
                                <div className="absolute inset-0 bg-gradient-to-tr from-white/15 to-transparent rounded-xl pointer-events-none" />
                                {action.icon}
                              </div>

                              <div className="flex flex-col text-start overflow-hidden relative z-10">
                                <span className="text-[11.5px] font-black text-zinc-100 truncate group-hover:text-white transition-colors drop-shadow-sm">
                                  {action.label}
                                </span>
                                <span className="text-[9px] font-medium text-zinc-400 truncate mt-0.5 group-hover:text-zinc-300 transition-colors">
                                  {action.subtitle}
                                </span>
                              </div>
                            </button>
                          );
                        });
                      })()}
                    </div>

                    {/* Compact Dynamic Dual-Action bar below with heavy glass texture & tactile rims */}
                    <div className="grid grid-cols-2 gap-2 mt-2" dir={isAr ? "rtl" : "ltr"}>
                      <button
                        onClick={() => triggerGlobalEvent("open-global-search")}
                        className="py-2.5 px-3 bg-gradient-to-b from-white/[0.06] to-white/[0.02] hover:from-white/[0.1] hover:to-white/[0.04] border border-white/[0.1] hover:border-white/20 rounded-xl flex items-center justify-center gap-2 text-[10.5px] font-black text-zinc-200 transition-all active:scale-[0.98] backdrop-blur-xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.1),0_2px_8px_rgba(0,0,0,0.3)] cursor-pointer group"
                      >
                        <Search className="w-3.5 h-3.5 text-zinc-400 group-hover:text-white transition-colors" />
                        <span>{isAr ? "البحث" : "Search"}</span>
                      </button>
                      
                      <button
                        onClick={() => triggerGlobalEvent("open-prayer-times")}
                        className="py-2.5 px-3 bg-gradient-to-b from-teal-500/20 to-teal-600/5 hover:from-teal-500/25 hover:to-teal-600/10 border border-teal-500/30 hover:border-teal-400/50 rounded-xl flex items-center justify-center gap-2 text-[10.5px] font-black text-teal-300 transition-all active:scale-[0.98] backdrop-blur-xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.15),0_2px_12px_rgba(16,185,129,0.15)] cursor-pointer group"
                      >
                        <Compass className="w-3.5 h-3.5 text-teal-300 group-hover:rotate-45 transition-transform duration-300" />
                        <span>{isAr ? "مواقيت الصلاة" : "Prayer Times"}</span>
                      </button>
                    </div>

                    {/* Partition Header for Unified Customization */}
                    <button
                      onClick={() => {
                        if ("vibrate" in navigator) navigator.vibrate(10);
                        setIsCustomizeOpen(prev => !prev);
                      }}
                      className="w-full text-start mt-3 mb-1.5 border border-white/5 rounded-xl py-2 px-3 flex items-center justify-between bg-white/[0.02] hover:bg-white/[0.05] active:scale-[0.99] transition-all duration-200 group cursor-pointer"
                      dir={isAr ? "rtl" : "ltr"}
                    >
                      <div className="flex items-center gap-2">
                        <Sliders size={13} className="text-zinc-400 group-hover:text-white transition-colors" />
                        <span className="text-[11px] font-bold text-zinc-300 group-hover:text-white">
                          {isAr ? "تخصيص المظهر والتصميم" : "Customize Design"}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-zinc-500 group-hover:text-zinc-300 text-[9px] font-medium">
                        <span>
                          {isCustomizeOpen 
                            ? (isAr ? "إغلاق" : "Close") 
                            : (isAr ? "تعديل" : "Edit")}
                        </span>
                        {isCustomizeOpen ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </div>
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
                          <div className="bg-white/5 border border-white/[0.06] rounded-2xl p-3.5 flex flex-col gap-3 text-start" dir="rtl">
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
                              <div className="text-start">
                                <span className="text-xs font-bold text-zinc-200 block">
                                  {isAr ? "مزامنة تصميم شريط التنقل والودجتز" : "Sync Nav Bar & Widget Design"}
                                </span>
                                <span className="text-[9px] text-zinc-500 block">
                                  {isAr ? "تطبيق التعديلات على كلاهما معاً بتناغم تلقائي" : "Apply visual edits to both simultaneously"}
                                </span>
                              </div>
                              <M3Switch
                                checked={settings.syncTabBarAndWidgets !== false}
                                onChange={(checked) => {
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
                                }}
                              />
                            </div>

                            {/* If widgets are independent, show the Toggle Widget Unification option here as well */}
                            {settings.syncTabBarAndWidgets === false && (
                              <>
                                <div className="h-px bg-white/10 my-1" />
                                <div className="flex items-center justify-between">
                                  <div className="text-start">
                                    <span className="text-xs font-bold text-zinc-200 block">
                                      {isAr ? "توحيد شكل الودجتز الرئيسية" : "Unify Main Widgets Style"}
                                    </span>
                                    <span className="text-[9px] text-zinc-500 block">
                                      {isAr ? "تطبيق تأثير الزجاج الموحد على جميع الودجتز" : "Enforce matching materials on all widgets"}
                                    </span>
                                  </div>
                                  <M3Switch
                                    checked={settings.unifyWidgetsStyle !== false}
                                    onChange={(checked) => setSettings(prev => ({ ...prev, unifyWidgetsStyle: checked }))}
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
                          <div className="bg-white/5 border border-white/[0.06] rounded-2xl p-4 flex flex-col gap-4 text-start" dir="rtl">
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
                            <div className="flex flex-col gap-1.5 w-full text-start">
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
                            <div className="flex flex-col gap-1.5 w-full text-start">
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
                            <div className="flex flex-col gap-1.5 w-full text-start">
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
                            <div className="flex flex-col gap-1.5 w-full text-start">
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
                            <div className="flex flex-col gap-1.5 w-full text-start">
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
                            <div className="flex flex-col gap-1.5 w-full text-start">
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
                          <div className="bg-white/5 border border-white/[0.06] rounded-2xl p-3.5 mb-1 text-start" dir="rtl">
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
                                    className={`flex items-center justify-between p-2.5 rounded-xl border transition-all text-start ${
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
                      className="w-full text-start mt-1 mb-3 border border-white/10 rounded-2xl py-3 px-4 flex items-center justify-between hover:bg-white/[0.03] active:bg-white/[0.06] transition-all duration-200 group"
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
                          <div className="bg-white/5 border border-white/[0.06] rounded-2xl p-4 flex flex-col gap-4 text-start" dir="rtl">
                            {/* Style selection dropdown */}
                            <div className="flex flex-col gap-1.5 text-start">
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
                                  <span className="text-[10px] font-black text-zinc-400 block w-full text-start">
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
                                  <span className="text-[10px] font-black text-zinc-400 block w-full text-start">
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
                                  <span className="text-[10px] font-black text-zinc-400 block w-full text-start">
                                    {isAr ? 'أو رابط صورة مخصص:' : 'Or custom image URL:'}
                                  </span>
                                  <input
                                    type="text"
                                    placeholder="https://example.com/image.jpg"
                                    value={settings.globalBackgroundImage || ''}
                                    onChange={(e) => setSettings(prev => ({ ...prev, globalBackgroundImage: e.target.value }))}
                                    className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs font-bold text-zinc-200 outline-none focus:ring-2 focus:ring-amber-500/50 text-start font-sans"
                                  />
                                </div>

                                {/* Blur percentage slider */}
                                <div className="flex flex-col gap-1 w-full text-start">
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
                                <div className="flex flex-col gap-1 w-full text-start">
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
                                <span className="text-[10px] font-black text-zinc-400 block w-full text-start">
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
                                <span className="text-[10px] font-black text-zinc-400 block w-full text-start">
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
                      className="w-full text-start mt-1 mb-3 border border-white/10 rounded-2xl py-3 px-4 flex items-center justify-between hover:bg-white/[0.03] active:bg-white/[0.06] transition-all duration-200 group"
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
                          <div className="bg-white/5 border border-white/[0.06] rounded-2xl p-4 flex flex-col gap-4 text-start" dir="rtl">
                            
                            {/* Quick Actions Style Selector */}
                            <div className="flex flex-col gap-2">
                              <span className="text-xs font-black text-zinc-200 block text-start">
                                {isAr ? "نمط وتصميم الخيارات السريعة" : "Quick Actions Design Style"}
                              </span>
                              <span className="text-[9px] text-zinc-500 block text-start -mt-1">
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
                                      className={`p-3 rounded-xl border text-start transition-all flex flex-col justify-between gap-1.5 min-h-[70px] relative overflow-hidden group ${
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
                              <span className="text-xs font-black text-zinc-200 block text-start">
                                {isAr ? "عرض وإخفاء الأدوات السريعة" : "Show / Hide Quick Tools"}
                              </span>
                              <span className="text-[9px] text-zinc-500 block text-start -mt-1 mb-2">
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
                                      className={`flex items-center justify-between p-2.5 rounded-xl border text-start transition-all group ${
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
                        className="flex items-center gap-1 text-xs font-bold text-zinc-400 hover:text-white transition-colors bg-white/[0.04] hover:bg-white/[0.08] px-2.5 py-1.5 rounded-full border border-white/10"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>{isAr ? "رجوع" : "Back"}</span>
                      </button>
                      <div className="flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-amber-400" />
                        <h4 className="text-sm font-black text-white">
                          {isAr ? "مسبحة الكبسولة الذكية" : "Capsule Subhah"}
                        </h4>
                      </div>
                      <button
                        onClick={resetDhikr}
                        className="p-2 rounded-full bg-white/5 border border-white/10 text-zinc-400 hover:text-white hover:bg-white/10 transition-all active:scale-90 shadow-sm"
                        title={isAr ? "إعادة تعيين" : "Reset Count"}
                      >
                        <RotateCcw className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Phrase selector with physical card glass styling */}
                    <div className="w-full bg-gradient-to-b from-[#191d28]/90 to-[#0e1118]/90 border border-white/[0.1] rounded-2xl p-3.5 mb-6 flex flex-col gap-1 text-center shadow-[inset_0_1px_1px_rgba(255,255,255,0.1),0_4px_16px_rgba(0,0,0,0.4)] backdrop-blur-xl relative overflow-hidden">
                      <div className="absolute top-0 inset-x-8 h-[1px] bg-gradient-to-r from-transparent via-amber-400/40 to-transparent pointer-events-none" />
                      <span className="text-[10px] uppercase font-black text-amber-400/90 tracking-widest">
                        {isAr ? "الذكر المحدد" : "Active Dhikr"}
                      </span>
                      <div className="flex items-center justify-between mt-1">
                        <button
                          onClick={() => {
                            if ("vibrate" in navigator) navigator.vibrate(8);
                            setSelectedDhikrIndex(prev => (prev - 1 + dhikrPhrases.length) % dhikrPhrases.length);
                          }}
                          className="w-8 h-8 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center text-zinc-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                        >
                          ◀
                        </button>
                        <div className="flex flex-col items-center py-1 px-2">
                          <span className="text-xl font-black font-amiri text-amber-200 leading-tight drop-shadow-md">
                            {dhikrPhrases[selectedDhikrIndex].ar}
                          </span>
                          <span className="text-[10.5px] text-zinc-400 font-mono mt-0.5">
                            {dhikrPhrases[selectedDhikrIndex].en}
                          </span>
                        </div>
                        <button
                          onClick={() => {
                            if ("vibrate" in navigator) navigator.vibrate(8);
                            setSelectedDhikrIndex(prev => (prev + 1) % dhikrPhrases.length);
                          }}
                          className="w-8 h-8 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-center text-zinc-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                        >
                          ▶
                        </button>
                      </div>
                    </div>

                    {/* Giant Interactive Pulse-Glass Bead Orb with Extreme Texture and Realistic Specular Caustics */}
                    <div className="relative w-48 h-48 flex items-center justify-center select-none my-2">
                      {/* Atmospheric pulse glow */}
                      <motion.div
                        animate={{ scale: [1, 1.28, 1], opacity: [0.25, 0.08, 0.25] }}
                        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute inset-0 bg-amber-500/25 rounded-full blur-3xl"
                      />
                      
                      {/* Orbital tactile ring */}
                      <div className="absolute inset-2 rounded-full border border-dashed border-amber-400/20 animate-spin" style={{ animationDuration: '40s' }} />

                      <button
                        onClick={incrementDhikr}
                        className="relative w-38 h-38 rounded-full bg-gradient-to-b from-[#2a1d08] via-[#1c1303] to-[#0c0801] hover:from-[#35250c] hover:to-[#120c02] active:scale-95 active:shadow-[0_0_50px_rgba(245,158,11,0.6)] border-2 border-amber-400/40 flex flex-col items-center justify-center shadow-[0_20px_40px_rgba(0,0,0,0.8),inset_0_2px_4px_rgba(255,255,255,0.4),inset_0_-4px_8px_rgba(0,0,0,0.8)] transition-all z-10 select-none cursor-pointer group"
                      >
                        {/* Specular glass reflection flare top */}
                        <div className="absolute top-2 left-6 right-6 h-10 bg-gradient-to-b from-white/40 via-amber-200/10 to-transparent rounded-full rotate-[-10deg] blur-[0.6px] pointer-events-none" />
                        
                        {/* Bottom specular reflection rim */}
                        <div className="absolute bottom-2 left-10 right-10 h-3 bg-amber-400/20 rounded-full blur-[1px] pointer-events-none" />

                        <span className="text-4xl font-black tracking-tight font-mono text-amber-200 drop-shadow-[0_2px_12px_rgba(245,158,11,0.6)]">
                          {dhikrCount}
                        </span>
                        <span className="text-[9.5px] text-amber-400 font-black tracking-widest uppercase mt-1.5 px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20">
                          {isAr ? "اضغط للتسبيح" : "Tap to count"}
                        </span>
                      </button>
                    </div>

                    <p className="text-zinc-400 text-[10px] text-center mt-6 font-medium">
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
