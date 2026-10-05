import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BookOpen, Play, Pause, Search, ChevronLeft, Headphones, 
  Star, Sparkles, Clock, Volume2, FastForward, Rewind, ArrowRight,
  Bookmark, X, List, Share2, Download, RotateCcw, Check
} from 'lucide-react';
import { getSurahList } from '../../services/quranService';
import { toArabicNumerals } from '../../translations';
import type { SurahSummary } from '../../types';
import { AppSearchBar } from '../ui/AppSearchBar';
import { M3_SPRINGS } from '../../utils/m3Motion';
import CardShareModal, { CardShareData } from '../share/CardShareModal';

interface TafsirAudio {
  id: number;
  tafsir_id: number;
  name: string;
  url: string;
  sura_id: number;
}

const PLAYBACK_SPEEDS = [0.75, 1, 1.25, 1.5, 2];

interface TafsirTabProps {
  onBack: () => void;
  isEnglish?: boolean;
}

export const TafsirTab: React.FC<TafsirTabProps> = ({ onBack, isEnglish = false }) => {
  const [tafsirData, setTafsirData] = useState<TafsirAudio[]>([]);
  const [surahList, setSurahList] = useState<SurahSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSurah, setSelectedSurah] = useState<number | null>(null);
  const [currentPlaying, setCurrentPlaying] = useState<string | null>(null);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [progress, setProgress] = useState(0);
  const [currentTimeDisplay, setCurrentTimeDisplay] = useState('0:00');
  const [durationDisplay, setDurationDisplay] = useState('0:00');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [shareCardData, setShareCardData] = useState<CardShareData | null>(null);
  const [isCardShareOpen, setIsCardShareOpen] = useState(false);

  // Bookmarks state
  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('ajar_tafsir_bookmarks') || '[]');
    } catch {
      return [];
    }
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    localStorage.setItem('ajar_tafsir_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2800);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [tafsirRes, surahs] = await Promise.all([
          fetch('https://www.mp3quran.net/api/v3/tafsir?language=ar'),
          getSurahList()
        ]);
        const data = await tafsirRes.json();
        setTafsirData(data.tafasir?.soar || []);
        setSurahList(surahs || []);
      } catch (error) {
        console.error('Error fetching tafsir data:', error);
        showToast(isEnglish ? 'Could not load audio tafsir data' : 'تعذر جلب بيانات التفسير الصوتي من الخادم.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    
    audioRef.current = new Audio();
    const audio = audioRef.current;
    
    const updateProgress = () => {
      if (audio.duration) {
        setProgress((audio.currentTime / audio.duration) * 100);
        
        const curM = Math.floor(audio.currentTime / 60);
        const curS = Math.floor(audio.currentTime % 60).toString().padStart(2, '0');
        setCurrentTimeDisplay(`${curM}:${curS}`);

        const durM = Math.floor(audio.duration / 60);
        const durS = Math.floor(audio.duration % 60).toString().padStart(2, '0');
        setDurationDisplay(`${durM}:${durS}`);
      }
    };

    const handleEnded = () => {
      setCurrentPlaying(null);
      setProgress(0);
    };
    
    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('ended', handleEnded);
    
    return () => {
      audio.removeEventListener('timeupdate', updateProgress);
      audio.removeEventListener('ended', handleEnded);
      audio.pause();
      audio.src = '';
    };
  }, [isEnglish]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackSpeed;
    }
  }, [playbackSpeed]);

  const playAudio = (url: string) => {
    const audio = audioRef.current;
    if (!audio) return;

    if (currentPlaying === url) {
      if (audio.paused) {
        audio.play().catch(err => console.log(err));
      } else {
        audio.pause();
        setCurrentPlaying(null);
      }
    } else {
      audio.src = url;
      audio.playbackRate = playbackSpeed;
      audio.play()
        .then(() => {
          setCurrentPlaying(url);
          if ('vibrate' in navigator) navigator.vibrate(10);
        })
        .catch(err => {
          console.error("Audio playback error:", err);
          showToast(isEnglish ? "Could not play this audio track" : "عذراً، تعذر تشغيل هذا المقطع الصوتي");
        });
    }
  };

  const handleShareCard = (trackName?: string) => {
    const title = trackName || currentTrackName || (isEnglish ? 'Tafsir Lesson' : 'درس في التفسير القرآني');
    setShareCardData({
      type: 'general',
      title: title,
      subtitle: isEnglish ? 'Quranic Tafsir & Contemplation' : 'التفسير القرآني وتدبر آيات الله',
      content: `« دروس التفسير والتدبر لكتاب الله العظيم »\n${title}`,
      source: 'موسوعة التفسير • تطبيق آجر',
      badge: isEnglish ? 'Tafsir Lesson' : 'درس تفسير',
    });
    setIsCardShareOpen(true);
  };

  const skipTime = (amount: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime += amount;
      if ('vibrate' in navigator) navigator.vibrate(8);
    }
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (audioRef.current && audioRef.current.duration) {
      const val = parseFloat(e.target.value);
      const newTime = (val / 100) * audioRef.current.duration;
      audioRef.current.currentTime = newTime;
      setProgress(val);
    }
  };

  const toggleBookmark = (url: string) => {
    if ('vibrate' in navigator) navigator.vibrate(12);
    const isExists = bookmarks.includes(url);
    if (isExists) {
      setBookmarks(prev => prev.filter(b => b !== url));
      showToast(isEnglish ? 'Removed from saved lessons' : 'تمت الإزالة من المحفوظات');
    } else {
      setBookmarks(prev => [...prev, url]);
      showToast(isEnglish ? 'Saved to lesson bookmarks' : 'تم الحفظ في محفوظات الدروس التفسيرية');
    }
  };

  const groupedData = useMemo(() => {
    return tafsirData.reduce((acc, item) => {
      if (!acc[item.sura_id]) acc[item.sura_id] = [];
      acc[item.sura_id].push(item);
      return acc;
    }, {} as Record<number, TafsirAudio[]>);
  }, [tafsirData]);

  const filteredSurahs = useMemo(() => {
    return surahList.filter(s => 
      (s.name.includes(searchQuery) || s.number.toString() === searchQuery) &&
      groupedData[s.number]
    );
  }, [surahList, searchQuery, groupedData]);

  const selectedSurahName = useMemo(() => {
    return surahList.find(s => s.number === selectedSurah)?.name || '';
  }, [surahList, selectedSurah]);

  const currentTrackName = useMemo(() => {
    if (!currentPlaying) return '';
    return tafsirData.find(d => d.url === currentPlaying)?.name || '';
  }, [tafsirData, currentPlaying]);

  return (
    <div 
      className="flex flex-col min-h-screen pb-36 pt-2 px-3.5 sm:px-6 max-w-4xl mx-auto w-full select-none bg-[#f8fafd] dark:bg-[#131314] text-[#1f1f1f] dark:text-[#e3e3e3] font-sans transition-colors relative" 
      dir={isEnglish ? 'ltr' : 'rtl'}
    >
      
      {/* 🌟 1. GOOGLE MATERIAL 3 TOP APP BAR */}
      <header className="w-full flex items-center justify-between gap-3 pt-2 pb-2">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              if (selectedSurah) {
                setSelectedSurah(null);
              } else {
                onBack();
              }
            }}
            className="w-10 h-10 rounded-full flex items-center justify-center bg-[#f0f4f9] hover:bg-[#e4ecf7] dark:bg-[#1e1f24] dark:hover:bg-[#282a33] text-[#444746] dark:text-[#c4c7c5] transition-colors cursor-pointer active:scale-95 border border-slate-200/60 dark:border-white/[0.04] shadow-2xs"
            aria-label="Back"
          >
            <ArrowRight className="w-4 h-4 rtl:rotate-0 ltr:rotate-180" />
          </button>
          
          <div className="flex flex-col text-start">
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1f1f1f] dark:text-[#e3e3e3]">
                {selectedSurah ? (isEnglish ? `Surah ${selectedSurahName} Tafsir` : `تفسير سورة ${selectedSurahName}`) : (isEnglish ? 'Audio Tafsir Library' : 'التفسير الصوتي الميسر')}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff]">
                {isEnglish ? 'Tabari Tafsir' : 'تفسير الطبري'}
              </span>
            </div>
            <p className="text-xs font-medium text-[#747775] dark:text-[#8e918f] mt-0.5">
              {isEnglish ? 'Complete audio explanation of the Holy Quran surahs' : 'سلاسل وشروح صوتية لآيات وسور القرآن الكريم'}
            </p>
          </div>
        </div>

        {bookmarks.length > 0 && (
          <div className="flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-full bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.04] text-[#0b57d0] dark:text-[#a8c7fa]">
            <Bookmark className="w-3.5 h-3.5 fill-current" />
            <span>{toArabicNumerals(bookmarks.length)}</span>
          </div>
        )}
      </header>

      {/* Floating Toast Notification */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.95 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-[300] bg-[#1f1f1f]/95 dark:bg-white/95 text-white dark:text-[#1f1f1f] px-4 py-2 rounded-full shadow-2xl text-xs font-bold flex items-center gap-2 border border-white/20 dark:border-black/10 backdrop-blur-md"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 🌟 2. M3 HERO CARD */}
      {!selectedSurah && (
        <motion.div
          layout
          transition={M3_SPRINGS.expressiveSpatial}
          className="w-full mt-2 rounded-[28px] p-5 sm:p-6 bg-[#f0f4f9] dark:bg-[#1e1f24] border border-slate-200/60 dark:border-white/[0.05] shadow-2xs relative overflow-hidden flex items-center justify-between gap-4"
        >
          <div className="text-start space-y-1 z-10 min-w-0 flex-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0b57d0] dark:text-[#a8c7fa] bg-[#c2e7ff] dark:bg-[#004a77] px-2.5 py-0.5 rounded-full inline-block">
              {isEnglish ? 'Audio Library' : 'المكتبة الصوتية المسموعة'}
            </span>
            <h2 className="text-lg sm:text-xl font-black font-amiri text-[#1f1f1f] dark:text-[#e3e3e3] pt-1">
              {isEnglish ? 'Listen & Contemplate the Quran' : 'استمع وتدبر معاني آيات الذكر الحكيم'}
            </h2>
            <p className="text-xs text-[#444746] dark:text-[#c4c7c5] font-medium leading-relaxed">
              {isEnglish ? 'High fidelity recordings explained surah by surah according to classic authentic tafsir.' : 'تسجيلات صوتية نقية تشرح السور آية بآية وفق أوثق كتب التفسير بالمأثور.'}
            </p>
          </div>

          <div className="w-14 h-14 rounded-[20px] bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49] flex items-center justify-center shrink-0 shadow-2xs">
            <Headphones className="w-7 h-7" />
          </div>
        </motion.div>
      )}

      {/* 🌟 3. UNIFIED SEARCH BAR */}
      {!selectedSurah && (
        <div className="mt-3.5 w-full">
          <AppSearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder={isEnglish ? 'Search surah name or number...' : 'ابحث باسم السورة أو رقمها...'}
            size="sm"
          />
        </div>
      )}

      {/* 🌟 4. SURAHS LIST / SELECTED SURAH TRACKS */}
      <div className="mt-4 space-y-3">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-8 h-8 rounded-full border-2 border-[#0b57d0] border-t-transparent animate-spin" />
            <p className="text-xs font-bold text-[#747775] dark:text-[#8e918f]">
              {isEnglish ? 'Connecting to tafsir database...' : 'جاري الاتصال بقاعدة بيانات التفاسير...'}
            </p>
          </div>
        ) : !selectedSurah ? (
          /* Grid of Surahs */
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {filteredSurahs.map(surah => {
              const count = groupedData[surah.number]?.length || 0;
              return (
                <button
                  key={surah.number}
                  type="button"
                  onClick={() => {
                    if ('vibrate' in navigator) navigator.vibrate(8);
                    setSelectedSurah(surah.number);
                  }}
                  className="p-3.5 rounded-[22px] bg-[#f0f4f9] dark:bg-[#1e1f24] hover:bg-[#e4ecf7] dark:hover:bg-[#282a33] border border-slate-200/60 dark:border-white/[0.05] shadow-2xs flex items-center justify-between text-start transition-all cursor-pointer active:scale-[0.98]"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div className="w-10 h-10 rounded-[14px] bg-[#c2e7ff] dark:bg-[#004a77] text-[#001d35] dark:text-[#c2e7ff] font-bold font-mono text-sm flex items-center justify-center shrink-0 shadow-2xs">
                      {toArabicNumerals(surah.number)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base font-bold font-amiri text-[#1f1f1f] dark:text-[#e3e3e3] truncate">
                        {isEnglish ? `Surah ${surah.name}` : `سورة ${surah.name}`}
                      </h3>
                      <p className="text-[11px] font-medium text-[#747775] dark:text-[#8e918f]">
                        {toArabicNumerals(count)} {isEnglish ? 'audio lessons' : 'دروس صوتية'}
                      </p>
                    </div>
                  </div>

                  <ChevronLeft className="w-4 h-4 text-[#747775] dark:text-[#8e918f] rtl:rotate-0 ltr:rotate-180 shrink-0" />
                </button>
              );
            })}
          </div>
        ) : (
          /* Tracks for Selected Surah */
          <div className="space-y-2.5">
            <div className="p-4 rounded-[22px] bg-[#e8f0fe] dark:bg-[#004a77]/25 border border-[#d3e3fd] dark:border-[#a8c7fa]/20 flex items-center justify-between gap-3 text-start">
              <div>
                <h3 className="text-base font-black font-amiri text-[#041e49] dark:text-[#c2e7ff]">
                  {isEnglish ? `Audio Lessons for Surah ${selectedSurahName}` : `الدروس التفسيرية لسورة ${selectedSurahName}`}
                </h3>
                <p className="text-xs font-medium text-[#0b57d0] dark:text-[#a8c7fa] mt-0.5">
                  {toArabicNumerals(groupedData[selectedSurah]?.length || 0)} {isEnglish ? 'Recorded Lessons' : 'مقطع صوتي متسلسل'}
                </p>
              </div>

              <button
                onClick={() => setSelectedSurah(null)}
                className="px-3 py-1 rounded-full bg-white dark:bg-[#1e1f24] text-xs font-bold text-[#0b57d0] dark:text-[#a8c7fa] shadow-2xs cursor-pointer active:scale-95"
              >
                {isEnglish ? 'All Surahs' : 'كافة السور'}
              </button>
            </div>

            {groupedData[selectedSurah]?.map((item, idx) => {
              const isPlaying = currentPlaying === item.url;
              const isSaved = bookmarks.includes(item.url);

              return (
                <div
                  key={item.id}
                  onClick={() => playAudio(item.url)}
                  className={`p-3.5 rounded-[22px] border transition-all cursor-pointer flex items-center justify-between gap-3 text-start ${
                    isPlaying
                      ? 'bg-[#c2e7ff] dark:bg-[#004a77] border-[#7fcfff] dark:border-[#a8c7fa]/40 shadow-2xs'
                      : 'bg-[#f0f4f9] dark:bg-[#1e1f24] hover:bg-[#e4ecf7] dark:hover:bg-[#282a33] border-slate-200/60 dark:border-white/[0.05]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        playAudio(item.url);
                      }}
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-transform active:scale-95 shadow-2xs ${
                        isPlaying
                          ? 'bg-[#001d35] text-[#c2e7ff]'
                          : 'bg-[#0b57d0] dark:bg-[#a8c7fa] text-white dark:text-[#041e49]'
                      }`}
                    >
                      {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current ms-0.5" />}
                    </button>

                    <div className="min-w-0 flex-1">
                      <h4 className={`text-sm font-bold font-amiri truncate ${
                        isPlaying ? 'text-[#001d35] dark:text-[#c2e7ff]' : 'text-[#1f1f1f] dark:text-[#e3e3e3]'
                      }`}>
                        {item.name || `${isEnglish ? 'Lesson' : 'الدرس'} ${toArabicNumerals(idx + 1)}`}
                      </h4>
                      <p className={`text-[11px] font-medium ${
                        isPlaying ? 'text-[#003355] dark:text-[#a8c7fa]' : 'text-[#747775] dark:text-[#8e918f]'
                      }`}>
                        {isEnglish ? 'Tafsir Tabari' : 'تفسير الإمام الطبري'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleBookmark(item.url);
                    }}
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                      isSaved
                        ? 'text-amber-500 bg-amber-500/15'
                        : 'text-[#747775] dark:text-[#8e918f] hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" fill={isSaved ? "currentColor" : "none"} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 🌟 5. DOCKED M3 FLOATING AUDIO PLAYER */}
      <AnimatePresence>
        {currentPlaying && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            transition={M3_SPRINGS.expressiveSpatial}
            className="fixed bottom-20 left-3.5 right-3.5 sm:left-auto sm:right-auto sm:w-[480px] sm:max-w-full z-[150] rounded-[24px] p-4 bg-[#1f1f1f]/95 dark:bg-[#282a33]/95 border border-white/10 text-white shadow-2xl backdrop-blur-xl"
            dir={isEnglish ? 'ltr' : 'rtl'}
          >
            <div className="flex items-center justify-between gap-3 mb-2">
              <div className="min-w-0 flex-1 text-start">
                <span className="text-[10px] font-bold text-amber-300 block uppercase tracking-wider">
                  {isEnglish ? 'Now Playing' : 'جاري الاستماع للدرس'}
                </span>
                <h4 className="text-xs font-bold font-amiri text-white leading-snug break-words">
                  {currentTrackName || (isEnglish ? 'Tafsir Lesson' : 'درس تفسيري')}
                </h4>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => handleShareCard()}
                  className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                  title={isEnglish ? 'Share as Islamic Card' : 'مشاركة كبطاقة مصممة'}
                >
                  <Share2 className="w-3.5 h-3.5" />
                </button>

                {/* Playback speed selector */}
                <button
                  onClick={() => {
                    const currentIdx = PLAYBACK_SPEEDS.indexOf(playbackSpeed);
                    const nextSpeed = PLAYBACK_SPEEDS[(currentIdx + 1) % PLAYBACK_SPEEDS.length];
                    setPlaybackSpeed(nextSpeed);
                    if ('vibrate' in navigator) navigator.vibrate(8);
                  }}
                  className="px-2 py-0.5 rounded-full bg-white/15 text-[10px] font-mono font-bold hover:bg-white/25 cursor-pointer"
                >
                  {playbackSpeed}x
                </button>
              </div>
            </div>

            {/* Slider progress */}
            <div className="space-y-1 mb-2">
              <input
                type="range"
                min={0}
                max={100}
                value={progress}
                onChange={handleProgressChange}
                className="w-full h-1.5 bg-white/20 rounded-lg appearance-none cursor-pointer accent-amber-400"
              />
              <div className="flex justify-between text-[10px] font-mono opacity-70">
                <span>{currentTimeDisplay}</span>
                <span>{durationDisplay}</span>
              </div>
            </div>

            {/* Audio Action Buttons */}
            <div className="flex items-center justify-center gap-4">
              <button
                onClick={() => skipTime(-10)}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer text-xs flex items-center gap-1 font-mono"
                title="-10s"
              >
                <Rewind className="w-3.5 h-3.5" />
                <span>10s</span>
              </button>

              <button
                onClick={() => playAudio(currentPlaying)}
                className="w-10 h-10 rounded-full bg-amber-400 text-black flex items-center justify-center font-bold shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer"
              >
                {audioRef.current?.paused ? <Play className="w-4 h-4 fill-current ms-0.5" /> : <Pause className="w-4 h-4" />}
              </button>

              <button
                onClick={() => skipTime(10)}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer text-xs flex items-center gap-1 font-mono"
                title="+10s"
              >
                <FastForward className="w-3.5 h-3.5" />
                <span>10s</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Islamic Card Share Modal */}
      <CardShareModal
        isOpen={isCardShareOpen}
        onClose={() => setIsCardShareOpen(false)}
        data={shareCardData}
        isEnglish={isEnglish}
      />
    </div>
  );
};

export default TafsirTab;
