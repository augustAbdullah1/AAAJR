import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Clock, 
    Heart, 
    User, 
    Settings as SettingsIcon, 
    Volume2, 
    Play, 
    Pause, 
    RefreshCw, 
    Plus, 
    X, 
    Check, 
    Sun, 
    Moon, 
    Sunrise, 
    Activity, 
    ChevronLeft, 
    ChevronRight, 
    VolumeX,
    Maximize2,
    BookOpen,
    Sparkles,
    Radio
} from 'lucide-react';
import type { Settings, Profile, Tab } from '../../types';
import { QuranIcon, TasbihIcon, DuasIcon } from '../icons/TabIcons';
import { toArabicNumerals } from '../../translations';

interface SeniorModeTabProps {
    settings: Settings;
    setSettings: React.Dispatch<React.SetStateAction<Settings>>;
    profile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
    onNavigate: (tab: Tab, params?: any) => void;
    setView: (view: any) => void;
    prayerTimes: any;
}

// Beautiful senior-friendly color themes
interface SeniorTheme {
    id: string;
    name: string;
    desc: string;
    bg: string;
    cardBg: string;
    text: string;
    textMuted: string;
    accent: string;
    border: string;
    btnBg: string;
    btnText: string;
}

const SENIOR_THEMES: SeniorTheme[] = [
    {
        id: 'rawdah',
        name: 'الروضة الشريفة',
        desc: 'زمردي مريح مع ذهبي وقور',
        bg: 'bg-[#031510]',
        cardBg: 'bg-[#06241c]/90 border-[#cfa140]/30',
        text: 'text-emerald-50',
        textMuted: 'text-emerald-200/70',
        accent: 'text-[#e6b955]',
        border: 'border-[#e6b955]/30',
        btnBg: 'bg-gradient-to-r from-[#e6b955] to-[#cfa140]',
        btnText: 'text-stone-950 font-black',
    },
    {
        id: 'kaaba',
        name: 'بيت الله الحرام',
        desc: 'كحلي دافئ بوقار وهيبة الكعبة',
        bg: 'bg-[#06070c]',
        cardBg: 'bg-[#0e111d]/90 border-[#dfb342]/30',
        text: 'text-slate-50',
        textMuted: 'text-slate-300/70',
        accent: 'text-[#dfb342]',
        border: 'border-[#dfb342]/30',
        btnBg: 'bg-gradient-to-r from-[#dfb342] to-[#bfa132]',
        btnText: 'text-stone-950 font-black',
    },
    {
        id: 'parchment',
        name: 'عاج التراث',
        desc: 'ورق دافئ كالمصاحف الأثرية لراحة العين نهاراً',
        bg: 'bg-[#fbf7eb]',
        cardBg: 'bg-[#f4ebd0] border-[#8a601c]/30',
        text: 'text-[#2a1b0c]',
        textMuted: 'text-[#5c4021]/80',
        accent: 'text-[#8a601c]',
        border: 'border-[#8a601c]/25',
        btnBg: 'bg-[#8a601c]',
        btnText: 'text-amber-50 font-black',
    }
];

export const SeniorModeTab: React.FC<SeniorModeTabProps> = ({
    settings,
    setSettings,
    profile,
    setProfile,
    onNavigate,
    setView,
    prayerTimes
}) => {
    // 1. Gender Selection (default to male or custom setting)
    const [gender, setGender] = useState<'male' | 'female'>(() => {
        return (localStorage.getItem('senior_gender') as 'male' | 'female') || 'male';
    });

    const handleGenderChange = (val: 'male' | 'female') => {
        setGender(val);
        localStorage.setItem('senior_gender', val);
        if ('vibrate' in navigator) navigator.vibrate(30);
    };

    // 2. Custom Senior Themes
    const [themeId, setThemeId] = useState<string>(() => {
        return localStorage.getItem('senior_theme_id') || 'rawdah';
    });

    const currentTheme = useMemo(() => {
        return SENIOR_THEMES.find(t => t.id === themeId) || SENIOR_THEMES[0];
    }, [themeId]);

    const handleThemeChange = (id: string) => {
        setThemeId(id);
        localStorage.setItem('senior_theme_id', id);
        if ('vibrate' in navigator) navigator.vibrate(30);
    };

    // 3. Audio & Voice Synthesis States
    const [activeDuaIndex, setActiveDuaIndex] = useState<number | null>(null);
    const [playingSurahKey, setPlayingSurahKey] = useState<string | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    // 4. Tasbih States
    const [tasbihCount, setTasbihCount] = useState<number>(() => {
        return parseInt(localStorage.getItem('senior_tasbih_count') || '0', 10);
    });

    const ZIKRS = useMemo(() => [
        'سُبْحَانَ اللهِ وَبِحَمْدِهِ',
        'الْحَمْدُ للهِ رَبِّ الْعَالَمِينَ',
        'لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ',
        'اللهُ أَكْبَرُ كَبِيرًا',
        'أَسْتَغْفِرُ اللهَ وَأَتُوبُ إِلَيْهِ',
        'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ'
    ], []);

    const [selectedZikrIndex, setSelectedZikrIndex] = useState<number>(0);
    const [particles, setParticles] = useState<{ id: number; x: number; y: number; text: string }[]>([]);
    const particleIdRef = useRef(0);

    const incrementTasbih = (e: React.MouseEvent<HTMLButtonElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        if ('vibrate' in navigator) navigator.vibrate(20);

        const newCount = tasbihCount + 1;
        setTasbihCount(newCount);
        localStorage.setItem('senior_tasbih_count', newCount.toString());

        // Spawn a beautiful particle
        const pId = particleIdRef.current++;
        const zikrText = ZIKRS[selectedZikrIndex].split(' ')[0] + ' ' + (ZIKRS[selectedZikrIndex].split(' ')[1] || '');
        setParticles(prev => [...prev, { id: pId, x, y, text: `+١ ${zikrText}` }]);
        setTimeout(() => {
            setParticles(prev => prev.filter(p => p.id !== pId));
        }, 1200);

        // Milestone alerts (Every 33 or 100)
        if (newCount % 33 === 0) {
            if ('vibrate' in navigator) navigator.vibrate([40, 40, 40]);
            speakText(gender === 'male' ? "تقبل الله طاعتك يا والدنا الغالي. أحسنت وزادك الله فضلاً." : "تقبل الله طاعتكِ يا والدتنا الغالية. أحسنتِ وزادكِ الله فضلاً.");
        }
    };

    const resetTasbih = () => {
        if (window.confirm(gender === 'male' ? 'هل تريد إعادة عداد التسبيح إلى الصفر يا والدنا العزيز؟' : 'هل تريدين إعادة عداد التسبيح إلى الصفر يا والدتنا الغالية؟')) {
            setTasbihCount(0);
            localStorage.setItem('senior_tasbih_count', '0');
            if ('vibrate' in navigator) navigator.vibrate(40);
        }
    };

    // 5. Speak Text (Speech Synthesis Helper)
    const speakText = (text: string, index: number | null = null) => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            if (activeDuaIndex === index && index !== null) {
                setActiveDuaIndex(null);
                return;
            }
            if (index !== null) {
                setActiveDuaIndex(index);
            }
            
            if ('vibrate' in navigator) navigator.vibrate(25);
            
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'ar';
            utterance.rate = 0.72; // Comforting and slow for elders
            utterance.pitch = 1.0;
            
            utterance.onend = () => {
                if (index !== null) {
                    setActiveDuaIndex(null);
                }
            };
            utterance.onerror = () => {
                if (index !== null) {
                    setActiveDuaIndex(null);
                }
            };
            window.speechSynthesis.speak(utterance);
        }
    };

    // 6. Time of Day dynamic message
    const [timeOfDayGreeting, setTimeOfDayGreeting] = useState('');
    const [timeIcon, setTimeIcon] = useState<any>(null);

    useEffect(() => {
        const hour = new Date().getHours();
        if (hour >= 5 && hour < 12) {
            setTimeOfDayGreeting(gender === 'male' ? 'صباح البركة والنور والأنوار يا والدنا العزيز ☀️' : 'صباح البركة والرضا والأنوار يا والدتنا الغالية 🌸');
            setTimeIcon(<Sunrise className="w-8 h-8 text-amber-400" />);
        } else if (hour >= 12 && hour < 17) {
            setTimeOfDayGreeting(gender === 'male' ? 'يومك مبارك تملؤه السكينة والسرور يا والدنا العزيز 🕌' : 'يومكِ مبارك تملؤه السكينة والسرور يا والدتنا الغالية 🌸');
            setTimeIcon(<Sun className="w-8 h-8 text-amber-400" />);
        } else {
            setTimeOfDayGreeting(gender === 'male' ? 'مساء الهدوء والسكينة وحفظ الرحمن يا والدنا العزيز 🌙' : 'مساء الهدوء والسكينة وحفظ الرحمن يا والدتنا الغالية 🌸');
            setTimeIcon(<Moon className="w-8 h-8 text-amber-400" />);
        }
    }, [gender]);

    // 7. Audible Supplications List
    const AUDIO_DUAS = useMemo(() => [
        {
            title: 'دعاء العافية وحفظ البدن',
            text: 'اللَّهُمَّ عافِني في بَدَني، اللَّهُمَّ عافِني في سَمْعي، اللَّهُمَّ عافِني في بَصَري، لا إِلهَ إلاَّ أَنْتَ. اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْكُفْرِ وَالْفَقْرِ، وَأَعُوذُ بِكَ مِنْ عَذابِ الْقَبْرِ، لا إِلهَ إلاَّ أَنْتَ.',
            desc: 'طلب العافية الكاملة من الله'
        },
        {
            title: 'دعاء تيسير الأمور وزوال الكرب',
            text: 'اللَّهُمَّ لا سَهْلَ إِلاَّ ما جَعَلْتَهُ سَهْلاً، وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذا شِئْتَ سَهْلاً. يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ.',
            desc: 'طلب الفرج والتيسير والبركة'
        },
        {
            title: 'دعاء الوالدين والأولاد',
            text: 'رَبِّ اغْفِرْ لِي وَلِوَالِدَيَّ وَارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا. اللَّهُمَّ احْفَظْ أَهْلَنَا وَأَوْلَادَنَا وَبَارِكْ فِي أَعْمَارِهِمْ وَاجْعَلْهُمْ قُرَّةَ عَيْنٍ لَنَا فِي الدُّنْيَا وَالْآخِرَةِ.',
            desc: 'للاستغفار للوالدين وحفظ الأهل'
        }
    ], []);

    // 8. Loved Surahs list with legendary reciters
    const RECITERS = useMemo(() => [
        { id: 'hussary', name: 'الشيخ خليل الحصري', code: 'husr' },
        { id: 'minshawi', name: 'الشيخ محمد صديق المنشاوي', code: 'minsh' },
        { id: 'basit', name: 'الشيخ عبد الباسط عبد الصمد', code: 'basit' },
        { id: 'muaiqly', name: 'الشيخ ماهر المعيقلي', code: 'maher' }
    ], []);
    const [selectedReciter, setSelectedReciter] = useState('basit');

    const QURAN_SURAHS = useMemo(() => [
        { key: 'fatiha', name: 'سورة الفاتحة المباركة', urls: { basit: 'https://server8.mp3quran.net/basit/001.mp3', hussary: 'https://server13.mp3quran.net/hussary/001.mp3', minshawi: 'https://server11.mp3quran.net/minsh/001.mp3', muaiqly: 'https://server12.mp3quran.net/maher/001.mp3' }, desc: 'سيدة الكتاب والرقية الشرعية الشافية' },
        { key: 'yaseen', name: 'سورة يس الشريفة', urls: { basit: 'https://server8.mp3quran.net/basit/036.mp3', hussary: 'https://server13.mp3quran.net/hussary/036.mp3', minshawi: 'https://server11.mp3quran.net/minsh/036.mp3', muaiqly: 'https://server12.mp3quran.net/maher/036.mp3' }, desc: 'قلب القرآن وراحة النفوس والصدور' },
        { key: 'mulk', name: 'سورة الملك المنجية', urls: { basit: 'https://server8.mp3quran.net/basit/067.mp3', hussary: 'https://server13.mp3quran.net/hussary/067.mp3', minshawi: 'https://server11.mp3quran.net/minsh/067.mp3', muaiqly: 'https://server12.mp3quran.net/maher/067.mp3' }, desc: 'الشفيعة لقارئها والمانعة من عذاب القبر' },
        { key: 'rahman', name: 'سورة الرحمن الرحيم', urls: { basit: 'https://server8.mp3quran.net/basit/055.mp3', hussary: 'https://server13.mp3quran.net/hussary/055.mp3', minshawi: 'https://server11.mp3quran.net/minsh/055.mp3', muaiqly: 'https://server12.mp3quran.net/maher/055.mp3' }, desc: 'عروس القرآن وآيات نعم الرحمن المتتالية' }
    ], []);

    const playSurah = (key: string, urls: Record<string, string>) => {
        if ('vibrate' in navigator) navigator.vibrate(30);
        const url = urls[selectedReciter] || Object.values(urls)[0];

        if (playingSurahKey === key) {
            if (audioRef.current) {
                audioRef.current.pause();
            }
            setPlayingSurahKey(null);
        } else {
            if (audioRef.current) {
                audioRef.current.pause();
            }
            window.speechSynthesis.cancel();
            setActiveDuaIndex(null);

            const audio = new Audio(url);
            audioRef.current = audio;
            setPlayingSurahKey(key);

            audio.play().catch(err => {
                console.error("Audio play error:", err);
                setPlayingSurahKey(null);
                alert("تعذر تشغيل الصوت، يرجى التحقق من الاتصال بالإنترنت.");
            });

            audio.onended = () => {
                setPlayingSurahKey(null);
            };
        }
    };

    // 9. Calculated Next Prayer & Countdown
    const nextPrayerInfo = useMemo(() => {
        if (!prayerTimes) return null;
        
        const prayerNamesMap: Record<string, string> = {
            Fajr: 'صلاة الفجر',
            Dhuhr: 'صلاة الظهر',
            Asr: 'صلاة العصر',
            Maghrib: 'صلاة المغرب',
            Isha: 'صلاة العشاء'
        };

        const now = new Date();
        const currentMinutes = now.getHours() * 60 + now.getMinutes();

        let nextPrayerKey = 'Fajr';
        let nextPrayerMinutes = 0;
        let isNextDay = false;

        const sortedPrayers = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
        
        for (const key of sortedPrayers) {
            const timeStr = prayerTimes[key];
            if (!timeStr) continue;
            const [h, m] = timeStr.split(':').map(Number);
            const pMinutes = h * 60 + m;

            if (pMinutes > currentMinutes) {
                nextPrayerKey = key;
                nextPrayerMinutes = pMinutes;
                break;
            }
        }

        // If none found, next is Fajr tomorrow
        if (nextPrayerMinutes === 0) {
            const fajrTime = prayerTimes['Fajr'];
            if (fajrTime) {
                const [h, m] = fajrTime.split(':').map(Number);
                nextPrayerMinutes = h * 60 + m;
                isNextDay = true;
            }
        }

        const diff = isNextDay 
            ? (24 * 60 - currentMinutes) + nextPrayerMinutes 
            : nextPrayerMinutes - currentMinutes;

        const hoursLeft = Math.floor(diff / 60);
        const minsLeft = diff % 60;

        let friendlyCountdown = '';
        if (hoursLeft > 0) {
            friendlyCountdown += `بعد حوالي ${toArabicNumerals(hoursLeft)} ساعة `;
            if (minsLeft > 0) {
                friendlyCountdown += `و ${toArabicNumerals(minsLeft)} دقيقة `;
            }
        } else {
            friendlyCountdown += `بعد حوالي ${toArabicNumerals(minsLeft)} دقيقة `;
        }

        return {
            name: prayerNamesMap[nextPrayerKey] || nextPrayerKey,
            time: toArabicNumerals(prayerTimes[nextPrayerKey] || ''),
            friendlyCountdown
        };
    }, [prayerTimes]);

    // 10. Global Font Scale Instant Control
    const increaseFontScale = () => {
        if ('vibrate' in navigator) navigator.vibrate(20);
        const currentScale = parseFloat(document.documentElement.style.getPropertyValue('--app-font-scale') || '1.25');
        const nextScale = Math.min(1.5, currentScale + 0.05).toFixed(2);
        document.documentElement.style.setProperty('--app-font-scale', nextScale);
        setSettings(s => ({ ...s, fontScale: 'large' })); // Keep aligned
    };

    const decreaseFontScale = () => {
        if ('vibrate' in navigator) navigator.vibrate(20);
        const currentScale = parseFloat(document.documentElement.style.getPropertyValue('--app-font-scale') || '1.25');
        const nextScale = Math.max(1.1, currentScale - 0.05).toFixed(2);
        document.documentElement.style.setProperty('--app-font-scale', nextScale);
    };

    const currentFontPercent = useMemo(() => {
        const scale = parseFloat(document.documentElement.style.getPropertyValue('--app-font-scale') || '1.25');
        return Math.round(scale * 100);
    }, [settings.fontScale]);

    // Cleanup audio on unmount
    useEffect(() => {
        return () => {
            if (audioRef.current) audioRef.current.pause();
            if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        };
    }, []);

    return (
        <div className={`flex flex-col h-full overflow-y-auto custom-scroll w-full ${currentTheme.bg} ${currentTheme.text} text-right rtl select-none transition-colors duration-300 pb-36`}>
            
            {/* STUNNING HIGH-CONTRAST GOLDEN HEADER */}
            <header className={`relative z-20 p-5 md:p-6 ${currentTheme.cardBg} border-b-4 ${currentTheme.border} flex flex-col md:flex-row gap-5 justify-between items-center shadow-xl transition-all duration-300`}>
                <div className="flex flex-col items-center md:items-end gap-1.5 text-center md:text-right w-full md:w-auto">
                    <div className="flex items-center gap-2 mb-1 justify-center md:justify-start">
                        <span className="text-xl">🕌</span>
                        <span className={`text-xs font-black uppercase tracking-[0.15em] ${currentTheme.accent}`}>الوضع الميسّر لكبار السن</span>
                    </div>
                    <h1 className="text-3xl md:text-4xl font-black font-amiri leading-tight">
                        {gender === 'male' ? 'مرحباً بك يا والدنا العزيز 🌾' : 'مرحباً بكِ يا والدتنا الغالية 🌸'}
                    </h1>
                    <p className={`text-sm font-bold ${currentTheme.textMuted} mt-1 leading-relaxed`}>
                        {gender === 'male' ? 'بركة الدار ونورها الوضاء - نسأل الله لك الصحة والعافية' : 'جنة البيت وريحانة فؤادنا - نسأل الله لكِ طولة العمر والسلامة'}
                    </p>
                </div>

                {/* Top Control Panel: Gender + Help Button */}
                <div className="flex flex-wrap justify-center items-center gap-3 w-full md:w-auto">
                    {/* Gender Customizer Switch */}
                    <div className="bg-black/25 p-1 rounded-2xl border border-white/10 flex items-center gap-1">
                        <button
                            onClick={() => handleGenderChange('male')}
                            className={`px-4 py-2.5 rounded-xl font-black text-xs transition-all flex items-center gap-2 cursor-pointer ${
                                gender === 'male' 
                                ? 'bg-[#cfa140] text-stone-950 font-bold shadow-md scale-105' 
                                : 'opacity-60 hover:opacity-100 text-white'
                            }`}
                        >
                            <span>والدنا</span>
                            <span>👴</span>
                        </button>
                        <button
                            onClick={() => handleGenderChange('female')}
                            className={`px-4 py-2.5 rounded-xl font-black text-xs transition-all flex items-center gap-2 cursor-pointer ${
                                gender === 'female' 
                                ? 'bg-[#e07590] text-stone-950 font-bold shadow-md scale-105' 
                                : 'opacity-60 hover:opacity-100 text-white'
                            }`}
                        >
                            <span>والدتنا</span>
                            <span>👵</span>
                        </button>
                    </div>

                    {/* Exit Button */}
                    <button 
                        onClick={() => {
                            if ('vibrate' in navigator) navigator.vibrate(35);
                            if (audioRef.current) audioRef.current.pause();
                            window.speechSynthesis.cancel();
                            // Reset font scale to normal on exit
                            document.documentElement.style.removeProperty('--app-font-scale');
                            setSettings(s => ({ ...s, isSeniorMode: false }));
                        }}
                        className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-black text-sm rounded-xl border-2 border-rose-400 active:scale-95 transition-all cursor-pointer flex items-center gap-2"
                    >
                        <span>الرجوع للمظهر المعتاد</span>
                        <X size={16} strokeWidth={3} />
                    </button>
                </div>
            </header>

            <div className="p-4 md:p-6 space-y-6 max-w-3xl mx-auto w-full relative z-10">

                {/* 1. DYNAMIC SPIRITUAL WELCOME CARD */}
                <div className={`${currentTheme.cardBg} rounded-[2rem] border-2 p-6 flex flex-col md:flex-row items-center justify-between gap-5 shadow-lg`}>
                    <div className="flex items-center gap-4 text-right">
                        <div className="p-3 bg-white/10 rounded-2xl shrink-0">
                            {timeIcon}
                        </div>
                        <div>
                            <h2 className="text-xl font-black font-amiri leading-normal">{timeOfDayGreeting}</h2>
                            <p className={`text-xs font-bold ${currentTheme.textMuted} mt-1`}>
                                تم ترتيب هذا الوضع خصيصاً لراحتك وسهولة قراءتك واستماعك
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={() => speakText(gender === 'male' ? "مرحباً بك يا والدنا العزيز في تطبيقك الخاص. يسرنا خدمتك وتسهيل طاعتك." : "مرحباً بكِ يا والدتنا الغالية في تطبيقكِ الخاص. يسرنا خدمتكِ وتسهيل طاعتكِ.")}
                        className={`px-5 py-3 rounded-xl border flex items-center gap-2 font-black text-sm active:scale-95 transition-all cursor-pointer ${currentTheme.border} hover:bg-white/10`}
                    >
                        <span>اقرأ الترحيب لي بصوتك</span>
                        <Volume2 size={18} className={currentTheme.accent} />
                    </button>
                </div>

                {/* 2. NEXT PRAYER ALERT (STUNNING GIANT HIGHLIGHT) */}
                {nextPrayerInfo && (
                    <div className="bg-gradient-to-br from-amber-500/10 to-yellow-500/5 rounded-[2.5rem] border-2 border-[#e6b955]/30 p-6 shadow-xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 translate-x-[-10%] translate-y-[-10%] opacity-10 rotate-12">
                            <Clock size={160} />
                        </div>
                        <div className="flex flex-col md:flex-row items-center justify-between gap-5 relative z-10">
                            <div className="text-center md:text-right space-y-2">
                                <div className="flex items-center gap-2 justify-center md:justify-start">
                                    <Clock className="text-[#e6b955] w-6 h-6 animate-pulse" />
                                    <span className="text-sm font-black text-[#e6b955] tracking-widest uppercase">النداء القادم للصلاة</span>
                                </div>
                                <h3 className="text-3xl font-black font-amiri text-white">
                                    حان موعد <span className="text-[#e6b955]">{nextPrayerInfo.name}</span> في تمام الساعة {nextPrayerInfo.time}
                                </h3>
                                <p className="text-base font-bold text-slate-200">
                                    الموعد المتبقي: <span className="text-[#e6b955] font-black">{nextPrayerInfo.friendlyCountdown}</span>
                                </p>
                            </div>
                            <button
                                onClick={() => speakText(`النداء القادم هو لـ ${nextPrayerInfo.name} في تمام الساعة ${nextPrayerInfo.time}، والمتبقي هو ${nextPrayerInfo.friendlyCountdown}`)}
                                className="px-6 py-4 rounded-2xl bg-white hover:bg-stone-100 text-stone-950 font-black text-base flex items-center gap-2 shadow-lg active:scale-95 transition-all shrink-0 border-2 border-[#e6b955]"
                            >
                                <span>نطق موعد الصلاة</span>
                                <Volume2 size={20} strokeWidth={3} />
                            </button>
                        </div>
                    </div>
                )}

                {/* 3. INTERACTIVE AUDIO SUPPLICATIONS (المساعد الصوتي للأدعية) */}
                <div className={`${currentTheme.cardBg} rounded-[2.5rem] border-2 p-6 md:p-8 space-y-5 shadow-xl`}>
                    <div className="flex items-center gap-3 justify-between flex-row-reverse">
                        <div className="flex items-center gap-3">
                            <Volume2 className="text-[#e6b955] w-7 h-7" />
                            <h3 className="text-2xl font-black font-amiri">الدعاء المسموع والسكينة 🔊</h3>
                        </div>
                        <span className="text-xs font-black text-stone-400 bg-stone-900/40 px-3 py-1 rounded-full border border-white/5">قائمة الأدعية المباركة</span>
                    </div>
                    <p className={`text-sm font-bold ${currentTheme.textMuted} -mt-2`}>
                        اضغط على أي دعاء لتسمعه بصوت هادئ ومريح للقلب مع إمكانية القراءة والمتابعة:
                    </p>

                    <div className="grid grid-cols-1 gap-4 mt-2">
                        {AUDIO_DUAS.map((dua, idx) => {
                            const isPlaying = activeDuaIndex === idx;
                            return (
                                <div 
                                    key={idx} 
                                    className={`p-5 rounded-2xl border-2 transition-all duration-300 relative overflow-hidden ${
                                        isPlaying 
                                        ? 'bg-amber-500/10 border-[#e6b955] shadow-lg shadow-amber-500/5' 
                                        : 'bg-black/20 border-white/5 hover:border-white/10'
                                    }`}
                                >
                                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                                        <div className="space-y-1.5 flex-1">
                                            <span className="text-xs font-black text-[#e6b955]">{dua.desc}</span>
                                            <h4 className="text-lg font-black font-amiri">{dua.title}</h4>
                                            <p className="text-xl md:text-2xl font-black font-amiri text-white leading-relaxed mt-1" dir="rtl">
                                                "{dua.text}"
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => speakText(dua.text, idx)}
                                            className={`w-full md:w-auto px-5 py-3.5 rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-all shrink-0 cursor-pointer ${
                                                isPlaying 
                                                ? 'bg-rose-600 text-white border border-rose-400 animate-pulse' 
                                                : 'bg-white text-stone-950 border border-amber-400/50 hover:bg-stone-100'
                                            }`}
                                        >
                                            {isPlaying ? (
                                                <>
                                                    <span>إيقاف الصوت</span>
                                                    <VolumeX size={16} strokeWidth={3} />
                                                </>
                                            ) : (
                                                <>
                                                    <span>تشغيل صوتي</span>
                                                    <Volume2 size={16} strokeWidth={3} />
                                                </>
                                            )}
                                        </button>
                                    </div>
                                    {isPlaying && (
                                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#e6b955] origin-right animate-pulse" />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* 4. THE GOLDEN SMART TASBIH (مسبحة مريحة تفاعلية) */}
                <div className={`${currentTheme.cardBg} rounded-[2.5rem] border-2 p-6 md:p-8 flex flex-col items-center justify-center text-center space-y-6 shadow-2xl relative overflow-hidden`}>
                    <div className="space-y-1.5">
                        <span className="text-xl">📿</span>
                        <h3 className="text-2xl font-black font-amiri">المسبحة الذهبية التفاعلية الكبرى</h3>
                        <p className={`text-sm font-bold ${currentTheme.textMuted}`}>
                            التسبيح اليومي بلمسات ضخمة مريحة جداً لأصابع اليد
                        </p>
                    </div>

                    {/* Zikr Choice Selection Grid */}
                    <div className="w-full">
                        <span className="text-xs font-black text-[#e6b955] block mb-2 text-right">اختر الذكر الذي تود ترديده:</span>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {ZIKRS.map((zikr, index) => (
                                <button
                                    key={index}
                                    onClick={() => {
                                        setSelectedZikrIndex(index);
                                        if ('vibrate' in navigator) navigator.vibrate(20);
                                    }}
                                    className={`p-3 rounded-xl border font-black text-sm transition-all text-right flex items-center justify-between ${
                                        selectedZikrIndex === index 
                                        ? 'bg-[#e6b955]/20 border-[#e6b955] text-white font-bold' 
                                        : 'bg-black/15 border-white/5 hover:border-white/10 text-stone-300'
                                    }`}
                                >
                                    <span className="font-amiri text-base leading-tight">{zikr}</span>
                                    {selectedZikrIndex === index ? (
                                        <Check className="w-4 h-4 text-[#e6b955] shrink-0" strokeWidth={3} />
                                    ) : (
                                        <div className="w-4 h-4 rounded-full border border-white/20 shrink-0" />
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Large Counter Display */}
                    <div className="flex flex-col items-center justify-center gap-5 w-full">
                        {/* Huge circle bead tap area */}
                        <div className="relative">
                            <button
                                onClick={incrementTasbih}
                                className="w-56 h-56 rounded-full bg-gradient-to-b from-[#e6b955]/15 to-[#cfa140]/5 border-8 border-[#e6b955] hover:border-yellow-300 active:scale-95 transition-all shadow-2xl flex flex-col items-center justify-center gap-1.5 cursor-pointer relative group"
                            >
                                {/* Glowing halo background */}
                                <div className="absolute inset-0 rounded-full bg-[#e6b955]/10 animate-ping group-hover:bg-[#e6b955]/20" />
                                
                                <span className={`text-xs font-black uppercase tracking-widest ${currentTheme.accent}`}>عدد التسبيحات</span>
                                <span className="text-6xl font-black font-mono text-white tracking-tight">
                                    {toArabicNumerals(tasbihCount)}
                                </span>
                                <span className="text-xs font-black text-stone-300 bg-stone-900/60 px-4 py-1.5 rounded-full border border-white/10 mt-1">
                                    اضغط هنا للتسبيح 📿
                                </span>

                                {/* Floating particles containers */}
                                <div className="absolute inset-0 overflow-hidden rounded-full pointer-events-none">
                                    {particles.map(p => (
                                        <span
                                            key={p.id}
                                            style={{ left: p.x, top: p.y }}
                                            className="absolute text-yellow-300 font-black text-lg font-amiri -translate-x-1/2 -translate-y-1/2 select-none animate-bounce"
                                        >
                                            {p.text}
                                        </span>
                                    ))}
                                </div>
                            </button>
                        </div>

                        {/* Reset & Quick Helper buttons */}
                        <div className="flex items-center gap-4">
                            <button 
                                onClick={resetTasbih}
                                className="px-5 py-2 bg-black/40 hover:bg-black/60 text-stone-300 font-black text-sm rounded-xl border border-white/10 active:scale-95 transition-all cursor-pointer"
                            >
                                البدء من الصفر
                            </button>
                            <button 
                                onClick={() => speakText(`عدد تسبيحاتك الحالي هو ${tasbihCount} تسبيحة، تقبل الله صالح أعمالك يا رب.`)}
                                className="px-5 py-2 bg-white text-stone-950 font-black text-sm rounded-xl border border-amber-400 active:scale-95 transition-all cursor-pointer flex items-center gap-1.5"
                            >
                                <span>نطق العدد الحالي</span>
                                <Volume2 size={16} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* 5. COMFORTING QURAN RECITER PLAYER (المصحف المرتل الميسر لقصار السور) */}
                <div className={`${currentTheme.cardBg} rounded-[2.5rem] border-2 p-6 md:p-8 space-y-6 shadow-2xl`}>
                    <div className="text-center md:text-right space-y-1">
                        <div className="flex items-center gap-3 justify-center md:justify-start">
                            <BookOpen className="text-[#e6b955] w-7 h-7" />
                            <h3 className="text-2xl font-black font-amiri">المصحف المرتل الميسر لراحة البال</h3>
                        </div>
                        <p className={`text-sm font-bold ${currentTheme.textMuted}`}>
                            استمع إلى سور مباركة مختارة بوضوح كامل وبصوت كبار قراء العالم الإسلامي
                        </p>
                    </div>

                    {/* Reciter Selector Cards */}
                    <div>
                        <span className="text-xs font-black text-[#e6b955] block mb-2 text-right">اختر قارئك المفضل لقراءة السور:</span>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                            {RECITERS.map(reciter => (
                                <button
                                    key={reciter.id}
                                    onClick={() => {
                                        setSelectedReciter(reciter.id);
                                        if ('vibrate' in navigator) navigator.vibrate(20);
                                        // If a surah is currently playing, we can notify them to restart or auto restart
                                        if (playingSurahKey) {
                                            setPlayingSurahKey(null);
                                            if (audioRef.current) audioRef.current.pause();
                                        }
                                    }}
                                    className={`p-2.5 rounded-xl border font-black text-xs transition-all text-center flex flex-col items-center justify-center gap-1 ${
                                        selectedReciter === reciter.id
                                        ? 'bg-[#e6b955] text-stone-950 font-bold shadow-md'
                                        : 'bg-black/15 border-white/5 text-stone-300 hover:border-white/10'
                                    }`}
                                >
                                    <span className="text-lg">🎙️</span>
                                    <span>{reciter.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Surahs List */}
                    <div className="grid grid-cols-1 gap-3">
                        {QURAN_SURAHS.map((item) => {
                            const isPlaying = playingSurahKey === item.key;
                            return (
                                <div 
                                    key={item.key} 
                                    className={`p-4 rounded-xl border transition-all flex flex-col md:flex-row items-center justify-between gap-4 ${
                                        isPlaying 
                                        ? 'bg-amber-500/10 border-[#e6b955]' 
                                        : 'bg-black/20 border-white/5'
                                    }`}
                                >
                                    <div className="text-center md:text-right">
                                        <span className="text-xs font-black text-[#e6b955]">{item.desc}</span>
                                        <h4 className="text-lg font-black font-amiri text-white mt-0.5">{item.name}</h4>
                                    </div>
                                    <button
                                        onClick={() => playSurah(item.key, item.urls)}
                                        className={`w-full md:w-auto px-6 py-3 rounded-xl font-black text-sm flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer ${
                                            isPlaying 
                                            ? 'bg-rose-600 text-white border border-rose-400' 
                                            : 'bg-white text-stone-950 border border-amber-400'
                                        }`}
                                    >
                                        {isPlaying ? (
                                            <>
                                                <span>إيقاف التلاوة</span>
                                                <Pause size={16} strokeWidth={3} />
                                            </>
                                        ) : (
                                            <>
                                                <span>تشغيل التلاوة الآن</span>
                                                <Play size={16} strokeWidth={3} />
                                            </>
                                        )}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* 6. ONE-TOUCH PORTAL OF OBEDIENCE (بوابة الطاعات السريعة الضخمة) */}
                <div className="space-y-3">
                    <span className="text-xs font-black text-[#e6b955] block text-right uppercase tracking-wider">البوابة الرئيسية لتصفح التطبيق</span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Quran Card */}
                        <button
                            onClick={() => {
                                if ('vibrate' in navigator) navigator.vibrate(25);
                                if (audioRef.current) audioRef.current.pause();
                                onNavigate('quran');
                            }}
                            className={`${currentTheme.cardBg} border-2 p-6 rounded-[2rem] flex items-center justify-between hover:scale-[1.01] active:scale-[0.99] transition-all shadow-md text-right cursor-pointer`}
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-2xl bg-[#e6b955]/10 border-2 border-[#e6b955] flex items-center justify-center shadow-inner text-2xl">
                                    📖
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-xl font-black font-amiri text-white">المصحف الشريف بخط كبير</span>
                                    <span className="text-xs font-bold text-stone-300 mt-0.5">قراءة سور وآيات القرآن وتكبيرها لراحة عينك</span>
                                </div>
                            </div>
                            <ChevronLeft size={28} className="text-[#e6b955]" />
                        </button>

                        {/* Tasbih Card */}
                        <button
                            onClick={() => {
                                if ('vibrate' in navigator) navigator.vibrate(25);
                                if (audioRef.current) audioRef.current.pause();
                                onNavigate('tasbih');
                            }}
                            className={`${currentTheme.cardBg} border-2 p-6 rounded-[2rem] flex items-center justify-between hover:scale-[1.01] active:scale-[0.99] transition-all shadow-md text-right cursor-pointer`}
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-2xl bg-[#e6b955]/10 border-2 border-[#e6b955] flex items-center justify-center shadow-inner text-2xl">
                                    📿
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-xl font-black font-amiri text-white">المسبحة الإلكترونية الكبرى</span>
                                    <span className="text-xs font-bold text-stone-300 mt-0.5">الاستمرار في الذكر والاستماع لتعداد التسابيح المريحة</span>
                                </div>
                            </div>
                            <ChevronLeft size={28} className="text-[#e6b955]" />
                        </button>

                        {/* Duas Card */}
                        <button
                            onClick={() => {
                                if ('vibrate' in navigator) navigator.vibrate(25);
                                if (audioRef.current) audioRef.current.pause();
                                onNavigate('duas');
                            }}
                            className={`${currentTheme.cardBg} border-2 p-6 rounded-[2rem] flex items-center justify-between hover:scale-[1.01] active:scale-[0.99] transition-all shadow-md text-right cursor-pointer`}
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-2xl bg-[#e6b955]/10 border-2 border-[#e6b955] flex items-center justify-center shadow-inner text-2xl">
                                    🤲
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-xl font-black font-amiri text-white">الأذكار اليومية وحصن المسلم</span>
                                    <span className="text-xs font-bold text-stone-300 mt-0.5">أذكار الصباح والمساء كاملة مرتبة بوضوح ممتاز</span>
                                </div>
                            </div>
                            <ChevronLeft size={28} className="text-[#e6b955]" />
                        </button>

                        {/* Radio Card */}
                        <button
                            onClick={() => {
                                if ('vibrate' in navigator) navigator.vibrate(25);
                                if (audioRef.current) audioRef.current.pause();
                                setView('quran_radio');
                            }}
                            className={`${currentTheme.cardBg} border-2 p-6 rounded-[2rem] flex items-center justify-between hover:scale-[1.01] active:scale-[0.99] transition-all shadow-md text-right cursor-pointer`}
                        >
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 rounded-2xl bg-[#e6b955]/10 border-2 border-[#e6b955] flex items-center justify-center shadow-inner text-2xl">
                                    📻
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-xl font-black font-amiri text-white">الراديو وإذاعات القرآن</span>
                                    <span className="text-xs font-bold text-stone-300 mt-0.5">الاستماع المباشر لمحطات الإذاعة القرآنية ليل نهار</span>
                                </div>
                            </div>
                            <ChevronLeft size={28} className="text-[#e6b955]" />
                        </button>
                    </div>
                </div>

                {/* 7. INSTANT QUICK SETTINGS CONTROLLER (لوحة التحكم السريعة والراحة الفورية) */}
                <div className={`${currentTheme.cardBg} rounded-[2.5rem] border-2 p-6 md:p-8 space-y-6 shadow-2xl`}>
                    <div className="text-right space-y-1">
                        <div className="flex items-center gap-3 justify-center md:justify-start">
                            <SettingsIcon className="text-[#e6b955] w-7 h-7" />
                            <h3 className="text-2xl font-black font-amiri">لوحة التحكم الفورية وراحة العين</h3>
                        </div>
                        <p className={`text-sm font-bold ${currentTheme.textMuted}`}>
                            خصص التطبيق ليلائم نظرك وراحتك في الحال دون مغادرة هذه الصفحة
                        </p>
                    </div>

                    {/* A. General Font Sizer */}
                    <div className="p-4 bg-black/30 rounded-2xl border border-white/5 space-y-3.5">
                        <div className="flex items-center justify-between flex-row-reverse text-right">
                            <div className="flex flex-col">
                                <span className="text-base font-black">حجم خط التصفح والقراءة</span>
                                <span className="text-xs text-stone-400">تحكم بحجم خطوط التطبيق بأكمله لراحتك</span>
                            </div>
                            <div className="px-4 py-1 rounded-full bg-[#e6b955]/10 border border-[#e6b955]/30 text-[#e6b955] font-black text-sm">
                                {toArabicNumerals(currentFontPercent)}%
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={decreaseFontScale}
                                className="flex-1 py-3.5 rounded-xl bg-stone-900 border border-white/10 text-stone-300 text-xl font-black hover:bg-stone-850 active:scale-95 transition-all cursor-pointer"
                                title="تصغير الخط قليلاً"
                            >
                                - تصغير الخط
                            </button>
                            <button
                                onClick={increaseFontScale}
                                className="flex-1 py-3.5 rounded-xl bg-[#e6b955] text-stone-950 text-xl font-black active:scale-95 transition-all cursor-pointer shadow-md"
                                title="تكبير الخط كثيراً"
                            >
                                + تكبير الخط
                            </button>
                        </div>
                    </div>

                    {/* B. Choose Custom Senior Theme */}
                    <div className="space-y-3">
                        <span className="text-xs font-black text-[#e6b955] block text-right">اختر رداء ومظهر الصفحة الذي يريح عينيك:</span>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            {SENIOR_THEMES.map((theme) => (
                                <button
                                    key={theme.id}
                                    onClick={() => handleThemeChange(theme.id)}
                                    className={`p-4 rounded-2xl border text-right transition-all flex flex-col justify-between h-[5.5rem] relative overflow-hidden cursor-pointer ${
                                        themeId === theme.id
                                        ? 'bg-[#e6b955]/15 border-[#e6b955] shadow-lg shadow-amber-500/5'
                                        : 'bg-black/15 border-white/5 hover:border-white/10 opacity-70 hover:opacity-100'
                                    }`}
                                >
                                    <div className="flex justify-between items-center w-full">
                                        <span className="text-base font-black font-amiri leading-none">{theme.name}</span>
                                        <div className="w-5 h-5 rounded-full border border-white/20" style={{ backgroundColor: theme.id === 'parchment' ? '#fbf7eb' : theme.id === 'kaaba' ? '#06070c' : '#031510' }} />
                                    </div>
                                    <span className="text-xs font-bold text-stone-400 mt-2 leading-snug">{theme.desc}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* C. Complete Settings Access */}
                    <button
                        onClick={() => {
                            if ('vibrate' in navigator) navigator.vibrate(20);
                            if (audioRef.current) audioRef.current.pause();
                            setView('settings');
                        }}
                        className="w-full p-4 bg-stone-900 hover:bg-stone-850 border border-white/10 rounded-xl flex items-center justify-center gap-2 active:scale-[0.99] transition-all cursor-pointer text-stone-300 font-bold"
                    >
                        <SettingsIcon size={18} />
                        <span>فتح صفحة الإعدادات العامة للمبرات والتخصيص</span>
                    </button>
                </div>

            </div>
        </div>
    );
};
