// components/home/NearestMosqueWidget.tsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Navigation, MapPin, ExternalLink, Compass, Footprints, Star } from 'lucide-react';
import { Settings } from '../../types';
import { triggerHaptic } from '../../utils/haptics';
import { NearbyMosquesModal } from '../modals/NearbyMosquesModal';
import { getLiveNearbyMosques, MosqueItem } from '../../services/mosqueService';

interface NearestMosqueWidgetProps {
  settings: Settings;
  handleNearestMosque?: () => void;
  cityCoords?: { lat: number; lng: number };
  cityName?: string;
}

export const NearestMosqueWidget: React.FC<NearestMosqueWidgetProps> = ({
  settings,
  handleNearestMosque,
  cityCoords,
  cityName = 'موقعك الجغرافي'
}) => {
  const isEnglish = settings.language === 'en';
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [nearestMosque, setNearestMosque] = useState<MosqueItem | null>(null);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  useEffect(() => {
    let isCancelled = false;
    const lat = cityCoords?.lat || 24.7136;
    const lng = cityCoords?.lng || 46.6753;

    if (navigator.geolocation) {
      setIsLocating(true);
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          if (isCancelled) return;
          const userLat = pos.coords.latitude;
          const userLng = pos.coords.longitude;
          setUserCoords({ lat: userLat, lng: userLng });
          setIsLocating(false);

          try {
            const list = await getLiveNearbyMosques(userLat, userLng, 3000);
            if (!isCancelled && list.length > 0) {
              setNearestMosque(list[0]);
            }
          } catch (e) {
            console.warn(e);
          }
        },
        async () => {
          if (isCancelled) return;
          setUserCoords({ lat, lng });
          setIsLocating(false);
          const list = await getLiveNearbyMosques(lat, lng, 3000);
          if (!isCancelled && list.length > 0) {
            setNearestMosque(list[0]);
          }
        },
        { enableHighAccuracy: true, timeout: 6000 }
      );
    } else {
      setUserCoords({ lat, lng });
      getLiveNearbyMosques(lat, lng, 3000).then((list) => {
        if (!isCancelled && list.length > 0) {
          setNearestMosque(list[0]);
        }
      });
    }

    return () => {
      isCancelled = true;
    };
  }, [cityCoords?.lat, cityCoords?.lng]);

  const handleClick = () => {
    triggerHaptic('impact');
    if (handleNearestMosque) {
      handleNearestMosque();
      return;
    }
    setIsModalOpen(true);
  };

  const handleDirectNavigation = (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic('impact');
    if (nearestMosque) {
      window.open(nearestMosque.directionsUrl, '_blank', 'noopener,noreferrer');
    } else {
      const url = `https://www.google.com/maps/search/mosque/@${userCoords?.lat || 24.7136},${userCoords?.lng || 46.6753},15z`;
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <>
      <motion.div
        whileHover={{ scale: 1.01, y: -1 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleClick}
        className="w-full relative overflow-hidden rounded-[24px] cursor-pointer group select-none transition-all duration-300 font-sans my-2"
        dir={isEnglish ? 'ltr' : 'rtl'}
      >
        {/* Background & Border styling */}
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-950/50 via-zinc-900/90 to-emerald-950/40 backdrop-blur-xl border border-emerald-500/30 group-hover:border-emerald-400/60 rounded-[24px] transition-colors shadow-lg shadow-emerald-950/20" />
        
        {/* Subtle animated light gradient streak */}
        <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent pointer-events-none" />

        {/* Widget Inner Content */}
        <div className="relative z-10 px-4 py-3.5 flex items-center justify-between gap-3">
          {/* Left side (RTL Right): Icon Badge & Text */}
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="relative w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center shrink-0 group-hover:bg-emerald-500/30 group-hover:scale-105 transition-all shadow-2xs">
              {/* Pulse Ring */}
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
              
              <Navigation className="w-5 h-5 text-emerald-400 rotate-45 fill-current" />
            </div>

            {/* Text Details */}
            <div className="text-start min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h3 className="text-sm sm:text-base font-bold text-white font-amiri leading-snug truncate">
                  {nearestMosque ? nearestMosque.name : (isEnglish ? "Find Nearest Mosque" : "أقرب مسجد لك")}
                </h3>
                <span className="text-[9.5px] font-black text-emerald-300 bg-emerald-500/25 border border-emerald-500/40 px-2 py-0.5 rounded-full whitespace-nowrap">
                  {isEnglish ? "Google Maps" : "خرائط Google"}
                </span>
              </div>

              <div className="flex items-center gap-2 mt-0.5 text-xs text-zinc-300 font-medium">
                {nearestMosque ? (
                  <>
                    <span className="font-extrabold text-emerald-300 bg-emerald-500/20 px-1.5 py-0.2 rounded">
                      {nearestMosque.distanceFormatted}
                    </span>
                    <span className="flex items-center gap-1 text-zinc-400 text-[11px]">
                      <Footprints className="w-3 h-3 text-emerald-400" />
                      {nearestMosque.walkingMinutes} {isEnglish ? 'min walk' : 'د سيراً'}
                    </span>
                    <span className="flex items-center gap-0.5 text-amber-400 font-bold text-[11px]">
                      <Star className="w-3 h-3 fill-current" />
                      {nearestMosque.rating}
                    </span>
                  </>
                ) : (
                  <p className="text-[11px] text-zinc-400 leading-snug">
                    {isLocating 
                      ? (isEnglish ? "Locating high accuracy GPS..." : "جاري تحديد موقعك بدقة عالية...") 
                      : (isEnglish ? "Tap to explore nearby mosques & directions" : "اضغط لاستعراض قائمة المساجد والتوجيه المباشر")
                    }
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Right side (RTL Left): Action Button */}
          <div className="shrink-0 flex items-center gap-1.5">
            <button
              onClick={handleDirectNavigation}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer"
            >
              <span>{isEnglish ? "Navigate" : "توجيه"}</span>
              <Navigation className="w-3.5 h-3.5 rotate-45 fill-current" />
            </button>
          </div>
        </div>
      </motion.div>

      <NearbyMosquesModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        userCoords={userCoords || cityCoords || { lat: 24.7136, lng: 46.6753 }}
        cityName={cityName}
        settings={settings}
        isEnglish={isEnglish}
      />
    </>
  );
};

export default NearestMosqueWidget;
