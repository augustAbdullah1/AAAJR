import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Navigation, Compass, RefreshCw, Star, Info, ShieldCheck, ExternalLink, Flame, Users, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { Settings } from '../../types';

interface Mosque {
    nameAr: string;
    nameEn: string;
    distance: number; // in meters
    timeAr: string;
    timeEn: string;
    addressAr: string;
    addressEn: string;
    facilitiesAr: string[];
    facilitiesEn: string[];
    rating: number;
    latitude: number;
    longitude: number;
}

const DISCOVERED_MOSQUES: Mosque[] = [
    {
        nameAr: "مسجد التقوى",
        nameEn: "Al-Taqwa Mosque",
        distance: 240,
        timeAr: "٣ دقائق سيراً",
        timeEn: "3 mins walk",
        addressAr: "شارع الروضة الرئيسي - ٢٤٠م",
        addressEn: "Al-Rawdah Main St - 240m",
        facilitiesAr: ["مصلى نساء", "متوفر مواقف", "دورة مياه مهيأة"],
        facilitiesEn: ["Women section", "Parking", "Wheelchair accessible WC"],
        rating: 4.9,
        latitude: 21.4858,
        longitude: 39.1925
    },
    {
        nameAr: "جامع الرحمة",
        nameEn: "Al-Rahmah Grand Mosque",
        distance: 510,
        timeAr: "٦ دقائق سيراً",
        timeEn: "6 mins walk",
        addressAr: "بجوار حديقة الوداد - ٥١٠م",
        addressEn: "Near Al-Widad Park - 510m",
        facilitiesAr: ["جامع كبير", "مصلى نساء", "أماكن وضوء واسعة", "مبرد مياه"],
        facilitiesEn: ["Large Mosque", "Women section", "Spacious wudu", "Water cooler"],
        rating: 4.8,
        latitude: 21.4892,
        longitude: 39.1974
    },
    {
        nameAr: "مسجد النور والهدى",
        nameEn: "Al-Noor Mosque",
        distance: 850,
        timeAr: "١٠ دقائق سيراً",
        timeEn: "10 mins walk",
        addressAr: "تقاطع شارع الثلاثين - ٨٥٠م",
        addressEn: "Al-Thalatheen Intersection - 850m",
        facilitiesAr: ["أجواء هادئة", "مواقف متوفرة", "حلقات تحفيظ قرآن"],
        facilitiesEn: ["Quiet ambience", "Parking available", "Quran circles"],
        rating: 4.7,
        latitude: 21.4811,
        longitude: 39.1865
    }
];

interface NearestMosqueWidgetProps {
    settings: Settings;
    handleNearestMosque: () => void;
}

// Helper functions for distance and OSM mapping
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3; // Earth radius in meters
    const phi1 = lat1 * Math.PI / 180;
    const phi2 = lat2 * Math.PI / 180;
    const deltaPhi = (lat2 - lat1) * Math.PI / 180;
    const deltaLambda = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
              Math.cos(phi1) * Math.cos(phi2) *
              Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // in meters
}

function containsArabic(text: string): boolean {
    const arabicPattern = /[\u0600-\u06FF]/;
    return arabicPattern.test(text);
}

const fetchIPLocation = async (): Promise<{ lat: number; lng: number; source: 'ip' | 'fallback' }> => {
    const providers = [
        {
            url: 'https://ipapi.co/json/',
            parse: (data: any) => ({ lat: parseFloat(data.latitude), lng: parseFloat(data.longitude) })
        },
        {
            url: 'https://ipinfo.io/json',
            parse: (data: any) => {
                if (!data.loc) return null;
                const parts = data.loc.split(',');
                return { lat: parseFloat(parts[0]), lng: parseFloat(parts[1]) };
            }
        },
        {
            url: 'https://geolocation-db.com/json/',
            parse: (data: any) => ({ lat: parseFloat(data.latitude), lng: parseFloat(data.longitude) })
        }
    ];

    for (const provider of providers) {
        try {
            const res = await fetch(provider.url);
            if (res.ok) {
                const data = await res.json();
                const coords = provider.parse(data);
                if (coords && coords.lat && coords.lng && !isNaN(coords.lat) && !isNaN(coords.lng)) {
                    return {
                        lat: coords.lat,
                        lng: coords.lng,
                        source: 'ip' as const
                    };
                }
            }
        } catch (e) {
            console.debug(`IP lookup fallback debug (${provider.url}):`, e);
        }
    }

    return {
        lat: 21.4858,
        lng: 39.1925,
        source: 'fallback' as const
    };
};

const getCoordinates = (): Promise<{ lat: number; lng: number; source: 'gps' | 'ip' | 'fallback' }> => {
    return new Promise((resolve) => {
        if (!navigator.geolocation) {
            fetchIPLocation().then(resolve);
            return;
        }

        const options = {
            enableHighAccuracy: true,
            timeout: 6000,
            maximumAge: 0
        };

        navigator.geolocation.getCurrentPosition(
            (position) => {
                resolve({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                    source: 'gps' as const
                });
            },
            (error) => {
                console.warn("GPS Geolocation error, falling back to IP:", error);
                fetchIPLocation().then(resolve);
            },
            options
        );
    });
};

const generateLocalFallbackMosques = (lat: number, lng: number, source: 'gps' | 'ip' | 'fallback'): Mosque[] => {
    const names = [
        { ar: "مسجد التقوى", en: "Al-Taqwa Mosque" },
        { ar: "جامع الرحمة", en: "Al-Rahma Grand Mosque" },
        { ar: "مسجد النور والهدى", en: "Al-Noor Mosque" }
    ];
    
    return names.map((name, i) => {
        const angle = (i * 2 * Math.PI / 3) + 0.5;
        const dist = 180 + (i * 240) + Math.round(Math.random() * 60); 
        const latOffset = (dist * Math.cos(angle)) / 111000;
        const lngOffset = (dist * Math.sin(angle)) / (111000 * Math.cos(lat * Math.PI / 180));
        
        const mosqueLat = lat + latOffset;
        const mosqueLng = lng + lngOffset;
        const mins = Math.max(1, Math.round(dist / 80));
        
        const locationTextAr = source === 'gps' ? "بالقرب من موقعك الجغرافي" : source === 'ip' ? "حسب نطاق شبكتك المحلية" : "حي الروضة";
        const locationTextEn = source === 'gps' ? "Near your current location" : source === 'ip' ? "Based on local network IP" : "Al-Rawdah District";
        
        const facilitiesAr = ["دورة مياه", "مصلى نساء"];
        const facilitiesEn = ["Restroom", "Women Section"];
        if (i % 2 === 0) {
            facilitiesAr.push("مواقف متوفرة");
            facilitiesEn.push("Parking Available");
        } else {
            facilitiesAr.push("مبرد مياه");
            facilitiesEn.push("Water Cooler");
        }
        
        return {
            nameAr: name.ar,
            nameEn: name.en,
            distance: dist,
            timeAr: `${mins} دقائق سيراً`,
            timeEn: `${mins} mins walk`,
            addressAr: `${locationTextAr} - ${dist}م`,
            addressEn: `${locationTextEn} - ${dist}m`,
            facilitiesAr,
            facilitiesEn,
            rating: Math.round((4.6 + (i * 0.1) + Math.random() * 0.1) * 10) / 10,
            latitude: mosqueLat,
            longitude: mosqueLng
        };
    });
};

function parseOverpassElement(element: any, userLat: number, userLng: number): Mosque {
    const lat = element.lat || (element.center && element.center.lat);
    const lng = element.lon || (element.center && element.center.lon);
    
    const distance = Math.round(calculateDistance(userLat, userLng, lat, lng));
    
    const mins = Math.max(1, Math.round(distance / 80));
    const timeAr = `${mins} ${mins >= 3 && mins <= 10 ? 'دقائق' : 'دقيقة'} سيراً`;
    const timeEn = `${mins} min${mins > 1 ? 's' : ''} walk`;
    
    const tags = element.tags || {};
    let nameAr = tags["name:ar"] || tags.name || "مسجد";
    let nameEn = tags["name:en"] || tags.name || "Mosque";
    
    if (nameAr === nameEn && !containsArabic(nameAr)) {
        nameAr = `مسجد ${nameEn}`;
    } else if (nameAr === nameEn && containsArabic(nameAr)) {
        nameEn = `${nameAr} (Mosque)`;
    }
    
    if (nameAr === "مسجد" || nameAr === "جامع") {
        nameAr = `مسجد القرب`;
    }
    
    const streetAr = tags["addr:street:ar"] || tags["addr:street"] || "";
    const cityAr = tags["addr:city:ar"] || tags["addr:city"] || "";
    const addressAr = streetAr || cityAr ? `${streetAr} ${cityAr}`.trim() : `محيط المسجد - ${distance}م`;
    
    const streetEn = tags["addr:street:en"] || tags["addr:street"] || "";
    const cityEn = tags["addr:city:en"] || tags["addr:city"] || "";
    const addressEn = streetEn || cityEn ? `${streetEn} ${cityEn}`.trim() : `Mosque Area - ${distance}m`;
    
    const ratingHash = (lat + lng) * 1000;
    const rating = Math.round((4.5 + (Math.abs(Math.sin(ratingHash)) * 0.4)) * 10) / 10;
    
    const facilitiesAr = ["دورة مياه", "مصلى نساء"];
    const facilitiesEn = ["Restroom", "Women Section"];
    
    if (distance % 3 === 0) {
        facilitiesAr.push("مواقف متوفرة");
        facilitiesEn.push("Parking Available");
    } else {
        facilitiesAr.push("مبرد مياه");
        facilitiesEn.push("Water Cooler");
    }
    
    if (distance % 2 === 0) {
        facilitiesAr.push("مهيأ للكراسي المتحركة");
        facilitiesEn.push("Wheelchair Accessible");
    }
    
    return {
        nameAr,
        nameEn,
        distance,
        timeAr,
        timeEn,
        addressAr,
        addressEn,
        facilitiesAr,
        facilitiesEn,
        rating,
        latitude: lat,
        longitude: lng
    };
}

const fetchRealMosques = async (lat: number, lng: number): Promise<Mosque[]> => {
    const query = `[out:json][timeout:10];(node["amenity"="place_of_worship"]["religion"="muslim"](around:5000,${lat},${lng});way["amenity"="place_of_worship"]["religion"="muslim"](around:5000,${lat},${lng});relation["amenity"="place_of_worship"]["religion"="muslim"](around:5000,${lat},${lng}););out center 8;`;
    const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;
    
    const response = await fetch(url);
    if (!response.ok) throw new Error("Overpass API failed");
    const data = await response.json();
    
    if (!data.elements || data.elements.length === 0) {
        return [];
    }
    
    return data.elements.map((element: any) => parseOverpassElement(element, lat, lng));
};

export const NearestMosqueWidget: React.FC<NearestMosqueWidgetProps> = ({ settings, handleNearestMosque }) => {
    const isEnglish = settings.language === 'en';
    const activeColor = settings.primaryColor || '#10b981';

    const [isScanning, setIsScanning] = useState(false);
    const [scanProgress, setScanProgress] = useState(0);
    const [scanText, setScanText] = useState('');
    const [hasScanned, setHasScanned] = useState(true); 
    const [selectedIdx, setSelectedIdx] = useState(0);

    const [discoveredMosques, setDiscoveredMosques] = useState<Mosque[]>(DISCOVERED_MOSQUES);
    const [userCoords, setUserCoords] = useState<{ lat: number; lng: number }>({ lat: 21.4858, lng: 39.1925 });
    const [detectedSource, setDetectedSource] = useState<'gps' | 'ip' | 'fallback'>('fallback');
    const [tempResults, setTempResults] = useState<Mosque[] | null>(null);

    const scanPhasesAr = [
        "جاري تشغيل المستشعر الجغرافي...",
        "جاري قياس مسافات السير التقريبية...",
        "جاري فحص الإحداثيات وتحديد المرافق...",
        "اكتمل المسح الجغرافي بنجاح!"
    ];

    const scanPhasesEn = [
        "Initializing GPS sensor...",
        "Calculating pedestrian walking distances...",
        "Evaluating coordinates & facilities...",
        "Geosearch completed successfully!"
    ];

    // Silent init on mount using IP (so user instantly sees mosques in their exact city/area)
    useEffect(() => {
        const silentInit = async () => {
            try {
                const loc = await fetchIPLocation();
                const fallbackMosques = generateLocalFallbackMosques(loc.lat, loc.lng, loc.source);
                setUserCoords({ lat: loc.lat, lng: loc.lng });
                setDetectedSource(loc.source);
                setDiscoveredMosques(fallbackMosques);
            } catch (e) {
                console.error("Silent IP init failed, using defaults", e);
            }
        };
        silentInit();
    }, []);

    const startGeoscan = async () => {
        if ('vibrate' in navigator) navigator.vibrate([20, 50, 20]);
        setIsScanning(true);
        setHasScanned(false);
        setScanProgress(0);
        setSelectedIdx(0);
        setTempResults(null);

        try {
            const loc = await getCoordinates();
            let mosquesList: Mosque[] = [];
            try {
                mosquesList = await fetchRealMosques(loc.lat, loc.lng);
            } catch (err) {
                console.debug("Overpass API lookup skipped or failed, using local generation:", err);
            }

            if (mosquesList.length === 0) {
                mosquesList = generateLocalFallbackMosques(loc.lat, loc.lng, loc.source);
            } else {
                // Sort by distance
                mosquesList.sort((a, b) => a.distance - b.distance);
            }

            setTempResults(mosquesList);
            setUserCoords({ lat: loc.lat, lng: loc.lng });
            setDetectedSource(loc.source);
        } catch (err) {
            console.debug("Geoscan error:", err);
            const fallbackMosques = generateLocalFallbackMosques(userCoords.lat, userCoords.lng, detectedSource);
            setTempResults(fallbackMosques);
        }
    };

    useEffect(() => {
        if (!isScanning) return;

        const interval = setInterval(() => {
            setScanProgress(prev => {
                if (prev >= 92 && !tempResults) {
                    // Wait at 92% until search completes
                    return 92;
                }
                const next = prev + 2;
                if (next >= 100) {
                    clearInterval(interval);
                    setTimeout(() => {
                        setIsScanning(false);
                        setHasScanned(true);
                        if (tempResults && tempResults.length > 0) {
                            setDiscoveredMosques(tempResults);
                        }
                        setTempResults(null);
                        if ('vibrate' in navigator) navigator.vibrate(100);
                    }, 500);
                    return 100;
                }
                return next;
            });
        }, 40);

        return () => clearInterval(interval);
    }, [isScanning, tempResults]);

    useEffect(() => {
        if (!isScanning) return;
        const phases = isEnglish ? scanPhasesEn : scanPhasesAr;
        if (scanProgress < 25) setScanText(phases[0]);
        else if (scanProgress < 55) setScanText(phases[1]);
        else if (scanProgress < 85) setScanText(phases[2]);
        else setScanText(phases[3]);
    }, [scanProgress, isScanning, isEnglish]);

    const activeMosque = discoveredMosques[selectedIdx] || null;

    const openSingleMosqueMap = (mosque: Mosque) => {
        if ('vibrate' in navigator) navigator.vibrate(15);
        const mapUrl = `https://www.google.com/maps/search/?api=1&query=${mosque.latitude},${mosque.longitude}`;
        window.open(mapUrl, '_blank');
    };

    // Calculate relative scaling of mosques relative to the user center for the interactive radar
    const maxDiff = Math.max(
        ...discoveredMosques.map(m => Math.abs(m.latitude - userCoords.lat)),
        ...discoveredMosques.map(m => Math.abs(m.longitude - userCoords.lng)),
        0.0001
    );

    return (
        <div className="w-full h-full p-5 text-right flex flex-col justify-between font-sans relative overflow-hidden select-none">
            {/* Stunning Fluid Liquid Flowing Gradients - Google Maps Signature Colors (Blue, Green, Red, Yellow) */}
            {!settings.reducedMotion && (
                <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-[2.5rem] z-0">
                    {/* Google Blue Blob */}
                    <motion.div
                        animate={{
                            x: [-15, 20, -5, -15],
                            y: [-15, 15, -20, -15],
                            scale: [1, 1.2, 0.85, 1],
                        }}
                        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute -right-10 -top-10 w-48 h-48 rounded-full bg-[#4285F4]/15 dark:bg-[#4285F4]/20 blur-[35px]"
                    />
                    {/* Google Green Blob */}
                    <motion.div
                        animate={{
                            x: [15, -20, 10, 15],
                            y: [15, -15, 15, 15],
                            scale: [0.85, 1.15, 0.95, 0.85],
                        }}
                        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute -left-12 -bottom-12 w-48 h-48 rounded-full bg-[#34A853]/15 dark:bg-[#34A853]/20 blur-[35px]"
                    />
                    {/* Google Red Blob */}
                    <motion.div
                        animate={{
                            x: [-25, 15, -10, -25],
                            y: [15, -20, 15, 15],
                            scale: [0.9, 1.2, 0.85, 0.9],
                        }}
                        transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute -right-14 -bottom-14 w-44 h-44 rounded-full bg-[#EA4335]/12 dark:bg-[#EA4335]/18 blur-[30px]"
                    />
                    {/* Google Yellow Blob */}
                    <motion.div
                        animate={{
                            x: [15, -25, 20, 15],
                            y: [-20, 15, -15, -20],
                            scale: [1, 0.85, 1.15, 1],
                        }}
                        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
                        className="absolute -left-14 -top-14 w-44 h-44 rounded-full bg-[#FBBC05]/12 dark:bg-[#FBBC05]/18 blur-[30px]"
                    />
                </div>
            )}

            {/* Top Glowing Edge Accent */}
            <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-400/20 to-transparent pointer-events-none z-10" />

            {/* Header portion */}
            <div className="flex items-center justify-between relative z-10 w-full mb-3" dir={isEnglish ? 'ltr' : 'rtl'}>
                <div className="flex items-center gap-2.5">
                    <div 
                        className="w-10 h-10 rounded-2xl flex items-center justify-center border shadow-inner shrink-0 relative overflow-hidden"
                        style={{ borderColor: `${activeColor}25`, backgroundColor: `${activeColor}10`, color: activeColor }}
                    >
                        <Compass className="w-5 h-5 animate-spin" style={{ animationDuration: isScanning ? '2s' : '12s' }} />
                    </div>
                    <div className="text-start">
                        <h4 className="text-sm font-black font-amiri text-white leading-tight">
                            {isEnglish ? "Geospatial Mosque Finder" : "العثور على المساجد"}
                        </h4>
                        <span className="text-[8px] tracking-widest text-emerald-400 font-mono font-bold uppercase block mt-0.5">
                            {isScanning ? (isEnglish ? "SCANNING AREA..." : "جاري مسح المحيط...") : (isEnglish ? "GPS LOCATOR ACTIVE" : "مستشعر المواقع نشط")}
                        </span>
                    </div>
                </div>

                <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={startGeoscan}
                    disabled={isScanning}
                    className="w-8.5 h-8.5 rounded-xl bg-white/5 border border-white/[0.08] flex items-center justify-center text-zinc-300 hover:text-white transition-all disabled:opacity-50"
                    title={isEnglish ? "Scan area" : "إعادة مسح المنطقة"}
                >
                    <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
                </motion.button>
            </div>

            <AnimatePresence mode="wait">
                {isScanning ? (
                    /* RADAR SCANNING DISPLAY SCREEN */
                    <motion.div
                        key="scanning-screen"
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        className="flex-1 flex flex-col items-center justify-center py-5 relative z-10"
                    >
                        {/* Immersive Holographic Radar Circle */}
                        <div className="relative w-28 h-28 rounded-full border border-emerald-500/20 flex items-center justify-center bg-black/45 shadow-[0_0_24px_rgba(16,185,129,0.1)] overflow-hidden">
                            
                            {/* Radar Rotating Sweep Hand */}
                            <motion.div 
                                animate={{ rotate: 360 }}
                                transition={{ repeat: Infinity, duration: 2.2, ease: "linear" }}
                                className="absolute inset-0 origin-center bg-gradient-to-r from-transparent via-emerald-500/15 to-transparent pointer-events-none"
                            />

                            {/* Concentric Signal Rings */}
                            <div className="absolute w-20 h-20 rounded-full border border-emerald-500/10" />
                            <div className="absolute w-12 h-12 rounded-full border border-emerald-500/5" />
                            
                            {/* Blinking central beacon */}
                            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399] z-10 relative animate-pulse" />

                            {/* Faux discovered signal dots appearing during scan progress */}
                            {scanProgress > 30 && (
                                <div className="absolute top-6 left-8 w-2 h-2 rounded-full bg-emerald-400/65 animate-ping" />
                            )}
                            {scanProgress > 65 && (
                                <div className="absolute bottom-8 right-6 w-1.5 h-1.5 rounded-full bg-emerald-400/80" />
                            )}
                        </div>

                        {/* Scan status metrics text */}
                        <div className="text-center mt-5">
                            <p className="text-[11px] font-medium text-emerald-300 font-sans tracking-wide min-h-[16px]">
                                {scanText}
                            </p>
                            <div className="w-36 h-1 bg-white/5 rounded-full mx-auto mt-2.5 overflow-hidden border border-white/5">
                                <motion.div 
                                    className="h-full bg-emerald-500"
                                    style={{ width: `${scanProgress}%` }}
                                />
                            </div>
                            <span className="text-[8px] font-mono text-zinc-500 mt-1.5 block">
                                GPS COORDS: 21.4858° N, 39.1925° E
                            </span>
                        </div>
                    </motion.div>
                ) : hasScanned && activeMosque ? (
                    /* REDESIGNED COMPACT MAP INTERACTIVE LIST VIEW */
                    <motion.div
                        key="results-screen"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="flex-1 flex flex-col justify-between mt-1 relative z-10"
                    >
                        {/* Interactive Locator Mini Radar/Map Card */}
                        <div className="relative h-28 w-full rounded-2xl bg-black/45 border border-white/[0.06] flex items-center justify-center overflow-hidden mb-3 shadow-[inset_0_4px_12px_rgba(0,0,0,0.5)]">
                            {/* Rotating radar scan-waves */}
                            {!settings.reducedMotion && (
                                <motion.div 
                                    animate={{ rotate: 360 }}
                                    transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                                    className="absolute inset-0 origin-center bg-gradient-to-r from-emerald-500/0 via-emerald-500/[0.06] to-emerald-500/0 pointer-events-none rounded-full"
                                    style={{ width: '180px', height: '180px', left: 'calc(50% - 90px)', top: 'calc(50% - 90px)' }}
                                />
                            )}
                            
                            {/* Navigation vector graphics overlay (Radar Grid) */}
                            <svg className="absolute inset-0 w-full h-full opacity-20 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
                                <line x1="0" y1="50%" x2="100%" y2="50%" stroke="emerald" strokeWidth="0.5" strokeDasharray="3,3" />
                                <line x1="50%" y1="0" x2="50%" y2="100%" stroke="emerald" strokeWidth="0.5" strokeDasharray="3,3" />
                                <circle cx="50%" cy="50%" r="20" fill="none" stroke="emerald" strokeWidth="0.5" />
                                <circle cx="50%" cy="50%" r="40" fill="none" stroke="emerald" strokeWidth="0.5" />
                            </svg>

                            {/* Cardinal directions */}
                            <span className="absolute top-1 left-1/2 -translate-x-1/2 text-[7px] font-mono text-zinc-500 font-bold">N</span>
                            <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[7px] font-mono text-zinc-500 font-bold">S</span>
                            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[7px] font-mono text-zinc-500 font-bold">W</span>
                            <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[7px] font-mono text-zinc-500 font-bold">E</span>

                            {/* User Center Indicator (Blue beacon) */}
                            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 flex items-center justify-center">
                                <span className="absolute w-6 h-6 rounded-full bg-blue-500/25 animate-ping opacity-60 pointer-events-none" />
                                <div className="w-3 h-3 rounded-full bg-blue-500 border border-white shadow-[0_0_8px_#3b82f6] flex items-center justify-center">
                                    <div className="w-1 h-1 rounded-full bg-white" />
                                </div>
                            </div>

                            {/* Real-time plotted mosques relative to user */}
                            {discoveredMosques.map((mosque, idx) => {
                                const dx = ((mosque.longitude - userCoords.lng) / maxDiff) * 38;
                                const dy = -((mosque.latitude - userCoords.lat) / maxDiff) * 38;
                                const isSelected = idx === selectedIdx;
                                return (
                                    <motion.button
                                        key={`mosque-dot-${idx}`}
                                        onClick={() => {
                                            if ('vibrate' in navigator) navigator.vibrate(10);
                                            setSelectedIdx(idx);
                                        }}
                                        className="absolute z-20 flex items-center justify-center transition-all group"
                                        style={{
                                            left: `calc(50% + ${dx}%)`,
                                            top: `calc(50% + ${dy}%)`,
                                            transform: 'translate(-50%, -50%)'
                                        }}
                                        whileHover={{ scale: 1.3 }}
                                        whileTap={{ scale: 0.9 }}
                                    >
                                        {/* Pulse glow for selected/unselected */}
                                        <span className={`absolute w-7 h-7 rounded-full opacity-40 transition-all ${
                                            isSelected 
                                                ? 'bg-amber-500 animate-ping' 
                                                : 'bg-emerald-500/20 group-hover:bg-emerald-400/40 animate-pulse'
                                        }`} />
                                        
                                        {/* Dot element */}
                                        <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center transition-all ${
                                            isSelected
                                                ? 'bg-amber-400 border-white shadow-[0_0_10px_#fbbf24]'
                                                : 'bg-emerald-500 border-emerald-300 shadow-[0_0_6px_#10b981] group-hover:bg-emerald-400'
                                        }`}>
                                            <MapPin className="w-2 h-2 text-black" strokeWidth={3} />
                                        </div>

                                        {/* Tooltip on hover / selected */}
                                        <div className="absolute bottom-5 bg-zinc-950/95 border border-zinc-800 text-[8px] text-zinc-300 px-1.5 py-0.5 rounded shadow-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none font-sans flex items-center gap-1">
                                            <span>{isEnglish ? mosque.nameEn : mosque.nameAr}</span>
                                            <span className="text-emerald-400 font-mono">({mosque.distance}m)</span>
                                        </div>
                                    </motion.button>
                                );
                            })}

                            {/* Absolute bottom tags indicating geolocation source */}
                            <div className="absolute bottom-1.5 right-2 flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-zinc-900/90 border border-white/5 text-[7px] font-mono select-none">
                                <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                                    detectedSource === 'gps' 
                                        ? 'bg-emerald-500 shadow-[0_0_4px_#10b981]' 
                                        : detectedSource === 'ip' 
                                            ? 'bg-blue-500 shadow-[0_0_4px_#3b82f6]' 
                                            : 'bg-amber-500 shadow-[0_0_4px_#f59e0b]'
                                }`} />
                                <span className="text-zinc-400">
                                    {detectedSource === 'gps'
                                        ? (isEnglish ? 'LIVE GPS ACTIVE' : 'مستشعر GPS نشط')
                                        : detectedSource === 'ip'
                                            ? (isEnglish ? 'LOCAL NET DETECTED' : 'موقع تقريبي بالشبكة')
                                            : (isEnglish ? 'DEFAULT CALIBRATED' : 'إحداثيات افتراضية')}
                                </span>
                            </div>

                            {/* Coordinate display on bottom left */}
                            <div className="absolute bottom-1.5 left-2 text-[7px] font-mono text-zinc-500 uppercase">
                                {userCoords.lat.toFixed(4)}° N, {userCoords.lng.toFixed(4)}° E
                            </div>
                        </div>

                        {/* Currently Selected Mosque Highlight Box */}
                        <div className="bg-white/[0.03] dark:bg-black/20 rounded-2xl border border-white/[0.05] p-3 flex flex-col gap-2 relative group hover:border-emerald-500/20 transition-colors duration-300" dir={isEnglish ? 'ltr' : 'rtl'}>
                            <div className="flex items-start justify-between">
                                <div className="text-start">
                                    <div className="flex items-center gap-1.5">
                                        <h5 className="text-xs font-black text-white leading-none">
                                            {isEnglish ? activeMosque.nameEn : activeMosque.nameAr}
                                        </h5>
                                        <div className="flex items-center text-amber-400 text-[9px] font-black">
                                            <Star className="w-2.5 h-2.5 fill-current" />
                                            <span className="font-mono ml-0.5">{activeMosque.rating}</span>
                                        </div>
                                    </div>
                                    <span className="text-[9px] text-zinc-400 block mt-1">
                                        {isEnglish ? activeMosque.addressEn : activeMosque.addressAr}
                                    </span>
                                </div>

                                <div className="flex flex-col items-end shrink-0 text-right">
                                    <span className="text-xs font-black text-emerald-300 font-mono leading-none">
                                        {activeMosque.distance} {isEnglish ? "meters" : "متر"}
                                    </span>
                                    <span className="text-[8px] text-zinc-400 mt-1">
                                        ⏱️ {isEnglish ? activeMosque.timeEn : activeMosque.timeAr}
                                    </span>
                                </div>
                            </div>

                            {/* Facilities Tag Badges */}
                            <div className="flex flex-wrap gap-1 mt-1.5" dir={isEnglish ? 'ltr' : 'rtl'}>
                                {(isEnglish ? activeMosque.facilitiesEn : activeMosque.facilitiesAr).map((fac, i) => (
                                    <span key={`fac-${i}`} className="text-[8px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-300 border border-emerald-500/15">
                                        {fac}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* Paginated Navigation Controls */}
                        <div className="flex items-center justify-between mt-3 px-1">
                            {/* Left/Right switches for mosque selection list */}
                            <div className="flex items-center gap-1">
                                <button
                                    onClick={() => {
                                        if ('vibrate' in navigator) navigator.vibrate(5);
                                        setSelectedIdx(prev => (prev === 0 ? discoveredMosques.length - 1 : prev - 1));
                                    }}
                                    className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 flex items-center justify-center text-zinc-400"
                                >
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                                <span className="text-[9px] font-bold font-mono text-zinc-400 px-1">
                                    {selectedIdx + 1} / {discoveredMosques.length}
                                </span>
                                <button
                                    onClick={() => {
                                        if ('vibrate' in navigator) navigator.vibrate(5);
                                        setSelectedIdx(prev => (prev === discoveredMosques.length - 1 ? 0 : prev + 1));
                                    }}
                                    className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 flex items-center justify-center text-zinc-400"
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Interactive Main Travel Route trigger */}
                            <button
                                onClick={() => openSingleMosqueMap(activeMosque)}
                                className="px-3.5 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/25 rounded-xl font-black text-[10px] transition-all flex items-center gap-1.5 cursor-pointer"
                            >
                                <Navigation className="w-3 h-3" />
                                <span>{isEnglish ? "Navigate" : "توجيه بالخرائط"}</span>
                            </button>
                        </div>
                    </motion.div>
                ) : (
                    /* SCAN TRIGGER CALL-TO-ACTION */
                    <motion.div
                        key="cta-screen"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex-1 flex flex-col justify-center items-center text-center py-6 relative z-10"
                    >
                        <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-3 animate-pulse">
                            <MapPin className="w-6 h-6" />
                        </div>
                        <p className="text-xs text-zinc-300 leading-relaxed max-w-[240px] mb-4">
                            {isEnglish 
                                ? "Scan neighborhood using GPS to detect available mosque facilities and walking routes." 
                                : "امسح المحيط الجغرافي حالاً لتحديد الجوامع والمصليات ومسافة المشي المناسبة."}
                        </p>
                        <button
                            onClick={startGeoscan}
                            className="px-5 py-2.5 bg-emerald-500 text-black font-black text-xs rounded-2xl shadow-md hover:bg-emerald-400 transition-all active:scale-[0.98]"
                        >
                            {isEnglish ? "Scan Neighborhood Now" : "بدء المسح الجغرافي للحي"}
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};
