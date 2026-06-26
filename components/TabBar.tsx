import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { Tab, Settings } from "../types";
import {
  HomeIcon,
  QuranIcon,
  DuasIcon,
  TasbihIcon,
  SettingsIcon,
  AudioIcon,
} from "./icons/TabIcons";
import { useTranslation, useNumberFormatter } from "../translations";
import {
  Sparkles,
  Calendar,
  Map,
  Activity,
  Home,
  BookOpen,
  Heart,
  List,
  MessageSquareText,
  Compass,
  Sun,
  Moon,
  Star,
  Cloud,
  ShieldCheck,
  Headphones,
  Menu,
  User,
  X,
} from "lucide-react";

const LUCIDE_ICONS: Record<string, any> = {
  Home,
  BookOpen,
  Heart,
  List,
  MessageSquareText,
  Compass,
  Sun,
  Moon,
  Star,
  Cloud,
  ShieldCheck,
  Sparkles,
  Headphones,
};

interface TabBarProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  settings: Settings;
  setSettings: React.Dispatch<React.SetStateAction<Settings>>;
  isShrunken?: boolean;
  tabOrder?: Tab[];
  profileImage?: string;
  onOpenProfile?: () => void;
}

const TabBar: React.FC<TabBarProps> = ({
  activeTab,
  setActiveTab,
  settings,
  setSettings,
  isShrunken,
  tabOrder,
  profileImage,
  onOpenProfile,
}) => {
  const t = useTranslation();
  const format = useNumberFormatter(settings);
  const [isCollapsed, setIsCollapsed] = React.useState(
    settings.tabBarStyle === "collapsible",
  );

  const [isRadialOpen, setIsRadialOpen] = React.useState(false);

  React.useEffect(() => {
    if (settings.tabBarStyle === "collapsible") {
      setIsCollapsed(true);
    } else {
      setIsCollapsed(false);
    }
    setIsRadialOpen(false);
  }, [settings.tabBarStyle]);

  const tabsSource = [
    { id: "settings" as Tab, label: t("settings"), Icon: SettingsIcon },
    { id: "duas" as Tab, label: t("duas"), Icon: DuasIcon, badge: 3 },
    { id: "tasbih" as Tab, label: t("tasbih"), Icon: TasbihIcon },
    { id: "audio" as Tab, label: t("audio"), Icon: AudioIcon },
    { id: "quran" as Tab, label: t("quran"), Icon: QuranIcon },
    { id: "home" as Tab, label: t("home"), Icon: HomeIcon },
  ];

  const currentTabOrder = Array.from(
    new Set(
      settings.tabBarOrder ||
        tabOrder || ["settings", "duas", "tasbih", "audio", "quran", "home"],
    ),
  );

  const tabs = currentTabOrder
    .map((id) => tabsSource.find((t) => t.id === id)!)
    .filter(Boolean);

  const handleTabClick = (tabId: Tab) => {
    if (tabId !== activeTab) {
      setActiveTab(tabId);
    }
  };

  const handleTasbihLongPress = () => {
    if (activeTab === "tasbih") {
      if (window.navigator.vibrate) window.navigator.vibrate(50);
      setSettings((prev) => ({
        ...prev,
        tasbihDesign: prev.tasbihDesign === "classic" ? "zen" : "classic",
      }));
    }
  };

  const getTabBarStyle = () => {
    if (settings.isSeniorMode)
      return "bg-white/90 dark:bg-zinc-900/90 backdrop-blur-3xl border-2 border-[var(--card-border)] rounded-3xl px-3 py-2";

    switch (settings.tabBarStyle) {
      case "floating":
        return "rounded-full px-2 py-1 bg-white/10 dark:bg-black/20 backdrop-blur-[35px] border border-white/30 dark:border-white/[0.08] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.35),_inset_0_4px_12px_rgba(255,255,255,0.15)]";
      case "glass":
        return "rounded-3xl px-2 py-1 bg-white/10 dark:bg-black/20 backdrop-blur-[35px] border border-white/30 dark:border-white/[0.08] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.35),_inset_0_4px_12px_rgba(255,255,255,0.15)]";
      case "expandable":
        return "rounded-[2rem] px-2 py-1.5 bg-gradient-to-r from-white/90 to-gray-50/90 dark:from-zinc-900/90 dark:to-zinc-800/90 backdrop-blur-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.3)] border border-white/40 dark:border-white/10";
      case "collapsible":
        return "rounded-full px-1 py-1 bg-black/90 dark:bg-white/90 backdrop-blur-3xl shadow-2xl text-white dark:text-black border border-white/10 dark:border-black/10";
      case "separated":
        return "bg-transparent";
      case "classic":
      default:
        return "rounded-3xl px-2 py-1 bg-white/10 dark:bg-black/20 backdrop-blur-[35px] border border-white/30 dark:border-white/[0.08] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.35),_inset_0_4px_12px_rgba(255,255,255,0.15)]";
    }
  };

  if (settings.tabBarStyle === "expandable" && !settings.isSeniorMode) {
    const activeTabData = tabs.find((t) => t.id === activeTab);
    const otherTabs = tabs.filter((t) => t.id !== activeTab);
    const radius = 100;

    return (
      <motion.div
        layout
        initial={false}
        animate={{
          scale: isShrunken ? 0.75 : 1,
          y: isShrunken ? 25 : 0,
          opacity: isShrunken ? 0.85 : 1,
        }}
        className={`fixed bottom-6 inset-x-0 mx-auto z-[100] flex flex-col items-center justify-center pointer-events-auto w-max max-w-[95%]`}
      >
        <div className="relative z-50 flex items-center gap-4">
          {onOpenProfile && settings.showProfileInTabBar !== false && (
            <button
              onClick={onOpenProfile}
              className="w-12 h-12 rounded-full overflow-hidden shadow-lg border-2 border-white/50 dark:border-white/10 shrink-0"
            >
              {profileImage ? (
                <img
                  src={profileImage}
                  className="w-full h-full object-cover"
                  alt="Profile"
                />
              ) : (
                <div className="w-full h-full bg-white/20 dark:bg-black/50 flex items-center justify-center">
                  <User size={20} />
                </div>
              )}
            </button>
          )}

          <div className="relative">
            {/* The floating arc items */}
            <div className="absolute top-1/2 left-1/2 w-0 h-0 flex items-center justify-center z-40 pointer-events-none">
              <AnimatePresence>
                {isRadialOpen &&
                  otherTabs.map((tab, idx) => {
                    const total = otherTabs.length;
                    const startAngle = -85 * (Math.PI / 180);
                    const endAngle = 85 * (Math.PI / 180);
                    const angle =
                      total <= 1
                        ? 0
                        : startAngle +
                          (idx / (total - 1)) * (endAngle - startAngle);
                    const x = radius * Math.sin(angle);
                    const y = -radius * Math.cos(angle) - 30; // shift up a bit

                    return (
                      <motion.button
                        key={`expandable-${tab.id}`}
                        initial={{ opacity: 0, x: 0, y: 0, scale: 0.2 }}
                        animate={{ opacity: 1, x, y, scale: 1 }}
                        exit={{ opacity: 0, x: 0, y: 0, scale: 0.2 }}
                        transition={{
                          delay: Math.abs(idx - total / 2) * 0.04,
                          type: "spring",
                          stiffness: 400,
                          damping: 25,
                        }}
                        style={{
                          position: "absolute",
                          left: "-28px",
                          top: "-28px",
                        }} // Center is 0,0
                        onClick={() => {
                          if ("vibrate" in navigator) navigator.vibrate(10);
                          handleTabClick(tab.id);
                          setIsRadialOpen(false);
                        }}
                        className="w-14 h-14 rounded-full pointer-events-auto bg-white/95 dark:bg-zinc-800/95 backdrop-blur-xl shadow-2xl border border-white/20 dark:border-white/5 flex flex-col items-center justify-center gap-0.5 text-gray-500 dark:text-gray-400 hover:text-[var(--theme-accent)] dark:hover:text-[var(--theme-accent)] transition-colors duration-300"
                      >
                        <div className="scale-[0.8]">
                          <tab.Icon active={false} />
                        </div>
                        <span className="text-[9px] font-black">
                          {tab.label}
                        </span>
                      </motion.button>
                    );
                  })}
              </AnimatePresence>
            </div>

            <button
              onClick={() => {
                if ("vibrate" in navigator) navigator.vibrate(15);
                setIsRadialOpen(!isRadialOpen);
              }}
              className={`h-[56px] rounded-[2rem] px-5 bg-gradient-to-r from-[var(--theme-accent)] to-[var(--theme-accent)]/80 text-white shadow-[0_10px_30px_-10px_var(--theme-accent)] flex items-center gap-4 transition-all duration-300 relative z-50 ${isRadialOpen ? "scale-[0.98] ring-4 ring-[var(--theme-accent)]/30" : ""}`}
            >
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-md shadow-inner">
                {activeTabData && (
                  <div className="scale-90">
                    <activeTabData.Icon active={true} />
                  </div>
                )}
              </div>
              <div className="flex flex-col items-start text-right min-w-[70px]">
                <span className="text-[10px] text-white/70 font-bold tracking-wider uppercase leading-tight">
                  {settings.language === 'en' ? 'Current Section' : 'القسم الحالي'}
                </span>
                <span className="text-base font-black font-amiri leading-tight whitespace-nowrap">
                  {activeTabData?.label}
                </span>
              </div>
              <div
                className={`w-8 h-8 rounded-full bg-white/10 flex items-center justify-center transition-transform duration-500 shadow-sm ${isRadialOpen ? "rotate-180 bg-white text-[var(--theme-accent)]" : ""}`}
              >
                {isRadialOpen ? (
                  <X size={16} strokeWidth={3} />
                ) : (
                  <Compass size={16} strokeWidth={2} />
                )}
              </div>
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      layout
      initial={false}
      animate={{
        scale: settings.isSeniorMode ? 1 : isShrunken ? 0.75 : 1,
        y: isShrunken ? 25 : 0,
        opacity: isShrunken ? 0.85 : 1,
        filter: "blur(0px)",
      }}
      whileHover={isShrunken ? { scale: 0.9, opacity: 1, y: 15 } : {}}
      transition={{ type: "spring", stiffness: 260, damping: 25 }}
      className={`fixed inset-x-0 mx-auto z-[100] pb-safe-offset-0 pointer-events-auto flex flex-col items-center gap-3 ${
        settings.tabBarStyle === "side_notch" && !settings.isSeniorMode
          ? "bottom-0 w-full max-w-full"
          : "bottom-6 w-max max-w-[95%]"
      } ${settings.isSeniorMode ? "mb-4" : ""}`}
    >
      <div
        className={`flex items-center gap-3 ${settings.tabBarStyle === "side_notch" && !settings.isSeniorMode ? "w-full px-4 justify-between" : ""}`}
      >
        {onOpenProfile && settings.showProfileInTabBar !== false && (
          <button
            onClick={onOpenProfile}
            className={`shrink-0 flex items-center justify-center transition-all duration-700 ${
              settings.isSeniorMode 
                ? getTabBarStyle().replace("w-full", "").replace("rounded-3xl", "rounded-full").replace("rounded-[2rem]", "rounded-full").replace("rounded-2xl", "rounded-full").replace("rounded-xl", "rounded-full").replace("rounded-t-3xl", "rounded-full")
                : "rounded-full bg-white/10 dark:bg-black/30 border border-white/30 dark:border-white/[0.08] backdrop-blur-[35px] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.4),_inset_0_4px_12px_rgba(255,255,255,0.15)]"
            } ${settings.tabBarStyle === "separated" ? "" : isShrunken ? "shadow-[0_0_0_2px_rgba(255,255,255,0.8),0_0_20px_rgba(255,255,255,0.3)] border-white/50" : ""} ${isShrunken ? "h-[40px] w-[40px]" : "h-[50px] w-[50px]"} p-1 hover:scale-105 active:scale-95 relative overflow-hidden`}
          >
            {/* Specular highlights for profile liquid glass */}
            {!settings.isSeniorMode && (
              <>
                <div className="absolute top-0.5 left-2 right-2 h-[30%] bg-gradient-to-b from-white/20 to-transparent rounded-full opacity-60 pointer-events-none blur-[0.5px]" />
                <div className="absolute inset-1 border-t border-l border-white/20 rounded-full opacity-40 pointer-events-none blur-[0.5px]" />
              </>
            )}
            <div
              className={`w-full h-full rounded-full overflow-hidden border border-transparent hover:border-[var(--theme-accent)] transition-colors flex items-center justify-center bg-white/10 dark:bg-black/40 backdrop-blur-md ${settings.tabBarStyle === "separated" ? "shadow-sm" : ""}`}
            >
              {profileImage ? (
                <img
                  src={profileImage}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-[var(--theme-accent)]/10 text-[var(--theme-accent)] flex items-center justify-center">
                  <User className="w-1/2 h-1/2" />
                </div>
              )}
            </div>
          </button>
        )}

        {/* Advanced Floating Navigation */}
        <div
          className={`relative flex items-center transition-all duration-700 ${getTabBarStyle()} ${settings.tabBarStyle === "separated" ? "" : isShrunken ? "shadow-[0_0_0_2px_rgba(255,255,255,0.8),0_0_20px_rgba(255,255,255,0.3)] border-white/50" : ""} ${settings.tabBarStyle === "side_notch" && !settings.isSeniorMode ? "flex-1 justify-around" : ""} overflow-hidden`}
        >
          {/* Highly-realistic Liquid Glass frosted specular reflections and blobs inside tab bar */}
          {!settings.isSeniorMode && settings.tabBarStyle !== "separated" && (
            <>
              {/* Blobs */}
              {!settings.reducedMotion && (
                <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-[2rem] -z-10">
                  <motion.div
                    animate={{
                      x: [-15, 15, -10, -15],
                      y: [-5, 5, -8, -5],
                      scale: [1, 1.15, 0.9, 1],
                    }}
                    transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute -right-8 -top-8 w-24 h-24 bg-gradient-to-br from-emerald-500/25 via-teal-500/15 to-transparent blur-[12px]"
                  />
                  <motion.div
                    animate={{
                      x: [10, -10, 8, 10],
                      y: [5, -5, 5, 5],
                      scale: [0.9, 1.1, 0.95, 0.9],
                    }}
                    transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute -left-8 -bottom-8 w-24 h-24 bg-gradient-to-br from-indigo-500/20 via-purple-500/15 to-transparent blur-[12px]"
                  />
                </div>
              )}
              {/* Frosted spec reflections */}
              <div className="absolute top-0.5 left-4 right-4 h-[30%] bg-gradient-to-b from-white/15 to-transparent rounded-full opacity-60 pointer-events-none blur-[1px] -z-10" />
              <div className="absolute inset-1.5 border-t border-l border-white/15 rounded-[1.8rem] opacity-40 pointer-events-none blur-[0.5px] -z-10" />
            </>
          )}

          {settings.tabBarStyle === "collapsible" && (
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="w-12 h-12 flex items-center justify-center shrink-0 rounded-full transition-transform hover:scale-105 active:scale-95 z-20"
            >
              {isCollapsed ? (
                <Menu className="w-6 h-6" />
              ) : (
                <X className="w-6 h-6" />
              )}
            </button>
          )}

          <AnimatePresence>
            {(!isCollapsed || settings.tabBarStyle !== "collapsible") && (
              <motion.div
                initial={
                  settings.tabBarStyle === "collapsible"
                    ? { width: 0, opacity: 0 }
                    : false
                }
                animate={{ width: "auto", opacity: 1 }}
                exit={
                  settings.tabBarStyle === "collapsible"
                    ? { width: 0, opacity: 0 }
                    : undefined
                }
                className={`flex items-center overflow-hidden relative z-10 ${settings.isSeniorMode ? "gap-2" : "gap-2 px-1"}`}
              >
                {tabs.map((tab, idx) => {
                  const isActive = activeTab === tab.id;

                  return (
                    <React.Fragment key={tab.id}>
                      <motion.button
                        id={`tab-${tab.id}`}
                        onClick={() => handleTabClick(tab.id)}
                        // Hidden toggle logic
                        onContextMenu={(e) => {
                          if (tab.id === "tasbih") {
                            e.preventDefault();
                            handleTasbihLongPress();
                          }
                        }}
                        onTouchStart={() => {
                          if (tab.id === "tasbih") {
                            (window as any).tasbihTimer = setTimeout(
                              handleTasbihLongPress,
                              700,
                            );
                          }
                        }}
                        onTouchEnd={() =>
                          clearTimeout((window as any).tasbihTimer)
                        }
                        layout
                        className={`relative flex flex-col items-center justify-center transition-all z-10 group overflow-visible ${
                          settings.isSeniorMode
                            ? `gap-1.5 px-3 py-2 rounded-xl border border-transparent ${isActive ? "bg-black/90 text-white dark:bg-white/90 dark:text-black border-transparent shadow-md backdrop-blur-md" : "bg-transparent text-gray-500 hover:bg-gray-100/50 dark:hover:bg-zinc-800/50"}`
                            : settings.tabBarStyle === "separated"
                              ? isActive
                                ? isShrunken
                                  ? "h-[36px] w-[36px] bg-white dark:bg-zinc-800 rounded-full shadow-[0_8px_15px_-3px_rgba(0,0,0,0.1)] text-[var(--theme-accent)]"
                                  : "h-[50px] w-[50px] bg-white dark:bg-zinc-800 rounded-2xl shadow-[0_10px_20px_-5px_rgba(0,0,0,0.2)] text-[var(--theme-accent)]"
                                : isShrunken
                                  ? "h-[36px] w-[36px] bg-white/50 dark:bg-zinc-900/50 rounded-full"
                                  : "h-[46px] w-[46px] bg-white/70 dark:bg-zinc-900/70 rounded-2xl shadow-sm border border-white/50 dark:border-white/5 text-[var(--card-text-muted)] hover:text-gray-900 dark:hover:text-white"
                              : isActive
                                ? isShrunken
                                  ? "h-[36px] w-[36px] bg-[var(--theme-accent)]/15 dark:bg-[var(--theme-accent)]/25 rounded-full text-[var(--theme-accent)]"
                                  : "h-[46px] w-[75px] text-[var(--theme-accent)] rounded-full"
                                : isShrunken
                                  ? "h-[36px] w-[36px]"
                                  : "h-[46px] w-[52px] text-[var(--card-text-muted)] hover:text-gray-900 dark:hover:text-white hover:bg-white/10 dark:hover:bg-white/5 rounded-full"
                        }`}
                        whileTap={{ scale: 0.95 }}
                      >
                        {isActive && !settings.isSeniorMode && !isShrunken && (
                          <motion.div
                            layoutId="active-tab-liquid-pill"
                            className="absolute inset-0 bg-white/20 dark:bg-white/10 border border-white/35 dark:border-white/[0.08] rounded-full shadow-[inset_0_2px_4px_rgba(255,255,255,0.15),_0_8px_16px_rgba(0,0,0,0.15)] -z-10"
                            transition={{ type: "spring", stiffness: 380, damping: 28 }}
                          />
                        )}
                        <motion.div
                          layout
                          className="relative z-10 flex flex-col items-center gap-0.5"
                          style={{
                            perspective: 1000,
                            transformStyle: "preserve-3d",
                          }}
                        >
                          <motion.div
                            className="relative"
                            style={{ transformStyle: "preserve-3d" }}
                            animate={{
                              rotateY:
                                isActive && !settings.isSeniorMode
                                  ? [0, -5, 5, 0]
                                  : 0,
                              rotateX:
                                isActive && !settings.isSeniorMode
                                  ? [0, 5, -5, 0]
                                  : 0,
                              z: isActive ? 20 : 0,
                            }}
                            transition={{
                              duration: 4,
                              repeat: Infinity,
                              ease: "easeInOut",
                            }}
                          >
                            <div
                              className={`relative transition-all duration-500 ${isActive && !settings.isSeniorMode ? "drop-shadow-[0_8px_15px_var(--theme-accent-glow)] scale-110" : ""}`}
                            >
                              {settings.tabBarCustomIcons?.[tab.id] &&
                              LUCIDE_ICONS[
                                settings.tabBarCustomIcons[tab.id]
                              ] ? (
                                <div
                                  className={
                                    settings.isSeniorMode
                                      ? "w-6 h-6"
                                      : isActive
                                        ? "w-6 h-6"
                                        : "w-5 h-5 opacity-40"
                                  }
                                >
                                  {React.createElement(
                                    LUCIDE_ICONS[
                                      settings.tabBarCustomIcons[tab.id]
                                    ],
                                    {
                                      className: "w-full h-full",
                                      strokeWidth: isActive ? 2.5 : 2,
                                    },
                                  )}
                                </div>
                              ) : (
                                <tab.Icon
                                  active={isActive || settings.isSeniorMode}
                                  styleType={settings.tabBarIconStyle}
                                  className={`transition-all duration-500 ${settings.isSeniorMode ? "w-6 h-6" : isActive ? "w-6 h-6" : "w-5 h-5 opacity-100 text-[var(--card-text)] group-hover:text-[var(--card-text)]"}`}
                                />
                              )}

                              {isActive && !settings.isSeniorMode && (
                                <motion.div
                                  layoutId={`glow-${tab.id}`}
                                  className={`absolute inset-0 bg-[var(--theme-accent)]/20 blur-xl rounded-full -z-10 ${
                                    (
                                      settings.experimentalFeatures || []
                                    ).includes("dynamic_auras")
                                      ? "animate-pulse scale-150 opacity-40"
                                      : ""
                                  }`}
                                  initial={{ opacity: 0, scale: 0.5 }}
                                  animate={{
                                    opacity: 1,
                                    scale: (
                                      settings.experimentalFeatures || []
                                    ).includes("dynamic_auras")
                                      ? 2
                                      : 1.5,
                                  }}
                                />
                              )}

                              {/* Neural Tab Prediction Glow */}
                              {!isActive &&
                                (settings.experimentalFeatures || []).includes(
                                  "neural_tab_bar",
                                ) &&
                                idx === 1 && (
                                  <motion.div
                                    className="absolute inset-0 bg-emerald-500/10 blur-xl rounded-full -z-10"
                                    animate={{ opacity: [0.1, 0.3, 0.1] }}
                                    transition={{
                                      duration: 1.5,
                                      repeat: Infinity,
                                    }}
                                  />
                                )}
                            </div>

                            {tab.badge &&
                              !isShrunken &&
                              !settings.isSeniorMode && (
                                <motion.span
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 bg-red-600 text-white text-[7px] font-black rounded-full flex items-center justify-center border-2 border-[var(--theme-primary)] shadow-md"
                                >
                                  {format(tab.badge)}
                                </motion.span>
                              )}
                          </motion.div>

                          {(settings.isSeniorMode ||
                            (!isShrunken && isActive)) && (
                            <motion.span
                              initial={{ opacity: 0, scale: 0.5, y: 3, z: 10 }}
                              animate={{ opacity: 1, scale: 1, y: 0, z: 30 }}
                              className={`${settings.isSeniorMode ? "text-[9px] font-black" : "text-[7.5px] font-black tracking-[0.2em] uppercase"} whitespace-nowrap drop-shadow-[0_2px_4px_rgba(0,0,0,0.1)] ${isActive && !settings.isSeniorMode ? "text-[var(--theme-accent)]" : ""}`}
                            >
                              {tab.label}
                            </motion.span>
                          )}

                          {isActive && !settings.isSeniorMode && (
                            <motion.div
                              layoutId="active-dot"
                              className="absolute -bottom-1.5 w-0.5 h-0.5 bg-[var(--theme-accent)] rounded-full shadow-[0_0_8px_var(--theme-accent)]"
                            />
                          )}
                        </motion.div>
                      </motion.button>
                    </React.Fragment>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Smart Contextual Labels */}
      {isShrunken && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center"
        >
          <div className="px-3 py-1 rounded-full bg-[var(--card-bg)] border border-[var(--card-border)]">
            <span className="text-[8px] font-black text-gray-500 uppercase tracking-widest leading-none">
              {settings.language === 'en' ? 'Focus Mode' : 'وضع التركيز'}
            </span>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default TabBar;
