import React, { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'framer-motion';
import { 
    Activity, 
    BookOpen, 
    RefreshCw, 
    Zap, 
    Clock, 
    History,
    Trash2,
    Share2,
    CheckCircle2,
    Trophy,
    Target,
    Layers,
    Sparkles,
    Calendar,
    Award,
    Download,
    Check,
    Quote,
    ListTodo,
    Compass,
    Volume2,
    Heart,
    ChevronLeft,
    Info
} from 'lucide-react';
import BackButton from '../ui/BackButton';
import { Profile, Settings, ActivityItem } from '../../types';
import { toArabicNumerals } from '../../translations';
import { toPng } from 'html-to-image';
import { GlassCard } from '../home/HomeWidgets';
import { logActivity } from '../../services/activityService';
import confetti from 'canvas-confetti';

interface LogTabProps {
    onBack?: () => void;
    profile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
    settings: Settings;
    setIsTabBarVisible?: (visible: boolean) => void;
}

const LogTab: React.FC<LogTabProps> = ({ onBack, profile, setProfile, settings }) => {
    const [filter, setFilter] = useState<'all' | 'read' | 'tasbih' | 'dua' | 'prayer' | 'action' | 'achievement'>('all');
    const [isHeaderVisible, setIsHeaderVisible] = useState(true);
    const [selectedDetailTask, setSelectedDetailTask] = useState<string | null>(null);
    const [isSharing, setIsSharing] = useState(false);
    const lastScrollY = useRef(0);
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const badgeRef = useRef<HTMLDivElement>(null);

    const { scrollY } = useScroll({ container: scrollContainerRef });

    useMotionValueEvent(scrollY, "change", (latest) => {
        const direction = latest > lastScrollY.current ? "down" : "up";
        if (direction === "down" && latest > 50 && isHeaderVisible) {
            setIsHeaderVisible(false);
        } else if (direction === "up" && !isHeaderVisible) {
            setIsHeaderVisible(true);
        }
        lastScrollY.current = latest;
    });

    // 1. Level & XP Dynamic Calculation
    const totalActivitiesCount = useMemo(() => {
        return profile.history?.length || 0;
    }, [profile.history]);

    const calculatedXP = useMemo(() => {
        // Every activity item contributes to XP, plus total global counts
        const baseXP = (profile.history || []).reduce((sum, item) => sum + (item.value || 10), 0);
        const countXP = (profile.totalCount || 0) * 2;
        return baseXP + countXP;
    }, [profile.history, profile.totalCount]);

    const levelDetails = useMemo(() => {
        const xp = calculatedXP;
        // Level threshold: levels require progressively more XP (level * 200)
        // Let's compute level mathematically
        let lvl = 1;
        let tempXP = xp;
        while (tempXP >= lvl * 200) {
            tempXP -= lvl * 200;
            lvl += 1;
        }
        
        const nextLevelXP = lvl * 200;
        const currentXPInLvl = tempXP;
        const progressPercent = Math.min(100, Math.floor((currentXPInLvl / nextLevelXP) * 100));

        let rankTitle = 'السالك المبتدئ';
        let rankDesc = 'بداية مباركة في طريق إعلاء الأثر النبوي الشريف والذكر الحكيم';
        let badgeColor = 'from-emerald-500/20 to-teal-500/20 text-emerald-300 border-emerald-500/30';

        if (lvl >= 3 && lvl < 5) {
            rankTitle = 'المثابر الصالح';
            rankDesc = 'مواظب على الطاعات وحريص على إثراء يومك بنور العبادات';
            badgeColor = 'from-blue-500/20 to-indigo-500/20 text-blue-300 border-blue-500/30';
        } else if (lvl >= 5 && lvl < 7) {
            rankTitle = 'الذاكر الشاكر';
            rankDesc = 'رطب لسانك بذكر الله العظيم وعمرت قلبك بالطمأنينة والإيمان';
            badgeColor = 'from-purple-500/20 to-fuchsia-500/20 text-purple-300 border-purple-500/30';
        } else if (lvl >= 7 && lvl < 10) {
            rankTitle = 'السبَّاق للخيرات';
            rankDesc = 'تسابق الساعات بذكر وتلاوة، هنيئاً لك عظيم الأجر والمحبة الروحية';
            badgeColor = 'from-amber-500/20 to-yellow-500/20 text-amber-300 border-amber-500/30 border-dashed animate-pulse';
        } else if (lvl >= 10) {
            rankTitle = 'المنيب المقرَّب';
            rankDesc = 'بلغت رتبة عظيمة من المداومة والإحياء والصلة الدائمة بالخالق سبحانه وتعالى';
            badgeColor = 'from-rose-500/20 to-orange-500/20 text-rose-300 border-rose-500/40 border-double shadow-[0_0_15px_rgba(244,63,94,0.15)]';
        }

        return {
            level: lvl,
            xpInLevel: currentXPInLvl,
            nextLevelXP,
            progressPercent,
            rankTitle,
            rankDesc,
            badgeColor
        };
    }, [calculatedXP]);

    // 2. Weekly Activities Analytics (Last 7 Days)
    const weeklyData = useMemo(() => {
        const days = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
        const result = [];
        
        // Let's generate last 7 days starting from today backwards
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateString = date.toISOString().split('T')[0];
            const dayName = days[date.getDay()];
            
            // Filter actions logged on this specific day
            const dayActions = (profile.history || []).filter(item => {
                const itemDate = new Date(item.timestamp).toISOString().split('T')[0];
                return itemDate === dateString;
            });
            
            const count = dayActions.length;
            const points = dayActions.reduce((s, a) => s + (a.value || 10), 0);
            
            result.push({
                dayName,
                dateString,
                count,
                points,
                isToday: i === 0
            });
        }
        return result;
    }, [profile.history]);

    const maxWeeklyCount = useMemo(() => {
        const max = Math.max(...weeklyData.map(d => d.count), 1);
        return max;
    }, [weeklyData]);

    // 3. Category Distribution Analytics
    const categoryStats = useMemo(() => {
        const totals = {
            read: 0,
            tasbih: 0,
            dua: 0,
            prayer: 0,
            others: 0
        };

        (profile.history || []).forEach(item => {
            if (item.type === 'read') totals.read++;
            else if (item.type === 'tasbih') totals.tasbih++;
            else if (item.type === 'dua') totals.dua++;
            else if (item.type === 'prayer') totals.prayer++;
            else totals.others++;
        });

        const total = Object.values(totals).reduce((a, b) => a + b, 0) || 1;
        
        return [
            { id: 'read', name: 'قراءة قرآن', count: totals.read, percent: Math.round((totals.read / total) * 100), color: 'bg-emerald-400', strokeColor: '#10b981' },
            { id: 'tasbih', name: 'الأذكار المرددة', count: totals.tasbih, percent: Math.round((totals.tasbih / total) * 100), color: 'bg-blue-400', strokeColor: '#3b82f6' },
            { id: 'dua', name: 'الأدعية المأثورة', count: totals.dua, percent: Math.round((totals.dua / total) * 100), color: 'bg-purple-400', strokeColor: '#a855f7' },
            { id: 'prayer', name: 'الصلوات والنوافل', count: totals.prayer, percent: Math.round((totals.prayer / total) * 100), color: 'bg-amber-400', strokeColor: '#f59e0b' },
        ];
    }, [profile.history]);

    // 4. Checking Off Daily Spiritual Tasks
    // We deduce completed tasks by scan-matching today's history entries
    const todayTaskStatus = useMemo(() => {
        const todayStr = new Date().toISOString().split('T')[0];
        const todayEntries = (profile.history || []).filter(item => {
            const itemDate = new Date(item.timestamp).toISOString().split('T')[0];
            return itemDate === todayStr;
        });

        const isDuaDone = todayEntries.some(item => item.type === 'dua' || item.target.includes('أذكار') || item.target.includes('دعاء'));
        const isQuranDone = todayEntries.some(item => item.type === 'read');
        const isTasbihDone = todayEntries.some(item => item.type === 'tasbih');
        const isPrayerDone = todayEntries.some(item => item.type === 'prayer' || item.target.includes('صل') || item.target.includes('جماعة'));
        
        // Manual tracked flags via localstorage to persist custom manual tasks
        const getCustomTask = (key: string) => {
            try {
                const stored = localStorage.getItem(`custom_task_${todayStr}_${key}`);
                return stored === 'true';
            } catch { return false; }
        };

        return {
            quran: isQuranDone,
            tasbih: isTasbihDone,
            prayer: isPrayerDone,
            morning_evening: isDuaDone,
            duha_night: getCustomTask('duha_night'),
            charity_kindness: getCustomTask('charity_kindness')
        };
    }, [profile.history]);

    const handleCompleteManualTask = (key: string, label: string, xpReward: number) => {
        const todayStr = new Date().toISOString().split('T')[0];
        const completedKey = `custom_task_${todayStr}_${key}`;
        
        if (localStorage.getItem(completedKey) === 'true') {
            alert('لقد أتممت هذه المهمة المباركة اليوم بالفعل وجُزيت خيراً! ✨');
            return;
        }

        localStorage.setItem(completedKey, 'true');
        
        // Trigger sweet confetti shower
        confetti({
            particleCount: 100,
            spread: 80,
            origin: { y: 0.8 },
            colors: ['#34d399', '#60a5fa', '#fbbf24', '#ff80b5']
        });

        // Add to history
        logActivity(profile, setProfile, {
            type: 'prayer',
            target: label,
            value: xpReward,
            detail: `مهمة يومية مباركة: تم إنجازها بفضل الله وتوفيقه (+${xpReward} نقطة أثر)`
        });
    };

    const handleShareBadge = async () => {
        setIsSharing(true);
        // Fallback or interactive text generator
        const totalSum = profile.totalCount || 0;
        const shareText = `✨ بطاقة الأثر الإيمانية الشريفة ✨
👤 المؤمن: ${profile.name || 'عبد الله'}
🏆 اللقب الروحي: [ ${levelDetails.rankTitle} - المستوى ${toArabicNumerals(levelDetails.level)} ]
📈 مجموع التسبيحات والعبادات: ${toArabicNumerals(totalSum)} أثر مبارك
🌱 هنيئاً لمن أحيى السنن الشريفة وعمر يومه بالذكر الحكيم!
📱 مُرسل عبر تطبيق آجر - رفيقك المؤمن 💚`;

        if (badgeRef.current) {
            try {
                // Short timeout to guarantee ref layout
                await new Promise(r => setTimeout(r, 100));
                const dataUrl = await toPng(badgeRef.current, { cacheBust: true, backgroundColor: '#050505' });
                
                if (navigator.share) {
                    const blob = await (await fetch(dataUrl)).blob();
                    const file = new File([blob], 'ajar_impact_badge.png', { type: 'image/png' });
                    await navigator.share({
                        title: 'بطاقة شهادة الأثر الإيمانية',
                        text: shareText,
                        files: [file]
                    });
                } else {
                    const link = document.createElement('a');
                    link.download = `ajar_level_${levelDetails.level}_badge.png`;
                    link.href = dataUrl;
                    link.click();
                    alert('تم حفظ بطاقة الأثر الإيمانية في صورك بنجاح! 🖼️✨');
                }
            } catch (error) {
                console.log("PNG generation error, falling back to text", error);
                if (navigator.share) {
                    await navigator.share({ text: shareText });
                } else {
                    navigator.clipboard.writeText(shareText);
                    alert('تم نسخ تقرير الأثر الخاص بك إلى الحافظة لمشاركته مع من تحب! 📋💚');
                }
            }
        } else {
            if (navigator.share) {
                await navigator.share({ text: shareText });
            } else {
                navigator.clipboard.writeText(shareText);
                alert('تم نسخ تقرير الأثر الخاص بك إلى الحافظة! 📋💚');
            }
        }
        setIsSharing(false);
    };

    const filteredHistory = useMemo(() => {
        const history = profile.history || [];
        const uniqueHistory = history.filter((item, index, self) => 
            index === self.findIndex((t) => t.id === item.id)
        );
        if (filter === 'all') return uniqueHistory;
        return uniqueHistory.filter(item => item.type === filter);
    }, [profile.history, filter]);

    const getIcon = (type: string) => {
        switch (type) {
            case 'read': return <BookOpen className="w-5 h-5 text-emerald-400" />;
            case 'tasbih': return <RefreshCw className="w-5 h-5 text-blue-400" />;
            case 'dua': return <Zap className="w-5 h-5 text-purple-400" />;
            case 'prayer': return <CheckCircle2 className="w-5 h-5 text-amber-400" />;
            case 'achievement': return <Trophy className="w-5 h-5 text-yellow-500" />;
            default: return <Activity className="w-5 h-5 text-[var(--card-text-muted)]" />;
        }
    };

    const getTypeLabel = (type: string) => {
        switch (type) {
            case 'read': return 'قراءة';
            case 'tasbih': return 'أذكار';
            case 'dua': return 'دعاء';
            case 'prayer': return 'صلاة';
            case 'achievement': return 'إنجاز';
            default: return 'نشاط';
        }
    };

    return (
        <div className="h-full w-full relative bg-[var(--theme-primary)] text-[var(--card-text-muted)] overflow-hidden rtl font-sans bg-transparent">
            {/* Islamic Star Overlay Pattern */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] opacity-[0.025] mix-blend-overlay" />
                <div className="absolute top-20 right-5 w-[80vw] h-[80vw] bg-emerald-500/5 rounded-full blur-[140px] pointer-events-none" />
                <div className="absolute bottom-20 left-5 w-[60vw] h-[60vw] bg-blue-500/5 rounded-full blur-[120px] pointer-events-none" />
            </div>

            {/* Smart Reactive Header */}
            <motion.header 
                initial={false}
                animate={{ 
                    y: isHeaderVisible ? 0 : -100,
                    opacity: isHeaderVisible ? 1 : 0
                }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
                className="fixed top-0 inset-x-0 z-50 p-6 pt-12 flex flex-col gap-4 bg-gradient-to-b from-black via-black/90 to-transparent  border-b border-[var(--card-border)]"
            >
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        {onBack && <BackButton onClick={onBack} />}
                        <div className="flex flex-col items-start">
                            <span className="text-[9px] font-black text-emerald-400 uppercase tracking-[0.4em] mb-0.5">سجل الأعمال والأثر</span>
                            <h1 className="text-3xl font-black font-amiri text-[var(--card-text)] flex items-center gap-2">
                                سِجِلّ الأثر الإيماني 
                                <Sparkles className="w-5 h-5 text-yellow-500 animate-pulse" />
                            </h1>
                        </div>
                    </div>
                    
                    <div className="flex gap-2">
                        <button 
                            onClick={handleShareBadge}
                            disabled={isSharing}
                            className="w-10 h-10 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] flex items-center justify-center text-emerald-400 hover:bg-emerald-500/10 transition-colors active:scale-90"
                            title="مشاركة شهادة الأثر"
                        >
                            <Share2 className="w-5 h-5" />
                        </button>
                        
                        <button 
                            onClick={() => confirm('هل تريد مسح السجل بالكامل وتصفير الأثر الحالي؟ لا يمكن التراجع.') && setProfile(p => ({ ...p, history: [] }))}
                            className="w-10 h-10 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] flex items-center justify-center text-red-500/40 hover:text-red-500 transition-colors active:scale-90"
                            title="مسح السجل"
                        >
                            <Trash2 className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Simplified Chips with counters */}
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                    {(['all', 'read', 'tasbih', 'dua', 'prayer', 'achievement'] as const).map(f => {
                        const countInFilter = f === 'all' 
                            ? (profile.history || []).length 
                            : (profile.history || []).filter(item => item.type === f).length;
                        return (
                            <button 
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-5 py-2.5 rounded-full text-xs font-black transition-all border whitespace-nowrap flex items-center gap-1.5 ${filter === f ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-black border-transparent shadow-lg shadow-emerald-500/15 font-bold scale-102' : 'bg-[var(--card-bg)] text-[var(--card-text-muted)] border-[var(--card-border)] hover:border-gray-200 dark:hover:border-zinc-700'}`}
                            >
                                <span>{f === 'all' ? 'الكل' : getTypeLabel(f)}</span>
                                <span className={`text-[9px] px-1.5 py-0.5 rounded-md font-mono ${filter === f ? 'bg-gray-50 dark:bg-zinc-900 text-black' : 'bg-[var(--card-bg)] text-[var(--card-text-muted)]'}`}>
                                    {toArabicNumerals(countInFilter)}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </motion.header>

            {/* Scroll Container */}
            <div 
                ref={scrollContainerRef}
                className="h-full w-full overflow-y-auto px-4 md:px-6 pt-40 pb-36 no-scrollbar custom-scroll relative z-10 bg-transparent"
            >
                <div className="flex flex-col gap-6 pt-4">
                    
                    {/* UPGRADE 1: Gorgeous Spiritual Level & XP Progress Card */}
                    <div className="rounded-3xl bg-gradient-to-b from-white/[0.03] to-white/[0.01] border border-[var(--card-border)] p-6 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-32 h-full bg-gradient-to-r from-emerald-500/[0.02] to-transparent pointer-events-none" />
                        
                        <div className="flex flex-col md:flex-row items-center gap-6 justify-between text-right">
                            
                            {/* Level Visual Circular Progress */}
                            <div className="relative w-24 h-24 flex items-center justify-center">
                                {/* Back circle */}
                                <svg className="w-full h-full transform -rotate-90">
                                    <circle 
                                        cx="48" 
                                        cy="48" 
                                        r="42" 
                                        stroke="rgba(255,255,255,0.03)" 
                                        strokeWidth="8" 
                                        fill="transparent" 
                                    />
                                    {/* Active animated progress */}
                                    <motion.circle 
                                        cx="48" 
                                        cy="48" 
                                        r="42" 
                                        stroke="#10b981" 
                                        strokeWidth="8" 
                                        fill="transparent" 
                                        strokeDasharray={263}
                                        initial={{ strokeDashoffset: 263 }}
                                        animate={{ strokeDashoffset: 263 - (263 * levelDetails.progressPercent) / 100 }}
                                        transition={{ duration: 1, ease: "easeOut" }}
                                        strokeLinecap="round"
                                    />
                                </svg>
                                
                                <div className="absolute flex flex-col items-center justify-center">
                                    <span className="text-[10px] uppercase font-black text-[var(--card-text-muted)] font-mono tracking-wide">المستوى</span>
                                    <span className="text-3xl font-black text-[var(--card-text)] font-mono mt-0.5">{toArabicNumerals(levelDetails.level)}</span>
                                </div>
                            </div>

                            {/* Level Texts Info */}
                            <div className="flex-1 text-center md:text-right">
                                <span className={`px-3 py-1 text-[10px] font-black uppercase rounded-full border ${levelDetails.badgeColor}`}>
                                    {levelDetails.rankTitle}
                                </span>
                                
                                <h3 className="text-xl font-bold font-amiri text-[var(--card-text)] mt-3.5 mb-1">شهادة ورتبة الأثر الروحي</h3>
                                <p className="text-xs text-[var(--card-text-muted)] leading-relaxed max-w-sm mx-auto md:mx-0 font-medium">
                                    {levelDetails.rankDesc}
                                </p>

                                {/* XP progress bar under it */}
                                <div className="mt-4 flex items-center gap-3">
                                    <span className="text-[9px] font-mono text-[var(--card-text-muted)] truncate">
                                        {toArabicNumerals(levelDetails.xpInLevel)} / {toArabicNumerals(levelDetails.nextLevelXP)} XP
                                    </span>
                                    <div className="flex-1 h-2 bg-[var(--card-bg)] rounded-full overflow-hidden">
                                        <motion.div 
                                            initial={{ width: 0 }}
                                            animate={{ width: `${levelDetails.progressPercent}%` }}
                                            transition={{ duration: 0.8, ease: "easeOut" }}
                                            className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                                        />
                                    </div>
                                    <span className="text-[10px] font-mono text-emerald-400 font-bold">{toArabicNumerals(levelDetails.progressPercent)}%</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Bento Box Stats */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-4 text-right flex flex-col justify-between">
                            <span className="text-[10px] font-bold text-[var(--card-text-muted)] block mb-1">إجمالي التسبيحات</span>
                            <div className="flex items-baseline justify-between gap-1 mt-2">
                                <Award className="w-5 h-5 text-yellow-500/80" />
                                <span className="text-2xl font-black text-[var(--card-text)] font-mono">
                                    {toArabicNumerals(profile.totalCount || 0)}
                                </span>
                            </div>
                        </div>

                        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-4 text-right flex flex-col justify-between">
                            <span className="text-[10px] font-bold text-[var(--card-text-muted)] block mb-1">سلسلة الالتزام (أيام)</span>
                            <div className="flex items-baseline justify-between gap-1 mt-2">
                                <Sparkles className="w-5 h-5 text-orange-500/80" />
                                <span className="text-2xl font-black text-[var(--card-text)] font-mono">
                                    {toArabicNumerals(profile.streak || 0)}
                                </span>
                            </div>
                        </div>

                        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-4 text-right flex flex-col justify-between">
                            <span className="text-[10px] font-bold text-[var(--card-text-muted)] block mb-1">ورد اليوم الإيماني</span>
                            <div className="flex items-baseline justify-between gap-1 mt-2">
                                <Target className="w-5 h-5 text-emerald-500/80" />
                                <span className="text-2xl font-black text-[var(--card-text)] font-mono">
                                    {toArabicNumerals(
                                        Object.values(todayTaskStatus).filter(Boolean).length
                                    )} / {toArabicNumerals(6)}
                                </span>
                            </div>
                        </div>

                        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-3xl p-4 text-right flex flex-col justify-between">
                            <span className="text-[10px] font-bold text-[var(--card-text-muted)] block mb-1">الرتبة المعنوية</span>
                            <div className="flex items-baseline justify-between gap-1 mt-2">
                                <Trophy className="w-5 h-5 text-blue-400/80" />
                                <span className="text-sm font-black text-emerald-400 font-amiri leading-none">
                                    {levelDetails.rankTitle.split(' ')[0]}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* UPGRADE 2: Gorgeous Interactive Weekly Performance Chart */}
                    <div className="rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] p-5 relative overflow-hidden text-right">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-[var(--card-text-muted)]" />
                                <h4 className="text-sm font-black font-amiri text-[var(--card-text)]">الأثر الإيماني للأسبوع الحالي</h4>
                            </div>
                            <span className="text-[9px] font-black tracking-widest uppercase font-mono text-emerald-400">7-DAY WORSHIP ACTIVITY</span>
                        </div>

                        {/* Responsive Glowing Vertical Bar Chart */}
                        <div className="h-32 flex items-end justify-between gap-2.5 px-2 pt-4 border-b border-[var(--card-border)]">
                            {weeklyData.map((day, idx) => {
                                // Calculate height percentage matching count
                                const pct = (day.count / maxWeeklyCount) * 100;
                                const heightVal = Math.max(8, pct); // fallback minimum height for visibility
                                
                                return (
                                    <div key={day.dateString} className="flex-1 flex flex-col items-center h-full group pb-1 justify-end relative">
                                        {/* Float hover bubble */}
                                        <div className="absolute -top-7 scale-0 group-hover:scale-100 transition-all duration-150 bg-white dark:bg-black border border-[var(--card-border)] px-2 py-1 rounded-lg text-[9px] text-[var(--card-text)] whitespace-nowrap z-30 pointer-events-none">
                                            {toArabicNumerals(day.count)} أعمال ({toArabicNumerals(day.points)} XP)
                                        </div>

                                        {/* Column bar graph */}
                                        <motion.div 
                                            initial={{ height: 0 }}
                                            animate={{ height: `${heightVal}%` }}
                                            transition={{ duration: 0.6, delay: idx * 0.05 }}
                                            className={`w-full rounded-t-full relative ${
                                                day.isToday 
                                                    ? 'bg-gradient-to-t from-emerald-500 to-teal-400 shadow-[0_0_15px_rgba(16,185,129,0.3)]' 
                                                    : day.count > 0 
                                                        ? 'bg-gradient-to-t from-emerald-500/40 to-teal-400/40' 
                                                        : 'bg-[var(--card-bg)]'
                                            }`}
                                        >
                                            {day.count > 0 && (
                                                <div className="absolute top-1 inset-x-0 mx-auto w-1 h-1 bg-[var(--card-bg)] rounded-full animate-pulse" />
                                            )}
                                        </motion.div>

                                        {/* X Axis Day Label */}
                                        <span className={`text-[9px] font-black mt-2 font-amiri ${day.isToday ? 'text-emerald-400 font-bold' : 'text-[var(--card-text-muted)]'}`}>
                                            {day.dayName}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* UPGRADE 3: Daily Spiritual Challenges Checklists (مهام المؤمن) */}
                    <div className="rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] p-6 text-right">
                        <div className="flex items-center gap-2 mb-4">
                            <ListTodo className="w-5 h-5 text-emerald-400" />
                            <h3 className="text-md font-black font-amiri text-[var(--card-text)]">مهام ورياضات المؤمن اليومية</h3>
                        </div>
                        <p className="text-xs text-[var(--card-text-muted)] mb-4 font-medium leading-relaxed">
                            أنجز رياضتك الإيمانية واكسب عظيم الثواب، وسيتم زيادة رتبة الأثر الروحي والـ XP تلقائياً.
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            
                            {/* Mission 1: Quran Ward */}
                            <div className={`p-4 rounded-3xl border flex items-center justify-between gap-4 transition-all ${todayTaskStatus.quran ? 'bg-emerald-500/[0.03] border-emerald-500/20' : 'bg-[var(--card-bg)] border-[var(--card-border)]'}`}>
                                <div className="flex items-center gap-3">
                                    <div className={`w-9 h-9 rounded-2xl flex items-center justify-center text-lg ${todayTaskStatus.quran ? 'bg-emerald-500/10 text-emerald-400' : 'bg-[var(--card-bg)] text-[var(--card-text-muted)]'}`}>
                                        <BookOpen size={16} />
                                    </div>
                                    <div className="text-right">
                                        <h4 className="text-xs font-black text-[var(--card-text)]">قراءة الورد القرآني اليومي</h4>
                                        <span className="text-[9px] text-[var(--card-text-muted)] font-medium">قراءة سورة أو آيات مباركة اليوم</span>
                                    </div>
                                </div>
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center border ${todayTaskStatus.quran ? 'bg-emerald-500 border-emerald-500 text-black' : 'border-[var(--card-border)] text-[var(--card-text-muted)]'}`}>
                                    <Check size={12} strokeWidth={3} />
                                </div>
                            </div>

                            {/* Mission 2: Tasbih */}
                            <div className={`p-4 rounded-3xl border flex items-center justify-between gap-4 transition-all ${todayTaskStatus.tasbih ? 'bg-emerald-500/[0.03] border-emerald-500/20' : 'bg-[var(--card-bg)] border-[var(--card-border)]'}`}>
                                <div className="flex items-center gap-3">
                                    <div className={`w-9 h-9 rounded-2xl flex items-center justify-center text-lg ${todayTaskStatus.tasbih ? 'bg-emerald-500/10 text-emerald-400' : 'bg-[var(--card-bg)] text-[var(--card-text-muted)]'}`}>
                                        <RefreshCw size={14} />
                                    </div>
                                    <div className="text-right">
                                        <h4 className="text-xs font-black text-[var(--card-text)]">مجلس الذكر والتسبيح</h4>
                                        <span className="text-[9px] text-[var(--card-text-muted)] font-medium">ترديد الأذكار والأوراد اليومية</span>
                                    </div>
                                </div>
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center border ${todayTaskStatus.tasbih ? 'bg-emerald-500 border-emerald-500 text-black' : 'border-[var(--card-border)] text-[var(--card-text-muted)]'}`}>
                                    <Check size={12} strokeWidth={3} />
                                </div>
                            </div>

                            {/* Mission 3: Prayers completed */}
                            <div className={`p-4 rounded-3xl border flex items-center justify-between gap-4 transition-all ${todayTaskStatus.prayer ? 'bg-emerald-500/[0.03] border-emerald-500/20' : 'bg-[var(--card-bg)] border-[var(--card-border)]'}`}>
                                <div className="flex items-center gap-3">
                                    <div className={`w-9 h-9 rounded-2xl flex items-center justify-center text-lg ${todayTaskStatus.prayer ? 'bg-emerald-500/10 text-emerald-400' : 'bg-[var(--card-bg)] text-[var(--card-text-muted)]'}`}>
                                        <CheckCircle2 size={16} />
                                    </div>
                                    <div className="text-right">
                                        <h4 className="text-xs font-black text-[var(--card-text)]">الحفاظ على الصلوات المفروضة</h4>
                                        <span className="text-[9px] text-[var(--card-text-muted)] font-medium">أداء الصلوات الخمس في وقتها</span>
                                    </div>
                                </div>
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center border ${todayTaskStatus.prayer ? 'bg-emerald-500 border-emerald-500 text-black' : 'border-[var(--card-border)] text-[var(--card-text-muted)]'}`}>
                                    <Check size={12} strokeWidth={3} />
                                </div>
                            </div>

                            {/* Mission 4: Morning Evening Azkar */}
                            <div className={`p-4 rounded-3xl border flex items-center justify-between gap-4 transition-all ${todayTaskStatus.morning_evening ? 'bg-emerald-500/[0.03] border-emerald-500/20' : 'bg-[var(--card-bg)] border-[var(--card-border)]'}`}>
                                <div className="flex items-center gap-3">
                                    <div className={`w-9 h-9 rounded-2xl flex items-center justify-center text-lg ${todayTaskStatus.morning_evening ? 'bg-emerald-500/10 text-emerald-400' : 'bg-[var(--card-bg)] text-[var(--card-text-muted)]'}`}>
                                        <Zap size={14} />
                                    </div>
                                    <div className="text-right">
                                        <h4 className="text-xs font-black text-[var(--card-text)] font-amiri">حصن المسلم وأذكاره</h4>
                                        <span className="text-[9px] text-[var(--card-text-muted)] font-medium">أذكار الصباح والمساء المأثورة</span>
                                    </div>
                                </div>
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center border ${todayTaskStatus.morning_evening ? 'bg-emerald-500 border-emerald-500 text-black' : 'border-[var(--card-border)] text-[var(--card-text-muted)]'}`}>
                                    <Check size={12} strokeWidth={3} />
                                </div>
                            </div>

                            {/* Mission 5: Custom Duha / Night prayer with manual toggle */}
                            <div 
                                onClick={() => handleCompleteManualTask('duha_night', 'صلاة الضحى أو النوافل', 50)}
                                className={`p-4 rounded-3xl border flex items-center justify-between gap-4 transition-all cursor-pointer select-none active:scale-98 ${todayTaskStatus.duha_night ? 'bg-indigo-500/[0.03] border-indigo-500/20' : 'bg-[var(--card-bg)] border-[var(--card-border)] hover:border-gray-200 dark:hover:border-zinc-700'}`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`w-9 h-9 rounded-2xl flex items-center justify-center text-lg ${todayTaskStatus.duha_night ? 'bg-indigo-500/10 text-indigo-400' : 'bg-[var(--card-bg)] text-[var(--card-text-muted)]'}`}>
                                        <Calendar size={15} />
                                    </div>
                                    <div className="text-right">
                                        <h4 className="text-xs font-black text-[var(--card-text)]">صلاة الضحى والقيام والنوافل</h4>
                                        <span className="text-[9px] text-[var(--card-text-muted)] font-medium">انقر لتأكيد الأداء لشحذ الروح (+٥٠ نقطة)</span>
                                    </div>
                                </div>
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center border transition-all ${todayTaskStatus.duha_night ? 'bg-indigo-500 border-indigo-500 text-[var(--card-text)]' : 'border-[var(--card-border)] text-[var(--card-text-muted)]'}`}>
                                    {todayTaskStatus.duha_night ? <Check size={12} strokeWidth={3} /> : <PlusCircleIcon />}
                                </div>
                            </div>

                            {/* Mission 6: Charity of the Day */}
                            <div 
                                onClick={() => handleCompleteManualTask('charity_kindness', 'صدقة اليوم وعمل الخير', 50)}
                                className={`p-4 rounded-3xl border flex items-center justify-between gap-4 transition-all cursor-pointer select-none active:scale-98 ${todayTaskStatus.charity_kindness ? 'bg-amber-500/[0.03] border-amber-500/20' : 'bg-[var(--card-bg)] border-[var(--card-border)] hover:border-gray-200 dark:hover:border-zinc-700'}`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`w-9 h-9 rounded-2xl flex items-center justify-center text-lg ${todayTaskStatus.charity_kindness ? 'bg-amber-500/10 text-amber-400' : 'bg-[var(--card-bg)] text-[var(--card-text-muted)]'}`}>
                                        <Heart size={14} className="text-amber-400" />
                                    </div>
                                    <div className="text-right">
                                        <h4 className="text-xs font-black text-[var(--card-text)] font-amiri">صدقة وصلة رحم وجبر خواطر</h4>
                                        <span className="text-[9px] text-[var(--card-text-muted)] font-medium font-amiri">انقر لتسجيل عمل خير خفي اليوم (+٥٠ نقطة)</span>
                                    </div>
                                </div>
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center border transition-all ${todayTaskStatus.charity_kindness ? 'bg-amber-500 border-amber-500 text-black' : 'border-[var(--card-border)] text-[var(--card-text-muted)]'}`}>
                                    {todayTaskStatus.charity_kindness ? <Check size={12} strokeWidth={3} /> : <PlusCircleIcon />}
                                </div>
                            </div>

                        </div>
                    </div>

                    {/* Timeline List Header */}
                    <div className="flex items-center justify-between border-t border-[var(--card-border)] pt-6 mt-2">
                        <div className="flex items-center gap-2">
                            <History className="w-4 h-4 text-[var(--card-text-muted)]" />
                            <h3 className="text-lg font-black font-amiri text-[var(--card-text)]">الجدول الزمني للأنشطة والآثار</h3>
                        </div>
                        <span className="text-[10px] font-black text-[var(--card-text-muted)] font-mono tracking-wider">LATEST ACTIVITIES</span>
                    </div>

                    {/* Logs List Section */}
                    {filteredHistory.length === 0 ? (
                        <motion.div 
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex flex-col items-center justify-center py-20 text-center border border-[var(--card-border)] rounded-3xl bg-[var(--card-bg)] p-6"
                        >
                            <div className="w-16 h-16 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] flex items-center justify-center mb-4">
                                <Layers className="w-6 h-6 text-[var(--card-text-muted)]" />
                            </div>
                            <h3 className="text-base font-black font-amiri text-[var(--card-text-muted)]">السجل فارغ حالياً</h3>
                            <p className="text-xs font-bold text-[var(--card-text-muted)] mt-1">لم تسجل أي طاعة اليوم، يمكنك البدء فوراً بالتسبيح أو القراءة</p>
                        </motion.div>
                    ) : (
                        <div className="grid grid-cols-1 gap-3">
                            <AnimatePresence mode="popLayout">
                                {filteredHistory.map((item, i) => {
                                    const isSelected = selectedDetailTask === item.id;
                                    return (
                                        <motion.div 
                                            key={item.id}
                                            layout
                                            initial={{ opacity: 0, scale: 0.96, y: 10 }}
                                            animate={{ opacity: 1, scale: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.92, y: -10 }}
                                            transition={{ type: "spring", stiffness: 350, damping: 30 }}
                                            onClick={() => setSelectedDetailTask(isSelected ? null : item.id)}
                                            className={`relative flex flex-col bg-[var(--card-bg)] border hover:bg-gray-50 dark:hover:bg-zinc-800 cursor-pointer rounded-3xl overflow-hidden transition-all ${isSelected ? 'border-emerald-500/20 bg-emerald-500/[0.02]' : 'border-[var(--card-border)]'}`}
                                        >
                                            <div className="flex items-center gap-4 p-5">
                                                <div className="w-12 h-12 rounded-2xl bg-[var(--card-bg)] flex items-center justify-center border border-[var(--card-border)]">
                                                    {getIcon(item.type)}
                                                </div>
                                                
                                                <div className="flex-1 min-w-0 text-right">
                                                    <div className="flex items-center justify-between gap-2 mb-0.5">
                                                        <div className="flex items-center gap-1.5">
                                                            <span className={`w-1.5 h-1.5 rounded-full ${
                                                                item.type === 'read' ? 'bg-emerald-500' :
                                                                item.type === 'tasbih' ? 'bg-blue-500' :
                                                                item.type === 'dua' ? 'bg-purple-500' :
                                                                'bg-[var(--card-bg)]'
                                                            }`} />
                                                            <p className="text-[9px] font-black uppercase text-[var(--card-text-muted)] tracking-widest">{getTypeLabel(item.type)}</p>
                                                        </div>
                                                        <span className="text-[9px] font-bold text-[var(--card-text-muted)] font-mono tracking-tighter" dir="ltr">
                                                            {toArabicNumerals(new Date(item.timestamp).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }))}
                                                        </span>
                                                    </div>
                                                    
                                                    <h3 className="text-sm font-black font-amiri text-[var(--card-text)] truncate">{item.target}</h3>
                                                    <p className="text-[10px] text-[var(--card-text-muted)] truncate font-semibold mt-0.5">{item.detail}</p>
                                                </div>

                                                <div className="text-center pl-1">
                                                    <p className="text-xs font-black text-emerald-400 font-mono">+{toArabicNumerals(item.value || 10)} XP</p>
                                                </div>
                                            </div>

                                            {/* Expandable Info Detail Box */}
                                            {isSelected && (
                                                <motion.div 
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: "auto", opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    className="border-t border-[var(--card-border)] bg-gray-50 dark:bg-zinc-900 p-4 text-right flex flex-col gap-2"
                                                >
                                                    <div className="flex justify-between items-center text-[10px] text-[var(--card-text-muted)]">
                                                        <span>تاريخ الأثر: {toArabicNumerals(new Date(item.timestamp).toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }))}</span>
                                                        <span>رمز النشاط: #{item.id.slice(0, 8)}</span>
                                                    </div>
                                                    <p className="text-xs text-emerald-400 font-medium font-amiri leading-relaxed mt-1">
                                                        ﴿وَمَا تَفْعَلُوا مِنْ خَيْرٍ يَعْلَمْهُ اللَّهُ﴾ • هنيئاً لك هذا العمل المبارك الموثق برحلتك النورانية الخاصة.
                                                    </p>
                                                </motion.div>
                                            )}
                                        </motion.div>
                                    );
                                })}
                            </AnimatePresence>

                            {/* End of Log Marker */}
                            <div className="flex flex-col items-center py-10">
                                <div className="w-1 h-8 bg-[var(--card-bg)] rounded-full" />
                                <p className="text-[9px] font-black text-[var(--card-text-muted)] uppercase tracking-[0.5em] mt-5">نهاية الجدول الزمني</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* UPGRADE 4: HIDDEN PREVIEW CARD FOR HTML-TO-IMAGE EXPORT */}
            <div className="absolute top-[9999px] left-[9999y] pointer-events-none opacity-0">
                <div 
                    ref={badgeRef}
                    className="w-[400px] bg-gradient-to-b from-[#080d0d] to-[#040606] border-4 border-emerald-500/20 p-8 rounded-3xl text-right font-sans relative overflow-hidden"
                    style={{ direction: 'rtl' }}
                >
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] opacity-[0.03]" />
                    <div className="absolute top-10 left-10 w-32 h-32 bg-emerald-500/5 rounded-full blur-[50px] pointer-events-none" />
                    
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-[var(--card-border)] pb-6 mb-6">
                        <div>
                            <span className="text-[10px] font-black text-emerald-400 block tracking-widest uppercase">وثيقة حضور الأثر</span>
                            <h2 className="text-2xl font-black font-amiri text-[var(--card-text)] mt-1">تطبيق آجر الإيماني</h2>
                        </div>
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 flex items-center justify-center border border-emerald-500/30">
                            <Sparkles className="w-6 h-6 text-emerald-400" />
                        </div>
                    </div>

                    {/* Content */}
                    <div className="space-y-6">
                        <div className="text-center bg-[var(--card-bg)] border border-[var(--card-border)] p-5 rounded-3xl">
                            <span className="text-[10px] font-bold text-[var(--card-text-muted)] block tracking-widest uppercase">اسم الذاكر</span>
                            <h1 className="text-3xl font-black font-amiri text-[var(--card-text)] mt-1">{profile.name || 'عبد الله'}</h1>
                            
                            <div className="mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-black">
                                <Award size={14} />
                                <span>{levelDetails.rankTitle} • مستوى {toArabicNumerals(levelDetails.level)}</span>
                            </div>
                        </div>

                        {/* Stats mini grid */}
                        <div className="grid grid-cols-2 gap-3 text-right">
                            <div className="bg-[var(--card-bg)] border border-[var(--card-border)] p-4 rounded-2xl">
                                <span className="text-[10px] text-[var(--card-text-muted)] block">إجمالي التسبيحات</span>
                                <span className="text-xl font-bold text-[var(--card-text)] font-mono block mt-1">{toArabicNumerals(profile.totalCount || 0)}</span>
                            </div>
                            <div className="bg-[var(--card-bg)] border border-[var(--card-border)] p-4 rounded-2xl">
                                <span className="text-[10px] text-[var(--card-text-muted)] block">مجموع الـ XP</span>
                                <span className="text-xl font-bold text-emerald-400 font-mono block mt-1">{toArabicNumerals(calculatedXP)} XP</span>
                            </div>
                        </div>

                        {/* Spiritual Blessing Quran Quote */}
                        <div className="bg-emerald-500/[0.02] border border-emerald-500/10 p-5 rounded-2xl relative text-center">
                            <span className="absolute top-2 left-2 text-emerald-500/5">
                                <Quote size={40} className="rotate-180" />
                            </span>
                            <p className="text-xs text-[var(--card-text-muted)] italic leading-relaxed font-amiri">
                                "وَأَن لَّيْسَ لِلْإِنسَانِ إِلَّا مَا سَعَىٰ ۝ وَأَنَّ سَعْيَهُ سَوْفَ يُرَىٰ"
                            </p>
                            <span className="text-[8px] text-[var(--card-text-muted)] block mt-2">سورة النجم</span>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between border-t border-[var(--card-border)] pt-6 mt-6 text-[10px] text-[var(--card-text-muted)]">
                        <span>أحيى الله قلبك بنور الإيمان 🤍</span>
                        <span className="font-mono">ajar_app</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Simple clean inline icon sub-component
const PlusCircleIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3" className="text-[var(--card-text-muted)] hover:text-[var(--card-text-muted)]">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
);

export default LogTab;
