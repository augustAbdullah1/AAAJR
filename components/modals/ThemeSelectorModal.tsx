import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence, Reorder } from "framer-motion";
import {
  X,
  Check,
  Layout,
  Palette,
  Heart,
  GripVertical,
  Settings as SettingsIcon,
  Home,
  Book,
  Music,
  User,
  Search,
  Sparkles,
  Star,
  Sun,
  Moon,
  Smartphone,
  Compass,
  Sparkle,
  Eye,
  ShieldCheck,
  HeartPulse,
  ChevronLeft,
  Sliders,
  Zap,
  Shield,
  AppWindow,
  Expand,
  Minimize2,
  GripHorizontal,
} from "lucide-react";
import type { Settings, Theme, Tab, WidgetStyle } from "../../types";
import {
  HomeIcon,
  QuranIcon,
  DuasIcon,
  TasbihIcon,
  SettingsIcon as TabSettingsIcon,
  AudioIcon,
} from "../icons/TabIcons";

interface ThemeSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: Settings;
  setSettings: React.Dispatch<React.SetStateAction<Settings>>;
}

import { Info } from "lucide-react";

const TAB_INFO: Record<Tab, { name: string; icon: any }> = {
  home: { name: "الرئيسية", icon: HomeIcon },
  quran: { name: "القرآن", icon: QuranIcon },
  tasbih: { name: "التسبيح", icon: TasbihIcon },
  audio: { name: "الصوتيات", icon: AudioIcon },
  duas: { name: "الأذكار", icon: DuasIcon },
  settings: { name: "الإعدادات", icon: TabSettingsIcon },
  about: { name: "عن التطبيق", icon: Info },
};

const ThemeSelectorModal: React.FC<ThemeSelectorModalProps> = ({
  isOpen,
  onClose,
  settings,
  setSettings,
}) => {
  const isEnglish = settings.language === 'en';

  const getTabName = (tab: Tab) => {
    const englishNames: Record<Tab, string> = {
      home: "Home",
      quran: "Quran",
      tasbih: "Tasbih",
      audio: "Audio",
      duas: "Dhikr",
      settings: "Settings",
      about: "About",
    };
    return isEnglish ? englishNames[tab] : TAB_INFO[tab]?.name || tab;
  };

  const [previewTheme, setPreviewTheme] = useState<Theme>(settings.theme);
  const [previewMode, setPreviewMode] = useState<"light" | "dark" | "auto">(
    settings.appearanceMode,
  );
  const [previewTabBarStyle, setPreviewTabBarStyle] = useState(
    settings.tabBarStyle || "floating",
  );
  const [previewShowProfileInTabBar, setPreviewShowProfileInTabBar] =
    useState<boolean>(settings.showProfileInTabBar ?? true);
  const [previewTabOrder, setPreviewTabOrder] = useState<Tab[]>(() => {
    const order = settings.tabBarOrder || [
      "home",
      "quran",
      "audio",
      "tasbih",
      "duas",
      "settings",
    ];
    return Array.from(new Set(order));
  });
  const [previewNumberSystem, setPreviewNumberSystem] = useState<"ar" | "en">(
    settings.numberSystem || "en",
  );
  const [previewFont, setPreviewFont] = useState(
    settings.appFontFamily || "Inter",
  );
  const [previewHaptic, setPreviewHaptic] = useState(
    settings.hapticIntensity ?? 65,
  );
  const [previewGlow, setPreviewGlow] = useState(
    settings.enableWidgetGlow ?? true,
  );
  const [previewBorderBeam, setPreviewBorderBeam] = useState(
    settings.enableWidgetBorderBeam ?? false,
  );
  const [previewShowQuickThemes, setPreviewShowQuickThemes] = useState(
    settings.showQuickThemes ?? true,
  );

  // Core custom visual states
  const [previewTabBarIconStyle, setPreviewTabBarIconStyle] = useState<
    "duotone" | "outline" | "filled" | "minimalist"
  >(settings.tabBarIconStyle || "duotone");
  const [previewWidgetHover, setPreviewWidgetHover] = useState<
    "scale" | "lift" | "tilt" | "none"
  >(settings.widgetHoverEffect || "lift");
  const [previewWidgetRadius, setPreviewWidgetRadius] = useState<number>(
    settings.widgetBorderRadius ?? 28,
  );
  const [previewWidgetBlur, setPreviewWidgetBlur] = useState<number>(
    settings.widgetGlassBlur ?? 40,
  );
  const [previewWidgetOpacity, setPreviewWidgetOpacity] = useState<number>(
    settings.widgetGlassOpacity ?? 0.08,
  );
  const [previewReducedMotion, setPreviewReducedMotion] = useState<boolean>(
    settings.reducedMotion ?? false,
  );
  const [previewGlobalWidgetStyle, setPreviewGlobalWidgetStyle] =
    useState<WidgetStyle>(settings.globalWidgetStyle || "glass");
  const [previewAnimationSpeed, setPreviewAnimationSpeed] = useState<number>(
    settings.animationSpeed ?? 1.0,
  );
  const [previewSystemBlur, setPreviewSystemBlur] = useState<number>(
    settings.systemBlurAmount ?? 16,
  );

  // Custom Accent Color
  const [customAccent, setCustomAccent] = useState(settings.primaryColor || "");
  // Contrast level configuration
  const [contrastLevel, setContrastLevel] = useState<number>(100);

  const [activeSection, setActiveSection] = useState<"design" | "navigation">(
    "design",
  );

  useEffect(() => {
    if (isOpen) {
      setPreviewTheme(settings.theme);
      setPreviewMode(settings.appearanceMode);
      setPreviewTabBarStyle(settings.tabBarStyle || "floating");
      setPreviewTabOrder(
        Array.from(
          new Set(
            settings.tabBarOrder || [
              "home",
              "quran",
              "audio",
              "tasbih",
              "duas",
              "settings",
            ],
          ),
        ),
      );
      setPreviewNumberSystem(settings.numberSystem || "en");
      setPreviewFont(settings.appFontFamily || "Inter");
      setPreviewHaptic(settings.hapticIntensity ?? 65);
      setPreviewGlow(settings.enableWidgetGlow ?? true);
      setPreviewBorderBeam(settings.enableWidgetBorderBeam ?? false);
      setPreviewShowQuickThemes(settings.showQuickThemes ?? true);
      setPreviewTabBarIconStyle(settings.tabBarIconStyle || "duotone");
      setPreviewWidgetHover(settings.widgetHoverEffect || "lift");
      setPreviewWidgetRadius(settings.widgetBorderRadius ?? 28);
      setPreviewWidgetBlur(settings.widgetGlassBlur ?? 40);
      setPreviewWidgetOpacity(settings.widgetGlassOpacity ?? 0.08);
      setPreviewReducedMotion(settings.reducedMotion ?? false);
      setPreviewGlobalWidgetStyle(settings.globalWidgetStyle || "glass");
      setPreviewAnimationSpeed(settings.animationSpeed ?? 1.0);
      setPreviewSystemBlur(settings.systemBlurAmount ?? 16);
      setCustomAccent(settings.primaryColor || "");
    }
  }, [isOpen, settings]);

  // Curated Themes
  const themes: {
    id: Theme;
    mode: "light" | "dark";
    name: string;
    category: "modern";
    color: string;
    description: string;
    secondary: string;
    widgetStyle?: Settings["globalWidgetStyle"];
    radius?: number;
    tabBarStyle?: Settings["tabBarStyle"];
  }[] = [
    {
      id: "light_matte",
      mode: "light",
      name: isEnglish ? "Snow White (Snow)" : "الثلج الأبيض (Snow)",
      category: "modern",
      color: "#14b8a6", // Teal accent for the white theme
      description: isEnglish 
        ? "Pure clarity and brilliant white that soothes the eyes and elegantly highlights details." 
        : "نقاء تام وبياض ساطع يريح العين ويوضح التفاصيل بأناقة.",
      secondary: "#fcfcfc",
      widgetStyle: "minimalist",
      radius: 32,
      tabBarStyle: "separated",
    },
    {
      id: "dark_matte",
      mode: "dark",
      name: isEnglish ? "Night Shadow (Night)" : "سواد الليل (Night)",
      category: "modern",
      color: "#6366f1", // Indigo accent for the dark theme
      description: isEnglish 
        ? "A deep black that brings out colors and contrast magically in the dark." 
        : "سواد عميق يبرز الألوان والتباين بشكل ساحر في الظلام.",
      secondary: "#050505",
      widgetStyle: "minimalist",
      radius: 32,
      tabBarStyle: "floating",
    },
  ];

  const categories = [
    {
      id: "modern",
      name: isEnglish ? "App Appearances" : "مظاهر التطبيق",
      icon: Smartphone,
      desc: isEnglish ? "Choose between light and dark themes" : "اختر بين الفاتح والداكن",
    },
  ];

  const fonts = [
    {
      id: "Inter",
      name: isEnglish ? "Modern (Inter)" : "عصري (Inter)",
      family: "Inter",
      description: isEnglish ? "Outstanding simplicity and clarity for easy reading" : "بساطة ووضوح استثنائي لقراءة مريحة للهاتف",
    },
    {
      id: "Tajawal",
      name: isEnglish ? "Soft (Tajawal)" : "ناعم (Tajawal)",
      family: "Tajawal",
      description: isEnglish ? "Gentle and well-formatted modern Arabic style" : "النمط العربي العصري اللطيف والمنسق",
    },
    {
      id: "Amiri",
      name: isEnglish ? "Heritage (Amiri)" : "عريق (Amiri)",
      family: "Amiri",
      description: isEnglish ? "Elegance of classical Arabic script and ancient Qurans" : "أناقة الخطوط العربية الكلاسيكية والمصاحف العتيقة",
    },
    {
      id: "system-ui",
      name: isEnglish ? "Responsive (System)" : "النظام المستجيب (System)",
      family: "system-ui",
      description: isEnglish ? "The native font and responsive style of your mobile device" : "الخط الأصلي والنمط التفاعلي لجهازك المحمول",
    },
  ];

  const hapticLevels = [
    { id: 0, name: isEnglish ? "Silent" : "الهادئ", desc: isEnglish ? "Muted" : "صامت" },
    { id: 30, name: isEnglish ? "Very Soft" : "خفيف جداً", desc: "Touch" },
    { id: 65, name: isEnglish ? "Warm Perfect" : "متقن دافئ", desc: "Haptic" },
    { id: 100, name: isEnglish ? "Deep Strong" : "عميق قوي", desc: "Heavy" },
  ];

  const handleApply = () => {
    const themeConfig = themes.find((t) => t.id === previewTheme);
    setSettings((s) => ({
      ...s,
      theme: previewTheme,
      appearanceMode: previewMode,
      numberSystem: previewNumberSystem,
      tabBarOrder: previewTabOrder,
      appFontFamily: previewFont,
      hapticIntensity: previewHaptic,
      enableWidgetGlow: previewGlow,
      enableWidgetBorderBeam: previewBorderBeam,
      showQuickThemes: previewShowQuickThemes,
      primaryColor: customAccent,
      // Advanced Custom Controls
      tabBarIconStyle: previewTabBarIconStyle,
      widgetHoverEffect: previewWidgetHover,
      widgetBorderRadius: previewWidgetRadius,
      widgetGlassBlur: previewWidgetBlur,
      widgetGlassOpacity: previewWidgetOpacity,
      globalWidgetStyle: previewGlobalWidgetStyle,
      animationSpeed: previewAnimationSpeed,
      systemBlurAmount: previewSystemBlur,
      tabBarStyle: previewTabBarStyle as any,
      showProfileInTabBar: previewShowProfileInTabBar,
      reducedMotion: previewReducedMotion,
    }));
    onClose();
  };

  // Calculate dynamic color accents matching active selections for preview
  const activeAccentColor =
    customAccent ||
    themes.find((t) => t.id === previewTheme)?.color ||
    "#eab308";
  const activeBgColor =
    themes.find((t) => t.id === previewTheme)?.secondary || "#080808";

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={settings.reducedMotion ? { duration: 0 } : undefined}
            onClick={onClose}
            className="fixed inset-0 bg-[var(--theme-primary)]/80 backdrop-blur-xl z-[2000]"
          />

          {/* Sheet Drawer */}
          <motion.div
            initial={settings.reducedMotion ? { opacity: 0 } : { y: "100%" }}
            animate={settings.reducedMotion ? { opacity: 1 } : { y: 0 }}
            exit={settings.reducedMotion ? { opacity: 0 } : { y: "100%" }}
            transition={settings.reducedMotion ? { duration: 0 } : { type: "spring", damping: 38, stiffness: 350 }}
            className="fixed bottom-0 left-0 right-0 bg-[var(--card-bg)] rounded-t-[3.5rem] z-[2001] flex flex-col max-h-[96vh] overflow-hidden border-t border-[var(--card-border)] shadow-[0_-20px_60px_-20px_rgba(0,0,0,0.15)] dark:shadow-[0_-20px_60px_-20px_rgba(255,255,255,0.05)]"
            style={{ fontFamily: "var(--font-sans)", direction: isEnglish ? "ltr" : "rtl" }}
          >
            {/* Pull Handle */}
            <div
              className="pt-4 pb-2 flex justify-center shrink-0 cursor-pointer"
              onClick={onClose}
            >
              <div className="w-16 h-1.5 bg-[var(--card-border)] rounded-full transition-colors" />
            </div>

            <div className="flex-1 overflow-y-auto px-6 pb-12 no-scrollbar scroll-smooth">
              {/* Header */}
              <div className="text-center mb-6 pt-4 relative">
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="inline-flex items-center gap-2 px-4 py-1.5 bg-[var(--card-border)] rounded-full mb-2"
                >
                  <Sparkles size={12} className="text-[var(--theme-accent)]" />
                  <span className="text-[9px] font-black tracking-[0.3em] text-[var(--card-text-muted)] uppercase">
                    {isEnglish ? "Theme Designer Studio v5.0" : "المصمم الاستوديو v5.0"}
                  </span>
                </motion.div>
                <h2 className="text-4xl font-black font-amiri text-[var(--card-text)] tracking-tight">
                  {isEnglish ? "Theme Studio" : "ستوديو المظهر"}
                </h2>
                <p className="text-[11px] text-[var(--card-text-muted)] mt-2 font-bold max-w-[200px] mx-auto leading-relaxed">
                  {isEnglish 
                    ? "Design your spiritual identity suitable for your phone screen and interactive haptics" 
                    : "صمم هويتك الإيمانية المناسبة لشاشة هاتفك وحركاتك التفاعلية"}
                </p>
              </div>

              {/* Live Smartphone Interface Mockup Preview */}
              <div className="w-full flex justify-center py-2 shrink-0">
                <div
                  className="w-[300px] h-[340px] rounded-3xl border-4 border-[var(--card-border)] shadow-2xl relative overflow-hidden flex flex-col transition-all duration-700 p-4"
                  style={{
                    backgroundColor: activeBgColor,
                    boxShadow: `0 30px 100px -20px ${activeAccentColor}20`,
                  }}
                >
                  {/* Mock Phone Status Bar */}
                  <div className={`flex justify-between items-center text-[8px] text-[var(--card-text-muted)] font-mono tracking-tight pb-2 border-b border-[var(--card-border)] ${isEnglish ? 'flex-row' : 'flex-row-reverse'}`}>
                    <span>3:13 PM</span>
                    <div className={`flex items-center gap-1 ${isEnglish ? 'flex-row' : 'flex-row-reverse'}`}>
                      <Sun size={8} />
                      <span>{isEnglish ? "10 Dhu al-Hijjah" : "١٠ ذو الحجة"}</span>
                    </div>
                  </div>

                  {/* Mock Body content */}
                  <div className="flex-grow flex flex-col justify-center py-4 space-y-3 relative">
                    <div
                      className="absolute top-0 right-0 w-24 h-24 rounded-full blur-[40px] opacity-20 transition-all duration-500"
                      style={{ backgroundColor: activeAccentColor }}
                    />

                    {/* Mock Title widget */}
                    <div className="bg-[var(--card-bg)] border border-[var(--card-border)] p-3 rounded-2xl relative z-10">
                      <div className={`flex items-center gap-2 mb-1 ${isEnglish ? 'flex-row' : 'flex-row-reverse'}`}>
                        <Compass
                          size={10}
                          style={{ color: activeAccentColor }}
                        />
                        <span className="text-[8px] font-bold text-[var(--card-text-muted)] tracking-widest uppercase">
                          {isEnglish ? "Prayer Times" : "مواقيت الصلوات"}
                        </span>
                      </div>
                      <div className={`flex justify-between items-center ${isEnglish ? 'flex-row' : 'flex-row-reverse'}`}>
                        <span className={`text-xs font-black text-[var(--card-text)] font-amiri ${isEnglish ? 'text-left' : 'text-right'}`}>
                          {isEnglish ? "Maghrib coming up" : "المغرب بعد قليل"}
                        </span>
                        <span
                          className="text-[10px] font-black font-mono transition-colors"
                          style={{ color: activeAccentColor }}
                        >
                          6:42 PM
                        </span>
                      </div>
                    </div>

                    {/* Mock Quran widget */}
                    <div className="bg-[var(--card-bg)] border border-dashed border-[var(--card-border)] p-3 rounded-2xl relative z-10">
                      <div className={`flex justify-between items-center mb-1 ${isEnglish ? 'flex-row' : 'flex-row-reverse'}`}>
                        <span className="text-[7.5px] font-black text-[var(--card-text-muted)]">
                          {isEnglish ? "Daily Quran Wird" : "الورد اليومي للقرآن"}
                        </span>
                        <Sparkle
                          size={8}
                          className="animate-spin text-[var(--card-text-muted)]"
                        />
                      </div>
                      <div className="h-1.5 w-full bg-[var(--card-border)] rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-1000"
                          style={{
                            backgroundColor: activeAccentColor,
                            width: "65%",
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Mock Bottom Navigation Tab Bar Preview */}
                  <div className="mt-auto pt-2 border-t border-[var(--card-border)]">
                    <div
                      className="py-1 px-2 rounded-2xl flex justify-around items-center transition-all duration-700"
                      style={{
                        backgroundColor:
                          previewTabBarStyle === "glass"
                            ? "rgba(255,255,255,0.08)"
                            : "rgba(0,0,0,0.4)",
                        border:
                          previewTabBarStyle === "floating"
                            ? "1px solid rgba(255,255,255,0.08)"
                            : "1px solid transparent",
                      }}
                    >
                      {previewTabOrder.slice(0, 5).map((tbItem) => {
                        const tabInfo = TAB_INFO[tbItem];
                        const isCurrentActive = tbItem === "home";
                        const MockIcon = tabInfo ? tabInfo.icon : HomeIcon;
                        return (
                          <div
                            key={`mock-tb-${tbItem}`}
                            className="flex flex-col items-center gap-0.5 animate-pulse-slow"
                          >
                            <div
                              style={{
                                color: isCurrentActive
                                  ? activeAccentColor
                                  : "rgba(255,255,255,0.25)",
                              }}
                            >
                              <MockIcon
                                active={isCurrentActive}
                                styleType={previewTabBarIconStyle}
                                className="w-4 h-4 transition-all duration-500"
                              />
                            </div>
                            {isCurrentActive && (
                              <div
                                className="w-1 h-1 rounded-full"
                                style={{ backgroundColor: activeAccentColor }}
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>
                    <div className="text-[7px] font-black text-[var(--card-text-muted)] text-center uppercase tracking-widest mt-1.5 leading-none">
                      {isEnglish ? `Style: ${previewTabBarStyle}` : `نمط: ${previewTabBarStyle}`}
                    </div>
                  </div>
                </div>
              </div>

              {/* Tab Switcher - Premium Arabic Toggle */}
              <div className="flex bg-[var(--card-bg)] p-1.5 rounded-3xl mt-6 mb-8 w-full border border-[var(--card-border)] ">
                {[
                  { id: "design", name: isEnglish ? "Appearance" : "المظهر", icon: Palette },
                  { id: "navigation", name: isEnglish ? "Navigation" : "التنقل", icon: Layout },
                ].map((section) => (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id as any)}
                    className={`flex-1 py-3 rounded-2xl font-black text-[11px] tracking-wide flex items-center justify-center gap-2 transition-all relative overflow-hidden ${
                      activeSection === section.id
                        ? "text-[var(--card-text)]"
                        : "text-[var(--card-text-muted)] hover:text-[var(--card-text-muted)]"
                    }`}
                  >
                    {activeSection === section.id && (
                      <motion.div
                        layoutId="activeTab"
                        className="absolute inset-0 bg-[var(--card-bg)] shadow-[0_10px_20px_rgba(255,255,255,0.1)]"
                        transition={settings.reducedMotion ? { duration: 0 } : {
                          type: "spring",
                          damping: 24,
                          stiffness: 320,
                        }}
                      />
                    )}
                    <section.icon size={13} className="relative z-10" />
                    <span className="relative z-10 font-bold">
                      {section.name}
                    </span>
                  </button>
                ))}
              </div>

              {/* Tab Inner Contents */}
              <motion.div
                className="space-y-10"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                key={activeSection}
                transition={{ duration: 0.3 }}
              >
                {activeSection === "design" ? (
                  <>
                    {/* Redesigned Themes List */}
                    <div className="space-y-6">
                      {categories.map((cat) => (
                        <div key={cat.id} className="space-y-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-2xl bg-[var(--card-bg)] flex items-center justify-center text-[var(--card-text-muted)]">
                              <cat.icon size={20} />
                            </div>
                            <div>
                              <h3 className="text-[var(--card-text)] font-black text-xl tracking-tight">
                                {cat.name}
                              </h3>
                              <p className="text-[10px] text-[var(--card-text-muted)] font-bold uppercase tracking-widest">
                                {cat.desc}
                              </p>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {themes
                              .filter((t) => t.category === cat.id)
                              .map((t) => (
                                <button
                                  key={t.id}
                                  onClick={() => {
                                    setPreviewTheme(t.id);
                                    setPreviewMode(t.mode);
                                    if (t.tabBarStyle)
                                      setPreviewTabBarStyle(t.tabBarStyle);
                                    if (t.widgetStyle)
                                      setPreviewGlobalWidgetStyle(
                                        t.widgetStyle,
                                      );
                                    if (t.radius)
                                      setPreviewWidgetRadius(t.radius);
                                    setCustomAccent(t.color);
                                  }}
                                  className={`group relative p-6 rounded-[2.5rem] transition-all duration-500 overflow-hidden text-right flex flex-col justify-between h-48 border-2 ${
                                    previewTheme === t.id
                                      ? "border-[var(--theme-accent)] scale-[1.02] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.2)] dark:shadow-[0_30px_60px_-15px_rgba(255,255,255,0.05)] ring-4 ring-[var(--theme-accent)]/20"
                                      : "border-transparent bg-[var(--card-bg)]/80 hover:bg-[var(--card-bg)]/50 hover:bg-gray-100 dark:hover:bg-zinc-800 hover:scale-[1.01]"
                                  }`}
                                  style={{
                                    backgroundColor:
                                      previewTheme === t.id
                                        ? t.secondary
                                        : undefined,
                                  }}
                                >
                                  {/* Beautiful dynamic background rays */}
                                  <div
                                    className="absolute top-0 right-0 w-full h-full opacity-10 transition-transform duration-700 group-hover:scale-110 pointer-events-none"
                                    style={{
                                      background: `radial-gradient(circle at top right, ${t.color}, transparent 60%)`,
                                    }}
                                  />

                                  <div className="relative z-10 flex justify-between items-start w-full">
                                    <div className="flex flex-col text-right items-end w-full">
                                      <div
                                        className={`w-14 h-14 rounded-full flex items-center justify-center mb-4 transition-transform duration-500 group-hover:scale-110 shadow-lg ${t.mode === "light" ? "bg-amber-100 text-amber-500" : "bg-indigo-900 text-indigo-300"}`}
                                      >
                                        {t.mode === "light" ? (
                                          <Sun size={28} strokeWidth={2.5} />
                                        ) : (
                                          <Moon size={28} strokeWidth={2.5} />
                                        )}
                                      </div>
                                      <span
                                        className={`font-black text-2xl mb-1 ${previewTheme === t.id ? "text-[var(--card-text)]" : "text-gray-600 dark:text-zinc-400"}`}
                                      >
                                        {t.name}
                                      </span>
                                    </div>
                                  </div>
                                  <p className="relative z-10 text-sm font-bold leading-relaxed opacity-70 mt-2 line-clamp-2 text-right">
                                    {t.description}
                                  </p>
                                  {previewTheme === t.id && (
                                    <motion.div
                                      layoutId="activeThemeCheck"
                                      className="absolute bottom-6 left-6 w-10 h-10 rounded-full flex items-center justify-center shadow-xl text-white"
                                      style={{ backgroundColor: t.color }}
                                    >
                                      <Check size={20} strokeWidth={4} />
                                    </motion.div>
                                  )}
                                </button>
                              ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : activeSection === "navigation" ? (
                  <>
                    {/* Nav bar Styles with 3 distinctive options */}
                    <div className="space-y-6">
                      <div className="flex items-center justify-center gap-4 opacity-30">
                        <div className="h-px flex-1 bg-gradient-to-r from-transparent to-white" />
                        <h3 className="font-black text-[9px] uppercase tracking-[0.4em] shrink-0">
                          {isEnglish ? "Navigation Bar Styles (Studio Models)" : "أنماط شريط التنقل (Studio Models)"}
                        </h3>
                        <div className="h-px flex-1 bg-gradient-to-l from-transparent to-white" />
                      </div>

                      {/* Reduced Motion Toggle */}
                      <div className="bg-[var(--card-bg)] rounded-3xl p-4 border border-[var(--card-border)] flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[var(--card-bg)]/80 hover:bg-[var(--card-bg)] flex items-center justify-center text-[var(--card-text-muted)]">
                            <Zap size={18} className={previewReducedMotion ? "text-amber-500" : ""} />
                          </div>
                          <div className={`flex flex-col ${isEnglish ? 'text-left' : 'text-right'}`}>
                            <span className="text-sm font-black text-[var(--card-text)]">
                              {isEnglish ? "Reduced Motion" : "الوضع المخفف للرسوم والتنقل"}
                            </span>
                            <span className="text-[10px] text-[var(--card-text-muted)]">
                              {isEnglish 
                                ? "Disable complex animations for fast browsing and battery saving" 
                                : "تعطيل الحركات المعقدة لسرعة تصفح فائقة ومثالية للبطارية"}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => setPreviewReducedMotion(!previewReducedMotion)}
                          className={`w-12 h-6 rounded-full transition-colors relative flex items-center shrink-0 ${previewReducedMotion ? "bg-[var(--theme-accent)]" : "bg-[var(--card-border)]"}`}
                        >
                          <div
                            className={`w-4 h-4 rounded-full bg-[var(--card-bg)] shadow-sm transition-transform absolute ${previewReducedMotion ? (isEnglish ? "right-1" : "left-1") : (isEnglish ? "left-1" : "right-1")}`}
                          />
                        </button>
                      </div>

                      {/* Profile Icon Toggle */}
                      <div className="bg-[var(--card-bg)] rounded-3xl p-4 border border-[var(--card-border)] flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-[var(--card-bg)]/80 hover:bg-[var(--card-bg)] flex items-center justify-center text-[var(--card-text-muted)]">
                            <User size={18} />
                          </div>
                          <div className={`flex flex-col ${isEnglish ? 'text-left' : 'text-right'}`}>
                            <span className="text-sm font-black text-[var(--card-text)]">
                              {isEnglish ? "Profile Icon" : "أيقونة الملف الشخصي"}
                            </span>
                            <span className="text-[10px] text-[var(--card-text-muted)]">
                              {isEnglish 
                                ? "Show or hide the profile icon next to the navigation bar" 
                                : "إظهار أو إخفاء أيقونة الملف الشخصي بجانب شريط التنقل"}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() =>
                            setPreviewShowProfileInTabBar(
                              !previewShowProfileInTabBar,
                            )
                          }
                          className={`w-12 h-6 rounded-full transition-colors relative flex items-center shrink-0 ${previewShowProfileInTabBar ? "bg-[var(--theme-accent)]" : "bg-[var(--card-border)]"}`}
                        >
                          <div
                            className={`w-4 h-4 rounded-full bg-[var(--card-bg)] shadow-sm transition-transform absolute ${previewShowProfileInTabBar ? (isEnglish ? "right-1" : "left-1") : (isEnglish ? "left-1" : "right-1")}`}
                          />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-3.5">
                        {[
                          {
                            id: "floating",
                            name: isEnglish ? "Floating Capsule" : "الكبسولة العائمة",
                            icon: Layout,
                            desc: isEnglish ? "Floating Capsule - Modern & Separate" : "Floating Capsule - عصري ومنفصل",
                          },
                          {
                            id: "glass",
                            name: isEnglish ? "Frosted Glass" : "الزجاج المدمج",
                            icon: Heart,
                            desc: isEnglish ? "Frosted Glass - Connected & Translucent" : "Frosted Glass - متصل وشفاف",
                          },
                          {
                            id: "classic",
                            name: isEnglish ? "Flat Base" : "الأساس المسطح",
                            icon: Palette,
                            desc: isEnglish ? "Flat Base - Classic & Clean" : "Flat Base - كلاسيكي ونظيف",
                          },
                          {
                            id: "expandable",
                            name: isEnglish ? "Innovative Bar" : "شريط مبتكر",
                            icon: Expand,
                            desc: isEnglish ? "Expandable - Expands on Scroll" : "Expandable - يتمدد عند التمرير",
                          },
                          {
                            id: "collapsible",
                            name: isEnglish ? "Collapsible Icon" : "أيقونة قابلة للطي",
                            icon: Minimize2,
                            desc: isEnglish ? "Collapsible - Hides behind an icon" : "Collapsible - يختفي خلف أيقونة",
                          },
                          {
                            id: "separated",
                            name: isEnglish ? "Separated Icons" : "أيقونات منفصلة",
                            icon: GripHorizontal,
                            desc: isEnglish ? "Separated - Separate icons side by side" : "Separated - أيقونات منفصلة جنباً إلى جنب",
                          },
                        ].map((style) => (
                          <button
                            key={`tabBarStyle-choice-${style.id}`}
                            onClick={() =>
                              setPreviewTabBarStyle(style.id as any)
                            }
                            className={`p-6 rounded-3xl border transition-all flex items-center justify-between group relative overflow-hidden ${
                              previewTabBarStyle === style.id
                                ? "border-white bg-[var(--theme-accent)] text-white shadow-lg scale-[1.02]"
                                : "border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--card-text-muted)] hover:bg-gray-50 dark:hover:bg-zinc-800"
                            }`}
                          >
                            <div className={`flex items-center gap-4 text-right ${isEnglish ? 'flex-row' : 'flex-row-reverse'}`}>
                              <div
                                className={`w-12 h-12 rounded-2xl flex items-center justify-center ${previewTabBarStyle === style.id ? "bg-gray-50 dark:bg-zinc-900 text-[var(--card-text)]" : "bg-[var(--card-bg)] text-[var(--card-text-muted)]"}`}
                              >
                                <style.icon size={20} />
                              </div>
                              <div className={`flex flex-col ${isEnglish ? 'items-start' : 'items-end'}`}>
                                <span className="text-sm font-black tracking-tight">
                                  {style.name}
                                </span>
                                <span className="text-[10px] font-bold opacity-40 mt-1 uppercase tracking-widest">
                                  {style.desc}
                                </span>
                              </div>
                            </div>
                            {previewTabBarStyle === style.id && (
                              <div className="w-8 h-8 rounded-full bg-[var(--card-bg)] dark:bg-black text-[var(--card-text)] flex items-center justify-center shadow-md">
                                <Check size={16} strokeWidth={3} />
                              </div>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Drag to Reorder tab layouts */}
                    <div className="space-y-6">
                      <div className="flex items-center justify-center gap-4 opacity-30">
                        <div className="h-px flex-1 bg-gradient-to-r from-transparent to-white" />
                        <h3 className="font-black text-[9px] uppercase tracking-[0.4em] shrink-0">
                          {isEnglish ? "Prioritize Tab Items" : "ترتيب أولويات الأجزاء"}
                        </h3>
                        <div className="h-px flex-1 bg-gradient-to-l from-transparent to-white" />
                      </div>
                      <div className="bg-[var(--card-bg)] rounded-3xl p-4 border border-[var(--card-border)]">
                        <span className="text-[9.5px] font-bold text-[var(--card-text-muted)] block mb-4 px-2">
                          {isEnglish ? "Drag to reorder the bottom navigation bar items as you wish:" : "اسحب لإعادة ترتيب أجزاء شريط التنقل السفلي حسب رغبتك:"}
                        </span>
                        <Reorder.Group
                          axis="y"
                          values={previewTabOrder}
                          onReorder={setPreviewTabOrder}
                          className="space-y-2.5 animate-pulse-slow"
                        >
                          {previewTabOrder.map((tab) => {
                            const info = TAB_INFO[tab];
                            if (!info) return null;
                            const Icon = info.icon;
                            return (
                              <Reorder.Item
                                key={tab}
                                value={tab}
                                className={`flex items-center justify-between bg-[var(--card-bg)] p-4 rounded-2xl border border-[var(--card-border)] group active:bg-[var(--card-bg)] cursor-grab active:cursor-grabbing ${isEnglish ? 'flex-row' : 'flex-row-reverse'}`}
                              >
                                <div className={`flex items-center gap-4 ${isEnglish ? 'flex-row' : 'flex-row-reverse'}`}>
                                  <div className="w-8 h-8 rounded-lg bg-[var(--card-bg)] flex items-center justify-center text-[var(--card-text-muted)] group-active:text-[var(--card-text)] transition-colors">
                                    <Icon size={14} />
                                  </div>
                                  <span className="text-[var(--card-text)] font-bold text-xs">
                                    {getTabName(tab)}
                                  </span>
                                </div>
                                <GripVertical
                                  size={14}
                                  className="text-[var(--card-text-muted)] group-active:text-[var(--card-text-muted)]"
                                />
                              </Reorder.Item>
                            );
                          })}
                        </Reorder.Group>
                      </div>
                    </div>
                  </>
                ) : null}
              </motion.div>
            </div>

            {/* Action Footer Button */}
            <div className="p-6 pt-4 pb-10 bg-gradient-to-t from-[#060606] via-[#060606]/95 to-transparent shrink-0">
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={handleApply}
                className={`w-full h-16 bg-[var(--theme-accent)] text-white font-black text-lg rounded-2xl shadow-[0_20px_60px_rgba(255,255,255,0.15)] flex items-center justify-center gap-3 transition-transform ${isEnglish ? 'flex-row' : 'flex-row-reverse'}`}
                style={{ boxShadow: `0 15px 45px ${activeAccentColor}15` }}
              >
                <div className="w-8 h-8 rounded-full bg-gray-50 dark:bg-zinc-900 flex items-center justify-center">
                  <Check size={20} strokeWidth={4} />
                </div>
                <span className="font-bold">
                  {isEnglish ? "Save Custom Theme" : "اعتماد الهوية المصممة"}
                </span>
              </motion.button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default ThemeSelectorModal;
