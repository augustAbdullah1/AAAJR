import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';
import { UnifiedHeader } from '../ui/UnifiedHeader';
import { RotateCcw, Vibrate, Volume2, Plus, Target, History, Sparkles, Eye, EyeOff, LayoutGrid, X, Search } from 'lucide-react';
import { useTranslation, toArabicNumerals, useNumberFormatter } from '../../translations';
import { INITIAL_DHIKR_LIST } from '../../constants';
import type { Dhikr, Settings, Profile } from '../../types';
import useLocalStorage from '../../hooks/useLocalStorage';
import Modal from '../ui/Modal';
import { logActivity } from '../../services/activityService';
import GlassSwitch from '../ui/GlassSwitch';
import { FinderSearch } from '../ui/FinderSearch';
import { BeadSliderTasbih } from '../ui/BeadSliderTasbih';

interface TasbihTabProps {
    settings: Settings;
    setSettings: React.Dispatch<React.SetStateAction<Settings>>;
    onCountChange: (count: number) => void;
    profile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
    setIsTabBarVisible: (visible: boolean) => void;
}

const TasbihTab: React.FC<TasbihTabProps> = ({ settings, setSettings, onCountChange, profile, setProfile, setIsTabBarVisible }) => {
    const t = useTranslation();
    const formatNumber = useNumberFormatter(settings);
    const [dhikrs, setDhikrs] = useLocalStorage<Dhikr[]>('custom_dhikrs_v3', INITIAL_DHIKR_LIST);
    const [selectedDhikrId, setSelectedDhikrId] = useLocalStorage<number>('selected_dhikr_id_v3', 1);
    const [counts, setCounts] = useLocalStorage<Record<number, number>>('dhikr_counts_v3', {});
    const [totalHistory, setTotalHistory] = useLocalStorage<number>('total_tasbih_history_v3', 0);
    const [hapticFeedback, setHapticFeedback] = useLocalStorage<boolean>('tasbih_haptic_v3', true);
    const [soundFeedback, setSoundFeedback] = useLocalStorage<boolean>('tasbih_sound_v3', false);
    const [isVoiceEnabled, setIsVoiceEnabled] = useLocalStorage<boolean>('tasbih_voice_feedback_v1', false);
    const [isFocusMode, setIsFocusMode] = useState(false);
    
    const [isAutoActive, setIsAutoActive] = useLocalStorage<boolean>('tasbih_auto_active_v1', false);
    const [autoSpeed, setAutoSpeed] = useLocalStorage<number>('tasbih_auto_speed_v1', 1000);
    const [beadColor, setBeadColor] = useLocalStorage<string>('tasbih_bead_color_v1', '');
    
    // New stats
    const [completionSessions, setCompletionSessions] = useLocalStorage<Record<string, number>>('dhikr_sessions_v1', {});
    
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isResetModalOpen, setIsResetModalOpen] = useState(false);
    const [isDhikrSelectOpen, setIsDhikrSelectOpen] = useState(false);
    const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
    const [isControlsOpen, setIsControlsOpen] = useState(false);
    
    // Aesthetic Search & Gift States
    const [dhikrSearchQuery, setDhikrSearchQuery] = useState('');
    const [celestialAuraEnabled, setCelestialAuraEnabled] = useLocalStorage<boolean>('celestial_aura_gift_v2', true);
    const [ripples, setRipples] = useState<{ id: number }[]>([]);
    
    const [newName, setNewName] = useState('');
    const [newArabic, setNewArabic] = useState('');
    const [newGoal, setNewGoal] = useState('100');
    
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const beadControls = useAnimation();
    
    const selectedDhikr = useMemo(() => dhikrs.find(d => d.id === selectedDhikrId) || dhikrs[0], [dhikrs, selectedDhikrId]);
    const goal = selectedDhikr.goal || 100;
    const [localCount, setLocalCount] = useState(counts[selectedDhikrId] || 0);
    const countRef = useRef(localCount);
    const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    
    useEffect(() => {
        const newCount = counts[selectedDhikrId] || 0;
        setLocalCount(newCount);
        countRef.current = newCount;
    }, [selectedDhikrId, counts]);
    
    useEffect(() => {
        audioRef.current = new Audio('https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3');
        audioRef.current.volume = 0.2;
    }, []);
    
    const progress = Math.min((localCount / goal) * 100, 100);
    
    useEffect(() => {
        setIsTabBarVisible(!isFocusMode);
    }, [isFocusMode, setIsTabBarVisible]);
    
    const handleIncrement = useCallback(() => {
        const newCount = countRef.current + 1;
        countRef.current = newCount;
        setLocalCount(newCount);
        onCountChange(1);
        
        // Log manual touch
        if (!isAutoActive) {
            logActivity(profile, setProfile, {
                type: 'tasbih',
                target: selectedDhikr.arabic,
                value: 1,
                detail: `نقر على المسبحة (${selectedDhikr.arabic})`
            });
        }
        
        // Rotate beads animation
        if (settings.reducedMotion) {
            beadControls.set({ rotate: -(newCount * (360 / 33)) });
        } else {
            beadControls.start({
                rotate: -(newCount * (360 / 33)),
                transition: { type: "spring", stiffness: 300, damping: 20 }
            });
        }

        // Check for session completion (every time goal reached)
        if (newCount > 0 && newCount % goal === 0) {
            const today = new Date().toISOString().split('T')[0];
            const key = `${today}_${selectedDhikrId}`;
            setCompletionSessions(prev => ({
                ...prev,
                [key]: (prev[key] || 0) + 1
            }));

            // Log activity
            logActivity(profile, setProfile, {
                type: 'tasbih',
                target: selectedDhikr.arabic,
                value: goal,
                detail: `أتم قراءة ${goal} مرة من ${selectedDhikr.arabic}`
            });
        }
        
        if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
        saveTimeoutRef.current = setTimeout(() => {
            setCounts(prev => ({ ...prev, [selectedDhikrId]: countRef.current }));
            setTotalHistory(prev => prev + (countRef.current - (counts[selectedDhikrId] || 0)));
        }, 500);
        
        if (hapticFeedback && navigator.vibrate) {
            const isV2 = (settings.experimentalFeatures || []).includes('haptic_engine_v2');
            const intensity = settings.hapticIntensity || 1;
            const multiplier = intensity >= 65 ? 2 : (intensity <= 30 ? 0.5 : 1);
            
            if (newCount % goal === 0) {
                navigator.vibrate(isV2 ? [100 * multiplier, 30, 200 * multiplier, 30, 100 * multiplier] : [100, 50, 100, 50, 100]);
            } else if (newCount % 33 === 0) {
                navigator.vibrate(isV2 ? [50 * multiplier, 40, 50 * multiplier] : [40, 60, 40]);
            } else {
                navigator.vibrate(isV2 ? 20 * multiplier : 15);
            }
        }
        
        if (soundFeedback && audioRef.current) { 
            audioRef.current.currentTime = 0; 
            audioRef.current.play().catch(() => {}); 
        }

        if (isVoiceEnabled && 'speechSynthesis' in window) {
            try {
                const textToSpeak = newCount % goal === 0 
                    ? `أتممت ${goal}` 
                    : newCount.toString();
                const utterance = new SpeechSynthesisUtterance(textToSpeak);
                utterance.lang = 'ar-EG';
                utterance.rate = 1.35;
                window.speechSynthesis.cancel();
                window.speechSynthesis.speak(utterance);
            } catch (err) {
                console.error("Voice count reading error:", err);
            }
        }
    }, [selectedDhikrId, setCounts, setTotalHistory, onCountChange, hapticFeedback, soundFeedback, isVoiceEnabled, beadControls, goal, setCompletionSessions]);
    
    // Auto-Tasbeeh Effect
    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isAutoActive) {
            interval = setInterval(() => {
                handleIncrement();
            }, autoSpeed);
        }
        return () => clearInterval(interval);
    }, [isAutoActive, autoSpeed, handleIncrement]);
    
    const [selectedCategory, setSelectedCategory] = useState<'all' | 'morning' | 'evening' | 'prayer' | 'custom'>('all');
    
    const categories: { id: typeof selectedCategory, label: string }[] = [
        { id: 'all', label: 'الكل' },
        { id: 'morning', label: 'الصباح' },
        { id: 'evening', label: 'المساء' },
        { id: 'prayer', label: 'الصلاة' },
        { id: 'custom', label: 'نشاطاتي' },
    ];

    const filteredDhikrs = useMemo(() => {
        let baseList = dhikrs;
        if (selectedCategory === 'custom') {
            baseList = dhikrs.filter(d => d.id > 1000);
        } else if (selectedCategory !== 'all') {
            const keywords: Record<string, string[]> = {
                morning: ['صباح', 'أصبحنا'],
                evening: ['مساء', 'أمسينا'],
                prayer: ['استغفر الله', 'سبحان الله', 'الحمد لله', 'الله أكبر']
            };
            const currentKeywords = keywords[selectedCategory as string] || [];
            baseList = dhikrs.filter(d => currentKeywords.some(k => d.arabic.includes(k) || d.name.toLowerCase().includes(k)));
        }

        if (!dhikrSearchQuery.trim()) return baseList;
        const query = dhikrSearchQuery.trim().toLowerCase();
        return baseList.filter(d => 
            d.arabic.includes(query) || 
            d.name.toLowerCase().includes(query)
        );
    }, [dhikrs, selectedCategory, dhikrSearchQuery]);

    const handleReset = () => setIsResetModalOpen(true);
    const confirmReset = () => { 
        countRef.current = 0; 
        setLocalCount(0); 
        setCounts(prev => ({ ...prev, [selectedDhikrId]: 0 })); 
        setIsResetModalOpen(false); 
        setIsResetConfirmOpen(false);
        setIsControlsOpen(false); 
        beadControls.set({ rotate: 0 });
    };
    
    const handleAddDhikr = () => { 
        if (!newName || !newArabic) return; 
        const newDhikr: Dhikr = { id: Date.now(), name: newName, arabic: newArabic, goal: parseInt(newGoal) || 100, benefit: 'Custom' }; 
        setDhikrs(prev => [newDhikr, ...prev]); 
        setSelectedDhikrId(newDhikr.id); 
        setIsAddModalOpen(false); 
        setNewName(''); setNewArabic(''); setNewGoal('100');
    };

    const currentDaySessions = useMemo(() => {
        const today = new Date().toISOString().split('T')[0];
        const key = `${today}_${selectedDhikrId}`;
        return completionSessions[key] || 0;
    }, [completionSessions, selectedDhikrId]);

    if (settings.isSeniorMode) {
        return (
            <div className="w-full h-full bg-[#080808] text-[var(--card-text-muted)] flex flex-col overflow-hidden text-right rtl select-none">
                {/* Header with Exit Button */}
                <div className="p-5 flex justify-between items-center bg-[#0e0e0e] border-b border-[var(--card-border)] shadow-md">
                    <div className="flex gap-2">
                        <button 
                            onClick={() => {
                                if ('vibrate' in navigator) navigator.vibrate(20);
                                setSettings(s => ({ ...s, isSeniorMode: false }));
                            }}
                            className="px-4 py-3 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 rounded-2xl font-black text-sm border border-rose-500/20 shadow-sm transition-all"
                        >
                            خروج
                        </button>
                        <button 
                            onClick={() => {
                                if ('vibrate' in navigator) navigator.vibrate(20);
                                setIsControlsOpen(true);
                            }}
                            className="w-12 h-12 rounded-2xl bg-[var(--theme-accent)] text-black border border-[var(--card-border)] flex items-center justify-center font-bold"
                        >
                            <Plus size={20} strokeWidth={3} />
                        </button>
                    </div>
                    <div className="flex flex-col items-end gap-0.5">
                        <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest">تسهيل العبادة الذكي</span>
                        <h2 className="text-xl font-black font-amiri text-[var(--card-text)]">السبحة الميسّرة</h2>
                    </div>
                </div>

                <div className="p-5 pb-48">
                    <div className="max-w-md mx-auto space-y-6">
                        {/* Current Dhikr Card - Premium */}
                        <div className="bg-gradient-to-br from-[#111] to-[#0a0a0a] p-8 rounded-3xl border-2 border-[var(--card-border)] shadow-2xl relative overflow-hidden text-center">
                            <div className="absolute top-0 right-0 p-4 opacity-[0.03] pointer-events-none">
                                <Target size={50} />
                            </div>
                            <span className="text-xs font-black text-amber-400 block mb-2 uppercase tracking-[0.2em]">الذكر الذي تردده الآن</span>
                            <h1 className="text-4xl font-black font-amiri leading-normal text-[var(--card-text)] px-2">
                                {selectedDhikr.arabic}
                            </h1>
                            <div className="h-1.5 w-16 bg-amber-500/30 mx-auto rounded-full mt-4" />
                        </div>

                        {/* Interactive Large Spoken & Haptic Controls */}
                        <div className="bg-[#0e0e0e] p-5 rounded-3xl border border-[var(--card-border)] shadow-xl grid grid-cols-2 gap-3">
                            <button 
                                onClick={() => {
                                    if ('vibrate' in navigator) navigator.vibrate(25);
                                    setIsVoiceEnabled(!isVoiceEnabled);
                                }}
                                className={`p-4 rounded-2xl flex flex-col items-center justify-center gap-2 border-2 transition-all ${isVoiceEnabled ? 'bg-amber-500/10 border-amber-500 text-amber-400' : 'bg-[var(--card-bg)] border-[var(--card-border)] text-[var(--card-text-muted)]'}`}
                            >
                                <Volume2 size={32} className={isVoiceEnabled ? "animate-bounce" : ""} />
                                <span className="text-lg font-black font-amiri">نطق العداد {isVoiceEnabled ? 'مفعّل' : 'ملغى'}</span>
                                <span className="text-xs text-[var(--card-text-muted)] font-bold">ينطق الرقم عند الضغط</span>
                            </button>
                            <button 
                                onClick={() => {
                                    if ('vibrate' in navigator) navigator.vibrate(50);
                                    setHapticFeedback(!hapticFeedback);
                                }}
                                className={`p-4 rounded-2xl flex flex-col items-center justify-center gap-2 border-2 transition-all ${hapticFeedback ? 'bg-indigo-500/10 border-indigo-500 text-indigo-400' : 'bg-[var(--card-bg)] border-[var(--card-border)] text-[var(--card-text-muted)]'}`}
                            >
                                <Vibrate size={32} />
                                <span className="text-lg font-black font-amiri">الاهتزاز {hapticFeedback ? 'مفعّل' : 'ملغى'}</span>
                                <span className="text-xs text-[var(--card-text-muted)] font-bold">يرتعد الهاتف عند النقر</span>
                            </button>
                        </div>

                        {/* Presets Goal Picker */}
                        <div className="bg-[#0e0e0e] p-5 rounded-3xl border border-[var(--card-border)] shadow-xl space-y-3">
                            <span className="text-xs font-black text-[var(--card-text-muted)] block text-center uppercase tracking-widest">تحديد العدد المطلوب (الهدف)</span>
                            <div className="grid grid-cols-4 gap-2">
                                {[33, 99, 100, 1000].map((tGoal) => {
                                    const isCurrent = goal === tGoal;
                                    return (
                                        <button
                                            key={tGoal}
                                            onClick={() => {
                                                if ('vibrate' in navigator) navigator.vibrate(20);
                                                // Temporarily override details of current dhikr
                                                const updated = dhikrs.map(d => d.id === selectedDhikrId ? { ...d, goal: tGoal } : d);
                                                setDhikrs(updated);
                                            }}
                                            className={`py-3.5 rounded-xl text-xl font-black font-mono transition-all border-2 ${isCurrent ? 'bg-amber-500 text-black border-amber-500 shadow-lg shadow-amber-500/10' : 'bg-[var(--card-bg)] text-[var(--card-text-muted)] border-[var(--card-border)]'}`}
                                        >
                                            {formatNumber(tGoal)}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Giant Counter Touch Target (Can tap almost anywhere in container!) */}
                        <div className="flex flex-col items-center gap-4 py-3">
                            <motion.button 
                                onClick={handleIncrement}
                                whileTap={{ scale: 0.94 }}
                                className="w-64 h-64 rounded-full bg-[#111] border-[10px] border-amber-500/20 hover:border-amber-500/40 flex flex-col items-center justify-center gap-1 shadow-[0_25px_70px_rgba(0,0,0,0.7),inset_0_5px_20px_rgba(255,255,255,0.03)] relative overflow-hidden active:bg-amber-500/5 transition-colors cursor-pointer"
                            >
                                <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-10" />
                                <span className="text-[10px] font-black text-amber-500/60 uppercase tracking-widest block mb-1">اضغط للتسبيح</span>
                                <AnimatePresence mode="popLayout">
                                    <motion.span 
                                        key={localCount}
                                        initial={{ opacity: 0, scale: 0.8, y: 15 }}
                                        animate={{ opacity: 1, scale: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 1.4, y: -25 }}
                                        className="text-8xl font-black text-[var(--card-text)] tracking-tighter drop-shadow-xl z-10 font-mono"
                                    >
                                        {formatNumber(localCount)}
                                    </motion.span>
                                </AnimatePresence>
                                <div className="mt-3 px-6 py-2 bg-gradient-to-r from-amber-500 to-amber-400 text-black rounded-full z-10 shadow-lg font-black text-sm">
                                    انقر أي مكان للتسبيح
                                </div>
                            </motion.button>
                        </div>

                        {/* Action Buttons */}
                        <div className="grid grid-cols-2 gap-3">
                            <button 
                                onClick={() => {
                                    if ('vibrate' in navigator) navigator.vibrate(20);
                                    setIsDhikrSelectOpen(true);
                                }}
                                className="w-full p-6 bg-[var(--card-bg)] hover:bg-gray-50 dark:hover:bg-zinc-800 border border-[var(--card-border)] rounded-3xl flex flex-col items-center justify-center gap-2 transition-all shadow-lg cursor-pointer"
                            >
                                <LayoutGrid size={28} className="text-amber-500" />
                                <span className="text-xl font-black font-amiri text-[var(--card-text)]">تغيير الذكر والتسبيح</span>
                            </button>

                            <button 
                                onClick={() => {
                                    if ('vibrate' in navigator) navigator.vibrate(20);
                                    setIsResetConfirmOpen(true);
                                }}
                                className="w-full p-6 bg-rose-500/5 hover:bg-rose-500/10 border border-rose-500/15 rounded-3xl flex flex-col items-center justify-center gap-2 transition-all shadow-lg cursor-pointer"
                            >
                                <RotateCcw size={28} className="text-rose-500" />
                                <span className="text-xl font-black font-amiri text-rose-500">تصفير العداد</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Reset Confirmation Overlay */}
                <AnimatePresence>
                    {isResetConfirmOpen && (
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 z-[200] bg-gray-50 dark:bg-zinc-900 flex items-center justify-center p-6 "
                        >
                            <div className="w-full max-w-sm bg-[#111] border-2 border-[var(--card-border)] rounded-3xl p-8 text-center space-y-6">
                                <div className="w-16 h-16 bg-rose-500/20 text-rose-500 rounded-2xl flex items-center justify-center mx-auto mb-4 border-2 border-rose-500/30">
                                    <RotateCcw size={32} />
                                </div>
                                <h2 className="text-3xl font-black font-amiri text-[var(--card-text)]">هل أنت متأكد؟</h2>
                                <p className="text-lg font-bold text-[var(--card-text-muted)] leading-relaxed">سيتم مسح جميع عدات هذا الذكر والبدء من جديد بارك الله فيك</p>
                                <div className="grid grid-cols-1 gap-3 pt-4">
                                    <button 
                                        onClick={confirmReset}
                                        className="w-full py-4 bg-rose-600 text-[var(--card-text)] rounded-3xl text-xl font-black shadow-2xl active:scale-95 transition-all"
                                    >
                                        نعم، صفر العداد
                                    </button>
                                    <button 
                                        onClick={() => {
                                            setIsResetConfirmOpen(false);
                                            setIsResetModalOpen(false);
                                        }}
                                        className="w-full py-4 bg-[var(--card-bg)] text-[var(--card-text-muted)] rounded-3xl text-lg font-black border border-[var(--card-border)] active:scale-95 transition-all"
                                    >
                                        لا، أريد الإكمال
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Dhikr Selection Overlay (Senior Version) */}
                <AnimatePresence>
                    {isDhikrSelectOpen && (
                        <motion.div 
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="fixed inset-0 z-[200] bg-[#080808] flex flex-col rtl"
                        >
                            <div className="p-4 border-b border-[var(--card-border)] bg-[var(--theme-primary)] flex items-center justify-between">
                                <button 
                                    onClick={() => setIsDhikrSelectOpen(false)}
                                    className="px-6 py-3 bg-[var(--card-bg)] rounded-2xl font-black text-lg active:scale-95 transition-all border border-[var(--card-border)]"
                                >
                                    رجوع
                                </button>
                                <h2 className="text-2xl font-black font-amiri text-[var(--card-text)]">اختر الذكر</h2>
                            </div>
                            <div className="p-4 space-y-4">
                                {dhikrs.map((d) => (
                                    <button 
                                        key={d.id}
                                        onClick={() => {
                                            setSelectedDhikrId(d.id);
                                            setIsDhikrSelectOpen(false);
                                        }}
                                        className={`w-full p-6 rounded-3xl border-2 text-right flex flex-col gap-1 transition-all ${
                                            selectedDhikrId === d.id 
                                            ? 'bg-indigo-500 border-indigo-400 shadow-2xl scale-[0.98]' 
                                            : 'bg-[var(--card-bg)] border-[var(--card-border)] active:bg-[var(--card-bg)]'
                                        }`}
                                    >
                                        <span className="text-3xl font-black font-amiri text-[var(--card-text)]">{d.arabic}</span>
                                        <span className="text-sm font-bold text-[var(--card-text-muted)] uppercase tracking-widest">{d.name}</span>
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        );
    }

    const isZen = settings.tasbihDesign === 'zen';

    return (
        <div 
            className={
                isZen 
                ? `w-full h-full overflow-hidden bg-[var(--theme-primary)] rtl font-sans flex flex-col items-center justify-center relative transition-all duration-1000 ${isFocusMode ? 'scale-105' : 'scale-100'}`
                : `w-full h-full overflow-hidden bg-transparent rtl font-sans flex flex-col items-center justify-center relative transition-colors duration-700 ${isFocusMode ? 'bg-[#020604]' : ''}`
            }
            onContextMenu={(e) => { 
                if (isZen) {
                    e.preventDefault(); 
                    setIsControlsOpen(true); 
                }
            }}
        >
            {isZen ? (
                <>
                    {/* Immersive Zen Floating Controls */}
                    {!isFocusMode && (
                        <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-20">
                            {/* Control buttons on the left */}
                            <div className="flex gap-2">
                                <motion.button 
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        if ('vibrate' in navigator) navigator.vibrate(20);
                                        setIsControlsOpen(true);
                                    }}
                                    whileTap={{ scale: 0.9 }}
                                    className="w-10 h-10 rounded-full flex items-center justify-center bg-white/5 border border-white/10 text-[var(--theme-accent)] shadow-xl backdrop-blur-md hover:bg-white/10 transition-all cursor-pointer"
                                    title="الإعدادات"
                                >
                                    <Sparkles className="w-4 h-4" />
                                </motion.button>
                                <motion.button 
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        if ('vibrate' in navigator) navigator.vibrate(15);
                                        setIsDhikrSelectOpen(true);
                                    }}
                                    whileTap={{ scale: 0.9 }}
                                    className="w-10 h-10 rounded-full flex items-center justify-center bg-white/5 border border-white/10 text-zinc-400 shadow-xl backdrop-blur-md hover:bg-white/10 transition-all cursor-pointer"
                                    title="المكتبة"
                                >
                                    <LayoutGrid size={16} />
                                </motion.button>
                            </div>

                            {/* Title or indicator on the right */}
                            <div className="flex flex-col items-end">
                                <span className="text-[10px] font-black uppercase tracking-wider text-[var(--theme-accent)] bg-[var(--theme-accent)]/10 px-3 py-1 rounded-full border border-[var(--theme-accent)]/20 backdrop-blur-md">
                                    وضع الزن الهادئ
                                </span>
                            </div>
                        </div>
                    )}

                    {/* Immersive Zen Background */}
                    <div className="absolute inset-0 overflow-hidden pointer-events-none">
                        <motion.div 
                            animate={{ 
                                scale: [1, 1.2, 1],
                                rotate: [0, 90, 0],
                            }}
                            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140vw] h-[140vw] opacity-20"
                        >
                            <div className="absolute inset-0 bg-gradient-to-tr from-[var(--theme-accent)]/20 via-transparent to-indigo-500/10 blur-[100px] rounded-full" />
                        </motion.div>
                    </div>

                    {/* Zen Content Wrapper */}
                    <motion.button 
                        onClick={handleIncrement}
                        whileTap={{ scale: 0.98 }}
                        className="relative w-full h-full flex flex-col items-center justify-center gap-12 z-10"
                    >
                        <AnimatePresence mode="wait">
                            <motion.div 
                                key={selectedDhikr.id}
                                initial={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
                                animate={{ opacity: 0.6, y: 0, filter: 'blur(0px)' }}
                                exit={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
                                className="flex flex-col items-center gap-3"
                            >
                                <span className="text-[10px] font-black uppercase tracking-[0.5em] text-[var(--theme-accent)]">الذكر الروحي</span>
                                <span className="font-amiri text-4xl text-[var(--card-text)] font-black tracking-tight drop-shadow-2xl">
                                    {selectedDhikr.arabic}
                                </span>
                            </motion.div>
                        </AnimatePresence>

                        {/* The Central Liquid Orb */}
                        <div className="relative w-72 h-72">
                            {/* Glow layers */}
                            <div className="absolute inset-0 bg-[var(--theme-accent)]/20 blur-[60px] rounded-full animate-pulse" />
                            <div className="absolute inset-4 bg-emerald-500/10 blur-[35px] rounded-full" />
                            
                            {/* The Liquid Surface with Fluid Colors and Liquid Glass */}
                            <div className="absolute inset-0 bg-white/10 dark:bg-black/20 border border-white/30 dark:border-white/[0.08] shadow-[inset_0_4px_12px_rgba(255,255,255,0.15),_inset_0_-4px_12px_rgba(0,0,0,0.4)] overflow-hidden flex items-center justify-center rounded-full group">
                                
                                {/* Inner Water/Liquid Flows */}
                                {!settings.reducedMotion && (
                                    <>
                                        {/* Liquid Blob 1 */}
                                        <motion.div
                                            animate={{
                                                x: [-30, 20, -10, -30],
                                                y: [-15, 25, -20, -15],
                                                scale: [1, 1.25, 0.9, 1],
                                                borderRadius: [
                                                    "42% 58% 70% 30% / 45% 45% 55% 55%",
                                                    "70% 30% 52% 48% / 60% 40% 60% 40%",
                                                    "42% 58% 70% 30% / 45% 45% 55% 55%"
                                                ]
                                            }}
                                            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
                                            className="absolute -right-8 -top-8 w-44 h-44 bg-gradient-to-br from-emerald-500/40 via-teal-500/30 to-cyan-500/20 blur-[20px] pointer-events-none"
                                        />
                                        {/* Liquid Blob 2 */}
                                        <motion.div
                                            animate={{
                                                x: [25, -20, 15, 25],
                                                y: [20, -15, 20, 20],
                                                scale: [0.9, 1.2, 0.95, 0.9],
                                                borderRadius: [
                                                    "50% 50% 30% 70% / 50% 60% 40% 50%",
                                                    "30% 70% 70% 30% / 50% 30% 70% 50%",
                                                    "50% 50% 30% 70% / 50% 60% 40% 50%"
                                                ]
                                            }}
                                            transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
                                            className="absolute -left-8 -bottom-8 w-44 h-44 bg-gradient-to-br from-indigo-500/30 via-purple-500/25 to-pink-500/15 blur-[20px] pointer-events-none"
                                        />
                                        {/* Liquid Blob 3 */}
                                        <motion.div
                                            animate={{
                                                x: [-15, 20, -10, -15],
                                                y: [20, -15, 15, 20],
                                                scale: [1, 1.15, 0.9, 1],
                                                borderRadius: [
                                                    "35% 65% 55% 45% / 55% 35% 65% 45%",
                                                    "60% 40% 40% 60% / 40% 60% 50% 50%",
                                                    "35% 65% 55% 45% / 55% 35% 65% 45%"
                                                ]
                                            }}
                                            transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
                                            className="absolute right-10 bottom-10 w-36 h-36 bg-gradient-to-br from-amber-500/25 via-orange-500/20 to-rose-500/15 blur-[15px] pointer-events-none"
                                        />
                                    </>
                                )}

                                {/* Liquid Glass specular gloss layers */}
                                <div className="absolute inset-0 bg-white/[0.01] dark:bg-black/[0.15] backdrop-blur-[30px] rounded-full pointer-events-none" />
                                <div className="absolute top-1 left-6 right-6 h-[40%] bg-gradient-to-b from-white/25 to-transparent rounded-full opacity-60 dark:opacity-30 blur-[2px] pointer-events-none" />
                                <div className="absolute inset-2 border-t border-l border-white/20 rounded-full opacity-55 pointer-events-none blur-[1px]" />
                                
                                {settings.reducedMotion ? (
                                    <div className="relative z-10 flex flex-col items-center">
                                        <span className="text-8xl font-black text-gray-900 dark:text-white drop-shadow-[0_10px_40px_rgba(0,0,0,0.5)]">
                                            {formatNumber(localCount)}
                                        </span>
                                    </div>
                                ) : (
                                    <AnimatePresence mode="popLayout">
                                        <motion.div 
                                            key={localCount}
                                            initial={{ opacity: 0, scale: 0.5, y: 20 }}
                                            animate={{ opacity: 1, scale: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 2, y: -20, filter: 'blur(10px)' }}
                                            transition={{ type: "spring", stiffness: 300, damping: 20 }}
                                            className="relative z-10 flex flex-col items-center"
                                        >
                                            <span className="text-8xl font-black text-gray-900 dark:text-white drop-shadow-[0_10px_40px_rgba(0,0,0,0.5)]">
                                                {formatNumber(localCount)}
                                            </span>
                                        </motion.div>
                                    </AnimatePresence>
                                )}
                            </div>

                            {/* Orbiting Particles */}
                            <motion.div 
                                animate={{ rotate: 360 }}
                                transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                                className="absolute inset-[-40px] pointer-events-none"
                            >
                                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-[var(--theme-accent)] rounded-full blur-[2px] shadow-[0_0_10px_var(--theme-accent)]" />
                            </motion.div>
                        </div>

                        {/* Progress Indicator */}
                        <div className="flex flex-col items-center gap-6">
                            <div className="w-48 h-1 bg-[var(--card-bg)] rounded-full overflow-hidden">
                                <motion.div 
                                    animate={{ width: `${progress}%` }}
                                    className="h-full bg-gradient-to-r from-[var(--theme-accent)]/40 to-[var(--theme-accent)] shadow-[0_0_10px_rgba(var(--theme-accent-rgb),0.5)]"
                                    transition={{ type: "spring", stiffness: 100 }}
                                />
                            </div>
                            <div className="flex gap-12">
                                <div className="flex flex-col items-center">
                                    <span className="text-[7px] font-black text-[var(--card-text-muted)] uppercase tracking-[0.3em] mb-1">جلسات اليوم</span>
                                    <span className="text-xs font-black text-[var(--theme-accent)] opacity-60 font-mono">{formatNumber(currentDaySessions)}</span>
                                </div>
                                <div className="flex flex-col items-center">
                                    <span className="text-[7px] font-black text-[var(--card-text-muted)] uppercase tracking-[0.3em] mb-1">الهدف</span>
                                    <span className="text-xs font-black text-[var(--card-text-muted)] font-mono">{formatNumber(goal)}</span>
                                </div>
                            </div>
                        </div>
                    </motion.button>

                    {/* Floating Top Hint */}
                    <div className="absolute bottom-40 left-0 right-0 p-10 flex flex-col items-center animate-pulse pointer-events-none opacity-20">
                        <span className="text-[7px] font-black text-[var(--card-text)] uppercase tracking-[1em]">انقر في أي مكان للتسبيح</span>
                    </div>
                </>
            ) : (
                <>
            {/* Floating Top Header Controls */}
            {!isFocusMode && (
                <div className="absolute top-2 md:top-4 lg:top-8 left-0 right-0 w-full flex justify-center z-50">
                    <UnifiedHeader 
                        title="المسبحة الإلكترونية" 
                        subtitle="تسهيل العبادة" 
                        icon={<Target className="w-5 h-5" />} 
                        color={settings.primaryColor || '#10b981'}
                        rightContent={
                            <div className="flex items-center gap-2">
                                <motion.button 
                                    onClick={() => {
                                        if ('vibrate' in navigator) navigator.vibrate(20);
                                        setIsControlsOpen(true);
                                    }}
                                    whileTap={{ scale: 0.9 }}
                                    className="w-10 h-10 rounded-full flex items-center justify-center bg-[var(--card-bg)] border border-[var(--card-border)] text-[var(--theme-accent)] shadow-sm hover:shadow-md transition-all"
                                    title="الإعدادات"
                                >
                                    <Sparkles className="w-4 h-4" />
                                </motion.button>
                                <motion.button 
                                    onClick={() => {
                                        if ('vibrate' in navigator) navigator.vibrate(15);
                                        setIsDhikrSelectOpen(true);
                                    }}
                                    whileTap={{ scale: 0.9 }}
                                    className="w-10 h-10 rounded-full flex items-center justify-center bg-[var(--card-bg)] border border-[var(--card-border)] text-gray-500 shadow-sm hover:shadow-md transition-all"
                                    title="المكتبة"
                                >
                                    <LayoutGrid size={16} />
                                </motion.button>
                            </div>
                        }
                    />
                </div>
            )}

            {/* Background Texture & Soft Lighting */}
            <div className="absolute inset-x-0 -top-40 h-[60vh] bg-gradient-to-b from-[var(--theme-accent)]/10 via-transparent to-transparent opacity-50 pointer-events-none blur-3xl" />
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] opacity-[0.02] pointer-events-none" />

            {/* Selected Dhikr Display - Elegant Typography */}
            <AnimatePresence mode="wait">
                <motion.div 
                    key={selectedDhikr.id}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className={`absolute ${isFocusMode ? 'top-12' : 'top-32'} left-0 right-0 px-8 flex flex-col items-center text-center z-20 transition-all duration-700`}
                >
                    {!isFocusMode && (
                        <div className="flex flex-col items-center justify-center gap-1.5 mb-3">
                            <span className="text-[10px] font-black text-[var(--theme-accent)]/80 uppercase tracking-widest bg-[var(--theme-accent)]/10 px-3 py-1 rounded-full border border-[var(--theme-accent)]/20">
                                {selectedDhikr.name}
                            </span>
                        </div>
                    )}
                    
                    <span className={`font-black font-amiri text-[var(--card-text)] drop-shadow-sm transition-all duration-700 ${isFocusMode ? 'text-4xl opacity-70' : 'text-3xl md:text-5xl leading-tight'}`}>
                        {selectedDhikr.arabic}
                    </span>
                </motion.div>
            </AnimatePresence>

            {/* Main Interactive Tasbih Area */}
            {settings.tasbihDesign === 'beads' ? (
                <div className={`w-full max-w-sm px-4 flex flex-col items-center justify-center z-10 transition-transform duration-1000 ${isFocusMode ? 'scale-105 translate-y-8' : 'scale-100 translate-y-4'}`}>
                    <BeadSliderTasbih 
                        localCount={localCount}
                        goal={goal}
                        onIncrement={handleIncrement}
                        formatNumber={formatNumber}
                        isFocusMode={isFocusMode}
                        selectedDhikr={selectedDhikr}
                        currentDaySessions={currentDaySessions}
                        dhikrs={dhikrs}
                    />
                </div>
            ) : (
                <div className={`relative w-full max-w-[340px] aspect-square flex items-center justify-center z-10 transition-transform duration-1000 ${isFocusMode ? 'scale-110 translate-y-8' : 'scale-100 translate-y-4'}`}>
                    {/* Immersive Outer Glow */}
                    <div className="absolute inset-[-40px] bg-[var(--theme-accent)]/5 rounded-full blur-2xl pointer-events-none animate-pulse duration-3000" />
                    
                    {/* Continuous Circular Progress Ring */}
                    <svg className="absolute inset-[-20px] w-[calc(100%+40px)] h-[calc(100%+40px)] pointer-events-none -rotate-90">
                        <circle 
                            cx="50%" cy="50%" r="48%" 
                            stroke="currentColor" 
                            strokeWidth="2" 
                            fill="none" 
                            className="text-gray-200 dark:text-zinc-800 opacity-20"
                        />
                        <motion.circle 
                            cx="50%" cy="50%" r="48%" 
                            stroke="currentColor" 
                            strokeWidth="4" 
                            fill="none" 
                            strokeLinecap="round"
                            strokeDasharray="300%"
                            initial={{ strokeDashoffset: "300%" }}
                            animate={{ strokeDashoffset: `${300 - (progress * 3)}%` }}
                            transition={{ type: "spring", stiffness: 50, damping: 20 }}
                            className="text-[var(--theme-accent)] drop-shadow-[0_0_8px_rgba(var(--theme-accent-rgb),0.5)]"
                        />
                    </svg>

                    {/* Main Counter Button (The Pebble) with Dynamic Liquid Shifting and Liquid Glass */}
                    <motion.button 
                        onClick={(e) => {
                            e.preventDefault();
                            handleIncrement();
                        }}
                        onContextMenu={(e) => { e.preventDefault(); handleReset(); }}
                        whileTap={{ scale: 0.95 }}
                        className="absolute inset-0 rounded-full border border-white/40 dark:border-white/[0.08] outline-none overflow-hidden flex flex-col items-center justify-center transition-all duration-700 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] bg-white/10 dark:bg-black/20"
                    >
                        {/* Fluid Liquid Flowing Gradients behind the glassy layer */}
                        {!settings.reducedMotion && (
                            <>
                                {/* Fluid Blob 1 */}
                                <motion.div
                                    animate={{
                                        x: [-20, 30, -10, -20],
                                        y: [-10, 20, -30, -10],
                                        scale: [1, 1.25, 0.9, 1],
                                        borderRadius: [
                                            "42% 58% 70% 30% / 45% 45% 55% 55%",
                                            "70% 30% 52% 48% / 60% 40% 60% 40%",
                                            "42% 58% 70% 30% / 45% 45% 55% 55%"
                                        ]
                                    }}
                                    transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
                                    className="absolute -right-10 -top-10 w-48 h-48 bg-gradient-to-br from-emerald-500/35 via-teal-500/25 to-cyan-500/20 blur-[25px] pointer-events-none"
                                />
                                {/* Fluid Blob 2 */}
                                <motion.div
                                    animate={{
                                        x: [20, -30, 15, 20],
                                        y: [20, -10, 25, 20],
                                        scale: [0.9, 1.2, 0.95, 0.9],
                                        borderRadius: [
                                            "50% 50% 30% 70% / 50% 60% 40% 50%",
                                            "30% 70% 70% 30% / 50% 30% 70% 50%",
                                            "50% 50% 30% 70% / 50% 60% 40% 50%"
                                        ]
                                    }}
                                    transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
                                    className="absolute -left-10 -bottom-10 w-48 h-48 bg-gradient-to-br from-indigo-500/25 via-purple-500/20 to-pink-500/15 blur-[25px] pointer-events-none"
                                />
                                {/* Fluid Blob 3 */}
                                <motion.div
                                    animate={{
                                        x: [-10, 15, -20, -10],
                                        y: [30, -20, 10, 30],
                                        scale: [1, 1.15, 0.85, 1],
                                        borderRadius: [
                                            "35% 65% 55% 45% / 55% 35% 65% 45%",
                                            "60% 40% 40% 60% / 40% 60% 50% 50%",
                                            "35% 65% 55% 45% / 55% 35% 65% 45%"
                                        ]
                                    }}
                                    transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
                                    className="absolute right-12 bottom-12 w-40 h-40 bg-gradient-to-br from-amber-500/20 via-orange-500/15 to-rose-500/10 blur-[20px] pointer-events-none"
                                />
                            </>
                        )}

                        {/* Highly-realistic Liquid Glass frosted specular reflections */}
                        <div className="absolute inset-0 bg-white/[0.01] dark:bg-black/[0.15] backdrop-blur-[35px] rounded-full pointer-events-none" />
                        <div className="absolute top-1 left-6 right-6 h-[40%] bg-gradient-to-b from-white/25 to-transparent rounded-full opacity-60 dark:opacity-30 blur-[2px] pointer-events-none" />
                        <div className="absolute inset-2 border-t border-l border-white/20 rounded-full opacity-55 pointer-events-none blur-[1px]" />
                        <div className="absolute inset-0 rounded-full shadow-[inset_0_2px_4px_rgba(255,255,255,0.15),_inset_0_-2px_4px_rgba(0,0,0,0.2)] pointer-events-none" />
                        
                        <div className="relative z-10 flex flex-col items-center gap-1 mt-4">
                            <AnimatePresence mode="popLayout">
                                <motion.div 
                                    key={localCount}
                                    initial={{ opacity: 0, scale: 0.9, y: 10 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 1.1, filter: 'blur(4px)', y: -10 }}
                                    transition={{ type: "spring", stiffness: 350, damping: 25 }}
                                >
                                    <span className={`text-8xl md:text-9xl font-black font-mono tracking-tighter ${isFocusMode ? 'text-white' : 'text-[var(--card-text)]'}`}>
                                        {formatNumber(localCount)}
                                    </span>
                                </motion.div>
                            </AnimatePresence>
                            
                            {!isFocusMode && (
                                <div className="flex flex-col items-center opacity-40 group-hover:opacity-100 transition-opacity">
                                    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                                        العدد
                                    </span>
                                </div>
                            )}
                        </div>

                        {!isFocusMode && (
                            <div className="absolute bottom-12 flex flex-col items-center gap-1 opacity-20">
                                <div className="w-1.5 h-1.5 rounded-full bg-gray-400" />
                                <div className="w-1 h-1 rounded-full bg-gray-400" />
                            </div>
                        )}
                    </motion.button>
                </div>
            )}

            {/* Smart Session Info Panel (Bottom) */}
            <AnimatePresence>
                {!isFocusMode && settings.tasbihDesign !== 'beads' && (
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        className="absolute bottom-12 md:bottom-16 left-0 right-0 flex justify-center w-full px-6 z-10"
                    >
                        <div className="bg-[var(--card-bg)]/80 backdrop-blur-xl border border-[var(--card-border)] rounded-3xl p-4 flex items-center justify-between gap-8 shadow-[0_10px_30px_rgba(0,0,0,0.05)] max-w-sm w-full mx-auto">
                            <div className="flex flex-col items-center flex-1">
                                <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-1">جلسات المعية</span>
                                <span className="text-xl font-bold font-mono text-[var(--card-text)]">
                                    {formatNumber(currentDaySessions)}
                                </span>
                            </div>
                            
                            <div className="w-px h-10 bg-[var(--card-border)]" />

                            <div className="flex flex-col items-center flex-1 cursor-pointer hover:opacity-80 transition-opacity" onClick={() => setIsControlsOpen(true)}>
                                <span className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-1">الهدف الروحي</span>
                                <div className="flex items-center gap-1 text-[var(--theme-accent)]">
                                    <Target className="w-3.5 h-3.5" />
                                    <span className="text-xl font-bold font-mono">
                                        {formatNumber(goal)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
                </>
            )}

            {/* Focus Mode Exit Prompt */}
            <AnimatePresence>
                {isFocusMode && (
                    <motion.button 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        onClick={() => setIsFocusMode(false)}
                        className="absolute bottom-16 px-6 py-2.5 rounded-full bg-white/5 backdrop-blur-md border border-white/10 text-[10px] font-bold text-white uppercase tracking-widest shadow-lg z-[60] hover:bg-white/10 transition-colors"
                    >
                        العودة للواجهة الرئيسية (إيقاف صفاء الذهن)
                    </motion.button>
                )}
            </AnimatePresence>

            {/* Modals */}
            {/* Modals */}
            <Modal isOpen={isDhikrSelectOpen} onClose={() => setIsDhikrSelectOpen(false)} title="مكتبة الأذكار الربانية">
                <div className="flex flex-col max-h-[70vh] text-right" dir="rtl">
                    {/* Search / Filter Header */}
                    <div className="pt-2 pb-4 space-y-4">
                        {/* Elegant Pill Category Selectors */}
                        <div className="flex items-center gap-2 overflow-x-auto pb-1 px-1 flex-row-reverse scrollbar-none no-scrollbar">
                            {categories.map((cat) => (
                                <button
                                    key={cat.id}
                                    onClick={() => setSelectedCategory(cat.id)}
                                    className={`px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all border whitespace-nowrap ${
                                        selectedCategory === cat.id 
                                        ? 'bg-[var(--theme-accent)] text-black border-[var(--theme-accent)] shadow-[0_8px_20px_rgba(var(--theme-accent-rgb),0.35)] font-bold scale-105' 
                                        : 'bg-[var(--card-bg)] border-[var(--card-border)] text-[var(--card-text-muted)] hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-zinc-800'
                                    }`}
                                >
                                    {cat.label}
                                </button>
                            ))}
                        </div>

                        {/* Beautiful Real-time Search Input Box */}
                        <FinderSearch 
                            value={dhikrSearchQuery}
                            onChange={setDhikrSearchQuery}
                            placeholder="ابحث عن ذكر في المكتبة..."
                        />
                    </div>

                    <div className="space-y-4 pb-12 custom-scroll no-scrollbar">
                        {/* New Add Button - Integrated Style */}
                        <motion.button 
                            whileTap={{ scale: 0.98 }}
                            onClick={() => { setIsAddModalOpen(true); setIsDhikrSelectOpen(false); }}
                            className="w-full group relative overflow-hidden focus:outline-none"
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-[var(--theme-accent)]/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                            <div className="relative p-5 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] border-dashed flex items-center justify-between transition-all group-hover:border-[var(--theme-accent)]/30 group-hover:bg-gray-50 dark:hover:bg-zinc-800">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-2xl bg-[var(--theme-accent)]/10 flex items-center justify-center text-[var(--theme-accent)] group-hover:scale-110 transition-transform">
                                        <Plus size={18} strokeWidth={2.5} />
                                    </div>
                                    <div className="flex flex-col items-start pr-1">
                                        <span className="text-[10px] font-black text-[var(--card-text-muted)] uppercase tracking-wider">تخصيص ذكر جديد</span>
                                        <span className="text-[9px] font-medium text-[var(--card-text-muted)] mt-0.5">أضف ذكرك الخاص للمكتبة الروحية</span>
                                    </div>
                                </div>
                                <div className="p-2 rounded-xl bg-[var(--card-bg)] text-[var(--card-text-muted)] group-hover:text-[var(--theme-accent)] transition-colors">
                                    <LayoutGrid size={14} />
                                </div>
                            </div>
                        </motion.button>

                        {/* Search Results / Dhikrs list */}
                        <div className="grid grid-cols-1 gap-3">
                            {filteredDhikrs.length === 0 ? (
                                <div className="p-8 text-center rounded-3xl border border-[var(--card-border)] bg-[var(--card-bg)]">
                                    <Sparkles className="w-8 h-8 mx-auto text-[var(--card-text-muted)] mb-2 animate-pulse" />
                                    <p className="text-xs font-bold text-[var(--card-text-muted)]">لم يتم العثور على أذكار مطابقة لبحثك</p>
                                </div>
                            ) : (
                                filteredDhikrs.map((d) => {
                                    const count = counts[d.id] || 0;
                                    const goal = d.goal || 100;
                                    const isSelected = selectedDhikrId === d.id;
                                    const progress = Math.min((count / goal) * 100, 100);

                                    return (
                                        <motion.button
                                            key={d.id}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={() => { setSelectedDhikrId(d.id); setIsDhikrSelectOpen(false); }}
                                            className={`group relative w-full p-5 rounded-3xl border transition-all text-right flex flex-col gap-3 overflow-hidden ${
                                                isSelected 
                                                ? 'bg-gradient-to-br from-[var(--theme-accent)]/[0.02] to-emerald-500/[0.05] border-[var(--theme-accent)]/30 shadow-[0_12px_32px_rgba(0,0,0,0.15)] ring-1 ring-[var(--theme-accent)]/10' 
                                                : 'bg-[var(--card-bg)] border-[var(--card-border)] hover:border-gray-200 dark:hover:border-zinc-700 hover:bg-gray-50 dark:hover:bg-zinc-800'
                                            }`}
                                        >
                                            {/* Islamic background pattern accent inside selected item */}
                                            {isSelected && (
                                                <div className="absolute inset-y-0 inset-x-0 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] opacity-[0.05] pointer-events-none" />
                                            )}

                                            <div className="flex items-start justify-between relative z-10 w-full">
                                                <div className={`w-8 h-8 rounded-xl flex items-center justify-center border transition-all ${
                                                    isSelected 
                                                    ? 'bg-[var(--theme-accent)] border-[var(--theme-accent)] text-black shadow-lg shadow-[var(--theme-accent)]/20' 
                                                    : 'bg-[var(--card-bg)] border-[var(--card-border)] text-[var(--card-text-muted)] group-hover:text-[var(--card-text-muted)]'
                                                }`}>
                                                    {isSelected ? <Sparkles size={13} fill="currentColor" /> : <History size={13} />}
                                                </div>

                                                <div className="flex flex-col items-end gap-1 flex-1 pr-3">
                                                    <span className={`text-2xl font-black font-amiri leading-tight transition-all pb-0.5 ${
                                                        isSelected ? 'text-[var(--theme-accent)]' : 'text-[var(--card-text-muted)] group-hover:text-gray-900 dark:hover:text-white'
                                                    }`}>
                                                        {d.arabic}
                                                    </span>
                                                    <span className="text-[8px] font-black text-[var(--card-text-muted)] uppercase tracking-widest leading-none">
                                                        {d.name}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="space-y-1.5 w-full relative z-10">
                                                <div className="flex justify-between items-center text-[9px] px-0.5">
                                                    <span className={`font-black uppercase tracking-wider ${isSelected ? 'text-[var(--theme-accent)]' : 'text-[var(--card-text-muted)]'}`}>
                                                        الهدف: {formatNumber(goal)}
                                                    </span>
                                                    
                                                    <div className="flex items-center gap-1.5">
                                                        <span className={`font-black ${isSelected ? 'text-[var(--theme-accent)] font-bold' : 'text-[var(--card-text-muted)]'}`}>
                                                            {formatNumber(count)}
                                                        </span>
                                                        <span className="text-[var(--card-text-muted)] font-medium">/</span>
                                                        <span className="text-[var(--card-text-muted)] font-bold">{Math.round(progress)}%</span>
                                                    </div>
                                                </div>
                                                
                                                <div className="h-1.5 w-full bg-[var(--card-bg)] rounded-full overflow-hidden border border-[var(--card-border)]">
                                                    <motion.div 
                                                        initial={{ width: 0 }}
                                                        animate={{ width: `${progress}%` }}
                                                        className={`h-full rounded-full transition-all duration-1000 ${
                                                            isSelected 
                                                            ? 'bg-gradient-to-r from-emerald-500 to-[var(--theme-accent)] shadow-[0_0_10px_var(--theme-accent)]' 
                                                            : 'bg-[var(--card-bg)]'
                                                        }`}
                                                    />
                                                </div>
                                            </div>
                                        </motion.button>
                                    );
                                })
                            )}
                        </div>
                    </div>
                </div>
            </Modal>

            <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="إضافة ذكر رباني جديد">
                <div className="space-y-6 pt-4">
                    <div className="space-y-5">
                        <div className="relative group">
                            <label className="absolute -top-2 right-4 px-2 bg-[var(--theme-primary)] text-[9px] font-black text-[var(--theme-accent)] uppercase tracking-[0.2em] z-10 transition-colors group-focus-within:text-[var(--card-text)]">
                                عنوان الذكر
                            </label>
                            <input 
                                type="text" 
                                placeholder="مثلاً: سبحان الله وبحمده" 
                                value={newName} 
                                onChange={e => setNewName(e.target.value)} 
                                className="w-full bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl px-6 py-5 text-[var(--card-text)] text-right outline-none focus:border-[var(--theme-accent)]/40 focus:bg-[var(--card-bg)] transition-all font-bold text-sm" 
                            />
                        </div>

                        <div className="relative group">
                            <label className="absolute -top-2 right-4 px-2 bg-[var(--theme-primary)] text-[9px] font-black text-[var(--theme-accent)] uppercase tracking-[0.2em] z-10 transition-colors group-focus-within:text-[var(--card-text)]">
                                النص الرواني (بالعربية)
                            </label>
                            <textarea 
                                placeholder="أدخل النص الذي سيظهر بوضوح أثناء التسبيح" 
                                value={newArabic} 
                                onChange={e => setNewArabic(e.target.value)} 
                                className="w-full bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl px-6 py-6 text-[var(--card-text)] text-right outline-none h-40 resize-none focus:border-[var(--theme-accent)]/40 focus:bg-[var(--card-bg)] transition-all font-amiri text-3xl font-black leading-relaxed" 
                                dir="rtl" 
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="relative group">
                                <label className="absolute -top-2 right-4 px-2 bg-[var(--theme-primary)] text-[9px] font-black text-[var(--theme-accent)] uppercase tracking-[0.2em] z-10">
                                    الهدف
                                </label>
                                <div className="relative">
                                    <Target size={14} className="absolute left-5 top-1/2 -translate-y-1/2 text-[var(--card-text-muted)]" />
                                    <input 
                                        type="number" 
                                        placeholder="100" 
                                        value={newGoal} 
                                        onChange={e => setNewGoal(e.target.value)} 
                                        className="w-full bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl px-6 py-5 pl-12 text-[var(--card-text)] text-right outline-none focus:border-[var(--theme-accent)]/40 focus:bg-[var(--card-bg)] transition-all font-black text-sm" 
                                        dir="rtl" 
                                    />
                                </div>
                            </div>
                            <div className="flex flex-col items-center justify-center p-4 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] border-dashed">
                                <span className="text-[8px] font-black text-[var(--card-text-muted)] uppercase tracking-[0.1em] mb-1">جلسات متوقعة</span>
                                <span className="text-lg font-black text-[var(--card-text-muted)]">{formatNumber(1)}</span>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <motion.button 
                            whileTap={{ scale: 0.95 }}
                            onClick={handleAddDhikr} 
                            className="w-full py-6 bg-[var(--theme-accent)] text-black font-black uppercase tracking-[0.2em] rounded-3xl shadow-[0_20px_50px_rgba(var(--theme-accent-rgb),0.3)] active:scale-95 transition-all text-sm relative overflow-hidden"
                        >
                            <span className="relative z-10">تعميد الذكر في المكتبة</span>
                            <div className="absolute inset-0 bg-[var(--card-bg)] translate-y-full hover:translate-y-0 transition-transform duration-500" />
                        </motion.button>
                        
                        <p className="text-[10px] text-center text-[var(--card-text-muted)] font-bold px-8 leading-loose uppercase tracking-widest">
                            سوف يظهر هذا الذكر في تبويب "نشاطاتي" لاستخدامه في أي وقت
                        </p>
                    </div>
                </div>
            </Modal>
            
            <Modal isOpen={isResetModalOpen} onClose={() => setIsResetModalOpen(false)} title="تطهير العداد">
                <div className="pt-6 space-y-10 text-center">
                    <div className="relative mx-auto w-24 h-24">
                        <div className="absolute inset-0 bg-rose-500/20 blur-3xl rounded-full animate-pulse" />
                        <div className="relative w-full h-full rounded-3xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center group overflow-hidden">
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                                className="absolute inset-0 border border-rose-500/5 rounded-full scale-150"
                            />
                            <RotateCcw className="w-10 h-10 text-rose-500 transition-transform group-hover:rotate-180 duration-700" />
                        </div>
                    </div>

                    <div className="space-y-3">
                        <h3 className="text-2xl font-black text-[var(--card-text)] tracking-tight">هل تريد التصفير؟</h3>
                        <p className="text-sm text-[var(--card-text-muted)] leading-relaxed font-medium px-4">
                            أنت على وشك مسار التقيد الحالي لهذا الذكر. لن يتم المساس بسجل عباداتك الكلي (الأرشيف).
                        </p>
                    </div>

                    <div className="flex flex-col gap-3">
                        <motion.button 
                            whileTap={{ scale: 0.95 }}
                            onClick={confirmReset} 
                            className="w-full py-5 bg-rose-500 text-[var(--card-text)] font-black uppercase tracking-[0.2em] rounded-3xl shadow-[0_15px_40px_rgba(244,63,94,0.2)]"
                        >
                            تأكيد التصفير الآن
                        </motion.button>
                        <button 
                            onClick={() => setIsResetModalOpen(false)} 
                            className="w-full py-5 bg-[var(--card-bg)] text-[var(--card-text-muted)] font-black uppercase tracking-[0.2em] rounded-3xl border border-[var(--card-border)] hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors"
                        >
                            الرجوع للمسبحة
                        </button>
                    </div>
                </div>
            </Modal>

            {/* Smart Intelligent Tasbih Customization Dashboard Cabin */}
            <AnimatePresence>
                {isControlsOpen && (
                    <div 
                        className="fixed inset-0 z-[400] bg-gray-50 dark:bg-zinc-900  flex items-center justify-center p-4 overflow-y-auto rtl text-right"
                        onClick={() => setIsControlsOpen(false)}
                    >
                        <motion.div 
                            initial={{ scale: 0.9, y: 80, opacity: 0 }}
                            animate={{ scale: 1, y: 0, opacity: 1 }}
                            exit={{ scale: 0.9, y: 80, opacity: 0 }}
                            transition={{ type: "spring", damping: 28, stiffness: 220 }}
                            onClick={e => e.stopPropagation()}
                            className="bg-[#090a0d] border border-[var(--card-border)] w-full max-w-md rounded-3xl overflow-hidden p-6 md:p-8 flex flex-col gap-5 shadow-[0_30px_70px_rgba(0,0,0,0.8)] max-h-[85vh] overflow-y-auto custom-scroll"
                        >
                            {/* Header Section */}
                            <div className="flex justify-between items-center border-b border-[var(--card-border)] pb-4">
                                <button 
                                    onClick={() => setIsControlsOpen(false)}
                                    className="w-10 h-10 rounded-full bg-[var(--card-bg)] border border-[var(--card-border)] flex items-center justify-center text-[var(--card-text-muted)] hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-zinc-800 active:scale-95 transition-all"
                                >
                                    <X size={18} />
                                </button>
                                <div className="flex flex-col items-end">
                                    <span className="text-[9px] font-black text-[var(--theme-accent)] uppercase tracking-wider">مقصورة الأدوات والمقاييس</span>
                                    <h3 className="text-xl font-black font-amiri text-[var(--card-text)]">إعدادات مسبحة العبادة</h3>
                                </div>
                            </div>

                            {/* Analytics / Stats Metrics */}
                            <div className="grid grid-cols-3 gap-2 text-center">
                                <div className="bg-[var(--card-bg)] border border-[var(--card-border)] p-3 rounded-2xl flex flex-col justify-center">
                                    <span className="text-[8px] font-black text-[var(--card-text-muted)] tracking-wider">سبحة اليوم</span>
                                    <span className="text-lg font-black text-[var(--theme-accent)] mt-1 font-mono">{formatNumber(currentDaySessions)}</span>
                                </div>
                                <div className="bg-[var(--card-bg)] border border-[var(--card-border)] p-3 rounded-2xl flex flex-col justify-center border-x border-[var(--card-border)]">
                                    <span className="text-[8px] font-black text-[var(--card-text-muted)] tracking-wider">سجل المجموع</span>
                                    <span className="text-lg font-black text-[var(--card-text-muted)] mt-1 font-mono">{formatNumber(totalHistory)}</span>
                                </div>
                                <div className="bg-[var(--card-bg)] border border-[var(--card-border)] p-3 rounded-2xl flex flex-col justify-center">
                                    <span className="text-[8px] font-black text-[var(--card-text-muted)] tracking-wider">المستهدف</span>
                                    <span className="text-lg font-black text-[var(--card-text-muted)] mt-1 font-mono">{formatNumber(goal)}</span>
                                </div>
                            </div>

                            {/* Feedback controls */}
                            <div className="p-4 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] space-y-4">
                                <h4 className="text-xs font-black text-[var(--card-text-muted)] border-b border-[var(--card-border)] pb-2">سلوك الاهتزاز والأصوات</h4>
                                <div className="grid grid-cols-2 gap-3">
                                    <button 
                                        onClick={() => {
                                            if ('vibrate' in navigator) navigator.vibrate(20);
                                            setHapticFeedback(!hapticFeedback);
                                        }}
                                        className={`py-3 rounded-xl flex flex-col items-center justify-center gap-1.5 transition-all border ${hapticFeedback ? 'bg-[var(--theme-accent)]/15 text-[var(--theme-accent)] border-[var(--theme-accent)]/30' : 'bg-[var(--card-bg)] text-[var(--card-text-muted)] border-[var(--card-border)] hover:text-[var(--card-text-muted)]'}`}
                                    >
                                        <Vibrate size={18} />
                                        <span className="text-[9px] font-black uppercase tracking-wider">نبض الاهتزاز</span>
                                    </button>
                                    <button 
                                        onClick={() => {
                                            if ('vibrate' in navigator) navigator.vibrate(20);
                                            setSoundFeedback(!soundFeedback);
                                        }}
                                        className={`py-3 rounded-xl flex flex-col items-center justify-center gap-1.5 transition-all border ${soundFeedback ? 'bg-[var(--theme-accent)]/15 text-[var(--theme-accent)] border-[var(--theme-accent)]/30' : 'bg-[var(--card-bg)] text-[var(--card-text-muted)] border-[var(--card-border)] hover:text-[var(--card-text-muted)]'}`}
                                    >
                                        <Volume2 size={18} />
                                        <span className="text-[9px] font-black uppercase tracking-wider">صوت النقرة</span>
                                    </button>
                                </div>

                                <button 
                                    onClick={() => {
                                        if ('vibrate' in navigator) navigator.vibrate(25);
                                        setIsVoiceEnabled(!isVoiceEnabled);
                                    }}
                                    className={`w-full py-3 rounded-xl flex items-center justify-center gap-3 transition-all border ${isVoiceEnabled ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30 font-bold' : 'bg-[var(--card-bg)] text-[var(--card-text-muted)] border-[var(--card-border)] hover:text-[var(--card-text-muted)]'}`}
                                >
                                    <Sparkles size={16} />
                                    <span className="text-xs font-black font-amiri">المساعد الفوري (نطق الأعداد شفهياً)</span>
                                </button>
                            </div>

                            {/* Self Trigger config */}
                            <div className="p-4 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-black text-[var(--card-text-muted)]">تكرار تلقائي (عداد متتابع)</span>
                                    <GlassSwitch checked={isAutoActive} onChange={v => {
                                        if ('vibrate' in navigator) navigator.vibrate(20);
                                        setIsAutoActive(v);
                                    }} />
                                </div>
                                {isAutoActive && (
                                    <div className="space-y-2 pt-1">
                                        <div className="flex justify-between text-[10px] font-semibold text-[var(--card-text-muted)] font-mono">
                                            <span>أبطأ</span>
                                            <span className="text-[var(--theme-accent)] font-black">كل: {formatNumber(((autoSpeed)/1000).toFixed(1))} ثانية</span>
                                            <span>أسرع</span>
                                        </div>
                                        <input 
                                            type="range" 
                                            min="200" max="3000" step="100"
                                            value={3200 - autoSpeed} 
                                            onChange={(e) => {
                                                if ('vibrate' in navigator) navigator.vibrate(5);
                                                setAutoSpeed(3200 - parseInt(e.target.value));
                                            }}
                                            className="w-full h-1 bg-[var(--card-bg)] rounded-full appearance-none accent-[var(--theme-accent)] cursor-pointer"
                                        />
                                    </div>
                                )}
                            </div>

                            {/* Color changer */}
                            <div className="p-4 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] space-y-3">
                                <h4 className="text-xs font-black text-[var(--card-text-muted)]">تلوين خرزات السبحة التفاعلية</h4>
                                <div className="flex justify-center gap-3 py-1">
                                    {[
                                        { color: '', label: 'الإفتراضي', class: 'bg-[var(--card-bg)]' },
                                        { color: '#eab308', label: 'ذهبي', class: 'bg-[#eab308]' },
                                        { color: '#10b981', label: 'زمردي', class: 'bg-[#10b981]' },
                                        { color: '#38bdf8', label: 'سماوي', class: 'bg-[#38bdf8]' },
                                        { color: '#a855f7', label: 'بنفسجي', class: 'bg-[#a855f7]' },
                                        { color: '#f43f5e', label: 'ياقوتي', class: 'bg-[#f43f5e]' }
                                    ].map((b, i) => {
                                        const isSelected = beadColor === b.color;
                                        return (
                                            <button
                                                key={i}
                                                onClick={() => {
                                                    if ('vibrate' in navigator) navigator.vibrate(20);
                                                    setBeadColor(b.color);
                                                }}
                                                className={`w-9 h-9 rounded-full border-2 transition-all flex items-center justify-center relative ${b.class} ${isSelected ? 'scale-110 border-white shadow-lg' : 'border-transparent opacity-65 hover:opacity-100'}`}
                                                title={b.label}
                                            >
                                                {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-gray-50 dark:bg-zinc-900" />}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Set goal */}
                            <div className="p-4 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] space-y-3">
                                <h4 className="text-xs font-black text-[var(--card-text-muted)] text-right">الورد المستهدف (تحديد الهدف)</h4>
                                <div className="grid grid-cols-4 gap-2">
                                    {[33, 99, 100, 1000].map(g => {
                                        const isCurrentGoal = goal === g;
                                        return (
                                            <button
                                                key={g}
                                                onClick={() => {
                                                    if ('vibrate' in navigator) navigator.vibrate(20);
                                                    setDhikrs(prev => prev.map(d => d.id === selectedDhikrId ? { ...d, goal: g } : d));
                                                    beadControls.start({ scale: [1, 1.05, 1], transition: { duration: 0.3 } });
                                                }}
                                                className={`py-3 text-sm font-black rounded-xl transition-all border ${
                                                    isCurrentGoal 
                                                    ? 'bg-[var(--theme-accent)] text-black border-transparent shadow-lg font-mono' 
                                                    : 'bg-[var(--card-bg)] text-[var(--card-text-muted)] border-[var(--card-border)] hover:text-[var(--card-text-muted)] font-mono'
                                                }`}
                                            >
                                                {formatNumber(g)}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Design mode selectors */}
                            <div className="p-4 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] space-y-3">
                                <h4 className="text-xs font-black text-[var(--card-text-muted)] text-right">الأنماط الروحية للمسبحة</h4>
                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        onClick={() => {
                                            if ('vibrate' in navigator) navigator.vibrate(20);
                                            setSettings(s => ({ ...s, tasbihDesign: 'classic', isSeniorMode: false }));
                                        }}
                                        className={`py-2 text-[10px] font-bold rounded-xl border transition-all ${((settings.tasbihDesign as string) === 'classic' || !settings.tasbihDesign) && !settings.isSeniorMode ? 'bg-[var(--theme-accent)] text-black border-transparent font-bold' : 'bg-[var(--card-bg)] text-[var(--card-text-muted)] border-[var(--card-border)] hover:text-gray-900 dark:hover:text-white'}`}
                                    >
                                        كلاسيكي
                                    </button>
                                    <button
                                        onClick={() => {
                                            if ('vibrate' in navigator) navigator.vibrate(20);
                                            setSettings(s => ({ ...s, tasbihDesign: 'beads', isSeniorMode: false }));
                                        }}
                                        className={`py-2 text-[10px] font-bold rounded-xl border transition-all ${(settings.tasbihDesign as string) === 'beads' && !settings.isSeniorMode ? 'bg-[var(--theme-accent)] text-black border-transparent font-bold' : 'bg-[var(--card-bg)] text-[var(--card-text-muted)] border-[var(--card-border)] hover:text-gray-900 dark:hover:text-white'}`}
                                    >
                                        الخرز المنزلق (الجديد)
                                    </button>
                                    <button
                                        onClick={() => {
                                            if ('vibrate' in navigator) navigator.vibrate(20);
                                            setSettings(s => ({ ...s, tasbihDesign: 'zen', isSeniorMode: false }));
                                        }}
                                        className={`py-2 text-[10px] font-bold rounded-xl border transition-all ${(settings.tasbihDesign as string) === 'zen' && !settings.isSeniorMode ? 'bg-[var(--theme-accent)] text-black border-transparent font-bold' : 'bg-[var(--card-bg)] text-[var(--card-text-muted)] border-[var(--card-border)] hover:text-gray-900 dark:hover:text-white'}`}
                                    >
                                        الزن الهادئ
                                    </button>
                                    <button
                                        onClick={() => {
                                            if ('vibrate' in navigator) navigator.vibrate(20);
                                            setSettings(s => ({ ...s, isSeniorMode: true }));
                                        }}
                                        className={`py-2 text-[10px] font-bold rounded-xl border transition-all ${settings.isSeniorMode ? 'bg-[var(--theme-accent)] text-black border-transparent font-bold' : 'bg-[var(--card-bg)] text-[var(--card-text-muted)] border-[var(--card-border)] hover:text-gray-900 dark:hover:text-white'}`}
                                    >
                                        كبار السن
                                    </button>
                                </div>
                            </div>

                            {/* Reset Actions */}
                            <div className="grid grid-cols-2 gap-3 mt-1">
                                <button 
                                    onClick={() => {
                                        setIsControlsOpen(false);
                                        handleReset();
                                    }}
                                    className="py-3.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/15 flex items-center justify-center gap-2 font-black text-xs transition-all"
                                >
                                    <RotateCcw size={14} />
                                    تصفير العداد
                                </button>
                                <button 
                                    onClick={() => {
                                        setIsControlsOpen(false);
                                        setIsAddModalOpen(true);
                                    }}
                                    className="py-3.5 rounded-xl bg-[var(--theme-accent)]/10 hover:bg-[var(--theme-accent)]/20 text-[var(--theme-accent)] border border-[var(--theme-accent)]/15 flex items-center justify-center gap-2 font-black text-xs transition-all"
                                >
                                    <Plus size={14} />
                                    إضافة ذكر جديد
                                </button>
                            </div>

                            {/* Final ok button */}
                            <button
                                onClick={() => setIsControlsOpen(false)}
                                className="w-full py-4 mt-1 bg-gradient-to-r from-[var(--theme-accent)] to-[#eab308] text-black font-black text-sm rounded-2xl shadow-xl hover:brightness-105 active:scale-[0.99] transition-all"
                            >
                                تطبيق الإعدادات والعودة للتسبيح
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default TasbihTab;
