import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    CalendarDays, X, Copy, Check, Sunrise, Sun, Sunset, Moon, 
    Clock, Sparkles, ChevronLeft, ChevronRight, Calendar as CalendarIcon, 
    Share2, Table as TableIcon, LayoutGrid, Heart, Shield
} from 'lucide-react';
import type { Settings } from '../../types';
import { getPrayerTimes } from '../../services/prayerTimeService';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { Portal } from '../ui/Portal';
import CardShareModal, { CardShareData } from '../share/CardShareModal';

interface City {
    name: string;
    lat: number;
    lng: number;
    country: string;
}

interface Props {
    isOpen: boolean;
    onClose: () => void;
    selectedCity: City;
    settings: Settings;
    formatNumber: (num: any) => string;
}

interface DayPrayerInfo {
    dateObj: Date;
    gregDateStr: string;
    hijriDateStr: string;
    dayName: string;
    isToday: boolean;
    isTomorrow: boolean;
    isFriday: boolean;
    times: {
        Fajr: string;
        Sunrise: string;
        Dhuhr: string;
        Asr: string;
        Maghrib: string;
        Isha: string;
        Imsak?: string;
        Midnight?: string;
        Lastthird?: string;
    };
}

export const UpcomingPrayerScheduleModal: React.FC<Props> = ({
    isOpen,
    onClose,
    selectedCity,
    settings,
    formatNumber
}) => {
    useBodyScrollLock(isOpen);
    const [viewMode, setViewMode] = useState<'interactive' | 'matrix'>('interactive');
    const [selectedTab, setSelectedTab] = useState<'week' | 'month' | 'custom'>('week');
    const [customDateStr, setCustomDateStr] = useState<string>(new Date().toISOString().split('T')[0]);
    const [daysList, setDaysList] = useState<DayPrayerInfo[]>([]);
    const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);
    const [loading, setLoading] = useState<boolean>(true);
    const [copiedToast, setCopiedToast] = useState<boolean>(false);

    useEffect(() => {
        if (!isOpen) return;
        let isMounted = true;

        async function loadData() {
            setLoading(true);
            const count = selectedTab === 'week' ? 7 : selectedTab === 'month' ? 30 : 1;
            const start = selectedTab === 'custom' && customDateStr ? new Date(customDateStr) : new Date();
            
            const results: DayPrayerInfo[] = [];
            for (let i = 0; i < count; i++) {
                const d = new Date(start);
                d.setDate(d.getDate() + i);
                
                const times = await getPrayerTimes(
                    selectedCity.lat,
                    selectedCity.lng,
                    (settings as any).calculationMethod || 'MWL',
                    settings,
                    d
                );

                const dayName = new Intl.DateTimeFormat('ar-EG', { weekday: 'long' }).format(d);
                const gregDateStr = new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
                let hijriDateStr = '';
                try {
                    hijriDateStr = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-uma', { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
                } catch {
                    hijriDateStr = '';
                }

                const todayStr = new Date().toDateString();
                const targetStr = d.toDateString();
                const tomorrow = new Date(); 
                tomorrow.setDate(tomorrow.getDate() + 1);
                const isToday = targetStr === todayStr;
                const isTomorrow = targetStr === tomorrow.toDateString();
                const isFriday = d.getDay() === 5;

                // Calculate Last Third of night & Midnight approx if not present
                let fajrTime = times?.Fajr?.split(' ')[0] || '04:15';
                let maghribTime = times?.Maghrib?.split(' ')[0] || '18:50';
                let imsakTime = times?.Imsak?.split(' ')[0];
                let midnightTime = times?.Midnight?.split(' ')[0];
                let lastThirdTime = times?.Lastthird?.split(' ')[0];

                if (!imsakTime && fajrTime) {
                    const [fh, fm] = fajrTime.split(':').map(Number);
                    const totalMins = (fh * 60 + fm - 10 + 1440) % 1440;
                    imsakTime = `${String(Math.floor(totalMins / 60)).padStart(2, '0')}:${String(totalMins % 60).padStart(2, '0')}`;
                }

                if (!midnightTime && maghribTime && fajrTime) {
                    const [mh, mm] = maghribTime.split(':').map(Number);
                    const [fh, fm] = fajrTime.split(':').map(Number);
                    const mTotal = mh * 60 + mm;
                    const fTotal = fh * 60 + fm + 1440;
                    const midMins = Math.floor((mTotal + fTotal) / 2) % 1440;
                    midnightTime = `${String(Math.floor(midMins / 60)).padStart(2, '0')}:${String(midMins % 60).padStart(2, '0')}`;
                    const thirdSpan = (fTotal - mTotal) / 3;
                    const lastThirdMins = Math.floor(fTotal - thirdSpan) % 1440;
                    lastThirdTime = `${String(Math.floor(lastThirdMins / 60)).padStart(2, '0')}:${String(lastThirdMins % 60).padStart(2, '0')}`;
                }

                results.push({
                    dateObj: d,
                    gregDateStr,
                    hijriDateStr,
                    dayName,
                    isToday,
                    isTomorrow,
                    isFriday,
                    times: {
                        Fajr: fajrTime,
                        Sunrise: times?.Sunrise?.split(' ')[0] || '05:45',
                        Dhuhr: times?.Dhuhr?.split(' ')[0] || '12:15',
                        Asr: times?.Asr?.split(' ')[0] || '15:35',
                        Maghrib: maghribTime,
                        Isha: times?.Isha?.split(' ')[0] || '20:15',
                        Imsak: imsakTime,
                        Midnight: midnightTime,
                        Lastthird: lastThirdTime,
                    }
                });
            }

            if (isMounted) {
                setDaysList(results);
                setSelectedDayIndex(0);
                setLoading(false);
            }
        }

        loadData();
        return () => { isMounted = false; };
    }, [isOpen, selectedTab, customDateStr, selectedCity, settings]);

    const format12H = (time24?: string) => {
        if (!time24 || !time24.includes(':')) return time24 || '--:--';
        const [hStr, mStr] = time24.split(':');
        let h = parseInt(hStr, 10);
        const m = parseInt(mStr, 10);
        if (isNaN(h) || isNaN(m)) return time24;
        
        if (settings.timeFormat === '24') {
            return `${formatNumber(String(h).padStart(2, '0'))}:${formatNumber(String(m).padStart(2, '0'))}`;
        }

        const period = h >= 12 ? 'م' : 'ص';
        h = h % 12 || 12;
        return `${formatNumber(h)}:${formatNumber(m.toString().padStart(2, '0'))} ${period}`;
    };

    const handleCopySchedule = () => {
        if (!daysList.length) return;
        let text = `📅 مواقيت الصلاة المباركة - ${selectedCity.name}، ${selectedCity.country}\n`;
        text += `========================================\n`;
        daysList.forEach(d => {
            text += `📌 ${d.dayName} (${d.gregDateStr}${d.hijriDateStr ? ` - ${d.hijriDateStr}` : ''}):\n`;
            text += `  • الفجر: ${format12H(d.times.Fajr)}   | الشروق: ${format12H(d.times.Sunrise)}\n`;
            text += `  • الظهر: ${format12H(d.times.Dhuhr)}   | العصر: ${format12H(d.times.Asr)}\n`;
            text += `  • المغرب: ${format12H(d.times.Maghrib)}  | العشاء: ${format12H(d.times.Isha)}\n`;
            if (d.times.Lastthird) {
                text += `  • قيام الليل (الثلث الأخير): ${format12H(d.times.Lastthird)}\n`;
            }
            text += `----------------------------------------\n`;
        });
        text += `\nتطبيق آجر - رفيقك اليومي للعبادة والطاعات ✨`;
        navigator.clipboard.writeText(text);
        setCopiedToast(true);
        setTimeout(() => setCopiedToast(false), 2500);
    };

    const [isCardShareOpen, setIsCardShareOpen] = useState(false);
    const [cardShareData, setCardShareData] = useState<CardShareData | null>(null);

    const handleShareAsCard = () => {
        if (!daysList.length) return;
        const dayToShare = activeDay || daysList[0];
        setCardShareData({
            type: 'prayer_times',
            title: `مواقيت الصلاة المباركة`,
            subtitle: `${dayToShare.dayName} (${dayToShare.gregDateStr})`,
            locationName: `${selectedCity.name}، ${selectedCity.country}`,
            hijriDate: dayToShare.hijriDateStr,
            gregorianDate: dayToShare.gregDateStr,
            badge: dayToShare.isToday ? 'مواقيت اليوم' : dayToShare.dayName,
            prayerSchedule: [
                { key: 'Fajr', name: 'الفجر', time: format12H(dayToShare.times.Fajr) },
                { key: 'Sunrise', name: 'الشروق', time: format12H(dayToShare.times.Sunrise) },
                { key: 'Dhuhr', name: 'الظهر', time: format12H(dayToShare.times.Dhuhr) },
                { key: 'Asr', name: 'العصر', time: format12H(dayToShare.times.Asr) },
                { key: 'Maghrib', name: 'المغرب', time: format12H(dayToShare.times.Maghrib) },
                { key: 'Isha', name: 'العشاء', time: format12H(dayToShare.times.Isha) },
            ],
        });
        setIsCardShareOpen(true);
    };

    const activeDay = daysList[selectedDayIndex] || daysList[0];

    if (!isOpen) return null;

    return (
        <Portal>
            <AnimatePresence>
                <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/65 backdrop-blur-md pointer-events-auto" dir="rtl">
                <motion.div
                    initial={{ y: '100%', opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: '100%', opacity: 0 }}
                    transition={{ type: 'spring', damping: 28, stiffness: 320 }}
                    className="w-full max-w-lg bg-white/95 dark:bg-[#191b22]/95 backdrop-blur-2xl border border-slate-200/80 dark:border-white/[0.08] rounded-t-[32px] sm:rounded-[30px] p-4 sm:p-5 text-start shadow-[0_24px_64px_-12px_rgba(0,0,0,0.25),0_8px_24px_-6px_rgba(0,0,0,0.1)] dark:shadow-[0_32px_80px_-16px_rgba(0,0,0,0.85)] flex flex-col max-h-[92vh] sm:max-h-[88vh] overflow-hidden relative text-slate-900 dark:text-slate-100"
                >
                    {/* Top Subtle Gradient Light Glow */}
                    <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-teal-400 opacity-90 pointer-events-none" />

                    {/* Top drag bar indicator for mobile */}
                    <div className="w-10 h-1.5 bg-slate-300 dark:bg-white/20 rounded-full mx-auto mb-3 sm:hidden shrink-0" />

                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/[0.06] pb-3 mb-3 shrink-0 relative z-10">
                        <div className="flex items-center gap-2.5">
                            <div className="w-10 h-10 rounded-[14px] bg-blue-500/10 dark:bg-blue-400/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shadow-2xs">
                                <CalendarDays className="w-5 h-5" />
                            </div>
                            <div>
                                <h3 className="text-base font-black text-slate-900 dark:text-slate-100 font-amiri flex items-center gap-1.5">
                                    <span>جدول مواقيت الصلاة للأيام</span>
                                </h3>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-bold flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                                    <span>{selectedCity.name}، {selectedCity.country}</span>
                                </p>
                            </div>
                        </div>

                        {/* View Switcher & Close */}
                        <div className="flex items-center gap-1.5">
                            <button
                                onClick={() => setViewMode(prev => prev === 'interactive' ? 'matrix' : 'interactive')}
                                className="px-2.5 py-1.5 rounded-xl bg-slate-100/90 hover:bg-slate-200 dark:bg-white/[0.07] dark:hover:bg-white/[0.14] text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center gap-1.5 transition-all shadow-2xs"
                                title={viewMode === 'interactive' ? 'عرض الجدول المصفوفي' : 'عرض البطاقات التفاعلية'}
                            >
                                {viewMode === 'interactive' ? (
                                    <>
                                        <TableIcon className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                        <span className="hidden sm:inline text-[11px]">جدول</span>
                                    </>
                                ) : (
                                    <>
                                        <LayoutGrid className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                                        <span className="hidden sm:inline text-[11px]">بطاقات</span>
                                    </>
                                )}
                            </button>

                            <button
                                onClick={onClose}
                                className="w-8.5 h-8.5 rounded-full bg-slate-100/90 hover:bg-slate-200 dark:bg-white/[0.07] dark:hover:bg-white/[0.14] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-all cursor-pointer active:scale-90 shadow-2xs"
                                aria-label="إغلاق"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    {/* Filter Period Tabs - Material 3 Segmented Button */}
                    <div className="flex flex-col gap-2 mb-3 shrink-0 relative z-10">
                        <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-2xl border border-slate-200/80 dark:border-slate-700/60 text-xs font-bold">
                            <button
                                onClick={() => setSelectedTab('week')}
                                className={`py-2 rounded-xl transition-all cursor-pointer font-amiri ${
                                    selectedTab === 'week' 
                                        ? 'bg-teal-600 text-white font-black shadow-xs' 
                                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                                }`}
                            >
                                الأسبوع (٧ أيام)
                            </button>

                            <button
                                onClick={() => setSelectedTab('month')}
                                className={`py-2 rounded-xl transition-all cursor-pointer font-amiri ${
                                    selectedTab === 'month' 
                                        ? 'bg-teal-600 text-white font-black shadow-xs' 
                                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                                }`}
                            >
                                الشهر (٣٠ يوماً)
                            </button>

                            <button
                                onClick={() => setSelectedTab('custom')}
                                className={`py-2 rounded-xl transition-all cursor-pointer font-amiri ${
                                    selectedTab === 'custom' 
                                        ? 'bg-teal-600 text-white font-black shadow-xs' 
                                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                                }`}
                            >
                                تاريخ محدد 🗓️
                            </button>
                        </div>

                        {selectedTab === 'custom' && (
                            <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/50 p-2.5 rounded-2xl border border-slate-200/80 dark:border-slate-700/60">
                                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 shrink-0">اختر بداية التاريخ:</span>
                                <input 
                                    type="date"
                                    value={customDateStr}
                                    onChange={(e) => setCustomDateStr(e.target.value)}
                                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-800 dark:text-slate-200 font-mono w-full focus:outline-none focus:border-teal-500"
                                />
                            </div>
                        )}
                    </div>

                    {/* MAIN SCROLLABLE CONTENT BODY */}
                    <div className="flex-1 overflow-y-auto overscroll-contain touch-pan-y custom-scroll pr-0.5 flex flex-col gap-3 min-h-0 relative z-10">
                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-16 text-teal-600 dark:text-teal-400 gap-3">
                                <div className="w-10 h-10 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
                                <span className="text-sm font-bold font-amiri text-slate-700 dark:text-slate-300">جارِ احتساب مواقيت الأيام بدقة وفق إحداثيات موقعك...</span>
                            </div>
                        ) : daysList.length === 0 ? (
                            <div className="text-center py-12 text-slate-500 text-xs font-amiri">لا تتوفر مواقيت مسجلة لهذه الفترة</div>
                        ) : viewMode === 'interactive' ? (
                            /* ========================================================================= */
                            /* MODE 1: INTERACTIVE DAY STRIP & DETAILED SPIRITUAL CARD                   */
                            /* ========================================================================= */
                            <div className="flex flex-col gap-3">
                                {/* Horizontal Interactive Day Carousel Strip */}
                                <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scroll scroll-smooth select-none">
                                    {daysList.map((day, idx) => {
                                        const isSelected = selectedDayIndex === idx;
                                        return (
                                            <button
                                                key={day.dateObj.toISOString()}
                                                onClick={() => setSelectedDayIndex(idx)}
                                                className={`shrink-0 px-3.5 py-2.5 rounded-2xl border flex flex-col items-center gap-1 transition-all cursor-pointer min-w-[76px] ${
                                                    isSelected
                                                        ? 'bg-teal-50 dark:bg-teal-950/60 border-teal-500 text-teal-800 dark:text-teal-200 shadow-xs ring-1 ring-teal-500/50'
                                                        : day.isToday
                                                        ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800/60 text-amber-800 dark:text-amber-200'
                                                        : 'bg-white dark:bg-slate-800/40 border-slate-200/80 dark:border-slate-700/60 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                                                }`}
                                            >
                                                <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                                                    {day.isToday ? 'اليوم' : day.isTomorrow ? 'غداً' : day.dayName}
                                                </span>
                                                <span className="text-xs font-black font-amiri text-teal-700 dark:text-teal-300">
                                                    {day.gregDateStr.split(' ')[0]}
                                                </span>
                                                <span className="text-[9px] font-mono text-slate-500 dark:text-slate-400">
                                                    {day.times.Maghrib ? format12H(day.times.Maghrib).split(' ')[0] : ''}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* Active Day Detail Card */}
                                {activeDay && (
                                    <motion.div 
                                        key={activeDay.dateObj.toISOString()}
                                        initial={{ opacity: 0, scale: 0.96 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="p-4 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 shadow-xs flex flex-col gap-3"
                                    >
                                        {/* Day Banner Header */}
                                        <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-slate-700/60 pb-2.5">
                                            <div className="flex items-center gap-2">
                                                <span className="text-lg font-black text-slate-900 dark:text-slate-100 font-amiri">{activeDay.dayName}</span>
                                                {activeDay.isToday && (
                                                    <span className="bg-teal-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                                                        اليوم
                                                    </span>
                                                )}
                                                {activeDay.isFriday && (
                                                    <span className="bg-emerald-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-xs">
                                                        جمعة مباركة 🕌
                                                    </span>
                                                )}
                                            </div>
                                            <div className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                                                <span>{activeDay.gregDateStr}</span>
                                                {activeDay.hijriDateStr && (
                                                    <>
                                                        <span className="text-slate-400">•</span>
                                                        <span className="text-teal-700 dark:text-teal-300 font-semibold">{activeDay.hijriDateStr}</span>
                                                    </>
                                                )}
                                            </div>
                                        </div>

                                        {/* 6 Primary Prayers Grid */}
                                        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                                            {[
                                                { name: 'الفجر', val: activeDay.times.Fajr, icon: Sunrise, color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200/60 dark:border-indigo-800/40' },
                                                { name: 'الشروق', val: activeDay.times.Sunrise, icon: Sunrise, color: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-50 dark:bg-rose-950/40 border-rose-200/60 dark:border-rose-800/40' },
                                                { name: 'الظهر', val: activeDay.times.Dhuhr, icon: Sun, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200/60 dark:border-amber-800/40' },
                                                { name: 'العصر', val: activeDay.times.Asr, icon: Sun, color: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-50 dark:bg-orange-950/40 border-orange-200/60 dark:border-orange-800/40' },
                                                { name: 'المغرب', val: activeDay.times.Maghrib, icon: Sunset, color: 'text-teal-700 dark:text-teal-300', bg: 'bg-teal-50 dark:bg-teal-950/40 border-teal-200/60 dark:border-teal-800/40' },
                                                { name: 'العشاء', val: activeDay.times.Isha, icon: Moon, color: 'text-sky-600 dark:text-sky-400', bg: 'bg-sky-50 dark:bg-sky-950/40 border-sky-200/60 dark:border-sky-800/40' },
                                            ].map((p) => {
                                                const IconComp = p.icon;
                                                return (
                                                    <div 
                                                        key={p.name} 
                                                        className={`p-2.5 rounded-2xl border ${p.bg} flex flex-col items-center justify-center text-center shadow-xs transition-transform active:scale-95`}
                                                    >
                                                        <div className="flex items-center gap-1 mb-1">
                                                            <IconComp className={`w-3.5 h-3.5 ${p.color}`} />
                                                            <span className={`text-[11px] font-black font-amiri ${p.color}`}>{p.name}</span>
                                                        </div>
                                                        <span className="text-xs font-black text-slate-800 dark:text-slate-200 font-mono tracking-wide" dir="ltr">
                                                            {format12H(p.val)}
                                                        </span>
                                                    </div>
                                                );
                                            })}
                                        </div>

                                        {/* Spiritual Extra Timings */}
                                        <div className="mt-1 p-3 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700/60 flex items-center justify-between text-[11px] font-bold text-slate-600 dark:text-slate-400 flex-wrap gap-2">
                                            <div className="flex items-center gap-1.5">
                                                <Moon className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                                                <span className="text-purple-700 dark:text-purple-300">قيام الليل:</span>
                                                <span className="font-mono text-slate-800 dark:text-slate-200" dir="ltr">{format12H(activeDay.times.Lastthird)}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <Clock className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                                                <span className="text-teal-700 dark:text-teal-300">منتصف الليل:</span>
                                                <span className="font-mono text-slate-800 dark:text-slate-200" dir="ltr">{format12H(activeDay.times.Midnight)}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <Shield className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                                                <span className="text-amber-700 dark:text-amber-300">الإمساك:</span>
                                                <span className="font-mono text-slate-800 dark:text-slate-200" dir="ltr">{format12H(activeDay.times.Imsak)}</span>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </div>
                        ) : (
                            /* ========================================================================= */
                            /* MODE 2: FULL COMPARATIVE TABULAR MATRIX VIEW                              */
                            /* ========================================================================= */
                            <div className="overflow-x-auto rounded-2xl border border-slate-200/80 dark:border-slate-700/60 bg-white dark:bg-slate-900/60">
                                <table className="w-full text-start text-xs">
                                    <thead>
                                        <tr className="bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-bold font-amiri">
                                            <th className="p-2.5 text-start">اليوم والتاريخ</th>
                                            <th className="p-2 text-center">الفجر</th>
                                            <th className="p-2 text-center">الشروق</th>
                                            <th className="p-2 text-center">الظهر</th>
                                            <th className="p-2 text-center">العصر</th>
                                            <th className="p-2 text-center">المغرب</th>
                                            <th className="p-2 text-center">العشاء</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70 font-mono">
                                        {daysList.map((day) => (
                                            <tr 
                                                key={day.dateObj.toISOString()}
                                                className={`transition-colors ${
                                                    day.isToday 
                                                        ? 'bg-teal-50/80 dark:bg-teal-950/40 text-teal-800 dark:text-teal-200 font-bold' 
                                                        : day.isFriday 
                                                        ? 'bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-200' 
                                                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-700 dark:text-slate-300'
                                                }`}
                                            >
                                                <td className="p-2.5 font-amiri font-bold whitespace-nowrap text-start">
                                                    <div className="flex items-center gap-1.5">
                                                        <span>{day.dayName}</span>
                                                        <span className="text-[10px] text-slate-400">({day.gregDateStr.split(' ')[0]})</span>
                                                        {day.isToday && <span className="bg-teal-600 text-white text-[8px] font-bold px-1.5 py-0.2 rounded-full">اليوم</span>}
                                                    </div>
                                                </td>
                                                <td className="p-2 text-center" dir="ltr">{format12H(day.times.Fajr)}</td>
                                                <td className="p-2 text-center" dir="ltr">{format12H(day.times.Sunrise)}</td>
                                                <td className="p-2 text-center" dir="ltr">{format12H(day.times.Dhuhr)}</td>
                                                <td className="p-2 text-center" dir="ltr">{format12H(day.times.Asr)}</td>
                                                <td className="p-2 text-center font-bold text-teal-700 dark:text-teal-300" dir="ltr">{format12H(day.times.Maghrib)}</td>
                                                <td className="p-2 text-center" dir="ltr">{format12H(day.times.Isha)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    {/* Footer Actions */}
                    <div className="mt-3 pt-3 border-t border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between gap-2 shrink-0 relative z-10">
                        <button
                            onClick={handleShareAsCard}
                            disabled={loading || !daysList.length}
                            className="flex-1 py-2.5 px-3 rounded-2xl bg-[#0b57d0] hover:bg-[#0842a0] dark:bg-[#a8c7fa] dark:hover:bg-[#8bb4f8] text-white dark:text-[#00325b] font-black text-xs flex items-center justify-center gap-2 shadow-xs transition-all active:scale-98 disabled:opacity-50 cursor-pointer"
                        >
                            <Share2 className="w-4 h-4" />
                            <span>مشاركة كبطاقة صورة</span>
                        </button>

                        <button
                            onClick={handleCopySchedule}
                            disabled={loading || !daysList.length}
                            className="py-2.5 px-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.08] dark:hover:bg-white/[0.14] text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-all active:scale-98 disabled:opacity-50 cursor-pointer border border-slate-200/80 dark:border-white/[0.08]"
                            title="نسخ النص العادي"
                        >
                            {copiedToast ? (
                                <>
                                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                                    <span className="hidden sm:inline">تم النسخ</span>
                                </>
                            ) : (
                                <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span className="hidden sm:inline">نسخ النص</span>
                                </>
                            )}
                        </button>

                        <button
                            onClick={onClose}
                            className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-2xl border border-slate-200/80 dark:border-slate-700 cursor-pointer active:scale-95 transition-all"
                        >
                            إغلاق
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>

        <CardShareModal
            isOpen={isCardShareOpen}
            onClose={() => setIsCardShareOpen(false)}
            data={cardShareData}
            isEnglish={settings?.language === 'en'}
        />
        </Portal>
    );
};
