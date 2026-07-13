import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    BookOpen, Sparkles, Heart, Compass, Radio, Zap,
    CircleDashed, Volume2, Gift, ListTodo, Search, Calendar as CalendarIcon, Award 
} from 'lucide-react';
import { Tab, Profile, Settings, QuranUserData } from '../../types';
import useLocalStorage from '../../hooks/useLocalStorage';
import { logActivity } from '../../services/activityService';

interface QuickActionsProps {
    onNavigate: (tab: Tab, params?: any) => void;
    onNavigateView?: (view: any) => void;
    profile?: Profile;
    setProfile?: any;
    settings?: Settings;
}

const SURAH_NAMES_AR = [
    "", "الفاتحة", "البقرة", "آل عمران", "النساء", "المائدة", "الأنعام", "الأعراف", "الأنفال", "التوبة", "يونس", "هود",
    "يوسف", "الرعد", "إبراهيم", "الحجر", "النحل", "الإسراء", "الكهف", "مريم", "طه", "الأنبياء", "الحج", "المؤمنون",
    "النور", "الفرقان", "الشعراء", "النمل", "القصص", "العنكبوت", "الروم", "لقمان", "السجدة", "الأحزاب", "سبأ",
    "فاطر", "يس", "الصافات", "ص", "الزمر", "غافر", "فصلت", "الشورى", "الزخرف", "الدخان", "الجاثية", "الأحقاف",
    "محمد", "الفتح", "الحجرات", "ق", "الذاريات", "الطور", "النجم", "القمر", "الرحمن", "الواقعة", "الحديد", "المجادلة",
    "الحشر", "الممتحنة", "الصف", "الجمعة", "المنافقون", "التغابن", "الطلاق", "التحريم", "الملك", "القلم", "الحاقة",
    "المعارج", "نوح", "الجن", "المزمل", "المدثر", "القيامة", "الإنسان", "المرسلات", "النبأ", "النازعات", "عبس",
    "التكوير", "الانفطار", "المطففين", "الانشقاق", "البروج", "الطارق", "الأعلى", "الغاشية", "الفجر", "البلد",
    "الشمس", "الليل", "الضحى", "الشرح", "التين", "العلق", "القدر", "البينة", "الزلزلة", "العاديات", "القارعة",
    "التكاثر", "العصر", "الهمزة", "الفيل", "قريش", "الماعون", "الكوثر", "الكافرون", "النصر", "المسد", "الإخلاص",
    "الفلق", "الناس"
];

export const QuickActions: React.FC<QuickActionsProps> = ({ onNavigate, onNavigateView, profile, setProfile, settings }) => {
    const isEnglish = settings?.language === 'en';
    const isAr = !isEnglish;
    
    // Retrieve Quran user progress
    const [rawQuranData] = useLocalStorage<QuranUserData>('quranUserData_v3', { 
        khatmah: { active: false, startDate: null, lastRead: null, targetDays: 30, history: [] }, 
        highlights: {}, notes: {}, bookmarks: [], history: [], 
        stats: { totalReadingMinutes: 0, totalListeningMinutes: 0, surahsCompleted: 0, ayahsRead: 0 } 
    });

    const quranData = useMemo(() => {
        return {
            khatmah: { active: false, startDate: null, lastRead: null, targetDays: 30, history: [], ...(rawQuranData?.khatmah || {}) },
            highlights: rawQuranData?.highlights || {},
            notes: rawQuranData?.notes || {},
            bookmarks: rawQuranData?.bookmarks || [],
            history: rawQuranData?.history || [],
            stats: { totalReadingMinutes: 0, totalListeningMinutes: 0, surahsCompleted: 0, ayahsRead: 0, ...(rawQuranData?.stats || {}) }
        };
    }, [rawQuranData]);

    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 60000);
        return () => clearInterval(timer);
    }, []);

    // Check if it's Friday
    const isFriday = currentTime.getDay() === 5;

    // Smart Quran subtitle state
    const getQuranSubtitle = () => {
        if (isFriday) {
            return isEnglish ? "Al-Kahf Sunnah 📖" : "سورة الكهف 📖";
        }
        if (quranData?.khatmah?.lastRead?.surah) {
            const surahNum = quranData.khatmah.lastRead.surah;
            const surahName = SURAH_NAMES_AR[surahNum] || "الفاتحة";
            return isEnglish ? `Resume: S. ${surahNum}` : `واصل: سورة ${surahName}`;
        }
        return isEnglish ? "Daily Recitation" : "الورد اليومي";
    };

    // Time-based Azkar recommendation
    const getRecommendedDhikr = () => {
        const hour = currentTime.getHours();
        if (hour >= 5 && hour < 12) {
            return { 
                label: isEnglish ? 'Morning Azkar' : 'أذكار الصباح', 
                sub: isEnglish ? 'Start your day' : 'نور لصحوة يومك',
                color: 'from-amber-500/20 to-orange-500/10 text-amber-400 border-amber-500/25'
            };
        } else if (hour >= 12 && hour < 15) {
            return { 
                label: isEnglish ? 'Post-Prayer' : 'أذكار الصلاة', 
                sub: isEnglish ? 'Seek forgiveness' : 'استغفار بعد الفرض',
                color: 'from-emerald-500/20 to-teal-500/10 text-emerald-400 border-emerald-500/25'
            };
        } else if (hour >= 15 && hour < 19) {
            return { 
                label: isEnglish ? 'Evening Azkar' : 'أذكار المساء', 
                sub: isEnglish ? 'Fortify your soul' : 'حصنك في الغسق',
                color: 'from-rose-500/20 to-orange-500/10 text-rose-400 border-rose-500/25'
            };
        } else {
            return { 
                label: isEnglish ? 'Sleep Azkar' : 'أذكار النوم', 
                sub: isEnglish ? 'Peace & tranquility' : 'سكينة قبل المنام',
                color: 'from-purple-500/20 to-indigo-500/10 text-purple-400 border-purple-500/25'
            };
        }
    };

    const dhikrRec = getRecommendedDhikr();

    // Configuration flags from settings
    const hiddenActions = settings?.hiddenQuickActions || [];
    const quickActionsStyle = settings?.quickActionsStyle || 'default';

    // 13 Smart Actions tailored for mobile viewports
    const actionsList = [
        {
            id: 'quran',
            label: isEnglish ? 'Quran' : 'المصحف',
            sub: getQuranSubtitle(),
            icon: <BookOpen className="w-5 h-5" />,
            colorClass: 'text-emerald-400',
            bgGradient: isFriday 
                ? 'from-amber-500/15 to-emerald-500/5 border-amber-500/30' 
                : 'from-emerald-500/15 to-teal-500/5 border-emerald-500/20',
            glowColor: isFriday ? 'rgba(245,158,11,0.25)' : 'rgba(16,185,129,0.2)',
            badge: isFriday ? (isEnglish ? 'Friday' : 'الجمعة ✦') : null,
            tab: 'quran' as Tab,
            actionType: 'tab'
        },
        {
            id: 'tasbih',
            label: isEnglish ? 'Tasbih' : 'السبحة',
            sub: isEnglish ? 'Keep in touch' : 'عداد الذكر التفاعلي',
            icon: <CircleDashed className="w-5 h-5" />,
            colorClass: 'text-amber-400',
            bgGradient: 'from-amber-500/15 to-yellow-500/5 border-amber-500/20',
            glowColor: 'rgba(245,158,11,0.2)',
            badge: null,
            tab: 'tasbih' as Tab,
            actionType: 'tab'
        },
        {
            id: 'duas',
            label: dhikrRec.label,
            sub: dhikrRec.sub,
            icon: <Heart className="w-5 h-5" />,
            colorClass: dhikrRec.color.split(' ')[1],
            bgGradient: dhikrRec.color.split(' ').slice(0, 2).join(' '),
            glowColor: 'rgba(244,63,94,0.2)',
            badge: isEnglish ? 'Rec' : 'موصى به',
            tab: 'duas' as Tab,
            actionType: 'tab'
        },
        {
            id: 'audio',
            label: isEnglish ? 'Quran Audio' : 'القرآن الصوتي',
            sub: isEnglish ? 'Famous Reciters' : 'مشاهير القراء والخطب',
            icon: <Volume2 className="w-5 h-5" />,
            colorClass: 'text-emerald-400',
            bgGradient: 'from-emerald-500/15 to-teal-500/5 border-emerald-500/20',
            glowColor: 'rgba(16,185,129,0.2)',
            badge: null,
            tab: 'audio' as Tab,
            actionType: 'tab'
        },
        {
            id: 'qibla',
            label: isEnglish ? 'Qibla' : 'القبلة',
            sub: isEnglish ? 'Accurate compass' : 'بوصلة اتجاه الصلاة',
            icon: <Compass className="w-5 h-5" />,
            colorClass: 'text-rose-400',
            bgGradient: 'from-rose-500/15 to-red-500/5 border-rose-500/20',
            glowColor: 'rgba(244,63,94,0.2)',
            badge: null,
            view: 'qibla',
            actionType: 'view'
        },
        {
            id: 'quran_radio',
            label: isEnglish ? 'Quran Radio' : 'راديو القرآن',
            sub: isEnglish ? 'Live Quran Station' : 'البث المباشر والإذاعات',
            icon: <Radio className="w-5 h-5" />,
            colorClass: 'text-emerald-400',
            bgGradient: 'from-emerald-500/15 to-green-500/5 border-emerald-500/20',
            glowColor: 'rgba(16,185,129,0.2)',
            badge: null,
            view: 'quran_radio',
            actionType: 'view'
        },
        {
            id: 'hijri_calendar',
            label: isEnglish ? 'Calendar' : 'التقويم الهجري',
            sub: isEnglish ? 'Islamic Occasions' : 'المناسبات والأيام البيض',
            icon: <CalendarIcon className="w-5 h-5" />,
            colorClass: 'text-sky-400',
            bgGradient: 'from-sky-500/15 to-blue-500/5 border-sky-500/20',
            glowColor: 'rgba(56,189,248,0.2)',
            badge: null,
            view: 'calendar',
            actionType: 'view'
        },
        {
            id: 'sunnah_guide',
            label: isEnglish ? 'Sunnah Guide' : 'دليل السنن',
            sub: isEnglish ? 'Track Sunnan & Rewards' : 'السنن اليومية والمؤكدة',
            icon: <ListTodo className="w-5 h-5" />,
            colorClass: 'text-purple-400',
            bgGradient: 'from-purple-500/15 to-indigo-500/5 border-purple-500/20',
            glowColor: 'rgba(168,85,247,0.2)',
            badge: null,
            view: 'sunnah_guide',
            actionType: 'view'
        },
        {
            id: 'hadith_search',
            label: isEnglish ? 'Hadith Search' : 'البحث بالحديث',
            sub: isEnglish ? 'Verify with Dorar' : 'البحث والتحقق من الأحاديث',
            icon: <Search className="w-5 h-5" />,
            colorClass: 'text-cyan-400',
            bgGradient: 'from-cyan-500/15 to-teal-500/5 border-cyan-500/20',
            glowColor: 'rgba(6,182,212,0.2)',
            badge: null,
            view: 'hadith_search',
            actionType: 'view'
        },
        {
            id: 'asmaul_husna',
            label: isEnglish ? '99 Names' : 'الأسماء الحسنى',
            sub: isEnglish ? 'Ponder and Pray' : 'أسماء الله الـ99 ومعانيها',
            icon: <Award className="w-5 h-5" />,
            colorClass: 'text-amber-400',
            bgGradient: 'from-amber-500/15 to-orange-500/5 border-amber-500/20',
            glowColor: 'rgba(245,158,11,0.2)',
            badge: null,
            view: 'asmaul_husna',
            actionType: 'view'
        },
        {
            id: 'random_ayah',
            label: isEnglish ? 'Random Ayah' : 'آية عشوائية',
            sub: isEnglish ? 'Ponder on Ayat' : 'آيات التدبر اليومي العطرة',
            icon: <BookOpen className="w-5 h-5 text-amber-400" />,
            colorClass: 'text-amber-400',
            bgGradient: 'from-amber-500/15 to-yellow-500/5 border-amber-500/20',
            glowColor: 'rgba(245,158,11,0.2)',
            badge: null,
            event: 'open-random-ayah',
            actionType: 'event'
        },
        {
            id: 'random_dua',
            label: isEnglish ? 'Random Dua' : 'دعاء عشوائي',
            sub: isEnglish ? 'Ponder on Duas' : 'أدعية وأذكار مستحبة هادفة',
            icon: <Heart className="w-5 h-5 text-rose-400" />,
            colorClass: 'text-rose-400',
            bgGradient: 'from-rose-500/15 to-orange-500/5 border-rose-500/20',
            glowColor: 'rgba(244,63,94,0.2)',
            badge: null,
            event: 'open-random-dua',
            actionType: 'event'
        },
        {
            id: 'good_deed',
            label: isEnglish ? 'Good Deed' : 'عمل صالح',
            sub: isEnglish ? 'Daily Challenge' : 'تحدي عمل صالح يومي كريم',
            icon: <Gift className="w-5 h-5 text-purple-400" />,
            colorClass: 'text-purple-400',
            bgGradient: 'from-purple-500/15 to-pink-500/5 border-purple-500/20',
            glowColor: 'rgba(168,85,247,0.2)',
            badge: null,
            event: 'open-good-deed',
            actionType: 'event'
        }
    ];

    // Filter by hidden actions
    const renderedActions = actionsList.filter(act => !hiddenActions.includes(act.id));
    
    // Default fallback if all are hidden
    const finalActions = renderedActions.length > 0 ? renderedActions : actionsList.slice(0, 4);

    const handleActionClick = (action: typeof actionsList[0]) => {
        if ('vibrate' in navigator) navigator.vibrate(10);
        
        if (profile && setProfile) {
            logActivity(profile, setProfile, {
                type: 'action',
                target: action.label,
                detail: `استخدم الاختصار السريع الذكي: ${action.label}`
            });
        }

        if (action.actionType === 'tab') {
            onNavigate(action.tab!);
        } else if (action.actionType === 'view') {
            if (onNavigateView) {
                onNavigateView(action.view!);
            } else {
                onNavigate('home');
                setTimeout(() => {
                    window.dispatchEvent(new CustomEvent("set-home-view", { detail: action.view }));
                }, 50);
            }
        } else if (action.actionType === 'event') {
            window.dispatchEvent(new CustomEvent(action.event!));
        }
    };

    // Styling configuration
    const getButtonStyle = (action: typeof actionsList[0]) => {
        switch (quickActionsStyle) {
            case 'classic_emerald':
                return {
                    buttonClass: 'bg-emerald-950/20 hover:bg-emerald-900/30 border border-emerald-500/15 hover:border-emerald-400/30 shadow-[inset_0_1px_1px_rgba(255,255,255,0.01),0_4px_10px_rgba(16,185,129,0.05)]',
                    iconClass: 'bg-emerald-500/20 text-yellow-400 border border-emerald-500/30',
                    iconGlow: 'rgba(234,179,8,0.15)',
                    badgeClass: 'bg-yellow-500 text-black border border-yellow-400/20 font-black'
                };
            case 'minimal_glass':
                return {
                    buttonClass: 'bg-white/[0.02] hover:bg-white/[0.06] border border-white/[0.05] hover:border-white/10 shadow-none',
                    iconClass: 'bg-white/5 text-white border border-white/10',
                    iconGlow: 'rgba(255,255,255,0)',
                    badgeClass: 'bg-white text-black border border-white/15'
                };
            case 'neon_glow':
                return {
                    buttonClass: 'bg-black/45 hover:bg-black/60 border border-[var(--theme-accent)]/20 hover:border-[var(--theme-accent)]/45 shadow-[0_0_15px_rgba(var(--theme-accent-rgb),0.1)]',
                    iconClass: 'bg-[var(--theme-accent)]/15 text-[var(--theme-accent)] border border-[var(--theme-accent)]/30',
                    iconGlow: 'var(--theme-accent-glow)',
                    badgeClass: 'bg-[var(--theme-accent)] text-white border border-[var(--theme-accent)]/30 animate-pulse'
                };
            case 'default':
            default:
                return {
                    buttonClass: 'bg-zinc-900/55 hover:bg-zinc-900/75 border border-white/[0.04] hover:border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.02),0_4px_12px_rgba(0,0,0,0.2)]',
                    iconClass: `bg-gradient-to-tr ${action.bgGradient} ${action.colorClass} border`,
                    iconGlow: action.glowColor,
                    badgeClass: 'bg-gradient-to-r from-amber-500 to-amber-600 text-black border border-amber-400/20'
                };
        }
    };

    const blurValue = settings?.tabBarBlur !== undefined ? settings.tabBarBlur : 24;
    const opacityValue = settings?.tabBarOpacity !== undefined ? settings.tabBarOpacity : 30;
    const glassValue = settings?.tabBarGlass !== undefined ? settings.tabBarGlass : 20;
    const frostedValue = settings?.tabBarFrosted !== undefined ? settings.tabBarFrosted : 15;
    const borderRadiusValue = settings?.tabBarBorderRadius !== undefined ? settings.tabBarBorderRadius : 99;
    const borderIntensityValue = settings?.tabBarBorderIntensity !== undefined ? settings.tabBarBorderIntensity : 8;

    const computedRadius = borderRadiusValue === 99 ? '28px' : `${borderRadiusValue}px`;

    return (
        <div id="tour-smart-quick-actions" className="w-full select-none" dir={isEnglish ? 'ltr' : 'rtl'}>
            {/* Elegant glowing backdrop ornament with exactly the Tab Bar's Frosted Blur style */}
            <div 
                className="relative w-full overflow-hidden p-4 flex flex-col gap-3.5 shadow-[0_20px_50px_rgba(0,0,0,0.4)] transition-all duration-300"
                style={{
                    backdropFilter: `blur(${blurValue}px)`,
                    WebkitBackdropFilter: `blur(${blurValue}px)`,
                    background: `rgba(9, 9, 11, ${opacityValue / 100})`,
                    borderRadius: computedRadius,
                    border: `1px solid rgba(255, 255, 255, ${borderIntensityValue / 100})`
                }}
            >
                {/* Specular glass reflection */}
                {glassValue > 0 && (
                    <div 
                        className="absolute inset-0 pointer-events-none"
                        style={{
                            opacity: glassValue / 100,
                            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0) 50%, rgba(255, 255, 255, 0.04) 100%)'
                        }}
                    />
                )}
                {frostedValue > 0 && (
                    <div 
                        className="absolute inset-0 pointer-events-none mix-blend-overlay"
                        style={{
                            backgroundColor: `rgba(255, 255, 255, ${frostedValue / 200})`
                        }}
                    />
                )}
                
                {/* Header title */}
                <div className="flex items-center justify-between px-1.5 z-10">
                    <div className="flex items-center gap-2">
                        <div className="w-1.5 h-3 bg-emerald-500 rounded-full animate-pulse" />
                        <span className="text-[11px] font-black tracking-widest text-zinc-400 uppercase font-sans">
                            {isEnglish ? 'Smart Assistant Shortcuts' : 'الوصول الذكي والنفحات'}
                        </span>
                    </div>
                    <div className="flex items-center gap-1">
                        <Zap className="w-3 h-3 text-amber-400 animate-pulse" />
                        <span className="text-[9px] font-bold text-zinc-500">
                            {isEnglish ? 'Realtime Assist' : 'مساعد حي'}
                        </span>
                    </div>
                </div>

                {/* Grid dynamically adjusts layout perfectly designed for mobile screens */}
                <div className="grid grid-cols-4 gap-2.5 w-full relative z-10">
                    {finalActions.map((action, i) => {
                        const styleOpts = getButtonStyle(action);
                        return (
                            <motion.button
                                key={action.id}
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.04, type: 'spring', stiffness: 260, damping: 20 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => handleActionClick(action)}
                                className={`flex flex-col items-center justify-between text-center p-3 rounded-[22px] transition-all duration-300 relative group min-h-[110px] cursor-pointer ${styleOpts.buttonClass}`}
                            >
                                {/* Hover accent aura */}
                                <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent rounded-[22px] pointer-events-none group-hover:from-white/[0.05] transition-all" />
                                
                                {/* Little badge for Friday or Recommendation */}
                                {action.badge && (
                                    <span className={`absolute -top-1.5 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded-full text-[7px] font-black transform scale-90 whitespace-nowrap z-20 animate-pulse ${styleOpts.badgeClass}`}>
                                        {action.badge}
                                    </span>
                                )}

                                {/* Icon container with style-specific rendering */}
                                <div 
                                    className={`w-11 h-11 rounded-2xl flex items-center justify-center group-hover:scale-105 duration-300 border relative overflow-hidden shrink-0 ${styleOpts.iconClass}`}
                                    style={{
                                        boxShadow: styleOpts.iconGlow ? `0 4px 15px ${styleOpts.iconGlow}` : undefined
                                    }}
                                >
                                    <div className="absolute inset-0 bg-black/5 dark:bg-black/10 pointer-events-none" />
                                    {action.icon}
                                </div>

                                {/* Info text */}
                                <div className="flex flex-col items-center mt-2.5 w-full">
                                    <span className="text-[11px] font-black text-white group-hover:text-amber-200 transition-colors truncate w-full px-0.5 leading-none font-sans">
                                        {action.label}
                                    </span>
                                    <span className="text-[8px] font-medium text-zinc-400 mt-1 truncate w-full px-0.5 tracking-tight leading-tight">
                                        {action.sub}
                                    </span>
                                </div>
                            </motion.button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};
