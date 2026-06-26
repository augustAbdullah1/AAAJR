import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft, BookOpen, Heart, Info, Star, ShieldCheck, CheckCircle2, Sparkles, Quote, Check, Search, Share2, Copy, Flame, Calendar, Award, X } from 'lucide-react';
import BackButton from '../ui/BackButton';
import { SUNNAHS, SUNNAH_CATEGORIES, Sunnah } from '../../constants/sunnahData';
import useLocalStorage from '../../hooks/useLocalStorage';
import confetti from 'canvas-confetti';
import { toArabicNumerals, useNumberFormatter } from '../../translations';
import { logActivity } from '../../services/activityService';
import { FinderSearch } from '../ui/FinderSearch';
import type { Profile, Settings } from '../../types';

interface SunnahGuideTabProps {
    onBack: () => void;
    settings: Settings;
    profile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
}

const SunnahGuideTab: React.FC<SunnahGuideTabProps> = ({ onBack, settings, profile, setProfile }) => {
    const formatNumber = useNumberFormatter(settings);
    const [activeCategory, setActiveCategory] = useState('all');
    const [selectedSunnah, setSelectedSunnah] = useState<Sunnah | null>(null);
    const [practicedSunnahs, setPracticedSunnahs] = useLocalStorage<string[]>('practiced_sunnahs', []);
    const [searchQuery, setSearchQuery] = useState('');
    const [toast, setToast] = useState<string | null>(null);

    const showToast = (message: string) => {
        setToast(message);
        setTimeout(() => setToast(null), 3500);
    };

    // Daily Sunnah Challenge State
    const dailySunnah = useMemo(() => {
        const now = new Date();
        const start = new Date(now.getFullYear(), 0, 0);
        const diff = now.getTime() - start.getTime();
        const oneDay = 1000 * 60 * 60 * 24;
        const dayOfYear = Math.floor(diff / oneDay);
        const index = dayOfYear % SUNNAHS.length;
        return SUNNAHS[index];
    }, []);

    const handleMarkPracticed = (e?: React.MouseEvent, sunnahId?: string) => {
        if (e) e.stopPropagation();
        const idToMark = sunnahId || selectedSunnah?.id;
        if (!idToMark) return;

        const sunnah = SUNNAHS.find(s => s.id === idToMark);
        const isAlreadyPracticed = practicedSunnahs.includes(idToMark);

        if (!isAlreadyPracticed) {
            setPracticedSunnahs(prev => [...prev, idToMark]);
            confetti({
                particleCount: 80,
                spread: 60,
                origin: { y: 0.8 },
                colors: ['#10b981', '#fbbf24', '#ffffff']
            });

            showToast('تقبل الله منك! تم تسجيل إحياء هذه السنة وإضافتها لسجل أعمالك 🌱💫');

            if (sunnah) {
                logActivity(profile, setProfile, {
                    type: 'achievement',
                    target: sunnah.title,
                    value: 1,
                    detail: `أحيى سنة: ${sunnah.title}`
                });
            }
        } else {
            setPracticedSunnahs(prev => prev.filter(id => id !== idToMark));
            showToast('تم إزالة علامة الإحياء للسنة النبوية.');
            
            if (sunnah) {
                logActivity(profile, setProfile, {
                    type: 'achievement',
                    target: sunnah.title,
                    value: -1,
                    detail: `تراجع عن إحياء سنة: ${sunnah.title}`
                });
            }
        }
    };

    const handleCopyHadith = (text: string, title: string) => {
        const textToCopy = `✨ سنة نبوية مهجورة: [ ${title} ] ✨\n\nالحديث الشريف:\n"${text}"\n\nتطبيق آجر 💚`;
        navigator.clipboard.writeText(textToCopy);
        showToast('تم نسخ الحديث الشريف إلى الحافظة بنجاح! جاهز للمشاركة والنشر 📋✨');
    };

    const handleShareSunnah = async (sunnah: Sunnah) => {
        const text = `💚 إحياء السنن النبوية المتروكة 💚\n\nالسنة الشريفة: ${sunnah.title}\nالحديث المروي: "${sunnah.hadith}"\n\nطريقة التطبيق العملي:\n${sunnah.method}\n\nفضلها وثمرتها الإيمانية:\n${sunnah.virtue}\n\nتطبيق آجر - رفيقك المؤمن 🤍`;
        if (navigator.share) {
            try {
                await navigator.share({
                    title: `سنة: ${sunnah.title}`,
                    text: text,
                });
            } catch (err) {
                console.log('Error sharing', err);
            }
        } else {
            navigator.clipboard.writeText(text);
            showToast('تم نسخ تفاصيل السنة الشريفة! شاركها الآن مع أحبابك واكسب أجرهم 📋💚');
        }
    };

    const filteredSunnahs = useMemo(() => {
        let result = SUNNAHS;
        if (activeCategory !== 'all') {
            result = result.filter(s => s.category === activeCategory);
        }
        if (searchQuery) {
            result = result.filter(s => 
                s.title.includes(searchQuery) ||
                s.hadith.includes(searchQuery) ||
                s.method.includes(searchQuery) ||
                s.virtue.includes(searchQuery)
            );
        }
        return result;
    }, [activeCategory, searchQuery]);

    const getCategoryIcon = (catId: string) => {
        return SUNNAH_CATEGORIES.find(c => c.id === catId)?.icon || '✨';
    };

    const isDailyChallengeCompleted = practicedSunnahs.includes(dailySunnah.id);

    return (
        <div className="flex flex-col h-full overflow-y-auto custom-scroll w-full bg-transparent relative overflow-hidden rtl font-sans pb-32">
            <BackButton onClick={selectedSunnah ? () => setSelectedSunnah(null) : onBack} />
            
            {/* Elegant Islamic Geometric background pattern overlay */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] opacity-[0.015] mix-blend-overlay" />
                <div className="absolute top-10 left-5 w-[70vw] h-[70vw] bg-emerald-500/3 rounded-full blur-[130px] pointer-events-none" />
                <div className="absolute bottom-10 right-5 w-[70vw] h-[70vw] bg-amber-500/2 rounded-full blur-[130px] pointer-events-none" />
            </div>

            <AnimatePresence mode="wait">
                {selectedSunnah ? (
                    <motion.div
                        key="sunnah-detail"
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -15 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 180 }}
                        className="absolute inset-0 z-40 bg-transparent flex flex-col h-full overflow-y-auto custom-scroll px-4 md:px-6 pt-20"
                    >
                        <div className="flex flex-col gap-5 w-full max-w-[500px] mx-auto pb-12">
                            
                            {/* Navigation Header */}
                            <div className="flex items-center justify-between w-full pb-1">
                                <motion.button 
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => setSelectedSunnah(null)}
                                    className="px-3.5 py-2 rounded-2xl bg-white/70 dark:bg-zinc-900/70 backdrop-blur-3xl border border-[var(--card-border)] hover:bg-gray-50 dark:hover:bg-zinc-800 hover:text-gray-900 dark:hover:text-white transition-all text-[var(--card-text-muted)] text-xs flex items-center gap-1.5 cursor-pointer"
                                >
                                    <ChevronRight size={14} />
                                    <span>الموسوعة</span>
                                </motion.button>
                                
                                <div className="px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-black flex items-center gap-1.5 shadow-sm">
                                    <span className="text-sm">{getCategoryIcon(selectedSunnah.category)}</span>
                                    <span>{SUNNAH_CATEGORIES.find(c => c.id === selectedSunnah.category)?.name}</span>
                                </div>
                            </div>

                            {/* Main Title Badge */}
                            <div className="text-right py-1">
                                <span className="text-[10px] uppercase tracking-widest font-black text-emerald-400/80 mb-2 block">إحياء السنن والآداب</span>
                                <h1 className="text-3xl font-black text-[var(--card-text)] font-amiri leading-tight">
                                    {selectedSunnah.title}
                                </h1>
                                <div className="w-16 h-1 bg-gradient-to-l from-emerald-500 to-transparent rounded-full mt-3" />
                            </div>

                            {/* Hadith Block - Beautifully Framed Quote */}
                            <div className="rounded-3xl bg-gradient-to-b from-white/[0.02] to-transparent border border-[var(--card-border)] p-6 relative overflow-hidden shadow-xl">
                                <span className="absolute top-4 left-4 text-emerald-500/10">
                                    <Quote size={80} className="rotate-180" />
                                </span>
                                
                                <div className="text-right relative z-10 flex flex-col">
                                    <span className="text-[9px] font-black text-emerald-400/50 uppercase tracking-widest block mb-4">الحديث والمرويات النبوية</span>
                                    <p className="text-xl md:text-2xl font-bold font-amiri text-[var(--card-text)] leading-loose pb-6 text-justify">
                                        "{selectedSunnah.hadith}"
                                    </p>
                                    <div className="flex justify-between items-center border-t border-[var(--card-border)] pt-4">
                                        <span className="text-xs text-[var(--card-text-muted)] font-bold font-amiri">المصدر: {selectedSunnah.narrator}</span>
                                        <div className="flex gap-2">
                                            <motion.button 
                                                whileTap={{ scale: 0.9 }}
                                                onClick={() => handleCopyHadith(selectedSunnah.hadith, selectedSunnah.title)}
                                                className="w-9 h-9 rounded-xl bg-white/70 dark:bg-zinc-900/70 backdrop-blur-3xl hover:bg-gray-50 dark:hover:bg-zinc-800 text-[var(--card-text-muted)] hover:text-gray-900 dark:hover:text-white flex items-center justify-center transition-colors border border-[var(--card-border)] cursor-pointer"
                                                title="نسخ الحديث"
                                            >
                                                <Copy size={13} />
                                            </motion.button>
                                            <motion.button 
                                                whileTap={{ scale: 0.9 }}
                                                onClick={() => handleShareSunnah(selectedSunnah)}
                                                className="w-9 h-9 rounded-xl bg-white/70 dark:bg-zinc-900/70 backdrop-blur-3xl hover:bg-gray-50 dark:hover:bg-zinc-800 text-[var(--card-text-muted)] hover:text-gray-900 dark:hover:text-white flex items-center justify-center transition-colors border border-[var(--card-border)] cursor-pointer"
                                                title="مشاركة السنة"
                                            >
                                                <Share2 size={13} />
                                            </motion.button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Practical Application */}
                            <div className="rounded-3xl bg-white/70 dark:bg-zinc-900/70 backdrop-blur-3xl border border-[var(--card-border)] p-6 text-right shadow-lg">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shadow-inner">
                                        <Info size={14} />
                                    </div>
                                    <h3 className="text-sm font-black text-[var(--card-text-muted)]">كيف تطبق هذه السنة في يومك؟</h3>
                                </div>
                                <p className="text-xs md:text-sm text-[var(--card-text-muted)] leading-relaxed font-bold">
                                    {selectedSunnah.method}
                                </p>
                            </div>

                            {/* Spiritual Virtue */}
                            <div className="rounded-3xl bg-white/70 dark:bg-zinc-900/70 backdrop-blur-3xl border border-[var(--card-border)] p-6 text-right shadow-lg">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shadow-inner">
                                        <Star size={14} />
                                    </div>
                                    <h3 className="text-sm font-black text-[var(--card-text-muted)]">فضل وثمرة تطبيق الأثر النبوي</h3>
                                </div>
                                <p className="text-xs md:text-sm text-[var(--card-text-muted)] leading-relaxed font-bold">
                                    {selectedSunnah.virtue}
                                </p>
                            </div>

                            {/* Bottom CTA Toggle Button */}
                            <motion.button
                                whileHover={{ scale: 1.01 }}
                                whileTap={{ scale: 0.99 }}
                                onClick={(e) => handleMarkPracticed(e)}
                                className={`w-full py-4.5 rounded-3xl font-bold text-xs flex items-center justify-center gap-2.5 transition-all shadow-lg cursor-pointer select-none ${
                                    practicedSunnahs.includes(selectedSunnah.id)
                                    ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shadow-[inset_0_0_20px_rgba(16,185,129,0.05)]'
                                    : 'bg-emerald-500 hover:bg-emerald-600 text-black shadow-[0_12px_24px_rgba(16,185,129,0.2)] font-black'
                                }`}
                            >
                                {practicedSunnahs.includes(selectedSunnah.id) ? (
                                    <>
                                        <CheckCircle2 size={16} className="text-emerald-400" />
                                        <span>تم إحياء هذه السنة بنجاح، يتقبل الله 🌱💫</span>
                                    </>
                                ) : (
                                    <>
                                        <Sparkles size={16} />
                                        <span>نويت وعقدت العزم على تطبيقها الآن</span>
                                    </>
                                )}
                            </motion.button>

                        </div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="sunnah-list"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex flex-col h-full overflow-y-auto custom-scroll overflow-y-auto custom-scroll px-4 md:px-6 pt-20"
                    >
                        {/* Title Section */}
                        <div className="flex items-center justify-between mb-6 max-w-[500px] mx-auto w-full">
                            <div className="text-right">
                                <h1 className="text-3xl font-black text-[var(--card-text)] font-amiri leading-none">إحياء السنن</h1>
                                <span className="text-[9px] font-black tracking-wider uppercase text-emerald-400 mt-2.5 block">السنن النبوية المهجورة والمتروكة</span>
                            </div>
                            
                            <div className="flex flex-col items-center bg-emerald-500/[0.04] border border-emerald-500/15 rounded-2xl py-2 px-3.5 shadow-inner">
                                <span className="text-[9px] font-black text-emerald-400/70 font-sans tracking-wide">سننك المحيية</span>
                                <span className="text-lg font-black text-[var(--card-text)] font-mono mt-0.5">{toArabicNumerals(practicedSunnahs.length)} / {toArabicNumerals(SUNNAHS.length)}</span>
                            </div>
                        </div>

                        {/* Top Mastery Challenge Widget Card */}
                        <motion.div 
                            initial={{ scale: 0.98, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="mb-6 rounded-3xl p-5.5 border border-amber-500/10 bg-gradient-to-l from-amber-500/[0.02] to-transparent relative overflow-hidden text-right max-w-[500px] mx-auto w-full shadow-lg"
                        >
                            <div className="absolute top-0 left-0 w-32 h-full bg-gradient-to-r from-amber-500/[0.02] to-transparent pointer-events-none" />
                            <div className="absolute top-[-30px] left-[-30px] w-24 h-24 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />

                            <div className="flex items-center gap-2 text-amber-400 mb-2 text-[10px] font-black uppercase tracking-wide">
                                <Award size={13} className="text-amber-500 animate-pulse" />
                                <span>تحدي السنة النبوية لليوم</span>
                            </div>

                            <h3 className="text-lg font-black font-amiri text-[var(--card-text)] mb-2 leading-tight">{dailySunnah.title}</h3>
                            <p className="text-xs text-[var(--card-text-muted)] font-amiri line-clamp-2 leading-relaxed mb-4.5">
                                "{dailySunnah.hadith}"
                            </p>

                            <div className="flex items-center gap-3 justify-between border-t border-[var(--card-border)] pt-4">
                                <button 
                                    onClick={() => setSelectedSunnah(dailySunnah)}
                                    className="text-[10px] font-black text-amber-450 flex items-center gap-1 hover:underline cursor-pointer"
                                >
                                    <span>تفاصيل السنة والفضل</span>
                                    <ChevronLeft size={11} />
                                </button>

                                <motion.button 
                                    whileTap={{ scale: 0.95 }}
                                    onClick={(e) => handleMarkPracticed(e, dailySunnah.id)}
                                    className={`px-4 py-2 rounded-xl text-[10px] font-black flex items-center gap-1.5 transition-all cursor-pointer ${isDailyChallengeCompleted ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' : 'bg-amber-500 hover:bg-amber-600 text-black font-black shadow-lg shadow-amber-500/10'}`}
                                >
                                    {isDailyChallengeCompleted ? <Check size={11} strokeWidth={3} /> : <CheckCircle2 size={11} />}
                                    <span>{isDailyChallengeCompleted ? 'تم إحياؤها!' : 'طبّقتها اليوم'}</span>
                                </motion.button>
                            </div>
                        </motion.div>

                        {/* Search Bar Block */}
                        <FinderSearch 
                            value={searchQuery}
                            onChange={setSearchQuery}
                            placeholder="ابحث في الموسوعة الشريفة للسنن والآداب..."
                        />

                        {/* Categories List Horizontal Menu */}
                        <div className="flex overflow-x-auto no-scrollbar gap-2.5 mb-6 max-w-[500px] mx-auto w-full px-1" dir="rtl">
                            <motion.button
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setActiveCategory('all')}
                                className={`px-5 py-3 rounded-2xl text-[11px] font-black transition-all border uppercase tracking-wider cursor-pointer whitespace-nowrap shrink-0 ${activeCategory === 'all' ? 'bg-emerald-500 text-white border-emerald-500 shadow-[0_4px_15px_rgba(16,185,129,0.3)]' : 'bg-[var(--card-bg)] border-[var(--card-border)] text-[var(--card-text-muted)] shadow-sm'}`}
                            >
                                كافة السنن ({toArabicNumerals(SUNNAHS.length)})
                            </motion.button>
                            {SUNNAH_CATEGORIES.map(category => {
                                const countInCat = SUNNAHS.filter(s => s.category === category.id).length;
                                return (
                                    <motion.button
                                        key={category.id}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => {
                                            setActiveCategory(category.id);
                                            logActivity(profile, setProfile, {
                                                type: 'action',
                                                target: 'فلتر السنن',
                                                detail: `عرض سنن قسم: ${category.name}`
                                            });
                                        }}
                                        className={`px-5 py-3 rounded-2xl text-[11px] font-black transition-all flex items-center gap-2 border cursor-pointer whitespace-nowrap shrink-0 ${
                                            activeCategory === category.id 
                                                ? 'bg-emerald-50/80 dark:bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 shadow-sm' 
                                                : 'bg-[var(--card-bg)] border-[var(--card-border)] text-[var(--card-text-muted)] shadow-sm hover:bg-gray-50 dark:hover:bg-zinc-800'
                                        }`}
                                    >
                                        <span className="text-sm">{category.icon}</span>
                                        <span>{category.name}</span>
                                        <span className="text-[10px] opacity-50 font-mono pr-1">({toArabicNumerals(countInCat)})</span>
                                    </motion.button>
                                );
                            })}
                        </div>

                        {/* List items representation */}
                        <div className="flex flex-col gap-4 max-w-[500px] mx-auto w-full">
                            <AnimatePresence mode="popLayout">
                                {filteredSunnahs.map((sunnah, index) => {
                                    const isPracticed = practicedSunnahs.includes(sunnah.id);
                                    return (
                                        <motion.div
                                            key={sunnah.id}
                                            layout
                                            initial={{ opacity: 0, scale: 0.95, y: 15 }}
                                            animate={{ opacity: 1, scale: 1, y: 0 }}
                                            transition={{ delay: index > 10 ? 0 : index * 0.04, type: "spring", stiffness: 200, damping: 20 }}
                                            onClick={() => {
                                                setSelectedSunnah(sunnah);
                                                logActivity(profile, setProfile, {
                                                    type: 'navigate',
                                                    target: 'دليل السنن',
                                                    detail: `عرض تفاصيل سنة: ${sunnah.title}`
                                                });
                                            }}
                                            className={`p-4 rounded-[28px] border text-right cursor-pointer transition-all duration-300 flex items-center gap-4 group relative overflow-hidden active:scale-[0.98] ${isPracticed ? 'bg-emerald-50/50 dark:bg-emerald-500/5 border-emerald-500/30 shadow-[0_4px_24px_rgba(16,185,129,0.06)]' : 'bg-[var(--card-bg)] border-[var(--card-border)] hover:shadow-md'}`}
                                        >
                                            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent pointer-events-none" />
                                            
                                            {/* Category visual and status layout */}
                                            <div className={`w-14 h-14 shrink-0 rounded-2xl flex items-center justify-center text-2xl border transition-all duration-300 ${isPracticed ? 'bg-emerald-100 dark:bg-emerald-500/20 border-emerald-200 dark:border-emerald-500/30' : 'bg-[var(--card-bg)]/80 hover:bg-[var(--card-bg)] border-gray-100 dark:border-zinc-700 shadow-sm'}`}>
                                                {getCategoryIcon(sunnah.category)}
                                            </div>

                                            {/* Text Block content */}
                                            <div className="flex-1 min-w-0 pr-1 flex flex-col justify-center">
                                                <div className="flex items-center justify-between gap-2 mb-1.5">
                                                    <h3 className="font-black font-amiri text-lg text-[var(--card-text)] group-hover:text-emerald-500 dark:group-hover:text-emerald-400 transition-colors truncate">{sunnah.title}</h3>
                                                    {isPracticed && (
                                                        <span className="text-[9px] shrink-0 font-black text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-500/20 border border-emerald-200 dark:border-emerald-500/30 px-2 py-0.5 rounded-full uppercase tracking-wider font-sans shadow-sm">محيية</span>
                                                    )}
                                                </div>
                                                <p className="text-xs text-[var(--card-text-muted)] font-amiri line-clamp-1 leading-snug truncate pr-0.5 transition-colors">
                                                    "{sunnah.hadith}"
                                                </p>
                                            </div>

                                            {/* Swipe actionable state trigger */}
                                            <motion.button 
                                                whileTap={{ scale: 0.8 }}
                                                onClick={(e) => handleMarkPracticed(e, sunnah.id)}
                                                className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all cursor-pointer outline-none shadow-sm ${isPracticed ? 'bg-emerald-500 border-emerald-500 text-white shadow-[0_4px_12px_rgba(16,185,129,0.3)]' : 'bg-white dark:bg-zinc-800 border-gray-200 dark:border-zinc-700 text-gray-400 hover:text-emerald-400 hover:border-emerald-400'}`}
                                            >
                                                <Check size={18} className={isPracticed ? 'stroke-[3.5]' : 'stroke-[2.5]'} />
                                            </motion.button>
                                        </motion.div>
                                    );
                                })}
                            </AnimatePresence>
                            
                            {filteredSunnahs.length === 0 && (
                                <motion.div 
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="py-16 text-center border border-[var(--card-border)] bg-white/70 dark:bg-zinc-900/70 backdrop-blur-3xl rounded-3xl p-6 shadow-snug"
                                >
                                    <BookOpen className="w-9 h-9 text-[var(--card-text-muted)] mx-auto mb-3.5 animate-pulse" />
                                    <p className="text-xs font-black text-[var(--card-text-muted)]">لا توجد سنن نبوية مطابقة لبحثك</p>
                                    <p className="text-[10px] text-[var(--card-text-muted)] mt-1 font-sans">جرّب البحث بكلمة مفتاحية مختلفة للموسوعة الشريفة</p>
                                </motion.div>
                            )}
                        </div>

                    </motion.div>
                )}
            </AnimatePresence>

            {/* Custom Interactive Float Toast Component */}
            <AnimatePresence>
                {toast && (
                    <motion.div
                        initial={{ opacity: 0, y: 30, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 15, scale: 0.95 }}
                        className="fixed bottom-24 inset-x-0 mx-auto z-50 bg-[#0c111d]/95  border border-emerald-500/15 p-3.5 px-4.5 rounded-2xl flex items-center gap-3 shadow-[0_20px_50px_rgba(0,0,0,0.6),0_0_20px_rgba(16,185,129,0.05)] w-[88%] max-w-[420px] ring-1 ring-emerald-500/10 text-right justify-start"
                        dir="rtl"
                    >
                        <div className="w-7 h-7 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                            <CheckCircle2 size={15} />
                        </div>
                        <span className="text-[10px] font-black text-[var(--card-text-muted)] leading-normal font-sans">
                            {toast}
                        </span>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default SunnahGuideTab;
