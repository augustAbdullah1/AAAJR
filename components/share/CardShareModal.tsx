import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toPng } from 'html-to-image';
import {
  Share2, Download, Copy, Check, X, Sparkles, Clock, MapPin,
  Calendar, BookOpen, Heart, Shield, RefreshCw, Sliders, Type,
  AlignRight, AlignCenter, Flame, AlertTriangle, CheckCircle2
} from 'lucide-react';
import { M3ExpressiveIcon } from '../ui/m3/M3ExpressiveIcon';
import { toArabicNumerals } from '../../translations';

export interface PrayerItemShare {
  key: string;
  name: string;
  time: string;
  isNext?: boolean;
}

export interface CardShareData {
  type: 'prayer_times' | 'next_prayer' | 'upcoming_schedule' | 'dua' | 'dhikr' | 'ayah' | 'good_deed' | 'profile' | 'sunnah' | 'warning' | 'obligation' | 'hadith' | 'general';
  title: string;
  subtitle?: string;
  content?: string;
  translation?: string;
  source?: string;
  badge?: string;
  locationName?: string;
  hijriDate?: string;
  gregorianDate?: string;
  prayerSchedule?: PrayerItemShare[];
  nextPrayer?: {
    name: string;
    time: string;
    remainingText?: string;
  };
  profileStats?: {
    name: string;
    level: number;
    tierName: string;
    dhikr: number;
    streak: number;
    avatar?: string;
  };
}

interface CardShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: CardShareData | null;
  isEnglish?: boolean;
  onOpenFullStudio?: (data: CardShareData) => void;
}

export type CardThemeId = 
  | 'azure' | 'emerald' | 'gold' | 'midnight' | 'indigo' | 'rose' 
  | 'forest' | 'monochrome' | 'ruby' | 'turquoise' | 'amethyst' 
  | 'sunset' | 'desert' | 'amber';

export type CardRatio = 'standard' | 'story' | 'square' | 'wide';
export type CardFontSize = 'normal' | 'large' | 'xlarge' | 'massive';
export type CardFrameStyle = 'royal' | 'arch' | 'modern' | 'ornamental' | 'minimal' | 'double_border';

const CARD_THEMES: { 
  id: CardThemeId; 
  nameAr: string; 
  nameEn: string; 
  grad: string; 
  border: string; 
  accent: string;
  glow: string;
  bgHex: string;
}[] = [
  {
    id: 'emerald',
    nameAr: 'زمردي روحاني',
    nameEn: 'Deep Emerald',
    grad: 'from-[#042017] via-[#083526] to-[#02130e]',
    border: 'border-[#2ea043]/40',
    accent: '#7ee787',
    glow: '#2ea043',
    bgHex: '#042017',
  },
  {
    id: 'azure',
    nameAr: 'سماوي M3',
    nameEn: 'Sky Azure',
    grad: 'from-[#081528] via-[#0d223f] to-[#06101e]',
    border: 'border-[#388bfd]/40',
    accent: '#a8c7fa',
    glow: '#388bfd',
    bgHex: '#081528',
  },
  {
    id: 'gold',
    nameAr: 'ذهب أندلسي',
    nameEn: 'Golden Amber',
    grad: 'from-[#221704] via-[#382608] to-[#140e02]',
    border: 'border-[#d29922]/50',
    accent: '#ffd566',
    glow: '#d29922',
    bgHex: '#221704',
  },
  {
    id: 'midnight',
    nameAr: 'سواد OLED نقي',
    nameEn: 'OLED Pure Black',
    grad: 'from-[#000000] via-[#050505] to-[#000000]',
    border: 'border-white/20',
    accent: '#e6edf3',
    glow: '#ffffff',
    bgHex: '#000000',
  },
  {
    id: 'indigo',
    nameAr: 'كحلي ملكي',
    nameEn: 'Royal Indigo',
    grad: 'from-[#101030] via-[#1a194d] to-[#0a0a20]',
    border: 'border-[#7c3aed]/40',
    accent: '#c084fc',
    glow: '#7c3aed',
    bgHex: '#101030',
  },
  {
    id: 'ruby',
    nameAr: 'ياقوتي دمشقي',
    nameEn: 'Damascus Ruby',
    grad: 'from-[#2b080e] via-[#481119] to-[#190407]',
    border: 'border-[#f43f5e]/45',
    accent: '#fda4af',
    glow: '#f43f5e',
    bgHex: '#2b080e',
  },
  {
    id: 'rose',
    nameAr: 'وردي إيماني',
    nameEn: 'Crimson Rose',
    grad: 'from-[#2a0b16] via-[#421223] to-[#19060c]',
    border: 'border-[#e11d48]/40',
    accent: '#fda4af',
    glow: '#e11d48',
    bgHex: '#2a0b16',
  },
  {
    id: 'forest',
    nameAr: 'أخضر زيتي',
    nameEn: 'Olive Forest',
    grad: 'from-[#141e12] via-[#20301d] to-[#0b110a]',
    border: 'border-[#65a30d]/40',
    accent: '#bef264',
    glow: '#65a30d',
    bgHex: '#141e12',
  },
  {
    id: 'turquoise',
    nameAr: 'تركواز مسجدي',
    nameEn: 'Mosque Turquoise',
    grad: 'from-[#041d24] via-[#062e38] to-[#021217]',
    border: 'border-[#06b6d4]/45',
    accent: '#67e8f9',
    glow: '#06b6d4',
    bgHex: '#041d24',
  },
  {
    id: 'amethyst',
    nameAr: 'بنفسجي ياقوتي',
    nameEn: 'Amethyst Royal',
    grad: 'from-[#1c0d2b] via-[#2e1545] to-[#11071c]',
    border: 'border-[#a855f7]/40',
    accent: '#d8b4fe',
    glow: '#a855f7',
    bgHex: '#1c0d2b',
  },
  {
    id: 'sunset',
    nameAr: 'شفق الغروب',
    nameEn: 'Warm Sunset',
    grad: 'from-[#261005] via-[#3d1909] to-[#170802]',
    border: 'border-[#ea580c]/40',
    accent: '#fdba74',
    glow: '#ea580c',
    bgHex: '#261005',
  },
  {
    id: 'monochrome',
    nameAr: 'بلاتيني أنيق',
    nameEn: 'Platinum Slate',
    grad: 'from-[#16181d] via-[#232730] to-[#0f1013]',
    border: 'border-slate-500/30',
    accent: '#cbd5e1',
    glow: '#94a3b8',
    bgHex: '#16181d',
  },
];

export const CardShareModal: React.FC<CardShareModalProps> = ({
  isOpen,
  onClose,
  data,
  isEnglish = false,
  onOpenFullStudio,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [activeTheme, setActiveTheme] = useState<CardThemeId>('emerald');
  const [activeRatio, setActiveRatio] = useState<CardRatio>('standard');
  const [fontSize, setFontSize] = useState<CardFontSize>('normal');
  const [fontFamily, setFontFamily] = useState<string>('amiri');
  const [showWatermark, setShowWatermark] = useState<boolean>(true);
  const [showPattern, setShowPattern] = useState<boolean>(true);
  const [textAlign, setTextAlign] = useState<'center' | 'right'>('center');
  const [frameStyle, setFrameStyle] = useState<CardFrameStyle>('royal');
  const [showCustomizer, setShowCustomizer] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Requirement: hide tab bar completely when sharing/modal is open, restore on close
  useEffect(() => {
    if (isOpen) {
      window.dispatchEvent(new CustomEvent('set-tabbar-visible', { detail: false }));
    }
    return () => {
      window.dispatchEvent(new CustomEvent('set-tabbar-visible', { detail: true }));
    };
  }, [isOpen]);

  if (!isOpen || !data) return null;

  const currentTheme = CARD_THEMES.find(t => t.id === activeTheme) || CARD_THEMES[0];

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const generateBlob = async (): Promise<Blob | null> => {
    if (!cardRef.current) return null;
    try {
      await new Promise(r => setTimeout(r, 200));
      const dataUrl = await toPng(cardRef.current, {
        quality: 0.98,
        pixelRatio: 2.5,
        cacheBust: true,
      });
      const res = await fetch(dataUrl);
      return await res.blob();
    } catch (err) {
      console.error('Failed to export card image:', err);
      return null;
    }
  };

  const handleShareImage = async () => {
    if (navigator.vibrate) navigator.vibrate(15);
    setIsGenerating(true);
    try {
      const blob = await generateBlob();
      if (!blob) {
        showToast(isEnglish ? 'Failed to generate image' : 'تعذر إنشاء الصورة');
        return;
      }
      const file = new File([blob], `ajar-${data.type}-${Date.now()}.png`, { type: 'image/png' });

      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: data.title,
          text: `${data.title} - تطبيق آجر ✨`,
        });
      } else {
        handleDownloadImage();
      }
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        console.error('Share error:', error);
        handleDownloadImage();
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadImage = async () => {
    if (navigator.vibrate) navigator.vibrate(15);
    setIsGenerating(true);
    try {
      const blob = await generateBlob();
      if (!blob) {
        showToast(isEnglish ? 'Failed to generate image' : 'تعذر إنشاء الصورة');
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = `ajar-${data.type}-${Date.now()}.png`;
      link.href = url;
      link.click();
      URL.revokeObjectURL(url);
      showToast(isEnglish ? 'Card saved successfully!' : 'تم حفظ البطاقة بنجاح! 🖼️✨');
    } catch (err) {
      console.error(err);
      showToast(isEnglish ? 'Download failed' : 'فشل التحميل');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyImage = async () => {
    if (navigator.vibrate) navigator.vibrate(15);
    setIsGenerating(true);
    try {
      const blob = await generateBlob();
      if (!blob) return;

      if (navigator.clipboard && 'write' in navigator.clipboard && typeof ClipboardItem !== 'undefined') {
        await navigator.clipboard.write([
          new ClipboardItem({
            'image/png': blob,
          }),
        ]);
        showToast(isEnglish ? 'Image copied to clipboard!' : 'تم نسخ الصورة إلى الحافظة! 📋');
      } else {
        handleCopyText();
      }
    } catch (err) {
      console.warn('Clipboard image write failed, falling back to text', err);
      handleCopyText();
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyText = () => {
    let plain = `${data.title}\n`;
    if (data.subtitle) plain += `${data.subtitle}\n`;
    if (data.content) plain += `\n« ${data.content} »\n`;
    if (data.translation) plain += `\n${data.translation}\n`;
    if (data.source) plain += `\n[ المصدر: ${data.source} ]\n`;
    if (data.prayerSchedule && data.prayerSchedule.length > 0) {
      plain += `\nمواقيت الصلاة:\n`;
      data.prayerSchedule.forEach(p => {
        plain += `• ${p.name}: ${p.time}\n`;
      });
    }
    plain += `\nمنقول من تطبيق آجر - رفيقك الإيماني 🤍`;

    navigator.clipboard.writeText(plain);
    showToast(isEnglish ? 'Text copied!' : 'تم نسخ النص! 📋');
  };

  // Dynamic aspect ratio container styling
  const getRatioStyle = () => {
    if (activeRatio === 'story') {
      return { minHeight: '520px', maxWidth: '340px' };
    }
    if (activeRatio === 'square') {
      return { minHeight: '380px', maxWidth: '380px', aspectRatio: '1 / 1' };
    }
    return { minHeight: '400px', maxWidth: '420px' };
  };

  // Font size multiplier
  const getContentFontSize = () => {
    if (fontSize === 'xlarge') return 'text-xl sm:text-2xl leading-loose';
    if (fontSize === 'large') return 'text-lg sm:text-xl leading-relaxed';
    return 'text-base sm:text-lg leading-relaxed';
  };

  return (
    <AnimatePresence>
      <div 
        className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-2 sm:p-4 bg-black/85 backdrop-blur-md overflow-y-auto select-none"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 30 }}
          transition={{ type: 'spring', damping: 28, stiffness: 320 }}
          onClick={e => e.stopPropagation()}
          className="bg-[#1a1c22] text-white border border-white/15 rounded-[32px] w-full max-w-lg overflow-hidden shadow-2xl flex flex-col my-auto max-h-[95vh]"
          dir={isEnglish ? 'ltr' : 'rtl'}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 shrink-0">
            <div className="flex items-center gap-2.5">
              <M3ExpressiveIcon
                icon={<Sparkles className="w-5 h-5 text-[#a8c7fa]" />}
                shape="sparkle"
                size={38}
              />
              <div>
                <h3 className="text-sm sm:text-base font-bold leading-tight">
                  {isEnglish ? 'Islamic Card Designer' : 'مشاركة وتصميم بطاقة إيمانية'}
                </h3>
                <p className="text-[11px] text-white/60">
                  {isEnglish ? 'Customize theme, layout & typography' : 'تخصيص الألوان، التنسيق وحجم الخط'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => {
                  onClose();
                  if (onOpenFullStudio) {
                    onOpenFullStudio(data);
                  } else {
                    window.dispatchEvent(new CustomEvent('open-cards-studio', { detail: data }));
                  }
                }}
                className="px-2.5 py-1 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-bold text-[11px] flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
                title={isEnglish ? 'Open Full Cards Studio' : 'فتح في استوديو البطاقات الكامل'}
              >
                <Sparkles className="w-3.5 h-3.5 text-slate-900" />
                <span className="hidden sm:inline">{isEnglish ? 'Full Studio' : 'استوديو البطاقات'}</span>
              </button>

              <button
                onClick={() => setShowCustomizer(!showCustomizer)}
                className={`p-2 rounded-full border transition-all cursor-pointer ${
                  showCustomizer 
                    ? 'bg-amber-400 text-slate-900 border-amber-300 font-bold' 
                    : 'bg-white/10 hover:bg-white/15 text-white/80 border-white/10'
                }`}
                title={isEnglish ? 'Customize Options' : 'تخصيص متقدم'}
              >
                <Sliders className="w-4 h-4" />
              </button>

              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Theme Palette Strip */}
          <div className="px-4 py-2 border-b border-white/5 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar shrink-0 bg-black/20">
            <span className="text-[11px] font-bold text-white/60 shrink-0">
              {isEnglish ? 'Theme:' : 'السمة:'}
            </span>
            <div className="flex items-center gap-1.5 shrink-0">
              {CARD_THEMES.map(theme => (
                <button
                  key={theme.id}
                  onClick={() => setActiveTheme(theme.id)}
                  className={`px-2.5 py-1 rounded-full text-[10.5px] font-bold transition-all cursor-pointer border flex items-center gap-1.5 ${
                    activeTheme === theme.id
                      ? 'bg-white text-slate-950 border-white shadow-sm'
                      : 'bg-white/5 text-white/75 border-white/10 hover:bg-white/10'
                  }`}
                >
                  <span 
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: theme.accent }}
                  />
                  <span>{isEnglish ? theme.nameEn : theme.nameAr}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Advanced Customization Drawer */}
          <AnimatePresence>
            {showCustomizer && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="px-4 py-2.5 bg-black/40 border-b border-white/10 space-y-2.5 shrink-0 text-xs text-start"
              >
                {/* 1. Aspect Ratio & Alignment */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-white/60 font-bold">{isEnglish ? 'Format:' : 'المقاس:'}</span>
                    <button
                      onClick={() => setActiveRatio('standard')}
                      className={`px-2 py-0.5 rounded-lg border text-[10.5px] font-medium transition-all ${
                        activeRatio === 'standard' ? 'bg-white/20 border-white text-white' : 'border-white/10 text-white/60'
                      }`}
                    >
                      {isEnglish ? 'Standard' : 'بطاقة'}
                    </button>
                    <button
                      onClick={() => setActiveRatio('story')}
                      className={`px-2 py-0.5 rounded-lg border text-[10.5px] font-medium transition-all ${
                        activeRatio === 'story' ? 'bg-white/20 border-white text-white' : 'border-white/10 text-white/60'
                      }`}
                    >
                      {isEnglish ? 'Story (9:16)' : 'ستوري'}
                    </button>
                    <button
                      onClick={() => setActiveRatio('square')}
                      className={`px-2 py-0.5 rounded-lg border text-[10.5px] font-medium transition-all ${
                        activeRatio === 'square' ? 'bg-white/20 border-white text-white' : 'border-white/10 text-white/60'
                      }`}
                    >
                      {isEnglish ? 'Square (1:1)' : 'مربع'}
                    </button>
                  </div>

                  {/* Text Alignment */}
                  <div className="flex items-center gap-1">
                    <span className="text-[11px] text-white/60 font-bold">{isEnglish ? 'Align:' : 'المحاذاة:'}</span>
                    <button
                      onClick={() => setTextAlign('center')}
                      className={`p-1 rounded border text-[10px] ${textAlign === 'center' ? 'bg-white/20 border-white text-white' : 'border-white/10 text-white/60'}`}
                      title={isEnglish ? 'Center' : 'توسيط'}
                    >
                      <AlignCenter className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setTextAlign('right')}
                      className={`p-1 rounded border text-[10px] ${textAlign === 'right' ? 'bg-white/20 border-white text-white' : 'border-white/10 text-white/60'}`}
                      title={isEnglish ? 'Right' : 'يمين'}
                    >
                      <AlignRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* 2. Font Size & Frame & Toggles */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/5">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] text-white/60 font-bold">{isEnglish ? 'Font Size:' : 'حجم الخط:'}</span>
                    <button
                      onClick={() => setFontSize('normal')}
                      className={`px-2 py-0.5 rounded-lg border text-[10px] ${fontSize === 'normal' ? 'bg-white/20 border-white text-white' : 'border-white/10 text-white/60'}`}
                    >
                      {isEnglish ? 'Medium' : 'قياسي'}
                    </button>
                    <button
                      onClick={() => setFontSize('large')}
                      className={`px-2 py-0.5 rounded-lg border text-[10px] ${fontSize === 'large' ? 'bg-white/20 border-white text-white' : 'border-white/10 text-white/60'}`}
                    >
                      {isEnglish ? 'Large' : 'كبير'}
                    </button>
                    <button
                      onClick={() => setFontSize('xlarge')}
                      className={`px-2 py-0.5 rounded-lg border text-[10px] ${fontSize === 'xlarge' ? 'bg-white/20 border-white text-white' : 'border-white/10 text-white/60'}`}
                    >
                      {isEnglish ? 'X-Large' : 'عريض'}
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowWatermark(!showWatermark)}
                      className={`px-2 py-0.5 rounded-lg border text-[10px] transition-colors ${
                        showWatermark ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300' : 'border-white/10 text-white/50'
                      }`}
                    >
                      {showWatermark ? 'شعار آجر ✓' : 'بدون شعار'}
                    </button>
                    <button
                      onClick={() => setShowPattern(!showPattern)}
                      className={`px-2 py-0.5 rounded-lg border text-[10px] transition-colors ${
                        showPattern ? 'bg-amber-500/20 border-amber-400 text-amber-300' : 'border-white/10 text-white/50'
                      }`}
                    >
                      {showPattern ? 'زخرفة ✓' : 'هادئ'}
                    </button>
                  </div>
                </div>

                {/* 3. Font Family & Frame Style */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/5">
                  <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
                    <span className="text-[11px] text-white/60 font-bold shrink-0">{isEnglish ? 'Font:' : 'الخط:'}</span>
                    {[
                      { id: 'amiri', name: 'أميري' },
                      { id: 'thmanyah', name: 'ثمانية' },
                      { id: 'tajawal', name: 'تجوال' },
                      { id: 'kufi', name: 'كوفي' },
                      { id: 'scheherazade', name: 'شهرزاد' },
                      { id: 'cairo', name: 'القاهرة' },
                    ].map(f => (
                      <button
                        key={f.id}
                        onClick={() => setFontFamily(f.id)}
                        className={`px-2 py-0.5 rounded-lg border text-[10px] shrink-0 ${
                          fontFamily === f.id ? 'bg-white/20 border-white text-white font-bold' : 'border-white/10 text-white/60'
                        }`}
                      >
                        {f.name}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1">
                    <span className="text-[11px] text-white/60 font-bold shrink-0">{isEnglish ? 'Frame:' : 'الإطار:'}</span>
                    {[
                      { id: 'royal', name: 'ملكي' },
                      { id: 'arch', name: 'محراب' },
                      { id: 'double_border', name: 'مزدوج' },
                      { id: 'modern', name: 'عصري' },
                    ].map(fr => (
                      <button
                        key={fr.id}
                        onClick={() => setFrameStyle(fr.id as any)}
                        className={`px-2 py-0.5 rounded-lg border text-[10px] ${
                          frameStyle === fr.id ? 'bg-white/20 border-white text-white font-bold' : 'border-white/10 text-white/60'
                        }`}
                      >
                        {fr.name}
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Card Live Preview Container */}
          <div className="p-3 sm:p-5 flex justify-center items-center bg-black/50 overflow-y-auto flex-1 min-h-[360px]">
            <div
              ref={cardRef}
              className={`w-full rounded-[28px] p-5 sm:p-6 bg-gradient-to-b ${currentTheme.grad} border ${currentTheme.border} relative overflow-hidden shadow-2xl flex flex-col justify-between select-none text-start transition-all`}
              style={{
                ...getRatioStyle(),
                fontFamily: fontFamily === 'amiri' 
                  ? '"Amiri", serif' 
                  : fontFamily === 'thmanyah' 
                    ? '"Thmanyah", "Tajawal", sans-serif'
                    : fontFamily === 'kufi'
                      ? '"Reem Kufi", sans-serif'
                      : fontFamily === 'scheherazade'
                        ? '"Scheherazade New", serif'
                        : fontFamily === 'cairo'
                          ? '"Cairo", sans-serif'
                          : '"Tajawal", sans-serif',
                boxShadow: `0 20px 45px -10px ${currentTheme.bgHex}99, 0 0 25px ${currentTheme.accent}20`,
              }}
            >
              {/* Inner Frame Overlay for Royal or Double Border */}
              {frameStyle === 'royal' && (
                <div className="absolute inset-2 rounded-[22px] border border-amber-300/30 pointer-events-none" />
              )}
              {frameStyle === 'double_border' && (
                <div className="absolute inset-2 rounded-[22px] border border-white/20 pointer-events-none" />
              )}
              {frameStyle === 'arch' && (
                <div className="absolute inset-x-2.5 top-1.5 h-3 border-t-2 border-x-2 border-amber-300/35 rounded-t-full pointer-events-none" />
              )}
              {/* Islamic Arabesque Geometric Background Pattern Overlay */}
              {showPattern && (
                <div 
                  className="absolute inset-0 opacity-[0.07] pointer-events-none"
                  style={{
                    backgroundImage: `radial-gradient(${currentTheme.accent} 1.5px, transparent 1.5px), radial-gradient(${currentTheme.accent} 1.5px, transparent 1.5px)`,
                    backgroundSize: '24px 24px',
                    backgroundPosition: '0 0, 12px 12px'
                  }}
                />
              )}

              {/* Ambient Glowing Orbs */}
              <div 
                className="absolute -top-20 -right-20 w-60 h-60 rounded-full blur-[70px] opacity-25 pointer-events-none"
                style={{ backgroundColor: currentTheme.accent }}
              />
              <div 
                className="absolute -bottom-20 -left-20 w-60 h-60 rounded-full blur-[70px] opacity-20 pointer-events-none"
                style={{ backgroundColor: currentTheme.accent }}
              />

              {/* Watermark Brand Header */}
              {showWatermark && (
                <div className="relative z-10 flex items-center justify-between pb-3.5 mb-3 border-b border-white/15">
                  <div className="flex items-center gap-2.5">
                    <div 
                      className="w-9 h-9 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center text-white font-black text-sm shadow-inner font-amiri"
                      style={{ color: currentTheme.accent }}
                    >
                      آجر
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-white tracking-wide font-sans leading-tight">
                        {isEnglish ? 'AJAR APP' : 'تطبيق آجر'}
                      </span>
                      <span className="text-[10px] text-white/70 font-sans leading-tight">
                        {isEnglish ? 'Spiritual Companion' : 'دليلك ورفيقك الإيماني'}
                      </span>
                    </div>
                  </div>

                  {data.badge && (
                    <span 
                      className="px-2.5 py-1 rounded-full text-[10px] font-bold border border-white/20 shadow-xs"
                      style={{ backgroundColor: 'rgba(255,255,255,0.12)', color: currentTheme.accent }}
                    >
                      {data.badge}
                    </span>
                  )}
                </div>
              )}

              {/* Card Main Body */}
              <div className="relative z-10 my-auto py-2 w-full">
                {/* 1. Prayer Times Card */}
                {data.type === 'prayer_times' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <h4 className="text-lg sm:text-xl font-black text-white font-amiri leading-tight">
                          {data.title}
                        </h4>
                        {data.locationName && (
                          <div className="flex items-center gap-1.5 text-xs text-white/80 mt-1">
                            <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            <span>{data.locationName}</span>
                          </div>
                        )}
                      </div>
                      {(data.hijriDate || data.gregorianDate) && (
                        <div className="text-end">
                          <span className="text-xs font-bold text-white/90 font-amiri block">
                            {data.hijriDate}
                          </span>
                          <span className="text-[9px] text-white/60 font-mono block">
                            {data.gregorianDate}
                          </span>
                        </div>
                      )}
                    </div>

                    {data.prayerSchedule && (
                      <div className="grid grid-cols-3 gap-2 pt-1">
                        {data.prayerSchedule.map(prayer => (
                          <div
                            key={prayer.key}
                            className={`p-2.5 rounded-2xl border flex flex-col items-center justify-center text-center transition-all ${
                              prayer.isNext
                                ? 'bg-amber-400/25 border-amber-300/80 shadow-md ring-1 ring-amber-300/40 text-amber-200'
                                : 'bg-white/5 border-white/10 text-white/90'
                            }`}
                          >
                            <span className="text-[11px] font-bold opacity-80 mb-0.5">
                              {prayer.name}
                            </span>
                            <span className="text-xs font-mono font-black" dir="ltr">
                              {prayer.time}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 2. Next Prayer Spotlight Card */}
                {data.type === 'next_prayer' && data.nextPrayer && (
                  <div className="flex flex-col items-center text-center py-3 space-y-3">
                    <div 
                      className="w-14 h-14 rounded-3xl bg-white/10 border border-white/20 flex items-center justify-center shadow-lg"
                      style={{ color: currentTheme.accent }}
                    >
                      <Clock className="w-7 h-7" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-white/70 uppercase tracking-wider block">
                        {isEnglish ? 'Upcoming Prayer' : 'الصلاة القادمة'}
                      </span>
                      <h3 className="text-3xl font-black text-white font-amiri mt-1">
                        {data.nextPrayer.name}
                      </h3>
                      <div 
                        className="inline-block mt-2 px-4 py-1.5 rounded-2xl bg-white/15 border border-white/30 text-white font-mono text-xl font-black shadow-inner" 
                        dir="ltr"
                      >
                        {data.nextPrayer.time}
                      </div>
                    </div>
                    {data.nextPrayer.remainingText && (
                      <p className="text-xs font-semibold text-white/80 bg-white/5 px-3 py-1 rounded-full border border-white/10">
                        {data.nextPrayer.remainingText}
                      </p>
                    )}
                  </div>
                )}

                {/* 3. Sunnah / Warning / Obligation / Hadith / Ayah / Dua / Deed */}
                {(data.type === 'sunnah' || data.type === 'warning' || data.type === 'obligation' || data.type === 'hadith' || data.type === 'ayah' || data.type === 'dua' || data.type === 'dhikr' || data.type === 'good_deed' || data.type === 'general') && (
                  <div className="space-y-3">
                    {/* Title with specialized Icon */}
                    <div className="flex items-center gap-2.5">
                      <div 
                        className="w-8 h-8 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0 shadow-xs"
                        style={{ color: currentTheme.accent }}
                      >
                        {data.type === 'warning' ? (
                          <AlertTriangle className="w-4 h-4 text-amber-300" />
                        ) : data.type === 'sunnah' ? (
                          <Sparkles className="w-4 h-4 text-emerald-300" />
                        ) : data.type === 'obligation' ? (
                          <CheckCircle2 className="w-4 h-4 text-sky-300" />
                        ) : data.type === 'ayah' ? (
                          <BookOpen className="w-4 h-4 text-sky-300" />
                        ) : data.type === 'dua' ? (
                          <Heart className="w-4 h-4 text-rose-300" />
                        ) : (
                          <Sparkles className="w-4 h-4 text-amber-300" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="text-base sm:text-lg font-bold text-white font-amiri leading-snug break-words">
                          {data.title}
                        </h4>
                        {data.subtitle && (
                          <p className="text-[11px] text-white/70 leading-normal break-words">
                            {data.subtitle}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Content Box */}
                    {data.content && (
                      <div 
                        className="relative p-4 rounded-2xl bg-white/[0.08] border border-white/15 my-2 shadow-inner"
                      >
                        <p 
                          className={`font-bold font-amiri text-white ${getContentFontSize()} ${textAlign === 'right' ? 'text-right' : 'text-center'} break-words`}
                        >
                          « {data.content} »
                        </p>
                      </div>
                    )}

                    {/* Explanation / Practical method / Translation */}
                    {data.translation && (
                      <div className="p-3 rounded-xl bg-black/20 border border-white/10">
                        <p className="text-xs text-white/85 leading-relaxed break-words whitespace-pre-line text-start">
                          {data.translation}
                        </p>
                      </div>
                    )}

                    {/* Source / Hadith Reference */}
                    {data.source && (
                      <div className="text-end pt-1">
                        <span className="inline-block text-[10.5px] font-bold text-white/75 bg-white/10 px-2.5 py-0.5 rounded-full border border-white/15">
                          {data.source}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {/* 4. Profile / Spiritual Passport Card */}
                {data.type === 'profile' && data.profileStats && (
                  <div className="flex flex-col items-center text-center py-2 space-y-3">
                    <div className="relative w-20 h-20 rounded-full border-2 border-white/30 p-1">
                      <div className="w-full h-full rounded-full bg-white/10 flex items-center justify-center text-2xl font-black font-amiri text-amber-300 overflow-hidden">
                        {data.profileStats.avatar ? (
                          <img src={data.profileStats.avatar} alt="Avatar" className="w-full h-full object-cover" />
                        ) : (
                          data.profileStats.name.charAt(0)
                        )}
                      </div>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold font-amiri text-white">
                        {data.profileStats.name}
                      </h3>
                      <p className="text-xs text-amber-300 font-medium mt-0.5">
                        {data.profileStats.tierName} • {isEnglish ? `Level ${data.profileStats.level}` : `مستوى ${toArabicNumerals(data.profileStats.level)}`}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 w-full pt-1">
                      <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-center">
                        <span className="text-lg font-black font-mono text-white block">
                          {toArabicNumerals(data.profileStats.dhikr)}
                        </span>
                        <span className="text-[10px] text-white/60 font-bold block">
                          {isEnglish ? 'Dhikr' : 'تسبيحة وذكر'}
                        </span>
                      </div>
                      <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-center">
                        <span className="text-lg font-black font-mono text-white block">
                          {toArabicNumerals(data.profileStats.streak)}
                        </span>
                        <span className="text-[10px] text-white/60 font-bold block">
                          {isEnglish ? 'Streak' : 'يوم التزام'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Watermark Brand Footer */}
              {showWatermark && (
                <div className="relative z-10 pt-3 mt-3 border-t border-white/15 flex items-center justify-between text-[10px] text-white/70">
                  <div className="flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{isEnglish ? 'Verified Islamic Knowledge' : 'محتوى إسلامي محقق وموثوق'}</span>
                  </div>
                  <div className="font-mono tracking-wider font-bold" style={{ color: currentTheme.accent }}>
                    ajar.app
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Toast Notification */}
          <AnimatePresence>
            {toastMessage && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="mx-5 my-1 p-2 bg-emerald-600 text-white font-bold text-xs rounded-xl text-center shadow-lg flex items-center justify-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{toastMessage}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Action Bar Footer */}
          <div className="p-3 sm:p-4 bg-[#14161a] border-t border-white/10 flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={handleShareImage}
              disabled={isGenerating}
              className="flex-1 min-w-[120px] h-11 sm:h-12 rounded-2xl bg-[#a8c7fa] hover:bg-[#8bb4f8] text-[#00325b] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 active:scale-98 transition-all cursor-pointer shadow-md disabled:opacity-50"
            >
              {isGenerating ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Share2 className="w-4 h-4" />
              )}
              <span>{isEnglish ? 'Share Image' : 'مشاركة كصورة'}</span>
            </button>

            <button
              onClick={handleDownloadImage}
              disabled={isGenerating}
              className="h-11 sm:h-12 px-3.5 sm:px-4 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 active:scale-98 transition-all cursor-pointer border border-white/15 disabled:opacity-50"
              title={isEnglish ? 'Save to device' : 'حفظ الصورة في الجهاز'}
            >
              <Download className="w-4 h-4" />
              <span className="hidden sm:inline">{isEnglish ? 'Save' : 'حفظ'}</span>
            </button>

            <button
              onClick={handleCopyImage}
              disabled={isGenerating}
              className="h-11 sm:h-12 px-3.5 sm:px-4 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 active:scale-98 transition-all cursor-pointer border border-white/15 disabled:opacity-50"
              title={isEnglish ? 'Copy image or text' : 'نسخ كصورة'}
            >
              <Copy className="w-4 h-4" />
              <span className="hidden sm:inline">{isEnglish ? 'Copy' : 'نسخ'}</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default CardShareModal;
