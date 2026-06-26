import React, { useState, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Profile, Settings, QuranUserData } from '../../types';
import Modal from '../ui/Modal';
import useLocalStorage from '../../hooks/useLocalStorage';
import { toArabicNumerals } from '../../translations';
import { toPng } from 'html-to-image';
import GlassSwitch from '../ui/GlassSwitch';
import BackButton from '../ui/BackButton';
import { 
    Edit3, Share2, Award, BookOpen, Moon, Sun, Flame, Zap, Check, HeartIcon,
    RefreshCw, Shield, Crown, Compass, User
} from 'lucide-react';

const ACHIEVEMENTS = [
    { id: 'early_bird', title: 'بشرى الفجر', desc: 'صلاة الفجر في وقتها', icon: <Sun className="w-5 h-5 text-amber-500" />, unlocked: true },
    { id: 'khatm_first', title: 'خاتم القرآن', desc: 'إتمام أول ختمة للمصحف', icon: <BookOpen className="w-5 h-5 text-emerald-500" />, unlocked: false },
    { id: 'dhikr_1000', title: 'الذاكر الشاكر', desc: '١٠٠٠ ذكر وتسبيحة', icon: <Zap className="w-5 h-5 text-blue-500" />, unlocked: true },
    { id: 'streak_7', title: 'أسبوع النور', desc: '٧ أيام متتالية', icon: <Flame className="w-5 h-5 text-orange-500" />, unlocked: true },
    { id: 'mushaf_lover', title: 'أنيس المصحف', desc: 'قراءة مستمرة', icon: <HeartIcon className="w-5 h-5 text-rose-500" />, unlocked: false },
    { id: 'night_owl', title: 'قانت آناء الليل', desc: 'ذكر في جوف السحر', icon: <Moon className="w-5 h-5 text-indigo-500" />, unlocked: true },
];

const SPIRITUAL_TIERS = [
    { level: 1, name: 'الساعي للاستقامة', color: 'bg-slate-500' },
    { level: 10, name: 'المجتهد الصالح', color: 'bg-emerald-500' },
    { level: 25, name: 'المواظب الأنيب', color: 'bg-blue-500' },
    { level: 50, name: 'المقرب الواصل', color: 'bg-purple-500' },
    { level: 100, name: 'الرباني الزاهد', color: 'bg-amber-500' },
];

interface ProfileTabProps {
    profile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
    settings: Settings;
    setSettings: React.Dispatch<React.SetStateAction<Settings>>;
    onBack?: () => void;
}

const ProfileTab: React.FC<ProfileTabProps> = ({ profile, setProfile, settings, setSettings, onBack }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const shareRef = useRef<HTMLDivElement>(null);
    
    const [quranData] = useLocalStorage<QuranUserData>('quranUserData_v4', {} as QuranUserData);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isImageExpanded, setIsImageExpanded] = useState(false);
    const [selectedBadge, setSelectedBadge] = useState<typeof ACHIEVEMENTS[0] | null>(null);
    const [isSharing, setIsSharing] = useState(false);
    
    const [nameInput, setNameInput] = useState(profile.name);
    const [bioInput, setBioInput] = useState(profile.bio || '');
    const [profileImageInput, setProfileImageInput] = useState(profile.profileImage || '');

    const stats = useMemo(() => {
        const dhikr = profile.totalCount || 0;
        const streak = profile.streak || 0;
        const surahs = quranData?.stats?.surahsCompleted || 0;
        const totalXp = (dhikr * 2) + (surahs * 150) + (streak * 50);
        
        const level = Math.floor(Math.sqrt(totalXp / 100)) + 1;
        const nextLevelXp = Math.pow(level, 2) * 100;
        const currentLevelXp = Math.pow(level - 1, 2) * 100;
        const progress = Math.min(100, Math.max(0, ((totalXp - currentLevelXp) / (nextLevelXp - currentLevelXp)) * 100));
        
        const tier = [...SPIRITUAL_TIERS].reverse().find(t => level >= t.level) || SPIRITUAL_TIERS[0];
        
        return { dhikr, surahs, streak, xp: totalXp, level, progress, tier };
    }, [profile, quranData]);

    const handleShare = async () => {
        if (!shareRef.current) return;
        setIsSharing(true);
        if (navigator.vibrate) navigator.vibrate([30, 50]);
        
        try {
            await new Promise(r => setTimeout(r, 650));
            const dataUrl = await toPng(shareRef.current, {
                quality: 0.98,
                cacheBust: true,
            });

            const blob = await (await fetch(dataUrl)).blob();
            const file = new File([blob], `ajar-passport-${profile.name}.png`, { type: 'image/png' });

            if (navigator.share && navigator.canShare({ files: [file] })) {
                await navigator.share({
                    files: [file],
                    title: 'هويتي الروحانية - آجر',
                    text: `وصلي لمستوى ${toArabicNumerals(stats.level)} في رتبة ${stats.tier.name}.`,
                });
            } else {
                const link = document.createElement('a');
                link.download = `ajar-passport-${profile.name}.png`;
                link.href = dataUrl;
                link.click();
            }
        } catch (error) {
            console.error('Error sharing image:', error);
        } finally {
            setIsSharing(false);
        }
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (navigator.vibrate) navigator.vibrate(15);
            const reader = new FileReader();
            reader.onloadend = () => setProfileImageInput(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleSaveProfile = () => {
        if (navigator.vibrate) navigator.vibrate([20, 20]);
        setProfile(p => ({
            ...p,
            name: nameInput,
            bio: bioInput,
            profileImage: profileImageInput,
        }));
        setIsEditModalOpen(false);
    };

    return (
        <div ref={containerRef} className="flex flex-col h-full overflow-y-auto custom-scroll no-scrollbar rtl font-sans pb-32 text-[var(--card-text)] bg-transparent">
            {onBack && <BackButton onClick={onBack} />}
            
            {/* Redesigned Passport Container (Elderly/Clear Accessible Mode) */}
            <div ref={shareRef} className="px-4 pt-16 pb-12 flex flex-col items-center relative">
                
                {/* Actions Header */}
                <div className="absolute top-6 left-6 right-6 flex justify-end items-center px-2 z-10" data-html2canvas-ignore>
                    <div className="flex gap-3">
                        <button 
                            onClick={() => setIsEditModalOpen(true)}
                            className="w-12 h-12 rounded-2xl bg-white/10 dark:bg-black/30 backdrop-blur-md border border-white/20 dark:border-white/5 flex items-center justify-center text-[var(--card-text)] shadow-sm hover:bg-[var(--theme-accent)]/10 hover:text-[var(--theme-accent)] transition-all active:scale-95"
                            title="تعديل الحساب"
                        >
                            <Edit3 className="w-5 h-5" />
                        </button>
                        <button 
                            onClick={handleShare}
                            className="w-12 h-12 rounded-2xl bg-[var(--theme-accent)] flex items-center justify-center text-white shadow-lg shadow-[var(--theme-accent)]/30 hover:opacity-90 active:scale-95 transition-all"
                            title="مشاركة الهوية"
                        >
                            {isSharing ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Share2 className="w-5 h-5" />}
                        </button>
                    </div>
                </div>

                {/* Main Profile Glass Card with Fluid Colors and Liquid Glass */}
                <div className="w-full max-w-lg bg-white/10 dark:bg-black/20 border border-white/30 dark:border-white/[0.08] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.35),_inset_0_4px_12px_rgba(255,255,255,0.15)] backdrop-blur-[35px] rounded-[2.5rem] p-8 flex flex-col items-center relative overflow-hidden mb-8 mt-4">
                    
                    {/* Floating Fluid Liquid Blobs */}
                    {!settings.reducedMotion && (
                        <>
                            {/* Blob 1 */}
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
                                className="absolute -right-12 -top-12 w-48 h-48 bg-gradient-to-br from-emerald-500/30 via-teal-500/20 to-cyan-500/15 blur-[25px] pointer-events-none -z-10"
                            />
                            {/* Blob 2 */}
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
                                className="absolute -left-12 -bottom-12 w-48 h-48 bg-gradient-to-br from-indigo-500/25 via-purple-500/20 to-pink-500/15 blur-[25px] pointer-events-none -z-10"
                            />
                        </>
                    )}

                    {/* Highly-realistic Liquid Glass frosted specular reflections */}
                    <div className="absolute top-1 left-6 right-6 h-[25%] bg-gradient-to-b from-white/20 to-transparent rounded-full opacity-60 dark:opacity-30 blur-[2px] pointer-events-none -z-10" />
                    <div className="absolute inset-2 border-t border-l border-white/20 rounded-[2.3rem] opacity-50 pointer-events-none blur-[1px] -z-10" />

                    <button 
                        onClick={() => {
                            if (navigator.vibrate) navigator.vibrate(15);
                            setIsImageExpanded(true);
                        }}
                        className="relative w-40 h-40 mb-8 mt-2 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[var(--theme-accent)]/40 rounded-full group/avatar active:scale-95 transition-transform"
                        title="توسيع صورة الملف الشخصي"
                        aria-label="توسيع صورة الملف الشخصي"
                    >
                        <div className="absolute inset-0 rounded-full border-4 border-white/40 dark:border-white/10 shadow-2xl z-10 group-hover/avatar:scale-105 transition-transform duration-300" />
                        <div className={`absolute -inset-4 rounded-full border border-dashed border-[var(--theme-accent)]/40 ${settings.reducedMotion ? '' : 'animate-[spin_30s_linear_infinite]'}`} />
                        <motion.div 
                            layoutId={settings.reducedMotion ? undefined : "profile-avatar-container"}
                            className="absolute inset-0 rounded-full overflow-hidden bg-white/10 dark:bg-black/30 backdrop-blur-md flex items-center justify-center z-0"
                        >
                            {profile.profileImage ? (
                                <motion.img 
                                    layoutId={settings.reducedMotion ? undefined : "profile-avatar-img"}
                                    src={profile.profileImage} 
                                    className="w-full h-full object-cover" 
                                    alt="Profile" 
                                />
                            ) : (
                                <motion.span 
                                    layoutId={settings.reducedMotion ? undefined : "profile-avatar-text"}
                                    className="text-6xl font-amiri font-black text-[var(--theme-accent)]"
                                >
                                    {profile.name.charAt(0)}
                                </motion.span>
                            )}
                        </motion.div>
                    </button>

                    <div className="text-center mb-8 w-full z-10">
                        <h1 className={`${settings.isSeniorMode ? 'text-5xl sm:text-6xl text-white drop-shadow-md' : 'text-4xl sm:text-5xl'} font-black font-amiri tracking-tight mb-4 text-[var(--card-text)] leading-tight`}>
                            {profile.name}
                        </h1>
                        <p className={`${settings.isSeniorMode ? 'text-lg sm:text-xl text-white/90 drop-shadow' : 'text-base sm:text-lg'} font-bold text-[var(--card-text-muted)] max-w-[300px] mx-auto leading-relaxed`}>
                            {profile.bio || "ربِّ اجعلني مقيم الصلاة ومن ذريتي"}
                        </p>
                    </div>

                    {/* Progressive Bar & Level (Larger) */}
                    <div className="w-full bg-white/10 dark:bg-black/30 rounded-3xl p-6 sm:p-8 border border-white/20 dark:border-white/[0.05] relative overflow-hidden mt-4 backdrop-blur-md">
                        <div className="flex justify-between items-end mb-5 relative z-10">
                            <div className="flex flex-col">
                                <span className={`${settings.isSeniorMode ? 'text-lg text-white/70' : 'text-sm text-[var(--card-text-muted)]'} font-black uppercase tracking-wider mb-2`}>المقام الإيماني</span>
                                <span className={`${settings.isSeniorMode ? 'text-4xl text-white' : 'text-2xl sm:text-3xl text-[var(--card-text)]'} font-black flex items-center gap-3`}>
                                    {stats.tier.name}
                                    <div className={`w-3 h-3 rounded-full ${stats.tier.color} shadow-lg`} />
                                </span>
                            </div>
                            <div className={`text-right ${settings.isSeniorMode ? 'bg-white text-black' : 'bg-white/10 dark:bg-black/20 text-[var(--theme-accent)]'} px-4 py-2 rounded-2xl border border-white/20 dark:border-white/[0.05] shadow-sm`}>
                                <span className={`${settings.isSeniorMode ? 'text-xl' : 'text-sm sm:text-base'} font-black`}>مستوى {toArabicNumerals(stats.level)}</span>
                            </div>
                        </div>
                        
                        <div className="relative h-4 w-full bg-[var(--card-border)] rounded-full overflow-hidden shadow-inner">
                            <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${stats.progress}%` }}
                                transition={{ duration: 1.5, ease: "easeOut" }}
                                className={`absolute top-0 right-0 h-full rounded-full ${stats.tier.color} relative overflow-hidden`}
                            >
                                <div className="absolute inset-0 bg-white/20 w-full h-full animate-[pulse_2s_ease-in-out_infinite]" />
                            </motion.div>
                        </div>
                        <div className="text-left mt-3 relative z-10">
                            <span className="text-xs sm:text-sm font-bold text-[var(--card-text-muted)]">
                                {toArabicNumerals(Math.floor(stats.xp))} نقطة مكتسبة
                            </span>
                        </div>
                    </div>
                </div>

                {/* Minimalist Bento Stats (Large Cards) with Fluid Colors and Liquid Glass */}
                <div className={`w-full max-w-lg ${settings.isSeniorMode ? 'flex flex-col' : 'grid grid-cols-2'} gap-4 sm:gap-6 mb-10`}>
                    <div className="bg-white/10 dark:bg-black/20 border border-white/20 dark:border-white/[0.08] backdrop-blur-[30px] rounded-[2rem] p-6 sm:p-8 flex flex-col items-center text-center gap-4 shadow-sm hover:shadow-md transition-all relative overflow-hidden">
                        {/* Blob inside Bento 1 */}
                        {!settings.reducedMotion && (
                            <motion.div
                                animate={{
                                    scale: [1, 1.15, 1],
                                }}
                                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                                className="absolute -right-6 -bottom-6 w-24 h-24 bg-emerald-500/10 blur-[15px] pointer-events-none -z-10"
                            />
                        )}
                        <div className={`p-4 rounded-3xl ${settings.isSeniorMode ? 'bg-white text-black' : 'bg-emerald-500/15 text-emerald-400'} shadow-sm`}>
                            <Compass className="w-8 h-8 sm:w-10 sm:h-10" strokeWidth={2.5} />
                        </div>
                        <div>
                            <div className="text-4xl sm:text-5xl text-gray-900 dark:text-white font-black font-mono leading-none mb-2">{toArabicNumerals(stats.dhikr)}</div>
                            <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-bold">إجمالي الأذكار</div>
                        </div>
                    </div>
                    
                    <div className="bg-white/10 dark:bg-black/20 border border-white/20 dark:border-white/[0.08] backdrop-blur-[30px] rounded-[2rem] p-6 sm:p-8 flex flex-col items-center text-center gap-4 shadow-sm hover:shadow-md transition-all relative overflow-hidden">
                        {/* Blob inside Bento 2 */}
                        {!settings.reducedMotion && (
                            <motion.div
                                animate={{
                                    scale: [1, 1.15, 1],
                                }}
                                transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
                                className="absolute -left-6 -bottom-6 w-24 h-24 bg-amber-500/10 blur-[15px] pointer-events-none -z-10"
                            />
                        )}
                        <div className={`p-4 rounded-3xl ${settings.isSeniorMode ? 'bg-white text-black' : 'bg-amber-500/15 text-amber-500'} shadow-sm`}>
                            <Flame className="w-8 h-8 sm:w-10 sm:h-10" strokeWidth={2.5} />
                        </div>
                        <div>
                            <div className="text-4xl sm:text-5xl text-gray-900 dark:text-white font-black font-mono leading-none mb-2">{toArabicNumerals(stats.streak)}</div>
                            <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-bold">أيام الالتزام</div>
                        </div>
                    </div>
                </div>

                {/* Elegant Achievements (Clearer icons) with Fluid Colors and Liquid Glass */}
                <div className="w-full max-w-lg bg-white/10 dark:bg-black/20 border border-white/20 dark:border-white/[0.08] backdrop-blur-[30px] rounded-[2.5rem] p-6 sm:p-8 shadow-sm relative overflow-hidden">
                    {/* Fluid background glow for achievements */}
                    {!settings.reducedMotion && (
                        <div className="absolute inset-0 pointer-events-none -z-10">
                            <motion.div
                                animate={{
                                    x: [-10, 10, -10],
                                    y: [10, -10, 10],
                                }}
                                transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
                                className="absolute right-12 bottom-12 w-32 h-32 bg-purple-500/5 blur-[20px]"
                            />
                        </div>
                    )}
                    <div className="flex items-center justify-between mb-6 px-2">
                        <h3 className="text-xl sm:text-2xl font-black text-[var(--card-text)]">أوسمة العزيمة</h3>
                        <div className="w-10 h-10 rounded-2xl bg-[var(--theme-primary)] flex items-center justify-center">
                            <Award className="w-6 h-6 text-[var(--theme-accent)]" />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        {ACHIEVEMENTS.map(badge => (
                            <button 
                                key={badge.id}
                                onClick={() => { if(navigator.vibrate) navigator.vibrate(10); setSelectedBadge(badge); }}
                                className={`aspect-square flex flex-col items-center justify-center p-4 rounded-3xl border-2 transition-all active:scale-95 ${
                                    badge.unlocked 
                                    ? 'bg-white/5 dark:bg-black/20 border-white/20 dark:border-white/[0.08] hover:border-white/40 shadow-sm' 
                                    : 'bg-white/5 dark:bg-black/20 border-transparent opacity-60 grayscale hover:opacity-80'
                                }`}
                            >
                                <div className="mb-3 sm:mb-4 w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-[var(--theme-primary)] shadow-inner flex items-center justify-center border border-[var(--card-border)]">
                                    <div className="scale-125 sm:scale-150">{badge.icon}</div>
                                </div>
                                <span className="text-xs sm:text-sm font-black leading-tight text-center text-[var(--card-text)]">
                                    {badge.title}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

            </div>

            {/* Badge Detail Modal with Fluid Colors and Liquid Glass */}
            <AnimatePresence>
                {selectedBadge && (
                    <div className="fixed inset-0 z-[1000] flex items-end sm:items-center justify-center p-4 sm:p-6 bg-black/40 dark:bg-black/60 backdrop-blur-md" onClick={() => setSelectedBadge(null)}>
                        <motion.div 
                            initial={settings.reducedMotion ? { opacity: 0 } : { scale: 0.95, y: 40, opacity: 0 }}
                            animate={settings.reducedMotion ? { opacity: 1 } : { scale: 1, y: 0, opacity: 1 }}
                            exit={settings.reducedMotion ? { opacity: 0 } : { scale: 0.95, y: 40, opacity: 0 }}
                            transition={settings.reducedMotion ? { duration: 0 } : undefined}
                            onClick={e => e.stopPropagation()}
                            className="bg-white/15 dark:bg-black/30 border border-white/20 dark:border-white/[0.08] backdrop-blur-[35px] rounded-[2.5rem] w-full max-w-md p-10 flex flex-col items-center text-center shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5),_inset_0_4px_12px_rgba(255,255,255,0.15)] relative overflow-hidden"
                        >
                            {/* Fluid Liquid Background Blobs */}
                            {!settings.reducedMotion && (
                                <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-[2.5rem] -z-10">
                                    {/* Glowing Accent Spotlights */}
                                    <div className="absolute inset-0 bg-[var(--theme-accent)]/5 blur-[50px] rounded-full animate-pulse" />
                                    
                                    {/* Fluid Blob 1 */}
                                    <motion.div
                                        animate={{
                                            x: [-20, 20, -10, -20],
                                            y: [-10, 15, -20, -10],
                                            scale: [1, 1.2, 0.9, 1],
                                            borderRadius: [
                                                "40% 60% 70% 30% / 40% 40% 60% 60%",
                                                "70% 30% 50% 50% / 60% 30% 70% 40%",
                                                "40% 60% 70% 30% / 40% 40% 60% 60%"
                                            ]
                                        }}
                                        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                                        className="absolute -right-12 -top-12 w-44 h-44 bg-gradient-to-br from-emerald-500/25 via-teal-500/15 to-cyan-500/10 blur-[15px]"
                                    />
                                    {/* Fluid Blob 2 */}
                                    <motion.div
                                        animate={{
                                            x: [15, -15, 10, 15],
                                            y: [15, -10, 15, 15],
                                            scale: [0.9, 1.15, 0.95, 0.9],
                                            borderRadius: [
                                                "50% 50% 30% 70% / 50% 60% 40% 50%",
                                                "30% 70% 70% 30% / 50% 30% 70% 50%",
                                                "50% 50% 30% 70% / 50% 60% 40% 50%"
                                            ]
                                        }}
                                        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
                                        className="absolute -left-12 -bottom-12 w-44 h-44 bg-gradient-to-br from-indigo-500/20 via-purple-500/15 to-pink-500/10 blur-[15px]"
                                    />
                                </div>
                            )}

                            {/* Highly-realistic Liquid Glass frosted specular reflections */}
                            <div className="absolute top-1 left-6 right-6 h-[20%] bg-gradient-to-b from-white/15 to-transparent rounded-full opacity-60 pointer-events-none blur-[1px] -z-10" />
                            <div className="absolute inset-2 border-t border-l border-white/10 rounded-[2.3rem] opacity-40 pointer-events-none blur-[1px] -z-10" />

                            <button onClick={() => setSelectedBadge(null)} className="absolute top-6 left-6 w-12 h-12 rounded-2xl bg-white/10 dark:bg-black/20 border border-white/20 dark:border-white/[0.05] flex items-center justify-center text-gray-900 dark:text-white/80 hover:text-white transition-colors active:scale-95">
                                <Check size={24} strokeWidth={3} />
                            </button>
                            <div className="w-28 h-28 rounded-full bg-white/10 dark:bg-black/20 border-4 border-white/20 dark:border-white/[0.05] flex items-center justify-center mb-8 shadow-inner">
                                <div className="scale-[2.5]">{selectedBadge.icon}</div>
                            </div>
                            <h3 className="text-3xl font-black font-amiri mb-4 text-gray-900 dark:text-white">{selectedBadge.title}</h3>
                            <p className="text-lg font-bold text-gray-500 dark:text-gray-400 mb-10 max-w-[250px] leading-relaxed">{selectedBadge.desc}</p>
                            
                            {selectedBadge.unlocked ? (
                                <div className="w-full py-4 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-sm font-black tracking-wider flex items-center justify-center gap-3">
                                    <Check size={20} strokeWidth={3} />
                                    <span>تم الاكتساب بنجاح</span>
                                </div>
                            ) : (
                                <div className="w-full py-4 rounded-2xl bg-gray-500/10 text-gray-600 dark:text-gray-400 text-sm font-black tracking-wider flex items-center justify-center gap-3">
                                    <Shield size={20} strokeWidth={3} />
                                    <span>محجوب، واصل السعي</span>
                                </div>
                            )}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Full-Screen Expanded Profile Picture Modal (Liquid Glass Zoom effect) */}
            <AnimatePresence>
                {isImageExpanded && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={settings.reducedMotion ? { duration: 0 } : { duration: 0.3 }}
                        className="fixed inset-0 z-[2000] flex flex-col items-center justify-center bg-black/90 backdrop-blur-2xl p-6 overflow-hidden select-none"
                        onClick={() => setIsImageExpanded(false)}
                    >
                        {/* Interactive floating particles or ambient lights (only if not reducedMotion) */}
                        {!settings.reducedMotion && (
                            <>
                                <motion.div
                                    animate={{
                                        scale: [1, 1.3, 0.9, 1],
                                        opacity: [0.1, 0.2, 0.1],
                                    }}
                                    transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                                    className="absolute top-1/4 left-1/4 w-96 h-96 bg-[var(--theme-accent)]/20 rounded-full blur-[120px] pointer-events-none"
                                />
                                <motion.div
                                    animate={{
                                        scale: [1.2, 0.95, 1.25, 1.2],
                                        opacity: [0.15, 0.08, 0.15],
                                    }}
                                    transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
                                    className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/25 rounded-full blur-[120px] pointer-events-none"
                                />
                            </>
                        )}

                        {/* Close button */}
                        <div className="absolute top-6 left-6 flex gap-3 z-50" data-html2canvas-ignore>
                            <button
                                onClick={() => setIsImageExpanded(false)}
                                className="w-12 h-12 rounded-full bg-white/10 dark:bg-white/[0.06] border border-white/20 dark:border-white/10 flex items-center justify-center text-white backdrop-blur-md active:scale-90 hover:bg-white/20 transition-all cursor-pointer"
                                aria-label="إغلاق المعاينة"
                            >
                                <span className="text-2xl font-bold font-sans">×</span>
                            </button>
                        </div>

                        {/* Animated Zoom image element */}
                        <motion.div
                            layoutId={settings.reducedMotion ? undefined : "profile-avatar-container"}
                            className="relative w-72 h-72 sm:w-80 sm:h-80 md:w-[350px] md:h-[350px] rounded-[3rem] border border-white/30 dark:border-white/[0.08] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5),_inset_0_4px_12px_rgba(255,255,255,0.15)] bg-white/10 dark:bg-black/45 backdrop-blur-[35px] overflow-hidden flex items-center justify-center cursor-default z-10"
                            onClick={(e) => e.stopPropagation()}
                        >
                            {/* Frosted reflections */}
                            <div className="absolute top-1 left-6 right-6 h-[25%] bg-gradient-to-b from-white/20 to-transparent rounded-full opacity-60 dark:opacity-30 blur-[2px] pointer-events-none z-10" />
                            <div className="absolute inset-2 border-t border-l border-white/20 rounded-[2.8rem] opacity-50 pointer-events-none blur-[1px] z-10" />

                            {profile.profileImage ? (
                                <motion.img 
                                    layoutId={settings.reducedMotion ? undefined : "profile-avatar-img"}
                                    src={profile.profileImage} 
                                    className="w-full h-full object-cover" 
                                    alt="Profile" 
                                />
                            ) : (
                                <motion.span 
                                    layoutId={settings.reducedMotion ? undefined : "profile-avatar-text"}
                                    className="text-8xl sm:text-9xl font-amiri font-black text-[var(--theme-accent)]"
                                >
                                    {profile.name.charAt(0)}
                                </motion.span>
                            )}
                        </motion.div>

                        {/* Staggered user credentials card info */}
                        <motion.div 
                            initial={settings.reducedMotion ? { opacity: 0 } : { y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={settings.reducedMotion ? { opacity: 0 } : { y: 15, opacity: 0 }}
                            transition={settings.reducedMotion ? { duration: 0 } : { delay: 0.1, duration: 0.3 }}
                            className="text-center mt-8 max-w-xs sm:max-w-sm px-4 select-text relative z-10 flex flex-col items-center"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <h2 className="text-3xl font-black font-amiri text-white mb-2">{profile.name}</h2>
                            <p className="text-base text-white/70 font-semibold mb-6 leading-relaxed">
                                {profile.bio || "ربِّ اجعلني مقيم الصلاة ومن ذريتي"}
                            </p>
                            
                            <div className="flex gap-3 justify-center w-full">
                                <button
                                    onClick={() => {
                                        setIsImageExpanded(false);
                                        setIsEditModalOpen(true);
                                    }}
                                    className="flex-1 flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-[var(--theme-accent)] text-white font-black text-sm shadow-lg shadow-[var(--theme-accent)]/20 active:scale-95 transition-all hover:brightness-110 cursor-pointer"
                                >
                                    <Edit3 className="w-4 h-4" />
                                    <span>تعديل الحساب</span>
                                </button>
                                
                                <button
                                    onClick={() => setIsImageExpanded(false)}
                                    className="flex-1 flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-black text-sm active:scale-95 transition-all cursor-pointer"
                                >
                                    <span>إغلاق</span>
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Edit Modal (Larger, more accessible inputs) */}
            <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="تخصيص الحساب">
                <div className="space-y-8 pt-6 text-right">
                    <div className="flex flex-col items-center gap-6">
                        <div className="relative w-32 h-32 rounded-full overflow-hidden bg-[var(--theme-primary)] border-4 border-[var(--card-border)] group shadow-sm">
                            {profileImageInput ? (
                                <img src={profileImageInput} className="w-full h-full object-cover" alt="Profile" />
                            ) : (
                                <User className="w-12 h-12 text-[var(--card-text-muted)] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                            )}
                            <label className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                                <span className="text-white text-sm font-black">غَيِّر الصورة</span>
                                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                            </label>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-black text-[var(--card-text)] mb-3 ml-2">الاسم</label>
                            <input 
                                type="text"
                                value={nameInput}
                                onChange={e => setNameInput(e.target.value)}
                                className="w-full h-16 bg-white/5 dark:bg-black/30 border border-white/20 dark:border-white/5 rounded-2xl px-6 text-lg font-bold text-[var(--card-text)] focus:outline-none focus:border-[var(--theme-accent)] transition-colors shadow-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-black text-[var(--card-text)] mb-3 ml-2">النبذة الشخصية</label>
                            <textarea 
                                value={bioInput}
                                onChange={e => setBioInput(e.target.value)}
                                rows={3}
                                className="w-full bg-white/5 dark:bg-black/30 border border-white/20 dark:border-white/5 rounded-2xl p-6 text-lg font-bold text-[var(--card-text)] resize-none focus:outline-none focus:border-[var(--theme-accent)] transition-colors shadow-sm"
                            />
                        </div>
                    </div>

                    <button 
                        onClick={handleSaveProfile}
                        className="w-full h-16 bg-[var(--theme-accent)] hover:opacity-90 text-white rounded-2xl font-black text-lg active:scale-95 transition-all shadow-lg shadow-[var(--theme-accent)]/30 mt-4"
                    >
                        حفظ التغييرات
                    </button>
                </div>
            </Modal>
        </div>
    );
};

export default ProfileTab;
