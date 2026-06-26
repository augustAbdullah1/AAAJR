import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UnifiedHeader } from '../ui/UnifiedHeader';
import { 
    Search, Heart, Copy, Share2, ChevronLeft, Sparkles, 
    BookOpen, Sun, Moon, Shield, Star, Play, Pause, 
    RotateCcw, Trophy, Target, Volume2, ShieldCheck, Gem, Compass, Sparkle, Plus, Trash2, Edit2, Check, CheckCircle2, X
} from 'lucide-react';
import { FinderSearch } from '../ui/FinderSearch';
import { toPng } from 'html-to-image';
import confetti from 'canvas-confetti';
import { useTranslation, useNumberFormatter } from '../../translations';
import { DUAS_DATA } from '../../constants/duasData';
import type { Dua, DuaCategory, Profile, Settings } from '../../types';
import DhikrStack from '../ui/DhikrStack';
import DuaCardImage from '../ui/DuaCardImage';
import useLocalStorage from '../../hooks/useLocalStorage';
import BackButton from '../ui/BackButton';
import { logActivity } from '../../services/activityService';

interface DuaTabProps {
    setIsTabBarVisible: (visible: boolean) => void;
    targetCategory?: number | null;
    onClearTarget?: () => void;
    initialMainCategory?: 'azkar' | 'duas' | 'sunnahs' | 'virtues' | 'ruqyah';
    settings: Settings;
    setSettings: React.Dispatch<React.SetStateAction<Settings>>;
    profile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
}

const CATEGORY_STYLES: Record<number, { gradient: string, glow: string, icon: any, accent: string, text: string }> = {
    1: { gradient: "from-amber-600/35 via-amber-900/10 to-transparent", glow: "rgba(245,158,11,0.25)", icon: Sun, accent: "text-amber-400", text: "text-amber-100" }, // Morning
    2: { gradient: "from-indigo-600/35 via-purple-900/10 to-transparent", glow: "rgba(99,102,241,0.25)", icon: Moon, accent: "text-indigo-400", text: "text-indigo-100" }, // Evening
    3: { gradient: "from-sky-600/35 via-blue-900/10 to-transparent", glow: "rgba(14,165,233,0.25)", icon: BookOpen, accent: "text-sky-400", text: "text-sky-100" }, // Quranic
    4: { gradient: "from-emerald-600/35 via-teal-900/10 to-transparent", glow: "rgba(16,185,129,0.25)", icon: Shield, accent: "text-emerald-400", text: "text-emerald-100" }, // Ruqyah
    5: { gradient: "from-yellow-500/30 via-yellow-800/10 to-transparent", glow: "rgba(252,211,77,0.25)", icon: Star, accent: "text-yellow-400", text: "text-yellow-105" }, // Virtues
    6: { gradient: "from-rose-500/35 via-pink-900/10 to-transparent", glow: "rgba(251,113,133,0.25)", icon: Sparkles, accent: "text-rose-400", text: "text-rose-100" }, // Sunnahs
    7: { gradient: "from-fuchsia-500/35 via-purple-900/10 to-transparent", glow: "rgba(192,38,211,0.25)", icon: Heart, accent: "text-fuchsia-400", text: "text-fuchsia-100" }, // Prophetic
    8: { gradient: "from-cyan-500/35 via-blue-900/10 to-transparent", glow: "rgba(34,211,238,0.25)", icon: Star, accent: "text-cyan-400", text: "text-cyan-105" }, // Prayer
};

const SectionHeader: React.FC<{ title: string, subtitle?: string }> = ({ title, subtitle }) => (
    <div className="flex flex-col gap-2 mb-8 px-2 text-right">
        <h2 className="text-3xl font-black text-[var(--card-text)] font-amiri tracking-tight drop-shadow-sm">{title}</h2>
        {subtitle && <p className="text-[9px] text-[var(--theme-accent)]/85 font-black tracking-[0.3em] uppercase opacity-60 font-sans">{subtitle}</p>}
    </div>
);

const ModernCategoryCard: React.FC<{ 
    category: DuaCategory, 
    index: number, 
    onClick: () => void,
    isLarge?: boolean,
    profile: Profile,
    setProfile: React.Dispatch<React.SetStateAction<Profile>>,
    formatNumber: (n: string | number) => string
}> = ({ category, index, onClick, isLarge, profile, setProfile, formatNumber }) => {
    const style = CATEGORY_STYLES[category.ID] || CATEGORY_STYLES[1];
    const Icon = style.icon;

    return (
        <motion.button
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(index * 0.04, 0.4), type: "spring", stiffness: 120, damping: 14 }}
            whileHover={{ y: -6, scale: 1.01 }}
            onClick={() => {
                onClick();
                logActivity(profile, setProfile, {
                    type: 'dua',
                    target: category.TITLE,
                    detail: `فتح قسم: ${category.TITLE}`
                });
            }}
            className={`group relative overflow-hidden border border-white/30 dark:border-white/[0.08] bg-white/10 dark:bg-black/25 backdrop-blur-[35px] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.3),_inset_0_4px_12px_rgba(255,255,255,0.15)] rounded-[2rem] transition-all duration-300 active:scale-[0.97] text-right w-full flex flex-col hover:border-white/40 ${isLarge ? 'aspect-[1.5] p-8 justify-between col-span-2' : 'aspect-square p-6 justify-between'}`}
        >
            {/* Highly-realistic Liquid Glass frosted specular reflections */}
            <div className="absolute top-1 left-6 right-6 h-[25%] bg-gradient-to-b from-white/15 to-transparent rounded-full opacity-50 pointer-events-none -z-10 blur-[1px]" />
            <div className="absolute inset-2 border-t border-l border-white/20 rounded-[1.8rem] opacity-35 pointer-events-none blur-[0.5px] -z-10" />

            {/* Shimmer Ambient Glow background */}
            <div className={`absolute inset-0 bg-gradient-to-br ${style.gradient} opacity-15 group-hover:opacity-35 transition-opacity duration-500`} />
            
            {/* Rub el Hizb 8-Point Star Geometric Vector in Background */}
            <div className="absolute left-[-15%] bottom-[-15%] opacity-[0.03] group-hover:opacity-[0.07] transition-all duration-[8s] group-hover:rotate-180 pointer-events-none w-44 h-44 text-[var(--theme-accent)] select-none">
                <svg viewBox="0 0 100 100" fill="currentColor">
                    <path d="M 50,0 L 64,14 L 85,15 L 86,36 L 100,50 L 86,64 L 85,85 L 64,86 L 50,100 L 36,86 L 15,85 L 14,64 L 0,50 L 14,36 L 15,15 L 36,14 Z" />
                </svg>
            </div>

            <div className="relative z-10 flex justify-between items-start w-full">
                <div className="relative">
                    <div className="w-12 h-12 rounded-2xl bg-white/10 dark:bg-black/30 backdrop-blur-xl border border-white/20 dark:border-white/5 flex items-center justify-center text-[var(--card-text-muted)] transition-all duration-500 group-hover:bg-[var(--theme-accent)]/10 group-hover:border-[var(--theme-accent)]/30">
                        <Icon className={`w-6 h-6 ${style.accent}`} strokeWidth={2.5} />
                    </div>
                </div>
                
                <div className="bg-white/10 dark:bg-black/30 backdrop-blur-xl px-3.5 py-1.5 rounded-full border border-white/20 dark:border-white/5 flex items-center gap-1.5 shadow-md">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-[10px] font-black font-mono text-[var(--theme-accent)] tracking-wider">{formatNumber(category.duas.length)} ذِكراً</span>
                </div>
            </div>

            <div className="relative z-10 mt-auto text-right w-full pt-4">
                <h3 className={`font-black text-[var(--card-text)] font-amiri leading-tight ${isLarge ? 'text-4.5xl mb-2' : 'text-xl'}`}>
                    {category.TITLE}
                </h3>
                {isLarge ? (
                    <p className="text-[var(--card-text-muted)] text-[10.5px] font-bold leading-relaxed max-w-[85%] line-clamp-2">
                        باقة روحية من الأذكار والرقية الشرعية مأثورة ومطهرة من الكتاب والسنّة المباركة لحفظ النفس وجلب السكينة والبركات بمظهر ملكي بهي.
                    </p>
                ) : (
                    <span className="text-[8px] font-black text-[var(--theme-accent)]/45 tracking-widest uppercase block mt-1">حصن نفسك • {category.TITLE.split(' ')[0]} ✦</span>
                )}
            </div>
            
            <div className="absolute left-4 bottom-4 w-9 h-9 rounded-full bg-[var(--theme-accent)] text-black flex items-center justify-center translate-x-12 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300 shadow-md">
                <ChevronLeft className="w-4 h-4 stroke-[3]" />
            </div>
        </motion.button>
    );
};

export interface PersonalDua {
    id: string;
    text: string;
    title: string;
    timestamp: number;
}

const DuaTab: React.FC<DuaTabProps> = ({ setIsTabBarVisible, targetCategory, onClearTarget, settings, setSettings, profile, setProfile }) => {
    const formatNumber = useNumberFormatter(settings);
    const [selectedCategory, setSelectedCategory] = useState<DuaCategory | null>(null);
    const [favorites, setFavorites] = useLocalStorage<number[]>('duaFavorites', []);
    const [showFavorites, setShowFavorites] = useState(false);
    const [isStackView, setIsStackView] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [isSharing, setIsSharing] = useState(false);
    const [shareTarget, setShareTarget] = useState<{ text: string, category: string } | null>(null);
    const [isPlaying, setIsPlaying] = useState<number | null>(null);
    const [isPlayPersonal, setIsPlayPersonal] = useState<string | null>(null);
    const [toastMessage, setToastMessage] = useState<string | null>(null);
    const [activeFilter, setActiveFilter] = useState<'all' | 'azkar' | 'duas' | 'ruqyah' | 'journal'>('all');
    const [duaClickCounts, setDuaClickCounts] = useState<Record<number, number>>({});
    
    // Personal Dua Journal States (Imperial Empire feature additions!)
    const [personalDuas, setPersonalDuas] = useLocalStorage<PersonalDua[]>('personalDuasJournal', [
        { id: '1', title: 'دعاء وتيسير السعي', text: 'اللَّهُمَّ لا سَهْلَ إِلاَّ ما جَعَلْتَهُ سَهْلاً، وأنْتَ تَجْعَلُ الحَزْنَ إذَا شِئْتَ سَهْلاً.', timestamp: Date.now() },
        { id: '2', title: 'مناجاة الطمأنينة والهدد', text: 'اللَّهُمَّ يَا مُنزلَ السَّحاب مُجريَ الكِتابِ هازمَ الأحزاب، اهْدِ قَلْبِي ونوِّر دَرْبي وبَارِكْ ذَاتِي وعَقْلي.', timestamp: Date.now() - 3600000 },
    ]);
    const [isJournalFormOpen, setIsJournalFormOpen] = useState(false);
    const [journalTitleInput, setJournalTitleInput] = useState('');
    const [journalTextInput, setJournalTextInput] = useState('');

    const showToast = (message: string) => {
        setToastMessage(message);
        setTimeout(() => setToastMessage(null), 2500);
    };

    useEffect(() => {
        setIsTabBarVisible(!isStackView);
    }, [isStackView, setIsTabBarVisible]);

    useEffect(() => {
        if (targetCategory) {
            const cat = DUAS_DATA.find(c => c.ID === targetCategory);
            if (cat) {
                setSelectedCategory(cat);
                onClearTarget?.();
            }
        }
    }, [targetCategory, onClearTarget]);

    const handleStackComplete = () => {
        setIsStackView(false);
        setIsTabBarVisible(true);
        confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.75 },
            colors: ['var(--theme-accent)', '#eab308', '#10b981', '#34d399', '#ffffff']
        });

        if (selectedCategory) {
            logActivity(profile, setProfile, {
                type: 'dua',
                target: selectedCategory.TITLE,
                value: selectedCategory.duas.length,
                detail: `أتم قراءة أذكار: ${selectedCategory.TITLE}`
            });
        }
    };

    const handleBackToCategories = () => {
        setSelectedCategory(null);
        setIsStackView(false);
        setIsTabBarVisible(true);
    };

    const toggleFavorite = (id: number, duaName: string) => {
        setFavorites(prev => {
            const isFav = prev.includes(id);
            const next = isFav ? prev.filter(f => f !== id) : [...prev, id];
            logActivity(profile, setProfile, {
                type: 'dua',
                target: duaName.substring(0, 30),
                detail: isFav ? `أزال من المفضلة` : `أضاف للمفضلة`
            });
            return next;
        });
        showToast(favorites.includes(id) ? 'تمت الإزالة من المفضلة الإيمانية' : 'تمت الإضافة المفضلة المضيئة');
    };

    const handleShareImage = async (text: string, category: string) => {
        setShareTarget({ text, category });
        setIsSharing(true);
        setTimeout(async () => {
            const element = document.getElementById('dua-share-card');
            if (element) {
                try {
                    const dataUrl = await toPng(element, { quality: 0.98, pixelRatio: 2.5 });
                    const link = document.createElement('a');
                    link.download = `ajar-dua-${Date.now()}.png`;
                    link.href = dataUrl;
                    link.click();
                    showToast('تم تصدير البطاقة العصرية المضيئة بنجاح');
                } catch (err) {
                    console.error('Error sharing image:', err);
                    showToast('فشل تصدير الصورة، يرجى المحاولة لاحقاً');
                } finally {
                    setIsSharing(false);
                    setShareTarget(null);
                }
            }
        }, 300);
    };

    const handlePlayAudio = async (text: string, id: number) => {
        if (isPlaying === id) {
            if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                window.speechSynthesis.cancel();
            }
            setIsPlaying(null);
            return;
        }
        
        logActivity(profile, setProfile, {
            type: 'audio',
            target: 'دعاء',
            detail: `استماع لدعاء: ${text.substring(0, 30)}...`
        });

        setIsPlaying(id);
        try {
            if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                const cleanText = text.replace(/[^\u0600-\u06FF\s]/g, '');
                const utterance = new SpeechSynthesisUtterance(cleanText || text);
                utterance.lang = 'ar-SA';
                utterance.rate = 0.85;
                utterance.onend = () => setIsPlaying(null);
                utterance.onerror = () => setIsPlaying(null);
                window.speechSynthesis.cancel();
                window.speechSynthesis.speak(utterance);
            } else {
                setIsPlaying(null);
            }
        } catch (speechErr) {
            console.error('Web Speech failed:', speechErr);
            setIsPlaying(null);
        }
    };

    const handlePlayPersonalDua = async (text: string, id: string) => {
        if (isPlayPersonal === id) {
            setIsPlayPersonal(null);
            return;
        }

        setIsPlayPersonal(id);
        try {
            if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                const cleanText = text.replace(/[^\u0600-\u06FF\s]/g, '');
                const utterance = new SpeechSynthesisUtterance(cleanText || text);
                utterance.lang = 'ar-SA';
                utterance.rate = 0.80;
                utterance.onend = () => setIsPlayPersonal(null);
                utterance.onerror = () => setIsPlayPersonal(null);
                window.speechSynthesis.cancel();
                window.speechSynthesis.speak(utterance);
            } else {
                setIsPlayPersonal(null);
            }
        } catch (speechErr) {
            console.error('Personal voice output failed:', speechErr);
            setIsPlayPersonal(null);
        }
    };

    const filteredCategories = useMemo(() => {
        let data = DUAS_DATA;
        if (activeFilter !== 'all' && activeFilter !== 'journal') {
            data = data.filter(cat => cat.category === activeFilter);
        }
        if (searchQuery) {
            data = data.map(cat => ({
                ...cat,
                duas: cat.duas.filter(dua => 
                    dua.ARABIC_TEXT.includes(searchQuery) || 
                    (dua.TRANSLATED_TEXT && dua.TRANSLATED_TEXT.includes(searchQuery))
                )
            })).filter(cat => cat.duas.length > 0 || cat.TITLE.includes(searchQuery));
        }
        if (showFavorites) {
            data = data.map(cat => ({
                ...cat,
                duas: cat.duas.filter(dua => favorites.includes(dua.ID))
            })).filter(cat => cat.duas.length > 0);
        }
        return data;
    }, [searchQuery, showFavorites, favorites, activeFilter]);

    const featuredDua = useMemo(() => {
        const cat = DUAS_DATA[Math.floor(Math.random() * DUAS_DATA.length)];
        const dua = cat.duas[Math.floor(Math.random() * cat.duas.length)];
        return { ...dua, categoryName: cat.TITLE };
    }, []);

    // Add personal Journal Dua
    const handleAddJournalDua = (e: React.FormEvent) => {
        e.preventDefault();
        if (!journalTitleInput.trim() || !journalTextInput.trim()) {
            showToast('يرجى ملء جميع الحقول المضيئة');
            return;
        }
        const newDua: PersonalDua = {
            id: Date.now().toString(),
            title: journalTitleInput.trim(),
            text: journalTextInput.trim(),
            timestamp: Date.now(),
        };
        setPersonalDuas(prev => [newDua, ...prev]);
        setJournalTitleInput('');
        setJournalTextInput('');
        setIsJournalFormOpen(false);
        if (navigator.vibrate) navigator.vibrate([10, 30, 50]);
        confetti({
            particleCount: 40,
            spread: 30,
            origin: { y: 0.8 },
            colors: ['var(--theme-accent)', '#ffffff']
        });
        showToast('طُويت مناجاتك الخاصة في مذكرتك بنجاح ✦');
    };

    const handleDeleteJournalDua = (id: string) => {
        setPersonalDuas(prev => prev.filter(pd => pd.id !== id));
        showToast('تم حذف الدعاء الخاص');
        if (navigator.vibrate) navigator.vibrate(20);
    };

    // Senior Mode layout
    if (settings.isSeniorMode) {
        if (selectedCategory) {
            const completedDuasCount = selectedCategory.duas.filter(dua => {
                const limit = dua.repeat || 1;
                return (duaClickCounts[dua.ID] || 0) >= limit;
            }).length;

            return (
                <div className="flex flex-col h-full overflow-y-auto custom-scroll  pb-44 select-none bg-transparent">
                    <header className="relative z-10 bg-[#0a0a0c]/98  border-b border-[var(--card-border)] p-5 flex items-center justify-between shadow-2xl">
                        <button 
                            onClick={handleBackToCategories}
                            className="px-5 py-3 bg-white/80 dark:bg-zinc-800/80 backdrop-blur-xl hover:bg-gray-50 dark:hover:bg-zinc-800 text-[var(--card-text)] border border-[var(--card-border)] rounded-2xl font-black text-sm active:scale-95 transition-all text-right"
                        >
                            رجوع للأقسام
                        </button>
                        <div className="flex flex-col items-center">
                            <h1 className="text-2xl font-black font-amiri text-[var(--card-text)] leading-tight">{selectedCategory.TITLE}</h1>
                            <span className="text-xs text-amber-500 font-bold mt-1">
                                أتممت {formatNumber(completedDuasCount)} من {formatNumber(selectedCategory.duas.length)}
                            </span>
                        </div>
                        <button 
                            onClick={() => {
                                if ('vibrate' in navigator) navigator.vibrate(20);
                                setIsStackView(true);
                                setIsTabBarVisible(false);
                            }}
                            className="bg-gradient-to-r from-emerald-600 to-emerald-500 text-[var(--card-text)] px-5 py-3 rounded-2xl font-black text-sm shadow-lg shadow-emerald-500/20 active:scale-95 transition-all"
                        >
                            تلاوة متتابعة 📖
                        </button>
                    </header>

                    <div className="w-full bg-white/80 dark:bg-zinc-800/80 backdrop-blur-xl h-2 sticky top-[73px] z-40">
                        <div 
                            className="bg-[var(--theme-accent)] h-full transition-all duration-500"
                            style={{ width: `${(completedDuasCount / selectedCategory.duas.length) * 100}%` }}
                        />
                    </div>

                    <div className="p-5 space-y-6">
                        {selectedCategory.duas.map((dua, i) => {
                            const currentCount = duaClickCounts[dua.ID] || 0;
                            const maxRepeat = dua.repeat || 1;
                            const isDone = currentCount >= maxRepeat;

                            return (
                                <div 
                                    key={dua.ID} 
                                    className={`relative border-2 rounded-3xl p-8 text-center space-y-6 transition-all shadow-xl overflow-hidden ${
                                        isDone 
                                        ? 'bg-emerald-950/20 border-emerald-500/30' 
                                        : 'bg-[#0f0f12] border-[var(--card-border)]'
                                    }`}
                                >
                                    <div className="text-3xl font-black font-amiri leading-normal text-[var(--card-text)]">
                                        {dua.ARABIC_TEXT}
                                    </div>
                                    
                                    <div className="flex flex-col items-center gap-3 bg-white/80 dark:bg-zinc-800/80 backdrop-blur-xl border border-[var(--card-border)] p-4 rounded-3xl">
                                        <div className="flex justify-between items-center w-full px-2 text-right">
                                            <span className="text-xs font-black text-[var(--card-text-muted)]">العدد المطلوب تكراره</span>
                                            <span className="text-xl font-bold font-mono text-[var(--theme-accent)]">
                                                {formatNumber(currentCount)} / {formatNumber(maxRepeat)}
                                            </span>
                                        </div>
                                        
                                        <button
                                            onClick={() => {
                                                if (isDone) return;
                                                const next = currentCount + 1;
                                                setDuaClickCounts(prev => ({ ...prev, [dua.ID]: next }));
                                                
                                                if (next >= maxRepeat) {
                                                    if ('vibrate' in navigator) navigator.vibrate([40, 30, 100]);
                                                    confetti({ particleCount: 30, spread: 40, origin: { y: 0.8 } });
                                                } else {
                                                    if ('vibrate' in navigator) navigator.vibrate(25);
                                                }
                                            }}
                                            disabled={isDone}
                                            className={`w-full py-5 rounded-2xl flex items-center justify-center gap-3 transition-all ${
                                                isDone 
                                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                                                : 'bg-[var(--theme-accent)] text-black font-black text-xl shadow-lg hover:bg-amber-400'
                                            }`}
                                        >
                                            <span className="font-amiri font-black text-lg">
                                                {isDone ? 'أتممت قراءة الذكر✓' : 'اضغط هنا لمتابعة الذكر'}
                                            </span>
                                        </button>
                                        
                                        {currentCount > 0 && (
                                            <button 
                                                onClick={() => setDuaClickCounts(prev => ({ ...prev, [dua.ID]: 0 }))}
                                                className="mt-2 text-rose-400 text-lg flex items-center gap-1 opacity-85"
                                            >
                                                <RotateCcw size={16} /> تصفير العداد
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            );
        }

        return (
            <div className="flex flex-col h-full overflow-y-auto custom-scroll  pb-44 select-none bg-transparent">
                {/* Unified Minimal Header */}
                <UnifiedHeader title="الأذكار والأوراد" subtitle="طمأنينة القلب" icon={<Heart className="w-5 h-5 animate-pulse" />} color="var(--theme-accent)" />

                <div className="grid grid-cols-1 gap-4 max-w-md mx-auto">
                    {DUAS_DATA.map((cat) => {
                        const style = CATEGORY_STYLES[cat.ID] || CATEGORY_STYLES[1];
                        const Icon = style.icon;
                        return (
                            <button 
                                key={cat.ID}
                                onClick={() => {
                                    if ('vibrate' in navigator) navigator.vibrate(20);
                                    setSelectedCategory(cat);
                                }}
                                className="w-full p-6 bg-gradient-to-br from-[#121215] to-[#09090b] border-2 border-[var(--card-border)] rounded-3xl flex items-center justify-between shadow-xl text-right"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-xl bg-white/80 dark:bg-zinc-800/80 backdrop-blur-xl border border-[var(--card-border)] flex items-center justify-center">
                                        <Icon className="w-6 h-6 text-[var(--theme-accent)]" />
                                    </div>
                                    <div className="flex flex-col">
                                        <h3 className="text-2xl font-black font-amiri text-[var(--card-text)] mb-1">{cat.TITLE}</h3>
                                        <span className="text-xs font-bold text-[var(--card-text-muted)]">تحتوي على {formatNumber(cat.duas.length)} أذكار</span>
                                    </div>
                                </div>
                                <ChevronLeft className="w-6 h-6 text-[var(--card-text-muted)]" />
                            </button>
                        );
                    })}
                </div>
            </div>
        );
    }

    // Normal Deluxe Imperial Layout
    return (
        <div className="flex flex-col h-full overflow-y-auto custom-scroll w-full bg-transparent relative overflow-hidden rtl text-[var(--card-text)] font-sans">
            {shareTarget && (
                <div className="fixed left-[-2000px] top-[-2000px] opacity-0 pointer-events-none">
                    <DuaCardImage id="dua-share-card" text={shareTarget.text} category={shareTarget.category} />
                </div>
            )}

            <AnimatePresence>
                {toastMessage && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, x: '-50%' }}
                        animate={{ opacity: 1, y: 0, x: '-50%' }}
                        exit={{ opacity: 0, y: 50, x: '-50%' }}
                        className="fixed bottom-24 left-1/2 z-[100] bg-gray-50/80 dark:bg-zinc-800/80 backdrop-blur-xl border border-[var(--theme-accent)]/35 text-[var(--card-text)] px-6 py-3.5 rounded-2xl font-black text-xs flex items-center gap-3 shadow-2xl "
                    >
                        <Sparkles className="w-4 h-4 text-[var(--theme-accent)] animate-spin-slow" />
                        {toastMessage}
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence mode="wait">
                {isStackView && selectedCategory ? (
                    <motion.div 
                        key="stack-view"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 z-50 bg-[var(--theme-primary)]"
                    >
                        <DhikrStack 
                            items={selectedCategory.duas} 
                            onComplete={handleStackComplete}
                            onShare={handleShareImage}
                            onTasbihAdd={(count) => setProfile(prev => ({ ...prev, totalCount: (prev.totalCount || 0) + count }))}
                        />
                    </motion.div>
                ) : selectedCategory ? (
                    <motion.div 
                        key="list-view"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="pb-32 bg-transparent"
                    >
                        <div className="relative z-10 bg-gray-50/80 dark:bg-zinc-800/80 backdrop-blur-xl  border-b border-[var(--card-border)] p-4 flex items-center justify-between">
                            <BackButton onClick={handleBackToCategories} />
                            <div className="flex flex-col items-center">
                                <h1 className="text-xl font-black font-amiri tracking-tight text-[var(--card-text)]">{selectedCategory.TITLE}</h1>
                                <p className="text-[8px] text-[var(--theme-accent)] uppercase tracking-widest font-black mt-1">{formatNumber(selectedCategory.duas.length)} ادعية</p>
                            </div>
                            <div className="w-10" />
                        </div>
                        <div className="max-w-md mx-auto p-4 space-y-6">
                            {selectedCategory.duas.map((dua, i) => (
                                <motion.div
                                    key={dua.ID}
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: Math.min(i * 0.05, 0.4) }}
                                    className="p-6 border border-white/30 dark:border-white/[0.08] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.3),_inset_0_4px_12px_rgba(255,255,255,0.15)] bg-white/10 dark:bg-black/25 backdrop-blur-[35px] rounded-[2.5rem] relative overflow-hidden group hover:border-white/40 transition-all duration-300"
                                >
                                    {/* Highly-realistic Liquid Glass frosted specular reflections */}
                                    <div className="absolute top-1 left-6 right-6 h-[25%] bg-gradient-to-b from-white/15 to-transparent rounded-full opacity-50 pointer-events-none -z-10 blur-[1px]" />
                                    <div className="absolute inset-2 border-t border-l border-white/20 rounded-[2.3rem] opacity-35 pointer-events-none blur-[0.5px] -z-10" />

                                    <div className="flex items-center justify-between mb-6 relative z-10">
                                        <div className="w-10 h-10 rounded-2xl bg-white/10 dark:bg-black/30 border border-white/20 dark:border-white/5 flex items-center justify-center text-sm font-black font-mono text-[var(--card-text-muted)] shadow-sm">
                                            {formatNumber(i + 1)}
                                        </div>
                                        <div className="flex items-center gap-2 font-sans bg-white/5 dark:bg-black/20 p-1.5 rounded-2xl border border-white/10 dark:border-white/5 shadow-sm">
                                            <button 
                                                onClick={() => toggleFavorite(dua.ID, dua.ARABIC_TEXT)}
                                                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${favorites.includes(dua.ID) ? 'text-rose-500 bg-rose-50/10 dark:bg-rose-500/20 border border-rose-500/20' : 'text-[var(--card-text-muted)] hover:text-[var(--card-text)] bg-white/10 dark:bg-black/30 border border-white/15 dark:border-white/5 shadow-sm'}`}
                                            >
                                                <Heart className="w-5 h-5" fill={favorites.includes(dua.ID) ? "currentColor" : "none"} />
                                            </button>
                                            <button 
                                                onClick={() => handlePlayAudio(dua.ARABIC_TEXT, dua.ID)}
                                                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all border shadow-sm ${isPlaying === dua.ID ? 'text-[var(--theme-accent)] bg-[var(--theme-accent)]/15 border-[var(--theme-accent)]/30' : 'bg-white/10 dark:bg-black/30 border-white/15 dark:border-white/5 text-[var(--card-text-muted)] hover:text-[var(--card-text)]'}`}
                                            >
                                                {isPlaying === dua.ID ? <Pause className="w-5 h-5 animate-pulse" /> : <Play className="w-5 h-5 ml-1" />}
                                            </button>
                                            <button 
                                                onClick={() => handleShareImage(dua.ARABIC_TEXT, selectedCategory.TITLE)}
                                                className="w-10 h-10 rounded-xl flex items-center justify-center bg-white/10 dark:bg-black/30 border border-white/15 dark:border-white/5 text-[var(--card-text-muted)] hover:text-[var(--card-text)] transition-all shadow-sm"
                                            >
                                                <Share2 className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </div>

                                    <p className="text-2.5xl md:text-3.5xl font-black text-[var(--card-text)] font-amiri leading-[1.8] text-center mb-6 px-2 select-text drop-shadow relative z-10">
                                        {dua.ARABIC_TEXT}
                                    </p>

                                    {dua.TRANSLATED_TEXT && (
                                        <div className="text-center pt-5 border-t border-white/10 dark:border-white/5 mb-2 relative z-10">
                                            <p className="text-xs font-medium text-[var(--card-text-muted)] leading-relaxed font-sans">
                                                {dua.TRANSLATED_TEXT}
                                            </p>
                                        </div>
                                    )}

                                    {/* Satisfying counters area */}
                                    {(() => {
                                        const currentCount = duaClickCounts[dua.ID] || 0;
                                        const maxRepeat = dua.repeat || 1;
                                        const isDone = currentCount >= maxRepeat;

                                        return (
                                            <div className="mt-6 relative z-10">
                                                <button
                                                    onClick={() => {
                                                        if ('vibrate' in navigator) navigator.vibrate(15);
                                                        const next = isDone ? 0 : currentCount + 1;
                                                        setDuaClickCounts(prev => ({ ...prev, [dua.ID]: next }));
                                                        if (next === maxRepeat) {
                                                            if ('vibrate' in navigator) navigator.vibrate([40, 20, 80]);
                                                            confetti({ particleCount: 40, spread: 50, origin: { y: 0.85 } });
                                                        }
                                                    }}
                                                    className={`w-full h-16 rounded-[24px] font-black text-sm transition-all flex items-center justify-between px-6 border-2 font-sans cursor-pointer active:scale-[0.98] outline-none ${
                                                        isDone 
                                                        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 shadow-[0_8px_20px_rgba(16,185,129,0.15)]' 
                                                        : 'bg-white/10 dark:bg-black/30 text-[var(--card-text)] border-white/20 dark:border-white/5 hover:border-[var(--theme-accent)]/50'
                                                    }`}
                                                >
                                                    <span className="flex items-center gap-3">
                                                        {isDone ? (
                                                            <>
                                                                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                                                                <span>اكتمل الذكر بفضل الله</span>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <div className="w-8 h-8 rounded-full bg-white/10 dark:bg-black/30 flex items-center justify-center shadow-sm">
                                                                    <Sparkle className="w-4 h-4 text-[var(--theme-accent)]" />
                                                                </div>
                                                                <span>اضغط للتسبيح</span>
                                                            </>
                                                        )}
                                                    </span>
                                                    <div className={`px-4 py-1.5 rounded-full font-mono text-base bg-white/10 dark:bg-black/40 border border-white/10 shadow-sm ${isDone ? 'text-emerald-400' : 'text-[var(--theme-accent)]'}`}>
                                                        {formatNumber(currentCount)} / {formatNumber(maxRepeat)}
                                                    </div>
                                                </button>
                                            </div>
                                        );
                                    })()}
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>
                ) : (
                    <motion.div 
                        key="categories-view"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="pb-32"
                    >
                        {/* Unified Minimal Header */}
                        <UnifiedHeader title="الأذكار والأوراد" subtitle="طمأنينة القلب" icon={<Heart className="w-5 h-5 animate-pulse" />} color="var(--theme-accent)" />

                        <div className="px-6 max-w-2xl mx-auto">
                            {/* Premium Search input */}
                            <FinderSearch 
                                value={searchQuery}
                                onChange={setSearchQuery}
                                placeholder="بحث في الكتب والأبواب والأذكار..."
                            />

                            {/* Filters row with integrated custom personal journal category */}
                            <div className="flex gap-2 mb-8 overflow-x-auto pb-2 no-scrollbar">
                                {[
                                    { id: 'all', label: 'الكل' },
                                    { id: 'azkar', label: 'الأذكار' },
                                    { id: 'duas', label: 'الأدعية' },
                                    { id: 'ruqyah', label: 'الرقية' },
                                    { id: 'journal', label: 'مذكرتي (مناجاتي)', icon: Sparkles },
                                    { id: 'favorites', label: 'المفضلة', icon: Heart }
                                ].map(filter => {
                                    const isActive = (filter.id === 'favorites' && showFavorites) || (filter.id === activeFilter && !showFavorites);
                                    return (
                                        <button 
                                            key={filter.id}
                                            onClick={() => {
                                                if (filter.id === 'favorites') {
                                                    setShowFavorites(!showFavorites);
                                                } else {
                                                    setActiveFilter(filter.id as any);
                                                    setShowFavorites(false);
                                                }
                                            }}
                                            className={`px-5 py-2.5 rounded-full text-[9px] font-black uppercase tracking-wider whitespace-nowrap transition-all border flex items-center gap-1.5 font-sans cursor-pointer ${
                                                isActive
                                                    ? 'bg-[var(--theme-accent)] text-black border-[var(--theme-accent)] shadow-lg shadow-[var(--theme-accent)]/10' 
                                                    : 'bg-white/80 dark:bg-zinc-800/80 backdrop-blur-xl text-[var(--card-text-muted)] border-[var(--card-border)] hover:border-gray-200 dark:hover:border-zinc-700'
                                            }`}
                                        >
                                            {filter.icon && <filter.icon className="w-3 h-3" />}
                                            {filter.label}
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Daily Featured Supplication Card */}
                            {!searchQuery && !showFavorites && activeFilter === 'all' && (
                                <motion.div 
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="mb-10 relative overflow-hidden rounded-3xl border border-[var(--card-border)] bg-[var(--card-bg)] shadow-[0_10px_40px_-10px_rgba(0,0,0,0.08)] p-8 text-center"
                                >
                                    <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-bl from-[var(--theme-accent)]/10 to-transparent pointer-events-none" />
                                    <h3 className="text-2xl md:text-3xl font-black font-amiri leading-relaxed mb-6 px-3 text-[var(--card-text)]">
                                        "{featuredDua.ARABIC_TEXT}"
                                    </h3>
                                    <div className="flex justify-between items-center w-full px-2 relative z-10">
                                        <span className="text-[8px] font-black text-[var(--theme-accent)] uppercase tracking-wider font-sans">الذكر اليومي المختار ✦</span>
                                        <div className="flex items-center gap-2">
                                            <button 
                                                onClick={() => handlePlayAudio(featuredDua.ARABIC_TEXT, featuredDua.ID)}
                                                className="w-8 h-8 rounded-lg bg-[var(--theme-primary)] flex items-center justify-center text-[var(--card-text-muted)] hover:text-[var(--theme-accent)] cursor-pointer transition-colors shadow-sm"
                                            >
                                                {isPlaying === featuredDua.ID ? <Pause size={12} className="animate-pulse" /> : <Play size={12} />}
                                            </button>
                                            <button 
                                                onClick={() => handleShareImage(featuredDua.ARABIC_TEXT, featuredDua.categoryName)}
                                                className="w-8 h-8 rounded-lg bg-[var(--theme-primary)] flex items-center justify-center text-[var(--card-text-muted)] hover:text-[var(--theme-accent)] cursor-pointer transition-colors shadow-sm"
                                            >
                                                <Share2 size={12} />
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {/* Personal Journal Tab Content (New fully customized feature!) */}
                            {activeFilter === 'journal' ? (
                                <div className="space-y-6 pb-20">
                                    <div className="flex justify-between items-center bg-[var(--card-bg)] p-5 rounded-3xl border border-[var(--card-border)] shadow-sm relative overflow-hidden">
                                        <div className="absolute -left-10 -top-10 w-32 h-32 bg-[var(--theme-accent)]/10 rounded-full blur-[40px] pointer-events-none" />
                                        <div className="text-right relative z-10">
                                            <h3 className="text-base font-black font-amiri text-[var(--card-text)]">مذكرتي ومناجاتي الخاصة</h3>
                                            <p className="text-[9px] text-[var(--card-text-muted)] font-semibold font-sans mt-0.5">صندوق سري لكتابة دعواتك وأمنياتك الخاصة بمظهر إلهامي</p>
                                        </div>
                                        <button 
                                            onClick={() => setIsJournalFormOpen(!isJournalFormOpen)}
                                            className="p-3 bg-[var(--theme-accent)] text-black rounded-2xl font-black text-xs flex items-center gap-1 hover:scale-105 active:scale-95 transition-all cursor-pointer relative z-10"
                                        >
                                            <Plus size={14} strokeWidth={3} />
                                            <span className="font-sans">إضافة دعاء</span>
                                        </button>
                                    </div>

                                    <AnimatePresence>
                                        {isJournalFormOpen && (
                                            <motion.form 
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                onSubmit={handleAddJournalDua}
                                                className="bg-gray-50/80 dark:bg-zinc-800/80 backdrop-blur-xl border border-[var(--card-border)] rounded-3xl p-6 space-y-4 overflow-hidden"
                                            >
                                                <div className="space-y-1">
                                                    <label className="text-[10px] font-black text-[var(--theme-accent)] tracking-wider uppercase block font-sans">عنوان الدعاء ( مثلاً: دعاء لوالديّ )</label>
                                                    <input 
                                                        type="text"
                                                        value={journalTitleInput}
                                                        onChange={e => setJournalTitleInput(e.target.value)}
                                                        placeholder="اكتب العنوان هنا..."
                                                        className="w-full h-11 bg-white/80 dark:bg-zinc-800/80 backdrop-blur-xl border border-[var(--card-border)] rounded-xl px-4 text-xs font-bold font-sans text-[var(--card-text)] focus:border-[var(--theme-accent)]/50 focus:outline-none text-right"
                                                    />
                                                </div>
                                                <div className="space-y-1">
                                                    <label className="text-[10px] font-black text-[var(--theme-accent)] tracking-wider uppercase block font-sans">صيغة المناجاة والدعاء</label>
                                                    <textarea 
                                                        rows={4}
                                                        value={journalTextInput}
                                                        onChange={e => setJournalTextInput(e.target.value)}
                                                        placeholder="اكتب دعاءك الخاص الكامن في صدرك..."
                                                        className="w-full bg-white/80 dark:bg-zinc-800/80 backdrop-blur-xl border border-[var(--card-border)] rounded-xl p-4 text-sm font-bold font-sans text-[var(--card-text)] focus:border-[var(--theme-accent)]/50 focus:outline-none text-right placeholder:text-[var(--card-text-muted)] leading-relaxed"
                                                    />
                                                </div>
                                                <div className="flex gap-2">
                                                    <button 
                                                        type="submit"
                                                        className="flex-1 py-3 bg-[var(--theme-accent)] text-black font-black text-xs font-sans rounded-xl text-center cursor-pointer"
                                                    >
                                                        حفظ الدعاء بالخزانة الروحية
                                                    </button>
                                                    <button 
                                                        type="button"
                                                        onClick={() => setIsJournalFormOpen(false)}
                                                        className="px-5 py-3 bg-white/80 dark:bg-zinc-800/80 backdrop-blur-xl hover:bg-gray-50 dark:hover:bg-zinc-800 text-[var(--card-text)] rounded-xl text-xs font-bold font-sans"
                                                    >
                                                        إلغاء
                                                    </button>
                                                </div>
                                            </motion.form>
                                        )}
                                    </AnimatePresence>

                                    <div className="space-y-4">
                                        {personalDuas.length === 0 ? (
                                            <div className="text-center py-16 bg-[var(--card-bg)]/50 p-8 rounded-3xl border border-[var(--card-border)]">
                                                <Sparkle className="w-10 h-10 text-[var(--theme-accent)]/20 mx-auto mb-3 animate-pulse" />
                                                <h3 className="text-lg font-black text-[var(--card-text-muted)] mb-1 font-amiri">صندوق المناجاة خالٍ حالياً</h3>
                                                <p className="text-[9px] text-[var(--card-text-muted)] uppercase tracking-wider font-sans">اكتب دعاءً أو نية رواد صدرك لتبقى بالقرب منك دوماً</p>
                                            </div>
                                        ) : (
                                            personalDuas.map(pd => (
                                                <div 
                                                    key={pd.id}
                                                    className="p-6 bg-gradient-to-b from-[#111317] to-[#080a0d] border border-[var(--card-border)] rounded-3xl relative overflow-hidden"
                                                >
                                                    <div className="flex justify-between items-center mb-4 pb-2 border-b border-[var(--card-border)]">
                                                        <span className="text-[10px] font-black text-[var(--theme-accent)] font-sans">{pd.title}</span>
                                                        <div className="flex items-center gap-1.5">
                                                            <button 
                                                                onClick={() => handlePlayPersonalDua(pd.text, pd.id)}
                                                                className={`w-8 h-8 rounded-xl bg-white/80 dark:bg-zinc-800/80 backdrop-blur-xl flex items-center justify-center transition-colors cursor-pointer ${isPlayPersonal === pd.id ? 'text-[var(--theme-accent)]' : 'text-[var(--card-text-muted)] hover:text-gray-900 dark:hover:text-white'}`}
                                                            >
                                                                {isPlayPersonal === pd.id ? <Pause size={12} className="animate-pulse" /> : <Play size={12} />}
                                                            </button>
                                                            <button 
                                                                onClick={() => handleDeleteJournalDua(pd.id)}
                                                                className="w-8 h-8 rounded-xl bg-white/80 dark:bg-zinc-800/80 backdrop-blur-xl flex items-center justify-center text-rose-500 hover:bg-rose-500/10 transition-all cursor-pointer"
                                                            >
                                                                <Trash2 size={12} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                    <p className="text-xl md:text-2xl font-black font-amiri text-[var(--card-text)] text-center leading-loose">
                                                        {pd.text}
                                                    </p>
                                                    <div className="text-left mt-3 text-[8px] font-mono text-[var(--card-text-muted)]">
                                                        {new Date(pd.timestamp).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' })}
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            ) : (
                                /* Main Categories Bento Grid */
                                <div className="grid grid-cols-2 gap-4 pb-20">
                                    {filteredCategories.map((category, index) => (
                                        <ModernCategoryCard 
                                            key={category.ID} 
                                            category={category} 
                                            index={index} 
                                            onClick={() => setSelectedCategory(category)}
                                            isLarge={index === 0 && !searchQuery}
                                            profile={profile}
                                            setProfile={setProfile}
                                            formatNumber={formatNumber}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default DuaTab;
