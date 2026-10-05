import React, { useState, useMemo } from 'react';
import { MapPin, Crosshair, Check, Search } from 'lucide-react';
import { M3BottomSheet } from '../../ui/m3/M3BottomSheet';
import { M3SearchBar } from '../../ui/m3/M3SearchBar';

export interface City {
  name: string;
  lat: number;
  lng: number;
  country: string;
}

export const POPULAR_CITIES: City[] = [
  { name: 'دمشق', country: 'سوريا', lat: 33.5138, lng: 36.2765 },
  { name: 'مكة المكرمة', country: 'السعودية', lat: 21.3891, lng: 39.8579 },
  { name: 'المدينة المنورة', country: 'السعودية', lat: 24.5247, lng: 39.5692 },
  { name: 'الرياض', country: 'السعودية', lat: 24.7136, lng: 46.6753 },
  { name: 'القدس الشريف', country: 'فلسطين', lat: 31.7683, lng: 35.2137 },
  { name: 'القاهرة', country: 'مصر', lat: 30.0444, lng: 31.2357 },
  { name: 'إسطنبول', country: 'تركيا', lat: 41.0082, lng: 28.9784 },
  { name: 'دبي', country: 'الإمارات', lat: 25.2048, lng: 55.2708 },
  { name: 'عمان', country: 'الأردن', lat: 31.9539, lng: 35.9106 },
  { name: 'بيروت', country: 'لبنان', lat: 33.8938, lng: 35.5018 },
  { name: 'بغداد', country: 'العراق', lat: 33.3152, lng: 44.3661 },
  { name: 'الدوحة', country: 'قطر', lat: 25.2854, lng: 51.5310 },
  { name: 'الكويت', country: 'الكويت', lat: 29.3759, lng: 47.9774 },
  { name: 'المنامة', country: 'البحرين', lat: 26.2285, lng: 50.5860 },
  { name: 'مسقط', country: 'عمان', lat: 23.5880, lng: 58.3829 },
  { name: 'طرابلس', country: 'ليبيا', lat: 32.8872, lng: 13.1913 },
  { name: 'تونس', country: 'تونس', lat: 36.8065, lng: 10.1815 },
  { name: 'الجزائر', country: 'الجزائر', lat: 36.7538, lng: 3.0588 },
  { name: 'الرباط', country: 'المغرب', lat: 34.0209, lng: -6.8416 },
  { name: 'الخرطوم', country: 'السودان', lat: 15.5007, lng: 32.5599 }
];

interface CityPickerM3SheetProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCity: City;
  isCustomGps: boolean;
  onSelectCity: (city: City, isGps?: boolean, customGpsName?: string) => void;
  onDetectLocation: () => Promise<void>;
  isLocating: boolean;
  isEnglish?: boolean;
}

export const CityPickerM3Sheet: React.FC<CityPickerM3SheetProps> = ({
  isOpen,
  onClose,
  selectedCity,
  isCustomGps,
  onSelectCity,
  onDetectLocation,
  isLocating,
  isEnglish = false
}) => {
  const [citySearch, setCitySearch] = useState('');

  const filteredCities = useMemo(() => {
    if (!citySearch.trim()) return POPULAR_CITIES;
    const query = citySearch.trim().toLowerCase();
    return POPULAR_CITIES.filter(
      c => c.name.toLowerCase().includes(query) || c.country.toLowerCase().includes(query)
    );
  }, [citySearch]);

  return (
    <M3BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      title={isEnglish ? 'Select Location' : 'تحديد المدينة والموقع'}
      subtitle={isEnglish ? 'Choose your city for accurate prayer calculations' : 'اختر مدينتك أو استخدم الموقع الجغرافي المباشر'}
      icon={<MapPin className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />}
      maxWidth="sm:max-w-md"
    >
      <div className="p-4 space-y-3.5">
        {/* GPS Instant Location Button (Material 3 Tonal Card) */}
        <button
          type="button"
          onClick={() => {
            if ('vibrate' in navigator) navigator.vibrate(10);
            onDetectLocation();
          }}
          disabled={isLocating}
          className="w-full p-3 rounded-[18px] bg-[#c2e7ff] dark:bg-[#004a77] hover:bg-[#b2dcff] dark:hover:bg-[#005a91] border border-[#7fcfff]/40 dark:border-[#a8c7fa]/30 text-[#001d35] dark:text-[#c2e7ff] transition-all flex items-center justify-between cursor-pointer active:scale-98 shadow-2xs"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8.5 h-8.5 rounded-[12px] bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] flex items-center justify-center shrink-0 shadow-2xs">
              <Crosshair className={`w-4 h-4 ${isLocating ? 'animate-spin' : ''}`} />
            </div>
            <div className="text-start">
              <div className="text-[13px] font-bold text-[#001d35] dark:text-[#c2e7ff]">
                {isLocating 
                  ? (isEnglish ? 'Locating your GPS coordinates...' : 'جارِ تحديد إحداثيات موقعك...')
                  : (isEnglish ? 'Use Current GPS Location' : 'تحديد موقعي التلقائي (GPS)')}
              </div>
              <div className="text-[10.5px] text-[#004a77] dark:text-[#a8c7fa]/80 font-medium">
                {isEnglish ? 'High accuracy satellite fix' : 'تحديد الموقع الفلكي الدقيق فائق السرعة'}
              </div>
            </div>
          </div>

          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] shrink-0">
            {isEnglish ? 'Instant 📍' : 'فوري 📍'}
          </span>
        </button>

        {/* M3 Search Bar */}
        <M3SearchBar
          value={citySearch}
          onChange={setCitySearch}
          placeholder={isEnglish ? 'Search city or country...' : 'ابحث عن اسم المدينة أو الدولة...'}
          onClear={() => setCitySearch('')}
        />

        {/* Cities List */}
        <div className="text-[11.5px] font-bold text-[#747775] dark:text-[#8e918f] px-1 pt-0.5">
          {isEnglish ? `Cities (${filteredCities.length})` : `قائمة المدن (${filteredCities.length})`}
        </div>

        <div className="flex flex-col gap-1.5 max-h-64 overflow-y-auto pr-1">
          {filteredCities.map(city => {
            const isSelected = !isCustomGps && selectedCity.name === city.name;
            return (
              <button
                key={city.name}
                type="button"
                onClick={() => {
                  if ('vibrate' in navigator) navigator.vibrate(8);
                  onSelectCity(city, false, '');
                  onClose();
                }}
                className={`w-full p-2.5 rounded-[14px] flex items-center justify-between border transition-all cursor-pointer active:scale-98 ${
                  isSelected
                    ? 'bg-[#d3e3fd]/70 dark:bg-[#004a77]/40 border-[#0b57d0]/40 dark:border-[#a8c7fa]/30 text-[#041e49] dark:text-[#c2e7ff] shadow-2xs font-bold'
                    : 'bg-[#f0f4f9] dark:bg-[#1f2026] border-slate-200/50 dark:border-white/[0.04] text-[#1f1f1f] dark:text-[#e3e3e3] hover:bg-[#e4ecf7] dark:hover:bg-[#282a33]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-[13px]">{city.name}</span>
                  {isSelected && (
                    <span className="w-4 h-4 rounded-full bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] flex items-center justify-center">
                      <Check className="w-2.5 h-2.5" />
                    </span>
                  )}
                </div>

                <span className="text-[10.5px] font-medium text-[#747775] dark:text-[#8e918f] px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/[0.06]">
                  {city.country}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </M3BottomSheet>
  );
};
