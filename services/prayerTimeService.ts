
import type { PrayerTimes, PrayerMethod } from '../types';

const PRAYER_API_BASE = 'https://api.aladhan.com/v1';

export const getPrayerTimes = async (latitude: number, longitude: number, method: PrayerMethod): Promise<PrayerTimes | null> => {
    const today = new Date();
    const day = String(today.getDate()).padStart(2, '0');
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const dateKey = `${day}-${month}-${today.getFullYear()}`;
    // Simplify lat/long for cache key to avoid precision issues creating too many keys
    const cacheKey = `prayerTimes_${dateKey}_${latitude.toFixed(1)}_${longitude.toFixed(1)}_${method}`;

    // 1. Try Local Storage Cache
    try {
        if (typeof window !== 'undefined') {
            const cached = window.localStorage.getItem(cacheKey);
            if (cached) {
                return JSON.parse(cached) as PrayerTimes;
            }
        }
    } catch (e) {
        console.warn('Prayer times cache read error', e);
    }

    // 2. Try Network Request
    try {
        const url = `/api/proxy/aladhan?date=${dateKey}&latitude=${latitude}&longitude=${longitude}&method=${method}`;
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`API Error: ${response.statusText}`);
        }
        
        const data = await response.json();
        if (data.code === 200 && data.data && data.data.timings) {
            const timings = data.data.timings as PrayerTimes;
            
            // Save to cache
            try {
                if (typeof window !== 'undefined') {
                    window.localStorage.setItem(cacheKey, JSON.stringify(timings));
                }
            } catch (e) {
                console.warn('Prayer times cache write error', e);
            }
            
            return timings;
        }
        throw new Error('Invalid API response format');
    } catch (error) {
        console.error('Error fetching prayer times, using fallback:', error);
        
        // 3. Return Fallback Data (Approximate times to keep UI functional)
        return {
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
};
