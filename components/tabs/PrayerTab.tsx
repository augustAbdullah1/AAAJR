
import { UnifiedHeader } from '../ui/UnifiedHeader';
import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { getPrayerTimes } from '../../services/prayerTimeService';
import type { PrayerTimes, Settings, Profile } from '../../types';
import useLocalStorage from '../../hooks/useLocalStorage';
import Spinner from '../ui/Spinner';
import BackButton from '../ui/BackButton';
import { Clock, MapPin, Compass, ChevronLeft, Sun, Moon, Sunrise, Sunset, CloudMoon, Bell, BellOff, Sparkles } from 'lucide-react';
import { logActivity } from '../../services/activityService';
import { useNumberFormatter } from '../../translations';

const formatTime12 = (time: string, formatNumber: (n: string | number) => string) => {
    if (!time) return '--:--';
    const [h, m] = time.split(':');
    const hour = parseInt(h);
    const suffix = hour >= 12 ? 'PM' : 'AM';
    const convertedHour = ((hour + 11) % 12 + 1);
    return `${formatNumber(convertedHour.toString().padStart(2, '0'))}:${formatNumber(m)} ${suffix}`;
};

const formatTime12Arabic = (time: string, formatNumber: (n: string | number) => string) => {
    if (!time) return '--:--';
    const [h, m] = time.split(':');
    const hour = parseInt(h);
    const suffix = hour >= 12 ? 'م' : 'ص';
    const convertedHour = ((hour + 11) % 12 + 1);
    return `${formatNumber(convertedHour.toString())}:${formatNumber(m)} ${suffix}`;
};

// --- Celestial Chronometer Visualizer ---
const CelestialChronometer: React.FC<{ 
    prayers: { key: string, name: string, time: string, minutes: number, icon: React.ReactNode }[], 
    currentMinutes: number,
    timeFormat: '12' | '24',
    formatNumber: (n: string | number) => string
}> = ({ prayers, currentMinutes, timeFormat, formatNumber }) => {
    if (prayers.length === 0) return null;

    const radius = 120;
    const center = 150;
    
    const getAngle = (mins: number) => (mins / 1440) * 360 - 90;
    const currentAngle = getAngle(currentMinutes);
    
    const getCoords = (angle: number, r: number) => {
        const rad = (angle * Math.PI) / 180;
        return {
            x: center + r * Math.cos(rad),
            y: center + r * Math.sin(rad)
        };
    };

    const sunPos = getCoords(currentAngle, radius);
    const isNight = currentMinutes < (prayers.find(p => p.key === 'Fajr')?.minutes || 300) || currentMinutes > (prayers.find(p => p.key === 'Isha')?.minutes || 1200);

    const formatCurrentTime = () => {
        const now = new Date();
        const h = now.getHours();
        const m = now.getMinutes().toString().padStart(2, '0');
        if (timeFormat === '12') {
            const hour = ((h + 11) % 12 + 1);
            return `${formatNumber(hour.toString())}:${formatNumber(m)}`;
        }
        return `${formatNumber(h.toString().padStart(2, '0'))}:${formatNumber(m)}`;
    };

    const getSuffix = () => {
        if (timeFormat === '24') return '';
        return new Date().getHours() >= 12 ? 'م' : 'ص';
    };

    const sunriseMins = prayers.find(p => p.key === 'Sunrise')?.minutes || 360;
    const sunsetMins = prayers.find(p => p.key === 'Maghrib')?.minutes || 1080;
    
    const startAngle = getAngle(sunriseMins);
    const endAngle = getAngle(sunsetMins);
    
    const describeArc = (x: number, y: number, r: number, startAngle: number, endAngle: number) => {
        const start = getCoords(endAngle, r);
        const end = getCoords(startAngle, r);
        const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
        return [
            "M", start.x, start.y, 
            "A", r, r, 0, largeArcFlag, 0, end.x, end.y
        ].join(" ");
    };

    return (
        <div className="relative w-full aspect-square max-w-[350px] mx-auto mb-10 flex items-center justify-center">
            <div className="pt-4 w-full z-20 relative px-2">
                <UnifiedHeader title="مواقيت الصلاة" subtitle="أقم الصلاة" icon={<Sparkles className="w-5 h-5"/>} color="var(--theme-accent, var(--theme-accent))" />
            </div>

            {/* Atmospheric Backgrounds */}
            <div className="absolute inset-0 rounded-full bg-white/10 dark:bg-black/20 border border-white/30 dark:border-white/[0.08] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.3),_inset_0_4px_12px_rgba(255,255,255,0.15)] backdrop-blur-[35px]" />
            
            <svg width="300" height="300" viewBox="0 0 300 300" className="relative z-10 overflow-visible">
                <defs>
                    <filter id="glow-celestial" x="-100%" y="-100%" width="300%" height="300%">
                        <feGaussianBlur stdDeviation="15" result="blur" />
                        <feComposite in="SourceGraphic" in2="blur" operator="over" />
                    </filter>
                </defs>

                {/* Main Orbit Path */}
                <circle cx={center} cy={center} r={radius} fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2,24" className="text-[var(--card-text-muted)] opacity-10" />

                {/* Prayer Markers */}
                {prayers.map((p, i) => {
                    const angle = getAngle(p.minutes);
                    const pos = getCoords(angle, radius);
                    const isCurrent = currentMinutes >= p.minutes && (i === prayers.length - 1 || currentMinutes < prayers[i+1].minutes);

                    return (
                        <g key={p.key} className="transition-all duration-1000">
                            <line 
                                x1={getCoords(angle, radius - 15).x} y1={getCoords(angle, radius - 15).y}
                                x2={getCoords(angle, radius + 15).x} y2={getCoords(angle, radius + 15).y}
                                stroke={isCurrent ? "var(--theme-accent)" : "currentColor"}
                                strokeWidth={isCurrent ? "4" : "1"}
                                strokeLinecap="round"
                                className={isCurrent ? "" : "text-[var(--card-text-muted)] opacity-20"}
                            />
                            <text 
                                x={getCoords(angle, radius + 40).x} 
                                y={getCoords(angle, radius + 40).y}
                                textAnchor="middle"
                                dominantBaseline="middle"
                                fill="currentColor"
                                fontSize={isCurrent ? "14" : "10"}
                                fontWeight="900"
                                className={`font-amiri select-none transition-all duration-700 ${isCurrent ? 'text-[var(--card-text)]' : 'text-[var(--card-text-muted)] opacity-30'}`}
                            >
                                {p.name}
                            </text>
                        </g>
                    );
                })}

                <motion.g 
                    animate={{ 
                        scale: [1, 1.1, 1],
                        opacity: [0.8, 1, 0.8]
                    }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                >
                    <circle 
                        cx={sunPos.x} cy={sunPos.y} r={12} 
                        fill={isNight ? "#818cf8" : "#fbbf24"} 
                        className="transition-all duration-1000"
                    />
                </motion.g>

                <foreignObject x={center - 100} y={center - 50} width="200" height="100">
                    <div className="w-full h-full flex flex-col items-center justify-center text-center">
                        <div className="relative group">
                            <span className="text-4xl font-black text-[var(--card-text)] font-mono tracking-tighter leading-none block relative z-10">
                                {formatCurrentTime()}
                            </span>
                            {getSuffix() && (
                                <span className="text-[10px] text-[var(--card-text-muted)] font-black absolute -right-6 top-1">
                                    {getSuffix()}
                                </span>
                            )}
                        </div>
                        <span className="text-[8px] text-[var(--card-text-muted)]/20 font-black uppercase tracking-[0.4em] mt-4">Ajar Time</span>
                    </div>
                </foreignObject>
            </svg>
        </div>
    );
};

interface PrayerTabProps {
    settings: Settings;
    setSettings?: React.Dispatch<React.SetStateAction<Settings>>;
    profile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
    setIsTabBarVisible?: (visible: boolean) => void;
    onBack?: () => void;
}

const PrayerTab: React.FC<PrayerTabProps> = ({ settings, setSettings, profile, setProfile, onBack }) => {
    const formatNumber = useNumberFormatter(settings);
    const [prayerTimes, setPrayerTimes] = useState<PrayerTimes | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [locationName, setLocationName] = useState<string>('جاري تحديد الموقع...');
    const [timeFormat, setTimeFormat] = useLocalStorage<'12' | '24'>('timeFormat', settings.timeFormat || '12');

    // Make sure we keep local state in sync if global settings change
    useEffect(() => {
        if (settings.timeFormat && settings.timeFormat !== timeFormat) {
            setTimeFormat(settings.timeFormat);
        }
    }, [settings.timeFormat, timeFormat]);

    const [notifications, setNotifications] = useLocalStorage<Record<string, boolean>>('prayerNotifications', {});
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const currentMinutes = currentTime.getHours() * 60 + currentTime.getMinutes();

    // Tahajjud Calculator
    const tahajjudTime = useMemo(() => {
        if (!prayerTimes) return null;
        
        const parseTime = (t: string) => {
            const [h, m] = t.split(':').map(Number);
            return h * 60 + m;
        };

        const maghribMins = parseTime(prayerTimes.Maghrib);
        const fajrMins = parseTime(prayerTimes.Fajr) + 24 * 60; // Next day
        
        const nightDuration = fajrMins - maghribMins;
        const lastThirdStartMins = maghribMins + (nightDuration * 2) / 3;
        
        const h = Math.floor((lastThirdStartMins % 1440) / 60);
        const m = Math.floor(lastThirdStartMins % 60);
        
        return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
    }, [prayerTimes]);


    useEffect(() => {
        let active = true;
        setIsLoading(true);
        
        const loadWithCoords = async (lat: number, lon: number, isCached: boolean, overrideName?: string) => {
            const times = await getPrayerTimes(lat, lon, settings.prayerMethod);
            if (!active) return;
            if (times) {
                setPrayerTimes(times);
                setError(null);
            } else if (!isCached) {
                setError('تعذر تحميل مواقيت الصلاة.');
            }
            
            if (overrideName) {
                setLocationName(overrideName);
            }

            if (!isCached) {
                try {
                    const res = await fetch(`/api/proxy/nominatim?lat=${lat}&lon=${lon}`);
                    const data = await res.json();
                    if (active) {
                        if (data && data.address) {
                            const city = data.address.city || data.address.town || data.address.state;
                            const country = data.address.country;
                            const name = city && country ? `${city}، ${country}` : country || 'الرياض، السعودية';
                            setLocationName(name);
                            localStorage.setItem('cached_location_name', name);
                        } else {
                            setLocationName('الرياض، السعودية');
                        }
                    }
                } catch (e) {
                    if (active) setLocationName('الرياض، السعودية');
                }
            }
            if (active && (!isCached || times)) {
                setIsLoading(false);
            }
        };

        const cachedLat = localStorage.getItem('cached_latitude');
        const cachedLon = localStorage.getItem('cached_longitude');
        const cachedLocName = localStorage.getItem('cached_location_name');

        if (cachedLat && cachedLon) {
            const lat = parseFloat(cachedLat);
            const lon = parseFloat(cachedLon);
            loadWithCoords(lat, lon, true, cachedLocName || undefined);
        }

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                if (!active) return;
                const { latitude, longitude } = position.coords;
                
                localStorage.setItem('cached_latitude', latitude.toString());
                localStorage.setItem('cached_longitude', longitude.toString());

                const hasSignificantChange = !cachedLat || !cachedLon || 
                    Math.abs(parseFloat(cachedLat) - latitude) > 0.05 || 
                    Math.abs(parseFloat(cachedLon) - longitude) > 0.05;

                if (hasSignificantChange) {
                    loadWithCoords(latitude, longitude, false);
                } else {
                    setIsLoading(false);
                }
            },
            () => {
                if (!active) return;
                if (!cachedLat || !cachedLon) {
                    setError('يرجى تفعيل خدمة الموقع لعرض مواقيت الصلاة.');
                    loadWithCoords(24.7136, 46.6753, false, 'الرياض، السعودية');
                } else {
                    setIsLoading(false);
                }
            },
            { enableHighAccuracy: false, timeout: 5000, maximumAge: 3600000 }
        );

        return () => {
            active = false;
        };
    }, [settings.prayerMethod]);

    const formatTime = (time: string) => {
        if (!time) return '--:--';
        if (timeFormat === '12') {
            const [h, m] = time.split(':');
            const hour = parseInt(h);
            const suffix = hour >= 12 ? 'م' : 'ص';
            const convertedHour = ((hour + 11) % 12 + 1);
            return `${formatNumber(convertedHour.toString())}:${formatNumber(m)} ${suffix}`;
        }
        return formatNumber(time);
    };

    const prayerSchedule = useMemo(() => {
        if (!prayerTimes) return [];
        return [
            { key: 'Fajr', name: 'الفجر', time: prayerTimes.Fajr, icon: <Sunrise className="w-6 h-6" /> },
            { key: 'Sunrise', name: 'الشروق', time: prayerTimes.Sunrise, icon: <Sun className="w-6 h-6" /> },
            { key: 'Dhuhr', name: 'الظهر', time: prayerTimes.Dhuhr, icon: <Sun className="w-6 h-6" /> },
            { key: 'Asr', name: 'العصر', time: prayerTimes.Asr, icon: <Sun className="w-6 h-6 opacity-70" /> },
            { key: 'Maghrib', name: 'المغرب', time: prayerTimes.Maghrib, icon: <Sunset className="w-6 h-6" /> },
            { key: 'Isha', name: 'العشاء', time: prayerTimes.Isha, icon: <Moon className="w-6 h-6" /> },
        ].map(p => {
             if (!p.time) return { ...p, minutes: 0 };
             const [h, m] = p.time.split(':').map(Number);
             return { ...p, minutes: h * 60 + m };
        });
    }, [prayerTimes]);

    const getCurrentPrayerIndex = () => {
        if (prayerSchedule.length === 0) return -1;
        for (let i = 0; i < prayerSchedule.length; i++) {
            if (prayerSchedule[i].minutes > currentMinutes) return i - 1; 
        }
        return prayerSchedule.length - 1; 
    };

    const currentIdx = getCurrentPrayerIndex();
    const currentPrayer = prayerSchedule[currentIdx];
    const nextPrayer = prayerSchedule.length > 0 ? prayerSchedule[(currentIdx + 1) % prayerSchedule.length] : null;

    const countdown = useMemo(() => {
        if (!nextPrayer || !nextPrayer.time) return '00:00:00';
        const [h, m] = nextPrayer.time.split(':').map(Number);
        let nextMins = h * 60 + m;
        if (nextMins <= currentMinutes) nextMins += 1440;
        
        const diffSecs = (nextMins - currentMinutes) * 60 - currentTime.getSeconds();
        const hours = Math.floor(diffSecs / 3600);
        const mins = Math.floor((diffSecs % 3600) / 60);
        const secs = diffSecs % 60;
        
        return `${formatNumber(hours.toString().padStart(2, '0'))}:${formatNumber(mins.toString().padStart(2, '0'))}:${formatNumber(secs.toString().padStart(2, '0'))}`;
    }, [nextPrayer, currentMinutes, currentTime]);

    const toggleNotification = (key: string, name: string) => {
        const newState = !notifications[key];
        setNotifications(prev => ({ ...prev, [key]: newState }));
        
        logActivity(profile, setProfile, {
            type: 'action',
            target: `تنبيه صلاة ${name}`,
            detail: `${newState ? 'تفعيل' : 'إلغاء'} تنبيه صلاة ${name}`
        });
    };

    if (settings.isSeniorMode) {
        return (
            <div className="flex flex-col h-full overflow-y-auto custom-scroll  pb-48 bg-transparent">
                

                <div className="space-y-4">
                    {prayerSchedule.map((prayer) => {
                        const isCurrent = prayer.key === currentPrayer?.key;
                        return (
                            <div key={prayer.key} className={`p-6 rounded-3xl flex items-center justify-between border-2 shadow-lg transition-all ${isCurrent ? 'bg-indigo-500/10 border-indigo-500/30' : 'bg-[var(--card-bg)] border-[var(--card-border)]'}`}>
                                <div className="flex items-center gap-6">
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border ${isCurrent ? 'bg-indigo-500 text-[var(--card-text)] border-indigo-400' : 'bg-[var(--card-bg)] border-[var(--card-border)] text-[var(--card-text-muted)]'}`}>
                                        {React.cloneElement(prayer.icon as React.ReactElement, { size: 28 } as any)}
                                    </div>
                                    <div className="flex flex-col leading-tight">
                                        <h3 className="text-2xl font-black font-amiri text-[var(--card-text)]">{prayer.name}</h3>
                                        {isCurrent && <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mt-0.5">موعد الصلاة الآن</span>}
                                    </div>
                                </div>
                                <div className={`text-3xl font-black font-mono tracking-tighter ${isCurrent ? 'text-indigo-400' : 'text-[var(--card-text-muted)]'}`} dir="ltr">
                                    {formatTime(prayer.time)}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full overflow-y-auto custom-scroll relative overflow-hidden bg-transparent text-[var(--card-text)]">
            {/* Immersive Atmospheric Background */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <motion.div 
                    animate={{ 
                        scale: [1, 1.2, 1],
                        rotate: [0, 5, 0],
                        opacity: [0.15, 0.25, 0.15]
                    }}
                    transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-[-20%] left-[-10%] w-[120vw] h-[120vw] bg-[radial-gradient(circle_at_center,_var(--theme-accent-glow),_transparent_70%)] blur-[150px]" 
                />
                <motion.div 
                    animate={{ 
                        scale: [1.2, 1, 1.2],
                        rotate: [0, -5, 0],
                        opacity: [0.05, 0.1, 0.05]
                    }}
                    transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute bottom-[-20%] right-[-10%] w-[100vw] h-[100vw] bg-[radial-gradient(circle_at_center,_#4f46e5,_transparent_70%)] blur-[180px]" 
                />
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/arabesque.png')] opacity-[0.03] mix-blend-overlay" />
                
                {/* Floating Particles */}
                {[...Array(15)].map((_, i) => (
                    <motion.div
                        key={i}
                        className="absolute w-px h-px bg-[var(--card-text)]/20"
                        style={{
                            top: `${Math.random() * 100}%`,
                            left: `${Math.random() * 100}%`,
                        }}
                        animate={{
                            y: [0, -100, 0],
                            opacity: [0, 0.5, 0],
                        }}
                        transition={{
                            duration: 10 + Math.random() * 20,
                            repeat: Infinity,
                            ease: "linear",
                        }}
                    />
                ))}
            </div>

            {onBack && <BackButton onClick={onBack} className="!fixed !top-6 !right-6 !left-auto" />}

            {/* Header Controls */}
            <div className="relative z-30 p-6 flex justify-between items-center">
                <div className={`flex items-center gap-4 transition-all duration-300 ${onBack ? 'mr-16' : ''}`}>
                    <motion.div 
                        whileHover={{ scale: 1.05 }}
                        className="w-10 h-10 rounded-3xl bg-[var(--card-bg)]  flex items-center justify-center border border-[var(--card-border)] shadow-[0_15px_30px_rgba(0,0,0,0.1)] group overflow-hidden relative"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-[var(--theme-accent)]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                        <MapPin className="w-5 h-5 text-[var(--theme-accent)] relative z-10 transition-transform group-hover:scale-110" />
                    </motion.div>
                    <div>
                        <h2 className="text-base font-black tracking-tighter leading-none">{locationName}</h2>
                        <p className="text-[9px] text-[var(--card-text-muted)] font-black uppercase tracking-[0.4em] mt-1.5">توقيت فلكي دقيق</p>
                    </div>
                </div>
                
                <div className="bg-[var(--card-bg)]  p-1.5 rounded-3xl flex border border-[var(--card-border)] shadow-[0_15px_30px_rgba(0,0,0,0.1)]">
                    <button 
                        onClick={() => {
                            setTimeFormat('12');
                            if (setSettings) setSettings(prev => ({ ...prev, timeFormat: '12' }));
                        }} 
                        className={`px-4 py-1.5 rounded-3xl text-[10px] font-black transition-all duration-500 ${timeFormat === '12' ? 'bg-[var(--card-text)] text-[var(--theme-primary)] shadow-[0_8px_16px_rgba(0,0,0,0.1)] scale-105' : 'text-[var(--card-text-muted)] hover:text-[var(--card-text)]'}`}
                    >
                        12H
                    </button>
                    <button 
                        onClick={() => {
                            setTimeFormat('24');
                            if (setSettings) setSettings(prev => ({ ...prev, timeFormat: '24' }));
                        }} 
                        className={`px-4 py-1.5 rounded-3xl text-[10px] font-black transition-all duration-500 ${timeFormat === '24' ? 'bg-[var(--card-text)] text-[var(--theme-primary)] shadow-[0_8px_16px_rgba(0,0,0,0.1)] scale-105' : 'text-[var(--card-text-muted)] hover:text-[var(--card-text)]'}`}
                    >
                        24H
                    </button>
                </div>
            </div>

            {isLoading ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-8">
                    <div className="relative">
                        <Spinner />
                        <div className="absolute inset-0 blur-[40px] bg-[var(--theme-accent)]/30 animate-pulse" />
                    </div>
                    <p className="text-[12px] text-[var(--card-text-muted)] font-black uppercase tracking-[0.6em] animate-pulse">محاذاة الأجرام السماوية...</p>
                </div>
            ) : error ? (
                <div className="flex-1 flex items-center justify-center p-12">
                    <div className="bg-[var(--card-bg)]  p-16 rounded-3xl text-center border border-[var(--card-border)] shadow-[0_60px_120px_-20px_rgba(0,0,0,0.1)] max-w-md">
                        <div className="w-24 h-24 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 mx-auto mb-10 shadow-[0_0_50px_rgba(239,68,68,0.2)]">
                            <Compass className="w-12 h-12" />
                        </div>
                        <p className="text-[var(--card-text)]/80 font-black text-xl leading-relaxed mb-10">{error}</p>
                        <button onClick={() => window.location.reload()} className="px-12 py-4 rounded-full bg-[var(--card-text-muted)]/5 border border-[var(--card-border)] text-[11px] font-black uppercase tracking-[0.3em] hover:bg-[var(--card-text-muted)]/10 transition-all">إعادة المحاولة</button>
                    </div>
                </div>
            ) : (
                <div className="flex-1 flex flex-col overflow-hidden relative z-10">
                    <div className="px-6 md:px-10 pb-40">
                        {/* Celestial Visualizer */}
                        <CelestialChronometer 
                            prayers={prayerSchedule} 
                            currentMinutes={currentMinutes} 
                            timeFormat={timeFormat}
                            formatNumber={formatNumber}
                        />

                        {/* Current Prayer Hero Section */}
                        {currentPrayer && (
                            <motion.div 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mb-6 relative group"
                            >
                                <div className="relative border border-white/30 dark:border-white/[0.08] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.3),_inset_0_4px_12px_rgba(255,255,255,0.15)] bg-white/10 dark:bg-black/25 backdrop-blur-[35px] rounded-[2.5rem] p-6 md:p-10 overflow-hidden">
                                    {/* Highly-realistic Liquid Glass frosted specular reflections */}
                                    <div className="absolute top-1 left-6 right-6 h-[25%] bg-gradient-to-b from-white/20 to-transparent rounded-full opacity-60 dark:opacity-30 blur-[2px] pointer-events-none -z-10" />
                                    <div className="absolute inset-2 border-t border-l border-white/20 rounded-[2.3rem] opacity-50 pointer-events-none blur-[1px] -z-10" />
                                    
                                    {/* Floating Fluid Liquid Blob behind inside the card */}
                                    {!settings.isSeniorMode && !settings.reducedMotion && (
                                        <motion.div
                                            animate={{
                                                x: [-15, 15, -15],
                                                y: [-15, 15, -15],
                                                scale: [1, 1.2, 1],
                                            }}
                                            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                                            className="absolute -right-16 -top-16 w-48 h-48 bg-gradient-to-br from-indigo-500/20 via-sky-500/10 to-transparent blur-[25px] pointer-events-none -z-10"
                                        />
                                    )}

                                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                                        <div className="flex items-center gap-6">
                                            <div className="w-14 h-14 rounded-2xl bg-[var(--theme-accent)] text-black flex items-center justify-center shadow-lg relative overflow-hidden">
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-60" />
                                                {React.cloneElement(currentPrayer.icon as React.ReactElement, { className: 'w-7 h-7 relative z-10' } as any)}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2 mb-2 text-right">
                                                    <span className="text-[10px] text-emerald-400 font-black uppercase tracking-widest bg-emerald-500/10 dark:bg-emerald-500/15 px-2.5 py-0.5 rounded-full border border-emerald-500/20">صلاة الآن</span>
                                                </div>
                                                <h3 className="text-3xl font-black font-amiri leading-none text-[var(--card-text)] text-right">
                                                    {currentPrayer.name}
                                                </h3>
                                            </div>
                                        </div>
                                        
                                        <div className="bg-white/10 dark:bg-black/30 border border-white/25 dark:border-white/[0.05] p-4 rounded-3xl text-center min-w-[120px] shadow-sm backdrop-blur-md">
                                            <div className="text-2xl font-black font-mono tracking-tighter mb-1 text-[var(--card-text)]">
                                                {formatTime(currentPrayer.time)}
                                            </div>
                                            <div className="text-[9px] text-[var(--card-text-muted)] font-black uppercase tracking-widest">الأذان</div>
                                        </div>
                                    </div>

                                    <div className="mt-10 flex flex-col items-center justify-center py-6 border-t border-white/20 dark:border-white/[0.05]">
                                        <div className="text-4xl font-black font-mono tracking-tighter mb-2 text-[var(--theme-accent)]">
                                            {countdown}
                                        </div>
                                        <div className="text-[10px] text-[var(--card-text-muted)] font-black uppercase tracking-[0.3em] flex items-center gap-2">
                                            <Clock className="w-3 h-3" />
                                            <span>متبقي على {nextPrayer?.name}</span>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        {/* Upcoming Prayers Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-12">
                            {prayerSchedule.map((prayer, idx) => {
                                const isCurrent = idx === currentIdx;
                                const isNext = idx === (currentIdx + 1) % prayerSchedule.length;
                                
                                return (
                                    <motion.div 
                                        key={prayer.key}
                                        className={`relative rounded-[2rem] p-5 transition-all duration-500 border overflow-hidden flex items-center justify-between ${
                                            isCurrent 
                                                ? 'bg-[var(--theme-accent)]/15 border-[var(--theme-accent)]/30 shadow-[0_15px_30px_-5px_rgba(var(--theme-accent-rgb),0.15)]' 
                                                : 'bg-white/10 dark:bg-black/25 border-white/20 dark:border-white/[0.05] shadow-[0_12px_24px_-10px_rgba(0,0,0,0.15)] backdrop-blur-[35px]'
                                        }`}
                                    >
                                        {/* Specular reflections for each glass prayer item */}
                                        {!settings.isSeniorMode && (
                                            <>
                                                <div className="absolute top-0.5 left-4 right-4 h-[25%] bg-gradient-to-b from-white/15 to-transparent rounded-full opacity-50 pointer-events-none blur-[1px]" />
                                                <div className="absolute inset-1 border-t border-l border-white/15 rounded-[1.8rem] opacity-30 pointer-events-none blur-[0.5px]" />
                                            </>
                                        )}
                                        <div className="flex items-center gap-4">
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center scale-90 ${isCurrent ? 'bg-[var(--theme-accent)] text-black' : 'bg-[var(--card-text-muted)]/5 text-[var(--card-text-muted)]'}`}>
                                                {React.cloneElement(prayer.icon as React.ReactElement, { className: 'w-5 h-5' } as any)}
                                            </div>
                                            <h3 className={`text-base font-black font-amiri ${isCurrent ? 'text-[var(--card-text)]' : 'text-[var(--card-text-muted)]'}`}>
                                                {prayer.name}
                                            </h3>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className={`text-lg font-black font-mono tracking-tighter ${isCurrent ? 'text-[var(--theme-accent)]' : 'text-[var(--card-text)]/90'}`}>
                                                {formatTime(prayer.time)}
                                            </div>
                                            <motion.button
                                                whileHover={{ scale: 1.15 }}
                                                whileTap={{ scale: 0.85 }}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    toggleNotification(prayer.key, prayer.name);
                                                }}
                                                className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all ${
                                                    notifications[prayer.key] 
                                                        ? 'bg-[var(--theme-accent)]/20 border-[var(--theme-accent)]/40 text-[var(--theme-accent)] shadow-[0_0_15px_rgba(var(--theme-accent-rgb),0.3)]' 
                                                        : 'bg-white/10 dark:bg-black/30 border-white/20 dark:border-white/[0.05] text-[var(--card-text-muted)] hover:text-[var(--card-text)]'
                                                }`}
                                                aria-label={`تنبيه صلاة ${prayer.name}`}
                                            >
                                                {notifications[prayer.key] ? (
                                                    <Bell className="w-4 h-4" />
                                                ) : (
                                                    <BellOff className="w-4 h-4 text-[var(--card-text-muted)]/20" />
                                                )}
                                            </motion.button>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                        
                        {/* Tahajjud Feature */}
                        {tahajjudTime && (
                            <motion.div
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.6, duration: 1 }}
                                className="mt-8 relative group cursor-pointer overflow-hidden rounded-3xl bg-indigo-950/40 p-8 border border-indigo-500/20  shadow-[0_30px_60px_-15px_rgba(49,46,129,0.6)]"
                            >
                                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/20 blur-[80px] rounded-full pointer-events-none group-hover:bg-indigo-400/30 transition-colors duration-700" />
                                <div className="absolute -left-10 -bottom-10 opacity-20 group-hover:opacity-40 transition-opacity duration-1000 rotate-12 group-hover:rotate-0">
                                    <Moon className="w-48 h-48 text-indigo-400" />
                                </div>
                                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                                    <div className="flex items-center gap-6">
                                        <div className="w-16 h-16 rounded-3xl bg-indigo-500/20 flex items-center justify-center text-indigo-400 border border-indigo-500/30 shadow-[0_0_30px_rgba(99,102,241,0.2)] group-hover:scale-110 group-hover:rotate-12 transition-all duration-700">
                                            <Moon className="w-8 h-8 drop-shadow-[0_0_10px_rgba(99,102,241,0.8)]" />
                                        </div>
                                        <div>
                                            <h3 className="text-2xl font-black font-amiri tracking-tight text-indigo-100 mb-1 drop-shadow-md">قيام الليل (الثلث الأخير)</h3>
                                            <p className="text-[10px] text-indigo-300/60 font-black uppercase tracking-[0.3em]">وقت استجابة الدعاء وتنزّل الرحمات</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-3xl font-black font-mono tracking-tighter text-indigo-200 drop-shadow-[0_0_15px_rgba(165,180,252,0.5)]">
                                            {formatTime(tahajjudTime)}
                                        </div>
                                        <span className="text-[10px] text-indigo-400/60 font-black uppercase tracking-[0.4em] bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20 mt-2 inline-block">يبدأ من</span>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default PrayerTab;
