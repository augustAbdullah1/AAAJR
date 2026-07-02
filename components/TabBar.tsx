import React, { useState } from "react";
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
  RotateCcw,
  User,
  CircleDashed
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
  const [dhikrCount, setDhikrCount] = useState(0);
  const [selectedDhikrIndex, setSelectedDhikrIndex] = useState(0);

  const isAr = settings.language !== "en";

  const dhikrPhrases = [
    { ar: "سُبْحَانَ اللَّهِ", en: "Subhan Allah" },
    { ar: "الْحَمْدُ لِلَّهِ", en: "Alhamdulillah" },
    { ar: "اللَّهُ أَكْبَرُ", en: "Allahu Akbar" },
    { ar: "لَا إِلٰهَ إِلَّا اللَّهُ", en: "La ilaha illa Allah" },
    { ar: "أَسْتَغْفِرُ اللَّهَ", en: "Astaghfirullah" },
    { ar: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ", en: "La hawla wa la quwwata illa billah" }
  ];

  // Map our Tab items with appropriate icons requested by user
  const leftTabs = [
    { id: "home" as Tab, label: isAr ? "الرئيسية" : "Home", Icon: Home },
    { id: "quran" as Tab, label: isAr ? "القرآن الكريم" : "Quran", Icon: BookOpenText }
  ];

  const rightTabs = [
    { id: "duas" as Tab, label: isAr ? "الأدعية" : "Duas", Icon: HandHeart },
    { id: "settings" as Tab, label: isAr ? "الإعدادات" : "Settings", Icon: SettingsIcon }
  ];

  const handleTabClick = (tabId: Tab) => {
    setActiveTab(tabId);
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

  return (
    <>
      {/* Dynamic Tab Bar Glass Capsule */}
      <motion.div
        layout
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        style={{ left: "50%", x: "-50%" }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        className="fixed bottom-4 z-[90] w-[90%] max-w-[340px] pointer-events-auto"
      >
        <div className="h-[58px] px-2 bg-zinc-950/30 dark:bg-black/35 backdrop-blur-3xl border border-white/[0.08] rounded-full flex items-center justify-between shadow-[0_12px_32px_rgba(0,0,0,0.5)] relative overflow-hidden">
          
          {/* Ambient Background Light Spill */}
          <div className="absolute top-0 left-1/4 right-1/4 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none" />

          {/* Left Side Tabs */}
          <div className="flex items-center gap-0.5 flex-1 justify-around">
            {leftTabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabClick(tab.id)}
                  className={`relative flex flex-col items-center justify-center transition-all duration-300 py-1 focus:outline-none select-none ${
                    isActive 
                      ? "text-white scale-105" 
                      : "text-zinc-500 hover:text-zinc-300 active:scale-95"
                  }`}
                  style={{ minWidth: "48px" }}
                >
                  {isActive && (
                    <motion.div
                      layoutId="active-tab-glow"
                      className="absolute inset-0 bg-white/10 rounded-full -z-10"
                      transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    />
                  )}
                  <tab.Icon className="w-[18px] h-[18px] mb-0.5" strokeWidth={isActive ? 2.5 : 2} />
                  <span className="text-[9px] font-bold tracking-tight">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Personal Account / Profile Action Button in Center */}
          <div className="flex items-center justify-center px-1">
            <button
              onClick={handleProfileClick}
              className="relative w-[36px] h-[36px] flex items-center justify-center rounded-full overflow-hidden focus:outline-none select-none active:scale-90 transition-all duration-150 border border-white/20 hover:border-white/40 bg-zinc-900 shadow-inner"
            >
              {profileImage ? (
                <img 
                  src={profileImage} 
                  alt="Profile" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <User className="w-[16px] h-[16px] text-zinc-300" strokeWidth={2} />
              )}
            </button>
          </div>

          {/* Right Side Tabs */}
          <div className="flex items-center gap-0.5 flex-1 justify-around">
            {rightTabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabClick(tab.id)}
                  className={`relative flex flex-col items-center justify-center transition-all duration-300 py-1 focus:outline-none select-none ${
                    isActive 
                      ? "text-white scale-105" 
                      : "text-zinc-500 hover:text-zinc-300 active:scale-95"
                  }`}
                  style={{ minWidth: "48px" }}
                >
                  {isActive && (
                    <motion.div
                      layoutId="active-tab-glow"
                      className="absolute inset-0 bg-white/10 rounded-full -z-10"
                      transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    />
                  )}
                  <tab.Icon className="w-[18px] h-[18px] mb-0.5" strokeWidth={isActive ? 2.5 : 2} />
                  <span className="text-[9px] font-bold tracking-tight">{tab.label}</span>
                </button>
              );
            })}
          </div>

        </div>
      </motion.div>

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
              className="fixed bottom-0 inset-x-0 max-w-[440px] mx-auto bg-zinc-950/95 border-t border-white/10 rounded-t-[2.5rem] px-6 pt-5 pb-10 z-[101] shadow-[0_-15px_30px_rgba(0,0,0,0.5)] text-white pointer-events-auto font-sans"
            >
              {/* Pull handle indicator */}
              <div className="w-12 h-1.5 bg-white/20 rounded-full mx-auto mb-5" />

              <AnimatePresence mode="wait">
                {!isDhikrMode ? (
                  /* STANDARD QUICK ACTIONS GRID */
                  <motion.div
                    key="quick-grid"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="flex flex-col"
                  >
                    {/* Quick Profile Section at the very top */}
                    {profile && (
                      <div className="mb-5 p-3.5 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-between gap-3 shadow-md relative overflow-hidden">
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

                    {/* Premium Grid Layout - 3 Columns for main spiritual tools */}
                    <div className="grid grid-cols-3 gap-3">
                      
                      {/* 1. Quick Dhikr */}
                      <button
                        onClick={() => {
                          if ("vibrate" in navigator) navigator.vibrate(10);
                          setIsDhikrMode(true);
                        }}
                        className="bg-white/5 hover:bg-white/10 active:scale-95 border border-white/[0.06] rounded-2xl p-3 flex flex-col items-center justify-center gap-1.5 transition-all group"
                      >
                        <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
                          <Sparkles className="w-5 h-5" />
                        </div>
                        <span className="text-[11px] font-bold whitespace-nowrap text-zinc-200">
                          {isAr ? "تسبيح سريع" : "Quick Dhikr"}
                        </span>
                      </button>

                      {/* 2. Full Tasbih Tab (Subhah) */}
                      <button
                        onClick={() => {
                          handleTabClick("tasbih");
                          setIsMenuOpen(false);
                        }}
                        className="bg-white/5 hover:bg-white/10 active:scale-95 border border-white/[0.06] rounded-2xl p-3 flex flex-col items-center justify-center gap-1.5 transition-all group"
                      >
                        <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
                          <CircleDashed className="w-5 h-5" />
                        </div>
                        <span className="text-[11px] font-bold whitespace-nowrap text-zinc-200">
                          {isAr ? "السبحة الإلكترونية" : "Tasbih Screen"}
                        </span>
                      </button>

                      {/* 3. Islamic Audio Radio */}
                      <button
                        onClick={() => {
                          handleTabClick("audio");
                          setIsMenuOpen(false);
                        }}
                        className="bg-white/5 hover:bg-white/10 active:scale-95 border border-white/[0.06] rounded-2xl p-3 flex flex-col items-center justify-center gap-1.5 transition-all group"
                      >
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
                          <Volume2 className="w-5 h-5" />
                        </div>
                        <span className="text-[11px] font-bold whitespace-nowrap text-zinc-200">
                          {isAr ? "القرآن الصوتي" : "Quran Audio"}
                        </span>
                      </button>

                      {/* 4. Random Ayah */}
                      <button
                        onClick={() => triggerGlobalEvent("open-random-ayah")}
                        className="bg-white/5 hover:bg-white/10 active:scale-95 border border-white/[0.06] rounded-2xl p-3 flex flex-col items-center justify-center gap-1.5 transition-all group"
                      >
                        <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
                          <Compass className="w-5 h-5" />
                        </div>
                        <span className="text-[11px] font-bold whitespace-nowrap text-zinc-200">
                          {isAr ? "آية عشوائية" : "Random Ayah"}
                        </span>
                      </button>

                      {/* 5. Random Dua */}
                      <button
                        onClick={() => triggerGlobalEvent("open-random-dua")}
                        className="bg-white/5 hover:bg-white/10 active:scale-95 border border-white/[0.06] rounded-2xl p-3 flex flex-col items-center justify-center gap-1.5 transition-all group"
                      >
                        <div className="w-10 h-10 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-400 group-hover:scale-110 transition-transform">
                          <Heart className="w-5 h-5" />
                        </div>
                        <span className="text-[11px] font-bold whitespace-nowrap text-zinc-200">
                          {isAr ? "دعاء عشوائي" : "Random Dua"}
                        </span>
                      </button>

                      {/* 6. Daily Good Deed Challenge */}
                      <button
                        onClick={() => triggerGlobalEvent("open-good-deed")}
                        className="bg-white/5 hover:bg-white/10 active:scale-95 border border-white/[0.06] rounded-2xl p-3 flex flex-col items-center justify-center gap-1.5 transition-all group"
                      >
                        <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
                          <Gift className="w-5 h-5" />
                        </div>
                        <span className="text-[11px] font-bold whitespace-nowrap text-zinc-200">
                          {isAr ? "عمل صالح" : "Good Deed"}
                        </span>
                      </button>

                    </div>

                    {/* Prominent Universal Search Bar below */}
                    <button
                      onClick={() => triggerGlobalEvent("open-global-search")}
                      className="mt-4 w-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl flex items-center justify-center gap-2.5 text-xs font-bold text-zinc-200 transition-all active:scale-[0.98] shadow-inner"
                    >
                      <Search className="w-4 h-4 text-zinc-400" />
                      <span>{isAr ? "البحث الشامل والمستكشف" : "Universal App Search"}</span>
                    </button>

                    {/* Quick Prayer Times shortcut */}
                    <button
                      onClick={() => triggerGlobalEvent("open-prayer-times")}
                      className="mt-2.5 w-full py-3 bg-gradient-to-r from-teal-500/20 to-emerald-500/20 hover:from-teal-500/30 hover:to-emerald-500/30 border border-teal-500/30 rounded-2xl flex items-center justify-center gap-2 text-xs font-bold text-teal-300 transition-all active:scale-[0.98]"
                    >
                      <span>⏱️</span>
                      <span>{isAr ? "عرض مواقيت الصلاة والقبلة" : "View Prayer Times & Qibla"}</span>
                    </button>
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
