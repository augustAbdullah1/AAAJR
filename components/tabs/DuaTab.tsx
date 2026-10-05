import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, Heart, Copy, Share2, Sparkles, 
  BookOpen, Sun, Moon, Shield, Star, Play, Pause, 
  RotateCcw, Trophy, Target, Volume2, ShieldCheck, Gem, Compass, Plus, Trash2, Edit2, Check, CheckCircle2, X,
  Layers, ListOrdered, CheckCheck, Bookmark, ArrowRight, VolumeX
} from 'lucide-react';
import { toPng } from 'html-to-image';
import confetti from 'canvas-confetti';
import { useTranslation, useNumberFormatter, toArabicNumerals } from '../../translations';
import { DUAS_DATA } from '../../constants/duasData';
import { AppSearchBar } from '../ui/AppSearchBar';
import type { Dua, DuaCategory, Profile, Settings } from '../../types';
import DhikrCardSwiperM3 from './duas/DhikrCardSwiperM3';
import DuaCardImage from '../ui/DuaCardImage';
import useLocalStorage from '../../hooks/useLocalStorage';
import { logActivity } from '../../services/activityService';
import { useBackButton } from '../../hooks/useBackButton';
import { M3_SPRINGS } from '../../utils/m3Motion';

interface DuaTabProps {
  onBack?: () => void;
  setIsTabBarVisible: (visible: boolean) => void;
  targetCategory?: number | null;
  onClearTarget?: () => void;
  initialMainCategory?: 'azkar' | 'duas' | 'sunnahs' | 'virtues' | 'ruqyah';
  settings: Settings;
  setSettings: React.Dispatch<React.SetStateAction<Settings>>;
  profile: Profile;
  setProfile: React.Dispatch<React.SetStateAction<Profile>>;
}

const CATEGORY_STYLES: Record<number, { 
  icon: any, 
  subAr: string,
  subEn: string,
  m3TonalBgLight: string,
  m3TonalBgDark: string,
  m3BadgeBgLight: string,
  m3BadgeBgDark: string,
  m3BadgeTextLight: string,
  m3BadgeTextDark: string,
  m3AccentColor: string,
}> = {
  1: { 
    icon: Sun, 
    subAr: "بركة وإشراق الصباح 🌅",
    subEn: "Morning Blessings 🌅",
    m3TonalBgLight: "bg-[#fff8e1]",
    m3TonalBgDark: "bg-[#2c2200]/50",
    m3BadgeBgLight: "bg-[#ffe082]",
    m3BadgeBgDark: "bg-[#5c4300]",
    m3BadgeTextLight: "text-[#5c4300]",
    m3BadgeTextDark: "text-[#ffe082]",
    m3AccentColor: "#f59e0b"
  },
  2: { 
    icon: Moon, 
    subAr: "سكينة وحصن المساء 🌙",
    subEn: "Evening Peace 🌙",
    m3TonalBgLight: "bg-[#ede7f6]",
    m3TonalBgDark: "bg-[#1f1638]/50",
    m3BadgeBgLight: "bg-[#d1c4e9]",
    m3BadgeBgDark: "bg-[#3e2c69]",
    m3BadgeTextLight: "text-[#311b92]",
    m3BadgeTextDark: "text-[#d1c4e9]",
    m3AccentColor: "#6366f1"
  },
  8: { 
    icon: Compass, 
    subAr: "أوراد الصلوات الخمس 🕌",
    subEn: "After-Prayer Adhkar 🕌",
    m3TonalBgLight: "bg-[#e0f2f1]",
    m3TonalBgDark: "bg-[#002824]/50",
    m3BadgeBgLight: "bg-[#b2dfdb]",
    m3BadgeBgDark: "bg-[#004d40]",
    m3BadgeTextLight: "text-[#004d40]",
    m3BadgeTextDark: "text-[#80cbc4]",
    m3AccentColor: "#14b8a6"
  },
  9: { 
    icon: Moon, 
    subAr: "طمأنينة النوم واليقظة ✨",
    subEn: "Sleep & Waking Up ✨",
    m3TonalBgLight: "bg-[#e1f5fe]",
    m3TonalBgDark: "bg-[#002438]/50",
    m3BadgeBgLight: "bg-[#b3e5fc]",
    m3BadgeBgDark: "bg-[#01579b]",
    m3BadgeTextLight: "text-[#01579b]",
    m3BadgeTextDark: "text-[#81d4fa]",
    m3AccentColor: "#0284c7"
  },
  3: { 
    icon: BookOpen, 
    subAr: "من آيات الذكر الحكيم 📖",
    subEn: "From Holy Quran 📖",
    m3TonalBgLight: "bg-[#e8f5e9]",
    m3TonalBgDark: "bg-[#0b2912]/50",
    m3BadgeBgLight: "bg-[#c8e6c9]",
    m3BadgeBgDark: "bg-[#1b5e20]",
    m3BadgeTextLight: "text-[#1b5e20]",
    m3BadgeTextDark: "text-[#a5d6a7]",
    m3AccentColor: "#10b981"
  },
  7: { 
    icon: Heart, 
    subAr: "جوامع الدعاء النبوي 💖",
    subEn: "Prophetic Supplications 💖",
    m3TonalBgLight: "bg-[#fce4ec]",
    m3TonalBgDark: "bg-[#330f1e]/50",
    m3BadgeBgLight: "bg-[#f8bbd0]",
    m3BadgeBgDark: "bg-[#880e4f]",
    m3BadgeTextLight: "text-[#880e4f]",
    m3BadgeTextDark: "text-[#f48fb1]",
    m3AccentColor: "#ec4899"
  },
  4: { 
    icon: Shield, 
    subAr: "تحصين وشفاء تام 🛡️",
    subEn: "Al-Ruqyah Al-Shariah 🛡️",
    m3TonalBgLight: "bg-[#f1f8e9]",
    m3TonalBgDark: "bg-[#1a2e0a]/50",
    m3BadgeBgLight: "bg-[#dcedc8]",
    m3BadgeBgDark: "bg-[#33691e]",
    m3BadgeTextLight: "text-[#33691e]",
    m3BadgeTextDark: "text-[#c5e1a5]",
    m3AccentColor: "#84cc16"
  },
  5: { 
    icon: Star, 
    subAr: "ثواب وأجور الأعمال ⭐",
    subEn: "Virtues of Deeds ⭐",
    m3TonalBgLight: "bg-[#fff3e0]",
    m3TonalBgDark: "bg-[#331c00]/50",
    m3BadgeBgLight: "bg-[#ffe0b2]",
    m3BadgeBgDark: "bg-[#e65100]",
    m3BadgeTextLight: "text-[#e65100]",
    m3BadgeTextDark: "text-[#ffcc80]",
    m3AccentColor: "#f97316"
  },
  6: { 
    icon: Sparkles, 
    subAr: "من هدي المصطفى ﷺ 🌸",
    subEn: "Prophetic Sunnahs 🌸",
    m3TonalBgLight: "bg-[#ffebee]",
    m3TonalBgDark: "bg-[#3b1219]/50",
    m3BadgeBgLight: "bg-[#ffcdd2]",
    m3BadgeBgDark: "bg-[#b71c1c]",
    m3BadgeTextLight: "text-[#b71c1c]",
    m3BadgeTextDark: "text-[#ef9a9a]",
    m3AccentColor: "#f43f5e"
  }
};

export interface PersonalDua {
  id: string;
  text: string;
  title: string;
  timestamp: number;
}

export const DuaTab: React.FC<DuaTabProps> = ({ 
  onBack, 
  setIsTabBarVisible, 
  targetCategory, 
  onClearTarget, 
  settings, 
  setSettings, 
  profile, 
  setProfile 
}) => {
  const isEnglish = settings?.language === 'en';
  const formatNumber = useNumberFormatter(settings);

  const [selectedCategory, setSelectedCategory] = useState<DuaCategory | null>(null);
  const [isSwiperMode, setIsSwiperMode] = useState<boolean>(false);
  const [favorites, setFavorites] = useLocalStorage<number[]>('duaFavorites', []);
  const [showFavorites, setShowFavorites] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSharing, setIsSharing] = useState(false);
  const [shareTarget, setShareTarget] = useState<{ text: string, category: string } | null>(null);
  const [isPlaying, setIsPlaying] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<'all' | 'azkar' | 'duas' | 'ruqyah' | 'journal'>('all');
  const [duaClickCounts, setDuaClickCounts] = useState<Record<number, number>>({});
  
  // Personal Duas Journal
  const [personalDuas, setPersonalDuas] = useLocalStorage<PersonalDua[]>('personalDuasJournal', [
    { id: '1', title: 'دعاء وتيسير السعي', text: 'اللَّهُمَّ لا سَهْلَ إِلاَّ ما جَعَلْتَهُ سَهْلاً، وأنْتَ تَجْعَلُ الحَزْنَ إذَا شِئْتَ سَهْلاً.', timestamp: Date.now() },
    { id: '2', title: 'مناجاة الطمأنينة', text: 'اللَّهُمَّ يَا مُنزلَ السَّحاب مُجريَ الكِتابِ هازمَ الأحزاب، اهْدِ قَلْبِي ونوِّر دَرْبي وبَارِكْ ذَاتِي وعَقْلي.', timestamp: Date.now() - 3600000 },
  ]);
  const [isJournalFormOpen, setIsJournalFormOpen] = useState(false);
  const [journalTitleInput, setJournalTitleInput] = useState('');
  const [journalTextInput, setJournalTextInput] = useState('');

  // Handle back button stack
  useBackButton('dua-tab-navigation', true, () => {
    if (shareTarget !== null) {
      setShareTarget(null);
      return true;
    }
    if (isSwiperMode) {
      setIsSwiperMode(false);
      setIsTabBarVisible(true);
      return true;
    }
    if (selectedCategory !== null) {
      setSelectedCategory(null);
      return true;
    }
    if (isJournalFormOpen) {
      setIsJournalFormOpen(false);
      return true;
    }
    if (showFavorites) {
      setShowFavorites(false);
      return true;
    }
    if (activeFilter !== 'all') {
      setActiveFilter('all');
      return true;
    }
    if (onBack) {
      onBack();
      return true;
    }
    return false;
  }, 11);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const getCategoryTitle = (category: any) => {
    if (!isEnglish) return category.TITLE;
    const translations: Record<string, string> = {
      "أذكار الصباح": "Morning Azkar",
      "أذكار المساء": "Evening Azkar",
      "أذكار بعد الصلاة المفروضة": "After-Prayer Azkar",
      "أذكار النوم والاستيقاظ": "Sleep & Waking Up",
      "أدعية من القرآن الكريم": "Quranic Supplications",
      "أدعية نبوية (حصن المسلم)": "Prophetic Supplications",
      "الرقية الشرعية الشافية": "Al-Ruqyah Al-Shariah",
      "فضائل الأعمال والأذكار": "Virtues of Deeds",
      "السنن النبوية المهجورة": "Prophetic Sunnahs"
    };
    return translations[category.TITLE] || category.TITLE;
  };

  useEffect(() => {
    setIsTabBarVisible(!isSwiperMode);
    return () => {
      setIsTabBarVisible(true);
    };
  }, [isSwiperMode, setIsTabBarVisible]);

  useEffect(() => {
    if (targetCategory) {
      const cat = DUAS_DATA.find(c => c.ID === targetCategory);
      if (cat) {
        setSelectedCategory(cat);
        setIsSwiperMode(true);
        onClearTarget?.();
      }
    }
  }, [targetCategory, onClearTarget]);

  const toggleFavorite = (id: number, duaName: string) => {
    if ('vibrate' in navigator) navigator.vibrate(10);
    setFavorites(prev => {
      const isFav = prev.includes(id);
      const next = isFav ? prev.filter(f => f !== id) : [...prev, id];
      logActivity(profile, setProfile, {
        type: 'dua',
        target: duaName.substring(0, 30),
        detail: isFav ? `أزال من المفضلة` : `أضاف للمفضلة`
      });
      return next;
    });
    showToast(favorites.includes(id) ? (isEnglish ? 'Removed from favorites' : 'تمت الإزالة من المفضلة') : (isEnglish ? 'Added to favorites' : 'تمت الإضافة للمفضلة'));
  };

  const handleShareImage = async (text: string, category: string) => {
    setShareTarget({ text, category });
    setIsSharing(true);
    setTimeout(async () => {
      const element = document.getElementById('dua-share-card');
      if (element) {
        try {
          const dataUrl = await toPng(element, { quality: 0.98, pixelRatio: 2.5 });
          const link = document.createElement('a');
          link.download = `ajar-dua-${Date.now()}.png`;
          link.href = dataUrl;
          link.click();
          showToast(isEnglish ? 'Card exported successfully' : 'تم تصدير البطاقة العصرية المضيئة بنجاح');
        } catch (err) {
          console.error('Error sharing image:', err);
          showToast(isEnglish ? 'Failed to export image' : 'فشل تصدير الصورة، يرجى المحاولة لاحقاً');
        } finally {
          setIsSharing(false);
          setShareTarget(null);
        }
      }
    }, 300);
  };

  const handlePlayAudio = (text: string, id: number) => {
    if (isPlaying === id) {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsPlaying(null);
      return;
    }
    
    logActivity(profile, setProfile, {
      type: 'audio',
      target: 'دعاء',
      detail: `استماع لدعاء: ${text.substring(0, 30)}...`
    });

    setIsPlaying(id);
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const cleanText = text.replace(/[^\u0600-\u06FF\s]/g, '');
        const utterance = new SpeechSynthesisUtterance(cleanText || text);
        utterance.lang = 'ar-SA';
        utterance.rate = 0.85;
        utterance.onend = () => setIsPlaying(null);
        utterance.onerror = () => setIsPlaying(null);
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);
      } else {
        setIsPlaying(null);
      }
    } catch {
      setIsPlaying(null);
    }
  };

  const filteredCategories = useMemo(() => {
    let data = DUAS_DATA;
    if (activeFilter !== 'all' && activeFilter !== 'journal') {
      data = data.filter(cat => cat.category === activeFilter);
    }
    if (searchQuery) {
      data = data.map(cat => ({
        ...cat,
        duas: cat.duas.filter(dua => 
          dua.ARABIC_TEXT.includes(searchQuery) || 
          (dua.TRANSLATED_TEXT && dua.TRANSLATED_TEXT.includes(searchQuery))
        )
      })).filter(cat => cat.duas.length > 0 || cat.TITLE.includes(searchQuery));
    }
    if (showFavorites) {
      data = data.map(cat => ({
        ...cat,
        duas: cat.duas.filter(dua => favorites.includes(dua.ID))
      })).filter(cat => cat.duas.length > 0);
    }
    return data;
  }, [searchQuery, showFavorites, favorites, activeFilter]);

  const featuredDua = useMemo(() => {
    const cat = DUAS_DATA[0]; // Morning Azkar
    const dua = cat.duas[2]; // Sayyid al-istighfar
    return { ...dua, categoryName: cat.TITLE };
  }, []);

  const handleAddJournalDua = (e: React.FormEvent) => {
    e.preventDefault();
    if (!journalTitleInput.trim() || !journalTextInput.trim()) {
      showToast(isEnglish ? 'Please enter a title and text' : 'يرجى كتابة عنوان ونص الدعاء');
      return;
    }
    const newDua: PersonalDua = {
      id: Date.now().toString(),
      title: journalTitleInput.trim(),
      text: journalTextInput.trim(),
      timestamp: Date.now(),
    };
    setPersonalDuas(prev => [newDua, ...prev]);
    setJournalTitleInput('');
    setJournalTextInput('');
    setIsJournalFormOpen(false);
    if (navigator.vibrate) navigator.vibrate([15, 30, 45]);
    confetti({
      particleCount: 40,
      spread: 40,
      origin: { y: 0.8 },
      colors: ['#0b57d0', '#10b981', '#ffffff']
    });
    showToast(isEnglish ? 'Personal supplication saved ✨' : 'حُفظ دعاؤك الخاص في مذكرتك الإيمانية ✨');
  };

  const handleDeleteJournalDua = (id: string) => {
    setPersonalDuas(prev => prev.filter(pd => pd.id !== id));
    showToast(isEnglish ? 'Supplication deleted' : 'تم حذف الدعاء');
  };

  // Launch Category directly in Flip Cards Mode
  const launchSwiperMode = (cat: DuaCategory) => {
    setSelectedCategory(cat);
    setIsTabBarVisible(false);
    setIsSwiperMode(true);
    logActivity(profile, setProfile, {
      type: 'dua',
      target: cat.TITLE,
      detail: `بدء بطاقات تقليب: ${cat.TITLE}`
    });
  };

  return (
    <div 
      className="flex flex-col min-h-screen pb-36 pt-2 px-3.5 sm:px-6 max-w-4xl mx-auto w-full select-none bg-[#f8fafd] dark:bg-[#131314] text-[#1f1f1f] dark:text-[#e3e3e3] font-sans transition-colors relative" 
      dir={isEnglish ? 'ltr' : 'rtl'}
    >
      {/* Hidden Card Export Element */}
      {shareTarget && (
        <div className="fixed -start-[2000px] -top-[2000px] opacity-0 pointer-events-none">
          <DuaCardImage id="dua-share-card" text={shareTarget.text} category={shareTarget.category} />
        </div>
      )}

      {/* Floating Toast Notice */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.95 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-[300] bg-[#1f1f1f]/95 dark:bg-white/95 text-white dark:text-[#1f1f1f] px-4 py-2 rounded-full shadow-2xl text-xs font-bold flex items-center gap-2 border border-white/20 dark:border-black/10 backdrop-blur-md"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN VIEW CONTROLLER */}
      <AnimatePresence mode="wait">
        {/* 1. FULL IMMERSIVE FLIP CARDS SWIPER VIEW */}
        {isSwiperMode && selectedCategory ? (
          <motion.div 
            key="swiper-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[2000] bg-[#0f1117]"
          >
            <DhikrCardSwiperM3
              category={selectedCategory}
              onClose={() => {
                setIsSwiperMode(false);
                setIsTabBarVisible(true);
              }}
              onShare={handleShareImage}
              favorites={favorites}
              onToggleFavorite={toggleFavorite}
              settings={settings}
              profile={profile}
              setProfile={setProfile}
              isEnglish={isEnglish}
            />
          </motion.div>
        ) : selectedCategory ? (
          /* 2. CATEGORY FULL LIST VIEW */
          <motion.div 
            key="category-list-view"
            initial={{ opacity: 0, x: isEnglish ? 20 : -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: isEnglish ? -20 : 20 }}
            transition={M3_SPRINGS.expressiveSpatial}
            className="space-y-4 pt-1"
          >
            {/* Sticky M3 Top Bar */}
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200/60 dark:border-white/[0.04]">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setSelectedCategory(null)}
                  className="w-10 h-10 rounded-full flex items-center justify-center bg-[#f0f4f9] hover:bg-[#e4ecf7] dark:bg-[#1e1f24] dark:hover:bg-[#282a33] text-[#444746] dark:text-[#c4c7c5] transition-colors cursor-pointer active:scale-95 border border-slate-200/60 dark:border-white/[0.04] shadow-2xs"
                  aria-label="Back"
                >
                  <ArrowRight className="w-4 h-4 rtl:rotate-0 ltr:rotate-180" />
                </button>
                
                <div className="text-start">
                  <h2 className="text-lg sm:text-xl font-bold font-amiri text-[#1f1f1f] dark:text-[#e3e3e3]">
                    {getCategoryTitle(selectedCategory)}
                  </h2>
                  <p className="text-xs font-bold text-[#0b57d0] dark:text-[#a8c7fa]">
                    {formatNumber(selectedCategory.duas.length)} {isEnglish ? 'Supplications' : 'أذكار وأدعية'}
                  </p>
                </div>
              </div>

              {/* Launch Swiper / Flip Mode Button */}
              <button
                type="button"
                onClick={() => setIsSwiperMode(true)}
                className="px-3.5 py-1.5 rounded-full bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] font-bold text-xs flex items-center gap-1.5 shadow-2xs active:scale-95 transition-all cursor-pointer shrink-0"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>{isEnglish ? 'Cards' : 'بطاقات التقليب'}</span>
              </button>
            </div>

            {/* List of Dhikrs with interactive counter */}
            <div className="space-y-3 pt-1">
              {selectedCategory.duas.map((dua, i) => {
                const currentCount = duaClickCounts[dua.ID] || 0;
                const maxRepeat = dua.repeat || 1;
                const isCompleted = currentCount >= maxRepeat;
                const isFav = favorites.includes(dua.ID);

                const handleIncrement = (e: React.MouseEvent) => {
                  e.stopPropagation();
                  if ('vibrate' in navigator) navigator.vibrate(10);
                  setDuaClickCounts(prev => {
                    const nextVal = (prev[dua.ID] || 0) + 1;
                    if (nextVal === maxRepeat) {
                      if ('vibrate' in navigator) navigator.vibrate([15, 30, 45]);
                      showToast(isEnglish ? 'Completed repeating!' : 'تم إتمام عدد مرات الذكر! ✨');
                    }
                    return { ...prev, [dua.ID]: nextVal };
                  });
                };

                return (
                  <div
                    key={dua.ID}
                    className={`p-4 sm:p-5 rounded-[24px] border transition-all text-start space-y-3 ${
                      isCompleted 
                        ? 'bg-[#e8f5e9] dark:bg-[#0b2912]/30 border-[#c8e6c9] dark:border-[#1b5e20]/40' 
                        : 'bg-[#f0f4f9] dark:bg-[#1e1f24] border-slate-200/60 dark:border-white/[0.05]'
                    }`}
                  >
                    {/* Top Row: Index + Repeat + Actions */}
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-black/5 dark:bg-white/10 text-[#444746] dark:text-[#c4c7c5]">
                        #{formatNumber(i + 1)}
                      </span>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handlePlayAudio(dua.ARABIC_TEXT, dua.ID)}
                          className={`p-2 rounded-full transition-colors cursor-pointer ${
                            isPlaying === dua.ID ? 'bg-[#0b57d0] text-white' : 'text-[#747775] dark:text-[#8e918f] hover:bg-black/5 dark:hover:bg-white/5'
                          }`}
                          title="استمع للذكر"
                        >
                          {isPlaying === dua.ID ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleShareImage(dua.ARABIC_TEXT, selectedCategory.TITLE)}
                          className="p-2 rounded-full text-[#747775] dark:text-[#8e918f] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                          title="مشاركة كبطاقة"
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleFavorite(dua.ID, dua.ARABIC_TEXT)}
                          className={`p-2 rounded-full transition-colors cursor-pointer ${
                            isFav ? 'text-amber-500 bg-amber-500/15' : 'text-[#747775] dark:text-[#8e918f] hover:bg-black/5 dark:hover:bg-white/5'
                          }`}
                          title="المفضلة"
                        >
                          <Bookmark className="w-4 h-4" fill={isFav ? "currentColor" : "none"} />
                        </button>
                      </div>
                    </div>

                    {/* Arabic Text */}
                    <p className="text-base sm:text-lg font-black font-amiri text-[#1f1f1f] dark:text-[#e3e3e3] leading-loose">
                      {dua.ARABIC_TEXT}
                    </p>

                    {/* English translation if applicable */}
                    {isEnglish && dua.TRANSLATED_TEXT && (
                      <p className="text-xs text-[#444746] dark:text-[#c4c7c5] italic font-sans leading-relaxed">
                        {dua.TRANSLATED_TEXT}
                      </p>
                    )}

                    {/* Benefit / Reference */}
                    {(dua.BOTTOM_NOTE || dua.TRANSLATED_TEXT) && (
                      <div className="p-3 rounded-[16px] bg-black/[0.03] dark:bg-white/[0.04] text-[11.5px] font-medium text-[#747775] dark:text-[#8e918f] leading-relaxed">
                        💡 {dua.BOTTOM_NOTE || dua.TRANSLATED_TEXT}
                      </div>
                    )}

                    {/* Interactive Count Button */}
                    <div className="pt-2 border-t border-slate-200/50 dark:border-white/[0.04] flex items-center justify-between gap-3">
                      <span className="text-xs font-bold text-[#747775] dark:text-[#8e918f]">
                        {isEnglish ? 'Goal' : 'التكرار المطلوب'}: {formatNumber(maxRepeat)} {isEnglish ? 'times' : 'مرات'}
                      </span>

                      <button
                        type="button"
                        onClick={handleIncrement}
                        className={`h-9 px-4 rounded-full font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-2xs ${
                          isCompleted
                            ? 'bg-[#10b981] text-white'
                            : 'bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49]'
                        }`}
                      >
                        {isCompleted ? <Check className="w-4 h-4" /> : null}
                        <span>{isCompleted ? (isEnglish ? 'Done' : 'اكتمل') : `${formatNumber(currentCount)} / ${formatNumber(maxRepeat)}`}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        ) : (
          /* 3. MAIN ADHKAR & DUA HUB */
          <motion.div 
            key="main-hub"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            {/* 🌟 3.1 TOP APP BAR */}
            <header className="w-full flex items-center justify-between gap-3 pt-2 pb-1">
              <div className="flex items-center gap-3">
                {onBack && (
                  <button
                    onClick={onBack}
                    className="w-10 h-10 rounded-full flex items-center justify-center bg-[#f0f4f9] hover:bg-[#e4ecf7] dark:bg-[#1e1f24] dark:hover:bg-[#282a33] text-[#444746] dark:text-[#c4c7c5] transition-colors cursor-pointer active:scale-95 border border-slate-200/60 dark:border-white/[0.04] shadow-2xs"
                    aria-label="Back"
                  >
                    <ArrowRight className="w-4 h-4 rtl:rotate-0 ltr:rotate-180" />
                  </button>
                )}
                
                <div className="flex flex-col text-start">
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1f1f1f] dark:text-[#e3e3e3]">
                      {isEnglish ? 'Adhkar & Supplications' : 'الأذكار والأدعية النبوية'}
                    </h1>
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff]">
                      {isEnglish ? 'Hisn Al-Muslim' : 'حصن المسلم'}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[#747775] dark:text-[#8e918f] mt-0.5">
                    {isEnglish ? 'Morning, evening and prophetic supplications' : 'أذكار اليوم والليلة وجوامع الدعاء والرقية الشرعية'}
                  </p>
                </div>
              </div>

              {/* Favorites button */}
              <button
                onClick={() => {
                  if ('vibrate' in navigator) navigator.vibrate(8);
                  setShowFavorites(prev => !prev);
                }}
                className={`h-9 px-3.5 rounded-full font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-2xs border ${
                  showFavorites
                    ? 'bg-amber-500 text-black border-transparent'
                    : 'bg-[#f0f4f9] dark:bg-[#1e1f24] text-[#444746] dark:text-[#c4c7c5] border-slate-200/60 dark:border-white/[0.04]'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${showFavorites ? 'fill-current' : ''}`} />
                <span>{isEnglish ? 'Favorites' : 'المفضلة'} ({formatNumber(favorites.length)})</span>
              </button>
            </header>

            {/* 🌟 3.2 FEATURED HERO SUPPLICATION (سيد الاستغفار) */}
            <motion.div
              layout
              transition={M3_SPRINGS.expressiveSpatial}
              className="w-full rounded-[28px] p-5 sm:p-6 bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.05] shadow-2xs text-start space-y-3 relative overflow-hidden"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0b57d0] dark:text-[#a8c7fa] bg-[#c2e7ff] dark:bg-[#004a77] px-2.5 py-0.5 rounded-full inline-block">
                  {isEnglish ? 'Featured Daily Dua' : 'سيد الاستغفار وأعظم الأذكار ✨'}
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handlePlayAudio(featuredDua.ARABIC_TEXT, featuredDua.ID)}
                    className="p-1.5 rounded-full text-[#747775] dark:text-[#8e918f] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                    title="استمع"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(featuredDua.ARABIC_TEXT);
                      if ('vibrate' in navigator) navigator.vibrate(10);
                      showToast(isEnglish ? 'Dua copied' : 'تم نسخ الدعاء المبارك');
                    }}
                    className="p-1.5 rounded-full text-[#747775] dark:text-[#8e918f] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
                    title="نسخ"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <p className="text-base sm:text-lg font-black font-amiri text-[#1f1f1f] dark:text-[#e3e3e3] leading-loose">
                « {featuredDua.ARABIC_TEXT} »
              </p>

              {(featuredDua.BOTTOM_NOTE || featuredDua.TRANSLATED_TEXT) && (
                <div className="p-3 rounded-[18px] bg-black/[0.03] dark:bg-white/[0.04] text-xs font-medium text-[#747775] dark:text-[#8e918f] leading-relaxed">
                  💡 {featuredDua.BOTTOM_NOTE || featuredDua.TRANSLATED_TEXT}
                </div>
              )}
            </motion.div>

            {/* 🌟 3.3 UNIFIED SEARCH BAR */}
            <AppSearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder={isEnglish ? 'Search in adhkar, prophetic supplications...' : 'ابحث في الأذكار، الأدعية، أو الفضائل...'}
              size="sm"
              themeStyle={settings.appStyle}
            />

            {/* 🌟 3.4 FILTER CHIPS */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {[
                { id: 'all', label: isEnglish ? 'All Categories' : 'جميع الأبواب' },
                { id: 'azkar', label: isEnglish ? 'Daily Adhkar' : 'أذكار اليوم والليلة' },
                { id: 'duas', label: isEnglish ? 'Quran & Sunnah' : 'أدعية القرآن والسنة' },
                { id: 'ruqyah', label: isEnglish ? 'Ruqyah' : 'الرقية الشرعية' },
                { id: 'journal', label: isEnglish ? 'Personal Journal' : 'مذكرتي الخاصة ✍️' },
              ].map(tab => {
                const isActive = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      if ('vibrate' in navigator) navigator.vibrate(8);
                      setActiveFilter(tab.id as any);
                    }}
                    className={`h-9 px-3.5 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap active:scale-95 ${
                      isActive
                        ? 'bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] shadow-2xs'
                        : 'bg-[#f0f4f9] dark:bg-[#1e1f24] hover:bg-[#e4ecf7] dark:hover:bg-[#282a33] text-[#444746] dark:text-[#c4c7c5] border border-slate-200/60 dark:border-white/[0.04]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* 🌟 3.5 JOURNAL VIEW IF SELECTED */}
            {activeFilter === 'journal' ? (
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between gap-3 p-4 rounded-[24px] bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.05]">
                  <div className="text-start">
                    <h3 className="text-sm font-bold text-[#1f1f1f] dark:text-[#e3e3e3]">
                      {isEnglish ? 'My Personal Supplications Notebook' : 'مذكرتي ودعائي الخاص'}
                    </h3>
                    <p className="text-xs text-[#747775] dark:text-[#8e918f]">
                      {isEnglish ? 'Record your heartfelt prayers and supplications' : 'سجّل أدعيتك الخاصة ومناجاتك التي تود حفظها'}
                    </p>
                  </div>

                  <button
                    onClick={() => setIsJournalFormOpen(true)}
                    className="px-3.5 py-2 rounded-full bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] font-bold text-xs flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isEnglish ? 'Add Dua' : 'إضافة دعاء'}</span>
                  </button>
                </div>

                {personalDuas.map(pDua => (
                  <div
                    key={pDua.id}
                    className="p-4 rounded-[22px] bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.05] text-start space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-bold font-amiri text-[#0b57d0] dark:text-[#a8c7fa]">
                        {pDua.title}
                      </h4>
                      <button
                        onClick={() => handleDeleteJournalDua(pDua.id)}
                        className="p-1.5 rounded-full text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                        title="حذف"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-base font-amiri text-[#1f1f1f] dark:text-[#e3e3e3] leading-relaxed">
                      {pDua.text}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              /* 🌟 3.6 CATEGORIES GRID (M3 TONAL CARDS) */
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 pt-1">
                <AnimatePresence mode="popLayout">
                  {filteredCategories.map(cat => {
                    const style = CATEGORY_STYLES[cat.ID] || CATEGORY_STYLES[1];
                    const Icon = style.icon;

                    return (
                      <motion.div
                        key={cat.ID}
                        layout
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={M3_SPRINGS.expressiveSpatial}
                        onClick={() => setSelectedCategory(cat)}
                        className="p-4 sm:p-5 rounded-[24px] bg-[#f0f4f9] dark:bg-[#1e1f24] hover:bg-[#e4ecf7] dark:hover:bg-[#282a33] border border-slate-200/60 dark:border-white/[0.05] shadow-2xs flex flex-col justify-between transition-all cursor-pointer text-start space-y-3"
                      >
                        {/* Top: Icon + Badge */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="w-11 h-11 rounded-[16px] flex items-center justify-center bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff] shadow-2xs">
                            <Icon className="w-5 h-5" />
                          </div>

                          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-black/5 dark:bg-white/10 text-[#444746] dark:text-[#c4c7c5]">
                            {formatNumber(cat.duas.length)} {isEnglish ? 'Duas' : 'أذكار'}
                          </span>
                        </div>

                        {/* Title & Subtitle */}
                        <div>
                          <h3 className="text-base sm:text-lg font-black font-amiri text-[#1f1f1f] dark:text-[#e3e3e3]">
                            {getCategoryTitle(cat)}
                          </h3>
                          <p className="text-xs text-[#747775] dark:text-[#8e918f] font-medium mt-0.5">
                            {isEnglish ? style.subEn : style.subAr}
                          </p>
                        </div>

                        {/* Actions: Direct list & flip cards buttons */}
                        <div className="pt-2 border-t border-slate-200/50 dark:border-white/[0.04] flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              launchSwiperMode(cat);
                            }}
                            className="h-8 px-3 rounded-full bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] font-bold text-[11px] flex items-center gap-1.5 transition-all cursor-pointer active:scale-95 shadow-2xs"
                          >
                            <Layers className="w-3 h-3" />
                            <span>{isEnglish ? 'Flip Cards' : 'بطاقات التقليب'}</span>
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedCategory(cat);
                            }}
                            className="h-8 px-3 rounded-full bg-black/5 dark:bg-white/10 text-[#1f1f1f] dark:text-[#e3e3e3] font-bold text-[11px] flex items-center gap-1 transition-all cursor-pointer hover:bg-black/10 dark:hover:bg-white/15"
                          >
                            <span>{isEnglish ? 'Browse List' : 'استعراض القائمة'}</span>
                            <ArrowRight className="w-3 h-3 rtl:rotate-180" />
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 🌟 4. JOURNAL MODAL DIALOG */}
      <AnimatePresence>
        {isJournalFormOpen && (
          <div 
            className="fixed inset-0 z-[3000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            dir={isEnglish ? 'ltr' : 'rtl'}
            onClick={() => setIsJournalFormOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.94, y: 16, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.94, y: 12, opacity: 0 }}
              transition={M3_SPRINGS.expressiveSpatial}
              className="w-full max-w-md bg-[#f8fafd] dark:bg-[#1f2026] border border-slate-200/80 dark:border-white/[0.08] rounded-[28px] p-6 text-start overflow-hidden shadow-xl relative"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200/60 dark:border-white/[0.08]">
                <h3 className="text-base font-bold text-[#1f1f1f] dark:text-[#e3e3e3]">
                  {isEnglish ? 'New Personal Supplication' : 'إضافة دعاء ومناجاة خاصة'}
                </h3>
                <button
                  onClick={() => setIsJournalFormOpen(false)}
                  className="w-8 h-8 rounded-full bg-black/5 hover:bg-black/10 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] text-[#444746] dark:text-[#c4c7c5] flex items-center justify-center cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>

              <form onSubmit={handleAddJournalDua} className="space-y-3">
                <div>
                  <label className="text-xs font-bold text-[#444746] dark:text-[#c4c7c5] mb-1 block">
                    {isEnglish ? 'Title / Occasion' : 'عنوان الدعاء أو المناسبة'}
                  </label>
                  <input
                    type="text"
                    value={journalTitleInput}
                    onChange={(e) => setJournalTitleInput(e.target.value)}
                    placeholder={isEnglish ? 'e.g., Prayer for family or success' : 'مثال: دعاء التوفيق، دعاء للأهل...'}
                    className="w-full px-4 py-2.5 rounded-[16px] bg-[#f0f4f9] dark:bg-[#282a33] border border-slate-200/60 dark:border-white/[0.06] text-xs font-medium text-[#1f1f1f] dark:text-[#e3e3e3] focus:outline-none focus:border-[#0b57d0]"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-[#444746] dark:text-[#c4c7c5] mb-1 block">
                    {isEnglish ? 'Supplication Text' : 'نص الدعاء'}
                  </label>
                  <textarea
                    rows={4}
                    value={journalTextInput}
                    onChange={(e) => setJournalTextInput(e.target.value)}
                    placeholder={isEnglish ? 'Write your personal dua here...' : 'اكتب نص الدعاء والمناجاة هنا...'}
                    className="w-full px-4 py-2.5 rounded-[16px] bg-[#f0f4f9] dark:bg-[#282a33] border border-slate-200/60 dark:border-white/[0.06] text-xs font-amiri text-base text-[#1f1f1f] dark:text-[#e3e3e3] focus:outline-none focus:border-[#0b57d0]"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsJournalFormOpen(false)}
                    className="px-4 py-2 rounded-full text-xs font-bold text-[#444746] dark:text-[#c4c7c5] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer"
                  >
                    {isEnglish ? 'Cancel' : 'إلغاء'}
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-full bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] text-xs font-bold shadow-2xs cursor-pointer active:scale-95"
                  >
                    {isEnglish ? 'Save Dua' : 'حفظ الدعاء'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default DuaTab;
