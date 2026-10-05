import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    X, 
    BookOpen, 
    Copy, 
    Share2, 
    Play, 
    Pause, 
    ChevronRight, 
    ChevronLeft, 
    Check, 
    Sparkles, 
    ZoomIn, 
    ZoomOut, 
    Info 
} from 'lucide-react';
import { getAyahTafseer, getAyahTranslation, getAyahTransliteration } from '../../services/quranService';
import { toArabicNumerals } from '../../translations';
import type { Ayah } from '../../types';

export interface TafseerEdition {
    id: string;
    name: string;
    author: string;
    badge: string;
}

export const TAFSEER_EDITIONS: TafseerEdition[] = [
    { id: 'ar.muyassar', name: 'التفسير الميسر', author: 'مجمع الملك فهد لطباعة المصحف الشريف', badge: 'معتمد' },
    { id: 'ar.jalalayn', name: 'تفسير الجلالين', author: 'المحلي والسيوطي', badge: 'موجز' },
    { id: 'ar.qurtubi', name: 'تفسير القرطبي', author: 'الجامع لأحكام القرآن', badge: 'فقهي' },
    { id: 'ar.baghawi', name: 'تفسير البغوي', author: 'معالم التنزيل', badge: 'أثري' },
    { id: 'ar.waseet', name: 'التفسير الوسيط', author: 'مجمع البحوث الإسلامية', badge: 'معاصر' },
    { id: 'ar.miqbas', name: 'تنوير المقباس', author: 'منسوب لابن عباس رضي الله عنه', badge: 'تراثي' },
    { id: 'en.sahih', name: 'English (Saheeh)', author: 'Saheeh International', badge: 'EN' },
    { id: 'en.transliteration', name: 'Transliteration', author: 'Phonetic Spelling', badge: 'Latin' }
];

interface TafseerSheetProps {
    isOpen: boolean;
    onClose: () => void;
    ayah: Ayah | null;
    surahName?: string;
    totalAyahs?: number;
    isPlaying?: boolean;
    onPlayAyah?: () => void;
    onPrevAyah?: () => void;
    onNextAyah?: () => void;
    hasPrevAyah?: boolean;
    hasNextAyah?: boolean;
}

export const TafseerSheet: React.FC<TafseerSheetProps> = ({
    isOpen,
    onClose,
    ayah,
    surahName,
    isPlaying = false,
    onPlayAyah,
    onPrevAyah,
    onNextAyah,
    hasPrevAyah = false,
    hasNextAyah = false
}) => {
    const [selectedEdition, setSelectedEdition] = useState<string>('ar.muyassar');
    const [content, setContent] = useState<string>('');
    const [loading, setLoading] = useState<boolean>(true);
    const [copied, setCopied] = useState<boolean>(false);
    const [fontSize, setFontSize] = useState<number>(18); // px

    useEffect(() => {
        if (!isOpen || !ayah) return;

        let isMounted = true;
        setLoading(true);

        const fetchContent = async () => {
            try {
                let text = '';
                if (selectedEdition === 'en.sahih') {
                    text = await getAyahTranslation(ayah.surah?.number || 1, ayah.numberInSurah, 'en') || 'Translation not available.';
                } else if (selectedEdition === 'en.transliteration') {
                    text = await getAyahTransliteration(ayah.surah?.number || 1, ayah.numberInSurah) || 'Transliteration not available.';
                } else {
                    const data = await getAyahTafseer(ayah.surah?.number || 1, ayah.numberInSurah, selectedEdition);
                    text = data?.text || 'تعذر جلب التفسير من هذا المصدر، يرجى اختيار تفسير آخر.';
                }
                if (isMounted) {
                    setContent(text);
                }
            } catch (err) {
                if (isMounted) {
                    setContent('حدث خطأ أثناء تحميل التفسير. يرجى التأكد من اتصال الإنترنت أو اختيار تفسير آخر.');
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchContent();

        return () => {
            isMounted = false;
        };
    }, [isOpen, ayah?.surah?.number, ayah?.numberInSurah, selectedEdition]);

    const handleCopy = async () => {
        if (!ayah) return;
        const textToCopy = `﴿ ${ayah.text} ﴾ [سورة ${surahName || ''}: ${ayah.numberInSurah}]\n\nالتفسير (${TAFSEER_EDITIONS.find(e => e.id === selectedEdition)?.name}):\n${content}\n\n— تطبيق آجر`;
        try {
            await navigator.clipboard.writeText(textToCopy);
            setCopied(true);
            setTimeout(() => setCopied(false), 2200);
        } catch (e) {
            console.error('Copy failed', e);
        }
    };

    const handleShare = async () => {
        if (!ayah) return;
        const textToShare = `﴿ ${ayah.text} ﴾ [سورة ${surahName || ''}: ${ayah.numberInSurah}]\n\nالتفسير (${TAFSEER_EDITIONS.find(e => e.id === selectedEdition)?.name}):\n${content}`;
        if (navigator.share) {
            try {
                await navigator.share({
                    title: `تفسير الآية ${ayah.numberInSurah} من سورة ${surahName || ''}`,
                    text: textToShare
                });
            } catch (e) {
                // Ignore cancel
            }
        } else {
            handleCopy();
        }
    };

    if (!isOpen || !ayah) return null;

    const currentEditionMeta = TAFSEER_EDITIONS.find(e => e.id === selectedEdition) || TAFSEER_EDITIONS[0];
    const isRtl = selectedEdition !== 'en.sahih' && selectedEdition !== 'en.transliteration';

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[350] flex items-end justify-center">
                {/* Backdrop */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="fixed inset-0 bg-black/60 backdrop-blur-md"
                />

                {/* Drawer */}
                <motion.div
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    exit={{ y: '100%' }}
                    transition={{ type: 'spring', damping: 28, stiffness: 280 }}
                    className="relative z-10 w-full max-w-2xl max-h-[88vh] bg-[#FBF8EF] dark:bg-[#121319] text-zinc-800 dark:text-zinc-100 rounded-t-[2.5rem] shadow-2xl border-t border-amber-500/20 flex flex-col overflow-hidden"
                >
                    {/* Top Drag Pill & Header */}
                    <div className="p-5 pb-3 border-b border-black/5 dark:border-white/5 shrink-0">
                        <div className="w-12 h-1.5 rounded-full bg-zinc-300 dark:bg-zinc-700 mx-auto mb-3" />
                        
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                                <div className="w-10 h-10 rounded-2xl bg-amber-500/10 dark:bg-amber-400/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                                    <BookOpen className="w-5 h-5" />
                                </div>
                                <div className="text-right">
                                    <h3 className="text-base font-black font-amiri leading-tight">
                                        تفسير الآية {toArabicNumerals(ayah.numberInSurah)}
                                    </h3>
                                    <p className="text-[11px] text-zinc-500 font-sans">
                                        سورة {surahName || ayah.surah?.name || ''} • الجزء {ayah.juz ? toArabicNumerals(ayah.juz) : ''}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-1.5">
                                {/* Font Size Controls */}
                                <div className="flex items-center bg-black/5 dark:bg-white/5 rounded-full p-1 border border-black/5 dark:border-white/5">
                                    <button 
                                        onClick={() => setFontSize(s => Math.max(14, s - 2))}
                                        className="w-7 h-7 rounded-full flex items-center justify-center text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors"
                                        title="تصغير الخط"
                                    >
                                        <ZoomOut className="w-3.5 h-3.5" />
                                    </button>
                                    <span className="text-[10px] font-mono px-1 text-zinc-400">
                                        {fontSize}
                                    </span>
                                    <button 
                                        onClick={() => setFontSize(s => Math.min(28, s + 2))}
                                        className="w-7 h-7 rounded-full flex items-center justify-center text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors"
                                        title="تكبير الخط"
                                    >
                                        <ZoomIn className="w-3.5 h-3.5" />
                                    </button>
                                </div>

                                {/* Close Button */}
                                <button
                                    onClick={onClose}
                                    className="w-9 h-9 rounded-full bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-zinc-500 flex items-center justify-center transition-colors"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        {/* Edition Selector Tabs */}
                        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-3 pb-1 -mx-2 px-2">
                            {TAFSEER_EDITIONS.map(ed => (
                                <button
                                    key={ed.id}
                                    onClick={() => setSelectedEdition(ed.id)}
                                    className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all shrink-0 flex items-center gap-1.5 ${
                                        selectedEdition === ed.id
                                            ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20 font-black'
                                            : 'bg-black/5 dark:bg-white/5 text-zinc-600 dark:text-zinc-400 hover:bg-black/10 dark:hover:bg-white/10'
                                    }`}
                                >
                                    <span>{ed.name}</span>
                                    <span className={`text-[9px] px-1.5 py-0.5 rounded-full ${
                                        selectedEdition === ed.id ? 'bg-black/20 text-black font-mono' : 'bg-black/5 dark:bg-white/10 text-zinc-400'
                                    }`}>
                                        {ed.badge}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Body Content */}
                    <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 no-scrollbar">
                        {/* Holy Ayah Cartouche */}
                        <div className="p-4 sm:p-5 rounded-2xl bg-amber-500/5 dark:bg-amber-400/5 border border-amber-500/15 text-center relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
                            <p 
                                className="font-amiri text-2xl sm:text-3xl leading-[2.4] text-amber-950 dark:text-amber-100 font-bold"
                                style={{ direction: 'rtl' }}
                            >
                                ﴿ {ayah.text} ﴾
                            </p>
                            <span className="inline-block mt-2 text-[11px] font-bold text-amber-700/80 dark:text-amber-300/80 bg-amber-500/10 px-3 py-0.5 rounded-full">
                                الآية {toArabicNumerals(ayah.numberInSurah)}
                            </span>
                        </div>

                        {/* Tafseer Source Info */}
                        <div className="flex items-center justify-between text-xs text-zinc-500 border-b border-black/5 dark:border-white/5 pb-2.5">
                            <div className="flex items-center gap-1.5">
                                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                                <span className="font-bold text-zinc-700 dark:text-zinc-300">{currentEditionMeta.name}</span>
                                <span>• {currentEditionMeta.author}</span>
                            </div>
                        </div>

                        {/* Tafseer Text */}
                        <div className="min-h-[140px] relative">
                            {loading ? (
                                <div className="py-12 flex flex-col items-center justify-center gap-3">
                                    <div className="w-8 h-8 rounded-full border-2 border-amber-500/30 border-t-amber-500 animate-spin" />
                                    <span className="text-xs font-bold text-zinc-400">جاري استحضار التفسير المبارك...</span>
                                </div>
                            ) : (
                                <motion.div
                                    initial={{ opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.3 }}
                                    className={`leading-[2.2] font-normal whitespace-pre-line text-zinc-700 dark:text-zinc-200 ${
                                        isRtl ? 'text-right font-sans' : 'text-left font-sans'
                                    }`}
                                    style={{ 
                                        direction: isRtl ? 'rtl' : 'ltr',
                                        fontSize: `${fontSize}px` 
                                    }}
                                >
                                    {content}
                                </motion.div>
                            )}
                        </div>
                    </div>

                    {/* Bottom Action Bar */}
                    <div className="p-4 px-5 border-t border-black/5 dark:border-white/5 bg-black/[0.02] dark:bg-white/[0.02] flex items-center justify-between gap-2 shrink-0">
                        {/* Prev / Next Ayah navigation */}
                        <div className="flex items-center gap-1">
                            <button
                                onClick={onPrevAyah}
                                disabled={!hasPrevAyah}
                                className="h-10 px-3 rounded-full border border-black/10 dark:border-white/10 text-zinc-600 dark:text-zinc-400 disabled:opacity-25 flex items-center gap-1 text-xs font-bold hover:bg-black/5 dark:hover:bg-white/5 transition-all"
                                title="الآية السابقة"
                            >
                                <ChevronRight className="w-4 h-4" />
                                <span className="hidden sm:inline">السابقة</span>
                            </button>
                            <button
                                onClick={onNextAyah}
                                disabled={!hasNextAyah}
                                className="h-10 px-3 rounded-full border border-black/10 dark:border-white/10 text-zinc-600 dark:text-zinc-400 disabled:opacity-25 flex items-center gap-1 text-xs font-bold hover:bg-black/5 dark:hover:bg-white/5 transition-all"
                                title="الآية التالية"
                            >
                                <span className="hidden sm:inline">التالية</span>
                                <ChevronLeft className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Audio Play Trigger inside Tafseer */}
                        {onPlayAyah && (
                            <button
                                onClick={onPlayAyah}
                                className={`h-10 px-4 rounded-full flex items-center gap-2 text-xs font-bold transition-all ${
                                    isPlaying 
                                        ? 'bg-amber-500 text-black font-black shadow-md shadow-amber-500/20' 
                                        : 'bg-black/5 dark:bg-white/10 text-zinc-700 dark:text-zinc-200 hover:bg-black/10'
                                }`}
                            >
                                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 translate-x-[1px]" />}
                                <span>{isPlaying ? 'إيقاف التلاوة' : 'استماع للآية'}</span>
                            </button>
                        )}

                        {/* Copy & Share */}
                        <div className="flex items-center gap-1.5">
                            <button
                                onClick={handleCopy}
                                className="h-10 px-3.5 rounded-full bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-zinc-700 dark:text-zinc-300 flex items-center gap-1.5 text-xs font-bold transition-colors"
                                title="نسخ التفسير"
                            >
                                {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                                <span className="hidden sm:inline">{copied ? 'تم النسخ!' : 'نسخ'}</span>
                            </button>
                            <button
                                onClick={handleShare}
                                className="w-10 h-10 rounded-full bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-zinc-700 dark:text-zinc-300 flex items-center justify-center transition-colors"
                                title="مشاركة التفسير"
                            >
                                <Share2 className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};
