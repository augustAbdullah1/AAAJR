import React, { useState, useMemo, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import type { Settings, Profile, Tab } from '../../types';
import { 
  BookOpen, 
  Heart, 
  Compass, 
  Headphones, 
  Sparkles, 
  BookMarked, 
  Radio, 
  Calendar, 
  Award, 
  Search, 
  Star, 
  Layers, 
  HelpCircle, 
  ChevronLeft, 
  ChevronRight,
  X, 
  Gift, 
  Copy, 
  Check, 
  ShieldCheck, 
  ShieldAlert, 
  ArrowUpRight, 
  ArrowRight, 
  Bookmark, 
  Flame, 
  Clock, 
  Share2,
  Activity,
  User,
  Users,
  Feather,
  RefreshCw,
  ArrowDown,
  CheckCircle2
} from 'lucide-react';
import CardShareModal, { CardShareData } from '../share/CardShareModal';
import { toArabicNumerals } from '../../translations';
import { triggerHaptic } from '../../utils/haptics';
import { M3_SPRINGS } from '../../utils/m3Motion';
import { 
  HijabWomanIcon, 
  MuslimManIcon, 
  NobleQuranIcon, 
  MisbahaTasbihIcon, 
  KaabaIcon, 
  HisnMuslimIcon, 
  CreedShieldAlertIcon, 
  MosqueMinaretIcon, 
  PropheticSunnahIcon,
  GoodDeedIcon
} from '../icons/IslamicIcons';
import { M3ExpressiveIcon, M3ShapeKey } from '../ui/m3/M3ExpressiveIcon';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { NearbyMosquesModal } from '../modals/NearbyMosquesModal';
import { AppSearchBar } from '../ui/AppSearchBar';

interface SectionsTabProps {
  onBack?: () => void;
  settings: Settings;
  setSettings?: React.Dispatch<React.SetStateAction<Settings>>;
  profile?: Profile;
  setProfile?: React.Dispatch<React.SetStateAction<Profile>>;
  onNavigate: (tab: Tab) => void;
  onOpenView?: (view: string) => void;
}

type CategoryType = 'all' | 'worship' | 'knowledge' | 'audio' | 'tools' | 'favorites';

export interface SectionItem {
  id: string;
  title: string;
  titleEn: string;
  subtitle: string;
  subtitleEn: string;
  description: string;
  descriptionEn: string;
  icon: any;
  category: 'worship' | 'knowledge' | 'audio' | 'tools';
  isTab?: boolean;
  isView?: boolean;
  isHub?: boolean;
  isAction?: string;
  badge: string;
  badgeEn: string;
  isPopular?: boolean;
  isFeatured?: boolean;
  bentoSpan?: 'hero' | 'wide' | 'standard';
  m3Shape?: M3ShapeKey;
  subItemsCount?: number;
  keywords?: string[];
  m3IconBgLightHex?: string;
  m3IconColorLightHex?: string;
  m3TonalLight: string;
  m3TonalDark: string;
  m3IconBgLight: string;
  m3IconBgDark: string;
  m3IconColorLight: string;
  m3IconColorDark: string;
  m3BadgeBg: string;
  m3BadgeText: string;
}

// ----------------- SUB-COMPONENTS: M3 QUICK ACTION DIALOGS -----------------

// 1. آية وتدبر (Daily Ayah & Reflection Modal)
const RandomAyahModal: React.FC<{ 
  isOpen: boolean; 
  onClose: () => void; 
  onNavigateMushaf?: () => void;
  isEnglish: boolean;
}> = ({ isOpen, onClose, onNavigateMushaf, isEnglish }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const ayahs = [
    { text: "وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ", surah: "سورة البقرة", ayah: "١٨٦", benefit: "أعظم بشارة بقرب الله من عباده وسماعه لنجواهم وإجابته لدعائهم في كل وقت وحين." },
    { text: "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ", surah: "سورة الرعد", ayah: "٢٨", benefit: "شفاء الصدور وسكينة النفوس لا تكون إلا في المداومة على ذكر الله واستحضار عظمته." },
    { text: "وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ", surah: "سورة الطلاق", ayah: "٢-٣", benefit: "التقوى مفتاح الفرج وباب الرزق الذي لا ينقطع عند اشتداد الكروب." },
    { text: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا • إِنَّ مَعَ الْعُسْرِ يُسْرًا", surah: "سورة الشرح", ayah: "٥-٦", benefit: "لن يغلب عسر يسرين، والبشارة بالفرج ملازمة لكل ضيق وابتلاء." },
    { text: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ", surah: "سورة البقرة", ayah: "٢٠١", benefit: "أجمع دعاء يجمع خيري الدنيا والآخرة والوقاية من النار." }
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [isCardShareOpen, setIsCardShareOpen] = useState(false);
  const current = ayahs[currentIndex];

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % ayahs.length);
    if ('vibrate' in navigator) navigator.vibrate(10);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(`« ${current.text} » [${current.surah}: ${current.ayah}]`);
    setCopied(true);
    if ('vibrate' in navigator) navigator.vibrate(12);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen || !mounted) return null;

  return createPortal(
    <AnimatePresence>
      <div 
        className="fixed inset-0 z-[3200] flex items-center justify-center p-4 bg-black/65 dark:bg-black/75 backdrop-blur-md overflow-hidden pointer-events-auto select-none" 
        dir={isEnglish ? 'ltr' : 'rtl'} 
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 12 }}
          transition={M3_SPRINGS.expressiveSpatial}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md rounded-[28px] p-5 sm:p-6 bg-[#f8fafd] dark:bg-[#181a20] border border-slate-200/80 dark:border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.5)] text-[#1f1f1f] dark:text-[#e3e3e3] relative text-start overflow-hidden max-h-[88vh] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-slate-200/60 dark:border-white/[0.08] shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#0b57d0]/10 dark:bg-[#a8c7fa]/15 text-[#0b57d0] dark:text-[#a8c7fa] flex items-center justify-center shadow-2xs">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold leading-tight text-[#1f1f1f] dark:text-[#e3e3e3]">
                  {isEnglish ? 'Ayah & Reflection' : 'آية وتدبر'}
                </h3>
                <span className="text-xs text-[#0b57d0] dark:text-[#a8c7fa] font-bold">
                  {current.surah} • {isEnglish ? `Ayah ${current.ayah}` : `الآية ${current.ayah}`}
                </span>
              </div>
            </div>
            
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/5 text-[#444746] dark:text-[#c4c7c5] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="overflow-y-auto custom-scroll flex-1 pr-0.5">
            {/* Ayah Content */}
            <div className="p-4 rounded-[20px] bg-[#e8f0fe]/60 dark:bg-[#004a77]/20 border border-[#d3e3fd]/60 dark:border-[#004a77]/40 mb-3 text-center">
              <p className="text-lg sm:text-xl font-bold leading-loose text-[#041e49] dark:text-[#d3e3fd] font-serif">
                « {current.text} »
              </p>
            </div>

            {/* Reflection Benefit */}
            <div className="p-3.5 rounded-[16px] bg-[#f0f4f9] dark:bg-[#21252d] text-xs leading-relaxed text-[#444746] dark:text-[#c4c7c5] mb-4">
              <span className="font-bold text-[#0b57d0] dark:text-[#a8c7fa] block mb-1">
                {isEnglish ? 'Reflection & Meaning:' : '💡 ومضة تدبرية:'}
              </span>
              {current.benefit}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 pt-2 border-t border-slate-200/60 dark:border-white/[0.08] shrink-0">
            <button
              onClick={handleNext}
              className="flex-1 h-11 rounded-full bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] font-bold text-xs flex items-center justify-center gap-2 shadow-sm active:scale-98 transition-all cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{isEnglish ? 'Next Ayah' : 'آية أخرى'}</span>
            </button>

            {onNavigateMushaf && (
              <button
                onClick={onNavigateMushaf}
                className="h-11 px-3.5 rounded-full bg-[#f0f4f9] dark:bg-[#21252d] text-[#1f1f1f] dark:text-[#e3e3e3] border border-slate-200/60 dark:border-white/[0.08] hover:bg-[#e8edf5] dark:hover:bg-[#2a2f3a] flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                title={isEnglish ? 'Open Mushaf' : 'فتح في المصحف'}
              >
                <BookOpen className="w-4 h-4 text-[#0b57d0] dark:text-[#a8c7fa]" />
                <span className="text-xs font-bold hidden sm:inline">{isEnglish ? 'Mushaf' : 'المصحف'}</span>
              </button>
            )}

            <button
              onClick={() => setIsCardShareOpen(true)}
              className="h-11 px-3.5 rounded-full bg-[#f0f4f9] dark:bg-[#21252d] text-[#1f1f1f] dark:text-[#e3e3e3] border border-slate-200/60 dark:border-white/[0.08] hover:bg-[#e8edf5] dark:hover:bg-[#2a2f3a] flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
              title={isEnglish ? 'Share as Islamic Card' : 'مشاركة كبطاقة إسلامية مصممة'}
            >
              <Share2 className="w-4 h-4 text-[#0b57d0] dark:text-[#a8c7fa]" />
              <span className="text-xs font-bold hidden sm:inline">{isEnglish ? 'Share Card' : 'مشاركة'}</span>
            </button>

            <button
              onClick={handleCopy}
              className="h-11 px-3.5 rounded-full bg-[#f0f4f9] dark:bg-[#21252d] text-[#1f1f1f] dark:text-[#e3e3e3] border border-slate-200/60 dark:border-white/[0.08] hover:bg-[#e8edf5] dark:hover:bg-[#2a2f3a] flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
              title={isEnglish ? 'Copy Ayah' : 'نسخ الآية'}
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </motion.div>
      </div>

      <CardShareModal
        isOpen={isCardShareOpen}
        onClose={() => setIsCardShareOpen(false)}
        isEnglish={isEnglish}
        data={{
          type: 'ayah',
          title: `${current.surah} - الآية ${current.ayah}`,
          content: current.text,
          translation: current.benefit,
          source: 'القرآن الكريم',
        }}
      />
    </AnimatePresence>,
    document.body
  );
};

// 2. دعاء مستجاب (Daily Dua Modal)
const RandomDuaModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  isEnglish: boolean;
}> = ({ isOpen, onClose, isEnglish }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const duas = [
    { text: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ", source: "سنن أبي داود • صحيح", virtue: "دعاء جامع لخيري الدنيا والآخرة والوقاية من كل مكروه." },
    { text: "يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ", source: "جامع الترمذي • صحيح", virtue: "كان النبي ﷺ يكثر من هذا الدعاء طلباً للثبات على الهدى." },
    { text: "اللَّهُمَّ اغْفِرْ لِي، وَارْحَمْنِي، وَاهْدِنِي، وَعَافِنِي، وَارْزُقْنِي", source: "صحيح مسلم", virtue: "يجمع لك المغفرة والرحمة والهداية والعافية والرزق." }
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [isCardShareOpen, setIsCardShareOpen] = useState(false);
  const current = duas[currentIndex];

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % duas.length);
    if ('vibrate' in navigator) navigator.vibrate(10);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(`« ${current.text} » [${current.source}]`);
    setCopied(true);
    if ('vibrate' in navigator) navigator.vibrate(12);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen || !mounted) return null;

  return createPortal(
    <AnimatePresence>
      <div 
        className="fixed inset-0 z-[3200] flex items-center justify-center p-4 bg-black/65 dark:bg-black/75 backdrop-blur-md overflow-hidden pointer-events-auto select-none" 
        dir={isEnglish ? 'ltr' : 'rtl'} 
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 12 }}
          transition={M3_SPRINGS.expressiveSpatial}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md rounded-[28px] p-5 sm:p-6 bg-[#f8fafd] dark:bg-[#181a20] border border-slate-200/80 dark:border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.5)] text-[#1f1f1f] dark:text-[#e3e3e3] relative text-start overflow-hidden max-h-[88vh] flex flex-col"
        >
          <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-slate-200/60 dark:border-white/[0.08] shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-500/10 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center shadow-2xs">
                <Heart className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold leading-tight text-[#1f1f1f] dark:text-[#e3e3e3]">
                  {isEnglish ? 'Answered Dua' : 'دعاء مستجاب'}
                </h3>
                <span className="text-xs text-[#b3261e] dark:text-[#ffd8e4] font-bold">
                  {current.source}
                </span>
              </div>
            </div>
            
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/5 text-[#444746] dark:text-[#c4c7c5] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="overflow-y-auto custom-scroll flex-1 pr-0.5">
            <div className="p-4 rounded-[20px] bg-[#fce8e6]/60 dark:bg-[#8c1d18]/20 border border-[#ffd8e4]/60 dark:border-[#8c1d18]/40 mb-3 text-center">
              <p className="text-lg sm:text-xl font-bold leading-loose text-[#31111d] dark:text-[#ffd8e4] font-serif">
                « {current.text} »
              </p>
            </div>

            <div className="p-3.5 rounded-[16px] bg-[#f0f4f9] dark:bg-[#21252d] text-xs leading-relaxed text-[#444746] dark:text-[#c4c7c5] mb-4">
              <span className="font-bold text-[#b3261e] dark:text-[#ffd8e4] block mb-1">
                {isEnglish ? 'Virtue & Merit:' : '✨ الفضل النبوي:'}
              </span>
              {current.virtue}
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2 border-t border-slate-200/60 dark:border-white/[0.08] shrink-0">
            <button
              onClick={handleNext}
              className="flex-1 h-11 rounded-full bg-[#b3261e] dark:bg-[#f2b8b5] text-white dark:text-[#601410] font-bold text-xs flex items-center justify-center gap-2 shadow-sm active:scale-98 transition-all cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{isEnglish ? 'Next Dua' : 'دعاء آخر'}</span>
            </button>

            <button
              onClick={() => setIsCardShareOpen(true)}
              className="h-11 px-3.5 rounded-full bg-[#f0f4f9] dark:bg-[#21252d] text-[#1f1f1f] dark:text-[#e3e3e3] border border-slate-200/60 dark:border-white/[0.08] hover:bg-[#e8edf5] dark:hover:bg-[#2a2f3a] flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
              title={isEnglish ? 'Share as Islamic Card' : 'مشاركة كبطاقة إسلامية مصممة'}
            >
              <Share2 className="w-4 h-4 text-[#b3261e] dark:text-[#ffd8e4]" />
              <span className="text-xs font-bold hidden sm:inline">{isEnglish ? 'Share Card' : 'مشاركة'}</span>
            </button>

            <button
              onClick={handleCopy}
              className="h-11 px-3.5 rounded-full bg-[#f0f4f9] dark:bg-[#21252d] text-[#1f1f1f] dark:text-[#e3e3e3] border border-slate-200/60 dark:border-white/[0.08] hover:bg-[#e8edf5] dark:hover:bg-[#2a2f3a] flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
              title={isEnglish ? 'Copy Dua' : 'نسخ الدعاء'}
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </motion.div>
      </div>

      <CardShareModal
        isOpen={isCardShareOpen}
        onClose={() => setIsCardShareOpen(false)}
        isEnglish={isEnglish}
        data={{
          type: 'dua',
          title: isEnglish ? 'Prophetic Dua' : 'دعاء نبوي مأثور',
          content: current.text,
          translation: current.virtue,
          source: current.source,
        }}
      />
    </AnimatePresence>,
    document.body
  );
};

// 3. باب خير (Daily Good Deed Modal)
const RandomDeedModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  isEnglish: boolean;
}> = ({ isOpen, onClose, isEnglish }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  const deeds = [
    { title: "إفشاء السلام والابتسامة", text: "تبسمك في وجه أخيك لك صدقة، وإفشاء السلام يزرع المحبة بين المؤمنين.", reward: "أجر صدقة ومغفرة للذنوب ومحبة بين القلوب." },
    { title: "سقيا الماء وإماطة الأذى", text: "إماطة الأذى عن الطريق صدقة، وأفضل الصدقة سقي الماء في شدة الحر.", reward: "شكر الله لصاحبها وغفرانه لذنوبه." },
    { title: "صلة الرحم والاطمئنان على قريب", text: "من أحب أن يبسط له في رزقه وينسأ له في أثره فليصل رحمه.", reward: "بركة في الرزق وطول في العمر بالخير." }
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isCardShareOpen, setIsCardShareOpen] = useState(false);
  const current = deeds[currentIndex];

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % deeds.length);
    if ('vibrate' in navigator) navigator.vibrate(10);
  };

  if (!isOpen || !mounted) return null;

  return createPortal(
    <AnimatePresence>
      <div 
        className="fixed inset-0 z-[3200] flex items-center justify-center p-4 bg-black/65 dark:bg-black/75 backdrop-blur-md overflow-hidden pointer-events-auto select-none" 
        dir={isEnglish ? 'ltr' : 'rtl'} 
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 12 }}
          transition={M3_SPRINGS.expressiveSpatial}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md rounded-[28px] p-5 sm:p-6 bg-[#f8fafd] dark:bg-[#181a20] border border-slate-200/80 dark:border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.5)] text-[#1f1f1f] dark:text-[#e3e3e3] relative text-start overflow-hidden max-h-[88vh] flex flex-col"
        >
          <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-slate-200/60 dark:border-white/[0.08] shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-2xs">
                <Gift className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold leading-tight text-[#1f1f1f] dark:text-[#e3e3e3]">
                  {isEnglish ? 'Daily Good Deed' : 'باب خير وأجر'}
                </h3>
                <span className="text-xs text-[#137333] dark:text-[#c4eed0] font-bold">
                  {current.title}
                </span>
              </div>
            </div>
            
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/5 text-[#444746] dark:text-[#c4c7c5] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="overflow-y-auto custom-scroll flex-1 pr-0.5">
            <div className="p-4 rounded-[20px] bg-[#e6f4ea]/60 dark:bg-[#0f5132]/20 border border-[#c4eed0]/60 dark:border-[#0f5132]/40 mb-3 text-center">
              <p className="text-base sm:text-lg font-bold leading-relaxed text-[#00210e] dark:text-[#c4eed0]">
                {current.text}
              </p>
            </div>

            <div className="p-3.5 rounded-[16px] bg-[#f0f4f9] dark:bg-[#21252d] text-xs leading-relaxed text-[#444746] dark:text-[#c4c7c5] mb-4">
              <span className="font-bold text-[#137333] dark:text-[#c4eed0] block mb-1">
                {isEnglish ? 'Spiritual Reward:' : '🌿 أثر العمل الصالح:'}
              </span>
              {current.reward}
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2 border-t border-slate-200/60 dark:border-white/[0.08] shrink-0">
            <button
              onClick={handleNext}
              className="flex-1 h-11 rounded-full bg-[#137333] dark:bg-[#a8dab5] text-white dark:text-[#003919] font-bold text-xs flex items-center justify-center gap-2 shadow-sm active:scale-98 transition-all cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{isEnglish ? 'Next Deed' : 'باب خير آخر'}</span>
            </button>

            <button
              onClick={() => setIsCardShareOpen(true)}
              className="h-11 px-4 rounded-full bg-[#f0f4f9] dark:bg-[#21252d] text-[#1f1f1f] dark:text-[#e3e3e3] border border-slate-200/60 dark:border-white/[0.08] hover:bg-[#e8edf5] dark:hover:bg-[#2a2f3a] flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
              title={isEnglish ? 'Share as Islamic Card' : 'مشاركة كبطاقة إسلامية مصممة'}
            >
              <Share2 className="w-4 h-4 text-[#137333] dark:text-[#c4eed0]" />
              <span className="text-xs font-bold hidden sm:inline">{isEnglish ? 'Share Card' : 'مشاركة'}</span>
            </button>
          </div>
        </motion.div>
      </div>

      <CardShareModal
        isOpen={isCardShareOpen}
        onClose={() => setIsCardShareOpen(false)}
        isEnglish={isEnglish}
        data={{
          type: 'good_deed',
          title: current.title,
          content: current.text,
          translation: current.reward,
          source: isEnglish ? 'Prophetic Virtue' : 'الفضل النبوي الشريف',
        }}
      />
    </AnimatePresence>,
    document.body
  );
};

// ----------------- 4 UNIFIED HUB POPUP MODALS -----------------

// 1. نافذة التتبع (Tracker Hub Modal)
const TrackerHubModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSelectOption: (viewId: string) => void;
  isEnglish: boolean;
}> = ({ isOpen, onClose, onSelectOption, isEnglish }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  if (!isOpen || !mounted) return null;

  const options = [
    {
      id: 'adhkar_tracker',
      title: 'تتبع الأذكار',
      titleEn: 'Adhkar Tracker',
      subtitle: 'سجل الأوراد اليومية (الصباح، المساء، النوم) وسلاسل الاستمرار والإنجاز',
      subtitleEn: 'Daily morning, evening, and bedtime adhkar streak tracker',
      icon: HisnMuslimIcon,
      badge: 'حصن المسلم',
      color: 'rose',
      bgLight: 'bg-[#fce8e6] hover:bg-[#fbd3d0]',
      bgDark: 'dark:bg-[#8c1d18]/30 dark:hover:bg-[#8c1d18]/45',
      borderLight: 'border-[#ffd8e4]',
      borderDark: 'dark:border-[#8c1d18]',
      accentColor: 'text-[#b3261e] dark:text-[#ffd8e4]',
      iconBadgeBg: 'bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-300'
    },
  ];

  return createPortal(
    <AnimatePresence>
      <div 
        className="fixed inset-0 z-[3200] flex items-center justify-center p-4 bg-black/65 dark:bg-black/75 backdrop-blur-md overflow-hidden pointer-events-auto select-none" 
        dir={isEnglish ? 'ltr' : 'rtl'} 
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 12 }}
          transition={M3_SPRINGS.expressiveSpatial}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md rounded-[28px] p-5 sm:p-6 bg-[#f8fafd] dark:bg-[#181a20] border border-slate-200/80 dark:border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.5)] text-[#1f1f1f] dark:text-[#e3e3e3] relative text-start overflow-hidden max-h-[88vh] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3.5 mb-3.5 border-b border-slate-200/60 dark:border-white/[0.08] shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-2xs">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#1f1f1f] dark:text-[#e3e3e3]">
                  {isEnglish ? 'Tracking Hub' : 'سجل التتبع والالتزام'}
                </h3>
                <p className="text-xs text-[#747775] dark:text-[#8e918f]">
                  {isEnglish ? 'Choose what you want to track today' : 'اختر السجل الذي تريد متابعته الآن'}
                </p>
              </div>
            </div>
            
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/5 text-[#444746] dark:text-[#c4c7c5] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Options Grid */}
          <div className="flex flex-col gap-2.5 overflow-y-auto custom-scroll flex-1 pr-0.5">
            {options.map((opt) => {
              const Icon = opt.icon;
              return (
                <motion.button
                  key={opt.id}
                  whileHover={{ scale: 1.015, y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    if ('vibrate' in navigator) navigator.vibrate(10);
                    onClose();
                    onSelectOption(opt.id);
                  }}
                  className={`w-full p-4 rounded-2xl border text-start transition-all cursor-pointer flex items-start gap-3.5 shadow-2xs hover:shadow-sm ${opt.bgLight} ${opt.bgDark} ${opt.borderLight} ${opt.borderDark}`}
                >
                  <div className={`w-11 h-11 rounded-2xl ${opt.iconBadgeBg} flex items-center justify-center shadow-2xs shrink-0 mt-0.5`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-[#1f1f1f] dark:text-[#e3e3e3]">
                        {isEnglish ? opt.titleEn : opt.title}
                      </h4>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${opt.accentColor} bg-white/70 dark:bg-black/40 border border-current/20`}>
                        {opt.badge}
                      </span>
                    </div>
                    <p className="text-xs text-[#444746] dark:text-[#c4c7c5] mt-1 leading-relaxed">
                      {isEnglish ? opt.subtitleEn : opt.subtitle}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
};

// 2. نافذة الفرائض والأحكام (Obligations & Rulings Hub Modal)
const ObligationsHubModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSelectOption: (viewId: string) => void;
  isEnglish: boolean;
}> = ({ isOpen, onClose, onSelectOption, isEnglish }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  if (!isOpen || !mounted) return null;

  const options = [
    {
      id: 'men_obligations',
      title: 'فرائض وأحكام الرجل',
      titleEn: 'Obligations for Men',
      subtitle: 'صلاة الجماعة، الجمعة، القوامة، والإنفاق على الأهل',
      icon: MuslimManIcon,
      badge: 'واجبات الرجل',
      bgLight: 'bg-[#e0f2fe] hover:bg-[#cbeafe]',
      bgDark: 'dark:bg-[#0369a1]/25 dark:hover:bg-[#0369a1]/40',
      borderLight: 'border-[#bae6fd]',
      borderDark: 'dark:border-[#0284c7]/40',
      badgeColor: 'text-[#0369a1] dark:text-[#e0f2fe]',
      iconBadgeBg: 'bg-sky-100 text-sky-800 dark:bg-sky-900/60 dark:text-sky-300'
    },
    {
      id: 'women_obligations',
      title: 'فرائض وأحكام المرأة',
      titleEn: 'Obligations for Women',
      subtitle: 'الحجاب الشرعي، أحكام الطهارة، حق الزوج، والعفاف',
      icon: HijabWomanIcon,
      badge: 'واجبات المرأة',
      bgLight: 'bg-[#ffe4e6] hover:bg-[#fed1d6]',
      bgDark: 'dark:bg-[#be123c]/25 dark:hover:bg-[#be123c]/40',
      borderLight: 'border-[#fecdd3]',
      borderDark: 'dark:border-[#e11d48]/40',
      badgeColor: 'text-[#be123c] dark:text-[#ffe4e6]',
      iconBadgeBg: 'bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-300'
    },
    {
      id: 'obligations',
      title: 'الفرائض المشتركة',
      titleEn: 'Shared Islamic Duties',
      subtitle: 'أركان الإسلام، الصلاة في وقتها، الزكاة، وبر الوالدين',
      icon: ShieldCheck,
      badge: 'أركان وفرائض',
      bgLight: 'bg-[#e6f4ea] hover:bg-[#d5edd9]',
      bgDark: 'dark:bg-[#0f5132]/25 dark:hover:bg-[#0f5132]/40',
      borderLight: 'border-[#c4eed0]',
      borderDark: 'dark:border-[#137333]/40',
      badgeColor: 'text-[#137333] dark:text-[#c4eed0]',
      iconBadgeBg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300'
    },
    {
      id: 'creed_warnings',
      title: 'تحذيرات عقائدية',
      titleEn: 'Creed Safeguards',
      subtitle: 'صيانة التوحيد، نواقض الإسلام، والتحذير من الشركيات والبدع',
      icon: CreedShieldAlertIcon,
      badge: 'حصن العقيدة',
      bgLight: 'bg-[#fff3e0] hover:bg-[#ffe6cc]',
      bgDark: 'dark:bg-[#e65100]/20 dark:hover:bg-[#e65100]/35',
      borderLight: 'border-[#ffe0b2]',
      borderDark: 'dark:border-[#ef6c00]/40',
      badgeColor: 'text-[#e65100] dark:text-[#ffe0b2]',
      iconBadgeBg: 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300'
    },
  ];

  return createPortal(
    <AnimatePresence>
      <div 
        className="fixed inset-0 z-[3200] flex items-center justify-center p-4 bg-black/65 dark:bg-black/75 backdrop-blur-md overflow-hidden pointer-events-auto select-none" 
        dir={isEnglish ? 'ltr' : 'rtl'} 
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 12 }}
          transition={M3_SPRINGS.expressiveSpatial}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-lg rounded-[28px] p-5 sm:p-6 bg-[#f8fafd] dark:bg-[#181a20] border border-slate-200/80 dark:border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.5)] text-[#1f1f1f] dark:text-[#e3e3e3] relative text-start overflow-hidden max-h-[88vh] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3.5 mb-3 border-b border-slate-200/60 dark:border-white/[0.08] shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shadow-2xs">
                <CreedShieldAlertIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#1f1f1f] dark:text-[#e3e3e3]">
                  {isEnglish ? 'Obligations & Rulings' : 'الفرائض والأحكام الشرعية'}
                </h3>
                <p className="text-xs text-[#747775] dark:text-[#8e918f]">
                  {isEnglish ? 'Guides for men, women, shared duties & creed' : 'أحكام الرجل والمرأة والفرائض العامة وصيانة العقيدة'}
                </p>
              </div>
            </div>
            
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/5 text-[#444746] dark:text-[#c4c7c5] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Options List */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 overflow-y-auto custom-scroll p-0.5 flex-1">
            {options.map((opt) => {
              const Icon = opt.icon;
              return (
                <motion.button
                  key={opt.id}
                  whileHover={{ scale: 1.015, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    if ('vibrate' in navigator) navigator.vibrate(10);
                    onClose();
                    onSelectOption(opt.id);
                  }}
                  className={`p-3.5 rounded-2xl border text-start transition-all cursor-pointer flex flex-col gap-2.5 shadow-2xs hover:shadow-sm ${opt.bgLight} ${opt.bgDark} ${opt.borderLight} ${opt.borderDark}`}
                >
                  <div className="flex items-center justify-between w-full">
                    <div className={`w-9 h-9 rounded-xl ${opt.iconBadgeBg} flex items-center justify-center shadow-2xs`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${opt.badgeColor} bg-white/70 dark:bg-black/40 border border-current/20`}>
                      {opt.badge}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#1f1f1f] dark:text-[#e3e3e3]">
                      {isEnglish ? opt.titleEn : opt.title}
                    </h4>
                    <p className="text-[11px] text-[#444746] dark:text-[#c4c7c5] mt-0.5 leading-relaxed line-clamp-2">
                      {opt.subtitle}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
};

// 3. نافذة القرآن الكريم وعلومه (Quran & Media Hub Modal)
const QuranHubModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onNavigateTab: (tab: Tab) => void;
  onOpenView: (viewId: string) => void;
  onOpenAyahModal: () => void;
  isEnglish: boolean;
}> = ({ isOpen, onClose, onNavigateTab, onOpenView, onOpenAyahModal, isEnglish }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  if (!isOpen || !mounted) return null;

  const options = [
    {
      id: 'quran_tab',
      title: 'المصحف الشريف',
      titleEn: 'Holy Quran',
      subtitle: 'قراءة وتلاوة السور بالرسم العثماني وعلامات الوقف والترتيل',
      icon: NobleQuranIcon,
      badge: 'المصحف',
      type: 'tab',
      target: 'quran',
      color: 'bg-[#e8f0fe] hover:bg-[#d6e6fe] dark:bg-[#004a77]/30 dark:hover:bg-[#004a77]/45 border-[#d3e3fd] dark:border-[#004a77]/50 text-[#0b57d0] dark:text-[#a8c7fa]',
      iconBadgeBg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300'
    },
    {
      id: 'audio_tab',
      title: 'صوتيات القرآن والتلاوات',
      titleEn: 'Quran Recitations',
      subtitle: 'مشغل تلاوات خاشعة لكبار القراء مع خيارات التحميل والاستماع',
      icon: Headphones,
      badge: 'مشغل التلاوات',
      type: 'tab',
      target: 'audio',
      color: 'bg-[#e0f7fa] hover:bg-[#ccefef] dark:bg-[#006064]/30 dark:hover:bg-[#006064]/45 border-[#b2ebf2] dark:border-[#00838f]/50 text-[#00838f] dark:text-[#e0f7fa]',
      iconBadgeBg: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/60 dark:text-cyan-300'
    },
    {
      id: 'radio_view',
      title: 'إذاعات القرآن الكريم',
      titleEn: 'Live Quran Radios',
      subtitle: 'بث مباشر لمحطات إذاعة القرآن من القاهرة ومكة والمدينة 24/7',
      icon: Radio,
      badge: 'بث مباشر',
      type: 'view',
      target: 'radio',
      color: 'bg-[#fce4ec] hover:bg-[#fbd0df] dark:bg-[#880e4f]/30 dark:hover:bg-[#880e4f]/45 border-[#f8bbd0] dark:border-[#c2185b]/50 text-[#d81b60] dark:text-[#fce4ec]',
      iconBadgeBg: 'bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-300'
    },
    {
      id: 'ayah_reflection',
      title: 'آية بآية وتدبر',
      titleEn: 'Ayah & Reflection',
      subtitle: 'تلاوة متأنية واستخراج اللطائف والفوائد الإيمانية آية بعد آية',
      icon: BookOpen,
      badge: 'تدبر يومي',
      type: 'modal',
      target: 'ayah_modal',
      color: 'bg-[#fff8e1] hover:bg-[#ffefc2] dark:bg-[#ff6f00]/25 dark:hover:bg-[#ff6f00]/40 border-[#ffecb3] dark:border-[#ff8f00]/40 text-[#ff8f00] dark:text-[#fff8e1]',
      iconBadgeBg: 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300'
    },
    {
      id: 'tafsir_view',
      title: 'تفسير القرآن الكريم',
      titleEn: 'Quranic Tafsir',
      subtitle: 'تفسير ابن كثير والسعدي والميسر لشرح معاني الآيات وأسباب النزول',
      icon: Layers,
      badge: 'معاني الآيات',
      type: 'view',
      target: 'tafsir',
      color: 'bg-[#f3e5f5] hover:bg-[#edd4f2] dark:bg-[#4a148c]/25 dark:hover:bg-[#4a148c]/40 border-[#e1bee7] dark:border-[#7b1fa2]/40 text-[#8e24aa] dark:text-[#f3e5f5]',
      iconBadgeBg: 'bg-purple-100 text-purple-800 dark:bg-purple-900/60 dark:text-purple-300'
    },
  ];

  return createPortal(
    <AnimatePresence>
      <div 
        className="fixed inset-0 z-[3200] flex items-center justify-center p-4 bg-black/65 dark:bg-black/75 backdrop-blur-md overflow-hidden pointer-events-auto select-none" 
        dir={isEnglish ? 'ltr' : 'rtl'} 
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 12 }}
          transition={M3_SPRINGS.expressiveSpatial}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-lg rounded-[28px] p-5 sm:p-6 bg-[#f8fafd] dark:bg-[#181a20] border border-slate-200/80 dark:border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.5)] text-[#1f1f1f] dark:text-[#e3e3e3] relative text-start overflow-hidden max-h-[88vh] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3.5 mb-3 border-b border-slate-200/60 dark:border-white/[0.08] shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#0b57d0]/10 dark:bg-[#a8c7fa]/15 text-[#0b57d0] dark:text-[#a8c7fa] flex items-center justify-center shadow-2xs">
                <NobleQuranIcon className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#1f1f1f] dark:text-[#e3e3e3]">
                  {isEnglish ? 'Holy Quran & Recitations' : 'القرآن الكريم وعلومه'}
                </h3>
                <p className="text-xs text-[#747775] dark:text-[#8e918f]">
                  {isEnglish ? 'Mushaf, recitations, live radio, ayah reflection & tafsir' : 'المصحف، الصوتيات، الإذاعات المباشرة، آية بآية والتفسير'}
                </p>
              </div>
            </div>
            
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/5 text-[#444746] dark:text-[#c4c7c5] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Options Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 overflow-y-auto custom-scroll p-0.5 flex-1">
            {options.map((opt) => {
              const Icon = opt.icon;
              return (
                <motion.button
                  key={opt.id}
                  whileHover={{ scale: 1.015, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    if ('vibrate' in navigator) navigator.vibrate(10);
                    onClose();
                    if (opt.type === 'tab') {
                      onNavigateTab(opt.target as Tab);
                    } else if (opt.type === 'view') {
                      onOpenView(opt.target);
                    } else if (opt.type === 'modal') {
                      onOpenAyahModal();
                    }
                  }}
                  className={`p-3.5 rounded-2xl border text-start transition-all cursor-pointer flex flex-col gap-2.5 shadow-2xs hover:shadow-sm ${opt.color}`}
                >
                  <div className="flex items-center justify-between w-full">
                    <div className={`w-9 h-9 rounded-xl ${opt.iconBadgeBg} flex items-center justify-center shadow-2xs`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/70 dark:bg-black/40 border border-current/20">
                      {opt.badge}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#1f1f1f] dark:text-[#e3e3e3]">
                      {isEnglish ? opt.titleEn : opt.title}
                    </h4>
                    <p className="text-[11px] text-[#444746] dark:text-[#c4c7c5] mt-0.5 leading-relaxed line-clamp-2">
                      {opt.subtitle}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
};

// 4. نافذة الأذكار والسنن والمعرفة (Knowledge & Fortress Hub Modal)
const KnowledgeHubModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onNavigateTab: (tab: Tab) => void;
  onOpenView: (viewId: string) => void;
  isEnglish: boolean;
}> = ({ isOpen, onClose, onNavigateTab, onOpenView, isEnglish }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  if (!isOpen || !mounted) return null;

  const options = [
    {
      id: 'duas_tab',
      title: 'الأذكار وحصن المسلم',
      titleEn: 'Adhkar & Fortress',
      subtitle: 'أذكار الصباح والمساء والصلوات وحصن المسلم مع عداد تفاعلي',
      icon: HisnMuslimIcon,
      badge: 'حصن المسلم',
      type: 'tab',
      target: 'duas',
      color: 'bg-[#fce8e6] hover:bg-[#fbd3d0] dark:bg-[#8c1d18]/25 dark:hover:bg-[#8c1d18]/40 border-[#ffd8e4] dark:border-[#8c1d18]/40 text-[#b3261e] dark:text-[#ffd8e4]',
      iconBadgeBg: 'bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-300'
    },
    {
      id: 'sunnah_view',
      title: 'السنن والآداب النبوية',
      titleEn: 'Sunan & Etiquette',
      subtitle: 'إحياء سنن النبي ﷺ في النوم، الطعام، الاستيقاظ، وحسن الخلق',
      icon: PropheticSunnahIcon,
      badge: 'سنن يومية',
      type: 'view',
      target: 'sunnah',
      color: 'bg-[#fff3e0] hover:bg-[#ffe6cc] dark:bg-[#e65100]/25 dark:hover:bg-[#e65100]/40 border-[#ffe0b2] dark:border-[#ef6c00]/40 text-[#ef6c00] dark:text-[#fff3e0]',
      iconBadgeBg: 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300'
    },
    {
      id: 'asmaul_husna_view',
      title: 'أسماء الله الحسنى',
      titleEn: '99 Names of Allah',
      subtitle: 'معاني وفضائل ودلائل الأسماء الحسنى الـ 99 وأثرها في الدعاء',
      icon: Star,
      badge: 'الأسماء الـ ٩٩',
      type: 'view',
      target: 'asmaul_husna',
      color: 'bg-[#fff8e1] hover:bg-[#ffefc2] dark:bg-[#ff6f00]/25 dark:hover:bg-[#ff6f00]/40 border-[#ffecb3] dark:border-[#ff8f00]/40 text-[#ff8f00] dark:text-[#fff8e1]',
      iconBadgeBg: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/60 dark:text-yellow-300'
    },
    {
      id: 'hadith_view',
      title: 'السنة النبوية والحديث',
      titleEn: 'Prophetic Hadith',
      subtitle: 'رياض الصالحين والأربعين النووية مع شرح وتخريج الأحاديث',
      icon: BookMarked,
      badge: 'صحيح الحديث',
      type: 'view',
      target: 'hadith',
      color: 'bg-[#e0f7fa] hover:bg-[#ccefef] dark:bg-[#006064]/25 dark:hover:bg-[#006064]/40 border-[#b2ebf2] dark:border-[#00838f]/40 text-[#00838f] dark:text-[#e0f7fa]',
      iconBadgeBg: 'bg-teal-100 text-teal-800 dark:bg-teal-900/60 dark:text-teal-300'
    },
    {
      id: 'prophets_view',
      title: 'قصص الأنبياء',
      titleEn: 'Stories of Prophets',
      subtitle: 'سير وعبر ومعجزات رسل الله الموثقة من القرآن والسنة',
      icon: Award,
      badge: 'سير وعبر',
      type: 'view',
      target: 'prophets',
      color: 'bg-[#e8f5e9] hover:bg-[#d6f0d8] dark:bg-[#1b5e20]/25 dark:hover:bg-[#1b5e20]/40 border-[#c8e6c9] dark:border-[#2e7d32]/40 text-[#2e7d32] dark:text-[#e8f5e9]',
      iconBadgeBg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300'
    },
    {
      id: 'istikhara_view',
      title: 'صلاة الاستخارة',
      titleEn: 'Salat Al-Istikhara',
      subtitle: 'أحكام ودليل وصيغة دعاء الاستخارة الشرعي بالخطوات المبسطة',
      icon: HelpCircle,
      badge: 'كيفية ودعاء',
      type: 'view',
      target: 'istikhara',
      color: 'bg-[#f3e5f5] hover:bg-[#edd4f2] dark:bg-[#4a148c]/25 dark:hover:bg-[#4a148c]/40 border-[#e1bee7] dark:border-[#7b1fa2]/40 text-[#8e24aa] dark:text-[#f3e5f5]',
      iconBadgeBg: 'bg-purple-100 text-purple-800 dark:bg-purple-900/60 dark:text-purple-300'
    },
  ];

  return createPortal(
    <AnimatePresence>
      <div 
        className="fixed inset-0 z-[3200] flex items-center justify-center p-4 bg-black/65 dark:bg-black/75 backdrop-blur-md overflow-hidden pointer-events-auto select-none" 
        dir={isEnglish ? 'ltr' : 'rtl'} 
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 12 }}
          transition={M3_SPRINGS.expressiveSpatial}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-lg rounded-[28px] p-5 sm:p-6 bg-[#f8fafd] dark:bg-[#181a20] border border-slate-200/80 dark:border-white/[0.08] shadow-[0_20px_50px_rgba(0,0,0,0.5)] text-[#1f1f1f] dark:text-[#e3e3e3] relative text-start overflow-hidden max-h-[88vh] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3.5 mb-3 border-b border-slate-200/60 dark:border-white/[0.08] shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-500/10 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center shadow-2xs">
                <HisnMuslimIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#1f1f1f] dark:text-[#e3e3e3]">
                  {isEnglish ? 'Dhikr, Sunnah & Knowledge' : 'الأذكار والسنن والمعرفة'}
                </h3>
                <p className="text-xs text-[#747775] dark:text-[#8e918f]">
                  {isEnglish ? 'Fortress of the Muslim, Sunnahs, 99 Names, Istikhara & Prophets' : 'حصن المسلم، السنن والآداب، أسماء الله الحسنى، الاستخارة، وقصص الأنبياء'}
                </p>
              </div>
            </div>
            
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/5 text-[#444746] dark:text-[#c4c7c5] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Options Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 overflow-y-auto custom-scroll p-0.5 flex-1">
            {options.map((opt) => {
              const Icon = opt.icon;
              return (
                <motion.button
                  key={opt.id}
                  whileHover={{ scale: 1.015, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    if ('vibrate' in navigator) navigator.vibrate(10);
                    onClose();
                    if (opt.type === 'tab') {
                      onNavigateTab(opt.target as Tab);
                    } else if (opt.type === 'view') {
                      onOpenView(opt.target);
                    }
                  }}
                  className={`p-3.5 rounded-2xl border text-start transition-all cursor-pointer flex flex-col gap-2.5 shadow-2xs hover:shadow-sm ${opt.color}`}
                >
                  <div className="flex items-center justify-between w-full">
                    <div className={`w-9 h-9 rounded-xl ${opt.iconBadgeBg} flex items-center justify-center shadow-2xs`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/70 dark:bg-black/40 border border-current/20">
                      {opt.badge}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#1f1f1f] dark:text-[#e3e3e3]">
                      {isEnglish ? opt.titleEn : opt.title}
                    </h4>
                    <p className="text-[11px] text-[#444746] dark:text-[#c4c7c5] mt-0.5 leading-relaxed line-clamp-2">
                      {opt.subtitle}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
};

// =========================================================================
// ========================== MAIN COMPONENT ===============================
// =========================================================================

export const SectionsTab: React.FC<SectionsTabProps> = ({
  settings,
  onNavigate,
  onOpenView,
}) => {
  const isEnglish = settings.language === 'en';
  const isRawdah = false;
  const isLuxe = false;

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryType>('all');
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollTop, setScrollTop] = useState(0);

  // Pull to refresh state for fluid lightness
  const [pullDistance, setPullDistance] = useState(0);
  const [isPulling, setIsPulling] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshSuccess, setRefreshSuccess] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef(0);
  const isMouseDown = useRef(false);
  const PULL_THRESHOLD = 70;

  // Scroll listener on closest scrolling parent
  useEffect(() => {
    const scrollParent = containerRef.current?.closest('.overflow-y-auto') || window;
    
    const handleScroll = () => {
      const st = scrollParent === window 
        ? window.scrollY 
        : (scrollParent as HTMLElement).scrollTop;
      setScrollTop(st);
      setIsScrolled(st > 20);
    };

    scrollParent.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      scrollParent.removeEventListener('scroll', handleScroll);
    };
  }, []);

  // Execute smooth fluid pull-to-refresh
  const executeRefresh = () => {
    setIsRefreshing(true);
    setPullDistance(56);
    triggerHaptic('selection');

    setTimeout(() => {
      setRefreshKey(prev => prev + 1);
      setRefreshSuccess(true);
      triggerHaptic('success');

      setTimeout(() => {
        setRefreshSuccess(false);
        setIsRefreshing(false);
        setPullDistance(0);
      }, 650);
    }, 900);
  };

  // Touch gesture listeners for Pull-to-Refresh
  const handleTouchStart = (e: React.TouchEvent) => {
    if (scrollTop <= 5 && !isRefreshing) {
      touchStartY.current = e.touches[0].clientY;
      setIsPulling(true);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isPulling || isRefreshing || scrollTop > 5) return;
    const currentY = e.touches[0].clientY;
    const diffY = currentY - touchStartY.current;
    if (diffY > 0) {
      const pull = Math.min(105, Math.pow(diffY, 0.82) * 1.35);
      setPullDistance(pull);
      if (pull >= PULL_THRESHOLD && pullDistance < PULL_THRESHOLD) {
        triggerHaptic('impact');
      }
    } else {
      setPullDistance(0);
    }
  };

  const handleTouchEnd = () => {
    if (!isPulling) return;
    setIsPulling(false);
    if (pullDistance >= PULL_THRESHOLD && !isRefreshing) {
      executeRefresh();
    } else {
      setPullDistance(0);
    }
  };

  // Mouse drag handlers for desktop preview / testing
  const handleMouseDown = (e: React.MouseEvent) => {
    if (scrollTop <= 5 && !isRefreshing && e.clientY < 320) {
      touchStartY.current = e.clientY;
      isMouseDown.current = true;
      setIsPulling(true);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isMouseDown.current || isRefreshing) return;
    const diffY = e.clientY - touchStartY.current;
    if (diffY > 0) {
      const pull = Math.min(105, Math.pow(diffY, 0.82) * 1.35);
      setPullDistance(pull);
      if (pull >= PULL_THRESHOLD && pullDistance < PULL_THRESHOLD) {
        triggerHaptic('impact');
      }
    }
  };

  const handleMouseUp = () => {
    if (!isMouseDown.current) return;
    isMouseDown.current = false;
    setIsPulling(false);
    if (pullDistance >= PULL_THRESHOLD && !isRefreshing) {
      executeRefresh();
    } else {
      setPullDistance(0);
    }
  };
  
  // Modals for the 3 quick action floating buttons
  const [isAyahModalOpen, setIsAyahModalOpen] = useState(false);
  const [isDuaModalOpen, setIsDuaModalOpen] = useState(false);
  const [isDeedModalOpen, setIsDeedModalOpen] = useState(false);

  // Modals for the 4 consolidated Hub Cards
  const [isTrackerHubOpen, setIsTrackerHubOpen] = useState(false);
  const [isObligationsHubOpen, setIsObligationsHubOpen] = useState(false);
  const [isQuranHubOpen, setIsQuranHubOpen] = useState(false);
  const [isKnowledgeHubOpen, setIsKnowledgeHubOpen] = useState(false);
  const [isMosquesModalOpen, setIsMosquesModalOpen] = useState(false);

  // Lock background scroll whenever ANY popup is active
  useBodyScrollLock(
    isAyahModalOpen ||
    isDuaModalOpen ||
    isDeedModalOpen ||
    isTrackerHubOpen ||
    isObligationsHubOpen ||
    isQuranHubOpen ||
    isKnowledgeHubOpen ||
    isMosquesModalOpen
  );

  // Favorites state persisted locally
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('ajar_favorite_sections');
      return saved ? JSON.parse(saved) : ['quran_hub', 'knowledge_hub', 'obligations_hub', 'tracker_hub', 'tasbih', 'cards'];
    } catch {
      return ['quran_hub', 'knowledge_hub', 'obligations_hub', 'tracker_hub', 'tasbih', 'cards'];
    }
  });

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if ('vibrate' in navigator) navigator.vibrate(15);
    
    setFavorites(prev => {
      const next = prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id];
      try {
        localStorage.setItem('ajar_favorite_sections', JSON.stringify(next));
      } catch (err) {
        console.error('Failed to save favorite sections', err);
      }
      return next;
    });
  };

  const handleItemClick = (item: SectionItem) => {
    if ('vibrate' in navigator) navigator.vibrate(12);

    // Check if it's one of the 4 unified Hub Cards
    if (item.id === 'tracker_hub') {
      setIsTrackerHubOpen(true);
      return;
    }
    if (item.id === 'obligations_hub') {
      setIsObligationsHubOpen(true);
      return;
    }
    if (item.id === 'quran_hub') {
      setIsQuranHubOpen(true);
      return;
    }
    if (item.id === 'knowledge_hub') {
      setIsKnowledgeHubOpen(true);
      return;
    }
    if (item.id === 'nearest_mosque' || item.id === 'mosques') {
      setIsMosquesModalOpen(true);
      return;
    }

    // Standard items
    if (item.isTab) {
      onNavigate(item.id as Tab);
    } else if (item.isAction) {
      window.dispatchEvent(new CustomEvent(item.isAction));
    } else if (item.isView || onOpenView) {
      if (onOpenView) {
        onOpenView(item.id);
      } else {
        onNavigate('home');
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent('set-home-view', { detail: item.id }));
        }, 50);
      }
    }
  };

  // Section items with rich Material 3 Tokens & icons
  const sectionsList: SectionItem[] = useMemo(() => [
    // 🌟 1. القرآن الكريم وعلومه (Quran Hub: المصحف، الصوتيات، الإذاعات، آية بآية، التفسير)
    {
      id: 'quran_hub',
      title: 'القرآن الكريم وعلومه',
      titleEn: 'Holy Quran & Media',
      subtitle: 'المصحف الشريف، صوتيات القراء، الإذاعات، آية بآية، والتفسير',
      subtitleEn: 'Noble Quran, recitations, live radio, ayah reflection & tafsir',
      description: 'واحة قرآنية جامعة تضم تصفح المصحف، الاستماع لكبار القراء، إذاعات القرآن 24/7، وتفسير الآيات.',
      descriptionEn: 'Unified Quranic sanctuary combining mushaf reading, audio recitations, live radios & tafsir.',
      icon: NobleQuranIcon,
      category: 'worship',
      isHub: true,
      subItemsCount: 5,
      badge: 'القرآن الكريم',
      badgeEn: 'Holy Quran',
      isPopular: true,
      isFeatured: true,
      bentoSpan: 'hero',
      m3Shape: 'arch',
      keywords: ['قرآن', 'مصحف', 'صوتيات', 'تلاوات', 'إذاعة', 'إذاعات', 'راديو', 'تفسير', 'آية', 'سورة'],
      m3IconBgLightHex: '#a8dab5',
      m3IconColorLightHex: '#003919',
      m3TonalLight: 'bg-[#e8f0fe]',
      m3TonalDark: 'dark:bg-[#004a77]/30',
      m3IconBgLight: 'bg-[#c2e7ff]',
      m3IconBgDark: 'dark:bg-[#004a77]',
      m3IconColorLight: 'text-[#001d35]',
      m3IconColorDark: 'dark:text-[#c2e7ff]',
      m3BadgeBg: 'bg-[#0b57d0]',
      m3BadgeText: 'text-white'
    },

    // 🌟 2. الأذكار والسنن والمعرفة (Knowledge Hub)
    {
      id: 'knowledge_hub',
      title: 'الأذكار والسنن والمعرفة',
      titleEn: 'Dhikr, Sunnah & Knowledge',
      subtitle: 'حصن المسلم، السنن والآداب، أسماء الله الحسنى، الاستخارة، وقصص الأنبياء',
      subtitleEn: 'Fortress of faith, prophetic habits, 99 Names, Istikhara & Prophets',
      description: 'موسوعة إيمانية تجمع أذكار الصباح والمساء، سنن النبي ﷺ، دلائل الأسماء الحسنى، والأحاديث النبوية.',
      descriptionEn: 'Comprehensive Islamic encyclopedia with daily adhkar, prophetic manners, and spiritual wisdom.',
      icon: HisnMuslimIcon,
      category: 'knowledge',
      isHub: true,
      subItemsCount: 6,
      badge: 'حصن ومعرفة',
      badgeEn: 'Knowledge',
      isPopular: true,
      isFeatured: true,
      bentoSpan: 'wide',
      m3Shape: 'clover',
      keywords: ['أذكار', 'دعاء', 'أدعية', 'حصن', 'سنة', 'سنن', 'آداب', 'أسماء الله', 'استخارة', 'أنبياء', 'حديث', 'أحاديث', 'نووية'],
      m3IconBgLightHex: '#ffd8e4',
      m3IconColorLightHex: '#601410',
      m3TonalLight: 'bg-[#fce8e6]',
      m3TonalDark: 'dark:bg-[#8c1d18]/25',
      m3IconBgLight: 'bg-[#ffd8e4]',
      m3IconBgDark: 'dark:bg-[#633b48]',
      m3IconColorLight: 'text-[#31111d]',
      m3IconColorDark: 'dark:text-[#ffd8e4]',
      m3BadgeBg: 'bg-[#b3261e]',
      m3BadgeText: 'text-white'
    },

    // 🌟 3. فرائض وأحكام (Obligations Hub)
    {
      id: 'obligations_hub',
      title: 'فرائض وأحكام',
      titleEn: 'Obligations & Rulings',
      subtitle: 'واجبات الرجل، أحكام المرأة، الفرائض المشتركة، والتحذيرات العقائدية',
      subtitleEn: 'Islamic duties for men, women, core obligations & creed safeguards',
      description: 'دليل فقهي متكامل يشمل أحكام الرجال والنساء وأركان الإسلام وصيانة التوحيد والتحذير من الشركيات.',
      descriptionEn: 'Comprehensive guide to men’s and women’s duties, shared obligations & guarding pure monotheism.',
      icon: CreedShieldAlertIcon,
      category: 'knowledge',
      isHub: true,
      subItemsCount: 4,
      badge: 'فقه وأحكام',
      badgeEn: 'Obligations',
      isPopular: true,
      isFeatured: true,
      bentoSpan: 'wide',
      m3Shape: 'shield',
      keywords: ['فرائض', 'أحكام', 'رجل', 'مرأة', 'نساء', 'حجاب', 'طهارة', 'جمعة', 'جماعة', 'عقيدة', 'توحيد', 'شرك', 'تحذيرات'],
      m3IconBgLightHex: '#ffe0b2',
      m3IconColorLightHex: '#4e2600',
      m3TonalLight: 'bg-[#fff3e0]',
      m3TonalDark: 'dark:bg-[#e65100]/20',
      m3IconBgLight: 'bg-[#ffe0b2]',
      m3IconBgDark: 'dark:bg-[#ef6c00]',
      m3IconColorLight: 'text-[#e65100]',
      m3IconColorDark: 'dark:text-[#ffe0b2]',
      m3BadgeBg: 'bg-[#ef6c00]',
      m3BadgeText: 'text-white'
    },

    // 🌟 4. تتبع (Tracker Hub)
    {
      id: 'tracker_hub',
      title: 'تتبع',
      titleEn: 'Tracker Hub',
      subtitle: 'سجل الصلوات الخمس والسنن وتتبع الأوراد وسلاسل الالتزام',
      subtitleEn: 'Log 5 daily prayers, sunnahs, and daily adhkar streaks',
      description: 'منظومة تتبع ذكية لمتابعة الصلوات المفروضة، السنن الرواتب، وأوراد الصباح والمساء مع إحصائيات دقيقة.',
      descriptionEn: 'Smart tracking system for daily obligatory prayers and prophetic morning/evening adhkar streaks.',
      icon: MosqueMinaretIcon,
      category: 'worship',
      isHub: true,
      subItemsCount: 2,
      badge: 'سجل الالتزام',
      badgeEn: 'Tracker',
      isPopular: true,
      isFeatured: true,
      bentoSpan: 'standard',
      m3Shape: 'scallop8',
      keywords: ['تتبع', 'صلوات', 'صلاة', 'سجل', 'أذكار', 'التزام', 'سلاسل', 'أوراد'],
      m3IconBgLightHex: '#80cbc4',
      m3IconColorLightHex: '#003731',
      m3TonalLight: 'bg-[#e6f4ea]',
      m3TonalDark: 'dark:bg-[#0f5132]/25',
      m3IconBgLight: 'bg-[#c4eed0]',
      m3IconBgDark: 'dark:bg-[#00522b]',
      m3IconColorLight: 'text-[#00210e]',
      m3IconColorDark: 'dark:text-[#c4eed0]',
      m3BadgeBg: 'bg-[#137333]',
      m3BadgeText: 'text-white'
    },

    // 🌟 5. المسبحة الإلكترونية (Digital Tasbih)
    {
      id: 'tasbih',
      title: 'المسبحة الإلكترونية',
      titleEn: 'Digital Tasbih',
      subtitle: 'عداد التسبيح والأوراد مع الأهداف والاهتزاز',
      subtitleEn: 'Tactile counter with haptics & targets',
      description: 'مسبحة متطورة متعددة الخرزات والأنماط مع إحصائيات دقيقة وإنجازات يومية.',
      descriptionEn: 'Tactile dhikr beads with customizable counters and goal tracking.',
      icon: MisbahaTasbihIcon,
      category: 'worship',
      isTab: true,
      badge: 'السبحة',
      badgeEn: 'Tasbih',
      isPopular: true,
      bentoSpan: 'standard',
      m3Shape: 'flower45',
      keywords: ['مسبحة', 'سبحة', 'تسبيح', 'استغفار', 'عداد'],
      m3IconBgLightHex: '#ce93d8',
      m3IconColorLightHex: '#38006b',
      m3TonalLight: 'bg-[#f3e5f5]',
      m3TonalDark: 'dark:bg-[#4a148c]/25',
      m3IconBgLight: 'bg-[#e1bee7]',
      m3IconBgDark: 'dark:bg-[#6a1b9a]',
      m3IconColorLight: 'text-[#4a148c]',
      m3IconColorDark: 'dark:text-[#f3e5f5]',
      m3BadgeBg: 'bg-[#8e24aa]',
      m3BadgeText: 'text-white'
    },

    // 🌟 7. اتجاه القبلة (Qibla Compass)
    {
      id: 'qibla',
      title: 'اتجاه القبلة',
      titleEn: 'Qibla Direction',
      subtitle: 'بوصلة دقيقة لتحديد اتجاه الكعبة المشرفة في أي مكان',
      subtitleEn: 'High-precision compass pointing to the Holy Kaaba',
      description: 'تحديد فوري لاتجاه القبلة والمسافة للكعبة مع زوايا إرشادية واهتزاز تفاعلي.',
      descriptionEn: 'Real-time GPS compass with Kaaba distance, live bearing, and haptics.',
      icon: KaabaIcon,
      category: 'tools',
      isView: true,
      badge: 'بوصلة الكعبة',
      badgeEn: 'Qibla',
      isPopular: true,
      bentoSpan: 'standard',
      m3Shape: 'diamond',
      keywords: ['قبلة', 'بوصلة', 'كعبة', 'مكة', 'اتجاه'],
      m3IconBgLightHex: '#80deea',
      m3IconColorLightHex: '#00363a',
      m3TonalLight: 'bg-[#e0f7fa]',
      m3TonalDark: 'dark:bg-[#006064]/25',
      m3IconBgLight: 'bg-[#b2ebf2]',
      m3IconBgDark: 'dark:bg-[#00838f]',
      m3IconColorLight: 'text-[#004d40]',
      m3IconColorDark: 'dark:text-[#e0f7fa]',
      m3BadgeBg: 'bg-[#00838f]',
      m3BadgeText: 'text-white'
    },

    // 🌟 8. المساجد القريبة ودور العبادة (Nearby Mosques Explorer)
    {
      id: 'nearest_mosque',
      title: 'المساجد القريبة',
      titleEn: 'Nearest Mosques',
      subtitle: 'تحديد دقيق للمساجد القريبة وملاحة حية عبر خرائط Google',
      subtitleEn: 'Accurate live GPS directory and direct Google Maps navigation',
      description: 'استكشاف المساجد المحيطة بك بدقة عالية مع المسافات بالمتر وأوقات المشي وتقييمات خرائط قوقل ومصليات النساء.',
      descriptionEn: 'High-accuracy live mosque locator with geodesic distance, ratings and navigation.',
      icon: MosqueMinaretIcon,
      category: 'tools',
      isPopular: true,
      isFeatured: true,
      badge: 'خرائط قوقل 📍',
      badgeEn: 'Google Maps 📍',
      bentoSpan: 'standard',
      m3Shape: 'arch',
      keywords: ['مسجد', 'مساجد', 'جامع', 'جوامع', 'جمعة', 'مصلى', 'خرائط', 'قوقل', 'ملاحة'],
      m3IconBgLightHex: '#a7f3d0',
      m3IconColorLightHex: '#064e3b',
      m3TonalLight: 'bg-[#ecfdf5]',
      m3TonalDark: 'dark:bg-[#064e3b]/25',
      m3IconBgLight: 'bg-[#d1fae5]',
      m3IconBgDark: 'dark:bg-[#047857]',
      m3IconColorLight: 'text-[#064e3b]',
      m3IconColorDark: 'dark:text-[#d1fae5]',
      m3BadgeBg: 'bg-[#059669]',
      m3BadgeText: 'text-white'
    },

    // 🌟 8. التقويم الهجري والمناسبات (Calendar Tab)
    {
      id: 'calendar',
      title: 'التقويم الهجري',
      titleEn: 'Hijri Calendar',
      subtitle: 'مواعيد الأعياد والأيام البيض والمناسبات الدينية',
      subtitleEn: 'Islamic dates, white days & celebrations',
      description: 'تقويم إسلامي دقيق يوضح التاريخ الهجري والميلادي مع تذكير بأيام الصيام والفضائل.',
      descriptionEn: 'Synchronized lunar calendar with fasting reminders and Islamic holidays.',
      icon: Calendar,
      category: 'tools',
      isView: true,
      badge: 'المناسبات',
      badgeEn: 'Calendar',
      isFeatured: true,
      bentoSpan: 'standard',
      m3Shape: 'scallop12',
      keywords: ['تقويم', 'هجري', 'ميلادي', 'أيام بيض', 'صيام', 'أعياد', 'مناسبات'],
      m3IconBgLightHex: '#b39ddb',
      m3IconColorLightHex: '#311b92',
      m3TonalLight: 'bg-[#f3e5f5]',
      m3TonalDark: 'dark:bg-[#4a148c]/25',
      m3IconBgLight: 'bg-[#e1bee7]',
      m3IconBgDark: 'dark:bg-[#6a1b9a]',
      m3IconColorLight: 'text-[#4a148c]',
      m3IconColorDark: 'dark:text-[#f3e5f5]',
      m3BadgeBg: 'bg-[#8e24aa]',
      m3BadgeText: 'text-white'
    },

    // 🌟 9. صوتيات القرآن والتلاوات (Quran Audio)
    {
      id: 'audio',
      title: 'صوتيات القرآن',
      titleEn: 'Quran Audio',
      subtitle: 'تلاوات خاشعة بأصوات كبار قراء العالم الإسلامي',
      subtitleEn: 'High quality recitations by renowned Qaris',
      description: 'مشغل تلاوات خاشعة لجميع سور القرآن مع إمكانية التحميل والاستماع المتواصل.',
      descriptionEn: 'Listen to Holy Quran recitations with crystal clarity.',
      icon: Headphones,
      category: 'audio',
      isTab: true,
      badge: 'تلاوات',
      badgeEn: 'Audio',
      m3Shape: 'flower5',
      keywords: ['صوتيات', 'تلاوات', 'مشاري', 'عبد الباسط', 'المنشاوي', 'استماع'],
      m3IconBgLightHex: '#80deea',
      m3IconColorLightHex: '#00363a',
      m3TonalLight: 'bg-[#e0f7fa]',
      m3TonalDark: 'dark:bg-[#006064]/25',
      m3IconBgLight: 'bg-[#b2ebf2]',
      m3IconBgDark: 'dark:bg-[#00838f]',
      m3IconColorLight: 'text-[#004d40]',
      m3IconColorDark: 'dark:text-[#e0f7fa]',
      m3BadgeBg: 'bg-[#00838f]',
      m3BadgeText: 'text-white'
    },

    // 🌟 10. إذاعات القرآن الكريم (Live Quran Radios)
    {
      id: 'radio',
      title: 'إذاعات القرآن',
      titleEn: 'Quran Radios',
      subtitle: 'بث مباشر لمحطات إذاعة القرآن الكريم على مدار الساعة',
      subtitleEn: '24/7 live international Quran radio stations',
      description: 'استمع مباشرة لإذاعات القرآن من مكة، المدينة، القاهرة، وكبار المحطات الإسلامية.',
      descriptionEn: 'Live streaming Quran radios broadcasting worldwide.',
      icon: Radio,
      category: 'audio',
      isView: true,
      badge: 'بث مباشر',
      badgeEn: 'Live',
      m3Shape: 'star6',
      keywords: ['راديو', 'إذاعة', 'بث مباشر', 'قاهرة', 'مكة', 'إذاعات'],
      m3IconBgLightHex: '#f48fb1',
      m3IconColorLightHex: '#560027',
      m3TonalLight: 'bg-[#fce4ec]',
      m3TonalDark: 'dark:bg-[#880e4f]/25',
      m3IconBgLight: 'bg-[#f8bbd0]',
      m3IconBgDark: 'dark:bg-[#ad1457]',
      m3IconColorLight: 'text-[#880e4f]',
      m3IconColorDark: 'dark:text-[#fce4ec]',
      m3BadgeBg: 'bg-[#ad1457]',
      m3BadgeText: 'text-white'
    },

    // 🌟 11. حصن المسلم والأذكار (Hisn Al-Muslim)
    {
      id: 'duas',
      title: 'حصن المسلم',
      titleEn: 'Fortress & Duas',
      subtitle: 'أذكار الصباح والمساء والصلوات والأدعية النبوية',
      subtitleEn: 'Authentic morning, evening & daily supplications',
      description: 'أذكار اليوم والليلة مصنفة ومحققة مع عداد تكرار تفاعلي وفضائل كل ذكر.',
      descriptionEn: 'Comprehensive prophetic adhkar with interactive repeat counters.',
      icon: HisnMuslimIcon,
      category: 'worship',
      isTab: true,
      badge: 'أذكار وأدعية',
      badgeEn: 'Duas',
      m3Shape: 'pebble',
      keywords: ['أذكار', 'دعاء', 'أدعية', 'صباح', 'مساء', 'حصن المسلم'],
      m3IconBgLightHex: '#a7ffeb',
      m3IconColorLightHex: '#004d40',
      m3TonalLight: 'bg-[#e0f2f1]',
      m3TonalDark: 'dark:bg-[#004d40]/25',
      m3IconBgLight: 'bg-[#b2dfdb]',
      m3IconBgDark: 'dark:bg-[#00796b]',
      m3IconColorLight: 'text-[#004d40]',
      m3IconColorDark: 'dark:text-[#e0f2f1]',
      m3BadgeBg: 'bg-[#00796b]',
      m3BadgeText: 'text-white'
    },

    // 🌟 12. فرائض وأحكام الرجل
    {
      id: 'men_obligations',
      title: 'فرائض الرجل',
      titleEn: "Men's Duties",
      subtitle: 'صلاة الجماعة، الجمعة، القوامة، وحقوق الأسرة',
      subtitleEn: 'Jumuah, family leadership & Islamic responsibilities',
      description: 'دليل واجبات الرجل المسلم وأحكام الصلوات في المساجد وبر الوالدين وحفظ الأهل.',
      descriptionEn: 'Comprehensive guide to Islamic obligations for Muslim men.',
      icon: MuslimManIcon,
      category: 'knowledge',
      isView: true,
      badge: 'واجبات الرجل',
      badgeEn: 'Men Duties',
      m3Shape: 'arch',
      keywords: ['رجل', 'رجال', 'جمعة', 'جماعة', 'قوامة', 'فرائض'],
      m3IconBgLightHex: '#81d4fa',
      m3IconColorLightHex: '#01579b',
      m3TonalLight: 'bg-[#e1f5fe]',
      m3TonalDark: 'dark:bg-[#0288d1]/25',
      m3IconBgLight: 'bg-[#b3e5fc]',
      m3IconBgDark: 'dark:bg-[#0288d1]',
      m3IconColorLight: 'text-[#01579b]',
      m3IconColorDark: 'dark:text-[#e1f5fe]',
      m3BadgeBg: 'bg-[#0288d1]',
      m3BadgeText: 'text-white'
    },

    // 🌟 13. فرائض وأحكام المرأة
    {
      id: 'women_obligations',
      title: 'فرائض المرأة',
      titleEn: "Women's Duties",
      subtitle: 'الحجاب الشرعي، أحكام الطهارة، والعفاف الإسلامي',
      subtitleEn: 'Hijab guidelines, purification rules & modesty',
      description: 'فقه وأحكام المرأة المسلمة وشروط الحجاب الشرعي وأحكام العبادات الخاصة.',
      descriptionEn: 'Essential Islamic rulings, hijab jurisprudence & guidelines for Muslim women.',
      icon: HijabWomanIcon,
      category: 'knowledge',
      isView: true,
      badge: 'واجبات المرأة',
      badgeEn: 'Women Duties',
      m3Shape: 'clover',
      keywords: ['مرأة', 'نساء', 'حجاب', 'طهارة', 'عفاف', 'فرائض'],
      m3IconBgLightHex: '#f48fb1',
      m3IconColorLightHex: '#880e4f',
      m3TonalLight: 'bg-[#fce4ec]',
      m3TonalDark: 'dark:bg-[#ad1457]/25',
      m3IconBgLight: 'bg-[#f8bbd0]',
      m3IconBgDark: 'dark:bg-[#c2185b]',
      m3IconColorLight: 'text-[#880e4f]',
      m3IconColorDark: 'dark:text-[#fce4ec]',
      m3BadgeBg: 'bg-[#c2185b]',
      m3BadgeText: 'text-white'
    },

    // 🌟 14. تحذيرات عقائدية وصيانة التوحيد
    {
      id: 'creed_warnings',
      title: 'حصن التوحيد',
      titleEn: 'Creed Safeguards',
      subtitle: 'التحذير من الشركيات والبدع وضوابط العقيدة النقية',
      subtitleEn: 'Guarding pure monotheism from polytheism & innovations',
      description: 'بيان نواقض الإسلام وأركان التوحيد الخالص والتحذير من أعمال الشرك والتمائم والبدع.',
      descriptionEn: 'Essential creed alerts to safeguard faith and sound Islamic belief.',
      icon: CreedShieldAlertIcon,
      category: 'knowledge',
      isView: true,
      badge: 'صيانة العقيدة',
      badgeEn: 'Creed Alert',
      m3Shape: 'shield',
      keywords: ['عقيدة', 'توحيد', 'شرك', 'تحذيرات', 'بدع', 'تمائم'],
      m3IconBgLightHex: '#ffab91',
      m3IconColorLightHex: '#bf360c',
      m3TonalLight: 'bg-[#fbe9e7]',
      m3TonalDark: 'dark:bg-[#d84315]/25',
      m3IconBgLight: 'bg-[#ffccbc]',
      m3IconBgDark: 'dark:bg-[#e64a19]',
      m3IconColorLight: 'text-[#bf360c]',
      m3IconColorDark: 'dark:text-[#fbe9e7]',
      m3BadgeBg: 'bg-[#d84315]',
      m3BadgeText: 'text-white'
    },

    // 🌟 15. تتبع الصلوات الخمس
    {
      id: 'prayer_tracker',
      title: 'سجل الصلوات',
      titleEn: 'Prayer Tracker',
      subtitle: 'متابعة الفروض الخمسة والسنن وسلاسل الالتزام',
      subtitleEn: 'Daily prayer logger, sunnah records & streak',
      description: 'سجل ذكي لتثبيت الصلوات الخمس وتوثيق السنن الرواتب مع رسوم بيانية تفاعلية.',
      descriptionEn: 'Track your five daily prayers and sunnahs with weekly completion rates.',
      icon: MosqueMinaretIcon,
      category: 'worship',
      isView: true,
      badge: 'سجل الصلوات',
      badgeEn: 'Prayer Log',
      m3Shape: 'scallop8',
      keywords: ['صلاة', 'صلوات', 'تتبع', 'سجل', 'سنن', 'التزام'],
      m3IconBgLightHex: '#80cbc4',
      m3IconColorLightHex: '#004d40',
      m3TonalLight: 'bg-[#e0f2f1]',
      m3TonalDark: 'dark:bg-[#00695c]/25',
      m3IconBgLight: 'bg-[#b2dfdb]',
      m3IconBgDark: 'dark:bg-[#00796b]',
      m3IconColorLight: 'text-[#004d40]',
      m3IconColorDark: 'dark:text-[#e0f2f1]',
      m3BadgeBg: 'bg-[#00796b]',
      m3BadgeText: 'text-white'
    },

    // 🌟 16. تتبع الأذكار والأوراد
    {
      id: 'adhkar_tracker',
      title: 'تتبع الأذكار',
      titleEn: 'Adhkar Tracker',
      subtitle: 'سلاسل الالتزام بأذكار الصباح والمساء واليوم',
      subtitleEn: 'Track morning & evening daily dhikr streaks',
      description: 'متابعة يومية لأوراد الصباح والمساء وأذكار النوم مع أهداف تشجيعية.',
      descriptionEn: 'Daily adherence tracker for prophetic morning and evening supplications.',
      icon: Activity,
      category: 'worship',
      isView: true,
      badge: 'سلاسل الأوراد',
      badgeEn: 'Dhikr Log',
      m3Shape: 'pebble',
      keywords: ['تتبع', 'أذكار', 'أوراد', 'سلاسل', 'إنجاز'],
      m3IconBgLightHex: '#c5e1a5',
      m3IconColorLightHex: '#33691e',
      m3TonalLight: 'bg-[#f1f8e9]',
      m3TonalDark: 'dark:bg-[#558b2f]/25',
      m3IconBgLight: 'bg-[#dcedc8]',
      m3IconBgDark: 'dark:bg-[#689f38]',
      m3IconColorLight: 'text-[#33691e]',
      m3IconColorDark: 'dark:text-[#f1f8e9]',
      m3BadgeBg: 'bg-[#558b2f]',
      m3BadgeText: 'text-white'
    }
  ], []);

  // Filtering sections with keywords search
  const filteredSections = useMemo(() => {
    return sectionsList.filter(item => {
      const isFav = favorites.includes(item.id);
      
      // Category check
      let matchesCategory = true;
      if (activeCategory === 'favorites') {
        matchesCategory = isFav;
      } else if (activeCategory !== 'all') {
        matchesCategory = item.category === activeCategory;
      }

      // Search query check (including keywords)
      const q = searchQuery.trim().toLowerCase();
      const hasKeywordMatch = item.keywords?.some(k => k.toLowerCase().includes(q));

      const matchesSearch = !q || 
        item.title.toLowerCase().includes(q) || 
        item.titleEn.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.subtitleEn.toLowerCase().includes(q) ||
        item.badge.toLowerCase().includes(q) ||
        item.badgeEn.toLowerCase().includes(q) ||
        (item.description && item.description.toLowerCase().includes(q)) ||
        (item.descriptionEn && item.descriptionEn.toLowerCase().includes(q)) ||
        hasKeywordMatch;

      return matchesCategory && matchesSearch;
    });
  }, [sectionsList, activeCategory, searchQuery, favorites]);

  // Category counts
  const categoryCounts = useMemo(() => {
    return {
      all: sectionsList.length,
      worship: sectionsList.filter(s => s.category === 'worship').length,
      knowledge: sectionsList.filter(s => s.category === 'knowledge').length,
      audio: sectionsList.filter(s => s.category === 'audio').length,
      tools: sectionsList.filter(s => s.category === 'tools').length,
      favorites: favorites.filter(id => sectionsList.some(s => s.id === id)).length
    };
  }, [sectionsList, favorites]);

  return (
    <div 
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="w-full min-h-screen pb-32 pt-1 px-3.5 sm:px-6 max-w-4xl mx-auto flex flex-col gap-3 select-none font-sans transition-colors relative bg-[#f8fafd] dark:bg-[#131314] text-[#1f1f1f] dark:text-[#e3e3e3]" 
      dir={isEnglish ? 'ltr' : 'rtl'}
    >
      {/* 0. Fluid Pull-to-Refresh Indicator (ميزة السحب للأسفل للتحديث بحركة انسيابية) */}
      <motion.div
        style={{
          height: isRefreshing ? 58 : pullDistance,
          opacity: pullDistance > 6 || isRefreshing ? 1 : 0
        }}
        transition={isPulling ? { duration: 0 } : { type: "spring", stiffness: 360, damping: 28 }}
        className="overflow-hidden flex items-center justify-center relative w-full pointer-events-none select-none z-20"
      >
        <div 
          className={`flex items-center gap-2.5 px-4 py-2 rounded-full border shadow-xl backdrop-blur-2xl transition-all duration-200 ${
            refreshSuccess
              ? 'bg-emerald-500 text-white border-emerald-400 shadow-emerald-500/30 scale-105'
              : isRawdah
              ? 'bg-[#03231c]/95 text-emerald-200 border-emerald-500/40 shadow-[0_10px_30px_rgba(2,44,34,0.6)]'
              : isLuxe
              ? 'bg-[#181d26]/95 text-amber-200 border-amber-500/40 shadow-[0_10px_30px_rgba(0,0,0,0.6)]'
              : 'bg-white/95 dark:bg-[#1a1c24]/95 text-blue-600 dark:text-blue-400 border-blue-500/30 dark:border-blue-400/25 shadow-blue-500/20'
          }`}
        >
          {refreshSuccess ? (
            <>
              <motion.div initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 450, damping: 22 }}>
                <CheckCircle2 className="w-4 h-4 text-white" />
              </motion.div>
              <span className="text-xs font-bold">{isEnglish ? 'Sections Updated!' : 'تم تحديث الواحات والأقسام!'}</span>
            </>
          ) : isRefreshing ? (
            <>
              <motion.div 
                animate={{ rotate: 360 }} 
                transition={{ repeat: Infinity, duration: 0.85, ease: 'linear' }}
              >
                <RefreshCw className="w-4 h-4 text-blue-500 dark:text-blue-400" />
              </motion.div>
              <span className="text-xs font-bold tracking-tight">
                {isEnglish ? 'Refreshing hubs & sections...' : 'جارٍ تحديث واحات وأقسام التطبيق...'}
              </span>
            </>
          ) : (
            <>
              <motion.div 
                style={{ 
                  rotate: Math.min(180, (pullDistance / PULL_THRESHOLD) * 180),
                  scale: Math.min(1.25, 0.75 + (pullDistance / PULL_THRESHOLD) * 0.45)
                }}
                className="transition-transform duration-75"
              >
                {pullDistance >= PULL_THRESHOLD ? (
                  <Sparkles className="w-4 h-4 text-blue-500 dark:text-blue-400 animate-pulse" />
                ) : (
                  <ArrowDown className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                )}
              </motion.div>
              <span className="text-[11.5px] font-bold">
                {pullDistance >= PULL_THRESHOLD
                  ? (isEnglish ? 'Release to refresh' : 'أفلت لتحديث الأقسام الآن ✨')
                  : (isEnglish ? 'Pull down to refresh' : 'اسحب للأسفل لتحديث الأقسام')}
              </span>
            </>
          )}
        </div>
      </motion.div>

      {/* 🌟 1. GOOGLE MATERIAL 3 TOP APP BAR */}
      <header className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 pb-0.5">
        <div className="flex items-center gap-3">
          <M3ExpressiveIcon
            icon={<Layers className="w-5.5 h-5.5" />}
            shape="arch"
            size={48}
          />
          <div className="flex flex-col text-start">
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1f1f1f] dark:text-[#e3e3e3]">
                {isEnglish ? 'Sections' : 'الأقسام'}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff]">
                {isEnglish ? `${sectionsList.length} Hubs` : `${toArabicNumerals(sectionsList.length)} واحات`}
              </span>
            </div>
            <p className="text-xs font-medium text-[#747775] dark:text-[#8e918f] mt-0.5">
              {isEnglish 
                ? 'Comprehensive Islamic hubs for Quran, Dhikr, Rulings & Worship' 
                : 'واحات إيمانية جامعة للمصحف، الأذكار، الفرائض، والعلوم الشرعية'}
            </p>
          </div>
        </div>
      </header>

      {/* 🔍 2. FLOATING STICKY SEARCH HEADER & FILTER CHIPS (شريط بحث عائم ويطفو بأناقة فائقة) */}
      <div 
        className={`sticky top-1.5 z-40 transition-all duration-300 ${
          isScrolled 
            ? '-mx-1 sm:-mx-2 px-3 sm:px-4 pt-1.5 pb-2.5 rounded-2xl sm:rounded-3xl bg-white/90 dark:bg-[#111218]/90 backdrop-blur-2xl shadow-[0_16px_40px_-8px_rgba(0,0,0,0.18)] dark:shadow-[0_24px_50px_-8px_rgba(0,0,0,0.85)] border border-slate-200/80 dark:border-white/[0.1] ' + (
                isRawdah 
                  ? 'border-emerald-500/35 shadow-[0_16px_45px_-8px_rgba(2,44,34,0.6)]' 
                  : isLuxe 
                  ? 'border-amber-500/35 shadow-[0_16px_45px_-8px_rgba(0,0,0,0.7)]' 
                  : ''
              )
            : 'bg-transparent -mx-1 sm:-mx-2 px-1 sm:px-2 pt-0 pb-1 mb-1'
        }`}
      >
        {/* Floating Unified Search Bar */}
        <AppSearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder={isEnglish ? 'Search sections, tafsir, radio, rulings, or dhikr...' : 'ابحث في المصحف، التفسير، الإذاعات، الفرائض، أو الأذكار...'}
          isScrolled={isScrolled}
          themeStyle={settings.appStyle}
          size="md"
          trailing={
            <div className="flex items-center gap-1.5 shrink-0">
              {/* Interactive Refresh Icon Button */}
              <button
                type="button"
                onClick={() => {
                  if (!isRefreshing) executeRefresh();
                }}
                disabled={isRefreshing}
                className="w-7 h-7 rounded-full bg-slate-100/80 dark:bg-white/[0.08] hover:bg-blue-50 dark:hover:bg-blue-950/40 text-[#747775] dark:text-[#8e918f] hover:text-blue-600 dark:hover:text-blue-400 flex items-center justify-center transition-all active:scale-85 cursor-pointer"
                title={isEnglish ? 'Pull down or tap to refresh' : 'اسحب للأسفل أو انقر للتحديث'}
              >
                <RefreshCw className={`w-3.5 h-3.5 transition-transform ${isRefreshing ? 'animate-spin text-blue-500' : ''}`} />
              </button>

              {/* Floating Pill indicator on scroll */}
              {isScrolled && (
                <div className={`hidden sm:flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                  isRawdah
                    ? 'text-emerald-300 bg-emerald-500/15 border-emerald-500/25'
                    : isLuxe
                    ? 'text-amber-300 bg-amber-500/15 border-amber-500/25'
                    : 'text-blue-600 dark:text-blue-400 bg-blue-500/10 dark:bg-blue-400/10 border-blue-500/20'
                }`}>
                  <Sparkles className="w-3 h-3 animate-spin" style={{ animationDuration: '4s' }} />
                  <span>{isEnglish ? 'Floating' : 'عائم'}</span>
                </div>
              )}
            </div>
          }
        />

        {/* 🏷️ Filter Chips inside the floating header */}
        <div className="w-full flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-2 pb-0.5">
          {[
            { id: 'all', label: isEnglish ? 'All' : 'الكل', count: categoryCounts.all },
            { id: 'worship', label: isEnglish ? 'Worship' : 'العبادات', count: categoryCounts.worship },
            { id: 'knowledge', label: isEnglish ? 'Knowledge' : 'المعرفة والفرائض', count: categoryCounts.knowledge },
            { id: 'tools', label: isEnglish ? 'Tools' : 'الأدوات والبطاقات', count: categoryCounts.tools },
            { id: 'favorites', label: isEnglish ? 'Favorites ⭐' : 'المفضلة ⭐', count: categoryCounts.favorites },
          ].map(cat => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  triggerHaptic('selection');
                  setActiveCategory(cat.id as any);
                }}
                className={`h-7.5 px-3 rounded-full text-[11.5px] font-bold flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer shrink-0 active:scale-95 border ${
                  isActive
                    ? isRawdah
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-xs border-emerald-400/40'
                      : isLuxe
                      ? 'bg-gradient-to-r from-amber-600 to-yellow-600 text-white shadow-xs border-amber-400/40'
                      : 'bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] border-transparent shadow-2xs'
                    : 'bg-white/90 hover:bg-white dark:bg-[#1e1f24] dark:hover:bg-[#282a33] text-[#444746] dark:text-[#c4c7c5] border-slate-200/60 dark:border-white/[0.04]'
                }`}
              >
                {isActive && <Check className="w-3 h-3 stroke-[2.5]" />}
                <span>{cat.label}</span>
                <span className={`text-[9.5px] font-mono px-1.5 py-0.2 rounded-full ${
                  isActive ? 'bg-black/20 text-white dark:text-[#041e49]' : 'bg-black/5 dark:bg-white/10 text-[#747775] dark:text-[#8e918f]'
                }`}>
                  {isEnglish ? cat.count : toArabicNumerals(cat.count)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Elastic rubber-band container for quick actions & sections */}
      <motion.div
        style={{
          transform: isPulling || pullDistance > 0 ? `translateY(${pullDistance * 0.38}px)` : undefined
        }}
        transition={{ type: "spring", stiffness: 350, damping: 28 }}
        className="flex flex-col gap-3.5"
      >

      {/* 🎴 5. UNIFIED ICON SYSTEM FOR SECTIONS WITH LABELS */}
      <motion.div 
        key="icon-sections-grid"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={M3_SPRINGS.expressiveSpatial}
        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-3.5"
      >
        {filteredSections.map((item, index) => {
          const Icon = item.icon;
          const isFav = favorites.includes(item.id);

          return (
            <motion.div
              key={item.id}
              whileHover={{ y: -3, scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              transition={M3_SPRINGS.expressiveTouch}
              onClick={() => handleItemClick(item)}
              className="group relative rounded-[26px] p-3.5 sm:p-4 flex flex-col items-center justify-between text-center cursor-pointer transition-all duration-200 select-none min-h-[140px] sm:min-h-[150px] border border-slate-200/60 dark:border-white/[0.06] bg-[#f0f4f9] dark:bg-[#1e1f24] hover:bg-[#e8edf5] dark:hover:bg-[#282a33] shadow-2xs hover:shadow-sm"
            >
              {/* Bookmark Star Button */}
              <button
                type="button"
                onClick={(e) => toggleFavorite(item.id, e)}
                title={isFav ? (isEnglish ? 'Remove favorite' : 'إزالة من المفضلة') : (isEnglish ? 'Add favorite' : 'إضافة للمفضلة')}
                className={`absolute top-2 end-2 p-1 rounded-full transition-all z-10 ${
                  isFav
                    ? 'text-amber-500 opacity-100'
                    : 'text-[#747775] opacity-0 group-hover:opacity-100 hover:text-amber-500'
                }`}
              >
                <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-amber-500' : ''}`} />
              </button>

              {/* Sub-items count pill */}
              {item.subItemsCount && (
                <span className="absolute top-2 start-2 text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-white/80 dark:bg-black/40 text-[#0b57d0] dark:text-[#a8c7fa] border border-[#a8c7fa]/30 shadow-2xs">
                  {isEnglish ? `${item.subItemsCount} in 1` : `${toArabicNumerals(item.subItemsCount)} أقسام`}
                </span>
              )}

              {/* M3 Tactile Organic Shape Icon Box */}
              <div className="mt-2 transition-transform group-hover:scale-110 duration-200">
                <M3ExpressiveIcon
                  icon={<Icon className="w-6 h-6 sm:w-7 sm:h-7" size={26} />}
                  shape={item.m3Shape || index}
                  size={52}
                  fillColor={item.m3IconBgLightHex}
                  iconColor={item.m3IconColorLightHex}
                />
              </div>

              {/* Title & Badge */}
              <div className="w-full flex flex-col items-center mt-2 text-center px-1">
                <h3 className="text-[12.5px] sm:text-[13.5px] font-bold text-[#1f1f1f] dark:text-[#e3e3e3] group-hover:text-[#0b57d0] dark:group-hover:text-[#a8c7fa] transition-colors leading-snug break-words">
                  {isEnglish ? item.titleEn : item.title}
                </h3>
                <span className="text-[10px] font-medium text-[#747775] dark:text-[#8e918f] mt-0.5 leading-tight break-words">
                  {isEnglish ? item.badgeEn : item.badge}
                </span>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Empty State */}
      {filteredSections.length === 0 && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full p-8 rounded-[24px] bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/50 dark:border-white/[0.04] text-center flex flex-col items-center justify-center gap-2.5 mt-2 shadow-2xs"
        >
          <div className="w-13 h-13 rounded-[16px] bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff] flex items-center justify-center shadow-2xs">
            <Search className="w-6 h-6" />
          </div>
          <h4 className="text-[15px] font-bold text-[#1f1f1f] dark:text-[#e3e3e3]">
            {isEnglish ? 'No matching sections found' : 'لم يتم العثور على أي قسم مطابق'}
          </h4>
          <p className="text-xs text-[#747775] dark:text-[#8e918f] max-w-sm">
            {isEnglish ? 'Please check your search query or reset category filters.' : 'يرجى التأكد من كتابة اسم القسم بشكل صحيح أو إلغاء التصفية الحالية.'}
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setActiveCategory('all');
            }}
            className="px-5 h-9 rounded-full bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] text-xs font-bold transition-all cursor-pointer shadow-2xs active:scale-98 mt-1"
          >
            {isEnglish ? 'Reset Filters' : 'إعادة تعيين البحث'}
          </button>
        </motion.div>
      )}
      </motion.div>

      {/* 🌟 4 CONSOLIDATED HUB POPUP MODALS */}
      <TrackerHubModal
        isOpen={isTrackerHubOpen}
        onClose={() => setIsTrackerHubOpen(false)}
        onSelectOption={(viewId) => {
          if (onOpenView) onOpenView(viewId);
        }}
        isEnglish={isEnglish}
      />

      <ObligationsHubModal
        isOpen={isObligationsHubOpen}
        onClose={() => setIsObligationsHubOpen(false)}
        onSelectOption={(viewId) => {
          if (onOpenView) onOpenView(viewId);
        }}
        isEnglish={isEnglish}
      />

      <QuranHubModal
        isOpen={isQuranHubOpen}
        onClose={() => setIsQuranHubOpen(false)}
        onNavigateTab={onNavigate}
        onOpenView={(viewId) => {
          if (onOpenView) onOpenView(viewId);
        }}
        onOpenAyahModal={() => setIsAyahModalOpen(true)}
        isEnglish={isEnglish}
      />

      <KnowledgeHubModal
        isOpen={isKnowledgeHubOpen}
        onClose={() => setIsKnowledgeHubOpen(false)}
        onNavigateTab={onNavigate}
        onOpenView={(viewId) => {
          if (onOpenView) onOpenView(viewId);
        }}
        isEnglish={isEnglish}
      />

      {/* Material 3 Quick Action Dialogs */}
      <RandomAyahModal
        isOpen={isAyahModalOpen}
        onClose={() => setIsAyahModalOpen(false)}
        isEnglish={isEnglish}
        onNavigateMushaf={() => {
          setIsAyahModalOpen(false);
          onNavigate('quran');
        }}
      />

      <RandomDuaModal
        isOpen={isDuaModalOpen}
        onClose={() => setIsDuaModalOpen(false)}
        isEnglish={isEnglish}
      />

      <RandomDeedModal
        isOpen={isDeedModalOpen}
        onClose={() => setIsDeedModalOpen(false)}
        isEnglish={isEnglish}
      />

      {/* Google Maps Nearby Mosques Full Explorer Modal */}
      <NearbyMosquesModal
        isOpen={isMosquesModalOpen}
        onClose={() => setIsMosquesModalOpen(false)}
        userCoords={null}
        settings={settings}
        isEnglish={isEnglish}
      />
    </div>
  );
};

export default SectionsTab;
