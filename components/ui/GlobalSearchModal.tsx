import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, X, BookOpen, Heart, Activity, Map, Calendar, Settings, 
  ChevronLeft, Sparkles, AlertCircle, Quote
} from 'lucide-react';
import { AppSearchBar } from './AppSearchBar';
import { Tab, Ayah } from '../../types';
import { searchAyahs, getSurahList } from '../../services/quranService';
import { HISNUL_MUSLIM_DUAS, ASMA_UL_HUSNA, HADITHS } from '../../constants';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { matchesSurahQuery, normalizeArabicText } from '../../utils/arabicUtils';
import { triggerHaptic } from '../../utils/haptics';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (tab: Tab, params?: any) => void;
}

type ScopeFilter = 'all' | 'quran' | 'duas' | 'hadith' | 'asma' | 'tools';

const SEARCH_ITEMS = [
  { id: 'quran', title: 'القرآن الكريم', category: 'الأقسام الرئيسية', icon: BookOpen, type: 'tab', target: 'quran' },
  { id: 'duas', title: 'الأذكار والدعاء', category: 'الأقسام الرئيسية', icon: Heart, type: 'tab', target: 'duas' },
  { id: 'tasbih', title: 'السبحة الإلكترونية', category: 'الأقسام الرئيسية', icon: Activity, type: 'tab', target: 'tasbih' },
  { id: 'asmaul_husna', title: 'أسماء الله الحسنى', category: 'أدوات', icon: Sparkles, type: 'action', target: 'asmaul_husna' },
  { id: 'qibla', title: 'اتجاه القبلة', category: 'أدوات', icon: Map, type: 'action', target: 'qibla' },
  { id: 'calendar', title: 'التقويم الهجري', category: 'أدوات', icon: Calendar, type: 'action', target: 'calendar' },
  { id: 'settings', title: 'الإعدادات', category: 'النظام', icon: Settings, type: 'tab', target: 'settings' },
];

const SUGGESTION_CHIPS = [
  { label: 'سورة مريم', icon: '📖' },
  { label: 'سورة الكهف', icon: '✨' },
  { label: 'آية الكرسي', icon: '🌟' },
  { label: 'دعاء الاستخارة', icon: '🤲' },
  { label: 'اتجاه القبلة', icon: '🧭' },
  { label: 'التقويم الهجري', icon: '📅' }
];

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ isOpen, onClose, onNavigate }) => {
  useBodyScrollLock(isOpen);
  const [query, setQuery] = useState('');
  const [selectedScope, setSelectedScope] = useState<ScopeFilter>('all');
  const [isSearching, setIsSearching] = useState(false);
  
  // Results state
  const [toolsResults, setToolsResults] = useState<typeof SEARCH_ITEMS>([]);
  const [surahResults, setSurahResults] = useState<any[]>([]);
  const [ayahResults, setAyahResults] = useState<Ayah[]>([]);
  const [duaResults, setDuaResults] = useState<any[]>([]);
  const [asmaResults, setAsmaResults] = useState<any[]>([]);
  const [hadithResults, setHadithResults] = useState<any[]>([]);

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setSelectedScope('all');
      clearResults();
    }
  }, [isOpen]);

  const clearResults = () => {
    setToolsResults([]);
    setSurahResults([]);
    setAyahResults([]);
    setDuaResults([]);
    setAsmaResults([]);
    setHadithResults([]);
  };

  useEffect(() => {
    const fetchResults = async () => {
      const q = query.trim().toLowerCase();
      if (!q) {
        clearResults();
        return;
      }

      const normQ = normalizeArabicText(q);

      // 1. Tools
      if (selectedScope === 'all' || selectedScope === 'tools') {
        const tools = SEARCH_ITEMS.filter(item => 
          item.title.toLowerCase().includes(q) || 
          item.category.toLowerCase().includes(q) ||
          normalizeArabicText(item.title).includes(normQ)
        );
        setToolsResults(tools);
      } else {
        setToolsResults([]);
      }

      // 2. Surahs
      if (selectedScope === 'all' || selectedScope === 'quran') {
        const quranList = await getSurahList();
        const surahs = quranList.filter(s => matchesSurahQuery(s, q));
        setSurahResults(surahs.slice(0, 6));
      } else {
        setSurahResults([]);
      }

      // 3. Duas
      if (selectedScope === 'all' || selectedScope === 'duas') {
        const duas: any[] = [];
        HISNUL_MUSLIM_DUAS.forEach(category => {
          const matches = category.duas.filter(d => 
            normalizeArabicText(d.ARABIC_TEXT).includes(normQ) || 
            d.TRANSLATED_TEXT?.toLowerCase().includes(q)
          );
          if (matches.length > 0) {
            duas.push(...matches.map(m => ({ ...m, categoryTitle: category.TITLE, categoryId: category.ID })));
          } else if (normalizeArabicText(category.TITLE).includes(normQ)) {
            duas.push(...category.duas.map(m => ({ ...m, categoryTitle: category.TITLE, categoryId: category.ID })));
          }
        });
        setDuaResults(duas.slice(0, 6));
      } else {
        setDuaResults([]);
      }

      // 4. Asmaul Husna
      if (selectedScope === 'all' || selectedScope === 'asma') {
        const asma = ASMA_UL_HUSNA.filter(a => 
          normalizeArabicText(a.arabic).includes(normQ) || 
          normalizeArabicText(a.meaning).includes(normQ)
        );
        setAsmaResults(asma.slice(0, 6));
      } else {
        setAsmaResults([]);
      }

      // 5. Hadith
      if (selectedScope === 'all' || selectedScope === 'hadith') {
        const hadiths = HADITHS.filter(h => 
          normalizeArabicText(h.arabic).includes(normQ) || 
          normalizeArabicText(h.category).includes(normQ)
        );
        setHadithResults(hadiths.slice(0, 6));
      } else {
        setHadithResults([]);
      }

      // 6. Ayahs
      if ((selectedScope === 'all' || selectedScope === 'quran') && q.length >= 3) {
        setIsSearching(true);
        try {
          const ayahs = await searchAyahs(q);
          setAyahResults(ayahs.slice(0, 10));
        } catch {
          setAyahResults([]);
        } finally {
          setIsSearching(false);
        }
      } else {
        setAyahResults([]);
      }
    };

    const debounceTimer = setTimeout(fetchResults, 280);
    return () => clearTimeout(debounceTimer);
  }, [query, selectedScope]);

  // Precise Navigation to specific content
  const handleSelectSurah = (surahNumber: number) => {
    triggerHaptic('impact');
    onNavigate('quran', { surahNumber, targetSurah: surahNumber });
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('open-surah', { detail: { surahNumber } }));
    }, 40);
    onClose();
  };

  const handleSelectAyah = (ayah: Ayah) => {
    triggerHaptic('impact');
    const surahNum = ayah.surah?.number || (ayah as any).surahNumber || 1;
    onNavigate('quran', { surahNumber: surahNum, targetSurah: surahNum, ayahNumber: ayah.numberInSurah });
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent('open-surah', { detail: { surahNumber: surahNum, ayahNumber: ayah.numberInSurah } }));
    }, 40);
    onClose();
  };

  const handleSelectDua = (dua: any) => {
    triggerHaptic('impact');
    onNavigate('duas', { duaId: dua.ID, categoryId: dua.categoryId });
    onClose();
  };

  const handleSelectTool = (item: typeof SEARCH_ITEMS[0]) => {
    triggerHaptic('impact');
    if (item.type === 'tab') {
      onNavigate(item.target as Tab);
    } else {
      onNavigate('home', { view: item.target });
    }
    onClose();
  };

  const totalResultsCount = 
    toolsResults.length + surahResults.length + ayahResults.length + 
    duaResults.length + asmaResults.length + hadithResults.length;

  const hasResults = totalResultsCount > 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[1000] flex flex-col pt-10 sm:pt-14 px-3 sm:px-4 bg-black/80 backdrop-blur-md transition-all duration-300" dir="rtl">
          {/* Backdrop Click */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 cursor-pointer"
            onClick={onClose}
          />
          
          {/* Clean, Subtle Dark Modal */}
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="relative z-10 w-full max-w-2xl mx-auto bg-[#101116] border border-white/10 dark:border-purple-500/25 rounded-[28px] shadow-2xl overflow-hidden flex flex-col max-h-[86vh]"
          >
            {/* Header: Clean & Simple "Finder" */}
            <div className="px-4.5 py-3 bg-[#161720] border-b border-white/10 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 text-purple-400" />
                <span className="text-sm font-bold text-white font-sans">
                  Finder
                </span>
              </div>

              {/* Simple X close icon button */}
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  onClose();
                }}
                className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer active:scale-90 transition-all"
                title="إغلاق"
              >
                <X className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>

            {/* Search Input Bar */}
            <div className="p-3.5 sm:p-4 bg-[#101116] border-b border-white/10 space-y-2.5 shrink-0">
              <AppSearchBar 
                value={query}
                onChange={setQuery}
                placeholder="ابحث عن سورة، آية، دعاء، أو أداة..."
                autoFocus={true}
                resultCount={totalResultsCount}
              />

              {/* Scope Category Filter Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 text-start">
                {[
                  { id: 'all' as ScopeFilter, label: 'الكل' },
                  { id: 'quran' as ScopeFilter, label: 'القرآن' },
                  { id: 'duas' as ScopeFilter, label: 'الأدعية' },
                  { id: 'hadith' as ScopeFilter, label: 'الأحاديث' },
                  { id: 'asma' as ScopeFilter, label: 'الأسماء الحسنى' },
                  { id: 'tools' as ScopeFilter, label: 'الأدوات' }
                ].map((scope) => {
                  const isActive = selectedScope === scope.id;
                  return (
                    <button
                      key={scope.id}
                      type="button"
                      onClick={() => {
                        triggerHaptic('selection');
                        setSelectedScope(scope.id);
                      }}
                      className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer border ${
                        isActive
                          ? 'bg-purple-600 text-white border-purple-400 shadow-sm'
                          : 'bg-white/5 hover:bg-white/10 text-slate-300 border-white/10'
                      }`}
                    >
                      {scope.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Scrollable Results List */}
            <div className="flex-1 overflow-y-auto overscroll-contain touch-pan-y no-scrollbar p-3.5 sm:p-4 bg-[#0c0d12] space-y-3.5">
              {query.trim() === '' ? (
                /* Idle Screen */
                <div className="py-8 px-2 text-center flex flex-col items-center justify-center space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-300">
                    <Search size={22} />
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-white font-sans">
                      Finder
                    </h3>
                    <p className="text-xs text-slate-400 max-w-sm mt-1 leading-relaxed font-sans">
                      ابحث مباشرة عن أي سورة أو آية أو دعاء أو حديث للانتقال إليه فوراً.
                    </p>
                  </div>

                  {/* Quick Suggestions */}
                  <div className="w-full max-w-md pt-2">
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      {SUGGESTION_CHIPS.map((chip, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            triggerHaptic('light');
                            setQuery(chip.label);
                          }}
                          className="px-3 py-1.5 rounded-full bg-white/5 hover:bg-purple-600/20 border border-white/10 hover:border-purple-400/40 text-slate-200 text-xs font-medium flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                        >
                          <span>{chip.icon}</span>
                          <span>{chip.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : !hasResults && !isSearching ? (
                /* No Results */
                <div className="py-12 text-center flex flex-col items-center justify-center space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-slate-800/60 border border-white/10 flex items-center justify-center text-slate-400">
                    <AlertCircle size={20} />
                  </div>
                  <p className="text-sm font-bold text-white">لا توجد نتائج لـ "{query}"</p>
                  <p className="text-xs text-slate-400">تأكد من كتابة الكلمة بشكل صحيح أو اختر تصنيفاً آخر.</p>
                </div>
              ) : (
                /* Results */
                <div className="space-y-3 text-start">
                  {isSearching && (
                    <div className="p-2.5 text-center text-xs text-purple-300 font-medium animate-pulse flex items-center justify-center gap-2 bg-purple-950/30 rounded-xl border border-purple-500/20">
                      <span>جاري البحث في الآيات الكريمة...</span>
                    </div>
                  )}

                  {/* Surahs (Instant Jump!) */}
                  {surahResults.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-bold text-purple-400 px-1 block">
                        السور القرآنية ({surahResults.length})
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {surahResults.map((surah, idx) => (
                          <button
                            key={`surah-${idx}`}
                            type="button"
                            onClick={() => handleSelectSurah(surah.number)}
                            className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 hover:bg-purple-950/40 border border-white/10 hover:border-purple-500/30 transition-all cursor-pointer group text-start active:scale-98"
                          >
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-lg bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-300 font-mono font-bold text-xs">
                                {surah.number}
                              </div>
                              <div>
                                <div className="text-sm font-bold text-white group-hover:text-purple-200 transition-colors">
                                  سورة {surah.name}
                                </div>
                                <div className="text-[11px] text-slate-400">
                                  {surah.englishName} • {surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-1 text-xs text-purple-300 font-medium">
                              <span>فتح</span>
                              <ChevronLeft size={14} />
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Ayahs (Instant Jump!) */}
                  {ayahResults.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-bold text-indigo-400 px-1 block">
                        الآيات الكريمة ({ayahResults.length})
                      </span>
                      <div className="space-y-1.5">
                        {ayahResults.map((ayah, idx) => (
                          <button
                            key={`ayah-${idx}`}
                            type="button"
                            onClick={() => handleSelectAyah(ayah)}
                            className="w-full p-3 rounded-xl bg-white/5 hover:bg-indigo-950/30 border border-white/10 hover:border-indigo-500/30 transition-all cursor-pointer group text-start active:scale-98 space-y-1.5 block"
                          >
                            <p 
                              className="text-base font-amiri text-white leading-relaxed break-words"
                              dangerouslySetInnerHTML={{ 
                                __html: ayah.text.replace(
                                  new RegExp(query, 'gi'), 
                                  match => `<span class="bg-purple-500/30 text-purple-200 px-1 rounded font-bold">${match}</span>`
                                ) 
                              }}
                            />
                            <div className="flex items-center justify-between text-xs text-indigo-300">
                              <span>{ayah.surah?.name} - آية {ayah.numberInSurah}</span>
                              <div className="flex items-center gap-0.5">
                                <span>قراءة بالمصحف</span>
                                <ChevronLeft size={14} />
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Duas */}
                  {duaResults.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-bold text-rose-400 px-1 block">
                        الأدعية والأذكار ({duaResults.length})
                      </span>
                      <div className="space-y-1.5">
                        {duaResults.map((dua, idx) => (
                          <button
                            key={`dua-${idx}`}
                            type="button"
                            onClick={() => handleSelectDua(dua)}
                            className="w-full p-3 rounded-xl bg-white/5 hover:bg-rose-950/30 border border-white/10 hover:border-rose-500/30 transition-all cursor-pointer group text-start active:scale-98 space-y-1.5 block"
                          >
                            <p className="text-sm font-amiri text-white leading-relaxed break-words">{dua.ARABIC_TEXT}</p>
                            <div className="flex items-center justify-between text-xs text-rose-300">
                              <span>{dua.categoryTitle}</span>
                              <ChevronLeft size={14} />
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Tools */}
                  {toolsResults.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-bold text-purple-300 px-1 block">
                        الأدوات والأقسام ({toolsResults.length})
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {toolsResults.map((item, idx) => {
                          const Icon = item.icon;
                          return (
                            <button
                              key={`tool-${idx}`}
                              type="button"
                              onClick={() => handleSelectTool(item)}
                              className="flex items-center justify-between p-2.5 rounded-xl bg-white/5 hover:bg-purple-950/30 border border-white/10 hover:border-purple-500/30 transition-all cursor-pointer group text-start active:scale-98"
                            >
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-lg bg-purple-500/20 border border-purple-400/30 flex items-center justify-center text-purple-300">
                                  <Icon size={16} />
                                </div>
                                <div>
                                  <div className="text-sm font-bold text-white group-hover:text-purple-200 transition-colors">{item.title}</div>
                                  <div className="text-[10px] text-slate-400">{item.category}</div>
                                </div>
                              </div>
                              <ChevronLeft size={14} className="text-slate-500 group-hover:text-purple-300" />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Hadiths */}
                  {hadithResults.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-bold text-purple-400 px-1 block">
                        الأحاديث النبوية ({hadithResults.length})
                      </span>
                      <div className="space-y-1.5">
                        {hadithResults.map((hadith, idx) => (
                          <div
                            key={`hadith-${idx}`}
                            className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-1 text-start"
                          >
                            <p className="text-sm font-amiri text-white leading-relaxed break-words">{hadith.arabic}</p>
                            <div className="flex items-center gap-2 text-[11px]">
                              <span className="px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-300 font-bold">{hadith.source}</span>
                              <span className="text-slate-400">{hadith.category}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Asmaul Husna */}
                  {asmaResults.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-bold text-purple-300 px-1 block">
                        أسماء الله الحسنى ({asmaResults.length})
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                        {asmaResults.map((asma, idx) => (
                          <div
                            key={`asma-${idx}`}
                            className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex flex-col items-center text-center space-y-1"
                          >
                            <span className="text-xl font-amiri font-bold text-purple-300">{asma.arabic}</span>
                            <span className="text-[10.5px] text-slate-300 leading-tight">{asma.meaning}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default GlobalSearchModal;
