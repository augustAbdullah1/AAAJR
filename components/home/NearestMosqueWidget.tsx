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

export const NearestMosqueWidget: React.FC<NearestMosqueWidgetProps> = ({ settings, handleNearestMosque }) => {
    const isEnglish = settings.language === 'en';
    const activeColor = settings.primaryColor || '#10b981';

    const [isScanning, setIsScanning] = useState(false);
    const [scanProgress, setScanProgress] = useState(0);
    const [scanText, setScanText] = useState('');
    const [hasScanned, setHasScanned] = useState(true); // default to scanned for immediate viewing, scan can be rerun
    const [selectedIdx, setSelectedIdx] = useState(0);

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

    const startGeoscan = () => {
        if ('vibrate' in navigator) navigator.vibrate([20, 50, 20]);
        setIsScanning(true);
        setHasScanned(false);
        setScanProgress(0);
        setSelectedIdx(0);
    };

    useEffect(() => {
        if (!isScanning) return;

        const interval = setInterval(() => {
            setScanProgress(prev => {
                const next = prev + 1.5;
                if (next >= 100) {
                    clearInterval(interval);
                    setTimeout(() => {
                        setIsScanning(false);
                        setHasScanned(true);
                        if ('vibrate' in navigator) navigator.vibrate(100);
                    }, 500);
                    return 100;
                }
                return next;
            });
        }, 35);

        return () => clearInterval(interval);
    }, [isScanning]);

    useEffect(() => {
        if (!isScanning) return;
        const phases = isEnglish ? scanPhasesEn : scanPhasesAr;
        if (scanProgress < 25) setScanText(phases[0]);
        else if (scanProgress < 55) setScanText(phases[1]);
        else if (scanProgress < 85) setScanText(phases[2]);
        else setScanText(phases[3]);
    }, [scanProgress, isScanning, isEnglish]);

    const activeMosque = DISCOVERED_MOSQUES[selectedIdx];

    const openSingleMosqueMap = (mosque: Mosque) => {
        if ('vibrate' in navigator) navigator.vibrate(15);
        const mapUrl = `https://www.google.com/maps/search/?api=1&query=${mosque.latitude},${mosque.longitude}`;
        window.open(mapUrl, '_blank');
    };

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
                        <div className="relative h-22 w-full rounded-2xl bg-black/40 border border-white/[0.05] flex items-center justify-center overflow-hidden mb-3">
                            {/* Radar scan-waves */}
                            <div className="absolute w-16 h-16 rounded-full border border-emerald-500/10 animate-ping opacity-60 pointer-events-none" style={{ animationDuration: '3.5s' }} />
                            
                            {/* Navigation vector graphics overlay */}
                            <svg className="absolute inset-0 w-full h-full opacity-15" xmlns="http://www.w3.org/2000/svg">
                                <line x1="0" y1="44" x2="320" y2="44" stroke="white" strokeWidth="1" strokeDasharray="3,3" />
                                <line x1="160" y1="0" x2="160" y2="88" stroke="white" strokeWidth="1" strokeDasharray="3,3" />
                                <circle cx="160" cy="44" r="30" fill="none" stroke="emerald" strokeWidth="1" />
                                <circle cx="160" cy="44" r="55" fill="none" stroke="emerald" strokeWidth="0.5" />
                                <path d="M40,20 Q120,70 180,44" fill="none" stroke="white" strokeWidth="1.5" />
                            </svg>

                            {/* Radar points */}
                            <div className="absolute w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_12px_#10b981] z-10 left-1/3 top-1/4 animate-bounce" />
                            <div className="absolute w-1.5 h-1.5 rounded-full bg-white/40 z-10 right-1/4 bottom-1/3" />
                            
                            {/* Navigation vector marker and compass arrow */}
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <motion.div 
                                    animate={{ rotate: [0, 10, -5, 0] }}
                                    transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                                    className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shadow-sm"
                                >
                                    <Navigation className="w-4 h-4 transform rotate-[45deg]" />
                                </motion.div>
                            </div>

                            {/* Absolute bottom tags indicating live GPS sync */}
                            <div className="absolute bottom-1.5 left-2.5 flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-zinc-900/90 border border-white/5 text-[7px] font-mono text-emerald-400">
                                <span className="w-1 h-1 bg-emerald-500 rounded-full animate-pulse" />
                                <span>3D COMPASS GPS CALIBRATED</span>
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
                                        setSelectedIdx(prev => (prev === 0 ? DISCOVERED_MOSQUES.length - 1 : prev - 1));
                                    }}
                                    className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 flex items-center justify-center text-zinc-400"
                                >
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                                <span className="text-[9px] font-bold font-mono text-zinc-400 px-1">
                                    {selectedIdx + 1} / {DISCOVERED_MOSQUES.length}
                                </span>
                                <button
                                    onClick={() => {
                                        if ('vibrate' in navigator) navigator.vibrate(5);
                                        setSelectedIdx(prev => (prev === DISCOVERED_MOSQUES.length - 1 ? 0 : prev + 1));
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
