import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Play, Pause, SkipForward, SkipBack, Headphones, Search, Heart, 
  ChevronRight, ChevronLeft, Sliders, Volume2, VolumeX, Share2, 
  Compass, Music, Clock, Sparkles, RefreshCw, Layers, Check, X, 
  ChevronDown, ChevronUp, Star, Download, Flame, Eye, ArrowRight,
  Maximize2, Minimize2, Repeat, Repeat1, Mic
} from 'lucide-react';
import { useTranslation, useNumberFormatter, toArabicNumerals } from '../../translations';
import { getMP3QuranReciters, getSurahAudioUrl, getSurahList, downloadSurahFast } from '../../services/quranService';
import { logActivity } from '../../services/activityService';
import { M3_SPRINGS } from '../../utils/m3Motion';
import { AppSearchBar } from '../ui/AppSearchBar';
import type { Profile, Settings, MP3QuranReciter, SurahSummary } from '../../types';

// 10 top famous reciters as offline/instant starting fallback
const FEAT_RECITERS: MP3QuranReciter[] = [
  {
    id: 104,
    name: "ماهر المعيقلي",
    letter: "م",
    moshaf: [{ id: 1, name: "حفص عن عاصم", server: "https://server12.mp3quran.net/maher/", surah_list: "1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114" }]
  },
  {
    id: 111,
    name: "مشاري العفاسي",
    letter: "م",
    moshaf: [{ id: 1, name: "حفص عن عاصم", server: "https://server8.mp3quran.net/afs/", surah_list: "1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114" }]
  },
  {
    id: 54,
    name: "عبد الباسط عبد الصمد",
    letter: "ع",
    moshaf: [{ id: 1, name: "حفص عن عاصم - المرتل", server: "https://server7.mp3quran.net/basit/", surah_list: "1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114" }]
  },
  {
    id: 64,
    name: "عبد الرحمن السديس",
    letter: "ع",
    moshaf: [{ id: 1, name: "حفص عن عاصم", server: "https://server11.mp3quran.net/sds/", surah_list: "1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114" }]
  },
  {
    id: 55,
    name: "سعد الغامدي",
    letter: "س",
    moshaf: [{ id: 1, name: "حفص عن عاصم", server: "https://server7.mp3quran.net/s_gmd/", surah_list: "1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114" }]
  },
  {
    id: 121,
    name: "ياسر الدوسري",
    letter: "ي",
    moshaf: [{ id: 1, name: "حفص عن عاصم", server: "https://server11.mp3quran.net/yasser/", surah_list: "1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114" }]
  },
  {
    id: 4,
    name: "أحمد العجمي",
    letter: "أ",
    moshaf: [{ id: 1, name: "حفص عن عاصم", server: "https://server10.mp3quran.net/ajm/", surah_list: "1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114" }]
  },
  {
    id: 102,
    name: "فارس عباد",
    letter: "ف",
    moshaf: [{ id: 1, name: "حفص عن عاصم", server: "https://server8.mp3quran.net/frs_a/", surah_list: "1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114" }]
  }
];

interface AudioQuranTabProps {
  onBack?: () => void;
  settings: Settings;
  profile: Profile;
  setProfile: React.Dispatch<React.SetStateAction<Profile>>;
}

export const AudioQuranTab: React.FC<AudioQuranTabProps> = ({ 
  onBack, 
  settings, 
  profile, 
  setProfile 
}) => {
  const isEnglish = settings.language === 'en';
  const formatNumber = useNumberFormatter(settings);

  // Reciter & Surahs
  const [reciters, setReciters] = useState<MP3QuranReciter[]>(FEAT_RECITERS);
  const [surahSummaries, setSurahSummaries] = useState<SurahSummary[]>([]);
  const [loadingReciters, setLoadingReciters] = useState(true);
  
  // Selection
  const [selectedReciter, setSelectedReciter] = useState<MP3QuranReciter>(FEAT_RECITERS[0]);
  const [selectedMoshafIndex, setSelectedMoshafIndex] = useState(0);
  const [selectedSurah, setSelectedSurah] = useState<SurahSummary | null>(null);

  // Search & Navigation Tabs
  const [activeTab, setActiveTab] = useState<'reciters' | 'surahs' | 'favorites'>('reciters');
  const [reciterSearch, setReciterSearch] = useState('');
  const [surahSearch, setSurahSearch] = useState('');
  const [favoriteReciterIds, setFavoriteReciterIds] = useState<number[]>([104, 111, 54, 64]);

  // Audio Player State
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isBuffering, setIsBuffering] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [repeatMode, setRepeatMode] = useState<'none' | 'one' | 'all'>('none');
  const [toast, setToast] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const sleepTimerRef = useRef<NodeJS.Timeout | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  // Available Surahs for Selected Reciter
  const availableSurahList = useMemo(() => {
    if (!selectedReciter || !selectedReciter.moshaf[selectedMoshafIndex]) return [];
    const moshaf = selectedReciter.moshaf[selectedMoshafIndex];
    const allowedNumbers = moshaf.surah_list.split(',').map(Number);
    let surahs = surahSummaries.filter(s => allowedNumbers.includes(s.number));

    if (surahSearch.trim()) {
      const q = surahSearch.trim().toLowerCase();
      surahs = surahs.filter(s => 
        s.name.includes(q) || 
        s.englishName.toLowerCase().includes(q) || 
        s.number.toString() === q
      );
    }
    return surahs;
  }, [selectedReciter, selectedMoshafIndex, surahSummaries, surahSearch]);

  // Initialize Audio Element
  useEffect(() => {
    const audio = new Audio();
    audioRef.current = audio;

    const onCanPlay = () => setIsBuffering(false);
    const onWaiting = () => setIsBuffering(true);
    const onDuration = () => setDuration(audio.duration || 0);
    const onTime = () => setCurrentTime(audio.currentTime || 0);
    const onEnded = () => handleTrackEnded();

    audio.addEventListener('canplay', onCanPlay);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('durationchange', onDuration);
    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.pause();
      audio.removeEventListener('canplay', onCanPlay);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('durationchange', onDuration);
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('ended', onEnded);
      if (sleepTimerRef.current) clearInterval(sleepTimerRef.current);
    };
  }, []);

  // Fetch initial data
  useEffect(() => {
    const loadData = async () => {
      try {
        const surahs = await getSurahList();
        if (surahs && surahs.length > 0) {
          setSurahSummaries(surahs);
        }
        const apiReciters = await getMP3QuranReciters();
        if (apiReciters && apiReciters.length > 0) {
          setReciters(apiReciters);
        }
      } catch (err) {
        console.error("Audio Quran load error", err);
      } finally {
        setLoadingReciters(false);
      }
    };
    loadData();
  }, []);

  // Track switching
  useEffect(() => {
    if (!audioRef.current || !selectedSurah || !selectedReciter) return;
    const moshaf = selectedReciter.moshaf[selectedMoshafIndex];
    if (!moshaf) return;

    const url = getSurahAudioUrl(moshaf.server, selectedSurah.number);
    audioRef.current.src = url;
    audioRef.current.playbackRate = playbackSpeed;

    if (isPlaying) {
      audioRef.current.play().catch(e => {
        console.error("Audio playback error", e);
        setIsPlaying(false);
      });
    }
  }, [selectedSurah, selectedReciter, selectedMoshafIndex]);

  // Play / Pause toggle
  const togglePlay = () => {
    if (!selectedSurah) {
      if (availableSurahList.length > 0) {
        setSelectedSurah(availableSurahList[0]);
        setIsPlaying(true);
      }
      return;
    }

    if (isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
    } else {
      audioRef.current?.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }
  };

  const handleSkipNext = () => {
    if (availableSurahList.length === 0 || !selectedSurah) return;
    const idx = availableSurahList.findIndex(s => s.number === selectedSurah.number);
    if (idx < availableSurahList.length - 1) {
      setSelectedSurah(availableSurahList[idx + 1]);
      setIsPlaying(true);
    } else {
      setSelectedSurah(availableSurahList[0]);
      setIsPlaying(true);
    }
  };

  const handleSkipPrev = () => {
    if (availableSurahList.length === 0 || !selectedSurah) return;
    const idx = availableSurahList.findIndex(s => s.number === selectedSurah.number);
    if (idx > 0) {
      setSelectedSurah(availableSurahList[idx - 1]);
      setIsPlaying(true);
    } else {
      setSelectedSurah(availableSurahList[availableSurahList.length - 1]);
      setIsPlaying(true);
    }
  };

  const handleTrackEnded = () => {
    if (repeatMode === 'one') {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play();
      }
    } else if (repeatMode === 'all') {
      handleSkipNext();
    } else {
      setIsPlaying(false);
    }
  };

  const toggleFavoriteReciter = (id: number, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if ('vibrate' in navigator) navigator.vibrate(10);
    setFavoriteReciterIds(prev => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter(r => r !== id) : [...prev, id];
      showToast(exists ? (isEnglish ? 'Removed from favorites' : 'تمت الإزالة من المفضلة') : (isEnglish ? 'Added to favorites ⭐' : 'تمت الإضافة للمفضلة ⭐'));
      return next;
    });
  };

  const formatTime = (sec: number) => {
    if (isNaN(sec)) return '00:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const filteredReciters = useMemo(() => {
    let list = reciters;
    if (activeTab === 'favorites') {
      list = list.filter(r => favoriteReciterIds.includes(r.id));
    }
    if (reciterSearch.trim()) {
      const q = reciterSearch.trim().toLowerCase();
      list = list.filter(r => r.name.toLowerCase().includes(q));
    }
    return list;
  }, [reciters, activeTab, favoriteReciterIds, reciterSearch]);

  return (
    <div 
      className="flex flex-col min-h-screen pb-44 pt-2 px-3.5 sm:px-6 max-w-4xl mx-auto w-full select-none bg-[#f8fafd] dark:bg-[#131314] text-[#1f1f1f] dark:text-[#e3e3e3] font-sans transition-colors relative"
      dir={isEnglish ? 'ltr' : 'rtl'}
    >
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.95 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-[350] bg-[#1f1f1f]/95 dark:bg-white/95 text-white dark:text-[#1f1f1f] px-4 py-2 rounded-full shadow-2xl text-xs font-bold flex items-center gap-2 border border-white/20 dark:border-black/10 backdrop-blur-md"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 🌟 1. TOP APP BAR */}
      <header className="w-full flex items-center justify-between gap-3 pt-2 pb-2">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              onClick={onBack}
              className="w-10 h-10 rounded-full flex items-center justify-center bg-[#f0f4f9] hover:bg-[#e4ecf7] dark:bg-[#1e1f24] dark:hover:bg-[#282a33] text-[#444746] dark:text-[#c4c7c5] transition-colors cursor-pointer active:scale-95 border border-slate-200/60 dark:border-white/[0.04] shadow-2xs"
              aria-label="Back"
            >
              <ArrowRight className="w-4 h-4 rtl:rotate-0 ltr:rotate-180" />
            </button>
          )}
          
          <div className="flex flex-col text-start">
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1f1f1f] dark:text-[#e3e3e3]">
                {isEnglish ? 'Quran Recitations & Audio' : 'صوتيات القرآن الكريم'}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff]">
                {toArabicNumerals(reciters.length)} {isEnglish ? 'Reciters' : 'قارئ'}
              </span>
            </div>
            <p className="text-xs font-medium text-[#747775] dark:text-[#8e918f] mt-0.5">
              {isEnglish ? 'High-definition recitations of the Holy Quran' : 'استمع لأعذب التلاوات القرآنية بأصوات كبار قراء العالم الإسلامي'}
            </p>
          </div>
        </div>

        {/* Selected reciter badge */}
        <div 
          onClick={() => setActiveTab('surahs')}
          className="hidden sm:flex items-center gap-2 p-1.5 px-3 rounded-full bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.04] cursor-pointer hover:bg-[#e4ecf7] transition-all"
        >
          <div className="w-6 h-6 rounded-full bg-[#0b57d0] text-white flex items-center justify-center font-bold text-xs">
            <Headphones className="w-3 h-3" />
          </div>
          <span className="text-xs font-bold text-[#1f1f1f] dark:text-[#e3e3e3] leading-snug break-words">
            {selectedReciter.name}
          </span>
        </div>
      </header>

      {/* 🌟 2. NAVIGATION CHIPS & SEARCH */}
      <div className="flex flex-col sm:flex-row items-center gap-2.5 my-2">
        {/* Segmented Category Buttons */}
        <div className="flex items-center gap-1.5 p-1 rounded-full bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.04] w-full sm:w-auto">
          <button
            onClick={() => setActiveTab('reciters')}
            className={`flex-1 sm:flex-none h-8 px-4 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'reciters'
                ? 'bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] shadow-2xs'
                : 'text-[#444746] dark:text-[#c4c7c5] hover:bg-black/5 dark:hover:bg-white/5'
            }`}
          >
            {isEnglish ? 'Reciters' : 'جميع القراء'}
          </button>

          <button
            onClick={() => setActiveTab('surahs')}
            className={`flex-1 sm:flex-none h-8 px-4 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'surahs'
                ? 'bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] shadow-2xs'
                : 'text-[#444746] dark:text-[#c4c7c5] hover:bg-black/5 dark:hover:bg-white/5'
            }`}
          >
            {isEnglish ? 'Surahs' : 'سور المصحف'} ({toArabicNumerals(availableSurahList.length)})
          </button>

          <button
            onClick={() => setActiveTab('favorites')}
            className={`flex-1 sm:flex-none h-8 px-4 rounded-full text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'favorites'
                ? 'bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] shadow-2xs'
                : 'text-[#444746] dark:text-[#c4c7c5] hover:bg-black/5 dark:hover:bg-white/5'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>{isEnglish ? 'Favorites' : 'المفضلة'}</span>
          </button>
        </div>

        {/* Search Bar */}
        <AppSearchBar
          value={activeTab === 'surahs' ? surahSearch : reciterSearch}
          onChange={(val) => activeTab === 'surahs' ? setSurahSearch(val) : setReciterSearch(val)}
          placeholder={activeTab === 'surahs' ? (isEnglish ? 'Search surah...' : 'ابحث عن سورة...') : (isEnglish ? 'Search reciter...' : 'ابحث عن قارئ...')}
          size="sm"
          themeStyle={settings.appStyle}
        />
      </div>

      {/* 🌟 3. MAIN CONTENT: RECITERS GRID OR SURAHS LIST */}
      {activeTab === 'reciters' || activeTab === 'favorites' ? (
        /* 🌟 3.1 RECITERS GRID WITH CLEAN MATERIAL 3 BADGES */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
          {filteredReciters.map((reciter) => {
            const isSelected = selectedReciter?.id === reciter.id;
            const isFav = favoriteReciterIds.includes(reciter.id);

            return (
              <motion.div
                key={reciter.id}
                layout
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setSelectedReciter(reciter);
                  setSelectedMoshafIndex(0);
                  setActiveTab('surahs');
                }}
                className={`p-3.5 sm:p-4 rounded-[24px] border transition-all cursor-pointer flex items-center justify-between gap-3 text-start ${
                  isSelected
                    ? 'bg-[#c2e7ff]/30 dark:bg-[#004a77]/30 border-[#0b57d0] shadow-sm'
                    : 'bg-[#f0f4f9] dark:bg-[#1e1f24] hover:bg-[#e4ecf7] dark:hover:bg-[#282a33] border-slate-200/60 dark:border-white/[0.05] shadow-2xs'
                }`}
              >
                {/* Reciter Icon & Info */}
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-[#0b57d0]/10 dark:bg-[#a8c7fa]/10 text-[#0b57d0] dark:text-[#a8c7fa] flex items-center justify-center font-bold text-base shrink-0">
                    <Headphones className="w-5 h-5" />
                  </div>

                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-[#1f1f1f] dark:text-[#e3e3e3] truncate">
                      {reciter.name}
                    </h4>
                    <p className="text-[11px] text-[#747775] dark:text-[#8e918f] truncate mt-0.5">
                      {reciter.moshaf?.[0]?.name || 'المصحف المرتل'}
                    </p>
                  </div>
                </div>

                {/* Favorite Toggle Button */}
                <button
                  type="button"
                  onClick={(e) => toggleFavoriteReciter(reciter.id, e)}
                  className={`p-2 rounded-full transition-colors cursor-pointer shrink-0 ${
                    isFav ? 'text-red-500 bg-red-500/10' : 'text-[#747775] dark:text-[#8e918f] hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                >
                  <Heart className="w-4 h-4" fill={isFav ? "currentColor" : "none"} />
                </button>
              </motion.div>
            );
          })}
        </div>
      ) : (
        /* 🌟 3.2 SURAHS LIST FOR SELECTED RECITER */
        <div className="space-y-3 pt-1">
          {/* Active Reciter Header Bar */}
          <div className="p-4 rounded-[26px] bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.05] shadow-2xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#0b57d0] text-white flex items-center justify-center font-bold text-base shadow-xs">
                <Headphones className="w-5 h-5" />
              </div>
              <div className="text-start">
                <h3 className="text-base font-bold text-[#1f1f1f] dark:text-[#e3e3e3]">
                  {selectedReciter.name}
                </h3>
                <p className="text-xs text-[#747775] dark:text-[#8e918f]">
                  {selectedReciter.moshaf?.[selectedMoshafIndex]?.name || 'تلاوة حفص عن عاصم'}
                </p>
              </div>
            </div>

            <button
              onClick={() => setActiveTab('reciters')}
              className="px-3.5 py-1.5 rounded-full bg-white dark:bg-[#131314] text-[#0b57d0] dark:text-[#a8c7fa] border border-slate-200/60 dark:border-white/[0.06] text-xs font-bold cursor-pointer shadow-2xs hover:bg-slate-50"
            >
              {isEnglish ? 'Change Reciter' : 'تغيير القارئ'}
            </button>
          </div>

          {/* Surahs Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {availableSurahList.map((surah) => {
              const isCurrent = selectedSurah?.number === surah.number;
              const isPlayingCurrent = isCurrent && isPlaying;

              return (
                <div
                  key={surah.number}
                  onClick={() => {
                    if (isCurrent) {
                      togglePlay();
                    } else {
                      setSelectedSurah(surah);
                      setIsPlaying(true);
                    }
                  }}
                  className={`p-3.5 rounded-[20px] border transition-all cursor-pointer flex items-center justify-between gap-3 text-start ${
                    isCurrent
                      ? 'bg-[#c2e7ff]/40 dark:bg-[#004a77]/30 border-[#0b57d0] shadow-sm'
                      : 'bg-[#f0f4f9] dark:bg-[#1e1f24] hover:bg-[#e4ecf7] dark:hover:bg-[#282a33] border-slate-200/60 dark:border-white/[0.04] shadow-2xs'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/5 font-bold text-xs flex items-center justify-center text-[#747775] dark:text-[#8e918f]">
                      {toArabicNumerals(surah.number)}
                    </span>
                    <div>
                      <h4 className="text-sm font-bold font-amiri text-[#1f1f1f] dark:text-[#e3e3e3]">
                        سورة {surah.name}
                      </h4>
                      <p className="text-[11px] text-[#747775] dark:text-[#8e918f]">
                        {surah.englishName} • {surah.numberOfAyahs} {isEnglish ? 'Ayahs' : 'آية'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-all shadow-2xs ${
                      isPlayingCurrent
                        ? 'bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49]'
                        : 'bg-white dark:bg-[#131314] text-[#1f1f1f] dark:text-[#e3e3e3]'
                    }`}
                  >
                    {isPlayingCurrent ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ms-0.5" />}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 🌟 4. PERSISTENT MATERIAL 3 BOTTOM AUDIO CAPSULE PLAYER */}
      {selectedSurah && (
        <div className="fixed bottom-20 left-3 right-3 sm:left-auto sm:right-auto sm:max-w-xl sm:mx-auto z-[200]">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="p-3.5 sm:p-4 rounded-[28px] bg-white/95 dark:bg-[#1e1f24]/95 backdrop-blur-xl border border-slate-200/80 dark:border-white/[0.08] shadow-2xl space-y-2.5"
          >
            {/* Top row: Icon + Surah info + Action buttons */}
            <div className="flex items-center justify-between gap-3">
              <div 
                className="flex items-center gap-2.5 min-w-0 text-start flex-1"
              >
                <div className={`w-10 h-10 rounded-2xl bg-[#0b57d0] text-white flex items-center justify-center font-bold text-xs shrink-0 ${
                  isPlaying ? 'ring-2 ring-emerald-500 animate-pulse' : ''
                }`}>
                  <Music className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-[#1f1f1f] dark:text-[#e3e3e3] truncate">
                    سورة {selectedSurah.name} ({selectedSurah.englishName})
                  </h4>
                  <p className="text-[11px] text-[#747775] dark:text-[#8e918f] truncate">
                    {selectedReciter.name}
                  </p>
                </div>
              </div>

              {/* Player Mini Controls */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={handleSkipPrev}
                  className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/5 text-[#444746] dark:text-[#c4c7c5] cursor-pointer"
                >
                  <SkipBack className="w-4 h-4" />
                </button>

                <button
                  onClick={togglePlay}
                  className="w-10 h-10 rounded-full bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] flex items-center justify-center shadow-md cursor-pointer active:scale-95"
                >
                  {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ms-0.5" />}
                </button>

                <button
                  onClick={handleSkipNext}
                  className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/5 text-[#444746] dark:text-[#c4c7c5] cursor-pointer"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Seek bar */}
            <div className="flex items-center gap-2 pt-0.5">
              <span className="text-[10px] font-mono text-[#747775] dark:text-[#8e918f]">
                {formatTime(currentTime)}
              </span>
              <input
                type="range"
                min={0}
                max={duration || 100}
                value={currentTime}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  if (audioRef.current) {
                    audioRef.current.currentTime = val;
                    setCurrentTime(val);
                  }
                }}
                className="flex-1 h-1.5 bg-slate-200 dark:bg-zinc-800 rounded-full appearance-none accent-[#0b57d0] cursor-pointer"
              />
              <span className="text-[10px] font-mono text-[#747775] dark:text-[#8e918f]">
                {formatTime(duration)}
              </span>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default AudioQuranTab;
