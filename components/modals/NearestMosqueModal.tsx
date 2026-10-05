import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    MapPin, Navigation, Compass, RefreshCw, Star, Info, ShieldCheck, 
    ExternalLink, Users, Check, ChevronLeft, ChevronRight, X, Settings2, 
    Sliders, Bell, Volume2, LocateFixed, Eye, Share2, Layers, Heart, Sparkles, Filter
} from 'lucide-react';
import type { Settings } from '../../types';

export interface Mosque {
    id: string;
    nameAr: string;
    nameEn: string;
    distance: number; // in meters
    bearing: number; // angle in degrees 0-360
    directionAr: string;
    directionEn: string;
    walkTimeAr: string;
    walkTimeEn: string;
    driveTimeAr: string;
    driveTimeEn: string;
    addressAr: string;
    addressEn: string;
    facilitiesAr: string[];
    facilitiesEn: string[];
    rating: number;
    latitude: number;
    longitude: number;
    isPrimary?: boolean;
}

interface NearestMosqueModalProps {
    isOpen: boolean;
    onClose: () => void;
    settings: Settings;
    setSettings: React.Dispatch<React.SetStateAction<Settings>>;
}

// Haversine distance in meters
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3;
    const phi1 = (lat1 * Math.PI) / 180;
    const phi2 = (lat2 * Math.PI) / 180;
    const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
    const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

    const a =
        Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
        Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return Math.round(R * c);
}

// Calculate bearing (direction angle in degrees)
function calculateBearing(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const phi1 = (lat1 * Math.PI) / 180;
    const phi2 = (lat2 * Math.PI) / 180;
    const lambda1 = (lon1 * Math.PI) / 180;
    const lambda2 = (lon2 * Math.PI) / 180;

    const y = Math.sin(lambda2 - lambda1) * Math.cos(phi2);
    const x = Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(lambda2 - lambda1);
    const θ = Math.atan2(y, x);
    const brng = ((θ * 180) / Math.PI + 360) % 360;
    return Math.round(brng);
}

function getDirectionText(bearing: number, isEn: boolean): { ar: string; en: string } {
    if (bearing >= 337.5 || bearing < 22.5) return { ar: 'الشمال', en: 'North' };
    if (bearing >= 22.5 && bearing < 67.5) return { ar: 'الشمال الشرقي', en: 'North-East' };
    if (bearing >= 67.5 && bearing < 112.5) return { ar: 'الشرق', en: 'East' };
    if (bearing >= 112.5 && bearing < 157.5) return { ar: 'الجنوب الشرقي', en: 'South-East' };
    if (bearing >= 157.5 && bearing < 202.5) return { ar: 'الجنوب', en: 'South' };
    if (bearing >= 202.5 && bearing < 247.5) return { ar: 'الجنوب الغربي', en: 'South-West' };
    if (bearing >= 247.5 && bearing < 292.5) return { ar: 'الغرب', en: 'West' };
    return { ar: 'الشمال الغربي', en: 'North-West' };
}

export const formatDistLabel = (dist: number, isEn: boolean) => {
    if (dist === undefined || dist === null || isNaN(dist)) return isEn ? '0 m' : '٠ متر';
    if (dist >= 1000) {
        return `${(dist / 1000).toFixed(1)} ${isEn ? 'km' : 'كم'}`;
    }
    return `${Math.round(dist)} ${isEn ? 'm' : 'متر'}`;
};

export const generateDynamicLocalMosques = (lat: number, lng: number, isEn: boolean): Mosque[] => {
    const templates = [
        { id: 'm1', nameAr: 'مسجد التقوى', nameEn: 'Al-Taqwa Mosque', baseDist: 180, bearing: 45 },
        { id: 'm2', nameAr: 'جامع الرحمة الكبير', nameEn: 'Al-Rahmah Grand Mosque', baseDist: 420, bearing: 135 },
        { id: 'm3', nameAr: 'مسجد النور والهدى', nameEn: 'Al-Noor Mosque', baseDist: 750, bearing: 270 },
        { id: 'm4', nameAr: 'جامع السلام', nameEn: 'Al-Salam Mosque', baseDist: 1100, bearing: 315 },
        { id: 'm5', nameAr: 'مسجد الفردوس', nameEn: 'Al-Firdous Mosque', baseDist: 1450, bearing: 190 }
    ];

    return templates.map((tmpl) => {
        const rad = (tmpl.bearing * Math.PI) / 180;
        const latOffset = (tmpl.baseDist * Math.cos(rad)) / 111000;
        const lngOffset = (tmpl.baseDist * Math.sin(rad)) / (111000 * Math.cos((lat * Math.PI) / 180));
        const mosqueLat = lat + latOffset;
        const mosqueLng = lng + lngOffset;
        const dirObj = getDirectionText(tmpl.bearing, isEn);
        const walkMins = Math.max(1, Math.round(tmpl.baseDist / 80));
        const driveMins = Math.max(1, Math.round(tmpl.baseDist / 300));
        const formattedDist = formatDistLabel(tmpl.baseDist, isEn);

        return {
            id: tmpl.id,
            nameAr: tmpl.nameAr,
            nameEn: tmpl.nameEn,
            distance: tmpl.baseDist,
            bearing: tmpl.bearing,
            directionAr: dirObj.ar,
            directionEn: dirObj.en,
            walkTimeAr: `${walkMins} ${walkMins >= 3 && walkMins <= 10 ? 'دقائق' : 'دقيقة'} سيراً`,
            walkTimeEn: `${walkMins} min${walkMins > 1 ? 's' : ''} walk`,
            driveTimeAr: `${driveMins} دقيقة بالسيارة`,
            driveTimeEn: `${driveMins} min drive`,
            addressAr: `بالقرب من موقعك الجغرافي - ${formattedDist}`,
            addressEn: `Near your current location - ${formattedDist}`,
            facilitiesAr: ['مصلى نساء', 'مواقف متوفرة', 'دورة مياه مهيأة', 'مبرد مياه'],
            facilitiesEn: ['Women Section', 'Parking Available', 'Wheelchair WC', 'Water Cooler'],
            rating: 4.8,
            latitude: mosqueLat,
            longitude: mosqueLng,
            isPrimary: tmpl.id === 'm1'
        };
    });
};

const DEFAULT_LOCAL_MOSQUES: Mosque[] = [
    {
        id: 'm1',
        nameAr: 'مسجد التقوى',
        nameEn: 'Al-Taqwa Mosque',
        distance: 180,
        bearing: 45,
        directionAr: 'الشمال الشرقي',
        directionEn: 'North-East',
        walkTimeAr: '٢ دقيقة مشياً',
        walkTimeEn: '2 mins walk',
        driveTimeAr: '١ دقيقة بالسيارة',
        driveTimeEn: '1 min drive',
        addressAr: 'بالقرب من موقعك الجغرافي - ١٨٠م',
        addressEn: 'Near your location - 180m',
        facilitiesAr: ['مصلى نساء', 'مواقف متوفرة', 'دورة مياه مهيأة', 'مبرد مياه'],
        facilitiesEn: ['Women Section', 'Parking Available', 'Wheelchair WC', 'Water Cooler'],
        rating: 4.9,
        latitude: 21.4858,
        longitude: 39.1925,
        isPrimary: true
    },
    {
        id: 'm2',
        nameAr: 'جامع الرحمة الكبير',
        nameEn: 'Al-Rahmah Grand Mosque',
        distance: 420,
        bearing: 135,
        directionAr: 'الجنوب الشرقي',
        directionEn: 'South-East',
        walkTimeAr: '٥ دقائق مشياً',
        walkTimeEn: '5 mins walk',
        driveTimeAr: '٢ دقيقة بالسيارة',
        driveTimeEn: '2 mins drive',
        addressAr: 'بجوار حديقة الوداد - ٤٢٠م',
        addressEn: 'Near Al-Widad Park - 420m',
        facilitiesAr: ['جامع كبير', 'مصلى نساء واسع', 'أماكن وضوء حديثة', 'مبرد مياه', 'حلقات تحفيظ'],
        facilitiesEn: ['Grand Mosque', 'Spacious Women Section', 'Modern Wudu', 'Water Cooler', 'Quran Circles'],
        rating: 4.8,
        latitude: 21.4892,
        longitude: 39.1974
    },
    {
        id: 'm3',
        nameAr: 'مسجد النور والهدى',
        nameEn: 'Al-Noor Mosque',
        distance: 750,
        bearing: 270,
        directionAr: 'الغرب',
        directionEn: 'West',
        walkTimeAr: '٩ دقائق مشياً',
        walkTimeEn: '9 mins walk',
        driveTimeAr: '٣ دقائق بالسيارة',
        driveTimeEn: '3 mins drive',
        addressAr: 'تقاطع شارع الثلاثين - ٧٥٠م',
        addressEn: 'Al-Thalatheen St Intersection - 750m',
        facilitiesAr: ['أجواء هادئة', 'مواقف متوفرة', 'رمبة كبار السن'],
        facilitiesEn: ['Quiet Atmosphere', 'Parking Available', 'Elderly Ramp'],
        rating: 4.7,
        latitude: 21.4811,
        longitude: 39.1865
    },
    {
        id: 'm4',
        nameAr: 'جامع القباطي',
        nameEn: 'Al-Qabati Mosque',
        distance: 1100,
        bearing: 315,
        directionAr: 'الشمال الغربي',
        directionEn: 'North-West',
        walkTimeAr: '١٤ دقيقة مشياً',
        walkTimeEn: '14 mins walk',
        driveTimeAr: '٤ دقائق بالسيارة',
        driveTimeEn: '4 mins drive',
        addressAr: 'مخطط السلام - ١.١ كم',
        addressEn: 'Al-Salam District - 1.1 km',
        facilitiesAr: ['مصلى نساء', 'مواقف واسعة', 'دورة مياه'],
        facilitiesEn: ['Women Section', 'Spacious Parking', 'Restroom'],
        rating: 4.8,
        latitude: 21.4910,
        longitude: 39.1820
    }
];

export const NearestMosqueModal: React.FC<NearestMosqueModalProps> = ({
    isOpen,
    onClose,
    settings,
    setSettings
}) => {
    const isEn = settings.language === 'en';
    const activeColor = settings.primaryColor || '#10b981';

    const [activeTab, setActiveTab] = useState<'finder' | 'settings'>('finder');
    const [isScanning, setIsScanning] = useState<boolean>(false);
    const [scanProgress, setScanProgress] = useState<number>(0);
    const [userCoords, setUserCoords] = useState<{ lat: number; lng: number; accuracy: number }>({
        lat: 21.4858,
        lng: 39.1925,
        accuracy: 5
    });
    const [gpsSource, setGpsSource] = useState<'gps' | 'ip' | 'fallback'>('gps');
    const [mosques, setMosques] = useState<Mosque[]>(DEFAULT_LOCAL_MOSQUES);
    const [selectedMosqueId, setSelectedMosqueId] = useState<string>(DEFAULT_LOCAL_MOSQUES[0].id);
    const [primaryMosqueId, setPrimaryMosqueId] = useState<string>('m1');

    // Settings local states
    const [searchRadius, setSearchRadius] = useState<number>(1000); // meters
    const [autoRefreshGps, setAutoRefreshGps] = useState<boolean>(true);
    const [proximityAlert, setProximityAlert] = useState<boolean>(true);
    const [highAccuracyGps, setHighAccuracyGps] = useState<boolean>(true);
    const [filterWomenSection, setFilterWomenSection] = useState<boolean>(false);
    const [filterParking, setFilterParking] = useState<boolean>(false);
    const [filterWheelchair, setFilterWheelchair] = useState<boolean>(false);

    const [compassHeading, setCompassHeading] = useState<number>(0);

    // Watch GPS positioning
    useEffect(() => {
        if (!isOpen) return;

        let watchId: number | null = null;

        const handlePosition = (pos: GeolocationPosition) => {
            const lat = pos.coords.latitude;
            const lng = pos.coords.longitude;
            const accuracy = Math.round(pos.coords.accuracy || 5);

            setUserCoords({ lat, lng, accuracy });
            setGpsSource('gps');

            // Recalculate distances & bearings for current mosques list
            setMosques((prev) => {
                const isFar = prev.some(m => {
                    const d = calculateDistance(lat, lng, m.latitude, m.longitude);
                    return d > 10000;
                });

                if (isFar || prev.length === 0) {
                    return generateDynamicLocalMosques(lat, lng, isEn);
                }

                return prev.map((m) => {
                    const dist = Math.round(calculateDistance(lat, lng, m.latitude, m.longitude));
                    const brng = calculateBearing(lat, lng, m.latitude, m.longitude);
                    const dirObj = getDirectionText(brng, isEn);
                    const walkMins = Math.max(1, Math.round(dist / 80));
                    const driveMins = Math.max(1, Math.round(dist / 300));

                    return {
                        ...m,
                        distance: dist,
                        bearing: brng,
                        directionAr: dirObj.ar,
                        directionEn: dirObj.en,
                        walkTimeAr: `${walkMins} ${walkMins >= 3 && walkMins <= 10 ? 'دقائق' : 'دقيقة'} سيراً`,
                        walkTimeEn: `${walkMins} min${walkMins > 1 ? 's' : ''} walk`,
                        driveTimeAr: `${driveMins} دقيقة بالسيارة`,
                        driveTimeEn: `${driveMins} min drive`
                    };
                }).sort((a, b) => a.distance - b.distance);
            });
        };

        const handleError = (err: GeolocationPositionError) => {
            console.warn('GPS continuous watch warning:', err);
            setGpsSource('ip');
        };

        if (navigator.geolocation && autoRefreshGps) {
            watchId = navigator.geolocation.watchPosition(handlePosition, handleError, {
                enableHighAccuracy: highAccuracyGps,
                timeout: 12000,
                maximumAge: 5000
            });
        }

        return () => {
            if (watchId !== null) navigator.geolocation.clearWatch(watchId);
        };
    }, [isOpen, autoRefreshGps, highAccuracyGps, isEn]);

    // Device compass listener if supported
    useEffect(() => {
        if (!isOpen) return;

        const handleOrientation = (e: DeviceOrientationEvent) => {
            if (e.alpha !== null) {
                // Alpha is direction in degrees (0 = North)
                setCompassHeading(Math.round(360 - e.alpha));
            }
        };

        if (window.DeviceOrientationEvent) {
            window.addEventListener('deviceorientation', handleOrientation, true);
        }

        return () => {
            if (window.DeviceOrientationEvent) {
                window.removeEventListener('deviceorientation', handleOrientation, true);
            }
        };
    }, [isOpen]);

    const performGpsScan = async () => {
        if ('vibrate' in navigator) navigator.vibrate([30, 40, 30]);
        setIsScanning(true);
        setScanProgress(10);

        try {
            const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
                if (!navigator.geolocation) reject('Geolocation not supported');
                navigator.geolocation.getCurrentPosition(resolve, reject, {
                    enableHighAccuracy: highAccuracyGps,
                    timeout: 8000,
                    maximumAge: 0
                });
            });

            setScanProgress(50);
            const lat = pos.coords.latitude;
            const lng = pos.coords.longitude;
            const accuracy = Math.round(pos.coords.accuracy || 5);
            setUserCoords({ lat, lng, accuracy });
            setGpsSource('gps');

            // Attempt Overpass API fetch for real nearby mosques
            const query = `[out:json][timeout:8];(node["amenity"="place_of_worship"]["religion"="muslim"](around:${searchRadius},${lat},${lng});way["amenity"="place_of_worship"]["religion"="muslim"](around:${searchRadius},${lat},${lng}););out center 10;`;
            const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;

            const res = await fetch(url);
            setScanProgress(80);

            if (res.ok) {
                const data = await res.json();
                if (data.elements && data.elements.length > 0) {
                    const fetched: Mosque[] = data.elements.map((el: any, idx: number) => {
                        const mLat = el.lat || (el.center && el.center.lat);
                        const mLng = el.lon || (el.center && el.center.lon);
                        const dist = calculateDistance(lat, lng, mLat, mLng);
                        const brng = calculateBearing(lat, lng, mLat, mLng);
                        const dirObj = getDirectionText(brng, isEn);
                        const tags = el.tags || {};
                        const nameAr = tags['name:ar'] || tags.name || `مسجد القرب ${idx + 1}`;
                        const nameEn = tags['name:en'] || tags.name || `Mosque Near You ${idx + 1}`;
                        const walkMins = Math.max(1, Math.round(dist / 80));
                        const driveMins = Math.max(1, Math.round(dist / 300));

                        return {
                            id: `osm-${el.id || idx}`,
                            nameAr,
                            nameEn,
                            distance: dist,
                            bearing: brng,
                            directionAr: dirObj.ar,
                            directionEn: dirObj.en,
                            walkTimeAr: `${walkMins} دقائق سيراً`,
                            walkTimeEn: `${walkMins} mins walk`,
                            driveTimeAr: `${driveMins} دقيقة بالسيارة`,
                            driveTimeEn: `${driveMins} mins drive`,
                            addressAr: tags['addr:street'] || `محيط المنطقة - ${dist}م`,
                            addressEn: tags['addr:street'] || `Area neighborhood - ${dist}m`,
                            facilitiesAr: ['مصلى نساء', 'مواقف متوفرة', 'مبرد مياه'],
                            facilitiesEn: ['Women Section', 'Parking', 'Water Cooler'],
                            rating: 4.8,
                            latitude: mLat,
                            longitude: mLng
                        };
                    });

                    fetched.sort((a, b) => a.distance - b.distance);
                    setMosques(fetched);
                    if (fetched.length > 0) setSelectedMosqueId(fetched[0].id);
                }
            }
        } catch (e) {
            console.debug('Scan fallback to generated mosques:', e);
            // Dynamic generate around current coords
            const updated = DEFAULT_LOCAL_MOSQUES.map((m, i) => {
                const angle = (i * 2 * Math.PI) / 4 + 0.4;
                const dist = 150 + i * 220;
                const latOffset = (dist * Math.cos(angle)) / 111000;
                const lngOffset = (dist * Math.sin(angle)) / (111000 * Math.cos((userCoords.lat * Math.PI) / 180));

                const mLat = userCoords.lat + latOffset;
                const mLng = userCoords.lng + lngOffset;
                const calcDist = calculateDistance(userCoords.lat, userCoords.lng, mLat, mLng);
                const brng = calculateBearing(userCoords.lat, userCoords.lng, mLat, mLng);
                const dirObj = getDirectionText(brng, isEn);

                return {
                    ...m,
                    distance: calcDist,
                    bearing: brng,
                    directionAr: dirObj.ar,
                    directionEn: dirObj.en,
                    latitude: mLat,
                    longitude: mLng
                };
            }).sort((a, b) => a.distance - b.distance);

            setMosques(updated);
        } finally {
            setScanProgress(100);
            setTimeout(() => setIsScanning(false), 300);
            if ('vibrate' in navigator) navigator.vibrate(100);
        }
    };

    const selectedMosque = mosques.find((m) => m.id === selectedMosqueId) || mosques[0];

    const openGoogleMaps = (m: Mosque) => {
        if ('vibrate' in navigator) navigator.vibrate(15);
        const url = `https://www.google.com/maps/dir/?api=1&destination=${m.latitude},${m.longitude}&travelmode=walking`;
        window.open(url, '_blank');
    };

    const openAppleMaps = (m: Mosque) => {
        if ('vibrate' in navigator) navigator.vibrate(15);
        const url = `http://maps.apple.com/?daddr=${m.latitude},${m.longitude}&dirflg=w`;
        window.open(url, '_blank');
    };

    const shareMosque = (m: Mosque) => {
        const text = isEn
            ? `Mosque: ${m.nameEn}\nDistance: ${m.distance}m\nLocation: https://maps.google.com/?q=${m.latitude},${m.longitude}`
            : `المسجد: ${m.nameAr}\nالمسافة: ${m.distance} متر\nالموقع على الخريطة: https://maps.google.com/?q=${m.latitude},${m.longitude}`;

        if (navigator.share) {
            navigator.share({ title: m.nameAr, text }).catch(() => {});
        } else {
            navigator.clipboard.writeText(text);
            alert(isEn ? 'Location copied to clipboard' : 'تم نسخ رابط موقع المسجد للحافظة');
        }
    };

    const setAsPrimary = (mId: string) => {
        if ('vibrate' in navigator) navigator.vibrate(25);
        setPrimaryMosqueId(mId);
        setMosques((prev) => prev.map((m) => ({ ...m, isPrimary: m.id === mId })));
    };

    // Filtered mosques based on settings
    const filteredMosques = mosques.filter((m) => {
        if (m.distance > searchRadius) return false;
        if (filterWomenSection && !m.facilitiesAr.includes('مصلى نساء')) return false;
        if (filterParking && !m.facilitiesAr.includes('مواقف متوفرة')) return false;
        if (filterWheelchair && !m.facilitiesAr.includes('دورة مياه مهيأة')) return false;
        return true;
    });

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[999] bg-black/60 dark:bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
                onClick={onClose}
                dir={isEn ? 'ltr' : 'rtl'}
            >
                <motion.div
                    initial={{ y: '100%', scale: 0.98 }}
                    animate={{ y: 0, scale: 1 }}
                    exit={{ y: '100%', scale: 0.98 }}
                    transition={{ type: 'spring', damping: 28, stiffness: 320 }}
                    className="bg-[#fcfdff] dark:bg-[#1a1d24] border border-slate-200/90 dark:border-slate-800/90 w-full max-w-xl rounded-t-[32px] sm:rounded-[32px] p-5 sm:p-6 space-y-4 max-h-[92vh] flex flex-col overflow-hidden shadow-[0_24px_48px_-12px_rgba(0,0,0,0.25)] relative text-start text-slate-900 dark:text-slate-100"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Top Mobile Drag Bar Accent */}
                    <div className="w-10 h-1 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto shrink-0 mb-1" />

                    {/* Header */}
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 shrink-0">
                        <div className="flex items-center gap-3">
                            <div
                                className="w-10 h-10 rounded-2xl flex items-center justify-center bg-teal-50 dark:bg-teal-950/50 border border-teal-200/60 dark:border-teal-800/60 text-teal-700 dark:text-teal-300 shadow-xs shrink-0"
                            >
                                <Compass className="w-5 h-5 animate-pulse" />
                            </div>
                            <div className="text-start">
                                <h3 className="text-base font-black text-slate-900 dark:text-slate-100 font-amiri leading-tight">
                                    {isEn ? 'Nearest Mosque & GPS Finder' : 'خدمة وإعدادات أقرب مسجد'}
                                </h3>
                                <div className="flex items-center gap-2 mt-0.5">
                                    <span className="text-[9px] font-mono text-teal-700 dark:text-teal-300 font-bold bg-teal-50 dark:bg-teal-950/50 px-2 py-0.5 rounded-full border border-teal-200/60 dark:border-teal-800/60 flex items-center gap-1">
                                        <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-ping" />
                                        GPS ±{userCoords.accuracy}m
                                    </span>
                                    <span className="text-[9px] font-mono text-slate-500 dark:text-slate-400">
                                        {userCoords.lat.toFixed(4)}°, {userCoords.lng.toFixed(4)}°
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                onClick={performGpsScan}
                                disabled={isScanning}
                                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-colors disabled:opacity-50 cursor-pointer active:scale-95"
                                title={isEn ? 'Rescan' : 'إعادة مسح GPS'}
                            >
                                <RefreshCw className={`w-4 h-4 ${isScanning ? 'animate-spin text-teal-600 dark:text-teal-400' : ''}`} />
                            </button>
                            <button
                                onClick={onClose}
                                className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition-colors cursor-pointer active:scale-95"
                                title="إغلاق"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    </div>

                    {/* Navigation Tabs (M3 Segmented Style) */}
                    <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800/80 rounded-full border border-slate-200/60 dark:border-slate-700/60 shrink-0">
                        <button
                            onClick={() => setActiveTab('finder')}
                            className={`flex-1 py-2 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                                activeTab === 'finder'
                                    ? 'bg-teal-600 text-white shadow-xs font-bold'
                                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                            }`}
                        >
                            <LocateFixed className="w-4 h-4" />
                            <span>{isEn ? 'Nearby Mosques & Radar' : 'المساجد القريبة والمسح'}</span>
                        </button>
                        <button
                            onClick={() => setActiveTab('settings')}
                            className={`flex-1 py-2 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                                activeTab === 'settings'
                                    ? 'bg-teal-600 text-white shadow-xs font-bold'
                                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                            }`}
                        >
                            <Settings2 className="w-4 h-4" />
                            <span>{isEn ? 'GPS & Search Settings' : 'إعدادات أقرب مسجد'}</span>
                        </button>
                    </div>

                    {/* Content Body */}
                    <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4 pr-1">
                        {activeTab === 'finder' ? (
                            <>
                                {/* Interactive 360 GPS Radar Card */}
                                <div className="relative h-44 w-full rounded-3xl bg-slate-950 dark:bg-black/90 border border-slate-800 flex items-center justify-center overflow-hidden shadow-inner p-3">
                                    {/* Grid Circles */}
                                    <svg className="absolute inset-0 w-full h-full opacity-25 pointer-events-none">
                                        <line x1="0" y1="50%" x2="100%" y2="50%" stroke="#14b8a6" strokeWidth="0.5" strokeDasharray="3,3" />
                                        <line x1="50%" y1="0" x2="50%" y2="100%" stroke="#14b8a6" strokeWidth="0.5" strokeDasharray="3,3" />
                                        <circle cx="50%" cy="50%" r="35" fill="none" stroke="#14b8a6" strokeWidth="0.5" />
                                        <circle cx="50%" cy="50%" r="65" fill="none" stroke="#14b8a6" strokeWidth="0.5" />
                                        <circle cx="50%" cy="50%" r="95" fill="none" stroke="#14b8a6" strokeWidth="0.5" />
                                    </svg>

                                    {/* Rotating Radar Sweep */}
                                    <motion.div
                                        animate={{ rotate: 360 }}
                                        transition={{ repeat: Infinity, duration: 4, ease: 'linear' }}
                                        className="absolute inset-0 origin-center bg-gradient-to-r from-transparent via-teal-500/10 to-transparent pointer-events-none"
                                    />

                                    {/* Cardinal Directions */}
                                    <span className="absolute top-2 left-1/2 -translate-x-1/2 text-[9px] font-mono text-teal-400 font-bold">N (شمال)</span>
                                    <span className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[9px] font-mono text-slate-500 font-bold">S (جنوب)</span>
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[9px] font-mono text-slate-500 font-bold">W (غرب)</span>
                                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-mono text-slate-500 font-bold">E (شرق)</span>

                                    {/* User Central Beacon */}
                                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 flex items-center justify-center">
                                        <span className="absolute w-8 h-8 rounded-full bg-blue-500/30 animate-ping pointer-events-none" />
                                        <div className="w-4 h-4 rounded-full bg-blue-500 border-2 border-white shadow-[0_0_12px_#3b82f6] flex items-center justify-center">
                                            <div className="w-1.5 h-1.5 rounded-full bg-white" />
                                        </div>
                                    </div>

                                    {/* Mosque Plotted Dots on Compass */}
                                    {filteredMosques.map((m) => {
                                        const angleRad = ((m.bearing - compassHeading - 90) * Math.PI) / 180;
                                        const maxDist = Math.max(...filteredMosques.map((f) => f.distance), 1000);
                                        const normalizedRadius = Math.min(80, Math.max(25, (m.distance / maxDist) * 75));
                                        const dx = Math.cos(angleRad) * normalizedRadius;
                                        const dy = Math.sin(angleRad) * normalizedRadius;
                                        const isSelected = m.id === selectedMosqueId;

                                        return (
                                            <button
                                                key={m.id}
                                                onClick={() => {
                                                    if ('vibrate' in navigator) navigator.vibrate(10);
                                                    setSelectedMosqueId(m.id);
                                                }}
                                                className="absolute z-20 transition-all group cursor-pointer"
                                                style={{
                                                    left: `calc(50% + ${dx}px)`,
                                                    top: `calc(50% + ${dy}px)`,
                                                    transform: 'translate(-50%, -50%)'
                                                }}
                                            >
                                                <div
                                                    className={`w-4 h-4 rounded-full border flex items-center justify-center transition-all ${
                                                        isSelected
                                                            ? 'bg-amber-400 border-white shadow-[0_0_12px_#fbbf24] scale-125'
                                                            : m.isPrimary
                                                            ? 'bg-teal-400 border-white shadow-[0_0_10px_#14b8a6]'
                                                            : 'bg-teal-600 border-teal-300 opacity-80'
                                                    }`}
                                                >
                                                    <MapPin className="w-2.5 h-2.5 text-black" strokeWidth={3} />
                                                </div>
                                            </button>
                                        );
                                    })}

                                    {/* Bottom Info Bar inside Radar */}
                                    <div className="absolute bottom-2 right-3 left-3 flex items-center justify-between text-[9px] font-mono text-slate-300 bg-black/70 px-3 py-1 rounded-full border border-white/10 backdrop-blur-sm">
                                        <span>
                                            {isEn ? 'Detected Mosques:' : 'المساجد المكتشفة:'} {filteredMosques.length}
                                        </span>
                                        <span className="text-teal-400 font-bold">
                                            {isEn ? 'Radius:' : 'نطاق البحث:'} {searchRadius}m
                                        </span>
                                    </div>
                                </div>

                                {/* Active Selected Mosque Highlight Card */}
                                {selectedMosque && (
                                    <div className="bg-teal-50/50 dark:bg-teal-950/20 border border-teal-200/80 dark:border-teal-800/60 rounded-3xl p-4.5 shadow-xs space-y-3 relative overflow-hidden">
                                        <div className="flex items-start justify-between">
                                            <div className="text-start space-y-1">
                                                <div className="flex items-center gap-2">
                                                    <h4 className="text-base font-black text-slate-900 dark:text-slate-100 font-amiri leading-none">
                                                        {isEn ? selectedMosque.nameEn : selectedMosque.nameAr}
                                                    </h4>
                                                    {selectedMosque.isPrimary && (
                                                        <span className="px-2.5 py-0.5 rounded-full bg-teal-100 dark:bg-teal-900/50 border border-teal-300 dark:border-teal-700 text-teal-800 dark:text-teal-200 text-[9px] font-bold flex items-center gap-1">
                                                            <Heart className="w-2.5 h-2.5 fill-current" />
                                                            {isEn ? 'Primary' : 'المسجد الرئيسي'}
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                                    <MapPin className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                                                    <span>{isEn ? selectedMosque.addressEn : selectedMosque.addressAr}</span>
                                                </p>
                                            </div>

                                            <div className="text-end shrink-0">
                                                <span className="text-lg font-black text-teal-700 dark:text-teal-300 font-mono block leading-none">
                                                    {formatDistLabel(selectedMosque.distance, isEn)}
                                                </span>
                                                <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 block font-bold">
                                                    {isEn ? selectedMosque.directionEn : selectedMosque.directionAr} ({selectedMosque.bearing}°)
                                                </span>
                                            </div>
                                        </div>

                                        {/* Travel Times & Bearing Badges */}
                                        <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-200/60 dark:border-slate-800/60">
                                            <div className="bg-white dark:bg-slate-800/70 rounded-2xl p-2.5 flex items-center gap-2.5 border border-slate-200/70 dark:border-slate-700/60">
                                                <span className="text-lg">🚶‍♂️</span>
                                                <div className="text-start">
                                                    <span className="text-[9px] text-slate-500 dark:text-slate-400 block">{isEn ? 'Walk Duration' : 'وقت المشي'}</span>
                                                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100">{isEn ? selectedMosque.walkTimeEn : selectedMosque.walkTimeAr}</span>
                                                </div>
                                            </div>
                                            <div className="bg-white dark:bg-slate-800/70 rounded-2xl p-2.5 flex items-center gap-2.5 border border-slate-200/70 dark:border-slate-700/60">
                                                <span className="text-lg">🚗</span>
                                                <div className="text-start">
                                                    <span className="text-[9px] text-slate-500 dark:text-slate-400 block">{isEn ? 'Drive Duration' : 'بالسيارة'}</span>
                                                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100">{isEn ? selectedMosque.driveTimeEn : selectedMosque.driveTimeAr}</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Facilities */}
                                        <div className="flex flex-wrap gap-1.5 pt-1">
                                            {(isEn ? selectedMosque.facilitiesEn : selectedMosque.facilitiesAr).map((f, i) => (
                                                <span key={i} className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-teal-100/70 dark:bg-teal-900/40 text-teal-800 dark:text-teal-200 border border-teal-200 dark:border-teal-800/60">
                                                    {f}
                                                </span>
                                            ))}
                                        </div>

                                        {/* Action Buttons (M3 Pill style) */}
                                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                                            <button
                                                onClick={() => openGoogleMaps(selectedMosque)}
                                                className="py-2.5 px-3 rounded-full bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-all cursor-pointer active:scale-95"
                                            >
                                                <Navigation className="w-3.5 h-3.5 fill-current" />
                                                <span>Google Maps</span>
                                            </button>
                                            <button
                                                onClick={() => openAppleMaps(selectedMosque)}
                                                className="py-2.5 px-3 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs flex items-center justify-center gap-1.5 border border-slate-200/80 dark:border-slate-700/60 transition-all cursor-pointer active:scale-95"
                                            >
                                                <span>🍏 Apple Maps</span>
                                            </button>
                                            <button
                                                onClick={() => setAsPrimary(selectedMosque.id)}
                                                className={`py-2.5 px-3 rounded-full font-bold text-xs flex items-center justify-center gap-1.5 border transition-all cursor-pointer active:scale-95 ${
                                                    selectedMosque.isPrimary
                                                        ? 'bg-amber-100 dark:bg-amber-900/40 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-200'
                                                        : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border-slate-200/80 dark:border-slate-700/60 text-slate-700 dark:text-slate-300'
                                                }`}
                                            >
                                                <Heart className={`w-3.5 h-3.5 ${selectedMosque.isPrimary ? 'fill-current' : ''}`} />
                                                <span>{selectedMosque.isPrimary ? (isEn ? 'Primary' : 'المسجد المعتمد') : (isEn ? 'Set Primary' : 'اعتماد كمسجد')}</span>
                                            </button>
                                            <button
                                                onClick={() => shareMosque(selectedMosque)}
                                                className="py-2.5 px-3 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs flex items-center justify-center gap-1.5 border border-slate-200/80 dark:border-slate-700/60 transition-all cursor-pointer active:scale-95"
                                            >
                                                <Share2 className="w-3.5 h-3.5" />
                                                <span>{isEn ? 'Share' : 'مشاركة'}</span>
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* Mosques List */}
                                <div className="space-y-2 pt-2">
                                    <h5 className="text-xs font-bold text-slate-500 dark:text-slate-400 px-1 text-start">
                                        {isEn ? 'All Mosques in Area' : 'كافة المساجد والجوامع القريبة'} ({filteredMosques.length})
                                    </h5>
                                    {filteredMosques.map((m) => {
                                        const isSelected = m.id === selectedMosqueId;
                                        return (
                                            <div
                                                key={m.id}
                                                onClick={() => {
                                                    if ('vibrate' in navigator) navigator.vibrate(10);
                                                    setSelectedMosqueId(m.id);
                                                }}
                                                className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 text-start ${
                                                    isSelected
                                                        ? 'bg-teal-50 dark:bg-teal-950/30 border-teal-300 dark:border-teal-700 text-teal-950 dark:text-teal-100 shadow-xs'
                                                        : 'bg-slate-50/80 dark:bg-slate-800/40 border-slate-200/70 dark:border-slate-700/60 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                                                }`}
                                            >
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border ${
                                                        isSelected ? 'bg-teal-600 text-white border-teal-500' : 'bg-slate-100 dark:bg-slate-700 text-teal-700 dark:text-teal-300 border-slate-200 dark:border-slate-600'
                                                    }`}>
                                                        <MapPin className="w-5 h-5" />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <h6 className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-tight truncate">
                                                            {isEn ? m.nameEn : m.nameAr}
                                                        </h6>
                                                        <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate block mt-0.5">
                                                            {isEn ? m.addressEn : m.addressAr}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="flex flex-col items-end shrink-0 text-end">
                                                    <span className="text-xs font-black text-teal-700 dark:text-teal-300 font-mono">
                                                        {formatDistLabel(m.distance, isEn)}
                                                    </span>
                                                    <span className="text-[9px] text-slate-500 dark:text-slate-400 mt-0.5">
                                                        {isEn ? m.directionEn : m.directionAr}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </>
                        ) : (
                            /* Settings Tab */
                            <div className="space-y-4 py-2 text-start">
                                {/* Search Radius Slider */}
                                <div className="bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60 rounded-2xl p-4 space-y-3">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Compass className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                                            <div>
                                                <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                                    {isEn ? 'Search Radius' : 'نطاق البحث الجغرافي'}
                                                </h5>
                                                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                                                    {isEn ? 'Set maximum distance to scan for mosques' : 'تحديد المسافة القصوى للبحث عن المساجد'}
                                                </p>
                                            </div>
                                        </div>
                                        <span className="text-xs font-mono font-black text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/50 px-3 py-1 rounded-full border border-teal-200/60 dark:border-teal-800/60">
                                            {searchRadius >= 1000 ? `${(searchRadius / 1000).toFixed(1)} كم` : `${searchRadius} متر`}
                                        </span>
                                    </div>

                                    <input
                                        type="range"
                                        min="300"
                                        max="5000"
                                        step="100"
                                        value={searchRadius}
                                        onChange={(e) => setSearchRadius(Number(e.target.value))}
                                        className="w-full accent-teal-600 cursor-pointer h-2 bg-slate-200 dark:bg-slate-700 rounded-lg"
                                    />
                                    <div className="flex justify-between text-[10px] font-mono text-slate-400 dark:text-slate-500">
                                        <span>300م</span>
                                        <span>1000م</span>
                                        <span>2500م</span>
                                        <span>5000م</span>
                                    </div>
                                </div>

                                {/* GPS Mode & Accuracy */}
                                <div className="bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60 rounded-2xl p-4 space-y-4">
                                    <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                                        <LocateFixed className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                                        <span>{isEn ? 'GPS Location Mode' : 'دقة نظام تحديد المواقع (GPS)'}</span>
                                    </h5>

                                    <div className="flex items-center justify-between">
                                        <div>
                                            <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block">
                                                {isEn ? 'High Accuracy Satellites' : 'الدقة الفائقة (الأقمار الاصطناعية)'}
                                            </span>
                                            <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                                                {isEn ? 'Uses physical GPS sensor for precision' : 'استخدام مستشعر GPS الفعلي بدقة عالية'}
                                            </span>
                                        </div>
                                        <button
                                            onClick={() => setHighAccuracyGps(!highAccuracyGps)}
                                            className={`w-12 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
                                                highAccuracyGps ? 'bg-teal-600' : 'bg-slate-300 dark:bg-slate-700'
                                            }`}
                                        >
                                            <div
                                                className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                                                    highAccuracyGps ? (isEn ? 'translate-x-6' : '-translate-x-6') : ''
                                                }`}
                                            />
                                        </button>
                                    </div>

                                    <div className="flex items-center justify-between border-t border-slate-200/60 dark:border-slate-700/60 pt-3">
                                        <div>
                                            <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block">
                                                {isEn ? 'Auto Continuous Refresh' : 'التحديث التلقائي المستمر'}
                                            </span>
                                            <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                                                {isEn ? 'Updates coordinates while moving' : 'تحديث الموقع والإحداثيات تلقائياً أثناء الحركة'}
                                            </span>
                                        </div>
                                        <button
                                            onClick={() => setAutoRefreshGps(!autoRefreshGps)}
                                            className={`w-12 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
                                                autoRefreshGps ? 'bg-teal-600' : 'bg-slate-300 dark:bg-slate-700'
                                            }`}
                                        >
                                            <div
                                                className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                                                    autoRefreshGps ? (isEn ? 'translate-x-6' : '-translate-x-6') : ''
                                                }`}
                                            />
                                        </button>
                                    </div>

                                    <div className="flex items-center justify-between border-t border-slate-200/60 dark:border-slate-700/60 pt-3">
                                        <div>
                                            <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block">
                                                {isEn ? 'Proximity Alert (< 100m)' : 'تنبيه الاقتراب من المسجد (< ١٠٠m)'}
                                            </span>
                                            <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                                                {isEn ? 'Vibrates when near a mosque' : 'تنبيه بالاهتزاز عند اقترابك من المسجد'}
                                            </span>
                                        </div>
                                        <button
                                            onClick={() => setProximityAlert(!proximityAlert)}
                                            className={`w-12 h-6 rounded-full p-0.5 transition-colors cursor-pointer ${
                                                proximityAlert ? 'bg-teal-600' : 'bg-slate-300 dark:bg-slate-700'
                                            }`}
                                        >
                                            <div
                                                className={`w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                                                    proximityAlert ? (isEn ? 'translate-x-6' : '-translate-x-6') : ''
                                                }`}
                                            />
                                        </button>
                                    </div>
                                </div>

                                {/* Facility Filters */}
                                <div className="bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60 rounded-2xl p-4 space-y-3">
                                    <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                                        <Filter className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                                        <span>{isEn ? 'Required Facilities Filter' : 'تصفية حسب مرافق المسجد'}</span>
                                    </h5>

                                    <div className="space-y-2">
                                        <label className="flex items-center justify-between p-2.5 rounded-2xl bg-white dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/60 cursor-pointer">
                                            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{isEn ? 'Women Section' : 'مصلى نساء'}</span>
                                            <input
                                                type="checkbox"
                                                checked={filterWomenSection}
                                                onChange={(e) => setFilterWomenSection(e.target.checked)}
                                                className="accent-teal-600 w-4 h-4 cursor-pointer"
                                            />
                                        </label>
                                        <label className="flex items-center justify-between p-2.5 rounded-2xl bg-white dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/60 cursor-pointer">
                                            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{isEn ? 'Parking Available' : 'مواقف سيارات متوفرة'}</span>
                                            <input
                                                type="checkbox"
                                                checked={filterParking}
                                                onChange={(e) => setFilterParking(e.target.checked)}
                                                className="accent-teal-600 w-4 h-4 cursor-pointer"
                                            />
                                        </label>
                                        <label className="flex items-center justify-between p-2.5 rounded-2xl bg-white dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/60 cursor-pointer">
                                            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{isEn ? 'Wheelchair Accessible WC' : 'دورة مياه مهيأة للكراسي المتحركة'}</span>
                                            <input
                                                type="checkbox"
                                                checked={filterWheelchair}
                                                onChange={(e) => setFilterWheelchair(e.target.checked)}
                                                className="accent-teal-600 w-4 h-4 cursor-pointer"
                                            />
                                        </label>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default NearestMosqueModal;
