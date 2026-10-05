import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronRight, 
  ChevronLeft, 
  Heart, 
  Share2, 
  Star, 
  Shield, 
  Code, 
  Sparkles, 
  Globe, 
  Fingerprint, 
  Layers, 
  BookOpen, 
  Compass, 
  AlertTriangle, 
  Copyright, 
  Scale, 
  UserCheck, 
  ShieldCheck, 
  Lock, 
  Terminal, 
  Cpu, 
  FileCode2, 
  ExternalLink, 
  Check,
  Gamepad2,
  Rocket,
  Flame,
  Award,
  Radio,
  Clock,
  Volume2
} from 'lucide-react';
import { UnifiedHeader } from '../ui/UnifiedHeader';
import useLocalStorage from '../../hooks/useLocalStorage';
import { DEFAULT_SETTINGS } from '../../constants';
import { triggerHaptic } from '../../utils/haptics';
import { toArabicNumerals } from '../../translations';
import { AndroidEasterEggGame } from '../easter-egg/AndroidEasterEggGame';

interface AboutTabProps {
  onBack: () => void;
}

export const AboutTab: React.FC<AboutTabProps> = ({ onBack }) => {
  const [settings] = useLocalStorage('settings', DEFAULT_SETTINGS);
  const isEnglish = settings.language === 'en';
  const isRawdah = false;
  const isLuxe = false;

  const [activeSection, setActiveSection] = useState<string | null>('features');
  const [copiedLicenseIndex, setCopiedLicenseIndex] = useState<number | null>(null);
  const [easterEggTapCount, setEasterEggTapCount] = useState(0);
  const [isEasterEggOpen, setIsEasterEggOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2400);
  };

  // Easter Egg trigger by tapping version badge multiple times
  const handleVersionBadgeTap = () => {
    triggerHaptic('light');
    const newCount = easterEggTapCount + 1;
    setEasterEggTapCount(newCount);

    if (newCount >= 3) {
      triggerHaptic('success');
      setIsEasterEggOpen(true);
      setEasterEggTapCount(0);
      showToast(isEnglish ? '🚀 Launching Android Easter Egg Game!' : '🚀 تم تفعيل لعبة فلك البركة السرية للأندرويد!');
    } else {
      const remaining = 3 - newCount;
      showToast(
        isEnglish 
          ? `🎮 Tap ${remaining} more time${remaining > 1 ? 's' : ''} to unlock Android Easter Egg!` 
          : `🎮 اضغط ${toArabicNumerals(remaining)} مرّات لفتح لعبة أندرويد السرية!`
      );
    }
  };

  const handleShareApp = async () => {
    triggerHaptic('selection');
    if (navigator.share) {
      try {
        await navigator.share({
          title: isEnglish ? 'Ajar • Islamic App' : 'تطبيق آجر الإسلامي',
          text: isEnglish 
            ? 'Experience Ajar - A beautifully crafted Islamic app with prayer times, Quran, and daily adhkar.' 
            : 'جرّب تطبيق آجر الإسلامي الشامل - صلاة، قرآن، وأذكار بتجربة وتصميم استثنائي صدقة جارية.',
          url: window.location.href,
        });
      } catch {}
    } else {
      navigator.clipboard.writeText(window.location.href);
      showToast(isEnglish ? 'Link copied to clipboard!' : 'تم نسخ رابط التطبيق بنجاح!');
    }
  };

  // Core Pillars of Ajar
  const coreFeatures = isEnglish ? [
    { id: 'quran', title: "Holy Quran & Recitations", icon: BookOpen, desc: "Full 114 Surahs with Tafsir, audio recitations, bookmarking, and custom typography." },
    { id: 'dhikr', title: "Fortress of the Muslim & Duas", icon: Heart, desc: "Morning & evening adhkar, prophetic supplications, and interactive digital tasbih." },
    { id: 'prayer', title: "Astronomical Prayer Times", icon: Clock, desc: "High-precision solar calculations for worldwide cities with athan notifications." },
    { id: 'radio', title: "24/7 Live Quran Radio", icon: Radio, desc: "Over 100 high-fidelity Islamic live radio streams from Makkah, Madinah, and top reciters." },
    { id: 'istikhara', title: "Istikhara & Spiritual Guidance", icon: Compass, desc: "Complete guide to Istikhara with step-by-step instructions and saved history log." },
    { id: 'widgets', title: "Spiritual Bento Widgets", icon: Sparkles, desc: "Ramadan countdown, nearest mosque finder, daily inspirations, and prayer trackers." },
  ] : [
    { id: 'quran', title: "القرآن الكريم والتفاسير المعتمدة", icon: BookOpen, desc: "١١٤ سورة كاملة مع التفسير الميسر وتلاوات كبار القراء والتحكم الدقيق بالخط." },
    { id: 'dhikr', title: "حصن المسلم والأذكار والسبحة", icon: Heart, desc: "أذكار الصباح والمساء، الرقية الشرعية، وأدعية تفريج الكرب مع سبحة رقمية ذكية." },
    { id: 'prayer', title: "المواقيت الفلكية الدقيقة والأذان", icon: Clock, desc: "حساب دقيق لمواقيت الصلاة لجميع مدن العالم وفق أبرز الهيئات والمراكز الإسلامية." },
    { id: 'radio', title: "إذاعات القرآن الكريم على مدار الساعة", icon: Radio, desc: "أكثر من ١٠٠ إذاعة مباشرة من مكة المكرمة والمدينة المنورة وتلاوات خاشعة." },
    { id: 'istikhara', title: "دليل الاستخارة وتفويض الأمر", icon: Compass, desc: "دليل عملي تفاعلي لأداء صلاة الاستخارة خطوة بخطوة مع سجل لحفظ استخاراتك." },
    { id: 'widgets', title: "الودجات والنفحات الإيمانية", icon: Sparkles, desc: "عداد رمضان التنازلي، أقرب المساجد، نفحة اليوم، ومحاسبة الطاعات اليومية." },
  ];

  // Open Source & Public Endowments
  const openSourceLicenses = [
    {
      name: "Al Quran Cloud API",
      type: "Public Islamic API",
      desc: isEnglish ? "Holy Quran textual, audio, and translation engine." : "خدمة النص القرآني الشريف والترجمات والتلاوات المكتوبة والسمعية.",
      url: "https://alquran.cloud/api"
    },
    {
      name: "MP3Quran Live Network",
      type: "Public Endowment (وقف)",
      desc: isEnglish ? "24/7 Live audio streaming of Islamic radio stations." : "البث المباشر لإذاعات القرآن الكريم والتلاوات القيمة لوجه الله.",
      url: "https://mp3quran.net"
    },
    {
      name: "Adhan JS / Prayer Engine",
      type: "MIT License",
      desc: isEnglish ? "Astronomical solar calculation library for Islamic prayer times." : "محرك الحسابات الفلكية لمواقيت الصلاة حسب الهيئات المعتمدة عالمياً.",
      url: "https://github.com/batoulapps/adhan-js"
    },
    {
      name: "React, Lucide & Framer Motion",
      type: "MIT License",
      desc: isEnglish ? "Core interactive UI framework, icon system, and fluid motion engine." : "حزم الواجهة التفاعلية والأيقونات ومحركات الحركة الانسيابية.",
      url: "https://react.dev"
    }
  ];

  return (
    <div className="flex flex-col min-h-screen pb-32 pt-2 px-3.5 sm:px-6 max-w-4xl mx-auto select-none font-sans text-start text-slate-900 dark:text-white" dir={isEnglish ? 'ltr' : 'rtl'}>
      
      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-5 inset-x-0 z-[200] flex justify-center pointer-events-none px-4"
          >
            <div className={`px-4 py-2 rounded-full shadow-xl text-xs font-bold backdrop-blur-xl border ${
              isRawdah 
                ? 'bg-[#03231c]/95 text-emerald-200 border-emerald-500/40 shadow-emerald-950/50' 
                : isLuxe 
                ? 'bg-[#181d26]/95 text-amber-200 border-amber-500/40 shadow-amber-950/50' 
                : 'bg-slate-900/95 dark:bg-white/95 text-white dark:text-slate-900 border-white/10 dark:border-slate-900/10'
            }`}>
              {toastMessage}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="pt-2 w-full z-20 relative">
        <UnifiedHeader 
          title={isEnglish ? 'About Ajar' : 'عن تطبيق آجر'} 
          subtitle={isEnglish ? 'Identity, Vision, Licenses & Android Easter Egg' : 'الهوية، الرؤية، التراخيص، ولعبة أندرويد السرية'} 
          icon={<Sparkles className="w-5 h-5 text-amber-400"/>} 
          color="var(--theme-accent, #10b981)" 
          onBack={onBack}
        />
      </div>

      <div className="space-y-4 pt-2">
        {/* 🌟 1. HERO BRANDING & EASTER EGG TRIGGER CARD */}
        <div className={`relative p-6 sm:p-8 rounded-[30px] border overflow-hidden text-center transition-all ${
          isRawdah
            ? 'bg-gradient-to-b from-[#042820] to-[#021813] border-emerald-500/35 shadow-[0_16px_45px_rgba(2,44,34,0.5)]'
            : isLuxe
            ? 'bg-gradient-to-b from-[#181d28] to-[#0e1118] border-amber-500/35 shadow-[0_16px_45px_rgba(0,0,0,0.6)]'
            : 'bg-gradient-to-b from-white dark:from-[#1c1e26] to-[#f4f7fc] dark:to-[#121318] border-slate-200/80 dark:border-white/[0.08] shadow-[0_16px_40px_rgba(11,87,208,0.12)]'
        }`}>
          {/* Ambient Glow */}
          <div className="absolute -top-12 inset-x-0 h-40 bg-gradient-to-b from-blue-500/15 via-emerald-500/10 to-transparent blur-2xl pointer-events-none" />

          {/* Logo with 3D Levitation */}
          <motion.div 
            animate={{ y: [0, -6, 0] }} 
            transition={{ repeat: Infinity, duration: 4.5, ease: "easeInOut" }}
            className="w-24 h-24 sm:w-28 sm:h-28 mx-auto rounded-[26px] bg-gradient-to-br from-amber-400 via-emerald-500 to-teal-600 p-[2.5px] shadow-2xl shadow-amber-500/20 mb-4 relative cursor-pointer"
            onClick={handleVersionBadgeTap}
          >
            <div className="w-full h-full bg-[#12151e] rounded-[24px] flex items-center justify-center relative overflow-hidden p-2">
              <img 
                src="/logo.png" 
                alt="Ajar Logo" 
                className="w-16 h-16 sm:w-18 sm:h-18 object-contain filter drop-shadow-[0_6px_20px_rgba(245,158,11,0.4)]" 
                referrerPolicy="no-referrer" 
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/15 to-transparent pointer-events-none" />
            </div>
          </motion.div>

          <h1 className="text-3xl sm:text-4xl font-black text-[#1f1f1f] dark:text-white mb-2 font-amiri tracking-tight">
            {isEnglish ? 'Ajar • Digital Sanctuary' : 'آجــر • AJAR'}
          </h1>

          <p className="text-xs sm:text-sm font-medium text-[#747775] dark:text-[#a8c7fa] max-w-md mx-auto leading-relaxed mb-4">
            {isEnglish 
              ? 'A modern, ad-free Islamic platform crafted with privacy, beauty, and sincerity. A continuous charity for the Ummah.' 
              : 'منصة إسلامية جامعة خالية تماماً من الإعلانات والتتبع، صُممت بعناية فائقة لتكون صدقة جارية ورفيقك الإيماني اليومي.'}
          </p>

          {/* Version Capsule with Interactive Easter Egg Trigger */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-5">
            <button
              onClick={handleVersionBadgeTap}
              className="px-3.5 py-1.5 rounded-full text-[11px] font-black bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-500/30 hover:bg-blue-500/25 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <Rocket className="w-3.5 h-3.5 text-blue-500 animate-pulse" />
              <span>{isEnglish ? 'Version 2.5 (Android Edition)' : 'الإصدار 2.5 (نسخة أندرويد)'}</span>
            </button>

            <button
              onClick={() => setIsEasterEggOpen(true)}
              className="px-3.5 py-1.5 rounded-full text-[11px] font-black bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30 hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Gamepad2 className="w-3.5 h-3.5 text-purple-500" />
              <span>{isEnglish ? '🎮 Play Android Easter Egg Game' : '🎮 تشغيل لعبة أندرويد السرية'}</span>
            </button>
          </div>

          {/* Share & Support Buttons */}
          <div className="flex items-center justify-center gap-2.5">
            <button
              onClick={handleShareApp}
              className="px-5 py-2.5 rounded-full bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-600/20 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{isEnglish ? 'Share App with Friends' : 'مشاركة التطبيق ولك الأجر'}</span>
            </button>
          </div>
        </div>

        {/* 📊 2. SPIRITUAL METRICS BENTO GRID */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="p-3.5 rounded-[22px] bg-white dark:bg-[#1e1f26] border border-slate-200/60 dark:border-white/[0.06] text-center shadow-2xs">
            <div className="text-xl sm:text-2xl font-black text-blue-600 dark:text-blue-400">١١٤</div>
            <div className="text-[11px] font-bold text-[#747775] dark:text-[#8e918f] mt-0.5">
              {isEnglish ? 'Holy Surahs' : 'سورة كاملة بتفاسيرها'}
            </div>
          </div>

          <div className="p-3.5 rounded-[22px] bg-white dark:bg-[#1e1f26] border border-slate-200/60 dark:border-white/[0.06] text-center shadow-2xs">
            <div className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400">١٠٠+</div>
            <div className="text-[11px] font-bold text-[#747775] dark:text-[#8e918f] mt-0.5">
              {isEnglish ? 'Live Quran Radios' : 'إذاعة مباشرة وتلاوة'}
            </div>
          </div>

          <div className="p-3.5 rounded-[22px] bg-white dark:bg-[#1e1f26] border border-slate-200/60 dark:border-white/[0.06] text-center shadow-2xs">
            <div className="text-xl sm:text-2xl font-black text-purple-600 dark:text-purple-400">٠٪</div>
            <div className="text-[11px] font-bold text-[#747775] dark:text-[#8e918f] mt-0.5">
              {isEnglish ? 'Ads & Tracking' : 'إعلانات أو تتبع (خالص)'}
            </div>
          </div>

          <div className="p-3.5 rounded-[22px] bg-white dark:bg-[#1e1f26] border border-slate-200/60 dark:border-white/[0.06] text-center shadow-2xs">
            <div className="text-xl sm:text-2xl font-black text-amber-600 dark:text-amber-400">١٠٠٪</div>
            <div className="text-[11px] font-bold text-[#747775] dark:text-[#8e918f] mt-0.5">
              {isEnglish ? 'Sadaqah Jariyah' : 'وقف وصدقة جارية'}
            </div>
          </div>
        </div>

        {/* 🕋 3. DEVELOPER CREDITS & DEDICATION */}
        <div className={`p-5 sm:p-6 rounded-[26px] border flex flex-col sm:flex-row items-center justify-between gap-4 text-start ${
          isRawdah
            ? 'bg-[#03231c]/90 border-emerald-500/35'
            : isLuxe
            ? 'bg-[#181d26]/90 border-amber-500/35'
            : 'bg-white dark:bg-[#1b1c24] border-slate-200/70 dark:border-white/[0.08]'
        } shadow-xs`}>
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-600 text-white flex items-center justify-center shrink-0 shadow-md">
              <UserCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="text-[10px] uppercase font-black tracking-wider text-amber-600 dark:text-amber-400">
                {isEnglish ? 'DEVELOPED & DESIGNED BY' : 'تطوير وتصميم وبرمجة'}
              </div>
              <div className="text-base sm:text-lg font-black text-[#1f1f1f] dark:text-white">
                {isEnglish ? 'Abdullah Ahmed Abushakir' : 'عبدالله احمد أبوشكير'}
              </div>
              <div className="text-xs text-[#747775] dark:text-[#8e918f] mt-0.5 font-medium">
                {isEnglish ? 'Dedicated as Sadaqah Jariyah for our parents and all Muslims' : 'إهداء خالص وصدقة جارية لوالدينا ولجميع موتى المسلمين'}
              </div>
            </div>
          </div>

          <button
            onClick={() => setIsEasterEggOpen(true)}
            className="w-full sm:w-auto px-4 py-2 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 active:scale-95 transition-all text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>{isEnglish ? 'Easter Egg' : 'لعبة الأندرويد 🎮'}</span>
          </button>
        </div>

        {/* 📚 4. CORE FEATURES SHOWCASE */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 px-1">
            <Layers className="w-4 h-4 text-blue-500" />
            <h2 className="text-sm font-black text-[#1f1f1f] dark:text-white">
              {isEnglish ? 'Core Architectural Features' : 'أبرز مميزات وأركان التطبيق'}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {coreFeatures.map((feat) => {
              const Icon = feat.icon;
              return (
                <div 
                  key={feat.id}
                  className="p-4 rounded-[22px] bg-white dark:bg-[#1a1b22] border border-slate-200/60 dark:border-white/[0.06] shadow-2xs space-y-1.5"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-blue-500/10 dark:bg-blue-400/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h3 className="text-xs font-bold text-[#1f1f1f] dark:text-white">
                      {feat.title}
                    </h3>
                  </div>
                  <p className="text-[11.5px] text-[#747775] dark:text-[#8e918f] leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* 📜 5. OPEN SOURCE LICENSES & ISLAMIC APIS */}
        <div className="space-y-2.5 pt-2">
          <div className="flex items-center gap-2 px-1">
            <FileCode2 className="w-4 h-4 text-emerald-500" />
            <h2 className="text-sm font-black text-[#1f1f1f] dark:text-white">
              {isEnglish ? 'Open Source Libraries & Islamic Endowments' : 'المكتبات المفتوحة والأوقاف البرمجية'}
            </h2>
          </div>

          <div className="space-y-2">
            {openSourceLicenses.map((lic, idx) => (
              <div 
                key={idx}
                className="p-3.5 rounded-[20px] bg-white dark:bg-[#1a1b22] border border-slate-200/60 dark:border-white/[0.06] flex items-center justify-between gap-3 shadow-2xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-bold text-[#1f1f1f] dark:text-white truncate">
                      {lic.name}
                    </h4>
                    <span className="px-2 py-0.5 rounded-full text-[9.5px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shrink-0">
                      {lic.type}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#747775] dark:text-[#8e918f] mt-0.5 truncate">
                    {lic.desc}
                  </p>
                </div>

                <a
                  href={lic.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 text-[#747775] hover:text-blue-600 dark:hover:text-blue-400 transition-colors shrink-0 cursor-pointer"
                  title={isEnglish ? 'Visit Website' : 'زيارة الرابط'}
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            ))}
          </div>
        </div>

        {/* 🤲 6. CLOSING DUA & BLESSING */}
        <div className="p-6 rounded-[26px] bg-gradient-to-tr from-amber-500/10 via-emerald-500/10 to-blue-500/10 border border-amber-500/20 text-center space-y-2 mt-4">
          <p className="text-sm font-amiri font-bold text-amber-800 dark:text-amber-200 leading-loose">
            « اللَّهُمَّ اجْعَلْ هَذَا الْعَمَلَ خَالِصًا لِوَجْهِكَ الْكَرِيمِ، وَتَقَبَّلْهُ صَدَقَةً جَارِيَةً، وَانْفَعْ بِهِ كُلَّ مَنْ قَرَأَ وَذَكَرَ وَصَلَّى »
          </p>
          <div className="text-[11px] text-[#747775] dark:text-[#8e918f] font-medium">
            {isEnglish ? 'Ajar App • Build 2026 • All Rights Reserved' : 'تطبيق آجر • وقف خيري • لجميع المسلمين'}
          </div>
        </div>
      </div>

      {/* Android Easter Egg Game Dialog */}
      <AndroidEasterEggGame 
        isOpen={isEasterEggOpen} 
        onClose={() => setIsEasterEggOpen(false)} 
        isEnglish={isEnglish} 
      />
    </div>
  );
};

export default AboutTab;
