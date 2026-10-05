import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Settings, Tab, Profile } from '../../types';
import { useNumberFormatter } from '../../translations';
import { getPrayerTimes, PRAYER_THEMES } from '../../services/prayerTimeService';
import { UpcomingPrayerScheduleModal } from '../prayer/UpcomingPrayerScheduleModal';
import { PrayerEditModal } from '../prayer/PrayerEditModal';
import { useBackButton } from '../../hooks/useBackButton';
import { requestAppGeolocation } from '../../services/permissionsService';

import { HomeTopBar } from './home/HomeTopBar';
import { PrayerHeroM3Card } from './home/PrayerHeroM3Card';
import { PrayerTimesM3Grid, type PrayerItemData } from './home/PrayerTimesM3Grid';
import { CityPickerM3Sheet, POPULAR_CITIES, type City } from './home/CityPickerM3Sheet';

interface Props {
    settings: Settings;
    setSettings?: React.Dispatch<React.SetStateAction<Settings>>;
    setIsTabBarVisible?: (visible: boolean) => void;
    profile?: Profile;
    onNavigate: (tab: Tab, params?: any) => void;
    onOpenProfile?: () => void;
    onOpenSearch?: () => void;
}

export const PrayerTimesView: React.FC<Props> = ({
    settings,
    setSettings,
    setIsTabBarVisible,
    profile,
    onNavigate,
    onOpenProfile,
    onOpenSearch
}) => {
    const formatNumber = useNumberFormatter(settings);
    const isEnglish = settings.language === 'en';

    // Modal state for editing prayer time offset & custom notification
    const [editingPrayer, setEditingPrayer] = useState<{
        key: string;
        name: string;
        nameEn: string;
        time: string;
    } | null>(null);

    // Current city selection state with localStorage persistence
    const [selectedCity, setSelectedCity] = useState<City>(() => {
        try {
            const saved = localStorage.getItem('ajar_selected_city');
            if (saved) {
                const parsed = JSON.parse(saved);
                if (parsed && parsed.lat && parsed.lng) return parsed;
            }
        } catch (e) {
            console.warn('Error reading saved city from localStorage', e);
        }
        return POPULAR_CITIES[0];
    });

    const [isCustomGps, setIsCustomGps] = useState<boolean>(() => {
        try {
            return localStorage.getItem('ajar_is_custom_gps') === 'true';
        } catch {
            return false;
        }
    });

    const [showCityPicker, setShowCityPicker] = useState(false);
    const [showUpcomingModal, setShowUpcomingModal] = useState(false);
    const [isLocating, setIsLocating] = useState(false);
    const [toastMsg, setToastMsg] = useState<string | null>(null);

    // Hardware Back Button integration
    useBackButton('prayer-times-view', true, () => {
        if (editingPrayer !== null) {
            setEditingPrayer(null);
            return true;
        }
        if (showUpcomingModal) {
            setShowUpcomingModal(false);
            return true;
        }
        if (showCityPicker) {
            setShowCityPicker(false);
            return true;
        }
        if (activePrayerKey !== null) {
            setActivePrayerKey(null);
            return true;
        }
        onNavigate('home');
        return true;
    }, 12);

    // Automatically hide TabBar when modal is open
    useEffect(() => {
        if (editingPrayer || showUpcomingModal || showCityPicker) {
            setIsTabBarVisible?.(false);
        } else {
            setIsTabBarVisible?.(true);
        }
    }, [editingPrayer, showUpcomingModal, showCityPicker, setIsTabBarVisible]);

    // Helper to persist selected city / GPS state
    const updateSelectedCity = (city: City, isGps = false, customGpsName = '') => {
        setSelectedCity(city);
        setIsCustomGps(isGps);
        try {
            localStorage.setItem('ajar_selected_city', JSON.stringify(city));
            localStorage.setItem('ajar_is_custom_gps', isGps ? 'true' : 'false');
            localStorage.setItem('ajar_gps_name', customGpsName || '');
        } catch (e) {
            console.warn('Error saving city to localStorage', e);
        }
    };

    // Notifications state for each prayer
    const [notifications, setNotifications] = useState<Record<string, boolean>>(() => {
        try {
            const saved = localStorage.getItem('ajar_prayer_notifications');
            if (saved) return JSON.parse(saved);
        } catch {}
        return {
            Fajr: true,
            Sunrise: false,
            Dhuhr: true,
            Asr: true,
            Maghrib: true,
            Isha: true
        };
    });

    // Active prayer selection (null means auto-follow upcoming prayer)
    const [activePrayerKey, setActivePrayerKey] = useState<string | null>(null);

    // Date exploration preview mode states (معاينة الأيام القادمة والسابقة بالضغط المطول)
    const [dateOffset, setDateOffset] = useState<number>(0);
    const [isPreviewMode, setIsPreviewMode] = useState<boolean>(false);

    // Target date calculated from current offset
    const targetDate = useMemo(() => {
        const d = new Date();
        d.setDate(d.getDate() + dateOffset);
        return d;
    }, [dateOffset]);

    // Format relative and localized date for preview bar
    const { relativeDayLabel, formattedPreviewDate } = useMemo(() => {
        const d = targetDate;
        const arabicDays = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
        const arabicMonths = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
        const englishDays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const englishMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

        const dayName = isEnglish ? englishDays[d.getDay()] : arabicDays[d.getDay()];
        const monthName = isEnglish ? englishMonths[d.getMonth()] : arabicMonths[d.getMonth()];
        const dayNum = formatNumber(String(d.getDate()));

        let prefix = '';
        if (dateOffset === 0) prefix = isEnglish ? 'Today' : 'اليوم';
        else if (dateOffset === 1) prefix = isEnglish ? 'Tomorrow' : 'غداً';
        else if (dateOffset === 2) prefix = isEnglish ? 'After Tomorrow' : 'بعد غد';
        else if (dateOffset === -1) prefix = isEnglish ? 'Yesterday' : 'الأمس';
        else if (dateOffset > 2) prefix = isEnglish ? `+${dateOffset} Days` : `بعد ${formatNumber(dateOffset)} أيام`;
        else prefix = isEnglish ? `${dateOffset} Days` : `قبل ${formatNumber(Math.abs(dateOffset))} أيام`;

        return {
            relativeDayLabel: `${prefix} • ${dayName} ${dayNum} ${monthName}`,
            formattedPreviewDate: `${dayName} ${dayNum} ${monthName}`
        };
    }, [targetDate, dateOffset, isEnglish, formatNumber]);

    // Live prayer times data state
    const [rawPrayerTimes, setRawPrayerTimes] = useState<{
        Fajr: string;
        Sunrise: string;
        Dhuhr: string;
        Asr: string;
        Maghrib: string;
        Isha: string;
    }>({
        Fajr: '04:12',
        Sunrise: '05:42',
        Dhuhr: '12:15',
        Asr: '14:40',
        Maghrib: '18:50',
        Isha: '20:20'
    });

    // Load real prayer times on location/city change or date offset change
    useEffect(() => {
        let isMounted = true;
        async function fetchTimes() {
            try {
                const times = await getPrayerTimes(
                    selectedCity.lat,
                    selectedCity.lng,
                    (settings as any).calculationMethod || 'MWL',
                    settings,
                    targetDate
                );
                if (isMounted && times) {
                    setRawPrayerTimes({
                        Fajr: times.Fajr?.split(' ')[0] || '04:12',
                        Sunrise: times.Sunrise?.split(' ')[0] || '05:42',
                        Dhuhr: times.Dhuhr?.split(' ')[0] || '12:15',
                        Asr: times.Asr?.split(' ')[0] || '14:40',
                        Maghrib: times.Maghrib?.split(' ')[0] || '18:50',
                        Isha: times.Isha?.split(' ')[0] || '20:20',
                    });
                }
            } catch (err) {
                console.error('Error fetching prayer times:', err);
            }
        }
        fetchTimes();
        return () => { isMounted = false; };
    }, [selectedCity, settings, targetDate]);

    // Live Clock & Next Prayer Calculation
    const [now, setNow] = useState<Date>(new Date());
    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // Helper to convert "HH:MM" to Date today
    const parsePrayerTime = (timeStr: string) => {
        const [h, m] = timeStr.split(':').map(Number);
        const d = new Date(now);
        d.setHours(h || 0, m || 0, 0, 0);
        return d;
    };

    // Calculate next prayer and remaining seconds
    const { nextPrayer, remainingSeconds, progressPercent } = useMemo(() => {
        const list = [
            { key: 'Fajr', name: 'الفجر', date: parsePrayerTime(rawPrayerTimes.Fajr) },
            { key: 'Sunrise', name: 'الشروق', date: parsePrayerTime(rawPrayerTimes.Sunrise) },
            { key: 'Dhuhr', name: 'الظهر', date: parsePrayerTime(rawPrayerTimes.Dhuhr) },
            { key: 'Asr', name: 'العصر', date: parsePrayerTime(rawPrayerTimes.Asr) },
            { key: 'Maghrib', name: 'المغرب', date: parsePrayerTime(rawPrayerTimes.Maghrib) },
            { key: 'Isha', name: 'العشاء', date: parsePrayerTime(rawPrayerTimes.Isha) },
        ];

        let nextIndex = list.findIndex(p => p.date > now);
        if (nextIndex === -1) {
            // After Isha -> Next is Fajr tomorrow
            const tomorrowFajr = parsePrayerTime(rawPrayerTimes.Fajr);
            tomorrowFajr.setDate(tomorrowFajr.getDate() + 1);
            const prevIsha = list[5].date;
            const total = (tomorrowFajr.getTime() - prevIsha.getTime()) / 1000;
            const diff = Math.max(0, Math.floor((tomorrowFajr.getTime() - now.getTime()) / 1000));
            const progress = Math.min(100, Math.max(0, ((total - diff) / total) * 100));
            return {
                nextPrayer: { key: 'Fajr', name: 'الفجر' },
                remainingSeconds: diff,
                progressPercent: progress
            };
        }

        const next = list[nextIndex];
        const prevDate = nextIndex > 0 ? list[nextIndex - 1].date : parsePrayerTime(rawPrayerTimes.Isha);
        if (nextIndex === 0) prevDate.setDate(prevDate.getDate() - 1);

        const totalSpan = (next.date.getTime() - prevDate.getTime()) / 1000;
        const diff = Math.max(0, Math.floor((next.date.getTime() - now.getTime()) / 1000));
        const progress = Math.min(100, Math.max(0, ((totalSpan - diff) / totalSpan) * 100));

        return {
            nextPrayer: next,
            remainingSeconds: diff,
            progressPercent: progress
        };
    }, [rawPrayerTimes, now]);

    // Format remaining time to HH:MM:SS
    const formattedCountdown = useMemo(() => {
        const hrs = Math.floor(remainingSeconds / 3600);
        const mins = Math.floor((remainingSeconds % 3600) / 60);
        const secs = remainingSeconds % 60;
        return `${formatNumber(String(hrs).padStart(2, '0'))}:${formatNumber(String(mins).padStart(2, '0'))}:${formatNumber(String(secs).padStart(2, '0'))}`;
    }, [remainingSeconds, formatNumber]);

    // Helper to format 24h time into 12h or 24h
    const formatTo12Hour = useCallback((time24: string): string => {
        if (!time24 || !time24.includes(':')) return time24;
        const cleanTime = time24.trim().split(' ')[0];
        const parts = cleanTime.split(':');
        let h = parseInt(parts[0], 10);
        const m = parts[1] || '00';
        if (isNaN(h)) return time24;

        if (settings.timeFormat === '24') {
            return `${formatNumber(String(h).padStart(2, '0'))}:${formatNumber(m)}`;
        }

        const period = h >= 12 ? (isEnglish ? 'PM' : 'م') : (isEnglish ? 'AM' : 'ص');
        h = h % 12;
        if (h === 0) h = 12;
        const formattedH = String(h).padStart(2, '0');
        return `${formatNumber(formattedH)}:${formatNumber(m)} ${period}`;
    }, [settings.timeFormat, formatNumber, isEnglish]);

    // Piecewise linear progress mapping across the day
    const liveSolarPercent = useMemo(() => {
        const fajr = parsePrayerTime(rawPrayerTimes.Fajr).getTime();
        const sunrise = parsePrayerTime(rawPrayerTimes.Sunrise).getTime();
        const dhuhr = parsePrayerTime(rawPrayerTimes.Dhuhr).getTime();
        const asr = parsePrayerTime(rawPrayerTimes.Asr).getTime();
        const maghrib = parsePrayerTime(rawPrayerTimes.Maghrib).getTime();
        const isha = parsePrayerTime(rawPrayerTimes.Isha).getTime();
        const currentTime = now.getTime();

        if (currentTime <= fajr) return 0;
        if (currentTime >= isha) return 100;

        if (currentTime < sunrise) {
            const span = sunrise - fajr;
            return span > 0 ? ((currentTime - fajr) / span) * 20 : 0;
        }
        if (currentTime < dhuhr) {
            const span = dhuhr - sunrise;
            return span > 0 ? 20 + ((currentTime - sunrise) / span) * 20 : 20;
        }
        if (currentTime < asr) {
            const span = asr - dhuhr;
            return span > 0 ? 40 + ((currentTime - dhuhr) / span) * 20 : 40;
        }
        if (currentTime < maghrib) {
            const span = maghrib - asr;
            return span > 0 ? 60 + ((currentTime - asr) / span) * 20 : 60;
        }
        if (currentTime < isha) {
            const span = isha - maghrib;
            return span > 0 ? 80 + ((currentTime - maghrib) / span) * 20 : 80;
        }
        return 100;
    }, [rawPrayerTimes, now]);

    // Dragging & smooth return animation state for celestial body
    const [isDraggingSlider, setIsDraggingSlider] = useState(false);
    const [isReturningSlider, setIsReturningSlider] = useState(false);
    const [dragPercent, setDragPercent] = useState<number>(0);
    const animFrameRef = useRef<number | null>(null);

    useEffect(() => {
        if (!isDraggingSlider && !isReturningSlider) {
            setDragPercent(liveSolarPercent);
        }
    }, [liveSolarPercent, isDraggingSlider, isReturningSlider]);

    useEffect(() => {
        return () => {
            if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
        };
    }, []);

    const handleDirectDrag = useCallback((pct: number) => {
        if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
        setIsDraggingSlider(true);
        setIsReturningSlider(false);
        setDragPercent(pct);
    }, []);

    const handleDirectDragEnd = useCallback(() => {
        setIsDraggingSlider(false);
        setIsReturningSlider(true);

        const startVal = dragPercent;
        const targetVal = liveSolarPercent;
        const startTime = performance.now();
        const duration = 500;

        const animateReturn = (time: number) => {
            const elapsed = time - startTime;
            const progress = Math.min(1, elapsed / duration);
            const easeProgress = 1 - Math.pow(1 - progress, 3);
            const current = startVal + (targetVal - startVal) * easeProgress;
            setDragPercent(current);

            if (progress < 1) {
                animFrameRef.current = requestAnimationFrame(animateReturn);
            } else {
                setDragPercent(targetVal);
                setIsReturningSlider(false);
                animFrameRef.current = null;
            }
        };

        animFrameRef.current = requestAnimationFrame(animateReturn);
    }, [dragPercent, liveSolarPercent]);

    const isSliderActive = isDraggingSlider || isReturningSlider;

    // Helper to calculate exact prayer key and formatted time from slider percentage
    const getTimeFromPercent = useCallback((pct: number) => {
        const fajr = parsePrayerTime(rawPrayerTimes.Fajr).getTime();
        const sunrise = parsePrayerTime(rawPrayerTimes.Sunrise).getTime();
        const dhuhr = parsePrayerTime(rawPrayerTimes.Dhuhr).getTime();
        const asr = parsePrayerTime(rawPrayerTimes.Asr).getTime();
        const maghrib = parsePrayerTime(rawPrayerTimes.Maghrib).getTime();
        const isha = parsePrayerTime(rawPrayerTimes.Isha).getTime();

        let targetMs = fajr;
        let key = 'Fajr';

        if (pct <= 0) {
            targetMs = fajr;
            key = 'Fajr';
        } else if (pct < 20) {
            targetMs = fajr + (sunrise - fajr) * (pct / 20);
            key = 'Fajr';
        } else if (pct < 40) {
            targetMs = sunrise + (dhuhr - sunrise) * ((pct - 20) / 20);
            key = 'Sunrise';
        } else if (pct < 60) {
            targetMs = dhuhr + (asr - dhuhr) * ((pct - 40) / 20);
            key = 'Dhuhr';
        } else if (pct < 80) {
            targetMs = asr + (maghrib - asr) * ((pct - 60) / 20);
            key = 'Asr';
        } else if (pct < 100) {
            targetMs = maghrib + (isha - maghrib) * ((pct - 80) / 20);
            key = 'Maghrib';
        } else {
            targetMs = isha;
            key = 'Isha';
        }

        const dateObj = new Date(targetMs);
        const hours = String(dateObj.getHours()).padStart(2, '0');
        const minutes = String(dateObj.getMinutes()).padStart(2, '0');
        const timeFormatted = formatTo12Hour(`${hours}:${minutes}`);

        return { key, timeFormatted };
    }, [rawPrayerTimes, formatTo12Hour]);

    const currentSliderPercent = isSliderActive ? dragPercent : liveSolarPercent;
    const currentDragInfo = useMemo(() => getTimeFromPercent(currentSliderPercent), [currentSliderPercent, getTimeFromPercent]);

    // Current Theme based on current live time directly or drag preview
    const currentLivePrayerKey = useMemo(() => {
        const fajr = parsePrayerTime(rawPrayerTimes.Fajr);
        const sunrise = parsePrayerTime(rawPrayerTimes.Sunrise);
        const dhuhr = parsePrayerTime(rawPrayerTimes.Dhuhr);
        const asr = parsePrayerTime(rawPrayerTimes.Asr);
        const maghrib = parsePrayerTime(rawPrayerTimes.Maghrib);
        const isha = parsePrayerTime(rawPrayerTimes.Isha);

        if (now >= fajr && now < sunrise) return 'Fajr';
        if (now >= sunrise && now < dhuhr) return 'Sunrise';
        if (now >= dhuhr && now < asr) return 'Dhuhr';
        if (now >= asr && now < maghrib) return 'Asr';
        if (now >= maghrib && now < isha) return 'Maghrib';
        return 'Isha';
    }, [rawPrayerTimes, now]);

    const displayedPrayerKey = isSliderActive ? currentDragInfo.key : (activePrayerKey || currentLivePrayerKey);
    const currentTheme = PRAYER_THEMES[displayedPrayerKey] || PRAYER_THEMES.Dhuhr;

    // Cycle through prayers on tap
    const PRAYER_KEYS_ORDER = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
    const handleCyclePrayer = useCallback(() => {
        const currentIndex = PRAYER_KEYS_ORDER.indexOf(displayedPrayerKey);
        const nextIndex = (currentIndex + 1) % PRAYER_KEYS_ORDER.length;
        const nextKey = PRAYER_KEYS_ORDER[nextIndex];
        setActivePrayerKey(nextKey);
        const nameMap: Record<string, string> = {
            Fajr: 'الفجر', Sunrise: 'الشروق', Dhuhr: 'الظهر', Asr: 'العصر', Maghrib: 'المغرب', Isha: 'العشاء'
        };
        const toastText = isEnglish ? `Previewing ${nextKey}` : `معاينة صلاة ${nameMap[nextKey] || nextKey}`;
        setToastMsg(toastText);
        setTimeout(() => setToastMsg(null), 2000);
    }, [displayedPrayerKey, isEnglish]);

    // Broadcast theme changes
    useEffect(() => {
        if (!isDraggingSlider && !isReturningSlider) {
            window.dispatchEvent(new CustomEvent('prayer-theme-changed', { detail: { theme: currentTheme } }));
        }
    }, [currentTheme, isDraggingSlider, isReturningSlider]);

    // Toggle Notification
    const toggleNotification = (key: string, name: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setNotifications(prev => {
            const nextVal = !prev[key];
            const msg = nextVal 
                ? (isEnglish ? `Notification enabled for ${name}` : `تم تفعيل التنبيه لصلاة ${name}`)
                : (isEnglish ? `Notification muted for ${name}` : `تم إلغاء التنبيه لصلاة ${name}`);
            setToastMsg(msg);
            setTimeout(() => setToastMsg(null), 2500);
            const updated = { ...prev, [key]: nextVal };
            try {
                localStorage.setItem('ajar_prayer_notifications', JSON.stringify(updated));
            } catch {}
            return updated;
        });
    };

    // Dynamic Hijri & Gregorian date string
    const formattedCurrentDate = useMemo(() => {
        const dayName = new Intl.DateTimeFormat(isEnglish ? 'en-US' : 'ar-EG', { weekday: 'long' }).format(now);
        const gregDate = new Intl.DateTimeFormat(isEnglish ? 'en-US' : 'ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }).format(now);
        let hijriDate = '';
        try {
            const hFormatter = new Intl.DateTimeFormat(isEnglish ? 'en-US-u-ca-islamic-umalqura' : 'ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' });
            const res = hFormatter.format(now);
            if (res && res !== gregDate) {
                hijriDate = res;
            } else {
                const fallbackH = new Intl.DateTimeFormat('ar-SA-u-ca-islamic', { day: 'numeric', month: 'long', year: 'numeric' });
                hijriDate = fallbackH.format(now);
            }
        } catch {
            hijriDate = '';
        }
        return { dayName, gregDate, hijriDate };
    }, [now, isEnglish]);

    // Fast Geolocation detection handler
    const handleDetectLocation = async () => {
        setIsLocating(true);
        const geoResult = await requestAppGeolocation();

        if (!geoResult.success || !geoResult.coords) {
            setIsLocating(false);
            setToastMsg(geoResult.error || (isEnglish ? 'Could not get location' : 'تعذر تحديد الموقع تلقائياً، يمكنك الاختيار من قائمة المدن'));
            setTimeout(() => setToastMsg(null), 3000);
            return;
        }

        const { latitude, longitude } = geoResult.coords;

        // Apply GPS coordinates
        const instantGpsCity: City = {
            name: isEnglish ? 'Current GPS Location' : 'موقعي الحالي (GPS)',
            country: isEnglish ? 'Accurate Fix 📍' : 'تحديد دقيق 📍',
            lat: latitude,
            lng: longitude
        };
        updateSelectedCity(instantGpsCity, true, instantGpsCity.name);
        setIsLocating(false);
        setShowCityPicker(false);
        setToastMsg(isEnglish ? 'Location coordinates updated 📍' : 'تم تحديد إحداثيات موقعك بدقة 📍');
        setTimeout(() => setToastMsg(null), 3000);

        // Reverse geocoding in background
        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 2500);

            const res = await fetch(
                `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=${isEnglish ? 'en' : 'ar'}`,
                { signal: controller.signal }
            );
            clearTimeout(timeoutId);

            if (res.ok) {
                const data = await res.json();
                const locality = data.locality || data.city || data.principalSubdivision;
                const country = data.countryName || '';
                if (locality) {
                    const refinedCity: City = {
                        name: locality,
                        country: country || (isEnglish ? 'Current GPS' : 'موقعك'),
                        lat: latitude,
                        lng: longitude
                    };
                    updateSelectedCity(refinedCity, true, locality);
                }
            }
        } catch (e) {
            console.warn('Reverse geocoding note:', e);
        }
    };

    // Prayers data for the 6-prayer grid
    const prayersList: PrayerItemData[] = useMemo(() => {
        const PRAYER_NAMES: Record<string, { ar: string; en: string }> = {
            Fajr: { ar: 'الفجر', en: 'Fajr' },
            Sunrise: { ar: 'الشروق', en: 'Sunrise' },
            Dhuhr: { ar: 'الظهر', en: 'Dhuhr' },
            Asr: { ar: 'العصر', en: 'Asr' },
            Maghrib: { ar: 'المغرب', en: 'Maghrib' },
            Isha: { ar: 'العشاء', en: 'Isha' },
        };

        return Object.entries(rawPrayerTimes).map(([key, time]) => {
            const isNext = nextPrayer.key === key;
            const isActive = displayedPrayerKey === key;
            const names = PRAYER_NAMES[key] || { ar: key, en: key };

            return {
                key,
                name: names.ar,
                nameEn: names.en,
                time,
                timeFormatted: formatTo12Hour(time),
                isNext,
                isActive,
                isPassed: false
            };
        });
    }, [rawPrayerTimes, nextPrayer, displayedPrayerKey, formatTo12Hour]);

    // Active prayer names and times
    const currentTargetKey = activePrayerKey || nextPrayer.key;
    const currentPrayerRawTime = (rawPrayerTimes as any)[currentTargetKey] || '12:00';
    const currentPrayerFormattedTime = formatTo12Hour(currentPrayerRawTime);
    const PRAYER_AR_NAMES: Record<string, string> = {
        Fajr: 'صلاة الفجر',
        Sunrise: 'شروق الشمس',
        Dhuhr: 'صلاة الظهر',
        Asr: 'صلاة العصر',
        Maghrib: 'صلاة المغرب',
        Isha: 'صلاة العشاء'
    };
    const PRAYER_EN_NAMES: Record<string, string> = {
        Fajr: 'Fajr Prayer',
        Sunrise: 'Sunrise',
        Dhuhr: 'Dhuhr Prayer',
        Asr: 'Asr Prayer',
        Maghrib: 'Maghrib Prayer',
        Isha: 'Isha Prayer'
    };

    const isOled = Boolean((settings.highContrastMode || settings.oledMode) && (settings.appearanceMode === 'dark' || settings.appearanceMode === 'auto'));

    return (
        <div className={`h-[100dvh] max-h-[100dvh] overflow-hidden flex flex-col justify-start ${isOled ? 'bg-[#000000] text-white' : 'bg-[#f8fafd] dark:bg-[#0e121a] text-[#1f1f1f] dark:text-[#e3e3e3]'} transition-colors select-none font-sans overscroll-none`} dir={isEnglish ? 'ltr' : 'rtl'}>
            {/* 1. TOP APP BAR */}
            <HomeTopBar
                selectedCity={selectedCity}
                isCustomGps={isCustomGps}
                onOpenCityPicker={() => setShowCityPicker(true)}
                onOpenScheduleModal={() => setShowUpcomingModal(true)}
                onOpenProfile={onOpenProfile}
                onOpenSearch={onOpenSearch}
                profile={profile}
                settings={settings}
                formattedDate={formattedCurrentDate}
                isEnglish={isEnglish}
            />

            {/* MAIN CONTENT SURFACE */}
            <main className="max-w-2xl w-full mx-auto px-3 sm:px-4 pt-1 pb-20 sm:pb-24 space-y-2 flex-1 flex flex-col justify-start min-h-0 overflow-y-auto no-scrollbar">
                {/* 2. MATERIAL 3 HERO PRAYER CARD (WITH CELESTIAL SKY & 3D SUN/MOON & DATE PREVIEW MODE) */}
                <PrayerHeroM3Card
                    displayedPrayerKey={displayedPrayerKey}
                    prayerNameAr={PRAYER_AR_NAMES[currentTargetKey] || currentTargetKey}
                    prayerNameEn={PRAYER_EN_NAMES[currentTargetKey] || currentTargetKey}
                    prayerTimeFormatted={currentPrayerFormattedTime}
                    countdownStr={formattedCountdown}
                    progressPercent={progressPercent}
                    isAutoNext={!activePrayerKey || activePrayerKey === nextPrayer.key}
                    onResetToAutoNext={() => setActivePrayerKey(null)}
                    sliderPercent={currentSliderPercent}
                    isDragging={isDraggingSlider}
                    dragInfo={currentDragInfo}
                    formatNumber={formatNumber}
                    onCyclePrayer={handleCyclePrayer}
                    onDirectDrag={handleDirectDrag}
                    onDirectDragEnd={handleDirectDragEnd}
                    settings={settings}
                    isEnglish={isEnglish}
                    dateOffset={dateOffset}
                    onNextDay={() => {
                        setDateOffset(prev => prev + 1);
                        setIsPreviewMode(true);
                    }}
                    onPrevDay={() => {
                        setDateOffset(prev => prev - 1);
                        setIsPreviewMode(true);
                    }}
                    onResetDateToToday={() => {
                        setDateOffset(0);
                    }}
                    isPreviewMode={isPreviewMode}
                    onTogglePreviewMode={(val) => {
                        setIsPreviewMode(typeof val === 'boolean' ? val : !isPreviewMode);
                    }}
                    formattedPreviewDate={formattedPreviewDate}
                    relativeDayLabel={relativeDayLabel}
                    isNearAdhan={remainingSeconds <= 1200 && dateOffset === 0 && remainingSeconds > 0}
                />

                {/* 3. MATERIAL 3 DAILY PRAYER TIMES GRID */}
                <PrayerTimesM3Grid
                    prayers={prayersList}
                    notifications={notifications}
                    onToggleNotification={toggleNotification}
                    onSelectPrayer={(p) => setActivePrayerKey(p.key)}
                    onOpenEditModal={(p) => {
                        setEditingPrayer({
                            key: p.key,
                            name: p.name,
                            nameEn: p.nameEn,
                            time: p.time
                        });
                    }}
                    settings={settings}
                    isEnglish={isEnglish}
                />
            </main>

            {/* CITY PICKER BOTTOM SHEET */}
            <CityPickerM3Sheet
                isOpen={showCityPicker}
                onClose={() => setShowCityPicker(false)}
                selectedCity={selectedCity}
                isCustomGps={isCustomGps}
                onSelectCity={(city, isGps, customName) => updateSelectedCity(city, isGps, customName)}
                onDetectLocation={handleDetectLocation}
                isLocating={isLocating}
                isEnglish={isEnglish}
            />

            {/* UPCOMING PRAYER SCHEDULE MODAL */}
            <UpcomingPrayerScheduleModal
                isOpen={showUpcomingModal}
                onClose={() => setShowUpcomingModal(false)}
                selectedCity={selectedCity}
                settings={settings}
                formatNumber={formatNumber}
            />

            {/* PRAYER TIME EDIT & CUSTOM NOTIFICATION MODAL */}
            {editingPrayer && (
                <PrayerEditModal
                    isOpen={!!editingPrayer}
                    onClose={() => setEditingPrayer(null)}
                    prayerKey={editingPrayer.key}
                    prayerName={editingPrayer.name}
                    prayerNameEn={editingPrayer.nameEn}
                    baseTime={editingPrayer.time}
                    settings={settings}
                    setSettings={setSettings}
                    setIsTabBarVisible={setIsTabBarVisible}
                />
            )}

            {/* MATERIAL 3 FLOATING TOAST NOTIFICATION */}
            <AnimatePresence>
                {toastMsg && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 15, scale: 0.95 }}
                        className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
                    >
                        <div className="px-4 py-2 rounded-full bg-slate-900/90 dark:bg-white/95 text-white dark:text-slate-900 text-xs font-bold shadow-xl backdrop-blur-md border border-white/10 dark:border-slate-900/10 flex items-center gap-2">
                            <span>{toastMsg}</span>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default PrayerTimesView;
