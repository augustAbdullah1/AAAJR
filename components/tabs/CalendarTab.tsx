import { UnifiedHeader } from '../ui/UnifiedHeader';
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, ChevronLeft, Calendar as CalendarIcon, Moon, Sun, Star, Clock, Info, Sparkles } from 'lucide-react';
import MoonPhase from '../ui/MoonPhase';
import TiltCard from '../ui/TiltCard';
import useLocalStorage from '../../hooks/useLocalStorage';
import { DEFAULT_SETTINGS } from '../../constants';

interface CalendarTabProps {
    onBack: () => void;
}

const CalendarTab: React.FC<CalendarTabProps> = ({ onBack }) => {
    const [settings] = useLocalStorage('settings', DEFAULT_SETTINGS);
    const isEnglish = settings.language === 'en';

    const [hijriDate, setHijriDate] = useState<{ day: string, month: string, year: string, numericDay: number }>({ day: '', month: '', year: '', numericDay: 1 });
    const [gregorianDate, setGregorianDate] = useState<{ day: string, month: string, year: string }>({ day: '', month: '', year: '' });

    useEffect(() => {
        const date = new Date();
        const locale = isEnglish ? 'en-US' : 'ar-SA';
        
        // Hijri
        const hDay = new Intl.DateTimeFormat(locale + '-u-ca-islamic', { day: 'numeric' }).format(date);
        const hMonth = new Intl.DateTimeFormat(locale + '-u-ca-islamic', { month: 'long' }).format(date);
        const hYear = new Intl.DateTimeFormat(locale + '-u-ca-islamic', { year: 'numeric' }).format(date);
        
        // Parse numeric day for moon phase (e.g., "١٥" -> 15 or "15" -> 15)
        const arabicNumbers = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
        const numStr = hDay.split('').map(char => {
            const index = arabicNumbers.indexOf(char);
            return index !== -1 ? index : char;
        }).join('');
        const numericDay = parseInt(numStr, 10) || 1;
        
        // Gregorian
        const gDay = new Intl.DateTimeFormat(locale, { day: 'numeric' }).format(date);
        const gMonth = new Intl.DateTimeFormat(locale, { month: 'long' }).format(date);
        const gYear = new Intl.DateTimeFormat(locale, { year: 'numeric' }).format(date);

        setHijriDate({ day: hDay, month: hMonth, year: hYear, numericDay });
        setGregorianDate({ day: gDay, month: gMonth, year: gYear });
    }, [isEnglish]);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
    };

    const upcomingEvents = isEnglish ? [
        { title: 'Al-Ayyam Al-Beed', date: '13th, 14th, 15th of each Hijri month', icon: Moon, color: 'text-indigo-400', bg: 'bg-indigo-400/10', border: 'border-none' },
        { title: 'Day of Arafah', date: '9th Dhu al-Hijjah', icon: Sun, color: 'text-amber-400', bg: 'bg-amber-400/10', border: 'border-none' },
        { title: 'Eid al-Fitr', date: '1st Shawwal', icon: Star, color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-none' },
        { title: 'Eid al-Adha', date: '10th Dhu al-Hijjah', icon: Star, color: 'text-rose-400', bg: 'bg-rose-400/10', border: 'border-none' },
    ] : [
        { title: 'الأيام البيض', date: '١٣، ١٤، ١٥ من كل شهر هجري', icon: Moon, color: 'text-indigo-400', bg: 'bg-indigo-400/10', border: 'border-none' },
        { title: 'يوم عرفة', date: '٩ ذو الحجة', icon: Sun, color: 'text-amber-400', bg: 'bg-amber-400/10', border: 'border-none' },
        { title: 'عيد الفطر', date: '١ شوال', icon: Star, color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-none' },
        { title: 'عيد الأضحى', date: '١٠ ذو الحجة', icon: Star, color: 'text-rose-400', bg: 'bg-rose-400/10', border: 'border-none' },
    ];

    return (
        <div className="flex flex-col h-full overflow-y-auto custom-scroll w-full bg-transparent relative overflow-hidden font-sans" dir={isEnglish ? 'ltr' : 'rtl'}>
            <div className="pt-4 w-full z-20 relative px-2">
                <UnifiedHeader 
                    title={isEnglish ? 'Hijri Calendar' : 'التقويم الهجري'} 
                    subtitle={isEnglish ? 'Days of Allah' : 'أيام الله'} 
                    icon={<Sparkles className="w-5 h-5"/>} 
                    color="var(--theme-accent, var(--theme-accent))" 
                />
            </div>

            {/* Ambient Background */}
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.04] mix-blend-overlay pointer-events-none z-0" />
            <div className="absolute top-[10%] right-[-20%] w-[60%] h-[60%] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none mix-blend-screen" />
            <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-[var(--theme-accent)]/10 blur-[120px] pointer-events-none mix-blend-screen" />

            <motion.div 
                variants={containerVariants as any}
                initial="hidden"
                animate="visible"
                className="p-6 pb-32 space-y-8 relative z-10"
            >
                {/* Hero Today Card - Masterpiece 3D */}
                <motion.div variants={itemVariants as any} className="relative overflow-hidden  bg-[var(--card-bg)] border border-[var(--card-border)] hover:border-gray-200 dark:hover:border-zinc-700 rounded-3xl p-10 shadow-lg flex flex-col items-center text-center transform-style-3d transition-all duration-700 hover:transform hover:translate-y-[-5px]">
                    {/* Inner effects */}
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.02] mix-blend-overlay pointer-events-none" />
                    <div className="absolute top-[-20%] right-[-20%] w-[140%] h-[140%] bg-gradient-to-br from-indigo-500/10 via-[var(--theme-accent)]/5 to-transparent rounded-full blur-3xl pointer-events-none transform translate-z-[-20px]" />
                    <div className="absolute top-0 right-10 w-[30%] h-[1px] bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-50" />
                    
                    <div className="mb-8 transform translate-z-20 filter drop-shadow-[0_20px_30px_rgba(0,0,0,0.8)] border-[4px] border-[var(--card-border)] rounded-full p-2 bg-gray-50 dark:bg-zinc-900 ">
                        <MoonPhase day={hijriDate.numericDay} />
                    </div>

                    <div className="space-y-3 mb-10 relative z-10 transform translate-z-10">
                        <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-[var(--theme-accent)] tracking-wide font-amiri drop-shadow-md">{hijriDate.month}</h2>
                        <div className="text-[7rem] leading-none font-black text-transparent bg-clip-text bg-gradient-to-b from-white via-white/90 to-white/30 drop-shadow-[0_15px_25px_rgba(0,0,0,0.8)] font-amiri">
                            {hijriDate.day}
                        </div>
                        <h3 className="text-3xl font-bold text-[var(--card-text-muted)] tracking-widest">{hijriDate.year}</h3>
                    </div>

                    <div className="w-full flex items-center justify-center gap-4 mb-8 transform translate-z-0">
                        <div className="flex-1 h-px bg-gradient-to-l from-white/20 to-transparent" />
                        <div className="w-2 h-2 rounded-full shadow-[0_0_10px_currentColor] bg-gradient-to-r from-[var(--theme-accent)] to-[var(--theme-accent)] text-[var(--theme-accent)]" />
                        <div className="flex-1 h-px bg-gradient-to-r from-white/20 to-transparent" />
                    </div>

                    <div className="flex items-center justify-center gap-4 text-[var(--card-text-muted)] font-black text-lg bg-[var(--card-bg)] px-8 py-4 rounded-full border border-[var(--card-border)] shadow-inner transform translate-z-10">
                        <span>{gregorianDate.day}</span>
                        <div className="w-1.5 h-1.5 rounded-full bg-[var(--card-bg)]" />
                        <span className="text-[var(--theme-accent)]">{gregorianDate.month}</span>
                        <div className="w-1.5 h-1.5 rounded-full bg-[var(--card-bg)]" />
                        <span>{gregorianDate.year}</span>
                    </div>
                </motion.div>

                {/* Info Alert */}
                <motion.div variants={itemVariants as any} className={`bg-gradient-to-r from-sky-500/10 to-transparent rounded-l-[2rem] p-5 flex items-start gap-4 shadow-lg pr-6 ${isEnglish ? 'border-l-4 border-r-0' : 'border-r-4 border-l-0'} border-sky-500/50`}>
                    <div className="w-10 h-10 rounded-3xl bg-sky-500/20 flex items-center justify-center shadow-inner">
                        <Info className="w-5 h-5 text-sky-400" />
                    </div>
                    <p className="text-sm text-sky-100/90 leading-relaxed font-bold">
                        {isEnglish 
                            ? 'The Hijri calendar is based on the sighting of the crescent moon, and the actual date may vary by one day from the calculated calendar.' 
                            : 'يعتمد التقويم الهجري على رؤية الهلال، وقد يختلف التاريخ الفعلي بيوم واحد عن التقويم المجدول.'}
                    </p>
                </motion.div>

                {/* Upcoming Events */}
                <motion.div variants={itemVariants as any} className="space-y-5">
                    <div className="flex items-center gap-3 mb-4 px-2">
                        <div className="w-10 h-10 rounded-3xl bg-[var(--theme-accent)]/10 flex items-center justify-center border border-[var(--theme-accent)]/20 shadow-inner">
                            <Clock className="w-5 h-5 text-[var(--theme-accent)]" />
                        </div>
                        <h3 className="text-xl font-black text-[var(--card-text)] drop-shadow-md">
                            {isEnglish ? 'Upcoming Events' : 'المناسبات القادمة'}
                        </h3>
                    </div>

                    <div className="grid gap-4">
                        {upcomingEvents.map((event, index) => (
                            <TiltCard key={index}>
                                <motion.div 
                                    whileHover={{ scale: 1.02 }}
                                    className={`relative overflow-hidden  bg-[var(--card-bg)] border border-[var(--card-border)] shadow-lg rounded-3xl p-6 flex items-center justify-between group transform-style-3d`}
                                >
                                    <div className="flex items-center gap-5">
                                        <div className={`w-14 h-14 rounded-3xl bg-[var(--card-bg)] border border-[var(--card-border)] flex items-center justify-center ${event.color} shadow-[0_10px_20px_rgba(0,0,0,0.3)] group-hover:scale-110 group-hover:-rotate-6 transition-all duration-500 transform translate-z-20`}>
                                            <event.icon className="w-6 h-6 drop-shadow-md" />
                                        </div>
                                        <div className="transform translate-z-10">
                                            <h4 className="text-lg font-black text-[var(--card-text)] group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-[var(--theme-accent)] transition-colors duration-300">{event.title}</h4>
                                            <p className="text-sm font-bold text-[var(--card-text-muted)] mt-1">{event.date}</p>
                                        </div>
                                    </div>
                                    <div className={`w-10 h-10 rounded-full bg-[var(--card-bg)] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-z-10 ${isEnglish ? 'group-hover:translate-x-2' : 'group-hover:-translate-x-2'}`}>
                                        {isEnglish ? <ChevronRight className="w-5 h-5 text-[var(--card-text-muted)]" /> : <ChevronLeft className="w-5 h-5 text-[var(--card-text-muted)]" />}
                                    </div>
                                </motion.div>
                            </TiltCard>
                        ))}
                    </div>
                </motion.div>

            </motion.div>
        </div>
    );
};

export default CalendarTab;
