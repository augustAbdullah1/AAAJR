import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Palette, Maximize, Minimize, Trash2, X, Sliders, Image as ImageIcon, Layout, Eye, Sparkles, Wand2, Paintbrush } from 'lucide-react';
import type { Settings, WidgetInstance, WidgetStyle, WidgetSize } from '../../types';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';

export const WIDGET_SIZES: { id: WidgetSize; label: string; desc: string; grid: string }[] = [
    { id: '1x1', label: 'أيقونة', desc: 'أيقونة ١×١ دائرية', grid: 'w-6 h-6 rounded-full' },
    { id: '2x1', label: 'صغير عريض', desc: 'شريط ٢×١ أفقي', grid: 'w-12 h-6 rounded-md' },
    { id: '2x2', label: 'متوسط مربع', desc: 'ودجت ٢×٢ مربع', grid: 'w-12 h-12 rounded-lg' },
    { id: '4x1', label: 'كامل عريض', desc: 'لافتة ٤×١ طويلة', grid: 'w-24 h-6 rounded-md' },
    { id: '4x2', label: 'كبير تفاعلي', desc: 'بانل ٤×٢ عريض', grid: 'w-24 h-12 rounded-xl' },
    { id: '4x4', label: 'تغطية كاملة', desc: 'ودجت غامر ٤×٤', grid: 'w-24 h-24 rounded-2xl' }
];

export const WIDGET_STYLES: { id: WidgetStyle; label: string; desc: string; bg: string }[] = [
    { id: 'glass', label: 'زجاجي بلوري', desc: 'تأثير بلوري ناصع يناسب كل الخلفيات', bg: 'bg-[var(--card-bg)]  border hover:border-[var(--card-border)]' },
    { id: 'midnight', label: 'كاحل ليلي', desc: 'لون داكن غامق بوقار تام لكبار السن', bg: 'bg-[#0f0f11] border border-[var(--card-border)]' },
    { id: 'sunset', label: 'غروب دافئ', desc: 'مزيج هادي من البرتقالي والأرجواني اللامع', bg: 'bg-gradient-to-br from-orange-500/10 via-red-500/5 to-transparent border border-orange-500/20' },
    { id: 'minimalist', label: 'بسيط ناعم', desc: 'تصميم عريض وبدون تكلف بلون مسطح', bg: 'bg-[var(--card-bg)] border-none' },
    { id: 'neon', label: 'توهج سايبر', desc: 'وهج مشع خلاب من خلف السطور والمحاور', bg: 'bg-gray-50 dark:bg-zinc-900 border border-[var(--theme-accent,rgba(56,189,248,1))] text-[var(--theme-accent)] shadow-[0_0_15px_rgba(56,189,248,0.25)]' },
    { id: 'bordered', label: 'مُحدد صلب', desc: 'إطار سميك محدد بدقة دون غباش هادئ', bg: 'bg-transparent border-2 border-[var(--card-border)]' }
];

export const PREMIUM_GRADIENTS: { id: string; name: string; value: string }[] = [
    { id: 'sunset_glow', name: 'شفق الغروب', value: 'linear-gradient(135deg, rgba(235,120,40,0.45) 0%, rgba(200,40,80,0.25) 100%)' },
    { id: 'kaaba_dark', name: 'وقار الكعبة', value: 'linear-gradient(135deg, rgba(20,20,25,0.95) 0%, rgba(212,175,55,0.15) 100%)' },
    { id: 'morning_breeze', name: 'بريق الفجر', value: 'linear-gradient(135deg, rgba(56,189,248,0.4) 0%, rgba(99,102,241,0.2) 100%)' },
    { id: 'duha_light', name: 'نور الضحى', value: 'linear-gradient(135deg, rgba(253,224,71,0.3) 0%, rgba(249,115,22,0.15) 100%)' },
    { id: 'serene_gold', name: 'حكمة الذهب', value: 'linear-gradient(135deg, rgba(212,175,55,0.35) 0%, rgba(234,179,8,0.1) 100%)' },
    { id: 'emerald_peace', name: 'زمردة السكينة', value: 'linear-gradient(135deg, rgba(16,185,129,0.4) 0%, rgba(4,120,87,0.15) 100%)' },
    { id: 'cosmic_night', name: 'الليل الهادئ', value: 'linear-gradient(135deg, rgba(15,23,42,0.9) 0%, rgba(79,70,229,0.25) 100%)' },
    { id: 'pure_velvet', name: 'مخمل ملكي', value: 'linear-gradient(135deg, rgba(124,58,237,0.4) 0%, rgba(219,39,119,0.15) 100%)' }
];

interface WidgetCustomizerProps {
    widget: WidgetInstance;
    onUpdate: (updates: Partial<WidgetInstance>) => void;
    onClose: () => void;
    settings: Settings;
    setSettings: React.Dispatch<React.SetStateAction<Settings>>;
}

export const WidgetCustomizerModal: React.FC<WidgetCustomizerProps> = ({ widget, onUpdate, onClose, settings, setSettings }) => {
    useBodyScrollLock(true);
    const [activeTab, setActiveTab] = useState<'layout' | 'design' | 'presets'>('layout');
    const accentColor = settings.primaryColor || '#eab308';

    // Play tactile vibration if supported
    const triggerHap = (intensity = 15) => {
        if (typeof window !== 'undefined' && window.navigator && window.navigator.vibrate) {
            window.navigator.vibrate(intensity);
        }
    };

    // Style helper for the real-time background preview inside the card
    const getPreviewStyle = () => {
        const blur = widget.customBlur ?? settings.widgetGlassBlur ?? 40;
        const radius = widget.customRadius ?? settings.widgetBorderRadius ?? 28;
        const opacity = widget.customOpacity ?? settings.widgetGlassOpacity ?? 0.08;

        const baseStyles: React.CSSProperties = {
            borderRadius: `${radius}px`,
            transition: 'all 0.3s ease',
        };

        if (widget.backgroundType === 'color' && widget.backgroundColor) {
            return {
                ...baseStyles,
                backgroundColor: widget.backgroundColor,
                backdropFilter: `blur(${blur}px)`,
                WebkitBackdropFilter: `blur(${blur}px)`,
            };
        }

        if (widget.backgroundType === 'gradient' && widget.backgroundColor) {
            return {
                ...baseStyles,
                background: widget.backgroundColor,
                backdropFilter: `blur(${blur}px)`,
                WebkitBackdropFilter: `blur(${blur}px)`,
            };
        }

        if (widget.backgroundType === 'transparent') {
            return {
                ...baseStyles,
                backgroundColor: 'transparent',
                backdropFilter: 'none',
                WebkitBackdropFilter: 'none',
            };
        }

        if (widget.backgroundType === 'image' && widget.backgroundImage) {
            return {
                ...baseStyles,
                backgroundImage: `url(${widget.backgroundImage})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backdropFilter: `blur(${blur}px)`,
                WebkitBackdropFilter: `blur(${blur}px)`,
            };
        }

        // Preset theme maps
        if (widget.style === 'midnight') {
            return { ...baseStyles, backgroundColor: 'rgba(15, 15, 17, 0.95)', border: '1px solid rgba(255, 255, 255, 0.05)' };
        }
        if (widget.style === 'sunset') {
            return { ...baseStyles, background: 'linear-gradient(to bottom right, rgba(235, 120, 40, 0.15), rgba(200, 40, 80, 0.05))', border: '1px solid rgba(235, 120, 40, 0.2)' };
        }
        if (widget.style === 'neon') {
            return { ...baseStyles, backgroundColor: 'rgba(0, 0, 0, 0.65)', border: `1.5px solid ${accentColor}`, boxShadow: `0 0 15px ${accentColor}25` };
        }
        if (widget.style === 'minimalist') {
            return { ...baseStyles, backgroundColor: 'rgba(255, 255, 255, 0.04)', border: 'none' };
        }
        if (widget.style === 'bordered') {
            return { ...baseStyles, backgroundColor: 'rgba(255, 255, 255, 0.01)', border: '2px solid rgba(255, 255, 255, 0.25)' };
        }

        // Standard Glass
        return {
            ...baseStyles,
            backgroundColor: `rgba(255, 255, 255, ${opacity})`,
            backdropFilter: `blur(${blur}px)`,
            WebkitBackdropFilter: `blur(${blur}px)`,
            border: `1px solid rgba(255, 255, 255, 0.08)`,
        };
    };

    return (
        <AnimatePresence>
            <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[500] bg-gray-50 dark:bg-zinc-900  flex items-center justify-center p-4"
                dir="rtl"
            >
                {/* Backdrop Click */}
                <div className="absolute inset-0 z-0 bg-radial-dense opacity-30 pointer-events-auto" onClick={onClose} />
                
                <motion.div 
                    initial={{ scale: 0.92, y: 15, opacity: 0 }} 
                    animate={{ scale: 1, y: 0, opacity: 1 }} 
                    exit={{ scale: 0.92, y: 15, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                    className="relative bg-[#090a0f] border border-[var(--card-border)] rounded-3xl w-full max-w-lg p-5 overflow-hidden flex flex-col gap-5 shadow-[0_30px_90px_rgba(0,0,0,0.95)] max-h-[92dvh] z-10"
                >
                    {/* Glowing Accent Orb behind header */}
                    <div className="absolute -top-24 -left-24 w-48 h-48 rounded-full blur-[60px] opacity-[0.08] pointer-events-none" style={{ backgroundColor: accentColor }} />
                    <div className="absolute -bottom-24 -right-24 w-48 h-48 rounded-full blur-[60px] opacity-[0.05] bg-emerald-500 pointer-events-none" />

                    {/* HEADER SECTION */}
                    <div className="flex justify-between items-center border-b border-[var(--card-border)] pb-4 shrink-0">
                        <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-2xl flex items-center justify-center bg-[var(--card-bg)] border border-[var(--card-border)] text-amber-500">
                                <Wand2 className="w-4 h-4 text-[var(--theme-accent)] animate-pulse" />
                            </div>
                            <div className="flex flex-col text-right">
                                <h3 className="text-base font-black text-white">مُهندس الودجت الذكي</h3>
                                <span className="text-[9px] text-[var(--card-text-muted)] font-bold uppercase tracking-widest mt-0.5">Premium Widget Architect</span>
                            </div>
                        </div>
                        <button 
                            onClick={() => { triggerHap(10); onClose(); }} 
                            className="p-2.5 bg-[var(--card-bg)] hover:bg-[var(--card-bg)] rounded-full text-[var(--card-text-muted)] hover:text-white transition-all transform active:scale-90"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>

                    {/* DYNAMIC LIVE PREVIEW CARD */}
                    <div className="shrink-0 flex flex-col items-center justify-center p-4.5 bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl relative overflow-hidden group">
                        <div className="absolute top-2 right-3 flex items-center gap-1 opacity-50">
                            <Eye className="w-3 h-3 text-[var(--card-text-muted)]" />
                            <span className="text-[7.5px] font-black tracking-widest text-[var(--card-text-muted)] uppercase">المعاينة الحية</span>
                        </div>
                        
                        {/* Live Preview Container Box */}
                        <div 
                            className="w-full min-h-[95px] flex flex-col items-center justify-center p-4 text-center transition-all duration-300 relative overflow-hidden"
                            style={getPreviewStyle()}
                        >
                            <Sparkles className="w-5 h-5 mb-2 opacity-80 animate-pulse" style={{ color: accentColor }} />
                            <span className="text-sm font-black text-white drop-shadow font-amiri tracking-wide">
                                ودجت بمظهر مخصص
                            </span>
                            <span className="text-[9px] opacity-60 font-mono mt-1 tracking-wider text-white">
                                {widget.size} • {!widget.backgroundType ? 'نمط افتراضي' : widget.backgroundType === 'color' ? 'لون مخصص' : widget.backgroundType === 'gradient' ? 'تدرج ملون' : widget.backgroundType === 'transparent' ? 'شفاف بالكامل' : 'صورة خلفية'}
                            </span>
                        </div>
                    </div>

                    {/* MULTI-TAB NAVIGATION */}
                    <div className="flex bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl p-1 gap-1 shrink-0">
                        <button 
                            onClick={() => { triggerHap(10); setActiveTab('layout'); }}
                            className={`flex-1 py-2.5 rounded-xl text-[10px] font-black transition-all flex items-center justify-center gap-2 ${activeTab === 'layout' ? 'bg-[var(--card-bg)] text-white shadow' : 'text-[var(--card-text-muted)] hover:text-[var(--card-text-muted)]'}`}
                        >
                            <Layout className="w-3.5 h-3.5" />
                            <span>المقاس والأبعاد</span>
                        </button>
                        <button 
                            onClick={() => { triggerHap(10); setActiveTab('presets'); }}
                            className={`flex-1 py-2.5 rounded-xl text-[10px] font-black transition-all flex items-center justify-center gap-2 ${activeTab === 'presets' ? 'bg-[var(--card-bg)] text-white shadow' : 'text-[var(--card-text-muted)] hover:text-[var(--card-text-muted)]'}`}
                        >
                            <Paintbrush className="w-3.5 h-3.5" />
                            <span>الخلفيات والألوان</span>
                        </button>
                        <button 
                            onClick={() => { triggerHap(10); setActiveTab('design'); }}
                            className={`flex-1 py-2.5 rounded-xl text-[10px] font-black transition-all flex items-center justify-center gap-2 ${activeTab === 'design' ? 'bg-[var(--card-bg)] text-white shadow' : 'text-[var(--card-text-muted)] hover:text-[var(--card-text-muted)]'}`}
                        >
                            <Sliders className="w-3.5 h-3.5" />
                            <span>التفاصيل والنعومة</span>
                        </button>
                    </div>

                    {/* SCROLLABLE INNER ADJUSTMENT CONTAINER */}
                    <div className="overflow-y-auto pr-1 flex-grow flex flex-col gap-6 scrollbar-hide">
                        
                        {/* TAB 1: LAYOUT SIZES */}
                        {activeTab === 'layout' && (
                            <motion.div 
                                initial={{ opacity: 0, x: -10 }} 
                                animate={{ opacity: 1, x: 0 }}
                                className="flex flex-col gap-4"
                            >
                                <div className="leading-tight text-right mb-1">
                                    <span className="text-[10px] font-bold text-amber-500/80 uppercase tracking-widest block">خيارات الأبعاد البصرية</span>
                                    <p className="text-[9.5px] text-[var(--card-text-muted)] mt-1 leading-normal">اختر كيف توزع معلومات الودجت على الشاشة لسرعة التصفح والفاعلية.</p>
                                </div>

                                <div className="grid grid-cols-2 gap-2.5">
                                    {WIDGET_SIZES.map(s => {
                                        const isActive = widget.size === s.id;
                                        return (
                                            <button 
                                                key={s.id} 
                                                onClick={() => { triggerHap(15); onUpdate({ size: s.id }); }}
                                                className={`p-3.5 rounded-2xl border text-right transition-all flex gap-3.5 items-center cursor-pointer relative overflow-hidden group/size ${isActive ? 'bg-[var(--card-bg)] border-white text-white' : 'bg-[var(--card-bg)] border-[var(--card-border)] text-[var(--card-text-muted)] hover:bg-[var(--card-bg)]'}`}
                                            >
                                                <div className="relative w-10 shrink-0 flex items-center justify-center">
                                                    {/* Graphical layout visualizer */}
                                                    <div className={`border transition-all duration-300 ${s.grid} ${isActive ? 'bg-[var(--theme-accent)]/80 border-[var(--theme-accent)] shadow-[0_0_10px_var(--theme-accent-glow)]' : 'bg-[var(--card-bg)] border-[var(--card-border)]'}`} />
                                                </div>
                                                <div className="flex flex-col text-right">
                                                    <span className="text-xs font-black tracking-wide">{s.label}</span>
                                                    <span className="text-[8px] opacity-50 font-bold mt-1 leading-none">{s.desc}</span>
                                                </div>
                                                {isActive && (
                                                    <div 
                                                        className="absolute left-0 top-0 bottom-0 w-1"
                                                        style={{ backgroundColor: accentColor }}
                                                    />
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>

                                {widget.type === 'prayer' && (
                                    <div className="mt-2 bg-[var(--card-bg)] border border-[var(--card-border)] p-4 rounded-2xl flex flex-col gap-3 relative overflow-hidden">
                                        <div className="absolute top-0 right-0 w-full h-1 bg-gradient-to-r from-amber-500 to-[var(--theme-accent)]" />
                                        <div className="flex justify-between items-center w-full">
                                            <div className="flex flex-col">
                                                <span className="text-xs font-black text-white">تنسيق عرض الوقت</span>
                                                <span className="text-[9px] text-[var(--card-text-muted)] font-bold mt-0.5">١٢ ساعة أم ٢٤ ساعة للمواقيت المتبقية</span>
                                            </div>
                                            <div className="flex bg-[#0e0e0e] border border-white/5 rounded-xl p-1 gap-1">
                                                <button 
                                                    onClick={() => { triggerHap(15); setSettings(prev => ({...prev, timeFormat: '12'})); }}
                                                    className={`px-3 py-1.5 rounded-lg text-[10px] font-black transition-all ${settings.timeFormat === '12' || !settings.timeFormat ? 'bg-amber-500 text-black shadow-md' : 'text-[var(--card-text-muted)] hover:text-white'}`}
                                                >
                                                    ١٢ ساعة
                                                </button>
                                                <button 
                                                    onClick={() => { triggerHap(15); setSettings(prev => ({...prev, timeFormat: '24'})); }}
                                                    className={`px-3 py-1.5 rounded-lg text-[10px] font-black transition-all ${settings.timeFormat === '24' ? 'bg-amber-500 text-black shadow-md' : 'text-[var(--card-text-muted)] hover:text-white'}`}
                                                >
                                                    ٢٤ ساعة
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        )}

                        {/* TAB 2: PRESET BACKGROUNDS */}
                        {activeTab === 'presets' && (
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.98 }} 
                                animate={{ opacity: 1, scale: 1 }}
                                className="flex flex-col gap-5 text-right font-sans"
                            >
                                {/* Preset styles */}
                                <div className="flex flex-col gap-3">
                                    <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest block">الأشكال والتيمات الجاهزة</span>
                                    <div className="grid grid-cols-3 gap-2">
                                        {WIDGET_STYLES.map(s => {
                                            const isActive = widget.style === s.id && widget.backgroundType === undefined;
                                            return (
                                                <button
                                                    key={s.id}
                                                    onClick={() => { triggerHap(12); onUpdate({ style: s.id, backgroundType: undefined }); }}
                                                    className={`p-2.5 h-16 rounded-xl flex flex-col justify-center text-center transition-all border outline-none ${isActive ? 'bg-[var(--card-bg)] border-white text-white font-black' : 'bg-[var(--card-bg)] border-[var(--card-border)] text-[var(--card-text-muted)] hover:text-[var(--card-text-muted)]'}`}
                                                >
                                                    <span className="text-[10.5px] font-black leading-tight">{s.label}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="h-px bg-[var(--card-bg)] w-full my-1" />

                                {/* Background Types Selector */}
                                <div className="flex flex-col gap-3">
                                    <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest block font-sans">نوع الخامات والخلفية</span>
                                    <div className="grid grid-cols-4 gap-1.5 p-1 bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl">
                                        {[
                                            { id: undefined, label: 'تلقائي' },
                                            { id: 'color', label: 'ألوان' },
                                            { id: 'gradient', label: 'تدرج' },
                                            { id: 'transparent', label: 'شفاف' }
                                        ].map(item => (
                                            <button
                                                key={item.label}
                                                onClick={() => { triggerHap(10); onUpdate({ backgroundType: item.id as any }); }}
                                                className={`py-1.5 px-1 rounded-xl text-[9px] font-black transition-all ${widget.backgroundType === item.id ? 'bg-[var(--card-bg)] text-white' : 'text-[var(--card-text-muted)] hover:text-white'}`}
                                            >
                                                {item.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* IF SOLID COLOR */}
                                {widget.backgroundType === 'color' && (
                                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-2.5">
                                        <span className="text-[9px] font-bold text-[var(--card-text-muted)]">انتقِ لوناً ثابتاً لعمق الودجت:</span>
                                        <div className="flex gap-2 flex-wrap justify-start">
                                            {['#0e0f12', '#151e29', '#1a103c', '#043527', '#4a0b2e', '#552e10', '#180000', '#252528', '#1e293b'].map(c => (
                                                <button 
                                                    key={c} 
                                                    onClick={() => { triggerHap(10); onUpdate({ backgroundColor: c }); }}
                                                    className={`w-9 h-9 rounded-2xl border transition-all ${widget.backgroundColor === c ? 'border-white scale-110 shadow-lg' : 'border-[var(--card-border)] hover:border-[var(--card-border)]'}`}
                                                    style={{ backgroundColor: c }}
                                                />
                                            ))}
                                        </div>
                                    </motion.div>
                                )}

                                {/* IF GRADIENT */}
                                {widget.backgroundType === 'gradient' && (
                                    <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-2.5 text-right font-sans">
                                        <span className="text-[9px] font-bold text-[var(--card-text-muted)]">تدرجات سديمية ورموز تراثية ملكية:</span>
                                        <div className="grid grid-cols-2 gap-2">
                                            {PREMIUM_GRADIENTS.map(g => {
                                                const isCurrent = widget.backgroundColor === g.value;
                                                return (
                                                    <button 
                                                        key={g.id} 
                                                        onClick={() => { triggerHap(15); onUpdate({ backgroundColor: g.value }); }}
                                                        className={`p-2.5 rounded-xl border text-right transition-all flex items-center gap-3 active:scale-[0.98] ${isCurrent ? 'bg-[var(--card-bg)] border-white text-white' : 'bg-[var(--card-bg)] border-[var(--card-border)] text-[var(--card-text-muted)] hover:text-white'}`}
                                                    >
                                                        <div className="w-6 h-6 rounded-lg shadow" style={{ background: g.value }} />
                                                        <span className="text-[10px] font-black">{g.name}</span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </motion.div>
                                )}
                            </motion.div>
                        )}

                        {/* TAB 3: SLIDERS DETAIL */}
                        {activeTab === 'design' && (
                            <motion.div 
                                initial={{ opacity: 0, x: 10 }} 
                                animate={{ opacity: 1, x: 0 }}
                                className="flex flex-col gap-6"
                            >
                                {/* Blur */}
                                <div className="bg-[var(--card-bg)] border border-[var(--card-border)] p-4 rounded-3xl flex flex-col gap-3">
                                    <div className="flex justify-between items-center px-1">
                                        <span className="text-[10.5px] font-black text-white leading-none">مقدار تمويه الزجاج (Blur)</span>
                                        <span className="text-[10px] font-mono font-bold text-amber-500 bg-amber-500/10 px-2.5 py-0.5 rounded-lg">
                                            {widget.customBlur ?? settings.widgetGlassBlur ?? 40}px
                                        </span>
                                    </div>
                                    <input 
                                        type="range" min="0" max="100" 
                                        value={widget.customBlur ?? settings.widgetGlassBlur ?? 40} 
                                        onChange={e => onUpdate({ customBlur: Number(e.target.value) })}
                                        className="w-full accent-[var(--theme-accent)] cursor-pointer h-1 rounded-full bg-[var(--card-bg)]"
                                    />
                                    <span className="text-[8.5px] text-[var(--card-text-muted)] text-right font-semibold">كلما زادت القيمة حجب الودجت ما وراءه بجمالية ضبابية.</span>
                                </div>

                                {/* Radius */}
                                <div className="bg-[var(--card-bg)] border border-[var(--card-border)] p-4 rounded-3xl flex flex-col gap-3">
                                    <div className="flex justify-between items-center px-1">
                                        <span className="text-[10.5px] font-black text-white leading-none">مدى دائرية وانحناء الأطراف</span>
                                        <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-lg">
                                            {widget.customRadius ?? settings.widgetBorderRadius ?? 28}px
                                        </span>
                                    </div>
                                    <input 
                                        type="range" min="0" max="64" 
                                        value={widget.customRadius ?? settings.widgetBorderRadius ?? 28} 
                                        onChange={e => onUpdate({ customRadius: Number(e.target.value) })}
                                        className="w-full accent-emerald-400 cursor-pointer h-1 rounded-full bg-[var(--card-bg)]"
                                    />
                                    <span className="text-[8.5px] text-[var(--card-text-muted)] text-right font-semibold">استدارة هندسية ناعمة تطابق الشاشات الحديثة للهواتف.</span>
                                </div>

                                {/* Opacity */}
                                <div className="bg-[var(--card-bg)] border border-[var(--card-border)] p-4 rounded-3xl flex flex-col gap-3">
                                    <div className="flex justify-between items-center px-1">
                                        <span className="text-[10.5px] font-black text-white leading-none">شفافية خامة الخلفية</span>
                                        <span className="text-[10px] font-mono font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-0.5 rounded-lg">
                                            {Math.round((widget.customOpacity ?? settings.widgetGlassOpacity ?? 0.08) * 100)}%
                                        </span>
                                    </div>
                                    <input 
                                        type="range" min="0" max="100" 
                                        value={Math.round((widget.customOpacity ?? settings.widgetGlassOpacity ?? 0.08) * 100)} 
                                        onChange={e => onUpdate({ customOpacity: Number(e.target.value) / 100 })}
                                        className="w-full accent-indigo-400 cursor-pointer h-1 rounded-full bg-[var(--card-bg)]"
                                    />
                                    <span className="text-[8.5px] text-[var(--card-text-muted)] text-right font-semibold">تحكم في الشفافية لتتداخل عناصر الودجت مع خلفية الكون المشع.</span>
                                </div>
                            </motion.div>
                        )}

                    </div>

                    {/* ACTIONS BUTTON BAR IN THE FOOTER */}
                    <div className="flex gap-2.5 border-t border-[var(--card-border)] pt-4 mt-auto shrink-0 justify-end">
                        <motion.button 
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => { triggerHap(35); onClose(); }}
                            className="flex-1 py-3 rounded-2xl text-xs font-black tracking-widest bg-emerald-500 text-black shadow-[0_4px_15px_rgba(16,185,129,0.3)] hover:brightness-110 active:scale-95 transition-all outline-none"
                        >
                            تثبيت التصميم العِلمي
                        </motion.button>
                        <motion.button 
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => {
                                triggerHap(45);
                                onUpdate({
                                    size: '4x2',
                                    style: 'glass' as any,
                                    backgroundType: undefined,
                                    backgroundColor: undefined,
                                    backgroundImage: undefined,
                                    customOpacity: undefined,
                                    customBlur: undefined,
                                    customRadius: undefined
                                });
                            }}
                            className="px-4 py-3 rounded-2xl text-xs font-black bg-[var(--card-bg)] hover:bg-[var(--card-bg)] border border-[var(--card-border)] text-[var(--card-text-muted)] hover:text-white transition-all outline-none"
                        >
                            مسح التخصيص
                        </motion.button>
                    </div>

                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};
