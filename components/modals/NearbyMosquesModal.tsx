// components/modals/NearbyMosquesModal.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Navigation, 
  MapPin, 
  Search, 
  X, 
  Star, 
  Compass, 
  ExternalLink, 
  RefreshCw, 
  Share2, 
  Copy, 
  Check, 
  Clock, 
  Car, 
  Footprints, 
  Layers, 
  ChevronRight,
  ShieldCheck,
  Sparkles,
  Map as MapIcon,
  List,
  Image as ImageIcon,
  Users,
  Maximize2,
  ChevronLeft
} from 'lucide-react';
import { AppSearchBar } from '../ui/AppSearchBar';
import type { Settings } from '../../types';
import { M3_SPRINGS } from '../../utils/m3Motion';
import { triggerHaptic } from '../../utils/haptics';
import { toArabicNumerals } from '../../translations';
import { 
  MosqueItem, 
  getLiveNearbyMosques, 
  MOSQUE_FACILITIES, 
  getGoogleMapsDirectionsUrl,
  getGoogleMapsPlaceUrl 
} from '../../services/mosqueService';

interface NearbyMosquesModalProps {
  isOpen: boolean;
  onClose: () => void;
  userCoords: { lat: number; lng: number } | null;
  cityName?: string;
  settings: Settings;
  isEnglish?: boolean;
}

type FilterCategory = 'all' | 'grand' | 'women' | 'parking' | 'rated';

export const NearbyMosquesModal: React.FC<NearbyMosquesModalProps> = ({
  isOpen,
  onClose,
  userCoords,
  cityName = 'موقعك الحالي',
  settings,
  isEnglish = false
}) => {
  const [mounted, setMounted] = useState(false);
  const [mosques, setMosques] = useState<MosqueItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterCategory>('all');
  const [radiusKm, setRadiusKm] = useState<number>(5);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [selectedMosque, setSelectedMosque] = useState<MosqueItem | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState<number>(0);
  const [lightboxPhoto, setLightboxPhoto] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeUserPos, setActiveUserPos] = useState<{ lat: number; lng: number }>(() => {
    return userCoords || { lat: 24.7136, lng: 46.6753 };
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (userCoords && userCoords.lat && userCoords.lng) {
      setActiveUserPos(userCoords);
    }
  }, [userCoords]);

  const fetchMosques = async (pos: { lat: number; lng: number }, radius: number) => {
    setIsLoading(true);
    try {
      const list = await getLiveNearbyMosques(pos.lat, pos.lng, radius * 1000);
      setMosques(list);
      if (list.length > 0) {
        setSelectedMosque(list[0]);
        setActivePhotoIndex(0);
      }
    } catch (err) {
      console.warn('Error fetching mosques:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchMosques(activeUserPos, radiusKm);
    }
  }, [isOpen, activeUserPos.lat, activeUserPos.lng, radiusKm]);

  const handleRecalibrateGPS = () => {
    triggerHaptic('impact');
    setIsRefreshing(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const newPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setActiveUserPos(newPos);
          fetchMosques(newPos, radiusKm);
        },
        () => {
          fetchMosques(activeUserPos, radiusKm);
        },
        { enableHighAccuracy: true, timeout: 7000 }
      );
    } else {
      fetchMosques(activeUserPos, radiusKm);
    }
  };

  const handleCopyMosque = (mosque: MosqueItem) => {
    triggerHaptic('selection');
    const text = `${mosque.name}\n📍 ${mosque.address} - ${mosque.district}\n🧭 خرائط Google: ${mosque.directionsUrl}`;
    navigator.clipboard.writeText(text);
    setCopiedId(mosque.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleShareMosque = (mosque: MosqueItem) => {
    triggerHaptic('selection');
    if (navigator.share) {
      navigator.share({
        title: mosque.name,
        text: `مسجد قريب: ${mosque.name} (${mosque.distanceFormatted})\n${mosque.address}`,
        url: mosque.directionsUrl
      }).catch(() => {});
    } else {
      handleCopyMosque(mosque);
    }
  };

  const handleNavigateDirect = (mosque: MosqueItem) => {
    triggerHaptic('impact');
    window.open(mosque.directionsUrl, '_blank', 'noopener,noreferrer');
  };

  const filteredMosques = useMemo(() => {
    return mosques.filter((item) => {
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.nameEn.toLowerCase().includes(q) ||
        item.district.toLowerCase().includes(q) ||
        item.address.toLowerCase().includes(q);

      if (!matchesSearch) return false;

      if (activeFilter === 'grand') {
        return item.type === 'grand_mosque' || item.facilities.includes('jumuah');
      }
      if (activeFilter === 'women') {
        return item.facilities.includes('women_prayer');
      }
      if (activeFilter === 'parking') {
        return item.facilities.includes('parking');
      }
      if (activeFilter === 'rated') {
        return item.rating >= 4.8;
      }
      return true;
    });
  }, [mosques, searchQuery, activeFilter]);

  if (!mounted || !isOpen) return null;

  const spotlightMosque = selectedMosque || filteredMosques[0];

  return createPortal(
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[3300] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 dark:bg-black/85 backdrop-blur-lg overflow-hidden pointer-events-auto select-none"
        dir={isEnglish ? 'ltr' : 'rtl'}
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 40 }}
          transition={M3_SPRINGS.expressiveSpatial}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-2xl max-h-[94vh] sm:max-h-[90vh] rounded-t-[32px] sm:rounded-[32px] bg-[#f8fafd] dark:bg-[#13151b] border border-slate-200/80 dark:border-white/[0.08] shadow-[0_25px_60px_rgba(0,0,0,0.6)] text-[#1f1f1f] dark:text-[#e3e3e3] flex flex-col overflow-hidden relative"
        >
          {/* Top Drag Indicator on Mobile */}
          <div className="w-12 h-1.5 bg-slate-300 dark:bg-zinc-700 rounded-full mx-auto mt-2 sm:hidden shrink-0" />

          {/* 🌟 1. MODAL TOP BAR */}
          <div className="px-4 sm:px-6 pt-3.5 pb-2.5 border-b border-slate-200/60 dark:border-white/[0.08] shrink-0 bg-white/70 dark:bg-[#13151b]/90 backdrop-blur-md">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 dark:bg-emerald-400/20 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shadow-2xs shrink-0 relative border border-emerald-500/30">
                  <Navigation className="w-5 h-5 fill-current rotate-45" />
                  <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500 border-2 border-white dark:border-[#13151b]" />
                  </span>
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-base sm:text-lg font-black text-[#1f1f1f] dark:text-[#e3e3e3] truncate">
                      {isEnglish ? 'Google Maps Mosques Explorer' : 'مستكشف المساجد عبر خرائط Google'}
                    </h2>
                    <span className="text-[9.5px] font-black bg-emerald-600 text-white px-2 py-0.5 rounded-full shadow-2xs flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      {isEnglish ? 'Live Photos & GPS' : 'صور حية وملاحة 📍'}
                    </span>
                  </div>
                  <p className="text-xs text-[#747775] dark:text-[#8e918f] truncate mt-0.5 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>{cityName}</span>
                    <span className="text-[10px] opacity-80">({mosques.length} {isEnglish ? 'mosques available' : 'مسجد محدد'})</span>
                  </p>
                </div>
              </div>

              {/* Header Right Actions */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={handleRecalibrateGPS}
                  title={isEnglish ? 'Recalibrate GPS' : 'تحديث وتدقيق الـ GPS'}
                  className={`w-9 h-9 rounded-full flex items-center justify-center bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] text-[#444746] dark:text-[#c4c7c5] transition-all cursor-pointer ${isRefreshing ? 'animate-spin text-emerald-500' : ''}`}
                >
                  <RefreshCw className="w-4 h-4" />
                </button>

                <button
                  onClick={onClose}
                  className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10 text-[#444746] dark:text-[#c4c7c5] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Search & Radius bar */}
            <div className="mt-3 flex items-center gap-2">
              <div className="flex-1 min-w-0">
                <AppSearchBar
                  value={searchQuery}
                  onChange={setSearchQuery}
                  placeholder={isEnglish ? 'Search mosque, street or district...' : 'ابحث باسم المسجد أو الشارع أو الحي...'}
                  size="sm"
                  themeStyle={settings.appStyle}
                />
              </div>

              {/* Radius Select */}
              <div className="flex items-center gap-1 bg-white/90 dark:bg-[#181920]/90 border border-slate-200/80 dark:border-white/[0.12] px-3 py-1.5 rounded-full text-xs font-bold text-[#444746] dark:text-[#c4c7c5] shadow-xs shrink-0">
                <span className="text-[10.5px] text-[#747775] hidden sm:inline">{isEnglish ? 'Radius:' : 'النطاق:'}</span>
                <select
                  value={radiusKm}
                  onChange={(e) => setRadiusKm(Number(e.target.value))}
                  className="bg-transparent border-none focus:outline-none text-xs font-black text-emerald-600 dark:text-emerald-400 cursor-pointer"
                >
                  <option value={1} className="bg-white dark:bg-zinc-800 text-black dark:text-white">1 {isEnglish ? 'km' : 'كم'}</option>
                  <option value={3} className="bg-white dark:bg-zinc-800 text-black dark:text-white">3 {isEnglish ? 'km' : 'كم'}</option>
                  <option value={5} className="bg-white dark:bg-zinc-800 text-black dark:text-white">5 {isEnglish ? 'km' : 'كم'}</option>
                  <option value={10} className="bg-white dark:bg-zinc-800 text-black dark:text-white">10 {isEnglish ? 'km' : 'كم'}</option>
                </select>
              </div>

              {/* View Switcher */}
              <button
                onClick={() => {
                  triggerHaptic('selection');
                  setViewMode(prev => prev === 'list' ? 'map' : 'list');
                }}
                className={`h-10 px-3 rounded-full flex items-center gap-1.5 text-xs font-black transition-all cursor-pointer border ${
                  viewMode === 'map'
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                    : 'bg-[#f0f4f9] dark:bg-[#1e2027] border-slate-200/70 dark:border-white/[0.06] text-[#444746] dark:text-[#c4c7c5]'
                }`}
              >
                {viewMode === 'map' ? (
                  <>
                    <List className="w-4 h-4" />
                    <span className="hidden sm:inline">{isEnglish ? 'List' : 'قائمة'}</span>
                  </>
                ) : (
                  <>
                    <MapIcon className="w-4 h-4" />
                    <span className="hidden sm:inline">{isEnglish ? 'Radar' : 'رادار'}</span>
                  </>
                )}
              </button>
            </div>

            {/* Filter Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-2.5 pb-0.5">
              {[
                { id: 'all', labelAr: 'الكل (الأقرب)', labelEn: 'All (Nearest)' },
                { id: 'grand', labelAr: '🕌 جوامع الجمعة', labelEn: "🕌 Jumu'ah Mosques" },
                { id: 'women', labelAr: '🧕 مصلى نساء', labelEn: "🧕 Women's Area" },
                { id: 'parking', labelAr: '🚗 مواقف سيارات', labelEn: '🚗 Parking' },
                { id: 'rated', labelAr: '⭐ الأعلى تقييماً', labelEn: '⭐ Top Rated' },
              ].map((chip) => {
                const isActive = activeFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    onClick={() => {
                      triggerHaptic('selection');
                      setActiveFilter(chip.id as FilterCategory);
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer shrink-0 border ${
                      isActive
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                        : 'bg-white/80 dark:bg-white/[0.04] text-[#444746] dark:text-[#c4c7c5] border-slate-200/70 dark:border-white/[0.06] hover:bg-slate-100 dark:hover:bg-white/[0.08]'
                    }`}
                  >
                    {isEnglish ? chip.labelEn : chip.labelAr}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 🌟 2. BODY CONTENT (HERO SPOTLIGHT + LIST OR RADAR) */}
          <div className="flex-1 overflow-y-auto custom-scroll p-3.5 sm:p-5 space-y-4 min-h-0">
            {isLoading ? (
              <div className="space-y-3 py-8 text-center">
                <div className="w-12 h-12 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                  {isEnglish ? 'Fetching Google Maps & Real Mosque Photos...' : 'جاري سحب صور ومعلومات المساجد من خرائط Google...'}
                </p>
                <div className="space-y-2 max-w-md mx-auto pt-2">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="w-full h-24 rounded-2xl bg-slate-200/60 dark:bg-white/[0.04] animate-pulse" />
                  ))}
                </div>
              </div>
            ) : viewMode === 'map' ? (
              // 🗺️ RADAR / SATELLITE MAP VIEW
              <div className="w-full h-full min-h-[380px] rounded-3xl overflow-hidden border border-slate-200/80 dark:border-white/[0.08] relative bg-[#11161d] flex flex-col shadow-inner">
                {/* Radar Grid */}
                <div className="flex-1 relative flex items-center justify-center p-4 overflow-hidden">
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-40 h-40 rounded-full border border-emerald-500/25 animate-ping opacity-20" />
                    <div className="w-48 h-48 rounded-full border border-emerald-500/20" />
                    <div className="w-80 h-80 rounded-full border border-emerald-500/15" />
                    <div className="w-[480px] h-[480px] rounded-full border border-emerald-500/10" />
                    {/* Crosshair lines */}
                    <div className="absolute w-full h-[1px] bg-emerald-500/10" />
                    <div className="absolute h-full w-[1px] bg-emerald-500/10" />
                  </div>

                  {/* User Pin */}
                  <div className="relative z-20 flex flex-col items-center">
                    <div className="w-7 h-7 rounded-full bg-blue-500 text-white flex items-center justify-center shadow-lg ring-4 ring-blue-500/30">
                      <Navigation className="w-3.5 h-3.5 rotate-45" />
                    </div>
                    <span className="text-[10px] font-black bg-blue-600 text-white px-2 py-0.5 rounded-full mt-1 shadow-md whitespace-nowrap">
                      {isEnglish ? 'You' : 'موقعك'}
                    </span>
                  </div>

                  {/* Mosque Pins with Mini Photos */}
                  {filteredMosques.slice(0, 7).map((m, idx) => {
                    const angle = (idx * (360 / Math.min(filteredMosques.length, 7)) * Math.PI) / 180;
                    const distFactor = Math.min(140, 55 + (m.distanceMeters / 90));
                    const x = Math.cos(angle) * distFactor;
                    const y = Math.sin(angle) * distFactor;

                    return (
                      <motion.button
                        key={m.id}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: idx * 0.05 }}
                        onClick={() => {
                          triggerHaptic('selection');
                          setSelectedMosque(m);
                          setActivePhotoIndex(0);
                        }}
                        style={{ transform: `translate(${x}px, ${y}px)` }}
                        className={`absolute z-10 p-1.5 rounded-2xl border flex items-center gap-2 transition-all shadow-xl cursor-pointer ${
                          spotlightMosque?.id === m.id
                            ? 'bg-emerald-600 text-white border-emerald-300 scale-110 z-30 ring-4 ring-emerald-400/40'
                            : 'bg-zinc-900/90 text-white border-white/10 hover:scale-105'
                        }`}
                      >
                        <img
                          src={m.photoUrl}
                          alt={m.name}
                          className="w-7 h-7 rounded-xl object-cover border border-white/20 shrink-0"
                        />
                        <div className="text-start pe-1">
                          <p className="text-[11px] font-bold leading-none truncate max-w-[90px]">{m.name}</p>
                          <p className="text-[9px] opacity-80 mt-0.5">{m.distanceFormatted}</p>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>

                {/* Selected Mosque Mini Bar */}
                {spotlightMosque && (
                  <div className="p-3 bg-zinc-900/95 backdrop-blur-md border-t border-white/10 flex items-center justify-between gap-3 shrink-0 text-white">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={spotlightMosque.photoUrl}
                        alt={spotlightMosque.name}
                        className="w-11 h-11 rounded-xl object-cover border border-white/20 shrink-0"
                      />
                      <div className="min-w-0">
                        <h4 className="text-xs sm:text-sm font-bold truncate">{spotlightMosque.name}</h4>
                        <p className="text-[11px] text-zinc-400 truncate">{spotlightMosque.address} • ⭐ {spotlightMosque.rating}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleNavigateDirect(spotlightMosque)}
                      className="h-8 px-3 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center gap-1 shadow-md cursor-pointer shrink-0"
                    >
                      <Navigation className="w-3 h-3 rotate-45 fill-current" />
                      <span>{isEnglish ? 'Navigate' : 'توجيه'}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              // 📋 LIST & HERO SPOTLIGHT VIEW
              <div className="space-y-4">
                {/* 🌟 HERO SPOTLIGHT CARD FOR CLOSEST / SELECTED MOSQUE */}
                {spotlightMosque && (
                  <motion.div
                    layout
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-[28px] overflow-hidden border border-emerald-500/30 bg-white dark:bg-[#1a1c24] shadow-md relative"
                  >
                    {/* Mosque Cover Image with Gradient Overlay */}
                    <div className="relative h-44 sm:h-52 w-full overflow-hidden bg-slate-900">
                      <img
                        src={spotlightMosque.photos[activePhotoIndex] || spotlightMosque.photoUrl}
                        alt={spotlightMosque.name}
                        className="w-full h-full object-cover object-center transition-transform duration-500 hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/20" />

                      {/* Top Badges on Cover */}
                      <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="px-2.5 py-1 rounded-full text-[10.5px] font-black bg-emerald-500 text-slate-950 shadow-md">
                            {isEnglish ? 'Featured Mosque 📍' : 'المسجد الأقرب لموقعك 📍'}
                          </span>
                          {spotlightMosque.type === 'grand_mosque' && (
                            <span className="px-2.5 py-1 rounded-full text-[10.5px] font-bold bg-white/90 text-slate-900 shadow-md">
                              {isEnglish ? "Jumu'ah Mosque" : 'جامع تقام فيه الجمعة 🕌'}
                            </span>
                          )}
                        </div>

                        <button
                          onClick={() => setLightboxPhoto(spotlightMosque.photos[activePhotoIndex] || spotlightMosque.photoUrl)}
                          className="w-8 h-8 rounded-full bg-black/50 hover:bg-black/80 text-white backdrop-blur-md flex items-center justify-center transition-all cursor-pointer"
                          title={isEnglish ? 'View Full Photo' : 'تكبير الصورة'}
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Bottom Details on Cover */}
                      <div className="absolute bottom-3 inset-x-3.5 text-white">
                        <h3 className="text-base sm:text-lg font-black leading-snug drop-shadow-md">
                          {spotlightMosque.name}
                        </h3>
                        <p className="text-xs text-zinc-200 mt-0.5 flex items-center gap-1.5 opacity-90 truncate">
                          <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>{spotlightMosque.address}</span>
                          {spotlightMosque.district && <span>• {spotlightMosque.district}</span>}
                        </p>
                      </div>
                    </div>

                    {/* Photo Thumbnails Strip (لو كان للمسجد أكثر من صورة) */}
                    {spotlightMosque.photos && spotlightMosque.photos.length > 1 && (
                      <div className="px-3.5 py-2 bg-slate-100 dark:bg-black/30 border-b border-slate-200/60 dark:border-white/[0.04] flex items-center gap-2 overflow-x-auto no-scrollbar">
                        <span className="text-[10.5px] font-bold text-[#747775] dark:text-[#8e918f] flex items-center gap-1 shrink-0">
                          <ImageIcon className="w-3 h-3 text-emerald-600" />
                          <span>{isEnglish ? 'Google Maps Photos:' : 'صور خرائط Google:'}</span>
                        </span>
                        {spotlightMosque.photos.map((photo, pIdx) => (
                          <button
                            key={pIdx}
                            onClick={() => setActivePhotoIndex(pIdx)}
                            className={`relative w-12 h-9 rounded-lg overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                              activePhotoIndex === pIdx
                                ? 'border-emerald-500 scale-105 ring-2 ring-emerald-400/40'
                                : 'border-transparent opacity-70 hover:opacity-100'
                            }`}
                          >
                            <img src={photo} alt="thumbnail" className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Spotlight Meta Details */}
                    <div className="p-3.5 sm:p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
                        {/* Rating & Reviews */}
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1 bg-amber-500/15 text-amber-800 dark:text-amber-300 px-2.5 py-1 rounded-xl font-bold">
                            <Star className="w-3.5 h-3.5 fill-current text-amber-500" />
                            <span>{spotlightMosque.rating}</span>
                          </div>
                          <span className="text-[11.5px] text-[#747775] dark:text-[#8e918f]">
                            ({spotlightMosque.reviewsCount} {isEnglish ? 'Google Maps reviews' : 'مراجعة في قوقل ماب'})
                          </span>
                          {spotlightMosque.capacity && (
                            <span className="text-[11px] font-bold text-blue-700 dark:text-blue-300 bg-blue-500/10 px-2 py-0.5 rounded-lg flex items-center gap-1">
                              <Users className="w-3 h-3" />
                              <span>{spotlightMosque.capacity}</span>
                            </span>
                          )}
                        </div>

                        {/* Distance & ETA Pills */}
                        <div className="flex items-center gap-1.5">
                          <div className="px-3 py-1 rounded-xl bg-emerald-500/15 dark:bg-emerald-400/20 text-emerald-800 dark:text-emerald-300 font-black text-sm">
                            {spotlightMosque.distanceFormatted}
                          </div>
                          <span className="text-[11px] text-[#747775] dark:text-[#8e918f] font-bold">
                            🚶 {spotlightMosque.walkingMinutes} {isEnglish ? 'min' : 'د'} • 🚗 {spotlightMosque.drivingMinutes} {isEnglish ? 'min' : 'د'}
                          </span>
                        </div>
                      </div>

                      {/* Facilities Chips */}
                      <div className="flex items-center gap-1.5 flex-wrap pt-1">
                        {spotlightMosque.facilities.map((facKey) => {
                          const fac = MOSQUE_FACILITIES[facKey];
                          if (!fac) return null;
                          return (
                            <span
                              key={facKey}
                              className="text-[11px] bg-[#f0f4f9] dark:bg-[#222530] border border-slate-200/70 dark:border-white/[0.06] text-[#333] dark:text-[#ddd] px-2.5 py-1 rounded-lg flex items-center gap-1.5 font-medium"
                            >
                              <span>{fac.icon}</span>
                              <span>{isEnglish ? fac.labelEn : fac.labelAr}</span>
                            </span>
                          );
                        })}
                      </div>

                      {/* Action Buttons */}
                      <div className="flex items-center gap-2 pt-1 border-t border-slate-100 dark:border-white/[0.04]">
                        <button
                          onClick={() => handleNavigateDirect(spotlightMosque)}
                          className="flex-1 h-11 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
                        >
                          <Navigation className="w-4 h-4 rotate-45 fill-current" />
                          <span>{isEnglish ? 'Start Direct Navigation' : 'بدء الملاحة الفورية (خرائط Google)'}</span>
                        </button>

                        <button
                          onClick={() => window.open(spotlightMosque.mapsUrl, '_blank', 'noopener,noreferrer')}
                          className="h-11 px-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] text-[#444746] dark:text-[#c4c7c5] font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer"
                        >
                          <ExternalLink className="w-4 h-4" />
                          <span className="hidden sm:inline">{isEnglish ? 'Open in App' : 'عرض في قوقل'}</span>
                        </button>

                        <button
                          onClick={() => handleCopyMosque(spotlightMosque)}
                          className="h-11 w-11 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] text-[#444746] dark:text-[#c4c7c5] flex items-center justify-center transition-all cursor-pointer"
                          title={isEnglish ? 'Copy Details' : 'نسخ العنوان والرابط'}
                        >
                          {copiedId === spotlightMosque.id ? (
                            <Check className="w-4 h-4 text-emerald-600" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>

                        <button
                          onClick={() => handleShareMosque(spotlightMosque)}
                          className="h-11 w-11 rounded-2xl bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] text-[#444746] dark:text-[#c4c7c5] flex items-center justify-center transition-all cursor-pointer"
                          title={isEnglish ? 'Share Mosque' : 'مشاركة المسجد'}
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 🌟 OTHER NEARBY MOSQUES LIST */}
                <div className="space-y-2.5 pt-1">
                  <h4 className="text-xs font-black text-[#747775] dark:text-[#8e918f] px-1">
                    {isEnglish ? 'Other Nearby Mosques' : 'باقي المساجد القريبة في النطاق:'}
                  </h4>

                  {filteredMosques.map((mosque, idx) => {
                    const isSelected = spotlightMosque?.id === mosque.id;

                    return (
                      <motion.div
                        key={mosque.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.03 }}
                        onClick={() => {
                          triggerHaptic('selection');
                          setSelectedMosque(mosque);
                          setActivePhotoIndex(0);
                        }}
                        className={`p-3 rounded-2xl border transition-all select-none flex items-center justify-between gap-3 cursor-pointer ${
                          isSelected
                            ? 'bg-emerald-500/10 dark:bg-emerald-500/15 border-emerald-500/40 ring-1 ring-emerald-400/30'
                            : 'bg-white/80 dark:bg-[#1a1c22] border-slate-200/70 dark:border-white/[0.05] hover:border-slate-300 dark:hover:border-white/[0.12]'
                        }`}
                      >
                        {/* Image Thumbnail */}
                        <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-slate-900 shrink-0 border border-slate-200/50 dark:border-white/10">
                          <img
                            src={mosque.photoUrl}
                            alt={mosque.name}
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute bottom-0.5 inset-x-0 bg-black/60 text-white text-[8px] font-bold text-center py-0.2">
                            {mosque.distanceFormatted}
                          </span>
                        </div>

                        {/* Mosque Info */}
                        <div className="min-w-0 flex-1 text-start">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h4 className="text-xs sm:text-sm font-bold text-[#1f1f1f] dark:text-[#e3e3e3] truncate">
                              {mosque.name}
                            </h4>
                          </div>
                          <p className="text-[11px] text-[#747775] dark:text-[#8e918f] truncate mt-0.5">
                            {mosque.address}
                          </p>
                          <div className="flex items-center gap-2 mt-1 text-[10.5px] text-[#747775] dark:text-[#8e918f]">
                            <span className="flex items-center gap-0.5 text-amber-600 font-bold">
                              <Star className="w-3 h-3 fill-current" />
                              {mosque.rating}
                            </span>
                            <span>•</span>
                            <span>🚶 {mosque.walkingMinutes} {isEnglish ? 'min' : 'د'}</span>
                            <span>•</span>
                            <span>🚗 {mosque.drivingMinutes} {isEnglish ? 'min' : 'د'}</span>
                          </div>
                        </div>

                        {/* Navigate Icon */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleNavigateDirect(mosque);
                          }}
                          className="w-9 h-9 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center transition-all shadow-xs shrink-0 cursor-pointer"
                          title={isEnglish ? 'Navigate' : 'توجيه فوري'}
                        >
                          <Navigation className="w-4 h-4 rotate-45 fill-current" />
                        </button>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 🌟 3. MODAL FOOTER */}
          <div className="px-4 sm:px-6 py-3 bg-[#f0f4f9] dark:bg-[#181a20] border-t border-slate-200/60 dark:border-white/[0.08] flex items-center justify-between text-xs text-[#747775] dark:text-[#8e918f] shrink-0">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>{isEnglish ? 'High accuracy GPS & Google Maps Photos' : 'تحديد جيولوجي دقيق وصور معتمدة من خرائط Google'}</span>
            </div>

            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-full bg-slate-200 dark:bg-white/[0.08] text-[#1f1f1f] dark:text-white font-bold hover:bg-slate-300 dark:hover:bg-white/[0.14] transition-colors cursor-pointer"
            >
              {isEnglish ? 'Close' : 'إغلاق'}
            </button>
          </div>
        </motion.div>

        {/* 🌟 LIGHTBOX FULLSCREEN IMAGE VIEWER */}
        {lightboxPhoto && (
          <div 
            className="fixed inset-0 z-[3500] bg-black/95 flex flex-col items-center justify-center p-4"
            onClick={() => setLightboxPhoto(null)}
          >
            <button
              onClick={() => setLightboxPhoto(null)}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 text-white flex items-center justify-center hover:bg-white/30 transition-all cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={lightboxPhoto}
              alt="Full Mosque"
              className="max-w-full max-h-[85vh] rounded-2xl object-contain shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        )}
      </div>
    </AnimatePresence>,
    document.body
  );
};

export default NearbyMosquesModal;
