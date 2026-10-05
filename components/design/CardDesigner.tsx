import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, Palette, Type, Layout, AlignRight, AlignCenter, AlignLeft, Image as ImageIcon, Sparkles, Droplet, Upload, Maximize, Bold, Italic, Sliders } from 'lucide-react';
import { toPng } from 'html-to-image';
import { useDropzone } from 'react-dropzone';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';

interface CardDesignerProps {
    isOpen: boolean;
    onClose: () => void;
    initialText: string;
    initialSubtext?: string;
    type?: 'asma' | 'dhikr' | 'quran' | 'general';
}

const GRADIENTS = [
    'bg-gradient-to-br from-slate-900 to-slate-800',
    'bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900',
    'bg-gradient-to-br from-rose-900 via-amber-900 to-orange-900',
    'bg-gradient-to-br from-emerald-900 via-teal-900 to-cyan-900',
    'bg-gradient-to-br from-blue-900 via-sky-900 to-indigo-900',
    'bg-gradient-to-tr from-fuchsia-900 via-rose-900 to-orange-900',
    'bg-gradient-to-bl from-teal-900 via-emerald-900 to-green-900',
    'bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900',
    'bg-gradient-to-b from-black via-slate-900 to-black',
    'bg-black',
    'bg-white',
    'bg-slate-100',
];

const IMAGES = [
    'https://images.unsplash.com/photo-1519817650390-64a93db51149?auto=format&fit=crop&q=80&w=800', // Kaaba
    'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&q=80&w=800', // Mosque interior
    'https://images.unsplash.com/photo-1564121211835-e88c852648ab?auto=format&fit=crop&q=80&w=800', // Quran
    'https://images.unsplash.com/photo-1572889613146-5e5860f38ce7?auto=format&fit=crop&q=80&w=800', // Islamic pattern
    'https://images.unsplash.com/photo-1604871000636-074fa5117945?auto=format&fit=crop&q=80&w=800', // Abstract dark
    'https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&q=80&w=800', // Nature
    'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?auto=format&fit=crop&q=80&w=800', // Dark texture
    'https://images.unsplash.com/photo-1557672172-298e090bd0f1?auto=format&fit=crop&q=80&w=800', // Abstract gradient
];

const FONTS = [
    { name: 'أميري', class: 'font-amiri' },
    { name: 'عادي', class: 'font-sans' },
    { name: 'تقليدي', class: 'font-serif' },
    { name: 'حديث', class: 'font-mono' },
];

const ASPECT_RATIOS = [
    { name: 'مربع', value: 'aspect-square', icon: <div className="w-4 h-4 border-2 border-current rounded-sm" /> },
    { name: 'صورة شخصية', value: 'aspect-[4/5]', icon: <div className="w-4 h-5 border-2 border-current rounded-sm" /> },
    { name: 'قصة', value: 'aspect-[9/16]', icon: <div className="w-3 h-5 border-2 border-current rounded-sm" /> },
    { name: 'عريض', value: 'aspect-video', icon: <div className="w-5 h-3 border-2 border-current rounded-sm" /> },
];

const CardDesigner: React.FC<CardDesignerProps> = ({ isOpen, onClose, initialText, initialSubtext, type = 'general' }) => {
    useBodyScrollLock(isOpen);
    const cardRef = useRef<HTMLDivElement>(null);
    const [bgType, setBgType] = useState<'color' | 'image' | 'upload'>('color');
    const [bgClass, setBgClass] = useState(GRADIENTS[1]);
    const [bgImage, setBgImage] = useState(IMAGES[0]);
    const [uploadedImage, setUploadedImage] = useState<string | null>(null);
    const [overlayOpacity, setOverlayOpacity] = useState(60);
    
    const [fontClass, setFontClass] = useState('font-amiri');
    const [textColor, setTextColor] = useState('text-white');
    const [textSize, setTextSize] = useState('text-4xl');
    const [textAlign, setTextAlign] = useState<'text-right' | 'text-center' | 'text-left'>('text-center');
    const [isBold, setIsBold] = useState(true);
    const [isItalic, setIsItalic] = useState(false);
    
    const [aspectRatio, setAspectRatio] = useState('aspect-[4/5]');
    const [showDecoration, setShowDecoration] = useState(true);
    const [showBranding, setShowBranding] = useState(true);
    const [textShadow, setTextShadow] = useState(false);
    const [borderRadius, setBorderRadius] = useState('rounded-3xl');
    
    const [customText, setCustomText] = useState(initialText);
    const [activeTab, setActiveTab] = useState<'bg' | 'text' | 'layout' | 'canvas'>('bg');

    const onDrop = useCallback((acceptedFiles: File[]) => {
        const file = acceptedFiles[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                setUploadedImage(e.target?.result as string);
                setBgType('upload');
            };
            reader.readAsDataURL(file);
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
        onDrop, 
        accept: { 'image/jpeg': [], 'image/png': [], 'image/webp': [] },
        maxFiles: 1 
    } as any);

    const handleDownload = async () => {
        if (cardRef.current) {
            try {
                const dataUrl = await toPng(cardRef.current, { cacheBust: true, pixelRatio: 3 });
                const link = document.createElement('a');
                link.download = `muslim-card-${Date.now()}.png`;
                link.href = dataUrl;
                link.click();
            } catch (err) {
                console.error('Failed to download image', err);
            }
        }
    };

    const currentBgImage = bgType === 'upload' && uploadedImage ? uploadedImage : bgImage;

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[300] bg-gray-50 dark:bg-zinc-900  flex flex-col md:flex-row"
                >
                    {/* Header (Mobile) */}
                    <div className="md:hidden p-4 flex justify-between items-center border-b border-[var(--card-border)] bg-gray-50 dark:bg-zinc-900">
                        <button onClick={onClose} className="p-2 rounded-full hover:bg-[var(--card-bg)] text-[var(--card-text-muted)] hover:text-white transition-colors">
                            <X className="w-6 h-6" />
                        </button>
                        <h2 className="text-white font-bold">مصمم البطاقات</h2>
                        <button 
                            onClick={handleDownload}
                            className="px-4 py-2 bg-[var(--theme-accent)] text-white rounded-full font-bold flex items-center gap-2 hover:brightness-110 transition-all shadow-lg shadow-[var(--theme-accent-glow)]"
                        >
                            <Download className="w-4 h-4" />
                            <span>حفظ</span>
                        </button>
                    </div>

                    {/* Main Workspace */}
                    <div className="flex-1 flex flex-col items-center justify-center p-4 md:p-8 overflow-y-auto relative">
                        {/* Header (Desktop) */}
                        <div className="hidden md:flex absolute top-8 left-8 right-8 justify-between items-center z-50">
                            <button onClick={onClose} className="p-3 rounded-full bg-[var(--card-bg)] hover:bg-[var(--card-bg)] text-[var(--card-text-muted)] hover:text-white transition-colors  border border-[var(--card-border)]">
                                <X className="w-6 h-6" />
                            </button>
                            <button 
                                onClick={handleDownload}
                                className="px-6 py-3 bg-[var(--theme-accent)] text-white rounded-full font-bold flex items-center gap-2 hover:brightness-110 transition-all shadow-lg shadow-[var(--theme-accent-glow)]"
                            >
                                <Download className="w-5 h-5" />
                                <span>حفظ الصورة</span>
                            </button>
                        </div>

                        <div 
                            ref={cardRef}
                            className={`relative w-full max-w-md ${aspectRatio} ${borderRadius} shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col items-center justify-center p-8 transition-all duration-300 ${bgType === 'color' ? bgClass : 'bg-black'}`}
                        >
                            {/* Background Image */}
                            {(bgType === 'image' || bgType === 'upload') && (
                                <>
                                    <img src={currentBgImage} alt="Background" className="absolute inset-0 w-full h-full object-cover" style={{ opacity: overlayOpacity / 100 }} crossOrigin="anonymous" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/80" />
                                </>
                            )}

                            {/* Background Effects */}
                            {showDecoration && bgType === 'color' && (
                                <>
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--card-bg)] rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none" />
                                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-gray-50 dark:bg-zinc-900 rounded-full blur-3xl -ml-32 -mb-32 pointer-events-none" />
                                    <div className={`absolute inset-0 border-[1px] border-[var(--card-border)] ${borderRadius} m-4 pointer-events-none`} />
                                </>
                            )}

                            {/* Content */}
                            <div className={`relative z-10 w-full flex flex-col ${textAlign === 'text-right' ? 'items-end' : textAlign === 'text-left' ? 'items-start' : 'items-center'}`}>
                                <div 
                                    contentEditable
                                    suppressContentEditableWarning
                                    onBlur={(e) => setCustomText(e.currentTarget.textContent || '')}
                                    className={`${fontClass} ${textSize} ${textColor} ${textAlign} ${isBold ? 'font-black' : 'font-normal'} ${isItalic ? 'italic' : ''} leading-relaxed outline-none min-w-[200px] ${textShadow ? 'drop-shadow-[0_4px_8px_rgba(0,0,0,0.8)]' : ''}`}
                                    dir="rtl"
                                >
                                    {initialText}
                                </div>
                                {initialSubtext && (
                                    <p className={`text-[var(--card-text-muted)] text-sm font-bold tracking-widest uppercase mt-6 ${textShadow ? 'drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]' : ''}`}>
                                        {initialSubtext}
                                    </p>
                                )}
                            </div>

                            {/* Footer Branding */}
                            {showBranding && (
                                <div className="absolute bottom-8 flex items-center gap-2 opacity-60">
                                    <div className="w-6 h-6 rounded-lg bg-[var(--card-bg)] flex items-center justify-center ">
                                        <div className="w-3 h-3 bg-white rounded-full" />
                                    </div>
                                    <span className="text-[10px] text-white font-black uppercase tracking-[0.2em] drop-shadow-md">Muslim App</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Controls Panel */}
                    <div className="w-full md:w-[400px] bg-[#0f172a]/90  border-t md:border-t-0 md:border-l border-[var(--card-border)] flex flex-col h-[45vh] md:h-full">
                        {/* Tabs */}
                        <div className="flex justify-around p-4 border-b border-[var(--card-border)] shrink-0">
                            <button onClick={() => setActiveTab('bg')} className={`flex flex-col items-center gap-1.5 ${activeTab === 'bg' ? 'text-[var(--theme-accent)]' : 'text-[var(--card-text-muted)] hover:text-[var(--card-text-muted)]'} transition-colors`}>
                                <Palette className="w-5 h-5" />
                                <span className="text-[10px] font-bold">الخلفية</span>
                            </button>
                            <button onClick={() => setActiveTab('text')} className={`flex flex-col items-center gap-1.5 ${activeTab === 'text' ? 'text-[var(--theme-accent)]' : 'text-[var(--card-text-muted)] hover:text-[var(--card-text-muted)]'} transition-colors`}>
                                <Type className="w-5 h-5" />
                                <span className="text-[10px] font-bold">النص</span>
                            </button>
                            <button onClick={() => setActiveTab('layout')} className={`flex flex-col items-center gap-1.5 ${activeTab === 'layout' ? 'text-[var(--theme-accent)]' : 'text-[var(--card-text-muted)] hover:text-[var(--card-text-muted)]'} transition-colors`}>
                                <Layout className="w-5 h-5" />
                                <span className="text-[10px] font-bold">التخطيط</span>
                            </button>
                            <button onClick={() => setActiveTab('canvas')} className={`flex flex-col items-center gap-1.5 ${activeTab === 'canvas' ? 'text-[var(--theme-accent)]' : 'text-[var(--card-text-muted)] hover:text-[var(--card-text-muted)]'} transition-colors`}>
                                <Maximize className="w-5 h-5" />
                                <span className="text-[10px] font-bold">اللوحة</span>
                            </button>
                        </div>

                        {/* Controls Content */}
                        <div className="flex-1 overflow-y-auto custom-scroll p-6">
                            {activeTab === 'bg' && (
                                <div className="space-y-8">
                                    {/* Type Toggle */}
                                    <div className="flex bg-[var(--card-bg)] rounded-3xl p-1">
                                        <button 
                                            onClick={() => setBgType('color')}
                                            className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${bgType === 'color' ? 'bg-[var(--card-bg)] text-white shadow-sm' : 'text-[var(--card-text-muted)] hover:text-[var(--card-text-muted)]'}`}
                                        >
                                            ألوان
                                        </button>
                                        <button 
                                            onClick={() => setBgType('image')}
                                            className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${bgType === 'image' ? 'bg-[var(--card-bg)] text-white shadow-sm' : 'text-[var(--card-text-muted)] hover:text-[var(--card-text-muted)]'}`}
                                        >
                                            صور
                                        </button>
                                        <button 
                                            onClick={() => setBgType('upload')}
                                            className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${bgType === 'upload' ? 'bg-[var(--card-bg)] text-white shadow-sm' : 'text-[var(--card-text-muted)] hover:text-[var(--card-text-muted)]'}`}
                                        >
                                            رفع
                                        </button>
                                    </div>

                                    {bgType === 'color' && (
                                        <div className="grid grid-cols-4 gap-3">
                                            {GRADIENTS.map((g, i) => (
                                                <button 
                                                    key={i}
                                                    onClick={() => setBgClass(g)}
                                                    className={`aspect-square rounded-3xl border-2 transition-all ${bgClass === g ? 'border-white scale-105 shadow-[0_0_15px_rgba(255,255,255,0.3)]' : 'border-transparent hover:scale-105'} ${g}`}
                                                />
                                            ))}
                                        </div>
                                    )}

                                    {bgType === 'image' && (
                                        <div className="grid grid-cols-2 gap-3">
                                            {IMAGES.map((img, i) => (
                                                <button 
                                                    key={i}
                                                    onClick={() => setBgImage(img)}
                                                    className={`aspect-video rounded-3xl border-2 overflow-hidden transition-all ${bgImage === img ? 'border-[var(--theme-accent)] scale-105 shadow-[0_0_15px_var(--theme-accent-glow)]' : 'border-transparent hover:scale-105'}`}
                                                >
                                                    <img src={img} alt={`Background ${i}`} className="w-full h-full object-cover" crossOrigin="anonymous" />
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {bgType === 'upload' && (
                                        <div className="space-y-4">
                                            <div 
                                                {...getRootProps()} 
                                                className={`border-2 border-dashed rounded-3xl p-8 text-center cursor-pointer transition-colors ${isDragActive ? 'border-[var(--theme-accent)] bg-[var(--theme-accent)]/10' : 'border-[var(--card-border)] hover:border-[var(--card-border)] hover:bg-[var(--card-bg)]'}`}
                                            >
                                                <input {...getInputProps()} />
                                                <Upload className="w-8 h-8 text-[var(--card-text-muted)] mx-auto mb-3" />
                                                <p className="text-sm text-[var(--card-text-muted)] font-medium">اسحب وأفلت الصورة هنا، أو انقر لاختيار صورة</p>
                                            </div>
                                            {uploadedImage && (
                                                <div className="relative aspect-video rounded-3xl overflow-hidden border-2 border-[var(--theme-accent)]">
                                                    <img src={uploadedImage} alt="Uploaded" className="w-full h-full object-cover" />
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {(bgType === 'image' || bgType === 'upload') && (
                                        <div>
                                            <label className="text-xs font-bold text-[var(--card-text-muted)] uppercase tracking-wider mb-3 flex items-center justify-between">
                                                <span>شفافية الصورة</span>
                                                <span className="text-white">{overlayOpacity}%</span>
                                            </label>
                                            <input 
                                                type="range" 
                                                min="10" 
                                                max="100" 
                                                value={overlayOpacity} 
                                                onChange={(e) => setOverlayOpacity(Number(e.target.value))}
                                                className="w-full accent-[var(--theme-accent)]"
                                            />
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === 'text' && (
                                <div className="space-y-8">
                                    {/* Font Family */}
                                    <div>
                                        <label className="text-xs font-bold text-[var(--card-text-muted)] uppercase tracking-wider mb-3 block">الخط</label>
                                        <div className="grid grid-cols-2 gap-2">
                                            {FONTS.map(f => (
                                                <button 
                                                    key={f.name}
                                                    onClick={() => setFontClass(f.class)}
                                                    className={`px-4 py-3 rounded-3xl border transition-all ${fontClass === f.class ? 'bg-[var(--theme-accent)]/20 border-[var(--theme-accent)] text-[var(--theme-accent)]' : 'bg-[var(--card-bg)] border-[var(--card-border)] text-white hover:bg-[var(--card-bg)]'} font-bold text-sm`}
                                                >
                                                    {f.name}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Text Styles */}
                                    <div>
                                        <label className="text-xs font-bold text-[var(--card-text-muted)] uppercase tracking-wider mb-3 block">النمط</label>
                                        <div className="flex gap-2">
                                            <button 
                                                onClick={() => setIsBold(!isBold)}
                                                className={`flex-1 py-3 rounded-3xl border flex items-center justify-center transition-all ${isBold ? 'bg-[var(--card-bg)] border-white text-white' : 'bg-[var(--card-bg)] border-[var(--card-border)] text-[var(--card-text-muted)] hover:bg-[var(--card-bg)]'}`}
                                            >
                                                <Bold className="w-5 h-5" />
                                            </button>
                                            <button 
                                                onClick={() => setIsItalic(!isItalic)}
                                                className={`flex-1 py-3 rounded-3xl border flex items-center justify-center transition-all ${isItalic ? 'bg-[var(--card-bg)] border-white text-white' : 'bg-[var(--card-bg)] border-[var(--card-border)] text-[var(--card-text-muted)] hover:bg-[var(--card-bg)]'}`}
                                            >
                                                <Italic className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Text Size */}
                                    <div>
                                        <label className="text-xs font-bold text-[var(--card-text-muted)] uppercase tracking-wider mb-3 block">الحجم</label>
                                        <div className="flex gap-2">
                                            {['text-2xl', 'text-3xl', 'text-4xl', 'text-5xl', 'text-6xl'].map((s, i) => (
                                                <button 
                                                    key={s}
                                                    onClick={() => setTextSize(s)}
                                                    className={`flex-1 aspect-square rounded-3xl border flex items-center justify-center transition-all ${textSize === s ? 'bg-white text-black border-white' : 'bg-[var(--card-bg)] border-[var(--card-border)] text-white hover:bg-[var(--card-bg)]'} font-bold`}
                                                >
                                                    <span style={{ fontSize: `${12 + i * 4}px` }}>A</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Text Color */}
                                    <div>
                                        <label className="text-xs font-bold text-[var(--card-text-muted)] uppercase tracking-wider mb-3 block">اللون</label>
                                        <div className="flex flex-wrap gap-3">
                                            {['text-white', 'text-black', 'text-[var(--theme-accent)]', 'text-rose-400', 'text-amber-400', 'text-emerald-400', 'text-sky-400', 'text-fuchsia-400'].map(c => (
                                                <button 
                                                    key={c}
                                                    onClick={() => setTextColor(c)}
                                                    className={`w-10 h-10 rounded-full border-2 transition-all ${textColor === c ? 'border-white scale-110' : 'border-transparent hover:scale-110'} ${c.replace('text-', 'bg-').replace('text-[var(--theme-accent)]', 'bg-[var(--theme-accent)]')}`}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'layout' && (
                                <div className="space-y-6">
                                    {/* Alignment */}
                                    <div>
                                        <label className="text-xs font-bold text-[var(--card-text-muted)] uppercase tracking-wider mb-3 block">المحاذاة</label>
                                        <div className="flex bg-[var(--card-bg)] rounded-3xl p-1">
                                            <button 
                                                onClick={() => setTextAlign('text-right')}
                                                className={`flex-1 py-3 flex justify-center rounded-lg transition-all ${textAlign === 'text-right' ? 'bg-[var(--card-bg)] text-white shadow-sm' : 'text-[var(--card-text-muted)] hover:text-[var(--card-text-muted)]'}`}
                                            >
                                                <AlignRight className="w-5 h-5" />
                                            </button>
                                            <button 
                                                onClick={() => setTextAlign('text-center')}
                                                className={`flex-1 py-3 flex justify-center rounded-lg transition-all ${textAlign === 'text-center' ? 'bg-[var(--card-bg)] text-white shadow-sm' : 'text-[var(--card-text-muted)] hover:text-[var(--card-text-muted)]'}`}
                                            >
                                                <AlignCenter className="w-5 h-5" />
                                            </button>
                                            <button 
                                                onClick={() => setTextAlign('text-left')}
                                                className={`flex-1 py-3 flex justify-center rounded-lg transition-all ${textAlign === 'text-left' ? 'bg-[var(--card-bg)] text-white shadow-sm' : 'text-[var(--card-text-muted)] hover:text-[var(--card-text-muted)]'}`}
                                            >
                                                <AlignLeft className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Toggles */}
                                    <div className="space-y-3 pt-4">
                                        <button 
                                            onClick={() => setShowDecoration(!showDecoration)}
                                            className={`w-full p-4 rounded-3xl border flex items-center justify-between transition-all ${showDecoration ? 'bg-[var(--theme-accent)]/10 border-[var(--theme-accent)]/30' : 'bg-[var(--card-bg)] border-[var(--card-border)]'}`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <Sparkles className={`w-5 h-5 ${showDecoration ? 'text-[var(--theme-accent)]' : 'text-[var(--card-text-muted)]'}`} />
                                                <span className={`font-bold ${showDecoration ? 'text-white' : 'text-[var(--card-text-muted)]'}`}>زخرفة الخلفية</span>
                                            </div>
                                            <div className={`w-10 h-6 rounded-full p-1 transition-colors ${showDecoration ? 'bg-[var(--theme-accent)]' : 'bg-[var(--card-bg)]'}`}>
                                                <div className={`w-4 h-4 rounded-full bg-white transition-transform ${showDecoration ? 'translate-x-4' : 'translate-x-0'}`} />
                                            </div>
                                        </button>

                                        <button 
                                            onClick={() => setTextShadow(!textShadow)}
                                            className={`w-full p-4 rounded-3xl border flex items-center justify-between transition-all ${textShadow ? 'bg-[var(--theme-accent)]/10 border-[var(--theme-accent)]/30' : 'bg-[var(--card-bg)] border-[var(--card-border)]'}`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <Droplet className={`w-5 h-5 ${textShadow ? 'text-[var(--theme-accent)]' : 'text-[var(--card-text-muted)]'}`} />
                                                <span className={`font-bold ${textShadow ? 'text-white' : 'text-[var(--card-text-muted)]'}`}>ظل النص</span>
                                            </div>
                                            <div className={`w-10 h-6 rounded-full p-1 transition-colors ${textShadow ? 'bg-[var(--theme-accent)]' : 'bg-[var(--card-bg)]'}`}>
                                                <div className={`w-4 h-4 rounded-full bg-white transition-transform ${textShadow ? 'translate-x-4' : 'translate-x-0'}`} />
                                            </div>
                                        </button>

                                        <button 
                                            onClick={() => setShowBranding(!showBranding)}
                                            className={`w-full p-4 rounded-3xl border flex items-center justify-between transition-all ${showBranding ? 'bg-[var(--theme-accent)]/10 border-[var(--theme-accent)]/30' : 'bg-[var(--card-bg)] border-[var(--card-border)]'}`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <ImageIcon className={`w-5 h-5 ${showBranding ? 'text-[var(--theme-accent)]' : 'text-[var(--card-text-muted)]'}`} />
                                                <span className={`font-bold ${showBranding ? 'text-white' : 'text-[var(--card-text-muted)]'}`}>شعار التطبيق</span>
                                            </div>
                                            <div className={`w-10 h-6 rounded-full p-1 transition-colors ${showBranding ? 'bg-[var(--theme-accent)]' : 'bg-[var(--card-bg)]'}`}>
                                                <div className={`w-4 h-4 rounded-full bg-white transition-transform ${showBranding ? 'translate-x-4' : 'translate-x-0'}`} />
                                            </div>
                                        </button>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'canvas' && (
                                <div className="space-y-8">
                                    {/* Aspect Ratio */}
                                    <div>
                                        <label className="text-xs font-bold text-[var(--card-text-muted)] uppercase tracking-wider mb-3 block">أبعاد الصورة</label>
                                        <div className="grid grid-cols-2 gap-3">
                                            {ASPECT_RATIOS.map(ratio => (
                                                <button 
                                                    key={ratio.name}
                                                    onClick={() => setAspectRatio(ratio.value)}
                                                    className={`p-4 rounded-3xl border flex flex-col items-center gap-3 transition-all ${aspectRatio === ratio.value ? 'bg-[var(--theme-accent)]/20 border-[var(--theme-accent)] text-[var(--theme-accent)]' : 'bg-[var(--card-bg)] border-[var(--card-border)] text-[var(--card-text-muted)] hover:bg-[var(--card-bg)] hover:text-white'}`}
                                                >
                                                    {ratio.icon}
                                                    <span className="text-xs font-bold">{ratio.name}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Border Radius */}
                                    <div>
                                        <label className="text-xs font-bold text-[var(--card-text-muted)] uppercase tracking-wider mb-3 block">استدارة الحواف</label>
                                        <div className="flex gap-2">
                                            {[
                                                { name: 'حادة', value: 'rounded-none' },
                                                { name: 'صغيرة', value: 'rounded-3xl' },
                                                { name: 'متوسطة', value: 'rounded-3xl' },
                                                { name: 'كبيرة', value: 'rounded-3xl' },
                                            ].map(radius => (
                                                <button 
                                                    key={radius.name}
                                                    onClick={() => setBorderRadius(radius.value)}
                                                    className={`flex-1 py-3 rounded-3xl border transition-all text-xs font-bold ${borderRadius === radius.value ? 'bg-[var(--card-bg)] border-white text-white' : 'bg-[var(--card-bg)] border-[var(--card-border)] text-[var(--card-text-muted)] hover:bg-[var(--card-bg)]'}`}
                                                >
                                                    {radius.name}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default CardDesigner;

