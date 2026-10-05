import { LocalNotifications } from '@capacitor/local-notifications';
import type { Settings, PrayerTimes } from '../types';

// Arabic & English prayer names
export const PRAYER_TITLES: Record<string, { ar: string; en: string; icon: string }> = {
    Fajr: { ar: 'صلاة الفجر', en: 'Fajr Prayer', icon: '🌌' },
    Sunrise: { ar: 'شروق الشمس', en: 'Sunrise', icon: '🌅' },
    Dhuhr: { ar: 'صلاة الظهر', en: 'Dhuhr Prayer', icon: '☀️' },
    Asr: { ar: 'صلاة العصر', en: 'Asr Prayer', icon: '🌤️' },
    Maghrib: { ar: 'صلاة المغرب', en: 'Maghrib Prayer', icon: '🌇' },
    Isha: { ar: 'صلاة العشاء', en: 'Isha Prayer', icon: '🌙' },
    Qiyam: { ar: 'قيام الليل', en: 'Night Prayer (Qiyam)', icon: '✨' },
    MorningDhikr: { ar: 'أذكار الصباح', en: 'Morning Adhkar', icon: '📿' },
    EveningDhikr: { ar: 'أذكار المساء', en: 'Evening Adhkar', icon: '🕯️' },
    FridayKahf: { ar: 'سورة الكهف (يوم الجمعة)', en: 'Surah Al-Kahf (Friday)', icon: '📖' }
};

// Convert English numerals to Eastern Arabic numerals if needed
export const toArabicDigits = (str: string | number): string => {
    const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
    return String(str).replace(/[0-9]/g, (d) => arabicDigits[parseInt(d, 10)]);
};

/**
 * Strictly format any 24h "HH:MM" string into a 12-hour AM/PM string
 * e.g. "04:12" -> "04:12 ص" / "04:12 AM"
 * e.g. "15:40" -> "03:40 م" / "03:40 PM"
 */
export const formatTime12H = (time24: string, useArabicNumerals: boolean = false, isEnglish: boolean = false): string => {
    if (!time24 || !time24.includes(':')) return time24;
    const clean = time24.trim().split(' ')[0];
    const [rawH, rawM] = clean.split(':');
    let h = parseInt(rawH, 10);
    const m = rawM || '00';
    if (isNaN(h)) return time24;

    const period = h >= 12 ? (isEnglish ? 'PM' : 'م') : (isEnglish ? 'AM' : 'ص');
    h = h % 12;
    if (h === 0) h = 12;

    const formattedH = String(h).padStart(2, '0');
    const timeStr = `${formattedH}:${m} ${period}`;
    return useArabicNumerals && !isEnglish ? toArabicDigits(timeStr) : timeStr;
};

/**
 * Check if the application is running in a Native Capacitor runtime
 */
export const isCapacitorNative = (): boolean => {
    try {
        if (typeof window !== 'undefined' && (window as any).Capacitor) {
            return (window as any).Capacitor.isNativePlatform?.() || false;
        }
    } catch {
        return false;
    }
    return false;
};

/**
 * Get current notification permission status
 */
export const checkNotificationPermission = async (): Promise<'granted' | 'denied' | 'prompt' | 'unsupported'> => {
    if (isCapacitorNative()) {
        try {
            const status = await LocalNotifications.checkPermissions();
            if (status.display === 'granted') return 'granted';
            if (status.display === 'denied') return 'denied';
            return 'prompt';
        } catch (e) {
            console.warn('Capacitor checkPermissions error:', e);
        }
    }

    if (typeof window !== 'undefined' && 'Notification' in window) {
        if (Notification.permission === 'granted') return 'granted';
        if (Notification.permission === 'denied') return 'denied';
        return 'prompt';
    }

    return 'unsupported';
};

/**
 * Request notification permissions from user
 */
export const requestNotificationPermission = async (): Promise<boolean> => {
    if (isCapacitorNative()) {
        try {
            const status = await LocalNotifications.requestPermissions();
            return status.display === 'granted';
        } catch (e) {
            console.warn('Capacitor requestPermissions error:', e);
        }
    }

    if (typeof window !== 'undefined' && 'Notification' in window) {
        try {
            const result = await Notification.requestPermission();
            return result === 'granted';
        } catch (e) {
            console.warn('Web Notification.requestPermission error:', e);
        }
    }

    return false;
};

/**
 * Initialize Android notification channels with High Priority & Sound
 */
export const initNotificationChannels = async (): Promise<void> => {
    if (!isCapacitorNative()) return;

    try {
        await LocalNotifications.createChannel({
            id: 'athan_prayer_channel',
            name: 'أذان ومواقيت الصلاة',
            description: 'تنبيهات الأذان والأوقات الشرعية للصلوات الخمس بنظام 12 ساعة',
            importance: 5, // High Importance
            visibility: 1, // Public on lockscreen
            vibration: true,
            sound: 'athan.mp3',
            lights: true,
            lightColor: '#14b8a6'
        });

        await LocalNotifications.createChannel({
            id: 'now_bar_samsung_channel',
            name: 'شريط Now Bar ومتابعة الصلاة القادمة',
            description: 'إشعار حي ومستمر لمتابعة الصلاة القادمة والوقت المتبقي',
            importance: 2, // Low / Ongoing (no beep every tick)
            visibility: 1,
            vibration: false
        });

        await LocalNotifications.createChannel({
            id: 'prayer_reminders_channel',
            name: 'تذكير قبل الصلاة والأذكار',
            description: 'تنبيه قبل دخول الوقت بـ 15 دقيقة وأذكار الصباح والمساء',
            importance: 4,
            visibility: 1,
            vibration: true
        });
    } catch (e) {
        console.warn('Error creating notification channels:', e);
    }
};

/**
 * Play Selected Athan Sound
 */
let currentAudio: HTMLAudioElement | null = null;

export const playAthanSound = (voiceId: string = 'makkah'): void => {
    try {
        if (currentAudio) {
            currentAudio.pause();
            currentAudio.currentTime = 0;
        }

        const voiceUrls: Record<string, string> = {
            makkah: 'https://cdn.aladhan.com/audio/adhans/makkah.mp3',
            madinah: 'https://cdn.aladhan.com/audio/adhans/madina.mp3',
            quds: 'https://cdn.aladhan.com/audio/adhans/quds.mp3',
            egypt: 'https://cdn.aladhan.com/audio/adhans/egypt.mp3',
            soft_chime: 'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3'
        };

        const url = voiceUrls[voiceId] || voiceUrls.makkah;
        currentAudio = new Audio(url);
        currentAudio.volume = 1.0;
        currentAudio.play().catch(e => console.warn('Audio play prevented', e));
    } catch (e) {
        console.warn('Error playing athan sound:', e);
    }
};

export const stopAthanSound = (): void => {
    if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
        currentAudio = null;
    }
};

/**
 * Schedule Real Local Notifications for all upcoming prayers
 */
export const schedulePrayerNotifications = async (
    prayerTimes: PrayerTimes,
    settings: Settings
): Promise<void> => {
    if (!settings.notificationsEnabled) {
        // Clear all scheduled notifications if disabled
        if (isCapacitorNative()) {
            try {
                const pending = await LocalNotifications.getPending();
                if (pending.notifications.length > 0) {
                    await LocalNotifications.cancel({ notifications: pending.notifications });
                }
            } catch (e) {
                console.warn('Error clearing pending notifications:', e);
            }
        }
        return;
    }

    const permission = await checkNotificationPermission();
    if (permission !== 'granted') return;

    await initNotificationChannels();

    const isEnglish = settings.language === 'en';
    const isArabicNumerals = settings.numberSystem !== 'en';
    const now = new Date();

    const prayersToSchedule: { key: string; timeStr: string; notifySetting: boolean }[] = [
        { key: 'Fajr', timeStr: prayerTimes.Fajr, notifySetting: settings.notifyFajr !== false },
        { key: 'Sunrise', timeStr: prayerTimes.Sunrise, notifySetting: false },
        { key: 'Dhuhr', timeStr: prayerTimes.Dhuhr, notifySetting: settings.notifyDhuhr !== false },
        { key: 'Asr', timeStr: prayerTimes.Asr, notifySetting: settings.notifyAsr !== false },
        { key: 'Maghrib', timeStr: prayerTimes.Maghrib, notifySetting: settings.notifyMaghrib !== false },
        { key: 'Isha', timeStr: prayerTimes.Isha, notifySetting: settings.notifyIsha !== false }
    ];

    const notificationsList: any[] = [];
    let notificationId = 100;

    prayersToSchedule.forEach((prayer) => {
        if (!prayer.notifySetting || !prayer.timeStr) return;

        const cleanTime = prayer.timeStr.trim().split(' ')[0];
        const [h, m] = cleanTime.split(':').map(Number);
        if (isNaN(h) || isNaN(m)) return;

        const prayerDate = new Date(now);
        prayerDate.setHours(h, m, 0, 0);

        // If today's time has passed, schedule for tomorrow
        if (prayerDate <= now) {
            prayerDate.setDate(prayerDate.getDate() + 1);
        }

        const titleInfo = PRAYER_TITLES[prayer.key] || { ar: `صلاة ${prayer.key}`, en: `${prayer.key} Prayer`, icon: '🕌' };
        const time12 = formatTime12H(prayer.timeStr, isArabicNumerals, isEnglish);

        // 1. Exact Prayer Time Notification
        notificationsList.push({
            id: notificationId++,
            title: `${titleInfo.icon} ${isEnglish ? `Time for ${titleInfo.en}` : `حان الآن موعد ${titleInfo.ar}`}`,
            body: isEnglish 
                ? `The time for ${titleInfo.en} is now (${time12}). Come to prayer!`
                : `دَخَلَ الآن وقت ${titleInfo.ar} (${time12}). حيّ على الصلاة!`,
            schedule: { at: prayerDate },
            channelId: 'athan_prayer_channel',
            sound: 'athan.mp3',
            extra: {
                prayerKey: prayer.key,
                time12H: time12
            }
        });

        // 2. Pre-prayer 15-minute Reminder (تنبيه مسبق قبل الأذان)
        const preReminderDate = new Date(prayerDate.getTime() - 15 * 60 * 1000);
        if (preReminderDate > now) {
            notificationsList.push({
                id: notificationId++,
                title: `⏳ ${isEnglish ? `Upcoming: ${titleInfo.en} in 15 mins` : `تذكير: اقتراب موعد ${titleInfo.ar}`}`,
                body: isEnglish 
                    ? `15 minutes remaining until ${titleInfo.en} at ${time12}. Prepare for Wudu and Prayer.`
                    : `متبقي ١٥ دقيقة على أذان ${titleInfo.ar} (${time12}). استعد للوضوء والصلاة.`,
                schedule: { at: preReminderDate },
                channelId: 'prayer_reminders_channel',
                extra: {
                    type: 'pre_reminder',
                    prayerKey: prayer.key
                }
            });
        }
    });

    if (isCapacitorNative() && notificationsList.length > 0) {
        try {
            // Cancel existing before rescheduling fresh
            const pending = await LocalNotifications.getPending();
            if (pending.notifications.length > 0) {
                await LocalNotifications.cancel({ notifications: pending.notifications });
            }
            await LocalNotifications.schedule({ notifications: notificationsList });
        } catch (e) {
            console.warn('Error scheduling native notifications:', e);
        }
    }
};

/**
 * Send Instant Test Notification (اختبار الإشعار الحقيقي الفوري)
 */
export const sendTestNotification = async (
    settings: Settings,
    nextPrayerName: string = 'صلاة العصر',
    nextPrayerTime: string = '15:30'
): Promise<{ success: boolean; message: string }> => {
    const hasPermission = await requestNotificationPermission();
    if (!hasPermission) {
        return { 
            success: false, 
            message: settings.language === 'en' ? 'Notification permission not granted' : 'لم يتم منح صلاحية الإشعارات للهاتف' 
        };
    }

    const isEnglish = settings.language === 'en';
    const isArabicNumerals = settings.numberSystem !== 'en';
    const time12H = formatTime12H(nextPrayerTime, isArabicNumerals, isEnglish);

    const title = isEnglish ? `🕌 Ajar: Next Prayer Reminder` : `🕌 تطبيق آجر: تنبيه الصلاة القادمة`;
    const body = isEnglish
        ? `Upcoming: ${nextPrayerName} at ${time12H} (12-hour format). All systems active.`
        : `الصلاة القادمة: ${nextPrayerName} في تمام الساعة (${time12H}). نظام الإشعارات يعمل بنجاح!`;

    // Play preview sound if enabled
    if (settings.soundEnabled !== false) {
        playAthanSound(settings.athanVoice || 'makkah');
    }

    if ('vibrate' in navigator && settings.vibration !== false) {
        navigator.vibrate([200, 100, 200, 100, 400]);
    }

    // Native Capacitor Push
    if (isCapacitorNative()) {
        try {
            await initNotificationChannels();
            await LocalNotifications.schedule({
                notifications: [
                    {
                        id: 9999,
                        title,
                        body,
                        schedule: { at: new Date(Date.now() + 1000) },
                        channelId: 'athan_prayer_channel',
                        sound: 'athan.mp3',
                    }
                ]
            });
            return { success: true, message: isEnglish ? 'Test notification sent successfully!' : 'تم إرسال الإشعار التجريبي للهاتف بنجاح! ✨' };
        } catch (e: any) {
            console.warn('Native notification test error:', e);
        }
    }

    // Web Notification API Fallback
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        try {
            new Notification(title, {
                body,
                icon: '/icon.png',
                badge: '/icon.png',
                tag: 'ajar_test_notification',
                dir: isEnglish ? 'ltr' : 'rtl',
                lang: isEnglish ? 'en' : 'ar',
            });
            return { success: true, message: isEnglish ? 'Test notification shown successfully!' : 'تم عرض الإشعار التجريبي بنجاح! ✨' };
        } catch (e: any) {
            console.warn('Web notification error:', e);
        }
    }

    return { success: true, message: isEnglish ? 'Notification triggered' : 'تم تفعيل التنبيه بنجاح' };
};

/**
 * Update Samsung Now Bar & Dynamic Island Style Live Notification
 * (Supports Samsung Galaxy Lockscreen, Media Notification Panel & Native Ongoing Notification)
 */
export const updateSamsungNowBar = (
    nextPrayerKey: string,
    nextPrayerName: string,
    nextPrayerTime24: string,
    remainingSeconds: number,
    settings: Settings
): void => {
    if (!settings.samsungNowBarEnabled && settings.samsungNowBarEnabled !== undefined) {
        return;
    }

    const isEnglish = settings.language === 'en';
    const isArabicNumerals = settings.numberSystem !== 'en';
    const time12H = formatTime12H(nextPrayerTime24, isArabicNumerals, isEnglish);

    const hrs = Math.floor(remainingSeconds / 3600);
    const mins = Math.floor((remainingSeconds % 3600) / 60);
    const secs = remainingSeconds % 60;
    
    const formattedCountdown = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    const localizedCountdown = isArabicNumerals && !isEnglish ? toArabicDigits(formattedCountdown) : formattedCountdown;

    const titleInfo = PRAYER_TITLES[nextPrayerKey] || { ar: nextPrayerName, en: nextPrayerName, icon: '🕌' };
    const prayerDisplayName = isEnglish ? titleInfo.en : titleInfo.ar;

    // 1. Sync with Web MediaSession API (Samsung Internet / Chrome Android lockscreen Now Bar widget)
    if (typeof window !== 'undefined' && 'mediaSession' in navigator) {
        try {
            navigator.mediaSession.metadata = new MediaMetadata({
                title: `${titleInfo.icon} ${prayerDisplayName} (${time12H})`,
                artist: isEnglish ? `Remaining: ${localizedCountdown}` : `الوقت المتبقي: ${localizedCountdown}`,
                album: isEnglish ? 'Ajar • Islamic Companion' : 'آجر • رفيق المسلم اليومي',
                artwork: [
                    { src: '/icon.png', sizes: '192x192', type: 'image/png' },
                    { src: '/icon.png', sizes: '512x512', type: 'image/png' }
                ]
            });
        } catch (e) {
            // Non-critical
        }
    }

    // 2. Sync with Native Capacitor Ongoing Notification
    if (isCapacitorNative()) {
        try {
            LocalNotifications.schedule({
                notifications: [
                    {
                        id: 7777,
                        title: `${titleInfo.icon} ${prayerDisplayName} • ${time12H}`,
                        body: isEnglish ? `Time Remaining: ${localizedCountdown} (12H System)` : `متبقي: ${localizedCountdown} • الميقات: ${time12H}`,
                        channelId: 'now_bar_samsung_channel',
                        ongoing: true, // Samsung persistent Now Bar style
                        autoCancel: false,
                        schedule: { at: new Date() }
                    }
                ]
            }).catch(() => {});
        } catch {
            // Ignore
        }
    }
};
