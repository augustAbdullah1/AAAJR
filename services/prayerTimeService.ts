
import type { PrayerTimes, PrayerMethod, Settings } from '../types';

const PRAYER_API_BASE = 'https://api.aladhan.com/v1';

// Helper to add or subtract minutes from a "HH:MM" string
export const addMinutesToTimeString = (timeStr: string, minutesToAdd: number): string => {
    if (!timeStr || !timeStr.includes(':')) return timeStr;
    const parts = timeStr.split(':');
    let hours = parseInt(parts[0], 10);
    let mins = parseInt(parts[1], 10);
    if (isNaN(hours) || isNaN(mins)) return timeStr;

    let totalMins = hours * 60 + mins + minutesToAdd;
    // Wrap around 24 hours
    totalMins = (totalMins + 1440) % 1440;

    const newHours = Math.floor(totalMins / 60);
    const newMins = totalMins % 60;
    return `${String(newHours).padStart(2, '0')}:${String(newMins).padStart(2, '0')}`;
};

export const applyPrayerSettingsAdjustments = (timings: PrayerTimes, settings?: Partial<Settings>): PrayerTimes => {
    if (!timings) return timings;
    const adjusted = { ...timings };

    // 1. High-Altitude / Skyscraper Adjustment (الأبراج والمباني الشاهقة)
    if (settings?.highAltitudeAdjustment) {
        const floors = settings.highAltitudeFloors || 30;
        let offsetMinutes = 1;
        if (floors >= 120) offsetMinutes = 4;
        else if (floors >= 80) offsetMinutes = 3;
        else if (floors >= 40) offsetMinutes = 2;

        // Maghrib & Isha are delayed (sunset occurs later at height)
        // Fajr is earlier (sunrise seen earlier at height)
        adjusted.Maghrib = addMinutesToTimeString(adjusted.Maghrib, offsetMinutes);
        adjusted.Isha = addMinutesToTimeString(adjusted.Isha, offsetMinutes);
        adjusted.Fajr = addMinutesToTimeString(adjusted.Fajr, -offsetMinutes);
    }

    // 2. Manual Per-Prayer Offsets (التعديل اليدوي بالدقائق)
    if (settings?.manualPrayerOffsets) {
        const offsets = settings.manualPrayerOffsets;
        if (offsets.fajr) adjusted.Fajr = addMinutesToTimeString(adjusted.Fajr, offsets.fajr);
        if (offsets.sunrise) adjusted.Sunrise = addMinutesToTimeString(adjusted.Sunrise, offsets.sunrise);
        if (offsets.dhuhr) adjusted.Dhuhr = addMinutesToTimeString(adjusted.Dhuhr, offsets.dhuhr);
        if (offsets.asr) adjusted.Asr = addMinutesToTimeString(adjusted.Asr, offsets.asr);
        if (offsets.maghrib) adjusted.Maghrib = addMinutesToTimeString(adjusted.Maghrib, offsets.maghrib);
        if (offsets.isha) adjusted.Isha = addMinutesToTimeString(adjusted.Isha, offsets.isha);
    }

    return adjusted;
};

// Theme configurations for interactive background per prayer
export interface PrayerThemeConfig {
    bgGradient: string;
    orbPrimary: string;
    orbSecondary: string;
    accentColor: string;
    glowColor: string;
    horizonGlow: string;
    skyAura: string;
    starOpacity: number;
    borderColor: string;
    titleColor: string;
}

export const PRAYER_THEMES: Record<string, PrayerThemeConfig> = {
    Fajr: {
        bgGradient: 'from-[#070a24] via-[#14123d] via-[#2f1442] to-[#5b1747]',
        orbPrimary: 'bg-indigo-500/35',
        orbSecondary: 'bg-purple-500/30',
        accentColor: 'text-indigo-300',
        glowColor: 'rgba(129,140,248,0.45)',
        horizonGlow: 'radial-gradient(ellipse 100% 60% at 50% 100%, rgba(147, 51, 234, 0.35) 0%, rgba(99, 102, 241, 0.2) 40%, transparent 80%)',
        skyAura: 'rgba(99, 102, 241, 0.15)',
        starOpacity: 0.85,
        borderColor: 'border-indigo-400',
        titleColor: 'text-indigo-200'
    },
    Sunrise: {
        bgGradient: 'from-[#1f0624] via-[#4a1239] via-[#8c2229] to-[#ea580c]',
        orbPrimary: 'bg-rose-500/40',
        orbSecondary: 'bg-amber-500/35',
        accentColor: 'text-rose-300',
        glowColor: 'rgba(251,113,133,0.55)',
        horizonGlow: 'radial-gradient(ellipse 100% 60% at 50% 100%, rgba(249, 115, 22, 0.5) 0%, rgba(244, 63, 94, 0.35) 45%, transparent 85%)',
        skyAura: 'rgba(251, 146, 60, 0.25)',
        starOpacity: 0.3,
        borderColor: 'border-rose-400',
        titleColor: 'text-rose-200'
    },
    Dhuhr: {
        bgGradient: 'from-[#0284c7] via-[#0369a1] via-[#075985] to-[#0c4a6e]',
        orbPrimary: 'bg-sky-400/40',
        orbSecondary: 'bg-amber-300/30',
        accentColor: 'text-sky-200',
        glowColor: 'rgba(56,189,248,0.6)',
        horizonGlow: 'radial-gradient(ellipse 100% 60% at 50% 100%, rgba(56, 189, 248, 0.45) 0%, rgba(14, 165, 233, 0.25) 40%, transparent 80%)',
        skyAura: 'rgba(56, 189, 248, 0.2)',
        starOpacity: 0.0,
        borderColor: 'border-sky-300',
        titleColor: 'text-sky-100'
    },
    Asr: {
        bgGradient: 'from-[#0b2844] via-[#0369a1] via-[#c26105] to-[#e68a00]',
        orbPrimary: 'bg-[#14b8a6]/35',
        orbSecondary: 'bg-[#f59e0b]/35',
        accentColor: 'text-amber-300',
        glowColor: 'rgba(245,158,11,0.55)',
        horizonGlow: 'radial-gradient(ellipse 100% 60% at 50% 100%, rgba(245, 158, 11, 0.5) 0%, rgba(20, 184, 166, 0.25) 45%, transparent 80%)',
        skyAura: 'rgba(245, 158, 11, 0.2)',
        starOpacity: 0.05,
        borderColor: 'border-amber-400',
        titleColor: 'text-amber-200'
    },
    Maghrib: {
        bgGradient: 'from-[#140424] via-[#3d0f48] via-[#851341] to-[#d44808]',
        orbPrimary: 'bg-orange-500/40',
        orbSecondary: 'bg-purple-600/35',
        accentColor: 'text-orange-300',
        glowColor: 'rgba(249,115,22,0.55)',
        horizonGlow: 'radial-gradient(ellipse 100% 60% at 50% 100%, rgba(234, 88, 12, 0.55) 0%, rgba(162, 28, 175, 0.35) 50%, transparent 85%)',
        skyAura: 'rgba(234, 88, 12, 0.25)',
        starOpacity: 0.6,
        borderColor: 'border-orange-400',
        titleColor: 'text-orange-200'
    },
    Isha: {
        bgGradient: 'from-[#010410] via-[#060c20] via-[#091533] to-[#020512]',
        orbPrimary: 'bg-cyan-500/30',
        orbSecondary: 'bg-[#1e293b]/50',
        accentColor: 'text-cyan-300',
        glowColor: 'rgba(6,182,212,0.5)',
        horizonGlow: 'radial-gradient(ellipse 100% 60% at 50% 100%, rgba(6, 182, 212, 0.25) 0%, rgba(30, 41, 59, 0.4) 50%, transparent 85%)',
        skyAura: 'rgba(6, 182, 212, 0.12)',
        starOpacity: 1.0,
        borderColor: 'border-cyan-400',
        titleColor: 'text-cyan-200'
    }
};

export const getApproximatePrayerTheme = (date: Date = new Date()): PrayerThemeConfig => {
    const hours = date.getHours();
    if (hours >= 4 && hours < 6) return PRAYER_THEMES.Fajr;
    if (hours >= 6 && hours < 11) return PRAYER_THEMES.Sunrise;
    if (hours >= 11 && hours < 15) return PRAYER_THEMES.Dhuhr;
    if (hours >= 15 && hours < 18) return PRAYER_THEMES.Asr;
    if (hours >= 18 && hours < 20) return PRAYER_THEMES.Maghrib;
    return PRAYER_THEMES.Isha;
};

export const getPrayerTimes = async (
    latitude: number, 
    longitude: number, 
    method: PrayerMethod,
    settings?: Partial<Settings>,
    targetDate: Date = new Date()
): Promise<PrayerTimes | null> => {
    const today = targetDate;
    const day = String(today.getDate()).padStart(2, '0');
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const dateKey = `${day}-${month}-${today.getFullYear()}`;
    const highLatMethod = settings?.highLatitudeMethod || 'none';
    
    // Cache Key
    const cacheKey = `prayerTimes_${dateKey}_${latitude.toFixed(1)}_${longitude.toFixed(1)}_${method}_${highLatMethod}`;

    let baseTimings: PrayerTimes | null = null;

    // 1. Try Local Storage Cache
    try {
        if (typeof window !== 'undefined') {
            const cached = window.localStorage.getItem(cacheKey);
            if (cached) {
                baseTimings = JSON.parse(cached) as PrayerTimes;
            }
        }
    } catch (e) {
        console.warn('Prayer times cache read error', e);
    }

    // 2. Try Network Request if not cached
    if (!baseTimings) {
        try {
            let url = `/api/proxy/aladhan?date=${dateKey}&latitude=${latitude}&longitude=${longitude}&method=${method}`;
            if (highLatMethod && highLatMethod !== 'none') {
                const methodMap: Record<string, number> = { 'middle_night': 1, 'one_seventh': 2, 'angle_based': 3 };
                if (methodMap[highLatMethod]) {
                    url += `&latitudeAdjustmentMethod=${methodMap[highLatMethod]}`;
                }
            }

            const response = await fetch(url);
            if (response.ok) {
                const data = await response.json();
                if (data.code === 200 && data.data && data.data.timings) {
                    baseTimings = data.data.timings as PrayerTimes;
                    
                    // Save to cache
                    try {
                        if (typeof window !== 'undefined') {
                            window.localStorage.setItem(cacheKey, JSON.stringify(baseTimings));
                        }
                    } catch (e) {
                        console.warn('Prayer times cache write error', e);
                    }
                }
            }
        } catch (error) {
            console.warn('Handled prayer times fetching, using fallback timings.', error);
        }
    }

    // Fallback if network failed and no cache
    if (!baseTimings) {
        baseTimings = {
            Fajr: "05:00",
            Sunrise: "06:30",
            Dhuhr: "12:15",
            Asr: "15:30",
            Sunset: "18:00",
            Maghrib: "18:00",
            Isha: "19:30",
            Imsak: "04:50",
            Midnight: "00:00",
            Firstthird: "22:00",
            Lastthird: "01:00"
        };
    }

    // Apply high-altitude and custom minute offsets
    return applyPrayerSettingsAdjustments(baseTimings, settings);
};
