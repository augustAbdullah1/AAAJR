import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toPng, toJpeg } from 'html-to-image';
import {
  ArrowRight, Share2, Download, Copy, RefreshCw,
  Palette, Sliders, Type, Frame, Grid, BookOpen, Heart,
  Shield, Sun, Moon, Check, X, Compass, Flame,
  Layers, Undo2, Redo2, Eye, EyeOff, Lock, Unlock,
  ChevronUp, ChevronDown, Sparkles, LayoutTemplate,
  AlignRight, AlignCenter, AlignJustify, ZoomIn, ZoomOut, Maximize2,
  SlidersHorizontal, Image as ImageIcon, Search,
  Feather, Sparkle, SunMedium, FlameKindling, SlidersVertical
} from 'lucide-react';
import {
  CARD_STUDIO_THEMES,
  CARD_STUDIO_FONTS,
  CARD_STUDIO_FRAMES,
  CARD_STUDIO_ORNAMENTS,
  CARD_STUDIO_TEMPLATES,
  PATTERN_COLOR_PRESETS,
  DEFAULT_LAYERS,
  ISLAMIC_CALLIGRAPHY_PRESETS,
  SCRIPTURE_SEARCH_LIBRARY,
  IslamicScriptureItem,
  CardStudioTemplate,
  CardStudioLayer,
  CardStudioState
} from '../../constants/cardsStudioData';
import {
  NobleQuranIcon,
  KaabaIcon,
  MosqueMinaretIcon,
  MisbahaTasbihIcon,
  HisnMuslimIcon,
  DuaHandsIcon,
  CreedShieldAlertIcon,
  PropheticSunnahIcon,
  GoodDeedIcon
} from '../icons/IslamicIcons';
import { M3_SPRINGS } from '../../utils/m3Motion';
import { triggerHaptic } from '../../utils/haptics';
import { AppSearchBar } from '../ui/AppSearchBar';
import DepthWallpaperStudio from '../cards/DepthWallpaperStudio';
import type { Settings, Profile } from '../../types';

interface CardsStudioTabProps {
  onBack: () => void;
  settings: Settings;
  profile?: Profile;
  initialTemplate?: Partial<CardStudioTemplate>;
}

type StudioTool = 'templates' | 'search' | 'layers' | 'content' | 'calligraphy' | 'theme' | 'patterns' | 'frames' | 'fonts' | 'effects' | 'icons' | 'canvas' | null;

// Dynamic Arabic Numeral Converter
const formatCardNumerals = (text: string, style: 'eastern' | 'western'): string => {
  if (!text) return text;
  if (style === 'eastern') {
    const easternDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    return text.replace(/[0-9]/g, (w) => easternDigits[parseInt(w, 10)]);
  } else {
    const easternToWestern: Record<string, string> = {
      '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
      '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9'
    };
    return text.replace(/[٠-٩]/g, (e) => easternToWestern[e] || e);
  }
};

export const CardsStudioTab: React.FC<CardsStudioTabProps> = ({
  onBack,
  settings,
  initialTemplate,
}) => {
  const isEnglish = settings.language === 'en';
  const [studioMode, setStudioMode] = useState<'card' | 'depth_wallpaper'>('card');
  const cardPreviewRef = useRef<HTMLDivElement>(null);

  // Initial State Helper
  const getInitialState = (): CardStudioState => ({
    title: initialTemplate?.title || 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
    subtitle: initialTemplate?.subtitle || 'نفحة قرآنية شريفة • تدبر وسكينة',
    content: initialTemplate?.content || 'الَّذِينَ آمَنُوا وَتَطْمَئِنُّ قُلُوبُهُم بِذِكْرِ اللَّهِ ۗ أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
    translation: initialTemplate?.translation || 'شفاء الصدور وسكينة الأرواح في دوام استحضار عظمة الله وذكره في كل وقت وحين.',
    source: initialTemplate?.source || 'سورة الرعد • آية ٢٨',
    badge: initialTemplate?.badge || 'آية كريمة',
    calligraphyHeader: initialTemplate?.calligraphyHeader || 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
    
    themeId: initialTemplate?.themeId || 'emerald',
    ratio: initialTemplate?.ratio || 'standard',
    frameStyle: initialTemplate?.frameStyle || 'royal',
    fontFamily: initialTemplate?.fontFamily || 'amiri',
    iconName: initialTemplate?.iconName || 'sparkles',
    
    ornamentPattern: initialTemplate?.ornamentPattern || 'arabesque',
    patternColor: initialTemplate?.patternColor || '#7ee787',
    patternOpacity: initialTemplate?.patternOpacity ?? 28,
    patternScale: 100,
    
    numeralStyle: 'eastern',
    fontSize: 'large',
    textAlign: 'center',
    textShadow: initialTemplate?.textShadow || 'gold_foil',
    lineHeight: 'relaxed',
    letterSpacing: 0,
    kashidaIntensity: 0,
    
    vignetteIntensity: 45,
    warmthFilter: 0,
    ambientGlowColor: '#2ea043',
    showAmbientGlow: true,
    showCornerOrnaments: true,
    cornerOrnamentStyle: 'clover',
    showWatermark: true,
    
    layers: JSON.parse(JSON.stringify(DEFAULT_LAYERS)),
  });

  // Current Card State
  const [cardState, setCardState] = useState<CardStudioState>(getInitialState);

  // Undo / Redo History Stacks
  const historyRef = useRef<CardStudioState[]>([]);
  const futureRef = useRef<CardStudioState[]>([]);
  const [historyLength, setHistoryLength] = useState<number>(0);
  const [futureLength, setFutureLength] = useState<number>(0);

  // Active Tool Drawer
  const [activeTool, setActiveTool] = useState<StudioTool>('templates');
  const [selectedTemplateCategory, setSelectedTemplateCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Viewport Zoom & Export State
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [showExportSheet, setShowExportSheet] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Hide Main Navigation TabBar while inside full CardsStudio
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('set-tabbar-visible', { detail: false }));
    return () => {
      window.dispatchEvent(new CustomEvent('set-tabbar-visible', { detail: true }));
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  // Helper to commit new state with undo tracking
  const updateCardState = useCallback((updater: (prev: CardStudioState) => CardStudioState, skipHistory = false) => {
    setCardState(prev => {
      const next = updater(prev);
      if (!skipHistory) {
        historyRef.current = [...historyRef.current.slice(-25), prev];
        futureRef.current = [];
        setHistoryLength(historyRef.current.length);
        setFutureLength(0);
      }
      return next;
    });
  }, []);

  // Undo Handler
  const handleUndo = useCallback(() => {
    if (historyRef.current.length === 0) return;
    triggerHaptic('light');
    const prev = historyRef.current[historyRef.current.length - 1];
    const newHistory = historyRef.current.slice(0, -1);
    
    futureRef.current = [cardState, ...futureRef.current];
    historyRef.current = newHistory;
    
    setHistoryLength(newHistory.length);
    setFutureLength(futureRef.current.length);
    setCardState(prev);
    showToast(isEnglish ? 'Undo' : 'تراجع ↺');
  }, [cardState, isEnglish]);

  // Redo Handler
  const handleRedo = useCallback(() => {
    if (futureRef.current.length === 0) return;
    triggerHaptic('light');
    const next = futureRef.current[0];
    const newFuture = futureRef.current.slice(1);
    
    historyRef.current = [...historyRef.current, cardState];
    futureRef.current = newFuture;
    
    setHistoryLength(historyRef.current.length);
    setFutureLength(newFuture.length);
    setCardState(next);
    showToast(isEnglish ? 'Redo' : 'إعادة ↻');
  }, [cardState, isEnglish]);

  // Keyboard Shortcuts (Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (e.shiftKey) {
          e.preventDefault();
          handleRedo();
        } else {
          e.preventDefault();
          handleUndo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleUndo, handleRedo]);

  // Apply a Preset Template
  const handleApplyTemplate = (tpl: CardStudioTemplate) => {
    triggerHaptic('selection');
    updateCardState(prev => ({
      ...prev,
      title: tpl.title,
      subtitle: tpl.subtitle,
      content: tpl.content,
      translation: tpl.translation || '',
      source: tpl.source,
      badge: tpl.badge,
      calligraphyHeader: tpl.calligraphyHeader || prev.calligraphyHeader,
      themeId: tpl.themeId,
      ratio: tpl.ratio,
      frameStyle: tpl.frameStyle,
      fontFamily: tpl.fontFamily,
      iconName: tpl.iconName,
      ornamentPattern: tpl.ornamentPattern,
      patternColor: tpl.patternColor || prev.patternColor,
      patternOpacity: tpl.patternOpacity ?? prev.patternOpacity,
      textShadow: tpl.textShadow || prev.textShadow,
    }));
    showToast(isEnglish ? 'Template applied!' : 'تم تطبيق القالب بنجاح! ✨');
  };

  // Apply Scripture from Search
  const handleInsertScripture = (item: IslamicScriptureItem) => {
    triggerHaptic('selection');
    updateCardState(prev => ({
      ...prev,
      title: item.title,
      subtitle: item.subtitle,
      content: item.content,
      translation: item.translation || '',
      source: item.source,
      badge: item.badge,
      iconName: item.iconName,
    }));
    showToast(isEnglish ? 'Scripture loaded!' : 'تم إدراج النص القرآني/الحديث بنجاح! 📖');
    setActiveTool('content');
  };

  // Reset to Default
  const handleResetCard = () => {
    triggerHaptic('impact');
    updateCardState(() => getInitialState());
    showToast(isEnglish ? 'Reset to default' : 'تمت استعادة الإعدادات الافتراضية');
  };

  // Add Kashida (Tatweel) to selected text
  const handleAddKashida = () => {
    triggerHaptic('light');
    updateCardState(prev => ({
      ...prev,
      content: prev.content.replace(/([بتثجحخسشصضطظعغفقكلمنهي])([بتثجحخسشصضطظعغفقكلمنهي])/g, '$1ـ$2')
    }));
    showToast(isEnglish ? 'Kashida Tatweel added' : 'تمت إضافة المد والتطويل (الكشيدة) ✍️');
  };

  // Layer Management Helpers
  const toggleLayerVisibility = (layerId: string) => {
    triggerHaptic('selection');
    updateCardState(prev => ({
      ...prev,
      layers: prev.layers.map(l => l.id === layerId ? { ...l, visible: !l.visible } : l)
    }));
  };

  const toggleLayerLock = (layerId: string) => {
    triggerHaptic('selection');
    updateCardState(prev => ({
      ...prev,
      layers: prev.layers.map(l => l.id === layerId ? { ...l, locked: !l.locked } : l)
    }));
  };

  const moveLayerOrder = (layerIndex: number, direction: 'up' | 'down') => {
    triggerHaptic('selection');
    updateCardState(prev => {
      const newLayers = [...prev.layers];
      const targetIndex = direction === 'up' ? layerIndex - 1 : layerIndex + 1;
      if (targetIndex < 0 || targetIndex >= newLayers.length) return prev;
      
      const temp = newLayers[layerIndex];
      newLayers[layerIndex] = newLayers[targetIndex];
      newLayers[targetIndex] = temp;
      
      return {
        ...prev,
        layers: newLayers.map((l, idx) => ({ ...l, order: idx + 1 }))
      };
    });
  };

  // Active theme object
  const currentTheme = useMemo(() => {
    return CARD_STUDIO_THEMES.find(t => t.id === cardState.themeId) || CARD_STUDIO_THEMES[0];
  }, [cardState.themeId]);

  // Active font object
  const currentFont = useMemo(() => {
    return CARD_STUDIO_FONTS.find(f => f.id === cardState.fontFamily) || CARD_STUDIO_FONTS[0];
  }, [cardState.fontFamily]);

  // Check layer visibility
  const isLayerVisible = (type: CardStudioLayer['type']) => {
    const l = cardState.layers.find(item => item.type === type);
    return l ? l.visible : true;
  };

  // Check layer locked
  const isLayerLocked = (type: CardStudioLayer['type']) => {
    const l = cardState.layers.find(item => item.type === type);
    return l ? l.locked : false;
  };

  // Contextual Dynamic Focal Transformations for Camera Motion
  const getCameraMotion = () => {
    switch (activeTool) {
      case 'icons':
        return {
          scale: zoomLevel * 1.15,
          y: 40,
          transition: M3_SPRINGS.expressiveSpatial,
        };
      case 'patterns':
        return {
          scale: zoomLevel * 0.94,
          y: -10,
          transition: M3_SPRINGS.expressiveSpatial,
        };
      case 'fonts':
      case 'content':
      case 'calligraphy':
        return {
          scale: zoomLevel * 1.08,
          y: -18,
          transition: M3_SPRINGS.expressiveSpatial,
        };
      case 'frames':
        return {
          scale: zoomLevel * 0.96,
          y: 0,
          transition: M3_SPRINGS.expressiveSpatial,
        };
      default:
        return {
          scale: zoomLevel,
          y: 0,
          transition: M3_SPRINGS.expressiveSpatial,
        };
    }
  };

  // High-Res Image Generation (PNG 300 DPI / JPEG) with Isolated Off-Screen Sandbox
  // Solves clipping when card extends outside screen frame or has zoom/camera motion
  const generateBlob = async (format: 'png' | 'jpeg' = 'png'): Promise<Blob | null> => {
    const sourceNode = cardPreviewRef.current;
    if (!sourceNode) return null;

    // Create an isolated unconstrained off-screen sandbox attached to document.body
    const sandbox = document.createElement('div');
    sandbox.setAttribute('aria-hidden', 'true');
    sandbox.style.position = 'fixed';
    sandbox.style.top = '-10000px';
    sandbox.style.left = '-10000px';
    sandbox.style.width = '2400px';
    sandbox.style.height = '3000px';
    sandbox.style.overflow = 'visible';
    sandbox.style.pointerEvents = 'none';
    sandbox.style.opacity = '1';
    sandbox.style.zIndex = '-99999';
    sandbox.style.display = 'flex';
    sandbox.style.alignItems = 'center';
    sandbox.style.justifyContent = 'center';
    sandbox.style.backgroundColor = '#000000';

    // Deep clone the card node
    const clone = sourceNode.cloneNode(true) as HTMLElement;

    // Reset any transform, scale, transition, or animation that might cause clipping
    clone.style.transform = 'none';
    clone.style.webkitTransform = 'none';
    clone.style.transition = 'none';
    clone.style.animation = 'none';
    clone.style.margin = '0';
    clone.style.position = 'relative';
    clone.style.overflow = 'hidden';

    // Standard fixed aspect ratio dimensions for ultra high-res generation
    let fixedWidth = 540;
    let fixedHeight = 675; // 4:5 Standard Portrait
    if (cardState.ratio === 'square') {
      fixedWidth = 600;
      fixedHeight = 600; // 1:1
    } else if (cardState.ratio === 'story') {
      fixedWidth = 540;
      fixedHeight = 960; // 9:16
    } else if (cardState.ratio === 'wide') {
      fixedWidth = 840;
      fixedHeight = 472; // 16:9
    }

    clone.style.width = `${fixedWidth}px`;
    clone.style.height = `${fixedHeight}px`;
    clone.style.maxWidth = 'none';
    clone.style.maxHeight = 'none';
    clone.style.minWidth = `${fixedWidth}px`;
    clone.style.minHeight = `${fixedHeight}px`;

    sandbox.appendChild(clone);
    document.body.appendChild(sandbox);

    try {
      // Allow DOM reflow and font painting
      await new Promise(r => setTimeout(r, 160));
      const exporter = format === 'jpeg' ? toJpeg : toPng;
      const dataUrl = await exporter(clone, {
        quality: 0.98,
        pixelRatio: 2.8, // 300+ DPI Ultra HD
        cacheBust: true,
        backgroundColor: currentTheme.bgHex || '#0a0d14',
      });
      const res = await fetch(dataUrl);
      return await res.blob();
    } catch (err) {
      console.warn('Sandbox export failed, attempting direct source export:', err);
      try {
        const exporter = format === 'jpeg' ? toJpeg : toPng;
        const dataUrl = await exporter(sourceNode, {
          quality: 0.95,
          pixelRatio: 2.5,
          cacheBust: true,
        });
        const res = await fetch(dataUrl);
        return await res.blob();
      } catch (fallbackErr) {
        console.error('All export attempts failed:', fallbackErr);
        return null;
      }
    } finally {
      if (document.body.contains(sandbox)) {
        document.body.removeChild(sandbox);
      }
    }
  };

  const handleShareImage = async () => {
    triggerHaptic('impact');
    setIsExporting(true);
    try {
      const blob = await generateBlob('png');
      if (!blob) {
        showToast(isEnglish ? 'Failed to export image' : 'تعذر تصدير البطاقة');
        return;
      }
      const file = new File([blob], `ajar-islamic-art-${Date.now()}.png`, { type: 'image/png' });

      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: cardState.title,
          text: `« ${cardState.title} »\n${cardState.content}\n\nتطبيق آجر - دليلك الإيماني 🤍`,
        });
        setShowExportSheet(false);
      } else {
        handleDownloadImage('png');
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.error(err);
        handleDownloadImage('png');
      }
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadImage = async (format: 'png' | 'jpeg' = 'png') => {
    triggerHaptic('impact');
    setIsExporting(true);
    try {
      const blob = await generateBlob(format);
      if (!blob) {
        showToast(isEnglish ? 'Failed to export image' : 'تعذر تصدير البطاقة');
        return;
      }
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = `ajar-islamic-card-${Date.now()}.${format}`;
      link.href = url;
      link.click();
      URL.revokeObjectURL(url);
      showToast(isEnglish ? 'Card saved to device!' : 'تم حفظ البطاقة بنجاح في جهازك بدقة فائقة! 🖼️✨');
      setShowExportSheet(false);
    } catch (err) {
      console.error(err);
      showToast(isEnglish ? 'Download failed' : 'فشل تحميل البطاقة');
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyImage = async () => {
    triggerHaptic('selection');
    setIsExporting(true);
    try {
      const blob = await generateBlob('png');
      if (!blob) return;

      if (navigator.clipboard && 'write' in navigator.clipboard && typeof ClipboardItem !== 'undefined') {
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': blob })
        ]);
        showToast(isEnglish ? 'Image copied to clipboard!' : 'تم نسخ صورة البطاقة للحافظة! 📋');
        setShowExportSheet(false);
      } else {
        handleCopyText();
      }
    } catch (err) {
      console.error(err);
      handleCopyText();
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyText = () => {
    let plain = `${cardState.title}\n`;
    if (cardState.calligraphyHeader) plain += `${cardState.calligraphyHeader}\n`;
    if (cardState.subtitle) plain += `${cardState.subtitle}\n`;
    if (cardState.content) plain += `\n« ${cardState.content} »\n`;
    if (cardState.translation) plain += `\n${cardState.translation}\n`;
    if (cardState.source) plain += `\n[ المصدر: ${cardState.source} ]\n`;
    plain += `\nمنقول من تطبيق آجر - رفيقك الإيماني 🤍`;

    navigator.clipboard.writeText(plain);
    showToast(isEnglish ? 'Text copied!' : 'تم نسخ النص المنسق! 📋');
    setShowExportSheet(false);
  };

  // Render SVG Islamic Pattern dynamically with custom color & opacity
  const renderIslamicPattern = () => {
    if (!isLayerVisible('pattern') || cardState.ornamentPattern === 'none') return null;

    const op = (cardState.patternOpacity / 100).toFixed(2);
    const col = cardState.patternColor || currentTheme.accent;

    switch (cardState.ornamentPattern) {
      case 'arabesque':
        return (
          <div 
            className="absolute inset-0 pointer-events-none transition-opacity"
            style={{
              opacity: op,
              backgroundImage: `radial-gradient(circle at 50% 50%, ${col} 1.5px, transparent 1.5px), radial-gradient(circle at 0% 0%, ${col} 1.5px, transparent 1.5px)`,
              backgroundSize: '24px 24px',
            }}
          />
        );
      case 'stars':
        return (
          <div 
            className="absolute inset-0 pointer-events-none transition-opacity"
            style={{
              opacity: op,
              backgroundImage: `repeating-linear-gradient(45deg, ${col} 0, ${col} 1px, transparent 0, transparent 50%), repeating-linear-gradient(-45deg, ${col} 0, ${col} 1px, transparent 0, transparent 50%)`,
              backgroundSize: '28px 28px',
            }}
          />
        );
      case 'girih':
        return (
          <div 
            className="absolute inset-0 pointer-events-none transition-opacity"
            style={{
              opacity: op,
              backgroundImage: `linear-gradient(60deg, ${col} 1px, transparent 1px), linear-gradient(120deg, ${col} 1px, transparent 1px), linear-gradient(0deg, ${col} 1px, transparent 1px)`,
              backgroundSize: '36px 36px',
            }}
          />
        );
      case 'zellij':
        return (
          <div 
            className="absolute inset-0 pointer-events-none transition-opacity"
            style={{
              opacity: op,
              backgroundImage: `linear-gradient(30deg, ${col} 12%, transparent 12.5%, transparent 87%, ${col} 87.5%, ${col}), linear-gradient(150deg, ${col} 12%, transparent 12.5%, transparent 87%, ${col} 87.5%, ${col}), linear-gradient(30deg, ${col} 12%, transparent 12.5%, transparent 87%, ${col} 87.5%, ${col}), linear-gradient(150deg, ${col} 12%, transparent 12.5%, transparent 87%, ${col} 87.5%, ${col})`,
              backgroundSize: '36px 63px',
              backgroundPosition: '0 0, 0 0, 18px 32px, 18px 32px',
            }}
          />
        );
      case 'floral':
        return (
          <div 
            className="absolute inset-0 pointer-events-none transition-opacity"
            style={{
              opacity: op,
              backgroundImage: `radial-gradient(circle at 100% 50%, transparent 20%, ${col} 21%, ${col} 34%, transparent 35%, transparent), radial-gradient(circle at 0% 50%, transparent 20%, ${col} 21%, ${col} 34%, transparent 35%, transparent)`,
              backgroundSize: '40px 40px',
            }}
          />
        );
      case 'mashrabiya':
        return (
          <div 
            className="absolute inset-0 pointer-events-none transition-opacity"
            style={{
              opacity: op,
              backgroundImage: `linear-gradient(45deg, ${col} 25%, transparent 25%), linear-gradient(-45deg, ${col} 25%, transparent 25%), linear-gradient(45deg, transparent 75%, ${col} 75%), linear-gradient(-45deg, transparent 75%, ${col} 75%)`,
              backgroundSize: '20px 20px',
            }}
          />
        );
      case 'hexagram':
        return (
          <div 
            className="absolute inset-0 pointer-events-none transition-opacity"
            style={{
              opacity: op,
              backgroundImage: `radial-gradient(${col} 15%, transparent 16%), radial-gradient(${col} 15%, transparent 16%)`,
              backgroundSize: '32px 32px',
              backgroundPosition: '0 0, 16px 16px',
            }}
          />
        );
      case 'kufic':
        return (
          <div 
            className="absolute inset-0 pointer-events-none transition-opacity"
            style={{
              opacity: op,
              backgroundImage: `linear-gradient(0deg, transparent 24%, ${col} 25%, ${col} 26%, transparent 27%, transparent 74%, ${col} 75%, ${col} 76%, transparent 77%, transparent), linear-gradient(90deg, transparent 24%, ${col} 25%, ${col} 26%, transparent 27%, transparent 74%, ${col} 75%, ${col} 76%, transparent 77%, transparent)`,
              backgroundSize: '45px 45px',
            }}
          />
        );
      case 'subtle_dots':
      default:
        return (
          <div 
            className="absolute inset-0 pointer-events-none transition-opacity"
            style={{
              opacity: op,
              backgroundImage: `radial-gradient(${col} 1px, transparent 1px)`,
              backgroundSize: '16px 16px',
            }}
          />
        );
    }
  };

  // Render Selected Icon
  const renderCardIcon = () => {
    if (!isLayerVisible('icon')) return null;
    const iconClass = "w-6 h-6 sm:w-7 sm:h-7";
    switch (cardState.iconName) {
      case 'book':
        return <NobleQuranIcon className={iconClass} />;
      case 'kaaba':
        return <KaabaIcon className={iconClass} />;
      case 'mosque':
        return <MosqueMinaretIcon className={iconClass} />;
      case 'tasbih':
        return <MisbahaTasbihIcon className={iconClass} />;
      case 'hisn':
        return <HisnMuslimIcon className={iconClass} />;
      case 'pray':
        return <DuaHandsIcon className={iconClass} />;
      case 'sunnah':
        return <PropheticSunnahIcon className={iconClass} />;
      case 'deed':
        return <GoodDeedIcon className={iconClass} />;
      case 'shield':
        return <CreedShieldAlertIcon className={iconClass} />;
      case 'heart':
        return <Heart className={iconClass} />;
      case 'moon':
        return <Moon className={iconClass} />;
      case 'sun':
        return <Sun className={iconClass} />;
      case 'flame':
        return <Flame className={iconClass} />;
      case 'compass':
        return <Compass className={iconClass} />;
      case 'sparkles':
      default:
        return <Sparkles className={iconClass} />;
    }
  };

  // Text Shadow Style Helper
  const getTextShadowStyle = () => {
    switch (cardState.textShadow) {
      case 'gold_foil':
        return {
          textShadow: '0 1px 2px rgba(0,0,0,0.6), 0 0 12px rgba(255,215,0,0.35)',
        };
      case 'emerald_foil':
        return {
          textShadow: '0 1px 2px rgba(0,0,0,0.6), 0 0 14px rgba(16,185,129,0.5)',
        };
      case 'silver_foil':
        return {
          textShadow: '0 1px 2px rgba(0,0,0,0.6), 0 0 12px rgba(226,232,240,0.5)',
        };
      case 'glow':
        return {
          textShadow: `0 0 16px ${currentTheme.glow}, 0 0 32px ${currentTheme.accent}88`,
        };
      case 'emboss':
        return {
          textShadow: '0 -1px 1px rgba(255,255,255,0.4), 0 2px 4px rgba(0,0,0,0.8)',
        };
      case 'subtle':
        return {
          textShadow: '0 2px 4px rgba(0,0,0,0.5)',
        };
      default:
        return {};
    }
  };

  // Aspect Ratio Dimensions
  const getCanvasDimensions = () => {
    switch (cardState.ratio) {
      case 'story':
        return 'w-[290px] sm:w-[320px] aspect-[9/16] min-h-[490px] sm:min-h-[540px]';
      case 'square':
        return 'w-[310px] sm:w-[370px] aspect-square min-h-[310px] sm:min-h-[370px]';
      case 'wide':
        return 'w-[330px] sm:w-[430px] aspect-[16/9] min-h-[210px] sm:min-h-[250px]';
      case 'standard':
      default:
        return 'w-[310px] sm:w-[350px] aspect-[4/5] min-h-[400px] sm:min-h-[450px]';
    }
  };

  // Filtered Templates
  const filteredTemplates = useMemo(() => {
    if (selectedTemplateCategory === 'all') return CARD_STUDIO_TEMPLATES;
    return CARD_STUDIO_TEMPLATES.filter(t => t.category === selectedTemplateCategory);
  }, [selectedTemplateCategory]);

  // Filtered Scripture Library
  const filteredScriptures = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return SCRIPTURE_SEARCH_LIBRARY;
    return SCRIPTURE_SEARCH_LIBRARY.filter(item => 
      item.title.toLowerCase().includes(q) ||
      item.content.toLowerCase().includes(q) ||
      item.source.toLowerCase().includes(q) ||
      item.categoryTitle.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  // Switch to Depth Wallpaper Studio if selected
  if (studioMode === 'depth_wallpaper') {
    return (
      <DepthWallpaperStudio
        settings={settings}
        onBack={() => setStudioMode('card')}
        isEnglish={isEnglish}
      />
    );
  }

  return (
    <div 
      className="fixed inset-0 z-50 w-full h-[100dvh] flex flex-col bg-[#08090d] text-[#e3e3e3] overflow-hidden select-none font-sans"
      dir={isEnglish ? 'ltr' : 'rtl'}
    >
      {/* 🌟 1. PRO TOP APP BAR */}
      <header className="h-14 px-3 sm:px-4 bg-[#12131b]/90 backdrop-blur-md border-b border-white/[0.08] flex items-center justify-between gap-2 shrink-0 z-20 shadow-md">
        {/* Left Side: Back & Undo / Redo */}
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            onClick={() => {
              triggerHaptic('selection');
              onBack();
            }}
            className="p-2 rounded-full hover:bg-white/10 active:scale-95 transition-all text-white/90 hover:text-white cursor-pointer"
            title={isEnglish ? 'Back to App' : 'العودة للتطبيق'}
          >
            <ArrowRight className="w-5 h-5 rtl:rotate-0 ltr:rotate-180" />
          </button>

          {/* Undo / Redo Buttons */}
          <div className="flex items-center bg-white/[0.06] rounded-full p-0.5 border border-white/[0.06]">
            <button
              onClick={handleUndo}
              disabled={historyLength === 0}
              className="p-1.5 sm:p-2 rounded-full hover:bg-white/10 active:scale-90 transition-all text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              title={isEnglish ? `Undo (${historyLength})` : `تراجع (${historyLength})`}
            >
              <Undo2 className="w-4 h-4 rtl:rotate-180" />
            </button>

            <button
              onClick={handleRedo}
              disabled={futureLength === 0}
              className="p-1.5 sm:p-2 rounded-full hover:bg-white/10 active:scale-90 transition-all text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              title={isEnglish ? `Redo (${futureLength})` : `إعادة (${futureLength})`}
            >
              <Redo2 className="w-4 h-4 rtl:rotate-180" />
            </button>
          </div>
        </div>

        {/* Center: Title & Studio Mode Switcher */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="flex items-center bg-white/[0.08] p-0.5 rounded-full border border-white/[0.08]">
            <button
              onClick={() => {
                triggerHaptic('selection');
                setStudioMode('card');
              }}
              className="px-2.5 sm:px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer bg-amber-400 text-slate-950 shadow-xs"
            >
              {isEnglish ? 'Cards' : 'البطاقات'}
            </button>
            <button
              onClick={() => {
                triggerHaptic('selection');
                setStudioMode('depth_wallpaper');
              }}
              className="px-2.5 sm:px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1 text-purple-300 hover:text-white"
            >
              <Sparkles className="w-3 h-3 text-amber-300" />
              <span>{isEnglish ? 'Depth 3D' : 'العمق 3D 🔮'}</span>
            </button>
          </div>
          <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#a8c7fa]/20 text-[#a8c7fa] border border-[#a8c7fa]/30 uppercase">
            {cardState.ratio}
          </span>
        </div>

        {/* Right Side: Reset & Export */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleResetCard}
            className="p-2 rounded-full hover:bg-white/10 text-white/70 hover:text-white transition-all cursor-pointer"
            title={isEnglish ? 'Reset canvas' : 'إعادة تعيين التصميم'}
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              triggerHaptic('impact');
              setShowExportSheet(true);
            }}
            disabled={isExporting}
            className="h-9 px-3.5 sm:px-4 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 text-slate-950 font-bold text-xs sm:text-sm flex items-center gap-1.5 active:scale-95 transition-all shadow-md cursor-pointer hover:brightness-105"
          >
            {isExporting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Share2 className="w-3.5 h-3.5" />}
            <span>{isEnglish ? 'Export' : 'مشاركة وحفظ'}</span>
          </button>
        </div>
      </header>

      {/* 🖼️ 2. CENTER CANVAS VIEWPORT (SCROLL-FREE, CONTEXTUAL FOCAL MOTION) */}
      <main className="flex-1 min-h-0 w-full flex items-center justify-center p-2 sm:p-4 overflow-hidden relative bg-[radial-gradient(#181b24_1px,transparent_1px)] [background-size:16px_16px]">
        {/* Floating Quick Aspect Ratio Switcher */}
        <div className="absolute top-3 start-3 z-10 flex items-center gap-1 bg-[#12131b]/85 backdrop-blur-md p-1 rounded-full border border-white/10 shadow-lg">
          {[
            { id: 'standard', label: '4:5' },
            { id: 'story', label: '9:16' },
            { id: 'square', label: '1:1' },
            { id: 'wide', label: '16:9' },
          ].map(r => (
            <button
              key={r.id}
              onClick={() => {
                triggerHaptic('selection');
                updateCardState(prev => ({ ...prev, ratio: r.id as any }));
              }}
              className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold transition-all cursor-pointer ${
                cardState.ratio === r.id
                  ? 'bg-amber-400 text-slate-950 shadow-xs'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        {/* Floating Quick Canvas Zoom Controls */}
        <div className="absolute top-3 end-3 z-10 flex items-center gap-1 bg-[#12131b]/85 backdrop-blur-md px-2 py-1 rounded-full border border-white/10 shadow-lg">
          <button
            onClick={() => setZoomLevel(prev => Math.max(0.65, prev - 0.1))}
            className="p-1 rounded-full hover:bg-white/10 text-white/80 active:scale-90"
            title="تصغير"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="text-[10px] font-mono font-bold text-white/90 px-1">
            {Math.round(zoomLevel * 100)}%
          </span>
          <button
            onClick={() => setZoomLevel(prev => Math.min(1.4, prev + 0.1))}
            className="p-1 rounded-full hover:bg-white/10 text-white/80 active:scale-90"
            title="تكبير"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setZoomLevel(1)}
            className="p-1 rounded-full hover:bg-white/10 text-white/60 active:scale-90 text-[10px] font-bold"
            title="ملاءمة"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 🎴 THE LIVE CARD PREVIEW WITH CONTEXTUAL CAMERA MOTION */}
        <motion.div
          animate={getCameraMotion()}
          transition={M3_SPRINGS.expressiveSpatial}
          className="relative max-h-full flex items-center justify-center"
        >
          <div
            ref={cardPreviewRef}
            className={`relative rounded-[28px] sm:rounded-[32px] p-5 sm:p-6 overflow-hidden flex flex-col justify-between shadow-2xl transition-all duration-300 bg-gradient-to-br ${currentTheme.grad} ${getCanvasDimensions()}`}
            style={{
              fontFamily: currentFont.fontFamily,
              backgroundColor: currentTheme.bgHex,
            }}
          >
            {/* Dynamic Background Pattern */}
            {renderIslamicPattern()}

            {/* Atmospheric Lighting Orbs */}
            {cardState.showAmbientGlow && (
              <>
                <div
                  className="absolute -top-16 -end-16 w-44 h-44 rounded-full blur-3xl opacity-35 pointer-events-none transition-all"
                  style={{ backgroundColor: currentTheme.glow }}
                />
                <div
                  className="absolute -bottom-16 -start-16 w-44 h-44 rounded-full blur-3xl opacity-30 pointer-events-none transition-all"
                  style={{ backgroundColor: currentTheme.accent }}
                />
              </>
            )}

            {/* Atmospheric Vignette Filter */}
            {isLayerVisible('vignette') && cardState.vignetteIntensity > 0 && (
              <div 
                className="absolute inset-0 pointer-events-none z-0"
                style={{
                  background: `radial-gradient(circle at center, transparent 40%, rgba(0, 0, 0, ${cardState.vignetteIntensity / 100}) 100%)`
                }}
              />
            )}

            {/* Frame / Border Architectural Styling */}
            {isLayerVisible('frame') && cardState.frameStyle !== 'none' && (
              <div 
                className={`absolute inset-3 sm:inset-3.5 rounded-[22px] sm:rounded-[26px] pointer-events-none z-0 transition-all ${
                  cardState.frameStyle === 'royal' 
                    ? 'border-2 border-amber-300/45 shadow-[inset_0_0_15px_rgba(251,191,36,0.15)]' 
                    : cardState.frameStyle === 'double_border'
                    ? 'border-2 border-white/25 shadow-[inset_0_0_0_3px_rgba(255,255,255,0.08)]'
                    : cardState.frameStyle === 'arch'
                    ? 'border-2 border-emerald-400/40 rounded-t-[55px]'
                    : cardState.frameStyle === 'dome'
                    ? 'border-2 border-amber-300/40 rounded-t-[75px]'
                    : cardState.frameStyle === 'ornamental'
                    ? 'border-2 border-white/30 border-dashed'
                    : 'border border-white/15'
                }`}
                style={{
                  borderColor: cardState.frameStyle === 'royal' || cardState.frameStyle === 'dome' ? '#ffd566' : undefined,
                }}
              />
            )}

            {/* Corner Ornaments (❖ / ۞) */}
            {cardState.showCornerOrnaments && (
              <>
                <span className="absolute top-4 start-4 text-xs opacity-65 select-none pointer-events-none z-10" style={{ color: currentTheme.accent }}>❖</span>
                <span className="absolute top-4 end-4 text-xs opacity-65 select-none pointer-events-none z-10" style={{ color: currentTheme.accent }}>❖</span>
                <span className="absolute bottom-4 start-4 text-xs opacity-65 select-none pointer-events-none z-10" style={{ color: currentTheme.accent }}>❖</span>
                <span className="absolute bottom-4 end-4 text-xs opacity-65 select-none pointer-events-none z-10" style={{ color: currentTheme.accent }}>❖</span>
              </>
            )}

            {/* TOP CARD SECTION: Badge, Calligraphy Header & Center Icon */}
            <div className="relative z-10 w-full flex flex-col items-center gap-1.5 text-center pt-1">
              {isLayerVisible('badge') && cardState.badge && (
                <div
                  className="px-3 py-0.5 rounded-full text-[10.5px] sm:text-[11.5px] font-bold tracking-wide border shadow-sm transition-all"
                  style={{
                    fontFamily: currentFont.fontFamily,
                    backgroundColor: `${currentTheme.accent}22`,
                    borderColor: `${currentTheme.accent}55`,
                    color: currentTheme.accent,
                  }}
                >
                  {formatCardNumerals(cardState.badge, cardState.numeralStyle)}
                </div>
              )}

              {isLayerVisible('calligraphy') && cardState.calligraphyHeader && (
                <div 
                  className="text-xs sm:text-sm font-bold text-amber-300/90 tracking-wide mt-0.5"
                  style={{ 
                    fontFamily: '"Amiri", serif',
                    textShadow: '0 0 8px rgba(251,191,36,0.3)'
                  }}
                >
                  {cardState.calligraphyHeader}
                </div>
              )}

              {isLayerVisible('icon') && (
                <motion.div 
                  animate={{ scale: activeTool === 'icons' ? [1, 1.12, 1] : 1 }}
                  transition={{ duration: 0.6, repeat: activeTool === 'icons' ? Infinity : 0 }}
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl flex items-center justify-center shadow-md border transition-all mt-0.5"
                  style={{
                    backgroundColor: 'rgba(255, 255, 255, 0.08)',
                    borderColor: activeTool === 'icons' ? currentTheme.accent : 'rgba(255, 255, 255, 0.15)',
                    color: currentTheme.accent,
                  }}
                >
                  {renderCardIcon()}
                </motion.div>
              )}

              {isLayerVisible('title') && cardState.title && (
                <h2 
                  className={`font-bold text-white tracking-tight leading-snug break-words px-2 max-w-full ${
                    cardState.fontSize === 'massive' ? 'text-lg sm:text-2xl' :
                    cardState.fontSize === 'xlarge' ? 'text-base sm:text-xl' :
                    cardState.fontSize === 'large' ? 'text-sm sm:text-lg' : 'text-xs sm:text-base'
                  }`}
                  style={{ 
                    fontFamily: currentFont.fontFamily,
                    textAlign: cardState.textAlign,
                    ...getTextShadowStyle(),
                  }}
                >
                  {formatCardNumerals(cardState.title, cardState.numeralStyle)}
                </h2>
              )}

              {isLayerVisible('subtitle') && cardState.subtitle && (
                <p 
                  className="text-[11px] sm:text-xs text-white/75 font-medium leading-normal max-w-[90%] px-1"
                  style={{ 
                    fontFamily: currentFont.fontFamily,
                    textAlign: cardState.textAlign 
                  }}
                >
                  {formatCardNumerals(cardState.subtitle, cardState.numeralStyle)}
                </p>
              )}
            </div>

            {/* MIDDLE CARD SECTION: Content / Quranic Ayah / Hadith */}
            <div className="relative z-10 w-full my-auto py-2.5 px-2 flex flex-col items-center justify-center text-center">
              {isLayerVisible('content') && cardState.content && (
                <div 
                  className={`font-bold text-white leading-relaxed break-words px-1 max-w-full ${
                    cardState.fontSize === 'massive' ? 'text-lg sm:text-2xl' :
                    cardState.fontSize === 'xlarge' ? 'text-base sm:text-xl' :
                    cardState.fontSize === 'large' ? 'text-sm sm:text-lg' : 'text-xs sm:text-base'
                  }`}
                  style={{ 
                    fontFamily: currentFont.fontFamily,
                    textAlign: cardState.textAlign,
                    ...getTextShadowStyle(),
                  }}
                >
                  « {formatCardNumerals(cardState.content, cardState.numeralStyle)} »
                </div>
              )}

              {isLayerVisible('translation') && cardState.translation && (
                <div 
                  className="mt-2.5 p-2 sm:p-2.5 rounded-xl bg-white/[0.06] border border-white/10 text-[10.5px] sm:text-xs text-white/85 leading-relaxed max-w-full"
                  style={{ 
                    fontFamily: currentFont.fontFamily,
                    textAlign: cardState.textAlign 
                  }}
                >
                  {formatCardNumerals(cardState.translation, cardState.numeralStyle)}
                </div>
              )}

              {isLayerVisible('source') && cardState.source && (
                <div 
                  className="mt-2 text-[10px] sm:text-[11px] font-bold tracking-wide"
                  style={{ 
                    fontFamily: currentFont.fontFamily,
                    color: currentTheme.accent 
                  }}
                >
                  [ {formatCardNumerals(cardState.source, cardState.numeralStyle)} ]
                </div>
              )}
            </div>

            {/* BOTTOM CARD SECTION: Watermark Footer */}
            {isLayerVisible('watermark') && cardState.showWatermark && (
              <div className="relative z-10 pt-2 border-t border-white/15 flex items-center justify-between text-[9.5px] sm:text-[10.5px] text-white/70">
                <div className="flex items-center gap-1">
                  <Shield className="w-3 h-3 text-emerald-400" />
                  <span style={{ fontFamily: currentFont.fontFamily }}>
                    {isEnglish ? 'Verified Islamic App' : 'محتوى إسلامي موثق ومحقق'}
                  </span>
                </div>
                <div className="font-mono font-bold tracking-wider" style={{ color: currentTheme.accent }}>
                  ajar.app
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </main>

      {/* 🎛️ 3. LUXURY EXPANDABLE TOOL SHEET & FLOATING TABBAR RIBBON */}
      <footer className="w-full flex flex-col shrink-0 z-30 pb-2 sm:pb-3 px-2 sm:px-4">
        
        {/* ELEVATED DRAWER / CONTROL PANEL (Smooth Sheet with Frosted Glass) */}
        <AnimatePresence>
          {activeTool && (
            <motion.div
              initial={{ y: 20, opacity: 0, scale: 0.98 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 20, opacity: 0, scale: 0.98 }}
              transition={M3_SPRINGS.expressiveSpatial}
              className="w-full max-w-2xl mx-auto mb-2.5 rounded-[26px] bg-[#141622]/95 backdrop-blur-2xl border border-white/15 shadow-[0_-8px_32px_rgba(0,0,0,0.6)] overflow-hidden flex flex-col max-h-[220px]"
            >
              {/* Drawer Draggable Pill & Header */}
              <div className="pt-2 px-4 pb-1.5 bg-white/[0.02] border-b border-white/[0.06] flex flex-col gap-1 shrink-0">
                <div className="w-9 h-1 rounded-full bg-white/20 mx-auto" />
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-amber-400" />
                    {activeTool === 'templates' && (isEnglish ? 'Templates Library' : 'مكتبة القوالب الجاهزة')}
                    {activeTool === 'search' && (isEnglish ? 'Quran & Hadith Library' : 'مكتبة الآيات والأحاديث الموثقة')}
                    {activeTool === 'layers' && (isEnglish ? 'Layers Manager' : 'مدير الطبقات والعناصر')}
                    {activeTool === 'content' && (isEnglish ? 'Edit Text Content' : 'تحرير النصوص والآيات')}
                    {activeTool === 'calligraphy' && (isEnglish ? 'Calligraphy Headers' : 'الاستفتاح والخطوط المخطوطة')}
                    {activeTool === 'theme' && (isEnglish ? 'Colors & Themes' : 'لوحات الألوان والذهب')}
                    {activeTool === 'patterns' && (isEnglish ? 'Islamic Patterns' : 'النقوش والزخارف الهندسية')}
                    {activeTool === 'frames' && (isEnglish ? 'Frames & Mihrabs' : 'الإطارات والمحاريب والقباب')}
                    {activeTool === 'fonts' && (isEnglish ? 'Typography & Numerals' : 'الخطوط وتنسيق الأرقام')}
                    {activeTool === 'effects' && (isEnglish ? 'Atmosphere & Lighting' : 'المؤثرات والإضاءة والظل')}
                    {activeTool === 'icons' && (isEnglish ? 'Islamic Icons' : 'الأيقونات الإسلامية')}
                    {activeTool === 'canvas' && (isEnglish ? 'Canvas & Layout' : 'الأبعاد والتنسيق العام')}
                  </span>

                  <button
                    onClick={() => setActiveTool(null)}
                    className="p-1 rounded-full hover:bg-white/10 text-white/60 hover:text-white transition-colors cursor-pointer"
                    title="إغلاق اللوحة"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Drawer Inner Scrollable Content */}
              <div className="p-3 overflow-y-auto no-scrollbar flex-1">
                {/* 1. TEMPLATES TOOL */}
                {activeTool === 'templates' && (
                  <div className="flex flex-col gap-2.5">
                    {/* Featured 3D Depth Wallpaper Banner */}
                    <div className="p-3 rounded-2xl bg-gradient-to-r from-purple-900/60 via-indigo-900/50 to-pink-900/60 border border-purple-500/30 flex items-center justify-between gap-3 shadow-md">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-purple-500/30 text-purple-300 flex items-center justify-center shrink-0">
                          <Sparkles className="w-4 h-4 text-amber-300 animate-spin" style={{ animationDuration: '4s' }} />
                        </div>
                        <div>
                          <h4 className="text-xs font-black text-white">
                            {isEnglish ? 'Try 3D Depth Wallpaper Studio' : 'جديد: استوديو خلفيات العمق ثلاثية الأبعاد 🔮'}
                          </h4>
                          <p className="text-[10.5px] text-white/70">
                            {isEnglish ? 'Nestle clocks cleanly behind photo subjects' : 'تداخل الساعة أسفل الجسد المنفصل بانميشن فيزيائي'}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          triggerHaptic('impact');
                          setStudioMode('depth_wallpaper');
                        }}
                        className="px-3 py-1.5 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 text-white font-black text-xs shrink-0 cursor-pointer active:scale-95 shadow-sm"
                      >
                        {isEnglish ? 'Open Studio' : 'دخول الاستوديو'}
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                      {[
                        { id: 'all', label: 'الكل' },
                        { id: 'quran', label: 'قرآن وتدبر' },
                        { id: 'hadith', label: 'حديث نبوي' },
                        { id: 'dua', label: 'أدعية ومناجاة' },
                        { id: 'friday', label: 'يوم الجمعة' },
                        { id: 'wisdom', label: 'درر وحكم' },
                        { id: 'patience', label: 'الصبر والفرج' },
                      ].map(cat => (
                        <button
                          key={cat.id}
                          onClick={() => setSelectedTemplateCategory(cat.id)}
                          className={`h-7 px-3 rounded-full text-[11px] font-bold whitespace-nowrap cursor-pointer transition-all ${
                            selectedTemplateCategory === cat.id
                              ? 'bg-amber-400 text-slate-950 shadow-sm'
                              : 'bg-white/5 hover:bg-white/10 text-white/70 border border-white/5'
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                      {filteredTemplates.map(tpl => (
                        <button
                          key={tpl.id}
                          onClick={() => handleApplyTemplate(tpl)}
                          className="p-2.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-amber-400/50 text-start flex flex-col gap-1 transition-all cursor-pointer group shadow-sm active:scale-98"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-amber-400 truncate">{tpl.categoryTitle}</span>
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-white/10 text-white/70 uppercase">{tpl.ratio}</span>
                          </div>
                          <h4 className="text-xs font-bold text-white group-hover:text-amber-300 truncate">{tpl.title}</h4>
                          <p className="text-[10px] text-white/60 line-clamp-1">{tpl.content}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* 2. QURAN & HADITH LIVE SEARCH */}
                {activeTool === 'search' && (
                  <div className="flex flex-col gap-2.5 max-w-xl mx-auto">
                    <AppSearchBar
                      value={searchQuery}
                      onChange={setSearchQuery}
                      placeholder={isEnglish ? 'Search Quran ayahs, hadiths, duas...' : 'ابحث في الآيات، الأحاديث، الأدعية لإدراجها فوراً...'}
                      size="sm"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-36 overflow-y-auto no-scrollbar">
                      {filteredScriptures.map(sc => (
                        <button
                          key={sc.id}
                          onClick={() => handleInsertScripture(sc)}
                          className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 hover:border-amber-400 text-start flex flex-col gap-0.5 transition-all cursor-pointer"
                        >
                          <div className="flex items-center justify-between text-[10px] text-amber-400 font-bold">
                            <span>{sc.title}</span>
                            <span>{sc.source}</span>
                          </div>
                          <p className="text-[11px] text-white/90 line-clamp-1">« {sc.content} »</p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* 3. LAYERS MANAGER TOOL */}
                {activeTool === 'layers' && (
                  <div className="flex flex-col gap-1.5 max-w-xl mx-auto">
                    {cardState.layers.map((layer, idx) => (
                      <div
                        key={layer.id}
                        className="flex items-center justify-between p-2 rounded-xl bg-white/[0.04] border border-white/10 hover:bg-white/[0.07] transition-all"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-white/40">{idx + 1}</span>
                          <span className="text-xs font-bold text-white">{layer.nameAr}</span>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => moveLayerOrder(idx, 'up')}
                            disabled={idx === 0}
                            className="p-1 rounded hover:bg-white/10 text-white/70 disabled:opacity-20 cursor-pointer"
                            title="تحريك لأعلى"
                          >
                            <ChevronUp className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => moveLayerOrder(idx, 'down')}
                            disabled={idx === cardState.layers.length - 1}
                            className="p-1 rounded hover:bg-white/10 text-white/70 disabled:opacity-20 cursor-pointer"
                            title="تحريك لأسفل"
                          >
                            <ChevronDown className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => toggleLayerLock(layer.id)}
                            className={`p-1 rounded hover:bg-white/10 transition-colors cursor-pointer ${
                              layer.locked ? 'text-amber-400 font-bold' : 'text-white/60'
                            }`}
                            title={layer.locked ? 'مقفل' : 'قابل للتعديل'}
                          >
                            {layer.locked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                          </button>

                          <button
                            onClick={() => toggleLayerVisibility(layer.id)}
                            className={`p-1 rounded hover:bg-white/10 transition-colors cursor-pointer ${
                              layer.visible ? 'text-emerald-400 font-bold' : 'text-rose-400'
                            }`}
                            title={layer.visible ? 'ظاهر' : 'مخفي'}
                          >
                            {layer.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* 4. CONTENT TEXT EDITOR */}
                {activeTool === 'content' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-2xl mx-auto">
                    <div>
                      <label className="text-[10.5px] font-bold text-white/70 block mb-1">العنوان الرئيسي</label>
                      <input
                        type="text"
                        value={cardState.title}
                        disabled={isLayerLocked('title')}
                        onChange={e => updateCardState(prev => ({ ...prev, title: e.target.value }))}
                        className="w-full h-9 px-3 rounded-xl bg-white/[0.06] border border-white/10 text-xs text-white focus:border-amber-400 outline-none disabled:opacity-50"
                      />
                    </div>

                    <div>
                      <label className="text-[10.5px] font-bold text-white/70 block mb-1">العنوان الفرعي</label>
                      <input
                        type="text"
                        value={cardState.subtitle}
                        disabled={isLayerLocked('subtitle')}
                        onChange={e => updateCardState(prev => ({ ...prev, subtitle: e.target.value }))}
                        className="w-full h-9 px-3 rounded-xl bg-white/[0.06] border border-white/10 text-xs text-white focus:border-amber-400 outline-none disabled:opacity-50"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-[10.5px] font-bold text-white/70">متن الآية / الحديث الشريف</label>
                        <button
                          type="button"
                          onClick={handleAddKashida}
                          className="text-[10px] px-2 py-0.5 rounded-md bg-amber-400/20 text-amber-300 hover:bg-amber-400/30 border border-amber-400/30 cursor-pointer flex items-center gap-1 font-bold"
                        >
                          <Feather className="w-3 h-3" />
                          <span>إضافة مد وكشيدة (ـ)</span>
                        </button>
                      </div>
                      <textarea
                        rows={2}
                        value={cardState.content}
                        disabled={isLayerLocked('content')}
                        onChange={e => updateCardState(prev => ({ ...prev, content: e.target.value }))}
                        className="w-full p-2.5 rounded-xl bg-white/[0.06] border border-white/10 text-xs text-white focus:border-amber-400 outline-none resize-none leading-relaxed disabled:opacity-50"
                      />
                    </div>

                    <div>
                      <label className="text-[10.5px] font-bold text-white/70 block mb-1">الشرح / الفائدة</label>
                      <input
                        type="text"
                        value={cardState.translation}
                        disabled={isLayerLocked('translation')}
                        onChange={e => updateCardState(prev => ({ ...prev, translation: e.target.value }))}
                        className="w-full h-9 px-3 rounded-xl bg-white/[0.06] border border-white/10 text-xs text-white focus:border-amber-400 outline-none disabled:opacity-50"
                      />
                    </div>

                    <div>
                      <label className="text-[10.5px] font-bold text-white/70 block mb-1">المصدر والتخريج</label>
                      <input
                        type="text"
                        value={cardState.source}
                        disabled={isLayerLocked('source')}
                        onChange={e => updateCardState(prev => ({ ...prev, source: e.target.value }))}
                        className="w-full h-9 px-3 rounded-xl bg-white/[0.06] border border-white/10 text-xs text-white focus:border-amber-400 outline-none disabled:opacity-50"
                      />
                    </div>
                  </div>
                )}

                {/* 5. CALLIGRAPHY HEADERS */}
                {activeTool === 'calligraphy' && (
                  <div className="flex flex-col gap-2 max-w-xl mx-auto">
                    <span className="text-[10.5px] font-bold text-white/70">اختر عبارة الاستفتاح أو المخطوطة:</span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {ISLAMIC_CALLIGRAPHY_PRESETS.map(cal => (
                        <button
                          key={cal.id}
                          onClick={() => {
                            triggerHaptic('selection');
                            updateCardState(prev => ({ ...prev, calligraphyHeader: cal.text }));
                          }}
                          className={`p-2.5 rounded-xl text-center border transition-all cursor-pointer ${
                            cardState.calligraphyHeader === cal.text
                              ? 'bg-amber-400 text-slate-950 font-bold border-transparent shadow-sm'
                              : 'bg-white/[0.04] hover:bg-white/[0.08] text-white/90 border-white/10'
                          }`}
                        >
                          <span className="text-xs block font-bold font-serif">{cal.text}</span>
                          <span className="text-[9.5px] opacity-75 mt-0.5 block">{cal.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* 6. THEMES & FOIL PALETTES */}
                {activeTool === 'theme' && (
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 max-w-2xl mx-auto">
                    {CARD_STUDIO_THEMES.map(theme => {
                      const isSelected = cardState.themeId === theme.id;
                      return (
                        <button
                          key={theme.id}
                          onClick={() => {
                            triggerHaptic('selection');
                            updateCardState(prev => ({ ...prev, themeId: theme.id }));
                          }}
                          className={`p-2 rounded-2xl flex flex-col items-center gap-1 text-center transition-all cursor-pointer border ${
                            isSelected
                              ? 'bg-white/15 border-white shadow-md scale-102 ring-2 ring-amber-400/50'
                              : 'bg-white/[0.04] border-white/10 hover:bg-white/[0.08]'
                          }`}
                        >
                          <div
                            className="w-7 h-7 rounded-full shadow-inner border-2 border-white/30"
                            style={{ backgroundColor: theme.accent }}
                          />
                          <span className="text-[10px] font-bold text-white truncate max-w-full">{theme.nameAr}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* 7. PATTERNS & ORNAMENTS */}
                {activeTool === 'patterns' && (
                  <div className="flex flex-col gap-3 max-w-2xl mx-auto">
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                      {CARD_STUDIO_ORNAMENTS.map(orn => {
                        const isSelected = cardState.ornamentPattern === orn.id;
                        return (
                          <button
                            key={orn.id}
                            onClick={() => {
                              triggerHaptic('selection');
                              updateCardState(prev => ({ ...prev, ornamentPattern: orn.id }));
                            }}
                            className={`p-2 rounded-2xl text-center flex flex-col items-center gap-0.5 transition-all cursor-pointer border ${
                              isSelected
                                ? 'bg-amber-400 text-slate-950 border-transparent font-bold shadow-sm'
                                : 'bg-white/[0.04] hover:bg-white/[0.08] text-white/80 border-white/10'
                            }`}
                          >
                            <span className="text-xs">❖</span>
                            <span className="text-[10px] truncate max-w-full">{orn.nameAr}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-white/10">
                      <div>
                        <span className="text-[10.5px] font-bold text-white/70 block mb-1.5">لون الزخرفة:</span>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {PATTERN_COLOR_PRESETS.map(preset => (
                            <button
                              key={preset.id}
                              onClick={() => {
                                triggerHaptic('selection');
                                updateCardState(prev => ({ ...prev, patternColor: preset.color }));
                              }}
                              className={`w-6 h-6 rounded-full border-2 transition-transform cursor-pointer ${
                                cardState.patternColor === preset.color ? 'scale-115 border-white shadow-md' : 'border-transparent hover:scale-105'
                              }`}
                              style={{ backgroundColor: preset.color }}
                              title={preset.nameAr}
                            />
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between text-[10.5px] font-bold text-white/70 mb-1">
                          <span>شفافية الزخرفة:</span>
                          <span className="font-mono">{cardState.patternOpacity}%</span>
                        </div>
                        <input
                          type="range"
                          min="5"
                          max="90"
                          value={cardState.patternOpacity}
                          onChange={e => updateCardState(prev => ({ ...prev, patternOpacity: Number(e.target.value) }))}
                          className="w-full accent-amber-400 cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 8. FRAMES & MIHRABS */}
                {activeTool === 'frames' && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-w-2xl mx-auto">
                    {CARD_STUDIO_FRAMES.map(fr => {
                      const isSelected = cardState.frameStyle === fr.id;
                      return (
                        <button
                          key={fr.id}
                          onClick={() => {
                            triggerHaptic('selection');
                            updateCardState(prev => ({ ...prev, frameStyle: fr.id }));
                          }}
                          className={`p-2.5 rounded-2xl flex flex-col items-center gap-1 text-center transition-all cursor-pointer border ${
                            isSelected
                              ? 'bg-amber-400 text-slate-950 border-transparent font-bold shadow-md'
                              : 'bg-white/[0.04] hover:bg-white/[0.08] text-white/80 border-white/10'
                          }`}
                        >
                          <Frame className="w-4 h-4" />
                          <span className="text-xs font-bold truncate max-w-full">{fr.nameAr}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* 9. FONTS & NUMERALS */}
                {activeTool === 'fonts' && (
                  <div className="flex flex-col gap-3 max-w-2xl mx-auto">
                    <div className="grid grid-cols-3 gap-2">
                      {CARD_STUDIO_FONTS.map(f => {
                        const isSelected = cardState.fontFamily === f.id;
                        return (
                          <button
                            key={f.id}
                            onClick={() => {
                              triggerHaptic('selection');
                              updateCardState(prev => ({ ...prev, fontFamily: f.id }));
                            }}
                            className={`p-2.5 rounded-2xl text-center transition-all cursor-pointer border ${
                              isSelected
                                ? 'bg-amber-400 text-slate-950 border-transparent font-bold shadow-md'
                                : 'bg-white/[0.04] hover:bg-white/[0.08] text-white/80 border-white/10'
                            }`}
                            style={{ fontFamily: f.fontFamily }}
                          >
                            <span className="text-xs block font-bold">{f.nameAr}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-1 border-t border-white/10">
                      {/* Numerals */}
                      <div className="flex items-center gap-1 bg-white/[0.04] p-1 rounded-xl border border-white/10">
                        <button
                          onClick={() => {
                            triggerHaptic('selection');
                            updateCardState(prev => ({ ...prev, numeralStyle: 'eastern' }));
                          }}
                          className={`flex-1 py-1 rounded-lg text-xs font-bold transition-all ${
                            cardState.numeralStyle === 'eastern' ? 'bg-amber-400 text-slate-950' : 'text-white/70'
                          }`}
                        >
                          ١ ٢ ٣
                        </button>
                        <button
                          onClick={() => {
                            triggerHaptic('selection');
                            updateCardState(prev => ({ ...prev, numeralStyle: 'western' }));
                          }}
                          className={`flex-1 py-1 rounded-lg text-xs font-bold transition-all ${
                            cardState.numeralStyle === 'western' ? 'bg-amber-400 text-slate-950' : 'text-white/70'
                          }`}
                        >
                          1 2 3
                        </button>
                      </div>

                      {/* Text Alignment */}
                      <div className="flex items-center gap-1 bg-white/[0.04] p-1 rounded-xl border border-white/10">
                        <button
                          onClick={() => {
                            triggerHaptic('selection');
                            updateCardState(prev => ({ ...prev, textAlign: 'center' }));
                          }}
                          className={`flex-1 py-1 rounded-lg text-xs font-bold flex items-center justify-center transition-all ${
                            cardState.textAlign === 'center' ? 'bg-amber-400 text-slate-950' : 'text-white/70'
                          }`}
                        >
                          <AlignCenter className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            triggerHaptic('selection');
                            updateCardState(prev => ({ ...prev, textAlign: 'right' }));
                          }}
                          className={`flex-1 py-1 rounded-lg text-xs font-bold flex items-center justify-center transition-all ${
                            cardState.textAlign === 'right' ? 'bg-amber-400 text-slate-950' : 'text-white/70'
                          }`}
                        >
                          <AlignRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Font Size Multiplier */}
                      <div className="flex items-center gap-1 bg-white/[0.04] p-1 rounded-xl border border-white/10">
                        {(['normal', 'large', 'xlarge', 'massive'] as const).map(sz => (
                          <button
                            key={sz}
                            onClick={() => {
                              triggerHaptic('selection');
                              updateCardState(prev => ({ ...prev, fontSize: sz }));
                            }}
                            className={`flex-1 py-1 rounded-lg text-[10px] font-bold transition-all uppercase ${
                              cardState.fontSize === sz ? 'bg-amber-400 text-slate-950' : 'text-white/70'
                            }`}
                          >
                            {sz === 'normal' ? 'S' : sz === 'large' ? 'M' : sz === 'xlarge' ? 'L' : 'XL'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* 10. EFFECTS & LIGHTING */}
                {activeTool === 'effects' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl mx-auto">
                    <div>
                      <span className="text-[10.5px] font-bold text-white/70 block mb-1.5">مؤثرات وإضاءة النص:</span>
                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          { id: 'gold_foil', label: 'ذهب مذهب' },
                          { id: 'glow', label: 'توهج نوراني' },
                          { id: 'emboss', label: 'حفر ونقش' },
                          { id: 'subtle', label: 'ظل ناعم' },
                          { id: 'none', label: 'عادي' },
                        ].map(eff => (
                          <button
                            key={eff.id}
                            onClick={() => {
                              triggerHaptic('selection');
                              updateCardState(prev => ({ ...prev, textShadow: eff.id as any }));
                            }}
                            className={`p-2 rounded-xl text-center text-xs font-bold border transition-all cursor-pointer ${
                              cardState.textShadow === eff.id
                                ? 'bg-amber-400 text-slate-950 border-transparent shadow-sm'
                                : 'bg-white/[0.04] hover:bg-white/[0.08] text-white/80 border-white/10'
                            }`}
                          >
                            {eff.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 justify-center">
                      <div>
                        <div className="flex items-center justify-between text-[10.5px] font-bold text-white/70 mb-1">
                          <span>تعتيم الحواف (Vignette):</span>
                          <span className="font-mono">{cardState.vignetteIntensity}%</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="90"
                          value={cardState.vignetteIntensity}
                          onChange={e => updateCardState(prev => ({ ...prev, vignetteIntensity: Number(e.target.value) }))}
                          className="w-full accent-amber-400 cursor-pointer"
                        />
                      </div>

                      <label className="flex items-center justify-between p-2 rounded-xl bg-white/[0.04] border border-white/10 cursor-pointer">
                        <span className="text-xs font-bold text-white">إضاءة روحية خلفية</span>
                        <input
                          type="checkbox"
                          checked={cardState.showAmbientGlow}
                          onChange={e => updateCardState(prev => ({ ...prev, showAmbientGlow: e.target.checked }))}
                          className="rounded text-amber-400 w-4 h-4"
                        />
                      </label>
                    </div>
                  </div>
                )}

                {/* 11. ICONS TOOL */}
                {activeTool === 'icons' && (
                  <div className="grid grid-cols-4 sm:grid-cols-7 md:grid-cols-14 gap-2">
                    {[
                      { id: 'sparkles', label: 'نور', icon: <Sparkles className="w-4 h-4" /> },
                      { id: 'book', label: 'مصحف', icon: <NobleQuranIcon className="w-4 h-4" /> },
                      { id: 'kaaba', label: 'كعبة', icon: <KaabaIcon className="w-4 h-4" /> },
                      { id: 'mosque', label: 'مسجد', icon: <MosqueMinaretIcon className="w-4 h-4" /> },
                      { id: 'pray', label: 'دعاء', icon: <DuaHandsIcon className="w-4 h-4" /> },
                      { id: 'tasbih', label: 'تسبيح', icon: <MisbahaTasbihIcon className="w-4 h-4" /> },
                      { id: 'hisn', label: 'حصن', icon: <HisnMuslimIcon className="w-4 h-4" /> },
                      { id: 'sunnah', label: 'سنة', icon: <PropheticSunnahIcon className="w-4 h-4" /> },
                      { id: 'deed', label: 'خير', icon: <GoodDeedIcon className="w-4 h-4" /> },
                      { id: 'heart', label: 'قلب', icon: <Heart className="w-4 h-4" /> },
                      { id: 'moon', label: 'هلال', icon: <Moon className="w-4 h-4" /> },
                      { id: 'sun', label: 'شمس', icon: <Sun className="w-4 h-4" /> },
                      { id: 'shield', label: 'عقيدة', icon: <CreedShieldAlertIcon className="w-4 h-4" /> },
                      { id: 'flame', label: 'شعلة', icon: <Flame className="w-4 h-4" /> },
                    ].map(ic => {
                      const isSelected = cardState.iconName === ic.id;
                      return (
                        <button
                          key={ic.id}
                          onClick={() => {
                            triggerHaptic('selection');
                            updateCardState(prev => ({ ...prev, iconName: ic.id }));
                          }}
                          className={`p-2 rounded-2xl flex flex-col items-center gap-1 text-center transition-all cursor-pointer border ${
                            isSelected
                              ? 'bg-amber-400 text-slate-950 border-transparent font-bold shadow-md'
                              : 'bg-white/[0.04] hover:bg-white/[0.08] text-white/80 border-white/10'
                          }`}
                        >
                          {ic.icon}
                          <span className="text-[9.5px] truncate max-w-full">{ic.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* 12. CANVAS & LAYOUT */}
                {activeTool === 'canvas' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl mx-auto">
                    <div>
                      <span className="text-[10.5px] font-bold text-white/70 block mb-1.5">أبعاد البطاقة:</span>
                      <div className="grid grid-cols-4 gap-1.5">
                        {[
                          { id: 'standard', label: 'منشور', ratio: '4:5' },
                          { id: 'story', label: 'ستوري', ratio: '9:16' },
                          { id: 'square', label: 'مربع', ratio: '1:1' },
                          { id: 'wide', label: 'عريض', ratio: '16:9' },
                        ].map(rt => (
                          <button
                            key={rt.id}
                            onClick={() => {
                              triggerHaptic('selection');
                              updateCardState(prev => ({ ...prev, ratio: rt.id as any }));
                            }}
                            className={`p-2 rounded-2xl text-center border cursor-pointer transition-all ${
                              cardState.ratio === rt.id
                                ? 'bg-amber-400 text-slate-950 font-bold border-transparent shadow-sm'
                                : 'bg-white/[0.04] hover:bg-white/[0.08] text-white/80 border-white/10'
                            }`}
                          >
                            <span className="text-xs font-bold block">{rt.label}</span>
                            <span className="text-[9.5px] opacity-75">{rt.ratio}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 justify-center">
                      <label className="flex items-center justify-between p-2 rounded-xl bg-white/[0.04] border border-white/10 cursor-pointer">
                        <span className="text-xs font-bold text-white">العلامة المائية والتوثيق</span>
                        <input
                          type="checkbox"
                          checked={cardState.showWatermark}
                          onChange={e => updateCardState(prev => ({ ...prev, showWatermark: e.target.checked }))}
                          className="rounded text-amber-400 w-4 h-4"
                        />
                      </label>

                      <label className="flex items-center justify-between p-2 rounded-xl bg-white/[0.04] border border-white/10 cursor-pointer">
                        <span className="text-xs font-bold text-white">زخارف الأركان (❖)</span>
                        <input
                          type="checkbox"
                          checked={cardState.showCornerOrnaments}
                          onChange={e => updateCardState(prev => ({ ...prev, showCornerOrnaments: e.target.checked }))}
                          className="rounded text-amber-400 w-4 h-4"
                        />
                      </label>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 🧰 LUXURY FLOATING TABBAR RIBBON (MATCHING APP TABBAR DESIGN) */}
        <div className="w-full max-w-2xl mx-auto h-16 rounded-full bg-[#12131d]/90 backdrop-blur-2xl border border-white/15 shadow-[0_10px_35px_rgba(0,0,0,0.5)] px-2 py-1 flex items-center justify-between gap-1 overflow-x-auto no-scrollbar">
          {[
            { id: 'templates', label: 'القوالب', icon: <LayoutTemplate className="w-4 h-4" /> },
            { id: 'search', label: 'المكتبة', icon: <Search className="w-4 h-4" /> },
            { id: 'content', label: 'النصوص', icon: <Type className="w-4 h-4" /> },
            { id: 'calligraphy', label: 'المخطوطات', icon: <Feather className="w-4 h-4" /> },
            { id: 'theme', label: 'الألوان', icon: <Palette className="w-4 h-4" /> },
            { id: 'patterns', label: 'الزخارف', icon: <Grid className="w-4 h-4" /> },
            { id: 'frames', label: 'المحاريب', icon: <Frame className="w-4 h-4" /> },
            { id: 'fonts', label: 'الخطوط', icon: <Sliders className="w-4 h-4" /> },
            { id: 'effects', label: 'المؤثرات', icon: <Sparkles className="w-4 h-4" /> },
            { id: 'layers', label: 'الطبقات', icon: <Layers className="w-4 h-4" /> },
            { id: 'icons', label: 'الأيقونات', icon: <Heart className="w-4 h-4" /> },
            { id: 'canvas', label: 'الأبعاد', icon: <ImageIcon className="w-4 h-4" /> },
          ].map(tool => {
            const isActive = activeTool === tool.id;
            return (
              <button
                key={tool.id}
                onClick={() => {
                  triggerHaptic('selection');
                  setActiveTool(isActive ? null : tool.id as StudioTool);
                }}
                className={`relative flex-1 min-w-[48px] sm:min-w-[54px] h-12 rounded-full flex flex-col items-center justify-center gap-1 transition-all cursor-pointer select-none ${
                  isActive ? 'text-slate-950 font-bold' : 'text-white/70 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeStudioTabPill"
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-amber-300 to-amber-500 shadow-md z-0"
                    transition={M3_SPRINGS.expressiveSpatial}
                  />
                )}
                <span className="relative z-10 transition-transform active:scale-90">
                  {tool.icon}
                </span>
                <span className="relative z-10 text-[9px] leading-none whitespace-nowrap">
                  {tool.label}
                </span>
              </button>
            );
          })}
        </div>
      </footer>

      {/* 🚀 4. EXPORT & SHARE MODAL SHEET */}
      <AnimatePresence>
        {showExportSheet && (
          <div 
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 bg-black/80 backdrop-blur-sm"
            onClick={() => setShowExportSheet(false)}
          >
            <motion.div
              initial={{ y: 50, opacity: 0, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 50, opacity: 0, scale: 0.96 }}
              onClick={e => e.stopPropagation()}
              className="w-full max-w-sm bg-[#161822] border border-white/15 rounded-3xl p-5 shadow-2xl flex flex-col gap-3"
            >
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Share2 className="w-4 h-4 text-amber-400" />
                  <span>{isEnglish ? 'Export & Share Card' : 'تصدير ومشاركة البطاقة (300 DPI)'}</span>
                </h3>
                <button 
                  onClick={() => setShowExportSheet(false)}
                  className="p-1 rounded-full hover:bg-white/10 text-white/60"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-col gap-2 pt-1">
                <button
                  onClick={handleShareImage}
                  disabled={isExporting}
                  className="w-full h-12 rounded-2xl bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 text-slate-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md disabled:opacity-50"
                >
                  {isExporting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Share2 className="w-4 h-4" />}
                  <span>{isEnglish ? 'Share Image' : 'مشاركة فورية كصورة فائقة الدقة'}</span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleDownloadImage('png')}
                    disabled={isExporting}
                    className="h-11 rounded-2xl bg-white/[0.08] hover:bg-white/15 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer border border-white/10 disabled:opacity-50"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-400" />
                    <span>حفظ PNG عالي الدقة</span>
                  </button>

                  <button
                    onClick={() => handleDownloadImage('jpeg')}
                    disabled={isExporting}
                    className="h-11 rounded-2xl bg-white/[0.08] hover:bg-white/15 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer border border-white/10 disabled:opacity-50"
                  >
                    <Download className="w-3.5 h-3.5 text-sky-400" />
                    <span>حفظ JPG خفيف</span>
                  </button>
                </div>

                <button
                  onClick={handleCopyImage}
                  disabled={isExporting}
                  className="w-full h-11 rounded-2xl bg-white/[0.08] hover:bg-white/15 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer border border-white/10 disabled:opacity-50"
                >
                  <Copy className="w-4 h-4 text-amber-300" />
                  <span>{isEnglish ? 'Copy Image to Clipboard' : 'نسخ صورة البطاقة للحافظة'}</span>
                </button>

                <button
                  onClick={handleCopyText}
                  className="w-full h-10 rounded-2xl bg-transparent hover:bg-white/[0.05] text-white/70 hover:text-white font-medium text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <span>{isEnglish ? 'Copy Text Only' : 'نسخ النص القرآني المنسق فقط'}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 🔔 5. FLOATING TOAST NOTIFICATION */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.92 }}
            className="fixed top-16 inset-x-4 max-w-xs mx-auto z-50 p-2.5 bg-emerald-600/95 backdrop-blur-md text-white font-bold text-xs rounded-2xl text-center shadow-2xl flex items-center justify-center gap-2 border border-emerald-400/40"
          >
            <Check className="w-4 h-4" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CardsStudioTab;
