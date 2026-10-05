
import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import Spinner from '../ui/Spinner';
import BackButton from '../ui/BackButton';

import { logActivity } from '../../services/activityService';
import { Profile } from '../../types';
import { useBackButton } from '../../hooks/useBackButton';
import { requestAppGeolocation } from '../../services/permissionsService';

// Coordinates of the Kaaba in Mecca
const KAABA_LAT = 21.4225;
const KAABA_LON = 39.8262;

// Helper to convert degrees to radians
const toRadians = (deg: number) => deg * (Math.PI / 180);
const toDegrees = (rad: number) => rad * (180 / Math.PI);

interface QiblaTabProps {
    onBack?: () => void;
    profile?: Profile;
    setProfile?: React.Dispatch<React.SetStateAction<Profile>>;
}

const QiblaTab: React.FC<QiblaTabProps> = ({ onBack, profile, setProfile }) => {
    const [qiblaDirection, setQiblaDirection] = useState<number | null>(null);
    const [deviceHeading, setDeviceHeading] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [permissionState, setPermissionState] = useState<'prompt' | 'granted' | 'denied'>('prompt');
    const [isLoading, setIsLoading] = useState(true);

    useBackButton('qibla-tab', true, () => {
        if (onBack) {
            onBack();
            return true;
        }
        return false;
    }, 10);

    const calculateQiblaDirection = useCallback((lat: number, lon: number) => {
        const latK = toRadians(KAABA_LAT);
        const lonK = toRadians(KAABA_LON);
        const latU = toRadians(lat);
        const lonU = toRadians(lon);
        const dLon = lonK - lonU;

        const y = Math.sin(dLon) * Math.cos(latK);
        const x = Math.cos(latU) * Math.sin(latK) - Math.sin(latU) * Math.cos(latK) * Math.cos(dLon);
        
        let bearing = toDegrees(Math.atan2(y, x));
        bearing = (bearing + 360) % 360;
        
        setQiblaDirection(bearing);
        setIsLoading(false);

        logActivity(profile, setProfile, {
            type: 'navigate',
            target: 'القبلة',
            detail: 'تم حساب اتجاه القبلة بنجاح'
        });
    }, [profile, setProfile]);
    
    const handleOrientation = (event: DeviceOrientationEvent) => {
        const heading = (event as any).webkitCompassHeading || event.alpha;
        if (heading !== null) {
            setDeviceHeading(360 - heading); 
        }
    };

    const requestPermissionsAndStart = async () => {
        setIsLoading(true);
        setError(null);

        const geoResult = await requestAppGeolocation();
        if (geoResult.success && geoResult.coords) {
            calculateQiblaDirection(geoResult.coords.latitude, geoResult.coords.longitude);
        } else {
            setError(geoResult.error || "يرجى تفعيل خدمة الموقع لحساب اتجاه القبلة.");
            setIsLoading(false);
        }
        
        const DO = window.DeviceOrientationEvent as any;
        if (typeof DO.requestPermission === 'function') {
            try {
                const permission = await DO.requestPermission();
                if (permission === 'granted') {
                    window.addEventListener('deviceorientation', handleOrientation);
                    setPermissionState('granted');
                } else {
                    setError("يرجى السماح بالوصول إلى الحساسات.");
                    setPermissionState('denied');
                }
            } catch (err) {
                 setError("حدث خطأ.");
                 setPermissionState('denied');
            }
        } else {
             window.addEventListener('deviceorientation', handleOrientation);
             setPermissionState('granted');
        }
    };
    
    useEffect(() => {
        return () => window.removeEventListener('deviceorientation', handleOrientation);
    }, []);

    const renderContent = () => {
        if (permissionState === 'prompt' || error) {
            return (
                <div className="flex flex-col items-center justify-center h-full text-center p-6">
                    <div className="w-24 h-24 bg-emerald-500/10 rounded-full flex items-center justify-center mb-6 animate-pulse">
                         <svg className="w-10 h-10 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                    </div>
                    <h2 className="text-2xl font-black text-[var(--card-text)] mb-2">تحديد اتجاه القبلة</h2>
                    <p className="text-[var(--card-text-muted)] mb-8 max-w-xs leading-relaxed">
                       نحتاج للوصول إلى موقعك الجغرافي وحساسات الاتجاه في هاتفك لضبط البوصلة بدقة.
                    </p>
                    <button 
                        onClick={requestPermissionsAndStart}
                        className="px-8 py-4 bg-white text-black rounded-3xl font-bold hover:scale-105 transition-transform"
                    >
                        ابدأ المعايرة
                    </button>
                    {error && <p className="text-red-400 mt-6 text-sm bg-red-500/10 px-4 py-2 rounded-lg">{error}</p>}
                </div>
            );
        }
        
        if (isLoading || qiblaDirection === null || deviceHeading === null) {
            return (
                <div className="flex flex-col justify-center items-center h-64 gap-4">
                    <Spinner />
                    <p className="text-[var(--card-text-muted)] animate-pulse">جاري حساب الإحداثيات...</p>
                </div>
            );
        }

        const needleRotation = qiblaDirection - deviceHeading;
        const isAligned = Math.abs(needleRotation % 360) < 5;

        return (
            <div className="flex flex-col items-center justify-center h-full gap-16 py-10 overflow-hidden relative">
                {/* Dynamic Ambient Background */}
                <div className="absolute inset-0 pointer-events-none">
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: isAligned ? 1 : 0.2 }}
                        transition={{ duration: 1 }}
                        className={`absolute inset-0 bg-gradient-to-t ${isAligned ? 'from-emerald-900/30' : 'from-indigo-900/20'} to-transparent transition-colors duration-1000`} 
                    />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] rounded-full border border-[var(--card-border)] opacity-50 pointer-events-none scale-150 blur-sm" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[60vw] rounded-full border border-[var(--card-border)] opacity-50 pointer-events-none scale-110" />
                </div>

                <div className="relative group">
                    <motion.div 
                        className="relative w-80 h-80 md:w-96 md:h-96 transform-style-3d perspective-1000"
                        animate={{ 
                            rotateX: isAligned ? 20 : 40,
                            rotateY: deviceHeading ? deviceHeading / 10 : 0
                        }}
                        transition={{ type: "spring", stiffness: 40, damping: 20 }}
                    >
                        {/* 3D Base Structure */}
                        <div className={`absolute -inset-10 rounded-full bg-gradient-to-br ${isAligned ? 'from-emerald-500/20' : 'from-white/5'} to-transparent blur-[60px] transition-colors duration-1000 pointer-events-none`} />
                        <div className={`absolute inset-0 rounded-full border border-white/30 dark:border-white/[0.08] backdrop-blur-[35px] transition-colors duration-1000 ${isAligned ? 'bg-emerald-500/10 shadow-[0_30px_100px_rgba(16,185,129,0.4),inset_0_4px_12px_rgba(255,255,255,0.2)]' : 'bg-white/10 dark:bg-black/25 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.35),inset_0_4px_12px_rgba(255,255,255,0.15)]'} transform translate-z-[-20px]`} />
                        
                        {/* Luxury Degree Marks */}
                        <div className="absolute inset-4 rounded-full border border-white/20 dark:border-white/5 bg-white/5 dark:bg-black/20 backdrop-blur-md">
                             {[...Array(36)].map((_, i) => (
                                 <div key={i} className="absolute inset-0" style={{ transform: `rotate(${i * 10}deg)` }}>
                                     <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-0.5 ${i % 9 === 0 ? 'h-5 bg-white/20' : i % 3 === 0 ? 'h-3 bg-white/10' : 'h-1.5 bg-white/5'}`} />
                                 </div>
                             ))}
                        </div>

                        {/* Outer Compass Ring Rotating against heading */}
                        <motion.div 
                            className="absolute inset-0"
                            animate={{ rotate: -deviceHeading }}
                            transition={{ type: "spring", stiffness: 60, damping: 25 }}
                        >
                            <span className="absolute top-6 left-1/2 -translate-x-1/2 text-[var(--card-text-muted)] font-black text-xl drop-shadow-md">N</span>
                            <span className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[var(--card-text-muted)] font-black text-sm">S</span>
                            <span className="absolute left-6 top-1/2 -translate-y-1/2 text-[var(--card-text-muted)] font-black text-sm">W</span>
                            <span className="absolute right-6 top-1/2 -translate-y-1/2 text-[var(--card-text-muted)] font-black text-sm">E</span>
                        </motion.div>

                        {/* The Qibla Pointer Layer */}
                        <motion.div 
                            className="absolute inset-0"
                            animate={{ rotate: needleRotation }}
                            transition={{ type: "spring", stiffness: 60, damping: 25 }}
                        >
                            {/* Direction Highlight Cone */}
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-1/2 bg-gradient-to-b from-white/[0.05] to-transparent" style={{ clipPath: 'polygon(50% 0, 100% 100%, 0 100%)', transformOrigin: 'bottom center' }} />
                            
                            {/* The Magical Needle */}
                            <div className="absolute top-4 left-1/2 -translate-x-1/2 flex flex-col items-center">
                                 <div className={`w-8 h-8 rotate-45 ${isAligned ? 'bg-emerald-400 shadow-[0_0_30px_#34d399]' : 'bg-[var(--theme-accent)] shadow-[0_0_20px_var(--theme-accent-glow)]'} transition-all duration-500 rounded-3xl`}>
                                     <div className="absolute inset-1 border border-[var(--card-border)] rounded-3xl" />
                                 </div>
                                 <div className={`w-1 h-36 bg-gradient-to-b ${isAligned ? 'from-emerald-400 via-emerald-500' : 'from-[var(--theme-accent)] via-purple-500'} to-transparent opacity-90 rounded-full shadow-2xl relative z-10`} />
                            </div>
                            
                            {/* Kaaba Representation */}
                            <div className={`absolute top-[-2rem] left-1/2 -translate-x-1/2 w-16 h-16 bg-[var(--theme-primary)] border-2 border-[var(--theme-accent)] flex items-center justify-center transition-all duration-700 shadow-[0_20px_50px_rgba(0,0,0,0.8)] ${isAligned ? 'opacity-100 scale-125 shadow-[0_0_40px_rgba(212,175,55,0.4)] translate-y-2' : 'opacity-60 scale-75'}`}>
                                <div className="absolute top-2 w-full h-[3px] bg-[var(--theme-accent)]/90 shadow-[0_0_10px_var(--theme-accent)]" />
                                <div className="w-8 h-8 border border-[var(--card-border)] opacity-30 rotate-45" />
                            </div>
                        </motion.div>

                        {/* Central Pivot */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-white dark:bg-black border-4 border-[var(--card-border)] rounded-full z-20 shadow-[0_10px_30px_rgba(0,0,0,0.8)] flex items-center justify-center ">
                            <div className={`w-3 h-3 rounded-full ${isAligned ? 'bg-emerald-400 shadow-[0_0_15px_#34d399]' : 'bg-[var(--card-bg)]'}`} />
                        </div>
                    </motion.div>
                </div>

                <div className="text-center relative z-10 border border-white/30 dark:border-white/[0.08] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.3),_inset_0_4px_12px_rgba(255,255,255,0.15)] bg-white/10 dark:bg-black/25 backdrop-blur-[35px] p-8 rounded-[2.5rem] w-[85%] max-w-sm overflow-hidden">
                    {/* Highly-realistic Liquid Glass frosted specular reflections */}
                    <div className="absolute top-1 left-6 right-6 h-[25%] bg-gradient-to-b from-white/20 to-transparent rounded-full opacity-60 dark:opacity-30 blur-[2px] pointer-events-none -z-10" />
                    <div className="absolute inset-2 border-t border-l border-white/20 rounded-[2.3rem] opacity-50 pointer-events-none blur-[1px] -z-10" />
                    <h2 className="text-6xl font-black text-[var(--card-text)] font-mono tracking-tighter mb-4 drop-shadow-[0_10px_20px_rgba(0,0,0,0.8)] relative z-10">{qiblaDirection.toFixed(0)}°</h2>
                    <p className={`text-xl font-black font-amiri tracking-wide transition-colors duration-500 relative z-10 ${isAligned ? 'text-emerald-400 drop-shadow-[0_0_15px_rgba(52,211,153,0.6)]' : 'text-[var(--card-text-muted)]'}`}>
                       {isAligned ? 'أنت الآن باتجاه الكعبة المشرفة' : 'قم بتدوير هاتفك حتى يتطابق المؤشر'}
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-[500px] flex flex-col pt-4 relative">
            {onBack && <BackButton onClick={onBack} />}
            <div className="flex-1 flex flex-col justify-center">
                {renderContent()}
            </div>
        </div>
    );
};

export default QiblaTab;
