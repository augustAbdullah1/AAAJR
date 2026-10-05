import { Geolocation, Position } from '@capacitor/geolocation';
import { LocalNotifications } from '@capacitor/local-notifications';

export interface PermissionStatusDetail {
  id: 'geolocation' | 'notifications' | 'orientation' | 'vibration' | 'storage' | 'audio';
  name: string;
  nameEn: string;
  description: string;
  descriptionEn: string;
  status: 'granted' | 'denied' | 'prompt' | 'unsupported';
  icon: string;
  isRequired: boolean;
}

export interface CoordinatesResult {
  latitude: number;
  longitude: number;
  accuracy?: number;
  cityName?: string;
  countryName?: string;
}

/**
 * Check the real-time status of all permissions required by Ajar app
 */
export async function checkAllAppPermissions(): Promise<PermissionStatusDetail[]> {
  const permissions: PermissionStatusDetail[] = [];

  // 1. Geolocation (GPS)
  let geoStatus: 'granted' | 'denied' | 'prompt' | 'unsupported' = 'prompt';
  try {
    if (typeof navigator !== 'undefined' && 'permissions' in navigator && navigator.permissions.query) {
      const q = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
      geoStatus = (q.state as any) || 'prompt';
    } else {
      const capStatus = await Geolocation.checkPermissions();
      geoStatus = capStatus.location === 'granted' ? 'granted' : capStatus.location === 'denied' ? 'denied' : 'prompt';
    }
  } catch {
    geoStatus = typeof navigator !== 'undefined' && 'geolocation' in navigator ? 'prompt' : 'unsupported';
  }

  permissions.push({
    id: 'geolocation',
    name: 'الموقع الجغرافي الدقيق (GPS)',
    nameEn: 'Precise Location (GPS)',
    description: 'يُستخدم حصرياً لحساب أوقات الصلاة الدقيقة وتحديد اتجاه القبلة لكعبتنا المشرفة محلياً على جهازك',
    descriptionEn: 'Used exclusively to calculate precise prayer times and Kaaba Qibla direction on-device',
    status: geoStatus,
    icon: '📍',
    isRequired: true
  });

  // 2. Notifications (Athan & Adhkar)
  let notifStatus: 'granted' | 'denied' | 'prompt' | 'unsupported' = 'prompt';
  try {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      notifStatus = Notification.permission === 'granted' ? 'granted' : Notification.permission === 'denied' ? 'denied' : 'prompt';
    } else {
      const capNotif = await LocalNotifications.checkPermissions();
      notifStatus = capNotif.display === 'granted' ? 'granted' : capNotif.display === 'denied' ? 'denied' : 'prompt';
    }
  } catch {
    notifStatus = 'prompt';
  }

  permissions.push({
    id: 'notifications',
    name: 'الإشعارات والتنبيهات المباشرة',
    nameEn: 'Live Notifications & Alarms',
    description: 'لإرسال تنبيهات الأذان في مواقيتها الدقيقة وشريط Now Bar لشاشة القفل والتذكير بالأذكار والسنن',
    descriptionEn: 'To deliver timely Athan alerts, lockscreen Now Bar widget, and sunnah reminders',
    status: notifStatus,
    icon: '🔔',
    isRequired: true
  });

  // 3. Device Orientation / Compass
  let orientStatus: 'granted' | 'denied' | 'prompt' | 'unsupported' = 'prompt';
  if (typeof window !== 'undefined' && 'DeviceOrientationEvent' in window) {
    if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
      orientStatus = 'prompt';
    } else {
      orientStatus = 'granted';
    }
  } else {
    orientStatus = 'unsupported';
  }

  permissions.push({
    id: 'orientation',
    name: 'حساسات البوصلة والاتجاه (Sensors)',
    nameEn: 'Compass & Motion Sensors',
    description: 'لتوجيه بوصلة القبلة التفاعلية الحية بشكل فوري ومباشر مع حركة الهاتف',
    descriptionEn: 'For smooth real-time Qibla compass needle alignment with phone movement',
    status: orientStatus,
    icon: '🧭',
    isRequired: false
  });

  // 4. Vibration / Haptics
  const hasVibration = typeof navigator !== 'undefined' && 'vibrate' in navigator;
  permissions.push({
    id: 'vibration',
    name: 'التغذية الراجعة والاهتزاز اللمسي',
    nameEn: 'Haptic & Vibration Feedback',
    description: 'لإعطاء نبضات لمسية فاخرة عند التسبيح والضغط على الأزرار وتنبيهات الصلوات',
    descriptionEn: 'Provides satisfying tactile pulses during Tasbih counting and prayer alerts',
    status: hasVibration ? 'granted' : 'unsupported',
    icon: '📳',
    isRequired: false
  });

  // 5. Audio & Background Playback
  const hasAudio = typeof window !== 'undefined' && ('AudioContext' in window || 'webkitAudioContext' in (window as any));
  permissions.push({
    id: 'audio',
    name: 'الصوتيات وتشغيل الخلفية (Audio)',
    nameEn: 'Audio & Lockscreen Controls',
    description: 'لتشغيل صوت الأذان الشريف وتلاوات القرآن الكريم مع التحكم من شاشة القفل',
    descriptionEn: 'Enables Athan playback and Quran audio recitations with lockscreen media controls',
    status: hasAudio ? 'granted' : 'unsupported',
    icon: '🔊',
    isRequired: false
  });

  // 6. Local Storage & Offline Cache
  const hasStorage = typeof window !== 'undefined' && 'localStorage' in window;
  permissions.push({
    id: 'storage',
    name: 'الذاكرة والتخزين المحلي الآمن',
    nameEn: 'Local Storage & Offline Cache',
    description: 'لحفظ الختمات، إشارات التوقف، الإعدادات، ومواقيت الصلاة أوفلاين دون إنترنت',
    descriptionEn: 'Saves Quran khatmahs, bookmarks, settings, and offline prayer times securely',
    status: hasStorage ? 'granted' : 'unsupported',
    icon: '💾',
    isRequired: true
  });

  return permissions;
}

/**
 * Request real GPS position using Capacitor Geolocation with navigator fallback
 */
export async function requestAppGeolocation(): Promise<{ 
  success: boolean; 
  data?: CoordinatesResult; 
  coords?: { latitude: number; longitude: number; accuracy?: number }; 
  error?: string; 
}> {
  try {
    // 1. First try Capacitor native Geolocation
    try {
      const perm = await Geolocation.requestPermissions();
      if (perm.location === 'denied') {
        return { success: false, error: 'تم رفض إذن الوصول للموقع. يرجى تفعيله من إعدادات الهاتف.' };
      }
    } catch {
      // Browser fallback
    }

    // 2. Get current position
    const position: Position = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 60000
    });

    const { latitude, longitude, accuracy } = position.coords;

    // 3. Fast reverse-geocoding for city & country name
    let cityName = 'موقعي الحالي';
    let countryName = '';

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);
      const res = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=ar`,
        { signal: controller.signal }
      );
      clearTimeout(timeoutId);
      if (res.ok) {
        const json = await res.json();
        cityName = json.locality || json.city || json.principalSubdivision || 'موقعي الحالي';
        countryName = json.countryName || '';
      }
    } catch {
      // Ignored, coords are sufficient
    }

    return {
      success: true,
      data: {
        latitude,
        longitude,
        accuracy: accuracy || undefined,
        cityName,
        countryName
      },
      coords: {
        latitude,
        longitude,
        accuracy: accuracy || undefined
      }
    };
  } catch (err: any) {
    // Fallback to standard navigator.geolocation
    return new Promise((resolve) => {
      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        resolve({ success: false, error: 'خدمة تحديد الموقع غير متوفرة في هذا الجهاز.' });
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          resolve({
            success: true,
            data: {
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude,
              accuracy: pos.coords.accuracy,
              cityName: 'موقعي الحالي (GPS)',
              countryName: ''
            },
            coords: {
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude,
              accuracy: pos.coords.accuracy
            }
          });
        },
        (error) => {
          let msg = 'تعذر الحصول على الموقع الجغرافي.';
          if (error.code === error.PERMISSION_DENIED) {
            msg = 'تم رفض إذن الوصول للموقع. يرجى السماح بالوصول من إعدادات المتصفح/الهاتف.';
          } else if (error.code === error.POSITION_UNAVAILABLE) {
            msg = 'إشارة الموقع غير متوفرة حالياً.';
          } else if (error.code === error.TIMEOUT) {
            msg = 'انتهت مهلة البحث عن الموقع.';
          }
          resolve({ success: false, error: msg });
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    });
  }
}

/**
 * Request notification permissions
 */
export async function requestAppNotifications(): Promise<{ success: boolean; status: string }> {
  try {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      const result = await Notification.requestPermission();
      return { success: result === 'granted', status: result };
    }

    const capRes = await LocalNotifications.requestPermissions();
    return {
      success: capRes.display === 'granted',
      status: capRes.display
    };
  } catch (err) {
    return { success: false, status: 'denied' };
  }
}

/**
 * Request Compass / Orientation Permission (Required on iOS 13+ and some Android builds)
 */
export async function requestOrientationPermission(): Promise<{ success: boolean }> {
  try {
    if (
      typeof DeviceOrientationEvent !== 'undefined' &&
      typeof (DeviceOrientationEvent as any).requestPermission === 'function'
    ) {
      const response = await (DeviceOrientationEvent as any).requestPermission();
      return { success: response === 'granted' };
    }
    return { success: true };
  } catch {
    return { success: false };
  }
}

/**
 * Automatically and silently requests / verifies all essential permissions
 * (Notifications, Geolocation if needed, Orientation) in the background
 * without requiring the user to navigate to a manual permissions center.
 */
let autoPermissionsInitialized = false;

export async function initAutomaticPermissions(): Promise<void> {
  if (autoPermissionsInitialized || typeof window === 'undefined') return;
  autoPermissionsInitialized = true;

  try {
    // 1. Silently check & auto-request notifications
    if ('Notification' in window && Notification.permission === 'default') {
      try {
        await Notification.requestPermission();
      } catch {
        // Silently handled
      }
    } else {
      try {
        const notifStatus = await LocalNotifications.checkPermissions();
        if (notifStatus.display === 'prompt') {
          await LocalNotifications.requestPermissions();
        }
      } catch {
        // Silently handled
      }
    }

    // 2. Silently query geolocation permission
    try {
      if (navigator.permissions && navigator.permissions.query) {
        const geoQuery = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
        if (geoQuery.state === 'prompt') {
          // Trigger a quick geolocation query so the browser/system prompts automatically
          navigator.geolocation.getCurrentPosition(
            () => {},
            () => {},
            { timeout: 6000, maximumAge: 300000 }
          );
        }
      }
    } catch {
      // Handled silently
    }

    // 3. User interaction hook: ensure Orientation (iOS 13+) and delayed permissions are automatically requested
    const handleFirstInteraction = async () => {
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);

      if (
        typeof DeviceOrientationEvent !== 'undefined' &&
        typeof (DeviceOrientationEvent as any).requestPermission === 'function'
      ) {
        try {
          await (DeviceOrientationEvent as any).requestPermission();
        } catch {}
      }

      // Retry notification if still in default (some browsers require user gesture)
      if ('Notification' in window && Notification.permission === 'default') {
        try {
          await Notification.requestPermission();
        } catch {}
      }
    };

    window.addEventListener('click', handleFirstInteraction, { once: true });
    window.addEventListener('touchstart', handleFirstInteraction, { once: true });
  } catch (err) {
    console.error('Auto permissions initialization error:', err);
  }
}

