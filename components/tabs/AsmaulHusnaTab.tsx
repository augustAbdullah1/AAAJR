import { UnifiedHeader } from '../ui/UnifiedHeader';
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion';
import { ChevronRight, Search, Star, Copy, Share2, Heart, Volume2, CheckCircle2, Filter, Sparkles, Play, Pause, RefreshCw, Award, BookOpen, ChevronLeft, X } from 'lucide-react';
import { useTranslation, toArabicNumerals, useNumberFormatter } from '../../translations';
import { ASMA_UL_HUSNA } from '../../constants';
import type { NameOfAllah, Settings, Profile } from '../../types';
import useLocalStorage from '../../hooks/useLocalStorage';
import BackButton from '../ui/BackButton';
import { logActivity } from '../../services/activityService';
import confetti from 'canvas-confetti';
import { FinderSearch } from '../ui/FinderSearch';

interface AsmaulHusnaTabProps {
    onBack: () => void;
    settings: Settings;
    profile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
}

const AsmaulHusnaTab: React.FC<AsmaulHusnaTabProps> = ({ onBack, settings, profile, setProfile }) => {
    const t = useTranslation();
    const formatNumber = useNumberFormatter(settings);
    const [search, setSearch] = useState('');
    const [selectedName, setSelectedName] = useState<NameOfAllah | null>(null);
    const [memorized, setMemorized] = useLocalStorage<number[]>('memorized_asma_v1', []);
    const [filter, setFilter] = useState<'all' | 'memorized' | 'unmemorized'>('all');
    const [isSpeaking, setIsSpeaking] = useState(false);
    
    // Custom dhikr counter for names
    const [dhikrCount, setDhikrCount] = useState(0);
    const [dhikrGoal, setDhikrGoal] = useState<number>(33);
    const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);

    useEffect(() => {
        // Reset counter when selected name changes
        setDhikrCount(0);
    }, [selectedName]);

    // Header hiding logic
    const containerRef = useRef<HTMLDivElement>(null);
    const { scrollY } = useScroll({
        container: containerRef
    });
    const [headerVisible, setHeaderVisible] = useState(true);
    useMotionValueEvent(scrollY, "change", (latest) => {
        setHeaderVisible(latest < 50);
    });

    const filteredNames = useMemo(() => {
        let result = ASMA_UL_HUSNA;
        
        if (filter === 'memorized') {
            result = result.filter(name => memorized.includes(name.id));
        } else if (filter === 'unmemorized') {
            result = result.filter(name => !memorized.includes(name.id));
        }

        if (search) {
            result = result.filter(name => 
                name.arabic.includes(search) || 
                name.transliteration.toLowerCase().includes(search.toLowerCase()) ||
                name.meaning.includes(search)
            );
        }
        return result;
    }, [search, filter, memorized]);

    const toggleMemorized = (id: number, e?: React.MouseEvent) => {
        if (e) e.stopPropagation();
        const isCurrentlyMemorized = memorized.includes(id);
        const name = ASMA_UL_HUSNA.find(n => n.id === id);
        
        setMemorized(prev => isCurrentlyMemorized ? prev.filter(f => f !== id) : [...prev, id]);

        if (name) {
            logActivity(profile, setProfile, {
                type: 'achievement',
                target: name.arabic,
                value: isCurrentlyMemorized ? -1 : 1,
                detail: isCurrentlyMemorized ? `أزال من الحفظ: ${name.arabic}` : `حفظ اسم الله الحسنى: ${name.arabic}`
            });
            if (!isCurrentlyMemorized) {
                confetti({
                    particleCount: 50,
                    spread: 60,
                    colors: ['#fbbf24', '#f59e0b', '#fff'],
                    origin: { y: 0.8 }
                });
            }
        }
    };

    const playAudio = (text: string, e?: React.MouseEvent) => {
        if (e) e.stopPropagation();
        
        logActivity(profile, setProfile, {
            type: 'audio',
            target: 'أسماء الله الحسنى',
            detail: `استماع لنطق اسم: ${text}`
        });

        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            if (isSpeaking) {
                setIsSpeaking(false);
                return;
            }
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'ar-SA';
            utterance.rate = 0.75;
            utterance.onstart = () => setIsSpeaking(true);
            utterance.onend = () => setIsSpeaking(false);
            utterance.onerror = () => setIsSpeaking(false);
            window.speechSynthesis.speak(utterance);
        }
    };

    const handleShare = async (name: NameOfAllah) => {
        const text = `قال تعالى: {وَلِلَّهِ الْأَسْمَاءُ الْحُسْنَىٰ فَادْعُوهُ بِهَا} 🤍\n\nاسم الله الحسنى: ✨ [ ${name.arabic} ] ✨\nلفظه باللاتينية: ${name.transliteration}\nمعناه الروحي الجليل: ${name.meaning}\n\nشارك النور الإيماني من تطبيق آجر 💚`;
        
        logActivity(profile, setProfile, {
            type: 'action',
            target: 'مشاركة',
            detail: `شارك اسم الله الحسنى: ${name.arabic}`
        });

        if (navigator.share) {
            try {
                await navigator.share({
                    title: 'أسماء الله الحسنى - آجر',
                    text: text,
                });
            } catch (err) {
                console.log('Error sharing', err);
            }
        } else {
            navigator.clipboard.writeText(text);
            alert('تم نسخ تفاصيل الاسم الشريف وجاهزة للمشاركة! 📋💚');
        }
    };

    const handleDhikrTap = (e: React.MouseEvent<HTMLButtonElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        setRipples(prev => [...prev, { id: Date.now(), x, y }]);
        
        if ('vibrate' in navigator) {
            navigator.vibrate(25);
        }

        const nextCount = dhikrCount + 1;
        setDhikrCount(nextCount);

        if (nextCount > 0 && nextCount % dhikrGoal === 0) {
            confetti({
                particleCount: 40,
                spread: 45,
                colors: ['#047857', '#fbbf24', '#fff'],
                origin: { y: 0.65 }
            });
            if (selectedName) {
                logActivity(profile, setProfile, {
                    type: 'action',
                    target: selectedName.arabic,
                    value: dhikrGoal,
                    detail: `أتم تكرار الذكر باسم الله (${selectedName.arabic}) عدد ${dhikrGoal} مرات`
                });
            }
        }
    };

    const progress = Math.round((memorized.length / 99) * 100);

    const containerVariants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.03 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 15, scale: 0.95 },
        show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring" as const, stiffness: 260, damping: 20 } }
    };

    return (
        <div ref={containerRef} className="h-full w-full bg-transparent relative overflow-y-auto custom-scroll rtl font-sans pb-32">
            <BackButton onClick={onBack} />
            
            {/* Background arabesque patterned gradient layer */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] opacity-[0.03] mix-blend-overlay" />
                <div className="absolute top-[5%] right-[-10%] w-[80vw] h-[80vw] bg-amber-500/10 rounded-full blur-[130px] mix-blend-screen" />
                <div className="absolute bottom-[5%] left-[-10%] w-[80vw] h-[80vw] bg-emerald-500/5 rounded-full blur-[130px] mix-blend-screen" />
            </div>

            <div className="flex flex-col min-h-full relative z-10 px-4 md:px-6">
                
                {/* Title Section */}
                <div className="pt-16 pb-4">
                    <UnifiedHeader title="أسماء الله الحسنى" subtitle="تسعة وتسعون اسماً" icon={<Sparkles className="w-5 h-5"/>} color="#F59E0B" />
                </div>

                {/* Celestial Progress Panel */}
                <motion.div 
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: "spring", stiffness: 200, damping: 25 }}
                    className="mb-6 relative overflow-hidden rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] p-6 md:p-8 shadow-sm group"
                >
                    <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-amber-400/20 to-transparent pointer-events-none" />
                    <div className="absolute -left-16 -top-16 w-48 h-48 bg-amber-500/10 rounded-full blur-[50px] pointer-events-none group-hover:bg-amber-500/15 transition-all duration-750" />
                    
                    <div className="relative z-10 flex justify-between items-center mb-4">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center border border-amber-500/20 shadow-inner">
                                <Award className="w-6 h-6 text-amber-400" />
                            </div>
                            <div className="text-right">
                                <span className="text-[9px] text-[var(--card-text-muted)] font-black tracking-widest block uppercase">سجل الحفظ الإيماني</span>
                                <div className="flex items-baseline gap-1 mt-0.5">
                                    <span className="text-3xl font-black text-amber-400 font-mono leading-none">{formatNumber(memorized.length)}</span>
                                    <span className="text-[var(--card-text-muted)] font-bold text-xs">/ {formatNumber(99)} اسماً</span>
                                </div>
                            </div>
                        </div>

                        <div className="text-right flex flex-col items-end">
                            <span className="text-[9px] text-[var(--card-text-muted)] font-black tracking-widest block uppercase">النسبة المكتملة</span>
                            <span className="text-3xl font-black font-mono text-[var(--card-text)] leading-none mt-1">{formatNumber(progress)}%</span>
                        </div>
                    </div>

                    <div className="w-full h-3 bg-gray-50 dark:bg-zinc-900 rounded-full overflow-hidden border border-[var(--card-border)] relative p-0.5">
                        <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                            transition={{ duration: 1.2, ease: "easeOut" }}
                            className="h-full bg-gradient-to-l from-amber-400 to-amber-500/80 rounded-full shadow-[0_0_15px_rgba(245,158,11,0.5)] relative overflow-hidden"
                        />
                    </div>
                </motion.div>

                {/* Filter and Search Bar */}
                <div className="space-y-4 mb-8">
                    {/* Immersive Arabic Search input */}
                    <FinderSearch 
                        value={search}
                        onChange={setSearch}
                        placeholder="ابحث عن اسم جليل أو معناه..."
                    />
                    
                    {/* Modern pill tab selectors split in three */}
                    <div className="flex gap-2 p-1 bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl">
                        {[
                            { id: 'all', label: 'كافة الأسماء' },
                            { id: 'memorized', label: 'المحفوظة' },
                            { id: 'unmemorized', label: 'لم تحفظ بعد' }
                        ].map(f => (
                            <button 
                                key={f.id}
                                onClick={() => setFilter(f.id as any)}
                                className={`flex-1 py-2.5 rounded-xl text-[10px] font-bold transition-all whitespace-nowrap ${filter === f.id ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 shadow-sm' : 'text-[var(--card-text-muted)] hover:text-[var(--card-text-muted)] bg-transparent border border-transparent'}`}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Names Of Allah Grid */}
                <motion.div 
                    variants={containerVariants}
                    initial="hidden"
                    animate="show"
                    className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4"
                >
                    <AnimatePresence mode="popLayout">
                        {filteredNames.map((name) => {
                            const isMemorized = memorized.includes(name.id);
                            return (
                                <motion.div
                                    layout
                                    variants={itemVariants}
                                    key={name.id}
                                    whileTap={{ scale: 0.96 }}
                                    onClick={() => {
                                        setSelectedName(name);
                                        logActivity(profile, setProfile, {
                                            type: 'navigate',
                                            target: 'أسماء الله الحسنى',
                                            detail: `عرض تفاصيل اسم: ${name.arabic}`
                                        });
                                    }}
                                    className={`relative group h-36 rounded-3xl p-4 flex flex-col justify-between overflow-hidden cursor-pointer border transition-all ${isMemorized ? 'bg-gradient-to-br from-amber-500/[0.05] to-amber-600/[0.01] border-amber-500/35 shadow-[0_10px_25px_rgba(245,158,11,0.05)]' : 'bg-[var(--card-bg)] border-[var(--card-border)] hover:border-gray-200 dark:hover:border-zinc-700 hover:bg-gray-50 dark:hover:bg-zinc-800/[0.02]'}`}
                                >
                                    {/* Arabesque watermark pattern only on beautiful hover/selected items */}
                                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] opacity-[0.01] group-hover:opacity-[0.03] transition-opacity pointer-events-none" />

                                    <div className="flex items-center justify-between z-10 w-full">
                                        {/* Name ID Counter Badge */}
                                        <span className={`text-[10px] font-bold font-mono ${isMemorized ? 'text-amber-400' : 'text-[var(--card-text-muted)]'}`}>
                                            #{formatNumber(name.id.toString().padStart(2, '0'))}
                                        </span>
                                        
                                        {/* Memorize status indicator (mini sparkle/star badge) */}
                                        <button 
                                            onClick={(e) => toggleMemorized(name.id, e)}
                                            className={`p-1.5 rounded-xl transition-all ${isMemorized ? 'text-amber-400 bg-amber-500/10 border border-amber-500/20' : 'text-[var(--card-text-muted)] group-hover:text-[var(--card-text-muted)]'}`}
                                        >
                                            <Star size={12} fill={isMemorized ? "currentColor" : "none"} />
                                        </button>
                                    </div>

                                    {/* Main Arabic Calligraphy Text */}
                                    <div className="text-center z-10 flex flex-col items-center">
                                        <h3 className={`text-3xl md:text-4xl font-black font-amiri leading-none tracking-tight pb-1 drop-shadow transition-colors ${isMemorized ? 'text-amber-400 font-bold' : 'text-[var(--card-text)] group-hover:text-amber-400'}`}>
                                            {name.arabic}
                                        </h3>
                                        <span className="text-[8px] font-black uppercase text-[var(--card-text-muted)] tracking-widest mt-1 block">
                                            {name.transliteration}
                                        </span>
                                    </div>

                                    {/* Bottom aesthetic line */}
                                    <div className={`h-1 w-8 mx-auto rounded-full transition-all ${isMemorized ? 'bg-amber-400/40' : 'bg-transparent group-hover:bg-gray-50 dark:hover:bg-zinc-800'}`} />
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                    
                    {filteredNames.length === 0 && (
                        <motion.div 
                            initial={{ opacity: 0 }} 
                            animate={{ opacity: 1 }}
                            className="col-span-2 md:col-span-3 py-16 flex flex-col items-center justify-center text-center rounded-3xl border border-[var(--card-border)] bg-[var(--card-bg)]"
                        >
                            <Sparkles className="w-10 h-10 text-[var(--card-text-muted)] mb-2 animate-pulse" />
                            <p className="text-sm font-bold text-[var(--card-text-muted)]">لم يتم العثور على أي أسماء مطابقة</p>
                            <p className="text-xs text-[var(--card-text-muted)] mt-1">حاول كتابة الاسم بشكل صحيح أو ابحث عن المعاني</p>
                        </motion.div>
                    )}
                </motion.div>
            </div>

            {/* Immersive Celestial Detail Modal Card */}
            <AnimatePresence>
                {selectedName && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-white/80 dark:bg-black/80 backdrop-blur-md"
                        onClick={() => setSelectedName(null)}
                    >
                        <motion.div 
                            initial={{ scale: 0.95, y: 30, opacity: 0 }}
                            animate={{ scale: 1, y: 0, opacity: 1 }}
                            exit={{ scale: 0.95, y: 30, opacity: 0 }}
                            transition={{ type: "spring", damping: 25, stiffness: 280 }}
                            className="w-full max-w-sm bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-6 text-right overflow-hidden shadow-2xl relative"
                            onClick={e => e.stopPropagation()}
                        >
                            {/* Arabesque watermark backdrop */}
                            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] opacity-[0.03] pointer-events-none" />
                            <div className="absolute top-0 left-0 w-full h-[200px] bg-gradient-to-b from-amber-500/[0.03] to-transparent pointer-events-none" />
                            
                            <div className="flex flex-col items-center text-center w-full z-10 relative">
                                
                                {/* Top navigation options inside modal */}
                                <div className="flex justify-between items-center w-full mb-4">
                                    <button 
                                        onClick={() => setSelectedName(null)}
                                        className="w-9 h-9 rounded-full bg-[var(--card-bg)] border border-[var(--card-border)] text-[var(--card-text-muted)] flex items-center justify-center hover:bg-gray-50 dark:hover:bg-zinc-800 hover:text-gray-900 dark:hover:text-white"
                                    >
                                        <ChevronRight size={16} />
                                    </button>
                                    
                                    <span className="text-[10px] font-black text-amber-500 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full uppercase tracking-wider">
                                        الاسم الشريف رقم {formatNumber(selectedName.id)}
                                    </span>
                                    
                                    <button 
                                        onClick={() => toggleMemorized(selectedName.id)}
                                        className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all ${memorized.includes(selectedName.id) ? 'bg-amber-500 border-amber-500 text-black' : 'bg-[var(--card-bg)] border-[var(--card-border)] text-[var(--card-text-muted)]'}`}
                                    >
                                        <Star size={14} fill={memorized.includes(selectedName.id) ? "currentColor" : "none"} />
                                    </button>
                                </div>

                                {/* Main typography visualization */}
                                <div className="my-3 py-4 w-full">
                                    <h2 className="text-6xl md:text-7xl font-black font-amiri text-[var(--card-text)] pb-3 drop-shadow-[0_4px_12px_rgba(245,158,11,0.2)]">
                                        {selectedName.arabic}
                                    </h2>
                                    <p className="text-xs font-bold font-mono text-amber-400 uppercase tracking-[0.2em] opacity-80 pt-1">
                                        {selectedName.transliteration}
                                    </p>
                                </div>

                                {/* Meaning description box */}
                                <div className="p-5 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] w-full mb-6">
                                    <span className="text-[9px] font-black text-amber-500/40 uppercase block mb-1">المعنى والدلالة الإيمانية</span>
                                    <p className="text-lg font-black font-amiri text-[var(--card-text-muted)] leading-relaxed">
                                        {selectedName.meaning}
                                    </p>
                                </div>

                                {/* DEVELOPMENT: Custom interactive Tasbih counter for this exact name */}
                                <div className="w-full relative py-2 mb-6 flex flex-col items-center">
                                    <div className="flex justify-between items-center w-full mb-3 px-2">
                                        <span className="text-[9px] font-black text-[var(--card-text-muted)] uppercase">الذكر المردّد بالاسم الجليل</span>
                                        <div className="flex gap-2">
                                            {[33, 99, 100].map(goal => (
                                                <button 
                                                    key={goal}
                                                    onClick={() => { setDhikrGoal(goal); setDhikrCount(0); }}
                                                    className={`px-2 py-0.5 rounded-md text-[8px] font-mono font-bold border ${dhikrGoal === goal ? 'bg-amber-500/15 text-amber-400 border-amber-500/20' : 'bg-[var(--card-bg)] border-[var(--card-border)] text-[var(--card-text-muted)]'}`}
                                                >
                                                    {formatNumber(goal)}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    
                                    {/* Main Tapper Hub */}
                                    <button 
                                        onClick={handleDhikrTap}
                                        className="relative w-28 h-28 rounded-full bg-gradient-to-br from-white/[0.03] to-white/[0.01] hover:from-white/[0.06] border border-[var(--card-border)] shadow-inner flex flex-col items-center justify-center active:scale-95 transition-all overflow-hidden cursor-pointer outline-none group/tap"
                                    >
                                        <div className="absolute inset-0 bg-radial from-amber-500/5 to-transparent opacity-0 group-hover/tap:opacity-100 transition-opacity" />
                                        
                                        {/* Circular progress bar SVG inside counter */}
                                        <svg className="absolute inset-0 w-full h-full transform -rotate-90 pointer-events-none">
                                            <circle 
                                                cx="56" cy="56" r="50" 
                                                fill="transparent" 
                                                stroke="rgba(255,255,255,0.02)" 
                                                strokeWidth="2.5" 
                                            />
                                            <motion.circle 
                                                cx="56" cy="56" r="50" 
                                                fill="transparent" 
                                                stroke="var(--theme-accent)" 
                                                strokeWidth="3" 
                                                strokeDasharray="314"
                                                animate={{ strokeDashoffset: Math.max(314 - (314 * (dhikrCount / dhikrGoal)), 0) }}
                                                transition={{ duration: 0.1 }}
                                                strokeLinecap="round"
                                            />
                                        </svg>
                                        
                                        {/* Dynamic Ripples on tap */}
                                        <AnimatePresence>
                                            {ripples.map(r => (
                                                <motion.span 
                                                    key={r.id}
                                                    initial={{ scale: 0.1, opacity: 1 }}
                                                    animate={{ scale: 2, opacity: 0 }}
                                                    exit={{ opacity: 0 }}
                                                    transition={{ duration: 0.75, ease: "easeOut" }}
                                                    style={{ 
                                                        position: "absolute", 
                                                        left: r.x - 10, 
                                                        top: r.y - 10, 
                                                        width: 20, 
                                                        height: 20, 
                                                    }}
                                                    className="rounded-full bg-amber-400/20 shadow-[0_0_15px_rgba(245,158,11,0.3)] pointer-events-none"
                                                />
                                            ))}
                                        </AnimatePresence>
                                        
                                        <span className="text-2xl font-black font-mono text-[var(--card-text)] leading-none z-10 shadow-sm">{formatNumber(dhikrCount)}</span>
                                        <span className="text-[7px] font-black tracking-widest text-[#fff]/30 uppercase mt-1 z-10">ردّد الاسم</span>
                                    </button>
                                </div>

                                {/* Bottom primary actions panel */}
                                <div className="grid grid-cols-2 gap-2.5 w-full">
                                    <button 
                                        onClick={(e) => playAudio(selectedName.arabic, e)}
                                        className={`py-3.5 rounded-2xl flex items-center justify-center gap-2 font-bold text-xs border transition-all ${isSpeaking ? 'bg-amber-500 border-amber-500 text-black shadow-lg shadow-amber-500/25' : 'bg-[var(--card-bg)] border-[var(--card-border)] text-[var(--card-text-muted)] hover:bg-gray-50 dark:hover:bg-zinc-800'}`}
                                    >
                                        {isSpeaking ? <Pause size={14} className="animate-pulse" /> : <Volume2 size={14} />}
                                        {isSpeaking ? 'جارِ النطق الروحاني' : 'استماع للتلاوة'}
                                    </button>
                                    
                                    <button 
                                        onClick={() => handleShare(selectedName)}
                                        className="py-3.5 rounded-2xl flex items-center justify-center gap-2 font-bold text-xs bg-[var(--card-bg)] border border-[var(--card-border)] text-[var(--card-text-muted)] hover:bg-gray-50 dark:hover:bg-zinc-800"
                                    >
                                        <Share2 size={14} />
                                        مشاركة الاسم
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AsmaulHusnaTab;
