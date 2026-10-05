import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Play, 
    Pause, 
    SkipForward, 
    SkipBack, 
    Headphones, 
    ChevronUp, 
    X, 
    Search, 
    Check, 
    Repeat, 
    Sparkles, 
    Eye, 
    EyeOff,
    Volume2,
    SlidersHorizontal
} from 'lucide-react';
import { toArabicNumerals } from '../../translations';
import { AppSearchBar } from '../ui/AppSearchBar';

export interface ReciterOption {
    id: string;
    name: string;
    style: 'مرتل' | 'مجود' | 'تعليمي' | 'رواية أخرى';
    folder?: string;
    riwayah?: string;
    popular?: boolean;
    idFallback?: string;
}

export const RECITERS_CATALOG: ReciterOption[] = [
    { id: 'ar.alafasy', name: 'مشاري راشد العفاسي', style: 'مرتل', folder: 'Alafasy_128kbps', riwayah: 'حفص عن عاصم', popular: true },
    { id: 'ar.abdulbasitmurattal', name: 'عبد الباسط عبد الصمد', style: 'مرتل', folder: 'Abdul_Basit_Murattal_192kbps', riwayah: 'حفص عن عاصم', popular: true },
    { id: 'ar.abdulbasitmujawwad', name: 'عبد الباسط عبد الصمد (مجوَّد)', style: 'مجود', folder: 'Abdul_Basit_Mujawwad_128kbps', riwayah: 'حفص عن عاصم', popular: true },
    { id: 'ar.minshawi', name: 'محمد صديق المنشاوي', style: 'مرتل', folder: 'Minshawy_Murattal_128kbps', riwayah: 'حفص عن عاصم', popular: true },
    { id: 'ar.minshawimujawwad', name: 'محمد صديق المنشاوي (مجوَّد)', style: 'مجود', folder: 'Minshawy_Mujawwad_192kbps', riwayah: 'حفص عن عاصم', popular: true },
    { id: 'ar.husary', name: 'محمود خليل الحصري', style: 'مرتل', folder: 'Husary_128kbps', riwayah: 'حفص عن عاصم', popular: true },
    { id: 'ar.husarymuallim', name: 'محمود خليل الحصري (المعلّم)', style: 'تعليمي', folder: 'Husary_Muallim_128kbps', riwayah: 'حفص عن عاصم', popular: true },
    { id: 'ar.mahermuaiqly', name: 'ماهر المعيقلي', style: 'مرتل', folder: 'MaherAlMuaiqly128kbps', riwayah: 'حفص عن عاصم', popular: true },
    { id: 'ar.abdurrahmaansudais', name: 'عبد الرحمن السديس', style: 'مرتل', folder: 'Abdurrahmaan_As-Sudais_192kbps', riwayah: 'حفص عن عاصم', popular: true },
    { id: 'ar.saoodshuraym', name: 'سعود الشريم', style: 'مرتل', folder: 'Saood_ash-Shuraym_128kbps', riwayah: 'حفص عن عاصم', popular: true },
    { id: 'ar.saadghamidi', name: 'سعد الغامدي', style: 'مرتل', folder: 'Ghamadi_40kbps', riwayah: 'حفص عن عاصم', popular: true },
    { id: 'ar.yasserdossari', name: 'ياسر الدوسري', style: 'مرتل', folder: 'Yasser_Ad-Dussary_128kbps', riwayah: 'حفص عن عاصم', popular: true },
    { id: 'ar.nasserqatami', name: 'ناصر القطامي', style: 'مرتل', folder: 'Nasser_Alqatami_128kbps', riwayah: 'حفص عن عاصم' },
    { id: 'ar.shaatree', name: 'أبو بكر الشاطري', style: 'مرتل', folder: 'Abu_Bakr_Ash-Shaatree_128kbps', riwayah: 'حفص عن عاصم' },
    { id: 'ar.hudhaify', name: 'علي بن عبد الرحمن الحذيفي', style: 'مرتل', folder: 'Hudhaify_128kbps', riwayah: 'حفص عن عاصم' },
    { id: 'ar.haniarrifai', name: 'هاني الرفاعي', style: 'مرتل', folder: 'Hani_Rifai_192kbps', riwayah: 'حفص عن عاصم' },
    { id: 'ar.muhammadayyoub', name: 'محمد أيوب', style: 'مرتل', folder: 'Muhammad_Ayyoub_128kbps', riwayah: 'حفص عن عاصم' },
    { id: 'ar.abdullahbasfar', name: 'عبد الله بصفر', style: 'مرتل', folder: 'Abdullah_Basfar_192kbps', riwayah: 'حفص عن عاصم' },
    { id: 'ar.ahmedajamy', name: 'أحمد بن علي العجمي', style: 'مرتل', folder: 'Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net', riwayah: 'حفص عن عاصم' },
    { id: 'ar.faresabbad', name: 'فارس عباد', style: 'مرتل', folder: 'Fares_Abbad_64kbps', riwayah: 'حفص عن عاصم' },
    { id: 'ar.aymanswed', name: 'أيمن سويد (تجويد تعليمي)', style: 'تعليمي', idFallback: 'ar.aymanswed', riwayah: 'حفص عن عاصم' }
];

export type RepeatMode = 'off' | 'single' | 'triple' | 'infinite';

export interface QuranCapsulePlayerProps {
    isPlaying: boolean;
    currentAyahNumberInSurah?: number | null;
    totalAyahs?: number;
    surahName?: string;
    statusLabel?: string;
    subStatusLabel?: string;
    selectedReciter: ReciterOption;
    onSelectReciter: (reciter: ReciterOption) => void;
    onTogglePlay: () => void;
    onNextAyah: () => void;
    onPrevAyah: () => void;
    repeatMode: RepeatMode;
    onToggleRepeat: () => void;
    isZenMode: boolean;
    onToggleZenMode: () => void;
    isVisible?: boolean;
    nextTitle?: string;
    prevTitle?: string;
    onDrawerOpenChange?: (isOpen: boolean) => void;
}

export const QuranCapsulePlayer: React.FC<QuranCapsulePlayerProps> = ({
    isPlaying,
    currentAyahNumberInSurah,
    totalAyahs,
    surahName,
    statusLabel,
    subStatusLabel,
    selectedReciter,
    onSelectReciter,
    onTogglePlay,
    onNextAyah,
    onPrevAyah,
    repeatMode,
    onToggleRepeat,
    isZenMode,
    onToggleZenMode,
    isVisible = true,
    nextTitle = 'الآية التالية',
    prevTitle = 'الآية السابقة',
    onDrawerOpenChange
}) => {
    const [showReciterDrawer, setShowReciterDrawer] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStyle, setFilterStyle] = useState<'all' | 'popular' | 'مرتل' | 'مجود' | 'تعليمي'>('all');

    const handleOpenDrawer = () => {
        setShowReciterDrawer(true);
        onDrawerOpenChange?.(true);
    };

    const handleCloseDrawer = () => {
        setShowReciterDrawer(false);
        onDrawerOpenChange?.(false);
    };

    const filteredReciters = useMemo(() => {
        return RECITERS_CATALOG.filter(r => {
            const matchesSearch = r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                 (r.riwayah && r.riwayah.toLowerCase().includes(searchQuery.toLowerCase()));
            if (!matchesSearch) return false;

            if (filterStyle === 'popular') return r.popular;
            if (filterStyle === 'all') return true;
            return r.style === filterStyle;
        });
    }, [searchQuery, filterStyle]);

    const repeatLabel = useMemo(() => {
        switch (repeatMode) {
            case 'single': return '١×';
            case 'triple': return '٣×';
            case 'infinite': return '∞';
            default: return '';
        }
    }, [repeatMode]);

    return (
        <>
            {/* The Floating Capsule Player at Exact Center */}
            <AnimatePresence>
                {isVisible && (
                    <div className="fixed bottom-5 inset-x-0 z-[220] flex justify-center items-center pointer-events-none px-3 sm:px-4">
                        <motion.div
                            initial={{ y: 50, opacity: 0, scale: 0.94 }}
                            animate={{ y: 0, opacity: 1, scale: 1 }}
                            exit={{ y: 50, opacity: 0, scale: 0.94 }}
                            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                            className="pointer-events-auto select-none max-w-[96vw] sm:max-w-2xl w-auto"
                        >
                            {/* Ultra-Modern Frosted Glass Audio Capsule */}
                            <div className="relative bg-[#0e1014]/90 dark:bg-[#090a0d]/90 border border-white/12 dark:border-amber-400/20 text-white rounded-full p-1.5 sm:p-2 px-3 sm:px-4 shadow-[0_20px_50px_rgba(0,0,0,0.65)] backdrop-blur-2xl flex items-center gap-2 sm:gap-3 transition-all duration-300 ring-1 ring-white/5">
                                
                                {/* Dynamic Subtle Glow when Playing */}
                                {isPlaying && (
                                    <div className="absolute -inset-0.5 bg-gradient-to-r from-amber-500/20 via-yellow-400/15 to-amber-500/20 rounded-full blur-sm -z-10 animate-pulse pointer-events-none" />
                                )}

                                {/* Modern Reciter Assist Chip */}
                                <button
                                    onClick={handleOpenDrawer}
                                    className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/7 hover:bg-white/14 border border-white/10 text-right transition-all group max-w-[135px] sm:max-w-[175px] shrink-0 cursor-pointer active:scale-95 shadow-2xs"
                                    title="اختيار القارئ المبارك"
                                >
                                    <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-amber-500/30 to-yellow-400/20 border border-amber-400/30 flex items-center justify-center text-amber-300 shrink-0">
                                        {isPlaying ? (
                                            /* Modern Soundwave Equalizer */
                                            <div className="flex items-end gap-0.5 h-3 px-0.5">
                                                <span className="w-0.5 bg-amber-400 rounded-full animate-[bounce_0.8s_infinite] h-2.5" />
                                                <span className="w-0.5 bg-amber-400 rounded-full animate-[bounce_0.6s_infinite_0.2s] h-3.5" />
                                                <span className="w-0.5 bg-amber-400 rounded-full animate-[bounce_0.9s_infinite_0.4s] h-2" />
                                            </div>
                                        ) : (
                                            <Headphones className="w-3.5 h-3.5 text-amber-400" />
                                        )}
                                    </div>
                                    <div className="min-w-0 flex-1 text-right">
                                        <p className="text-xs font-bold text-white truncate leading-tight font-amiri">
                                            {selectedReciter.name.split(' ')[0]} {selectedReciter.name.split(' ')[1] || ''}
                                        </p>
                                        <p className="text-[9px] text-amber-300/80 font-sans truncate">
                                            {selectedReciter.style}
                                        </p>
                                    </div>
                                    <ChevronUp className="w-3.5 h-3.5 text-zinc-400 group-hover:text-amber-300 transition-colors shrink-0" />
                                </button>

                                {/* Contextual Ayah/Surah Indicator */}
                                {(statusLabel || currentAyahNumberInSurah) && (
                                    <div className="hidden sm:flex flex-col items-center px-2.5 py-0.5 rounded-full bg-white/7 border border-white/10 text-center shrink-0">
                                        <span className="text-[9px] text-zinc-400 leading-none font-sans">
                                            {subStatusLabel || (currentAyahNumberInSurah ? 'آية' : 'الموضع')}
                                        </span>
                                        <span className="text-xs font-bold text-amber-300 font-mono">
                                            {statusLabel || (currentAyahNumberInSurah ? toArabicNumerals(currentAyahNumberInSurah) : '')}
                                        </span>
                                    </div>
                                )}

                                {/* High-Precision Transport Controls */}
                                <div className="flex items-center gap-1 sm:gap-1.5">
                                    {/* Previous Action Button */}
                                    <button
                                        onClick={onPrevAyah}
                                        className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-300 hover:text-white hover:bg-white/10 active:scale-90 transition-all cursor-pointer"
                                        title={prevTitle}
                                    >
                                        <SkipForward className="w-4 h-4" />
                                    </button>

                                    {/* Radiant Glowing Central Play/Pause Button */}
                                    <button
                                        onClick={onTogglePlay}
                                        className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gradient-to-tr from-amber-500 via-amber-400 to-yellow-300 hover:brightness-110 text-neutral-950 flex items-center justify-center font-black shadow-[0_0_20px_rgba(251,191,36,0.45)] active:scale-92 transition-all cursor-pointer"
                                        title={isPlaying ? 'إيقاف مؤقت' : 'بدء التلاوة'}
                                    >
                                        {isPlaying ? (
                                            <Pause className="w-5 h-5 fill-neutral-950 text-neutral-950" />
                                        ) : (
                                            <Play className="w-5 h-5 fill-neutral-950 text-neutral-950 translate-x-[1px]" />
                                        )}
                                    </button>

                                    {/* Next Action Button */}
                                    <button
                                        onClick={onNextAyah}
                                        className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-300 hover:text-white hover:bg-white/10 active:scale-90 transition-all cursor-pointer"
                                        title={nextTitle}
                                    >
                                        <SkipBack className="w-4 h-4" />
                                    </button>
                                </div>

                                {/* Repeat Mode Pill */}
                                <button
                                    onClick={onToggleRepeat}
                                    className={`px-2.5 py-1 rounded-full text-xs font-bold transition-all flex items-center gap-1 border cursor-pointer active:scale-95 ${
                                        repeatMode !== 'off'
                                            ? 'bg-amber-400/20 border-amber-400/40 text-amber-300 shadow-xs'
                                            : 'bg-white/5 border-white/5 text-zinc-400 hover:text-white hover:bg-white/10'
                                    }`}
                                    title="تكرار للتحفيظ"
                                >
                                    <Repeat className="w-3.5 h-3.5" />
                                    {repeatLabel && <span className="font-mono text-[11px] font-black">{repeatLabel}</span>}
                                </button>

                                {/* Zen Mode / Distraction-Free Toggle */}
                                <button
                                    onClick={onToggleZenMode}
                                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
                                        isZenMode 
                                            ? 'bg-amber-400 text-neutral-950 font-bold shadow-xs' 
                                            : 'text-zinc-300 hover:text-white hover:bg-white/10'
                                    }`}
                                    title={isZenMode ? 'الخروج من نمط عدم التشتيت' : 'تفعيل نمط عدم التشتيت (الهدوء)'}
                                >
                                    {isZenMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Comprehensive Reciter Selection Bottom Sheet (Independent of isVisible) */}
            <AnimatePresence>
                {showReciterDrawer && (
                    <div 
                        className="fixed inset-0 z-[360] flex items-end justify-center"
                        onTouchStart={(e) => e.stopPropagation()}
                        onTouchMove={(e) => e.stopPropagation()}
                        onWheel={(e) => e.stopPropagation()}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={handleCloseDrawer}
                            className="fixed inset-0 bg-black/65 backdrop-blur-md"
                        />

                        <motion.div
                            initial={{ y: '100%' }}
                            animate={{ y: 0 }}
                            exit={{ y: '100%' }}
                            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
                            className="relative z-10 w-full max-w-xl max-h-[84vh] bg-white dark:bg-[#15161A] text-zinc-800 dark:text-zinc-100 rounded-t-[2.5rem] shadow-2xl border-t border-black/10 dark:border-white/10 flex flex-col overflow-hidden"
                            dir="rtl"
                            onTouchStart={(e) => e.stopPropagation()}
                            onTouchMove={(e) => e.stopPropagation()}
                            onScroll={(e) => e.stopPropagation()}
                            onWheel={(e) => e.stopPropagation()}
                        >
                            {/* Bottom Sheet Header & Drag Handle */}
                            <div className="p-5 pb-3 border-b border-black/5 dark:border-white/10 shrink-0">
                                <div className="w-10 h-1 rounded-full bg-zinc-300 dark:bg-zinc-700 mx-auto mb-3" />
                                
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                                            <Headphones className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h3 className="text-base font-black font-amiri leading-tight">اختيار القارئ المبارك</h3>
                                            <p className="text-[11px] text-zinc-500 font-sans">٢٠+ قارئ من كبار قرّاء العالم الإسلامي</p>
                                        </div>
                                    </div>

                                    <button
                                        onClick={handleCloseDrawer}
                                        className="w-9 h-9 rounded-full bg-black/5 dark:bg-white/5 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 flex items-center justify-center transition-colors cursor-pointer"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>

                                {/* Search Bar */}
                                <div className="mt-3">
                                    <AppSearchBar
                                        placeholder="ابحث باسم القارئ أو الرواية..."
                                        value={searchQuery}
                                        onChange={setSearchQuery}
                                        size="sm"
                                    />
                                </div>

                                {/* Category Filter Chips */}
                                <div className="flex items-center gap-1.5 pt-3 overflow-x-auto no-scrollbar">
                                    {[
                                        { id: 'all', label: 'الكل' },
                                        { id: 'popular', label: 'الأكثر استماعاً' },
                                        { id: 'مرتل', label: 'مرتل' },
                                        { id: 'مجود', label: 'مجوَّد' },
                                        { id: 'تعليمي', label: 'تعليمي' }
                                    ].map(cat => (
                                        <button
                                            key={cat.id}
                                            onClick={() => setFilterStyle(cat.id as any)}
                                            className={`px-3.5 py-1 rounded-full text-xs font-bold transition-all shrink-0 cursor-pointer ${
                                                filterStyle === cat.id
                                                    ? 'bg-amber-400 text-zinc-950 font-black shadow-xs'
                                                    : 'bg-black/5 dark:bg-white/5 text-zinc-600 dark:text-zinc-400 hover:bg-black/10 dark:hover:bg-white/10'
                                            }`}
                                        >
                                            {cat.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Reciters List - Fully protected from auto-hide and scroll bubbling */}
                            <div 
                                className="flex-1 overflow-y-auto p-4 space-y-2 no-scrollbar"
                                onTouchStart={(e) => e.stopPropagation()}
                                onTouchMove={(e) => e.stopPropagation()}
                                onScroll={(e) => e.stopPropagation()}
                                onWheel={(e) => e.stopPropagation()}
                            >
                                {filteredReciters.length === 0 ? (
                                    <div className="py-12 text-center text-zinc-400 text-xs font-sans">
                                        لم يتم العثور على قارئ مطابق للبحث.
                                    </div>
                                ) : (
                                    filteredReciters.map(reciter => {
                                        const isSelected = selectedReciter.id === reciter.id;
                                        return (
                                            <button
                                                key={reciter.id}
                                                onClick={() => {
                                                    onSelectReciter(reciter);
                                                    handleCloseDrawer();
                                                }}
                                                className={`w-full p-3.5 rounded-2xl flex items-center justify-between border text-right transition-all cursor-pointer ${
                                                    isSelected
                                                        ? 'bg-amber-500/15 border-amber-400 text-amber-900 dark:text-amber-200 shadow-xs'
                                                        : 'border-black/5 dark:border-white/5 bg-black/[0.02] dark:bg-white/[0.02] hover:bg-black/[0.05] dark:hover:bg-white/[0.05]'
                                                }`}
                                            >
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
                                                        isSelected 
                                                            ? 'bg-amber-400 text-zinc-950 font-black' 
                                                            : 'bg-black/5 dark:bg-white/5 text-zinc-500'
                                                    }`}>
                                                        {isSelected ? <Check className="w-5 h-5" /> : reciter.name.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <h4 className="text-sm font-bold font-amiri leading-tight">
                                                            {reciter.name}
                                                        </h4>
                                                        <p className="text-[11px] text-zinc-500 font-sans mt-0.5">
                                                            {reciter.style} • {reciter.riwayah || 'حفص عن عاصم'}
                                                        </p>
                                                    </div>
                                                </div>

                                                {reciter.popular && (
                                                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400">
                                                        مفضل
                                                    </span>
                                                )}
                                            </button>
                                        );
                                    })
                                )}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
};
