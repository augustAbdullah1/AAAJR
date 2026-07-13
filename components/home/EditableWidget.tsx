import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import { Minus, Trash2, Settings2, BoxSelect, Clock, Quote, Heart, Compass, BookOpen, Moon, MapPin, Radio, Star, Sparkles } from 'lucide-react';
import type { Settings, WidgetInstance } from '../../types';
import TiltCard from '../ui/TiltCard';
import { WidgetCustomizerModal } from '../design/WidgetDesigner';

interface Props {
    id: string;
    isEditing: boolean;
    settings: Settings;
    setSettings: React.Dispatch<React.SetStateAction<Settings>>;
    children: (size: string, styleTheme?: string, config?: WidgetInstance) => React.ReactNode;
    onCustomizerToggle?: (isOpen: boolean) => void;
}

export const EditableWidget: React.FC<Props> = ({ id, isEditing, settings, setSettings, children, onCustomizerToggle }) => {
    const layout = settings.widgetLayout || [];
    const itemConfig = (layout.find(item => item.id === id) || { id, size: '4x2', hidden: false, order: 99, styleTheme: 'default', type: id as any }) as WidgetInstance;
    
    // Map legacy sizes
    let sizeClass = itemConfig.size as string;
    if (sizeClass === 'small') sizeClass = '2x1';
    else if (sizeClass === 'medium') sizeClass = '2x2';
    else if (sizeClass === 'large') sizeClass = '4x2';

    const isHidden = itemConfig.hidden;
    
    const [isDesignerOpen, setIsDesignerOpen] = useState(false);

    const toggleDesigner = (open: boolean) => {
        setIsDesignerOpen(open);
        if (onCustomizerToggle) {
            onCustomizerToggle(open);
        }
    };

    const updateConfig = (updates: Partial<WidgetInstance>) => {
        setSettings(prev => {
            const currentLayout = prev.widgetLayout || [];
            const index = currentLayout.findIndex(i => i.id === id);
            let nextLayout = [...currentLayout] as any[];
            if (index >= 0) {
                nextLayout[index] = { ...nextLayout[index], ...updates };
            } else {
                nextLayout.push({ id, size: '4x2', hidden: false, order: 99, styleTheme: 'default', ...updates });
            }
            return { ...prev, widgetLayout: nextLayout };
        });
    };

    const handleResizeStart = (e: React.PointerEvent) => {
        e.preventDefault();
        e.stopPropagation();
        
        if (typeof window === 'undefined') return;
        if ('vibrate' in navigator) navigator.vibrate(15);

        const startX = e.clientX;
        const startY = e.clientY;
        
        const widgetCard = (e.currentTarget as HTMLElement).closest('.group');
        if (!widgetCard) return;
        const rect = widgetCard.getBoundingClientRect();
        const initialWidth = rect.width;
        const initialHeight = rect.height;

        let currentSize = sizeClass;
        let hasMoved = false;

        const handlePointerMove = (moveEvent: PointerEvent) => {
            const deltaX = moveEvent.clientX - startX;
            const deltaY = moveEvent.clientY - startY;

            if (Math.abs(deltaX) > 8 || Math.abs(deltaY) > 8) {
                hasMoved = true;
            }
            
            const targetWidth = initialWidth + deltaX;
            const targetHeight = initialHeight + deltaY;

            let cols = 2;
            if (targetWidth < 120) cols = 1;
            else if (targetWidth >= 120 && targetWidth < 250) cols = 2;
            else if (targetWidth >= 250) cols = 4;

            let rows = 2;
            if (targetHeight < 100) rows = 1;
            else if (targetHeight >= 100 && targetHeight < 200) rows = 2;
            else if (targetHeight >= 200) rows = 4;

            let newSize: any = '2x2';
            if (cols === 1 && rows === 1) newSize = '1x1';
            else if (cols === 2 && rows === 1) newSize = '2x1';
            else if (cols === 2 && rows === 2) newSize = '2x2';
            else if (cols === 4 && rows === 1) newSize = '4x1';
            else if (cols === 4 && rows === 2) newSize = '4x2';
            else if (cols === 2 && rows === 4) newSize = '2x4';
            else if (cols === 4 && rows === 4) newSize = '4x4';
            else {
                if (cols === 1) newSize = '1x1';
                else if (cols === 4) newSize = rows === 4 ? '4x4' : '4x2';
                else newSize = rows === 4 ? '2x4' : '2x2';
            }

            if (newSize !== currentSize) {
                currentSize = newSize;
                updateConfig({ size: newSize });
                if ('vibrate' in navigator) navigator.vibrate(10);
            }
        };

        const handlePointerUp = () => {
            window.removeEventListener('pointermove', handlePointerMove);
            window.removeEventListener('pointerup', handlePointerUp);

            if (!hasMoved) {
                const SIZES_CYCLE = ['2x1', '2x2', '4x2', '4x4'];
                let nextIndex = 0;
                const currentIndex = SIZES_CYCLE.indexOf(sizeClass);
                if (currentIndex >= 0) {
                    nextIndex = (currentIndex + 1) % SIZES_CYCLE.length;
                }
                const nextSize = SIZES_CYCLE[nextIndex] as any;
                updateConfig({ size: nextSize });
                if ('vibrate' in navigator) navigator.vibrate(15);
            }
        };

        window.addEventListener('pointermove', handlePointerMove);
        window.addEventListener('pointerup', handlePointerUp);
    };

    if (isHidden) return null;

    const translateIdToName = (wid: string) => {
        const isEnglish = settings.language === 'en';
        if (isEnglish) {
            const map: any = { 
                prayer: 'Prayer', 
                hadith: 'Hadith', 
                audio_radio: 'Audio Radio',
                audio_tafsir: 'Audio Tafsir',
                spiritual: 'Spiritual', 
                practical: 'Tools', 
                knowledge: 'Knowledge', 
                ramadan: 'Ramadan', 
                mosque: 'Mosque',
                istikhara: 'Istikhara Guide'
            };
            return map[wid] || wid;
        }
        const map: any = { 
            prayer: 'الصلاة', 
            hadith: 'الحديث', 
            audio_radio: 'الإذاعة المسموعة',
            audio_tafsir: 'التفسير المسموع',
            spiritual: 'الروحانيات', 
            practical: 'الأدوات', 
            knowledge: 'المعرفة', 
            ramadan: 'رمضان', 
            mosque: 'المسجد',
            istikhara: 'دليل الاستخارة'
        };
        return map[wid] || wid;
    };

    const WidgetIcon = {
        prayer: <Clock className="w-4 h-4 text-[var(--theme-accent)]" />,
        hadith: <Quote className="w-4 h-4 text-[var(--theme-accent)]" />,
        audio_radio: <Radio className="w-4 h-4 text-[var(--theme-accent)]" />,
        audio_tafsir: <BookOpen className="w-4 h-4 text-[var(--theme-accent)]" />,
        spiritual: <Heart className="w-4 h-4 text-[var(--theme-accent)]" />,
        practical: <Compass className="w-4 h-4 text-[var(--theme-accent)]" />,
        knowledge: <BookOpen className="w-4 h-4 text-[var(--theme-accent)]" />,
        ramadan: <Moon className="w-4 h-4 text-[var(--theme-accent)]" />,
        mosque: <MapPin className="w-4 h-4 text-[var(--theme-accent)]" />,
        istikhara: <Sparkles className="w-4 h-4 text-[var(--theme-accent)]" />
    }[id as keyof typeof WidgetIcon] || <Star className="w-4 h-4 text-[var(--theme-accent)]" />;

    // Dynamic grid classes
    let wrapperClasses = 'w-full';
    if (sizeClass === '1x1') wrapperClasses = 'col-span-1 row-span-1 w-full aspect-square';
    if (sizeClass === '2x1') wrapperClasses = 'col-span-2 row-span-1 w-full';
    if (sizeClass === '2x2') wrapperClasses = 'col-span-2 row-span-2 w-full aspect-square';
    if (sizeClass === '4x1') wrapperClasses = 'col-span-4 row-span-1 w-full';
    if (sizeClass === '4x2') wrapperClasses = 'col-span-4 row-span-2 w-full';
    if (sizeClass === '2x4') wrapperClasses = 'col-span-2 row-span-4 w-full h-full';
    if (sizeClass === '4x4') wrapperClasses = 'col-span-4 row-span-4 w-full aspect-square';

    return (
        <Reorder.Item 
            value={id} 
            dragListener={isEditing} 
            whileDrag={{ scale: 1.05, zIndex: 100 }}
            className={`relative group outline-none z-10 ${wrapperClasses} select-none`}
        >
            <motion.div 
                animate={isEditing ? {
                    rotate: [-0.5, 0.5, -0.5],
                    y: [-1, 1, -1]
                } : { rotate: 0, y: 0 }}
                transition={{
                    repeat: Infinity,
                    duration: 0.4 + Math.random() * 0.2, // Random duration for varied jiggling
                    ease: "easeInOut"
                }}
                className="transition-all duration-500 origin-top flex justify-center w-full h-full select-none"
                style={{ borderRadius: itemConfig.customRadius ?? settings.widgetBorderRadius ?? 32 }}
            >
                <TiltCard settings={settings} className={`w-full h-full relative overflow-hidden ${isEditing ? 'ring-2 ring-[var(--theme-accent)]/80 shadow-[0_10px_40px_rgba(var(--theme-accent),0.3)]' : ''}`} style={{ borderRadius: itemConfig.customRadius ?? settings.widgetBorderRadius ?? 32 }}>
                    {/* Background Customization Overlay */}
                    {itemConfig.backgroundType && (
                        <div 
                            className="absolute inset-0 z-0 pointer-events-none" 
                            style={{ 
                                borderRadius: itemConfig.customRadius ?? settings.widgetBorderRadius ?? 32,
                            }}
                        >
                            {itemConfig.backgroundType === 'color' && (
                                <div key="bg-color" className="absolute inset-0" style={{ background: itemConfig.backgroundColor || 'rgba(0,0,0,0.5)', opacity: itemConfig.customOpacity !== undefined ? itemConfig.customOpacity : 0.8, backdropFilter: `blur(${itemConfig.customBlur ?? settings.widgetGlassBlur ?? 64}px)`, WebkitBackdropFilter: `blur(${itemConfig.customBlur ?? settings.widgetGlassBlur ?? 64}px)` }} />
                            )}
                            {itemConfig.backgroundType === 'gradient' && (
                                <div key="bg-gradient" className="absolute inset-0" style={{ background: itemConfig.backgroundColor || 'linear-gradient(to right, #000, #111)', opacity: itemConfig.customOpacity !== undefined ? itemConfig.customOpacity : 0.8, backdropFilter: `blur(${itemConfig.customBlur ?? settings.widgetGlassBlur ?? 64}px)`, WebkitBackdropFilter: `blur(${itemConfig.customBlur ?? settings.widgetGlassBlur ?? 64}px)` }} />
                            )}
                            {itemConfig.backgroundType === 'transparent' && (
                                <div className="absolute inset-0 bg-transparent" />
                            )}
                            {itemConfig.backgroundType === 'image' && itemConfig.backgroundImage && (
                                <div className="absolute inset-0 opacity-40" style={{ backdropFilter: `blur(${itemConfig.customBlur ?? settings.widgetGlassBlur ?? 64}px)`, WebkitBackdropFilter: `blur(${itemConfig.customBlur ?? settings.widgetGlassBlur ?? 64}px)` }}>
                                    <img src={itemConfig.backgroundImage} className="w-full h-full object-cover" crossOrigin="anonymous" />
                                </div>
                            )}
                        </div>
                    )}
                    <div className={`relative z-10 w-full h-full select-none ${isEditing ? 'pointer-events-none' : ''}`}>
                        {children(itemConfig.size, itemConfig.style, itemConfig)}
                    </div>
                </TiltCard>
            </motion.div>

            <AnimatePresence>
                {isEditing && (
                    <>
                        {/* Red Minus Badge in the top-left corner */}
                        <motion.button 
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            whileHover={{ scale: 1.15 }}
                            whileTap={{ scale: 0.85 }}
                            onClick={(e) => {
                                e.stopPropagation();
                                e.preventDefault();
                                if ('vibrate' in navigator) navigator.vibrate(30);
                                updateConfig({ hidden: true });
                            }}
                            className="absolute -top-1.5 -left-1.5 w-6.5 h-6.5 rounded-full bg-rose-500 hover:bg-rose-600 border border-[var(--card-border)] text-white flex items-center justify-center cursor-pointer z-50 shadow-lg pointer-events-auto transform transition-transform"
                            title="إزالة الودجت"
                        >
                            <Minus size={14} strokeWidth={4} />
                        </motion.button>

                        {/* Interactive Edit Button inside the center/bottom of the Widget */}
                        <motion.button 
                            initial={{ opacity: 0, scale: 0.8, x: "-50%", y: "-50%" }}
                            animate={{ opacity: 1, scale: 1, x: "-50%", y: "-50%" }}
                            exit={{ opacity: 0, scale: 0.8, x: "-50%", y: "-50%" }}
                            whileHover={{ scale: 1.08 }}
                            whileTap={{ scale: 0.92 }}
                            onClick={(e) => {
                                e.stopPropagation();
                                e.preventDefault();
                                toggleDesigner(true);
                            }}
                            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40 bg-[#0d0d10]/90  rounded-full border border-[var(--card-border)] hover:border-[var(--theme-accent)] px-4 py-1.5 text-[10px] font-black text-white hover:text-[var(--theme-accent)] flex items-center gap-1.5 shadow-2xl transition-all cursor-pointer pointer-events-auto selection:bg-transparent"
                            title="تعديل خصائص وتصميم الودجت"
                        >
                            <Settings2 size={11} className="shrink-0" />
                            <span>تعديل</span>
                        </motion.button>

                        {/* Elegant crescent/quarter circle resize handle at the bottom-right corner */}
                        <motion.button 
                            initial={{ scale: 0, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0, opacity: 0 }}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onPointerDown={handleResizeStart}
                            className="absolute bottom-2.5 right-2.5 w-6 h-6 border-r-[3.5px] border-b-[3.5px] border-white rounded-br-[12px] opacity-90 z-45 cursor-se-resize pointer-events-auto shadow-sm select-none"
                            title="اسحب لتغيير المقاس أو انقر لتغيير الحجم تلقائياً"
                        >
                            <span className="sr-only">تغيير الحجم</span>
                        </motion.button>
                    </>
                )}
            </AnimatePresence>
            {isDesignerOpen && createPortal(
                <WidgetCustomizerModal 
                    widget={itemConfig} 
                    onUpdate={updateConfig} 
                    onClose={() => toggleDesigner(false)} 
                    settings={settings}
                    setSettings={setSettings}
                />,
                document.body
            )}
        </Reorder.Item>
    );
};
