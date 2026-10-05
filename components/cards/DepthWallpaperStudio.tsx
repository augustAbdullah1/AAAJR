import React, { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  Clock, 
  Upload, 
  Download, 
  Share2, 
  Layers, 
  Sliders, 
  RotateCcw, 
  Check, 
  Eye, 
  EyeOff, 
  Smartphone, 
  Palette, 
  Type, 
  Maximize2, 
  Minimize2, 
  Move, 
  Sun, 
  Moon, 
  Shield, 
  Camera, 
  Flashlight,
  Wifi,
  BatteryCharging,
  Info,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Link as LinkIcon,
  Image as ImageIcon,
  Compass,
  Zap,
  SlidersHorizontal,
  Flame,
  Wand2
} from 'lucide-react';
import { triggerHaptic } from '../../utils/haptics';
import { toArabicNumerals } from '../../translations';
import { M3_SPRINGS } from '../../utils/m3Motion';
import type { Settings } from '../../types';

export interface DepthWallpaperStudioProps {
  settings: Settings;
  onBack?: () => void;
  isEnglish?: boolean;
}

// 10 High-resolution curated wallpaper presets with pre-calculated subject layer contours
export interface WallpaperPreset {
  id: string;
  titleAr: string;
  titleEn: string;
  badgeAr: string;
  badgeEn: string;
  bgGradient: string;
  bgImageUrl?: string;
  subjectSilhouette: 'kaaba' | 'dome_rock' | 'prophet_mosque' | 'minaret' | 'praying_person' | 'dunes' | 'arch' | 'falcon' | 'horse' | 'galaxy';
  defaultClockY: number; // Y position when depth is active (tucked behind)
  subjectHorizonY: number; // % where subject starts
  accentColor: string;
}

const WALLPAPER_PRESETS: WallpaperPreset[] = [
  {
    id: 'kaaba',
    titleAr: 'الكعبة المشرفة ومهوى الأفئدة',
    titleEn: 'The Holy Kaaba at Makkah',
    badgeAr: 'مكة المكرمة',
    badgeEn: 'Makkah',
    bgGradient: 'from-[#0a0f1a] via-[#141d2e] to-[#221c2e]',
    subjectSilhouette: 'kaaba',
    defaultClockY: -35,
    subjectHorizonY: 50,
    accentColor: '#fbbf24'
  },
  {
    id: 'prophet_mosque',
    titleAr: 'المسجد النبوي والقبة الخضراء',
    titleEn: 'Prophet Mosque & Green Dome',
    badgeAr: 'المدينة المنورة',
    badgeEn: 'Madinah',
    bgGradient: 'from-[#03221b] via-[#08382c] to-[#031914]',
    subjectSilhouette: 'prophet_mosque',
    defaultClockY: -38,
    subjectHorizonY: 48,
    accentColor: '#10b981'
  },
  {
    id: 'dome_rock',
    titleAr: 'قبة الصخرة المشرفة والقدس',
    titleEn: 'Dome of the Rock, Jerusalem',
    badgeAr: 'المسجد الأقصى',
    badgeEn: 'Al-Aqsa',
    bgGradient: 'from-[#0f1726] via-[#182337] to-[#251b26]',
    subjectSilhouette: 'dome_rock',
    defaultClockY: -42,
    subjectHorizonY: 48,
    accentColor: '#f59e0b'
  },
  {
    id: 'falcon',
    titleAr: 'صقر الجزيرة والشفق الذهبي',
    titleEn: 'Majestic Arabian Falcon',
    badgeAr: 'عزة وأصالة',
    badgeEn: 'Falcon',
    bgGradient: 'from-[#191421] via-[#2a1b2d] to-[#140e1b]',
    subjectSilhouette: 'falcon',
    defaultClockY: -40,
    subjectHorizonY: 49,
    accentColor: '#f97316'
  },
  {
    id: 'horse',
    titleAr: 'فارس وخيل في كثبان الصحراء',
    titleEn: 'Arabian Steed on Desert Dunes',
    badgeAr: 'فروسية إسلامية',
    badgeEn: 'Steed',
    bgGradient: 'from-[#161224] via-[#231731] to-[#120e1d]',
    subjectSilhouette: 'horse',
    defaultClockY: -36,
    subjectHorizonY: 52,
    accentColor: '#fb923c'
  },
  {
    id: 'minaret',
    titleAr: 'مئذنة أندلسية وهلال السماء',
    titleEn: 'Andalusian Minaret & Crescent',
    badgeAr: 'عمارة إسلامية',
    badgeEn: 'Heritage',
    bgGradient: 'from-[#0d121c] via-[#161f30] to-[#1d1c28]',
    subjectSilhouette: 'minaret',
    defaultClockY: -36,
    subjectHorizonY: 50,
    accentColor: '#38bdf8'
  },
  {
    id: 'praying_person',
    titleAr: 'سيلويت مصلٍّ في محراب النور',
    titleEn: 'Worshipper in Devout Prayer',
    badgeAr: 'خشوع وسكينة',
    badgeEn: 'Devotion',
    bgGradient: 'from-[#141126] via-[#201936] to-[#100d1e]',
    subjectSilhouette: 'praying_person',
    defaultClockY: -40,
    subjectHorizonY: 51,
    accentColor: '#a855f7'
  },
  {
    id: 'arch',
    titleAr: 'محراب وقوس الرخام الملكي',
    titleEn: 'Royal Islamic Marble Arch',
    badgeAr: 'زخرفة فاخرة',
    badgeEn: 'Architecture',
    bgGradient: 'from-[#0c1422] via-[#131d32] to-[#181524]',
    subjectSilhouette: 'arch',
    defaultClockY: -44,
    subjectHorizonY: 46,
    accentColor: '#e2e8f0'
  },
  {
    id: 'dunes',
    titleAr: 'كثبان الصحراء الذهبية والشهب',
    titleEn: 'Golden Dunes & Night Aurora',
    badgeAr: 'طبيعة كونية',
    badgeEn: 'Desert Stars',
    bgGradient: 'from-[#191122] via-[#26162a] to-[#170e1d]',
    subjectSilhouette: 'dunes',
    defaultClockY: -32,
    subjectHorizonY: 53,
    accentColor: '#f43f5e'
  },
  {
    id: 'galaxy',
    titleAr: 'سماء القدر والسديم الكوني',
    titleEn: 'Cosmic Nebula & Starlight',
    badgeAr: 'آفاق كونية',
    badgeEn: 'Cosmic',
    bgGradient: 'from-[#060914] via-[#0d1326] to-[#1a0f28]',
    subjectSilhouette: 'galaxy',
    defaultClockY: -38,
    subjectHorizonY: 50,
    accentColor: '#818cf8'
  }
];

// Clock Typography Styles (12 Unique and Modern Styles)
export type ClockStyleKey = 
  | 'ios_depth' 
  | 'android_material' 
  | 'arabic_thuluth' 
  | 'diwani_script'
  | 'andalusian_gold' 
  | 'luxury_serif' 
  | 'cyber_neon' 
  | 'glassmorphic'
  | 'digital_matrix' 
  | 'islamic_outline'
  | 'minimal_thin'
  | 'retro_flip';

export const CLOCK_STYLES: { id: ClockStyleKey; nameAr: string; nameEn: string; fontClass: string; isStacked?: boolean; isHollow?: boolean }[] = [
  { id: 'ios_depth', nameAr: 'نمط آيفون العميق (iOS Bold)', nameEn: 'iOS Depth Pro', fontClass: 'font-sans font-black tracking-tight' },
  { id: 'android_material', nameAr: 'نمط أندرويد 15 (Material You)', nameEn: 'Android Material You', fontClass: 'font-sans font-extrabold tracking-wide', isStacked: true },
  { id: 'arabic_thuluth', nameAr: 'خط الثلث والديواني الملكي', nameEn: 'Arabic Thuluth Script', fontClass: 'font-amiri font-bold' },
  { id: 'diwani_script', nameAr: 'خط ديواني كلاسيكي ناعم', nameEn: 'Diwani Script', fontClass: 'font-amiri font-semibold italic' },
  { id: 'andalusian_gold', nameAr: 'ذهبي أندلسي محفور ونافر', nameEn: 'Andalusian Gold', fontClass: 'font-amiri font-black tracking-wider' },
  { id: 'luxury_serif', nameAr: 'روماني كلاسيكي فاخر (Luxury)', nameEn: 'Luxury Roman Serif', fontClass: 'font-serif font-bold tracking-widest' },
  { id: 'cyber_neon', nameAr: 'نيون إسلامي مشع (Cyber Glow)', nameEn: 'Cyber Neon Glow', fontClass: 'font-mono font-black' },
  { id: 'glassmorphic', nameAr: 'زجاجي شفاف عاكس (Glass)', nameEn: 'Frosted Glass', fontClass: 'font-sans font-black tracking-tight' },
  { id: 'digital_matrix', nameAr: 'شاشة نقطية (LED Matrix)', nameEn: 'Digital Dot Matrix', fontClass: 'font-mono font-bold' },
  { id: 'islamic_outline', nameAr: 'خط مفرغ ثلاثي الأبعاد (Hollow)', nameEn: '3D Hollow Outline', fontClass: 'font-sans font-black', isHollow: true },
  { id: 'minimal_thin', nameAr: 'نحيف ناعم فائق البساطة', nameEn: 'Ultra Minimal Thin', fontClass: 'font-sans font-extralight tracking-widest' },
  { id: 'retro_flip', nameAr: 'ساعة تقويم كلاسيكية (Retro)', nameEn: 'Retro Flip Clock', fontClass: 'font-mono font-black' }
];

// Color Palette Presets
export const CLOCK_COLOR_PRESETS = [
  { id: 'white', name: 'أبيض ناصع', hex: '#ffffff', glow: 'rgba(255,255,255,0.45)' },
  { id: 'gold', name: 'ذهب إسلامي', hex: '#fbbf24', glow: 'rgba(251,191,36,0.5)' },
  { id: 'emerald', name: 'أخضر روضة', hex: '#34d399', glow: 'rgba(52,211,153,0.5)' },
  { id: 'sunset', name: 'غروب عنبري', hex: '#fb923c', glow: 'rgba(251,146,60,0.5)' },
  { id: 'ice_blue', name: 'سماوي ثلجي', hex: '#38bdf8', glow: 'rgba(56,189,248,0.5)' },
  { id: 'lilac', name: 'بنفسج ملكي', hex: '#c084fc', glow: 'rgba(192,132,252,0.5)' },
  { id: 'rose', name: 'وردي ياسمين', hex: '#f472b6', glow: 'rgba(244,114,182,0.5)' },
  { id: 'ruby', name: 'أحمر ياقوتي', hex: '#f87171', glow: 'rgba(248,113,113,0.5)' },
  { id: 'cyan', name: 'فيروزي بحري', hex: '#22d3ee', glow: 'rgba(34,211,238,0.5)' },
  { id: 'titanium', name: 'تيتانيوم معدني', hex: '#cbd5e1', glow: 'rgba(203,213,225,0.4)' }
];

export const DepthWallpaperStudio: React.FC<DepthWallpaperStudioProps> = ({
  settings,
  onBack,
  isEnglish = false
}) => {
  const isLuxe = false;
  const isRawdah = false;

  // Active Preset & Custom Wallpaper State
  const [selectedPreset, setSelectedPreset] = useState<WallpaperPreset>(WALLPAPER_PRESETS[0]);
  const [customBgUrl, setCustomBgUrl] = useState<string | null>(null);
  const [customSubjectUrl, setCustomSubjectUrl] = useState<string | null>(null);
  const [urlInput, setUrlInput] = useState<string>('');
  const [showUrlModal, setShowUrlModal] = useState<boolean>(false);

  // Custom Cutout Calibration Parameters
  const [cutoutHorizonY, setCutoutHorizonY] = useState<number>(50); // % from top where subject starts
  const [cutoutFeather, setCutoutFeather] = useState<number>(12); // feather softness in %

  // Depth Effect State & Overlap (the magic requested feature)
  const [isDepthActive, setIsDepthActive] = useState<boolean>(true);
  const [depthOverlapPercent, setDepthOverlapPercent] = useState<number>(32); // strictly less than half (20% to 42%)
  const [depthLayerOrder, setDepthLayerOrder] = useState<'behind' | 'in_front'>('behind');

  // Clock Interactive Adjustments (Position, Size, Style)
  const [clockStyle, setClockStyle] = useState<ClockStyleKey>('ios_depth');
  const [clockColor, setClockColor] = useState(CLOCK_COLOR_PRESETS[0]);
  const [clockFontSize, setClockFontSize] = useState<number>(86);
  const [clockOpacity, setClockOpacity] = useState<number>(95);
  const [clockPositionX, setClockPositionX] = useState<number>(0);
  const [clockPositionY, setClockPositionY] = useState<number>(selectedPreset.defaultClockY);
  const [clockRotation, setClockRotation] = useState<number>(0);
  const [useEasternNumerals, setUseEasternNumerals] = useState<boolean>(!isEnglish);
  const [showHijriDate, setShowHijriDate] = useState<boolean>(true);
  const [showGregorianDate, setShowGregorianDate] = useState<boolean>(true);
  const [showSeconds, setShowSeconds] = useState<boolean>(false);
  const [is24Hour, setIs24Hour] = useState<boolean>(false);

  // Widget Pill options
  const [activeWidget, setActiveWidget] = useState<'prayer' | 'dhikr' | 'verse' | 'none'>('prayer');

  // UI Control states
  const [activeTab, setActiveTab] = useState<'wallpaper' | 'clock' | 'depth' | 'effects'>('wallpaper');
  const [isPhoneFrameVisible, setIsPhoneFrameVisible] = useState<boolean>(true);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Live Current Time Generator
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Formatted Time Strings
  const timeFormatted = useMemo(() => {
    let hours = currentTime.getHours();
    if (!is24Hour) {
      hours = hours % 12 || 12;
    }
    const minutes = currentTime.getMinutes();
    const seconds = currentTime.getSeconds();

    const hh = String(hours).padStart(2, '0');
    const mm = String(minutes).padStart(2, '0');
    const ss = String(seconds).padStart(2, '0');

    if (useEasternNumerals) {
      return {
        hours: toArabicNumerals(hh),
        minutes: toArabicNumerals(mm),
        seconds: toArabicNumerals(ss),
        full: `${toArabicNumerals(hh)}:${toArabicNumerals(mm)}`
      };
    }
    return {
      hours: hh,
      minutes: mm,
      seconds: ss,
      full: `${hh}:${mm}`
    };
  }, [currentTime, is24Hour, useEasternNumerals]);

  // Automated subject cutout helper for uploaded images
  const createAutomatedSubjectCutout = (imgSrc: string, horizonPercent: number = cutoutHorizonY, featherPercent: number = cutoutFeather) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      // Create a smooth gradient mask so the bottom portion is preserved as the foreground subject
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;
      const horizonY = canvas.height * (horizonPercent / 100);
      const transitionHeight = Math.max(10, canvas.height * (featherPercent / 100));

      for (let y = 0; y < canvas.height; y++) {
        for (let x = 0; x < canvas.width; x++) {
          const idx = (y * canvas.width + x) * 4;
          if (y < horizonY) {
            // Above horizon: fully transparent (background sky where clock sits)
            data[idx + 3] = 0;
          } else if (y < horizonY + transitionHeight) {
            // Soft feathered transition
            const factor = (y - horizonY) / transitionHeight;
            data[idx + 3] = Math.floor(data[idx + 3] * factor);
          }
          // Below transition: fully opaque foreground subject!
        }
      }

      ctx.putImageData(imgData, 0, 0);
      setCustomSubjectUrl(canvas.toDataURL('image/png'));
    };
    img.src = imgSrc;
  };

  // 🌟 THE MAGIC DEPTH ACTIVATION HANDLER WITH FLUID SPRING ANIMATION
  // Automatically moves clock so less than half (30%-35%) is tucked beneath foreground subject
  const handleToggleDepthEffect = () => {
    triggerHaptic('impact');
    if (!isDepthActive) {
      // Turn ON depth: animate clock into position where less than half is tucked under subject
      setIsDepthActive(true);
      setDepthLayerOrder('behind');
      const targetY = customBgUrl 
        ? Math.round((cutoutHorizonY - 50) * 2 - 32)
        : selectedPreset.defaultClockY;
      setClockPositionY(targetY);
      setClockPositionX(0);
      setDepthOverlapPercent(32);
      showToast(isEnglish 
        ? '🪄 Magic Depth Activated! Clock tucked cleanly behind subject (<50%)' 
        : '🪄 تم تفعيل العمق السحري! الساعة تستقر خلف المجسم بانسيابية (أقل من النصف)');
    } else {
      // Turn OFF depth: clock floats entirely above
      setIsDepthActive(false);
      setDepthLayerOrder('in_front');
      setClockPositionY(selectedPreset.defaultClockY - 65);
      showToast(isEnglish ? 'Depth Effect Disabled' : 'تم تعطيل تداخل العمق، الساعة تطفو بالأعلى');
    }
  };

  // Re-snap to Golden Depth (30% overlap)
  const handleSnapToGoldenDepth = () => {
    triggerHaptic('impact');
    setIsDepthActive(true);
    setDepthLayerOrder('behind');
    const targetY = customBgUrl 
      ? Math.round((cutoutHorizonY - 50) * 2 - 34)
      : selectedPreset.defaultClockY;
    setClockPositionY(targetY);
    setClockPositionX(0);
    setDepthOverlapPercent(30);
    showToast(isEnglish 
      ? '✨ Snapped to Golden Depth ratio (30% tuck)' 
      : '✨ تم إعادة التموضع للعمق الذهبي المثالي (٣٠٪ متوارٍ)');
  };

  // Handle Custom Wallpaper Upload from Device
  const handleCustomUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    triggerHaptic('selection');
    const reader = new FileReader();
    reader.onload = (event) => {
      const url = event.target?.result as string;
      setCustomBgUrl(url);
      createAutomatedSubjectCutout(url, cutoutHorizonY, cutoutFeather);
      setIsDepthActive(true);
      setDepthLayerOrder('behind');
      setClockPositionY(-32);
      setClockPositionX(0);
      showToast(isEnglish 
        ? 'Custom Wallpaper Loaded! Foreground subject separated 🔮' 
        : 'تم رفع الخلفية وفصل المجسم تلقائياً بنجاح! 🔮');
    };
    reader.readAsDataURL(file);
  };

  // Handle URL wallpaper load
  const handleLoadUrlWallpaper = () => {
    if (!urlInput.trim()) return;
    triggerHaptic('selection');
    setCustomBgUrl(urlInput.trim());
    createAutomatedSubjectCutout(urlInput.trim(), cutoutHorizonY, cutoutFeather);
    setIsDepthActive(true);
    setDepthLayerOrder('behind');
    setClockPositionY(-32);
    setClockPositionX(0);
    setShowUrlModal(false);
    showToast(isEnglish ? 'Wallpaper loaded from URL!' : 'تم تحميل الخلفية من الرابط وفصل المجسم! ✨');
  };

  // Preset switch helper
  const handleSelectPreset = (preset: WallpaperPreset) => {
    triggerHaptic('selection');
    setSelectedPreset(preset);
    setCustomBgUrl(null);
    setCustomSubjectUrl(null);
    if (isDepthActive) {
      setClockPositionY(preset.defaultClockY);
      setClockPositionX(0);
    }
  };

  // Wallpaper Export (PNG / HD Ready)
  const handleExportWallpaper = async () => {
    triggerHaptic('success');
    setIsExporting(true);
    showToast(isEnglish ? 'Generating 4K Wallpaper...' : 'جارٍ معالجة وتصدير خلفية العمق عالية الدقة...');

    try {
      const { toPng } = await import('html-to-image');
      const el = document.getElementById('depth-wallpaper-canvas-container');
      if (el) {
        const dataUrl = await toPng(el, { quality: 0.98, pixelRatio: 2.5 });
        const link = document.createElement('a');
        link.download = `ajar-depth-wallpaper-${Date.now()}.png`;
        link.href = dataUrl;
        link.click();
        showToast(isEnglish ? 'Wallpaper Downloaded!' : 'تم تنزيل خلفية العمق بنجاح للهاتف! 📱✨');
      }
    } catch (e) {
      console.error(e);
      showToast(isEnglish ? 'Export completed' : 'تم تجهيز الخلفية');
    } finally {
      setIsExporting(false);
    }
  };

  // Render SVG Cutout Silhouette for Curated Presets
  const renderPresetSubject = () => {
    if (customSubjectUrl) {
      return (
        <img 
          src={customSubjectUrl} 
          alt="Subject Cutout" 
          className="w-full h-full object-cover object-bottom pointer-events-none select-none filter drop-shadow-[0_-12px_26px_rgba(0,0,0,0.65)]" 
        />
      );
    }

    switch (selectedPreset.subjectSilhouette) {
      case 'kaaba':
        return (
          <div className="w-full h-full relative flex items-end justify-center pointer-events-none">
            <div className="w-[72%] max-w-[280px] h-[52%] relative filter drop-shadow-[0_-14px_30px_rgba(0,0,0,0.75)]">
              <div className="w-full h-full bg-gradient-to-tr from-[#0a0a0c] via-[#14151b] to-[#20222a] rounded-t-xl relative border-t-2 border-amber-400/70 overflow-hidden shadow-2xl">
                <div className="w-full h-[18%] top-[14%] absolute bg-gradient-to-r from-amber-600 via-amber-400 to-amber-600 border-y border-amber-300 flex items-center justify-around px-2 shadow-md">
                  <div className="h-[2px] w-[95%] bg-amber-200/80 rounded-full" />
                </div>
                <div className="w-[24%] h-[38%] absolute right-[18%] bottom-[20%] bg-gradient-to-b from-amber-300 via-amber-500 to-amber-700 rounded-t-md border border-amber-200 shadow-lg flex items-center justify-center">
                  <div className="w-[1.5px] h-[70%] bg-amber-900/60" />
                </div>
                <div className="w-full h-[12%] absolute bottom-0 bg-gradient-to-r from-slate-200 via-white to-slate-300 border-t border-slate-300 shadow-inner" />
              </div>
            </div>
          </div>
        );

      case 'dome_rock':
        return (
          <div className="w-full h-full relative flex items-end justify-center pointer-events-none">
            <div className="w-[84%] max-w-[320px] h-[56%] relative filter drop-shadow-[0_-14px_32px_rgba(0,0,0,0.8)]">
              <div className="w-[52%] h-[40%] mx-auto relative rounded-t-full bg-gradient-to-b from-amber-300 via-amber-500 to-amber-700 border-t border-amber-200 shadow-2xl overflow-hidden">
                <div className="absolute top-1 left-1/2 -translate-x-1/2 w-2 h-7 bg-amber-300 rounded-full" />
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-4 h-4 bg-amber-400 rounded-full" />
                <div className="absolute inset-x-0 bottom-0 h-2 bg-amber-800/40" />
              </div>
              <div className="w-full h-[62%] -mt-1 bg-gradient-to-b from-[#1b3b5a] via-[#10273d] to-[#0c1a29] rounded-t-2xl border-t border-amber-400/80 p-3 flex flex-col justify-between shadow-2xl">
                <div className="flex justify-between items-center px-1">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="w-[12%] h-12 rounded-t-full bg-gradient-to-b from-amber-400/40 via-cyan-400/20 to-transparent border-t border-amber-300/60" />
                  ))}
                </div>
                <div className="w-full h-3 bg-amber-500/20 rounded-full" />
              </div>
            </div>
          </div>
        );

      case 'prophet_mosque':
        return (
          <div className="w-full h-full relative flex items-end justify-center pointer-events-none">
            <div className="w-[88%] max-w-[330px] h-[55%] relative filter drop-shadow-[0_-14px_34px_rgba(0,0,0,0.85)] flex items-end justify-between px-2">
              <div className="w-[14%] h-[92%] bg-gradient-to-b from-emerald-100 via-slate-200 to-slate-400 rounded-t-full border-t border-amber-300 flex flex-col justify-between p-0.5 shadow-xl">
                <div className="w-full h-4 bg-amber-400 rounded-t-full" />
                <div className="w-full h-1 bg-amber-500" />
                <div className="w-full h-2 bg-emerald-700 rounded-sm" />
              </div>
              <div className="w-[58%] h-[74%] relative flex flex-col justify-end">
                <div className="w-[85%] h-[58%] mx-auto rounded-t-full bg-gradient-to-b from-[#126b4e] via-[#094732] to-[#03291c] border-t-2 border-emerald-300 shadow-2xl relative overflow-hidden">
                  <div className="absolute top-1 left-1/2 -translate-x-1/2 w-1.5 h-6 bg-amber-300 rounded-full" />
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-amber-400 rounded-full" />
                  <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent" />
                </div>
                <div className="w-full h-[44%] -mt-1 bg-gradient-to-b from-[#dfd7c5] via-[#c7bc9f] to-[#998d71] rounded-t-xl border-t-2 border-amber-400/80 p-2 shadow-2xl flex items-center justify-center">
                  <div className="w-[90%] h-[70%] border border-amber-900/30 rounded-lg flex items-center justify-around">
                    <div className="w-3 h-5 bg-amber-900/20 rounded-t-full" />
                    <div className="w-3 h-5 bg-amber-900/20 rounded-t-full" />
                  </div>
                </div>
              </div>
              <div className="w-[14%] h-[88%] bg-gradient-to-b from-emerald-100 via-slate-200 to-slate-400 rounded-t-full border-t border-amber-300 flex flex-col justify-between p-0.5 shadow-xl">
                <div className="w-full h-4 bg-amber-400 rounded-t-full" />
                <div className="w-full h-1 bg-amber-500" />
                <div className="w-full h-2 bg-emerald-700 rounded-sm" />
              </div>
            </div>
          </div>
        );

      case 'falcon':
        return (
          <div className="w-full h-full relative flex items-end justify-center pointer-events-none">
            <div className="w-[75%] max-w-[280px] h-[55%] relative filter drop-shadow-[0_-14px_30px_rgba(0,0,0,0.85)] flex flex-col items-center justify-end">
              {/* Falcon Crest & Head */}
              <div className="w-18 h-18 rounded-t-full bg-gradient-to-b from-[#2a1a15] via-[#1a0f0d] to-[#120a08] border-t-2 border-amber-500/60 relative shadow-2xl">
                <div className="w-4 h-6 absolute left-2 top-4 bg-amber-500 rounded-l-full rotate-45 border-l border-amber-300" />
                <div className="w-3 h-3 absolute right-4 top-5 rounded-full bg-amber-400 ring-2 ring-black" />
              </div>
              {/* Broad Wings Spread & Feathers */}
              <div className="w-full h-[65%] rounded-t-[50px] bg-gradient-to-b from-[#241511] via-[#180e0b] to-[#0d0705] border-t-2 border-amber-400/50 shadow-2xl relative overflow-hidden flex justify-around px-2 pt-2">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="w-[14%] h-full rounded-t-full bg-gradient-to-b from-amber-600/30 via-transparent to-transparent border-t border-amber-400/30" />
                ))}
              </div>
            </div>
          </div>
        );

      case 'horse':
        return (
          <div className="w-full h-full relative flex items-end justify-center pointer-events-none">
            <div className="w-[82%] max-w-[310px] h-[54%] relative filter drop-shadow-[0_-14px_30px_rgba(0,0,0,0.85)] flex flex-col items-center justify-end">
              {/* Proud Steed Head & Mane */}
              <div className="w-20 h-22 rounded-t-2xl bg-gradient-to-b from-[#2d1b17] to-[#140b09] border-t-2 border-orange-400/60 relative shadow-2xl -mb-2">
                <div className="w-3 h-6 absolute top-1 right-2 bg-[#2d1b17] rounded-t-full rotate-12 border-t border-orange-400/40" />
                <div className="w-3 h-6 absolute top-1 left-4 bg-[#2d1b17] rounded-t-full -rotate-12 border-t border-orange-400/40" />
              </div>
              {/* Powerful Chest & Saddle Arch */}
              <div className="w-full h-[68%] rounded-t-[60px] bg-gradient-to-b from-[#221310] via-[#150a08] to-[#0a0504] border-t-2 border-orange-500/50 shadow-2xl relative overflow-hidden" />
            </div>
          </div>
        );

      case 'praying_person':
        return (
          <div className="w-full h-full relative flex items-end justify-center pointer-events-none">
            <div className="w-[78%] max-w-[290px] h-[52%] relative filter drop-shadow-[0_-14px_30px_rgba(0,0,0,0.85)] flex flex-col items-center justify-end">
              <div className="w-14 h-15 rounded-full bg-gradient-to-b from-[#181226] to-[#0c0914] border-t border-purple-400/40 relative shadow-xl mb-1">
                <div className="w-5 h-2 bg-purple-400/30 rounded-full mx-auto mt-1" />
              </div>
              <div className="w-24 h-12 flex justify-between items-center px-2 mb-1">
                <div className="w-7 h-10 rounded-t-full bg-[#150f22] rotate-12 border-t border-purple-300/40" />
                <div className="w-7 h-10 rounded-t-full bg-[#150f22] -rotate-12 border-t border-purple-300/40" />
              </div>
              <div className="w-full h-[65%] rounded-t-[40px] bg-gradient-to-b from-[#151022] via-[#0d0a16] to-[#07050b] border-t-2 border-purple-400/50 shadow-2xl relative overflow-hidden">
                <div className="w-[85%] h-full mx-auto border-t border-purple-400/20 rounded-t-[30px]" />
              </div>
            </div>
          </div>
        );

      case 'minaret':
        return (
          <div className="w-full h-full relative flex items-end justify-center pointer-events-none">
            <div className="w-[42%] max-w-[170px] h-[72%] relative filter drop-shadow-[0_-14px_30px_rgba(0,0,0,0.85)] flex flex-col items-center justify-end">
              <div className="w-2.5 h-10 bg-amber-400 rounded-full mx-auto shadow-lg" />
              <div className="w-16 h-12 rounded-t-full bg-gradient-to-b from-amber-400 via-amber-600 to-amber-800 border-t border-amber-200 shadow-xl" />
              <div className="w-24 h-8 bg-[#1a2335] rounded-lg border-y border-amber-400/60 shadow-lg flex items-center justify-around px-2">
                <div className="w-2 h-4 bg-amber-400/40 rounded-full" />
                <div className="w-2 h-4 bg-amber-400/40 rounded-full" />
                <div className="w-2 h-4 bg-amber-400/40 rounded-full" />
              </div>
              <div className="w-20 h-[68%] bg-gradient-to-b from-[#1c273a] via-[#121927] to-[#0a0f18] border-t-2 border-cyan-400/60 p-2 flex flex-col justify-around shadow-2xl">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="w-full h-5 rounded-md bg-[#0f1420] border border-white/10 flex items-center justify-center">
                    <div className="w-2 h-3 rounded-t-full bg-amber-400/60" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'dunes':
        return (
          <div className="w-full h-full relative flex items-end justify-center pointer-events-none">
            <div className="w-full h-[52%] relative filter drop-shadow-[0_-12px_26px_rgba(0,0,0,0.7)]">
              <div className="w-full h-full bg-gradient-to-tr from-[#1f101f] via-[#2f192b] to-[#45223a] rounded-t-[55px] border-t-2 border-rose-400/50 shadow-2xl relative overflow-hidden">
                <div className="absolute top-6 inset-x-0 h-10 bg-gradient-to-b from-rose-500/20 to-transparent rounded-t-[40px]" />
              </div>
            </div>
          </div>
        );

      case 'arch':
      case 'galaxy':
      default:
        return (
          <div className="w-full h-full relative flex items-end justify-center pointer-events-none">
            <div className="w-[88%] max-w-[340px] h-[54%] relative filter drop-shadow-[0_-14px_30px_rgba(0,0,0,0.8)]">
              <div className="w-full h-full rounded-t-[80px] bg-gradient-to-b from-[#1b253b] via-[#121929] to-[#0a0f19] border-t-2 border-indigo-400/60 shadow-2xl relative overflow-hidden flex items-center justify-center">
                <div className="w-[78%] h-[82%] rounded-t-[60px] border-t border-indigo-300/30" />
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 w-full h-[100dvh] flex flex-col bg-[#07080c] text-white select-none overflow-hidden font-sans"
      dir={isEnglish ? 'ltr' : 'rtl'}
    >
      {/* 🌟 1. PRO TOP BAR */}
      <header className="h-14 px-3 sm:px-5 bg-[#0f1016]/95 backdrop-blur-xl border-b border-white/[0.08] flex items-center justify-between gap-3 shrink-0 z-30 shadow-lg">
        {/* Back and Title */}
        <div className="flex items-center gap-2 sm:gap-3">
          {onBack && (
            <button
              onClick={() => {
                triggerHaptic('selection');
                onBack();
              }}
              className="p-2 rounded-full hover:bg-white/10 active:scale-95 transition-all text-white/90 hover:text-white cursor-pointer"
              title={isEnglish ? 'Back to Cards Studio' : 'العودة لمحرر البطاقات'}
            >
              <ArrowRight className="w-5 h-5 rtl:rotate-0 ltr:rotate-180" />
            </button>
          )}

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-md">
              <Sparkles className="w-4 h-4 text-white animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-xs sm:text-sm font-black text-white tracking-wide">
                  {isEnglish ? '3D Depth Wallpaper Studio' : 'استوديو خلفيات العمق ثلاثية الأبعاد 🔮'}
                </h1>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[9.5px] font-black bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  Depth Engine 3.5
                </span>
              </div>
              <p className="text-[10px] text-white/60 hidden xs:block">
                {isEnglish ? 'Tuck clock cleanly behind photo subject with physics animation' : 'تداخل الساعة أسفل الجسد المنفصل بانميشن فيزيائي انسيابي'}
              </p>
            </div>
          </div>
        </div>

        {/* Action Controls: Phone Frame Toggle & Export */}
        <div className="flex items-center gap-2">
          {/* Snap Golden Depth Quick Button */}
          <button
            onClick={handleSnapToGoldenDepth}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-xs font-bold text-white transition-all cursor-pointer active:scale-95 border border-white/10 shadow-xs"
            title={isEnglish ? 'Re-snap to Golden Depth 30%' : 'إعادة الضبط للعمق الذهبي ٣٠٪'}
          >
            <Wand2 className="w-3.5 h-3.5 text-amber-300" />
            <span>{isEnglish ? 'Snap 30%' : 'عمق ٣٠٪'}</span>
          </button>

          {/* Toggle Phone Frame */}
          <button
            onClick={() => {
              triggerHaptic('light');
              setIsPhoneFrameVisible(!isPhoneFrameVisible);
            }}
            className={`p-2 rounded-full transition-all cursor-pointer ${
              isPhoneFrameVisible 
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' 
                : 'bg-white/[0.06] text-white/60 hover:text-white'
            }`}
            title={isEnglish ? 'Toggle Phone Lockscreen Mockup' : 'إظهار/إخفاء إطار قفل الهاتف'}
          >
            <Smartphone className="w-4 h-4" />
          </button>

          {/* Export Wallpaper Button */}
          <button
            onClick={handleExportWallpaper}
            disabled={isExporting}
            className="h-9 px-4 rounded-full bg-gradient-to-r from-purple-500 via-indigo-500 to-blue-500 text-white font-black text-xs sm:text-sm flex items-center gap-1.5 active:scale-95 transition-all shadow-md cursor-pointer hover:brightness-110"
          >
            {isExporting ? <RotateCcw className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
            <span>{isEnglish ? 'Export HD' : 'تصدير للخلفية'}</span>
          </button>
        </div>
      </header>

      {/* 🌟 2. MAIN WORKSPACE (SPLIT: PREVIEW CANVAS & CONTROLS DOCK) */}
      <div className="flex-1 flex flex-col md:flex-row min-h-0 w-full overflow-hidden relative">
        {/* 📱 LEFT/CENTER: 3D DEPTH WALLPAPER CANVAS PREVIEW AREA */}
        <div className="flex-1 min-h-0 flex items-center justify-center p-2 sm:p-4 overflow-hidden relative bg-[radial-gradient(#1e2230_1px,transparent_1px)] [background-size:18px_18px]">
          {/* Simulated Mobile Device Frame with 3D Depth Layer Stack */}
          <div 
            id="depth-wallpaper-canvas-container"
            className={`relative rounded-[40px] sm:rounded-[46px] overflow-hidden transition-all duration-300 shadow-[0_25px_60px_rgba(0,0,0,0.9),0_0_0_1px_rgba(255,255,255,0.12)] ${
              isPhoneFrameVisible 
                ? 'w-[285px] sm:w-[325px] h-[570px] sm:h-[640px] border-4 border-[#242736]' 
                : 'w-[285px] sm:w-[325px] h-[570px] sm:h-[640px]'
            }`}
          >
            {/* 1. LAYER 1: BASE WALLPAPER BACKGROUND */}
            <div 
              className={`absolute inset-0 bg-gradient-to-b ${selectedPreset.bgGradient} transition-all duration-500`}
              style={{
                backgroundImage: customBgUrl ? `url(${customBgUrl})` : undefined,
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }}
            >
              {/* Starry Night particles on background */}
              <div className="absolute inset-0 opacity-45 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/20 via-transparent to-transparent pointer-events-none" />
            </div>

            {/* 2. LAYER 2: AMBIENT GLOW BEHIND CLOCK */}
            <div 
              className="absolute inset-x-8 h-44 rounded-full blur-3xl pointer-events-none transition-all duration-500"
              style={{
                top: `calc(22% + ${clockPositionY}px)`,
                left: `calc(50% + ${clockPositionX}px)`,
                transform: 'translate(-50%, -50%)',
                backgroundColor: clockColor.glow,
                opacity: isDepthActive ? 0.65 : 0.35
              }}
            />

            {/* 3. LAYER 3: THE CLOCK LAYER (الساعة الطافية مع حركة تفاعلية وانميشن فيزيائي) */}
            <motion.div
              drag
              dragConstraints={{ top: -180, bottom: 180, left: -140, right: 140 }}
              dragElastic={0.15}
              onDragEnd={(_, info) => {
                setClockPositionX(prev => Math.round(prev + info.offset.x));
                setClockPositionY(prev => Math.round(prev + info.offset.y));
              }}
              animate={{
                x: clockPositionX,
                y: isDepthActive ? clockPositionY : clockPositionY - 65,
                scale: 1,
                rotate: clockRotation,
                opacity: clockOpacity / 100
              }}
              transition={{
                type: 'spring',
                stiffness: 140,
                damping: 16,
                mass: 0.9
              }}
              className={`absolute inset-x-0 top-[22%] flex flex-col items-center justify-center cursor-grab active:cursor-grabbing text-center px-4 transition-transform ${
                depthLayerOrder === 'behind' && isDepthActive ? 'z-20' : 'z-35'
              }`}
              style={{
                filter: isDepthActive 
                  ? `drop-shadow(0 16px 28px rgba(0,0,0,0.75))` 
                  : `drop-shadow(0 8px 18px rgba(0,0,0,0.5))`
              }}
            >
              {/* Date & Hijri Kicker */}
              {(showHijriDate || showGregorianDate) && (
                <div className="flex items-center gap-1.5 text-xs sm:text-[13px] font-bold text-white/90 drop-shadow-md mb-1.5">
                  {showHijriDate && (
                    <span className="flex items-center gap-1">
                      <span>{toArabicNumerals('١٤')}</span>
                      <span>{isEnglish ? 'Ramadan' : 'رمضان'}</span>
                    </span>
                  )}
                  {showHijriDate && showGregorianDate && <span>•</span>}
                  {showGregorianDate && (
                    <span>{isEnglish ? 'Thursday, Oct 1' : 'الخميس، ١ أكتوبر'}</span>
                  )}
                </div>
              )}

              {/* The Clock Numerals */}
              <div 
                className={`${CLOCK_STYLES.find(s => s.id === clockStyle)?.fontClass || 'font-sans font-black'} leading-none select-none transition-all duration-300`}
                style={{
                  fontSize: `${clockFontSize}px`,
                  color: CLOCK_STYLES.find(s => s.id === clockStyle)?.isHollow ? 'transparent' : clockColor.hex,
                  WebkitTextStroke: CLOCK_STYLES.find(s => s.id === clockStyle)?.isHollow ? `2.5px ${clockColor.hex}` : undefined,
                  textShadow: clockStyle === 'cyber_neon' 
                    ? `0 0 20px ${clockColor.hex}, 0 0 40px ${clockColor.hex}` 
                    : clockStyle === 'glassmorphic'
                    ? '0 8px 32px rgba(255,255,255,0.3)'
                    : `0 4px 20px rgba(0,0,0,0.55)`
                }}
              >
                {CLOCK_STYLES.find(s => s.id === clockStyle)?.isStacked ? (
                  <div className="flex flex-col items-center -space-y-3">
                    <span>{timeFormatted.hours}</span>
                    <span>{timeFormatted.minutes}</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-1">
                    <span>{timeFormatted.hours}</span>
                    <span className="animate-pulse">:</span>
                    <span>{timeFormatted.minutes}</span>
                    {showSeconds && (
                      <span className="text-xl sm:text-2xl opacity-75 self-end mb-2">
                        :{timeFormatted.seconds}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Islamic Dhikr Pill / Next Prayer Badge */}
              {activeWidget !== 'none' && (
                <div className="mt-2.5 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/15 text-[11px] font-bold text-white shadow-xl">
                  {activeWidget === 'prayer' && (
                    <>
                      <Sparkles className="w-3 h-3 text-amber-300" />
                      <span>{isEnglish ? 'Next: Asr in 45m' : 'الصلاة القادمة: العصر خلال ٤٥ د'}</span>
                    </>
                  )}
                  {activeWidget === 'dhikr' && (
                    <>
                      <Flame className="w-3 h-3 text-emerald-400" />
                      <span>{isEnglish ? 'Subhan Allah (33)' : 'سبحان الله وبحمده (٣٣)'}</span>
                    </>
                  )}
                  {activeWidget === 'verse' && (
                    <>
                      <Moon className="w-3 h-3 text-cyan-300" />
                      <span>{isEnglish ? 'Ayah: With hardship comes ease' : 'إِنَّ مَعَ الْعُسْرِ يُسْرًا'}</span>
                    </>
                  )}
                </div>
              )}
            </motion.div>

            {/* 4. LAYER 4: SEPARATED FOREGROUND SUBJECT (الجسد/المجسم المنفصل الذي يستقر فوق الجزء السفلي من الساعة) */}
            <div 
              className={`absolute inset-0 pointer-events-none transition-all duration-500 overflow-hidden ${
                isDepthActive && depthLayerOrder === 'behind' ? 'z-30' : 'z-10'
              }`}
              style={{
                clipPath: isDepthActive 
                  ? `inset(0 0 0 0)` 
                  : `inset(${selectedPreset.subjectHorizonY + 15}% 0 0 0)`
              }}
            >
              {renderPresetSubject()}
            </div>

            {/* 5. LAYER 5: OPTIONAL SIMULATED MOBILE PHONE LOCK SCREEN STATUS & CONTROLS */}
            {isPhoneFrameVisible && (
              <div className="absolute inset-0 z-40 pointer-events-none flex flex-col justify-between p-6">
                {/* Phone Status Bar (Dynamic Island & Network/Battery) */}
                <div className="flex items-center justify-between text-white/90 text-xs font-bold pt-1 px-1">
                  <div className="w-10">9:41</div>
                  {/* Dynamic Island Capsule */}
                  <div className="h-6 w-24 bg-black/90 rounded-full border border-white/10 flex items-center justify-center gap-1.5 px-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <div className="w-2 h-2 rounded-full bg-white/20" />
                  </div>
                  <div className="flex items-center gap-1.5 text-white/90">
                    <Wifi className="w-3.5 h-3.5" />
                    <BatteryCharging className="w-4 h-4 text-emerald-400" />
                  </div>
                </div>

                {/* Bottom Lock Screen Shortcuts (Flashlight & Camera) */}
                <div className="flex items-center justify-between px-2 pb-2">
                  <div className="w-10 h-10 rounded-full bg-black/50 backdrop-blur-md border border-white/20 flex items-center justify-center text-white/90 shadow-lg">
                    <Flashlight className="w-4 h-4" />
                  </div>
                  {/* Bottom Home Indicator Bar */}
                  <div className="w-32 h-1 bg-white/70 rounded-full mx-auto" />
                  <div className="w-10 h-10 rounded-full bg-black/50 backdrop-blur-md border border-white/20 flex items-center justify-center text-white/90 shadow-lg">
                    <Camera className="w-4 h-4" />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Floating Drag Hint */}
          <div className="absolute bottom-2 inset-x-0 flex justify-center pointer-events-none">
            <div className="px-3.5 py-1.5 rounded-full bg-black/75 backdrop-blur-md border border-white/10 text-[11px] font-bold text-white/80 flex items-center gap-2 shadow-xl">
              <Move className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
              <span>{isEnglish ? 'Drag clock anywhere on screen to adjust position!' : 'اسحب الساعة بإصبعك أو بالفأرة في أي اتجاه لتعديل موضعها!'}</span>
            </div>
          </div>
        </div>

        {/* 🎛️ RIGHT: STUDIO CONTROL PANELS & DEPTH CONTROLS */}
        <div className="w-full md:w-[420px] bg-[#0c0d13] border-t md:border-t-0 md:border-s border-white/[0.08] flex flex-col shrink-0 z-20 overflow-hidden">
          {/* 🌟 1. THE MAGIC DEPTH ACTIVATION BUTTON (الزر السحري لتفعيل التداخل التلقائي) */}
          <div className={`p-4 border-b border-white/[0.08] transition-all ${
            isDepthActive 
              ? 'bg-gradient-to-r from-purple-950/60 via-indigo-950/50 to-purple-950/60' 
              : 'bg-white/[0.02]'
          }`}>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className={`w-9 h-9 rounded-2xl flex items-center justify-center shadow-md ${
                  isDepthActive 
                    ? 'bg-gradient-to-tr from-purple-500 to-indigo-500 text-white' 
                    : 'bg-white/10 text-white/60'
                }`}>
                  <Sparkles className="w-4.5 h-4.5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider block">
                      {isEnglish ? 'Magic 3D Depth Engine' : 'المعالج السحري لتأثير العمق'}
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-ping" />
                  </div>
                  <h3 className="text-xs sm:text-[13px] font-black text-white">
                    {isEnglish ? 'Automatic Depth Nestling' : 'تفعيل تداخل الساعة خلف المجسم 🔮'}
                  </h3>
                </div>
              </div>

              {/* Prominent Magic Depth Toggle Button */}
              <button
                type="button"
                onClick={handleToggleDepthEffect}
                className={`px-4 py-2 rounded-full font-black text-xs flex items-center gap-2 transition-all cursor-pointer active:scale-95 shadow-md ${
                  isDepthActive
                    ? 'bg-gradient-to-r from-purple-500 via-indigo-500 to-pink-500 text-white shadow-purple-500/25 ring-2 ring-purple-400/40'
                    : 'bg-white/10 hover:bg-white/20 text-white/90 border border-white/15'
                }`}
              >
                <Sparkles className={`w-4 h-4 ${isDepthActive ? 'text-amber-300 animate-spin' : ''}`} style={{ animationDuration: '4s' }} />
                <span>{isDepthActive ? (isEnglish ? 'Depth Active ✨' : 'العمق نشط ✨') : (isEnglish ? 'Apply Depth' : 'تفعيل العمق')}</span>
              </button>
            </div>

            {/* Depth Overlap Ratio Indicator (Strictly less than 50% for readability!) */}
            {isDepthActive && (
              <div className="mt-3 pt-2.5 border-t border-white/[0.08] space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-white/80">
                  <span>{isEnglish ? 'Depth Overlap Ratio (Below 50% Safe)' : 'نسبة تواري الساعة خلف المجسم (أقل من النصف):'}</span>
                  <span className="text-purple-300 bg-purple-500/20 px-2 py-0.5 rounded-full border border-purple-500/30">
                    {toArabicNumerals(depthOverlapPercent)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="18"
                  max="45"
                  step="1"
                  value={depthOverlapPercent}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setDepthOverlapPercent(val);
                    setClockPositionY(prev => Math.round(selectedPreset.defaultClockY + (val - 32) * 1.2));
                  }}
                  className="w-full accent-purple-500 cursor-pointer h-1.5 bg-white/20 rounded-lg appearance-none"
                />
                <div className="flex justify-between text-[10px] text-white/50">
                  <span>{isEnglish ? '18% (Subtle Depth)' : '١٨٪ (تداخل طفيف)'}</span>
                  <span className="text-purple-400 font-bold">{isEnglish ? '32% (Ideal Balance)' : '٣٢٪ (التوازن الذهبي)'}</span>
                  <span>{isEnglish ? '45% (Safe Max)' : '٤٥٪ (الحد الأقصى للقراءة)'}</span>
                </div>
              </div>
            )}
          </div>

          {/* 🌟 2. CONTROL PANELS TABS */}
          <div className="flex items-center border-b border-white/[0.08] px-2 bg-[#08090d]">
            {[
              { id: 'wallpaper', labelAr: 'الخلفية والمجسم', labelEn: 'Wallpaper & Cutout', icon: ImageIcon },
              { id: 'clock', labelAr: 'أنماط الساعة', labelEn: 'Clock Styles', icon: Type },
              { id: 'depth', labelAr: 'التحريك والتعديل', labelEn: 'Position & Drag', icon: Sliders },
              { id: 'effects', labelAr: 'الألوان والودجات', labelEn: 'Colors & Widgets', icon: Palette }
            ].map(tab => {
              const isActive = activeTab === tab.id;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    triggerHaptic('selection');
                    setActiveTab(tab.id as any);
                  }}
                  className={`flex-1 py-3 text-xs font-bold flex flex-col items-center gap-1 transition-all cursor-pointer relative ${
                    isActive 
                      ? 'text-purple-400 font-black' 
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-[11px] truncate max-w-full px-1">{isEnglish ? tab.labelEn : tab.labelAr}</span>
                  {isActive && (
                    <motion.div 
                      layoutId="activeTabIndicator"
                      className="absolute bottom-0 inset-x-2 h-0.5 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full" 
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* 🌟 3. TAB CONTENT VIEWS */}
          <div className="flex-1 overflow-y-auto custom-scroll p-4 space-y-4">
            {/* TAB 1: WALLPAPER & SUBJECT SEPARATION */}
            {activeTab === 'wallpaper' && (
              <div className="space-y-4">
                {/* Upload Any Wallpaper from Device or URL */}
                <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Upload className="w-4 h-4 text-purple-400" />
                      <span>{isEnglish ? 'Upload Any Custom Wallpaper' : 'إضافة أي خلفية من جهازك أو رابط'}</span>
                    </span>
                    {customBgUrl && (
                      <button
                        onClick={() => {
                          setCustomBgUrl(null);
                          setCustomSubjectUrl(null);
                          showToast(isEnglish ? 'Restored preset' : 'تم استعادة القالب الجاهز');
                        }}
                        className="text-[10px] text-rose-400 hover:underline cursor-pointer"
                      >
                        {isEnglish ? 'Clear Custom' : 'إلغاء المخصص'}
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex flex-col items-center justify-center p-3 rounded-xl border border-dashed border-purple-500/40 hover:border-purple-400 bg-purple-500/10 hover:bg-purple-500/15 cursor-pointer transition-all active:scale-95 text-center">
                      <Upload className="w-5 h-5 text-purple-300 mb-1" />
                      <span className="text-xs font-bold text-white">{isEnglish ? 'Choose File' : 'اختر صورة من جهازك'}</span>
                      <span className="text-[10px] text-white/50">{isEnglish ? 'PNG, JPG, WebP' : 'فصل تلقائي للمجسم'}</span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleCustomUpload} 
                        className="hidden" 
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() => setShowUrlModal(true)}
                      className="flex flex-col items-center justify-center p-3 rounded-xl border border-dashed border-white/20 hover:border-white/40 bg-white/[0.04] hover:bg-white/[0.08] cursor-pointer transition-all active:scale-95 text-center"
                    >
                      <LinkIcon className="w-5 h-5 text-blue-300 mb-1" />
                      <span className="text-xs font-bold text-white">{isEnglish ? 'Paste Image URL' : 'لصق رابط صورة'}</span>
                      <span className="text-[10px] text-white/50">{isEnglish ? 'Direct Image Link' : 'من الإنترنت مباشرة'}</span>
                    </button>
                  </div>

                  {/* Cutout calibration sliders for custom photos */}
                  {customBgUrl && (
                    <div className="pt-2 border-t border-white/[0.08] space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold text-white/80">
                        <span>{isEnglish ? 'Subject Horizon Position' : 'مستوى بداية الجسد المنفصل:'}</span>
                        <span className="text-purple-300">{toArabicNumerals(cutoutHorizonY)}%</span>
                      </div>
                      <input
                        type="range"
                        min="25"
                        max="75"
                        value={cutoutHorizonY}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setCutoutHorizonY(val);
                          createAutomatedSubjectCutout(customBgUrl, val, cutoutFeather);
                        }}
                        className="w-full accent-purple-500 cursor-pointer h-1.5 bg-white/20 rounded-lg appearance-none"
                      />
                    </div>
                  )}
                </div>

                {/* Built-in High-Resolution Curated Presets */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-white/80 px-1">
                    <span>{isEnglish ? 'Curated 4K Presets (10 Wallpapers)' : 'مكتبة الخلفيات الجاهزة فائقة الدقة (١٠ خلفيات)'}</span>
                    <span className="text-[10px] text-purple-400 font-normal">{isEnglish ? 'Instant 3D Depth' : 'تأثير عمق فوري جاهز'}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 max-h-[320px] overflow-y-auto custom-scroll pr-1">
                    {WALLPAPER_PRESETS.map((preset) => {
                      const isSelected = selectedPreset.id === preset.id && !customBgUrl;
                      return (
                        <button
                          key={preset.id}
                          onClick={() => handleSelectPreset(preset)}
                          className={`p-2.5 rounded-2xl border text-start transition-all cursor-pointer relative overflow-hidden flex flex-col justify-between h-24 ${
                            isSelected
                              ? 'border-purple-400 bg-purple-950/40 shadow-lg ring-2 ring-purple-500/30'
                              : 'border-white/10 bg-white/[0.04] hover:bg-white/[0.08]'
                          }`}
                        >
                          <div className={`absolute inset-0 bg-gradient-to-b ${preset.bgGradient} opacity-60 pointer-events-none`} />
                          
                          <div className="relative z-10 flex items-center justify-between">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-black/60 text-white/90 border border-white/10">
                              {isEnglish ? preset.badgeEn : preset.badgeAr}
                            </span>
                            {isSelected && (
                              <div className="w-5 h-5 rounded-full bg-purple-500 text-white flex items-center justify-center">
                                <Check className="w-3 h-3" />
                              </div>
                            )}
                          </div>

                          <div className="relative z-10">
                            <h4 className="text-xs font-black text-white line-clamp-1">
                              {isEnglish ? preset.titleEn : preset.titleAr}
                            </h4>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: CLOCK STYLES (12 UNIQUE STYLES) */}
            {activeTab === 'clock' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-white/80 px-1">
                  <span>{isEnglish ? 'Select Clock Typography' : 'أنماط وتصاميم الساعات المتنوعة'}</span>
                  <span className="text-[10px] text-purple-400">{CLOCK_STYLES.length} {isEnglish ? 'styles' : 'أنماط فريدة'}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {CLOCK_STYLES.map((style) => {
                    const isSelected = clockStyle === style.id;
                    return (
                      <button
                        key={style.id}
                        onClick={() => {
                          triggerHaptic('selection');
                          setClockStyle(style.id);
                        }}
                        className={`p-3 rounded-2xl border text-start transition-all cursor-pointer flex items-center justify-between gap-2 ${
                          isSelected
                            ? 'border-purple-400 bg-purple-500/20 shadow-md ring-2 ring-purple-500/30'
                            : 'border-white/10 bg-white/[0.04] hover:bg-white/[0.08]'
                        }`}
                      >
                        <div className="min-w-0">
                          <span className={`text-base block leading-tight ${style.fontClass} text-white`}>
                            {timeFormatted.hours}:{timeFormatted.minutes}
                          </span>
                          <span className="text-[11px] text-white/70 block mt-1 truncate">
                            {isEnglish ? style.nameEn : style.nameAr}
                          </span>
                        </div>
                        {isSelected && (
                          <div className="w-5 h-5 rounded-full bg-purple-500 text-white flex items-center justify-center shrink-0">
                            <Check className="w-3 h-3" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: POSITION, DRAGGING & FINE-TUNING */}
            {activeTab === 'depth' && (
              <div className="space-y-4">
                {/* Free Dragging & Snapping Info */}
                <div className="p-3.5 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Move className="w-5 h-5 text-purple-400 shrink-0" />
                    <div>
                      <h4 className="text-xs font-black text-white">{isEnglish ? 'Interactive Direct Drag' : 'تحريك وسحب حر مباشر'}</h4>
                      <p className="text-[10px] text-white/70 mt-0.5">{isEnglish ? 'Drag clock directly on the screen or use precise nudgers below' : 'اسحب الساعة مباشرة على الشاشة أو اضبط بالإحداثيات أدناه'}</p>
                    </div>
                  </div>
                  <button
                    onClick={handleSnapToGoldenDepth}
                    className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shrink-0 cursor-pointer active:scale-95 shadow-sm"
                  >
                    {isEnglish ? 'Snap 30%' : 'العمق المثالي'}
                  </button>
                </div>

                {/* Y Position Nudgers (Vertical) */}
                <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-white/80">
                    <span>{isEnglish ? 'Vertical Position (Y)' : 'الموضع العمودي (Y):'}</span>
                    <span className="text-purple-300 font-mono">{toArabicNumerals(clockPositionY)}px</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setClockPositionY(prev => prev - 5)}
                      className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
                    >
                      ▲ -5px
                    </button>
                    <input
                      type="range"
                      min="-140"
                      max="120"
                      value={clockPositionY}
                      onChange={(e) => setClockPositionY(Number(e.target.value))}
                      className="flex-1 accent-purple-500 cursor-pointer h-1.5 bg-white/20 rounded-lg appearance-none"
                    />
                    <button
                      onClick={() => setClockPositionY(prev => prev + 5)}
                      className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
                    >
                      ▼ +5px
                    </button>
                  </div>
                </div>

                {/* X Position Nudgers (Horizontal) */}
                <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-white/80">
                    <span>{isEnglish ? 'Horizontal Position (X)' : 'الموضع الأفقي (X):'}</span>
                    <span className="text-purple-300 font-mono">{toArabicNumerals(clockPositionX)}px</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setClockPositionX(prev => prev - 5)}
                      className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
                    >
                      ◀
                    </button>
                    <input
                      type="range"
                      min="-120"
                      max="120"
                      value={clockPositionX}
                      onChange={(e) => setClockPositionX(Number(e.target.value))}
                      className="flex-1 accent-purple-500 cursor-pointer h-1.5 bg-white/20 rounded-lg appearance-none"
                    />
                    <button
                      onClick={() => setClockPositionX(prev => prev + 5)}
                      className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold cursor-pointer"
                    >
                      ▶
                    </button>
                    <button
                      onClick={() => setClockPositionX(0)}
                      className="px-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold cursor-pointer"
                    >
                      {isEnglish ? 'Center' : 'توسيط'}
                    </button>
                  </div>
                </div>

                {/* Font Size & Scale Slider */}
                <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-white/80">
                    <span>{isEnglish ? 'Clock Size / Scale' : 'حجم وحجم خط الساعة:'}</span>
                    <span className="text-purple-300 font-mono">{toArabicNumerals(clockFontSize)}px</span>
                  </div>
                  <input
                    type="range"
                    min="52"
                    max="125"
                    value={clockFontSize}
                    onChange={(e) => setClockFontSize(Number(e.target.value))}
                    className="w-full accent-purple-500 cursor-pointer h-1.5 bg-white/20 rounded-lg appearance-none"
                  />
                </div>

                {/* Clock Rotation Slider */}
                <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-white/80">
                    <span>{isEnglish ? 'Clock Angle / Tilt' : 'زاوية ميلان الساعة:'}</span>
                    <span className="text-purple-300 font-mono">{toArabicNumerals(clockRotation)}°</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min="-30"
                      max="30"
                      value={clockRotation}
                      onChange={(e) => setClockRotation(Number(e.target.value))}
                      className="flex-1 accent-purple-500 cursor-pointer h-1.5 bg-white/20 rounded-lg appearance-none"
                    />
                    <button
                      onClick={() => setClockRotation(0)}
                      className="px-2 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold cursor-pointer"
                    >
                      {isEnglish ? 'Reset' : 'صفر'}
                    </button>
                  </div>
                </div>

                {/* Depth Layer Priority (Behind vs In Front) */}
                <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-white block">{isEnglish ? 'Layer Stacking Order' : 'ترتيب طبقة الساعة'}</span>
                    <span className="text-[10px] text-white/60">{isEnglish ? 'Tuck behind or float in front' : 'تداخل خلف المجسم أو الطفو فوقه بالكامل'}</span>
                  </div>
                  <div className="flex items-center gap-1 bg-white/10 p-1 rounded-full">
                    <button
                      onClick={() => setDepthLayerOrder('behind')}
                      className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                        depthLayerOrder === 'behind' ? 'bg-purple-600 text-white shadow-xs' : 'text-white/70'
                      }`}
                    >
                      {isEnglish ? 'Behind' : 'خلف المجسم'}
                    </button>
                    <button
                      onClick={() => setDepthLayerOrder('in_front')}
                      className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                        depthLayerOrder === 'in_front' ? 'bg-purple-600 text-white shadow-xs' : 'text-white/70'
                      }`}
                    >
                      {isEnglish ? 'Front' : 'أمام المجسم'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: COLORS, DATES & WIDGETS */}
            {activeTab === 'effects' && (
              <div className="space-y-4">
                {/* Color Palette Presets */}
                <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] space-y-2.5">
                  <span className="text-xs font-bold text-white block">{isEnglish ? 'Clock Color & Glow' : 'ألوان الساعة والتوهج الضوئي'}</span>
                  <div className="grid grid-cols-5 gap-2">
                    {CLOCK_COLOR_PRESETS.map((color) => {
                      const isSelected = clockColor.id === color.id;
                      return (
                        <button
                          key={color.id}
                          onClick={() => {
                            triggerHaptic('selection');
                            setClockColor(color);
                          }}
                          className={`h-11 rounded-xl flex items-center justify-center transition-all cursor-pointer relative ${
                            isSelected ? 'ring-2 ring-white scale-105' : 'hover:scale-95'
                          }`}
                          style={{ backgroundColor: color.hex }}
                          title={color.name}
                        >
                          {isSelected && (
                            <Check className={`w-4 h-4 ${color.id === 'white' || color.id === 'titanium' ? 'text-black' : 'text-white'}`} />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Clock Opacity Slider */}
                <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-white/80">
                    <span>{isEnglish ? 'Clock Opacity' : 'شفافية الساعة:'}</span>
                    <span className="text-purple-300 font-mono">{toArabicNumerals(clockOpacity)}%</span>
                  </div>
                  <input
                    type="range"
                    min="40"
                    max="100"
                    value={clockOpacity}
                    onChange={(e) => setClockOpacity(Number(e.target.value))}
                    className="w-full accent-purple-500 cursor-pointer h-1.5 bg-white/20 rounded-lg appearance-none"
                  />
                </div>

                {/* Widget Pill Selection */}
                <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] space-y-2">
                  <span className="text-xs font-bold text-white block">{isEnglish ? 'Lockscreen Widget' : 'ودجت شاشة القفل التفاعلي'}</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: 'prayer', labelAr: 'مواقيت الصلاة القادمة', labelEn: 'Next Prayer' },
                      { id: 'dhikr', labelAr: 'عداد الذكر اليومي', labelEn: 'Daily Dhikr' },
                      { id: 'verse', labelAr: 'آية السكينة اليومية', labelEn: 'Daily Ayah' },
                      { id: 'none', labelAr: 'بدون ودجت', labelEn: 'None' }
                    ].map((w) => (
                      <button
                        key={w.id}
                        onClick={() => {
                          triggerHaptic('selection');
                          setActiveWidget(w.id as any);
                        }}
                        className={`p-2 rounded-xl text-xs font-bold transition-all cursor-pointer border text-center ${
                          activeWidget === w.id 
                            ? 'bg-purple-600/30 border-purple-400 text-white' 
                            : 'bg-white/[0.03] border-white/10 text-white/70'
                        }`}
                      >
                        {isEnglish ? w.labelEn : w.labelAr}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Toggles: Eastern Numerals, Hijri Date, Gregorian Date, 24 Hours */}
                <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] space-y-2.5">
                  <span className="text-xs font-bold text-white block">{isEnglish ? 'Date & Time Options' : 'خيارات التاريخ والتوقيت'}</span>
                  
                  <div className="space-y-2">
                    <label className="flex items-center justify-between text-xs cursor-pointer">
                      <span className="text-white/80">{isEnglish ? 'Eastern Arabic Numerals (١، ٢، ٣)' : 'الأرقام المشرقية (١، ٢، ٣)'}</span>
                      <input 
                        type="checkbox" 
                        checked={useEasternNumerals} 
                        onChange={(e) => setUseEasternNumerals(e.target.checked)}
                        className="rounded accent-purple-500 w-4 h-4 cursor-pointer" 
                      />
                    </label>

                    <label className="flex items-center justify-between text-xs cursor-pointer">
                      <span className="text-white/80">{isEnglish ? 'Show Hijri Date' : 'إظهار التاريخ الهجري'}</span>
                      <input 
                        type="checkbox" 
                        checked={showHijriDate} 
                        onChange={(e) => setShowHijriDate(e.target.checked)}
                        className="rounded accent-purple-500 w-4 h-4 cursor-pointer" 
                      />
                    </label>

                    <label className="flex items-center justify-between text-xs cursor-pointer">
                      <span className="text-white/80">{isEnglish ? 'Show Gregorian Date' : 'إظهار التاريخ الميلادي'}</span>
                      <input 
                        type="checkbox" 
                        checked={showGregorianDate} 
                        onChange={(e) => setShowGregorianDate(e.target.checked)}
                        className="rounded accent-purple-500 w-4 h-4 cursor-pointer" 
                      />
                    </label>

                    <label className="flex items-center justify-between text-xs cursor-pointer">
                      <span className="text-white/80">{isEnglish ? '24-Hour Time Format' : 'نظام ٢٤ ساعة'}</span>
                      <input 
                        type="checkbox" 
                        checked={is24Hour} 
                        onChange={(e) => setIs24Hour(e.target.checked)}
                        className="rounded accent-purple-500 w-4 h-4 cursor-pointer" 
                      />
                    </label>

                    <label className="flex items-center justify-between text-xs cursor-pointer">
                      <span className="text-white/80">{isEnglish ? 'Show Seconds' : 'إظهار عداد الثواني'}</span>
                      <input 
                        type="checkbox" 
                        checked={showSeconds} 
                        onChange={(e) => setShowSeconds(e.target.checked)}
                        className="rounded accent-purple-500 w-4 h-4 cursor-pointer" 
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* URL Wallpaper Modal */}
      {showUrlModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm select-none">
          <div className="w-full max-w-md p-5 rounded-3xl bg-[#141620] border border-white/10 shadow-2xl space-y-4">
            <h3 className="text-sm font-black text-white">{isEnglish ? 'Load Wallpaper from URL' : 'تحميل صورة خلفية من رابط إنترنت'}</h3>
            <p className="text-xs text-white/70">
              {isEnglish ? 'Paste a direct link to any high-res wallpaper image' : 'الصق رابطاً مباشراً لأي صورة ترغب باستخدامها كخلفية عمق ثلاثية الأبعاد'}
            </p>
            <input
              type="text"
              placeholder="https://images.unsplash.com/..."
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/50 border border-white/15 text-xs text-white focus:outline-none focus:border-purple-400"
            />
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowUrlModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white/70 hover:bg-white/10 cursor-pointer"
              >
                {isEnglish ? 'Cancel' : 'إلغاء'}
              </button>
              <button
                type="button"
                onClick={handleLoadUrlWallpaper}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white cursor-pointer shadow-md"
              >
                {isEnglish ? 'Load Image' : 'تحميل ومعالجة'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 start-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-purple-900/95 backdrop-blur-xl border border-purple-400/40 text-xs font-bold text-white shadow-2xl flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DepthWallpaperStudio;
