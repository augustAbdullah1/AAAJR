// components/tabs/home/NearestMosqueM3Card.tsx
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Navigation, MapPin, ChevronLeft, ArrowUpRight, Compass, Footprints, Star, Sparkles } from 'lucide-react';
import type { City } from './CityPickerM3Sheet';
import type { Settings } from '../../../types';
import { M3_SPRINGS } from '../../../utils/m3Motion';
import { triggerHaptic } from '../../../utils/haptics';
import { NearbyMosquesModal } from '../../modals/NearbyMosquesModal';
import { getLiveNearbyMosques, MosqueItem } from '../../../services/mosqueService';

interface NearestMosqueM3CardProps {
  selectedCity: City;
  settings: Settings;
  isEnglish?: boolean;
}

export const NearestMosqueM3Card: React.FC<NearestMosqueM3CardProps> = ({
  selectedCity,
  settings,
  isEnglish = false
}) => {
  const isLuxe = false;
  const isRawdah = false;
  const isOled = Boolean((settings.highContrastMode || settings.oledMode) && (settings.appearanceMode === 'dark' || settings.appearanceMode === 'auto'));
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [nearestMosque, setNearestMosque] = useState<MosqueItem | null>(null);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  // High precision location detection and closest mosque fetching
  useEffect(() => {
    let isCancelled = false;

    const resolveLocation = async () => {
      let lat = selectedCity.lat || 24.7136;
      let lng = selectedCity.lng || 46.6753;

      if (navigator.geolocation) {
        setIsLocating(true);
        navigator.geolocation.getCurrentPosition(
          async (pos) => {
            if (isCancelled) return;
            const currentLat = pos.coords.latitude;
            const currentLng = pos.coords.longitude;
            setUserCoords({ lat: currentLat, lng: currentLng });
            setIsLocating(false);

            try {
              const mosques = await getLiveNearbyMosques(currentLat, currentLng, 3000);
              if (!isCancelled && mosques.length > 0) {
                setNearestMosque(mosques[0]);
              }
            } catch (e) {
              console.warn('Error fetching live mosque:', e);
            }
          },
          async () => {
            if (isCancelled) return;
            setUserCoords({ lat, lng });
            setIsLocating(false);
            const mosques = await getLiveNearbyMosques(lat, lng, 3000);
            if (!isCancelled && mosques.length > 0) {
              setNearestMosque(mosques[0]);
            }
          },
          { enableHighAccuracy: true, timeout: 6000 }
        );
      } else {
        setUserCoords({ lat, lng });
        const mosques = await getLiveNearbyMosques(lat, lng, 3000);
        if (!isCancelled && mosques.length > 0) {
          setNearestMosque(mosques[0]);
        }
      }
    };

    resolveLocation();

    return () => {
      isCancelled = true;
    };
  }, [selectedCity.lat, selectedCity.lng, selectedCity.name]);

  const handleOpenModal = () => {
    triggerHaptic('impact');
    setIsModalOpen(true);
  };

  const handleDirectNavigation = (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic('impact');
    if (nearestMosque) {
      window.open(nearestMosque.directionsUrl, '_blank', 'noopener,noreferrer');
    } else {
      const mapsUrl = selectedCity.lat && selectedCity.lng
        ? `https://www.google.com/maps/search/mosque/@${selectedCity.lat},${selectedCity.lng},15z`
        : `https://www.google.com/maps/search/?api=1&query=mosque+in+${encodeURIComponent(selectedCity.name)}`;
      window.open(mapsUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <>
      <motion.div
        whileHover={{ y: -2, scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        transition={M3_SPRINGS.expressiveTouch}
        onClick={handleOpenModal}
        className={`w-full rounded-[24px] sm:rounded-[28px] p-3.5 sm:p-4 transition-all cursor-pointer group select-none border relative overflow-hidden ${
          isOled
            ? 'bg-[#111111] border-white/10 shadow-none'
            : isRawdah
              ? 'bg-gradient-to-br from-[#06332a] via-[#04241d] to-[#011713] border-emerald-500/35 hover:border-emerald-400/60 shadow-[0_6px_22px_rgba(2,44,34,0.45)] ring-1 ring-emerald-500/25'
              : isLuxe
                ? 'bg-gradient-to-br from-[#1c2230] via-[#141822] to-[#10131b] border-amber-500/25 hover:border-amber-400/50 shadow-[0_4px_20px_rgba(0,0,0,0.45)]'
                : 'bg-gradient-to-r from-emerald-500/[0.08] via-[#f0f4f9] dark:via-[#1e2027] to-emerald-500/[0.04] hover:bg-[#e4ecf7] dark:hover:bg-[#282a33] border-emerald-500/25 dark:border-emerald-500/20 shadow-2xs'
        }`}
        dir={isEnglish ? 'ltr' : 'rtl'}
      >
        {/* Subtle decorative background glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex items-center justify-between gap-3 relative z-10">
          {/* Navigation Radar Icon Squircle */}
          <div className="relative shrink-0 flex items-center justify-center">
            <div className="w-11 h-11 rounded-[16px] bg-emerald-500/15 dark:bg-emerald-400/20 text-emerald-800 dark:text-emerald-300 flex items-center justify-center shadow-2xs group-hover:scale-105 group-hover:bg-emerald-500/25 transition-all border border-emerald-500/30">
              <Navigation className="w-5 h-5 fill-current rotate-45" />
            </div>
            <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-white dark:border-[#1e2027]" />
            </span>
          </div>

          {/* Info Column */}
          <div className="flex-1 min-w-0 text-start">
            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
              <h4 className="text-[13.5px] sm:text-[14.5px] font-black text-[#1f1f1f] dark:text-[#e3e3e3] group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors leading-tight">
                {nearestMosque 
                  ? nearestMosque.name 
                  : (isEnglish ? 'Nearest Mosque & Prayer Places' : 'أقرب مسجد ودور العبادة')}
              </h4>
              <span className="text-[9.5px] font-black bg-emerald-600 text-white px-2 py-0.2 rounded-full shadow-2xs">
                {isEnglish ? 'Google Maps 📍' : 'خرائط Google 📍'}
              </span>
            </div>

            {/* Dynamic Proximity Details */}
            <div className="flex items-center gap-2 flex-wrap text-xs text-[#747775] dark:text-[#8e918f] mt-0.5">
              {nearestMosque ? (
                <>
                  <span className="font-extrabold text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 dark:bg-emerald-400/15 px-1.5 py-0.2 rounded-md">
                    {nearestMosque.distanceFormatted}
                  </span>
                  <span className="flex items-center gap-0.5 text-[11px]">
                    <Footprints className="w-3 h-3 text-emerald-600" />
                    {nearestMosque.walkingMinutes} {isEnglish ? 'min walk' : 'د دقائق سيراً'}
                  </span>
                  {nearestMosque.rating && (
                    <span className="flex items-center gap-0.5 text-[11px] font-bold text-amber-600 dark:text-amber-400">
                      <Star className="w-3 h-3 fill-current" />
                      {nearestMosque.rating}
                    </span>
                  )}
                </>
              ) : (
                <p className="text-[11.5px] truncate font-medium">
                  {isLocating 
                    ? (isEnglish ? 'Locating nearest mosques...' : 'جاري تدقيق أقرب مسجد لموقعك...')
                    : (isEnglish 
                        ? `Live directory & navigation in ${selectedCity.name}` 
                        : `دليل وملاحة المساجد المحيطة بك في ${selectedCity.name}`)}
                </p>
              )}
            </div>
          </div>

          {/* Direct Action Button */}
          <div className="shrink-0 flex items-center gap-1.5">
            <button
              onClick={handleDirectNavigation}
              title={isEnglish ? 'Start GPS Navigation' : 'توجيه فوري بالملاحة'}
              className="h-9 px-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
            >
              <Navigation className="w-3.5 h-3.5 rotate-45 fill-current" />
              <span className="hidden sm:inline">{isEnglish ? 'Navigate' : 'توجيه'}</span>
            </button>

            <div className="w-8 h-8 rounded-full bg-white/90 dark:bg-white/[0.08] group-hover:bg-emerald-600 group-hover:text-white text-[#747775] dark:text-[#8e918f] flex items-center justify-center transition-all shadow-2xs">
              <ArrowUpRight className="w-4 h-4 rtl:rotate-[-90deg] ltr:rotate-0" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* FULL-FEATURED NEARBY MOSQUES MODAL */}
      <NearbyMosquesModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        userCoords={userCoords || { lat: selectedCity.lat || 24.7136, lng: selectedCity.lng || 46.6753 }}
        cityName={selectedCity.name}
        settings={settings}
        isEnglish={isEnglish}
      />
    </>
  );
};

export default NearestMosqueM3Card;
