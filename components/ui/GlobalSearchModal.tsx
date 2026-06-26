import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, BookOpen, Heart, Activity, Map, Calendar, Settings, ChevronLeft, Sparkles, AlertCircle, Quote } from 'lucide-react';
import { FinderSearch } from './FinderSearch';
import { Tab, Ayah } from '../../types';
import { searchAyahs, getSurahList } from '../../services/quranService';
import { HISNUL_MUSLIM_DUAS, ASMA_UL_HUSNA, HADITHS } from '../../constants';

interface GlobalSearchModalProps {
    isOpen: boolean;
    onClose: () => void;
    onNavigate: (tab: Tab, params?: any) => void;
}

const SEARCH_ITEMS = [
    { id: 'quran', title: 'القرآن الكريم', category: 'الأقسام الرئيسية', icon: BookOpen, type: 'tab', target: 'quran' },
    { id: 'duas', title: 'الأذكار والدعاء', category: 'الأقسام الرئيسية', icon: Heart, type: 'tab', target: 'duas' },
    { id: 'tasbih', title: 'السبحة الإلكترونية', category: 'الأقسام الرئيسية', icon: Activity, type: 'tab', target: 'tasbih' },
    { id: 'asmaul_husna', title: 'أسماء الله الحسنى', category: 'أدوات', icon: Sparkles, type: 'action', target: 'asmaul_husna' },
    { id: 'qibla', title: 'اتجاه القبلة', category: 'أدوات', icon: Map, type: 'action', target: 'qibla' },
    { id: 'calendar', title: 'التقويم الهجري', category: 'أدوات', icon: Calendar, type: 'action', target: 'calendar' },
    { id: 'settings', title: 'الإعدادات', category: 'النظام', icon: Settings, type: 'tab', target: 'settings' },
];

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ isOpen, onClose, onNavigate }) => {
    const [query, setQuery] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);
    const [isSearching, setIsSearching] = useState(false);
    
    // Results state
    const [toolsResults, setToolsResults] = useState<typeof SEARCH_ITEMS>([]);
    const [surahResults, setSurahResults] = useState<any[]>([]);
    const [ayahResults, setAyahResults] = useState<Ayah[]>([]);
    const [duaResults, setDuaResults] = useState<any[]>([]);
    const [asmaResults, setAsmaResults] = useState<any[]>([]);
    const [hadithResults, setHadithResults] = useState<any[]>([]);

    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 100);
            // Pre-fetch surah list if needed
            getSurahList();
        } else {
            setQuery('');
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

            // Local synchronous searches
            const tools = SEARCH_ITEMS.filter(item => item.title.toLowerCase().includes(q) || item.category.toLowerCase().includes(q));
            
            const quranList = await getSurahList();
            const surahs = quranList.filter(s => s.name.toLowerCase().includes(q) || s.englishName.toLowerCase().includes(q));

            const duas: any[] = [];
            HISNUL_MUSLIM_DUAS.forEach(category => {
                const matches = category.duas.filter(d => d.ARABIC_TEXT.includes(q) || d.TRANSLATED_TEXT?.toLowerCase().includes(q));
                if (matches.length > 0) {
                    duas.push(...matches.map(m => ({ ...m, categoryTitle: category.TITLE, categoryId: category.ID })));
                } else if (category.TITLE.includes(q)) {
                    duas.push(...category.duas.map(m => ({ ...m, categoryTitle: category.TITLE, categoryId: category.ID })));
                }
            });

            const asma = ASMA_UL_HUSNA.filter(a => a.arabic.includes(q) || a.meaning.includes(q));
            const hadiths = HADITHS.filter(h => h.arabic.includes(q) || h.category.includes(q));

            setToolsResults(tools);
            setSurahResults(surahs.slice(0, 5));
            setDuaResults(duas.slice(0, 5));
            setAsmaResults(asma.slice(0, 5));
            setHadithResults(hadiths.slice(0, 5));

            // Ayah search (API)
            if (q.length >= 3) {
                setIsSearching(true);
                try {
                    const ayahs = await searchAyahs(q);
                    setAyahResults(ayahs.slice(0, 10)); // Limit to top 10
                } catch (error) {
                    setAyahResults([]);
                } finally {
                    setIsSearching(false);
                }
            } else {
                setAyahResults([]);
            }
        };

        const debounceTimer = setTimeout(fetchResults, 400); // 400ms debounce
        return () => clearTimeout(debounceTimer);
    }, [query]);

    const handleSelectTool = (item: typeof SEARCH_ITEMS[0]) => {
        if (item.type === 'tab') {
            onNavigate(item.target as Tab);
        } else {
            onNavigate('home', { view: item.target });
        }
        onClose();
    };

    const hasResults = toolsResults.length > 0 || surahResults.length > 0 || ayahResults.length > 0 || duaResults.length > 0 || asmaResults.length > 0 || hadithResults.length > 0;

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[1000] flex flex-col pt-16 px-4 bg-gray-50/90 dark:bg-zinc-900/90 backdrop-blur-md transition-all duration-300" dir="rtl">
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0"
                        onClick={onClose}
                    />
                    
                    <motion.div
                        initial={{ opacity: 0, y: -20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -20, scale: 0.95 }}
                        className="relative z-10 w-full max-w-2xl mx-auto bg-white dark:bg-[#0a0a0c] border border-[var(--card-border)] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
                    >
                        <div className="bg-white dark:bg-[#0a0a0c] p-4 border-b border-[var(--card-border)]">
                            <FinderSearch 
                                value={query}
                                onChange={setQuery}
                                placeholder="Finder... البحث الشامل"
                            />
                        </div>

                        {/* Results Area */}
                        <div className="flex-1 overflow-y-auto no-scrollbar p-0 bg-white dark:bg-[#0a0a0c]">
                            {query.trim() === '' ? (
                                <div className="py-20 text-center flex flex-col items-center justify-center opacity-50">
                                    <Sparkles size={48} className="mb-4 text-[var(--theme-accent)] opacity-60" />
                                    <h3 className="text-xl font-bold font-amiri text-[var(--card-text)] mb-2">الباحث الذكي - Finder</h3>
                                    <p className="text-sm font-sans text-[var(--card-text-muted)] max-w-xs">يمكنك البحث في كامل محتوى التطبيق عن آيات، سور، أدعية، أحاديث، وأسماء الله الحسنى.</p>
                                </div>
                            ) : !hasResults && !isSearching ? (
                                <div className="py-20 text-center flex flex-col items-center justify-center opacity-70">
                                    <AlertCircle size={40} className="mb-4 text-gray-400 dark:text-zinc-600" />
                                    <p className="text-lg font-bold font-sans text-[var(--card-text)] mb-1">لا توجد نتائج لـ "{query}"</p>
                                    <p className="text-sm text-[var(--card-text-muted)]">يرجى التأكد من الكلمات أو المحاولة بمرادفات أخرى.</p>
                                </div>
                            ) : (
                                <div className="flex flex-col gap-0">
                                    {isSearching && !hasResults && (
                                        <div className="p-8 text-center text-sm text-[var(--card-text-muted)] font-bold animate-pulse font-amiri text-lg">
                                            جاري البحث في الآيات...
                                        </div>
                                    )}

                                    {/* Widgets & Tools */}
                                    {toolsResults.length > 0 && (
                                        <div className="border-b border-[var(--card-border)]/50 py-3">
                                            <span className="text-[11px] font-black tracking-widest text-[var(--theme-accent)] mb-2 px-4 block">الأدوات والأقسام</span>
                                            {toolsResults.map((item, idx) => {
                                                const Icon = item.icon;
                                                return (
                                                    <button 
                                                        key={`tool-${idx}`}
                                                        onClick={() => handleSelectTool(item)}
                                                        className="flex items-center justify-between px-4 py-3 hover:bg-gray-50 dark:hover:bg-zinc-900 transition-colors w-full group text-right"
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-9 h-9 rounded-full bg-[var(--card-border)] flex items-center justify-center group-hover:bg-[var(--theme-accent)]/10 transition-colors">
                                                                <Icon size={16} className="text-gray-600 dark:text-zinc-400 group-hover:text-[var(--theme-accent)]" />
                                                            </div>
                                                            <div className="flex flex-col">
                                                                <span className="text-sm font-bold text-[var(--card-text)]">{item.title}</span>
                                                                <span className="text-[10px] text-gray-500 dark:text-zinc-500 font-mono mt-0.5">{item.category}</span>
                                                            </div>
                                                        </div>
                                                        <ChevronLeft size={16} className="text-gray-300 dark:text-zinc-600 group-hover:text-[var(--theme-accent)] transition-colors" />
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}

                                    {/* Surahs */}
                                    {surahResults.length > 0 && (
                                        <div className="border-b border-[var(--card-border)]/50 py-3">
                                            <span className="text-[11px] font-black tracking-widest text-[var(--theme-accent)] mb-2 px-4 block">السور القرآنية</span>
                                            {surahResults.map((surah, idx) => (
                                                <button 
                                                    key={`surah-${idx}`}
                                                    onClick={() => { onNavigate('quran'); /* Need to add logic to jump to surah potentially */ onClose(); }}
                                                    className="flex items-center justify-between px-4 py-3 hover:bg-gray-50 dark:hover:bg-zinc-900 transition-colors w-full group text-right"
                                                >
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-10 h-10 rounded-lg bg-[var(--theme-accent-glow)] flex items-center justify-center">
                                                            <span className="text-lg font-amiri font-black text-[var(--theme-accent)]">{surah.number}</span>
                                                        </div>
                                                        <div className="flex flex-col">
                                                            <span className="text-base font-black font-amiri text-[var(--card-text)] leading-tight">{surah.name}</span>
                                                            <span className="text-xs text-[var(--card-text-muted)] font-sans mt-1">{surah.englishName} • {surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'}</span>
                                                        </div>
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {/* Ayahs */}
                                    {ayahResults.length > 0 && (
                                        <div className="border-b border-[var(--card-border)]/50 py-3">
                                            <div className="flex items-center justify-between px-4 mb-2">
                                                <span className="text-[11px] font-black tracking-widest text-[var(--theme-accent)] block">الآيات</span>
                                                {isSearching && <span className="text-[10px] text-gray-500 animate-pulse">جاري البحث...</span>}
                                            </div>
                                            {ayahResults.map((ayah, idx) => (
                                                <button 
                                                    key={`ayah-${idx}`}
                                                    onClick={() => { onNavigate('quran'); onClose(); }}
                                                    className="flex flex-col px-4 py-3 hover:bg-gray-50 dark:hover:bg-zinc-900 transition-colors w-full group text-right"
                                                >
                                                    <p className="text-lg font-amiri text-[var(--card-text)] leading-relaxed mb-2 line-clamp-3" dangerouslySetInnerHTML={{ __html: ayah.text.replace(new RegExp(query, 'gi'), match => `<span class="bg-[var(--theme-accent)]/30 text-[var(--theme-accent)] font-black">${match}</span>`) }}></p>
                                                    <div className="flex items-center justify-between w-full">
                                                        <span className="text-xs font-bold text-gray-500 dark:text-zinc-500">{ayah.surah?.name} - آية {ayah.numberInSurah}</span>
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {/* Duas */}
                                    {duaResults.length > 0 && (
                                        <div className="border-b border-[var(--card-border)]/50 py-3">
                                            <span className="text-[11px] font-black tracking-widest text-[var(--theme-accent)] mb-2 px-4 block">الأدعية والأذكار</span>
                                            {duaResults.map((dua, idx) => (
                                                <button 
                                                    key={`dua-${idx}`}
                                                    onClick={() => { onNavigate('duas'); onClose(); }}
                                                    className="flex flex-col px-4 py-3 hover:bg-gray-50 dark:hover:bg-zinc-900 transition-colors w-full group text-right"
                                                >
                                                    <p className="text-base font-amiri text-[var(--card-text)] leading-relaxed mb-2 line-clamp-2">{dua.ARABIC_TEXT}</p>
                                                    <div className="flex items-center justify-between w-full">
                                                        <span className="text-xs font-bold text-[var(--theme-accent)]/80">{dua.categoryTitle}</span>
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                    
                                     {/* Hadiths */}
                                     {hadithResults.length > 0 && (
                                        <div className="border-b border-[var(--card-border)]/50 py-3">
                                            <span className="text-[11px] font-black tracking-widest text-[var(--theme-accent)] mb-2 px-4 block">الأحاديث النبوية</span>
                                            {hadithResults.map((hadith, idx) => (
                                                <button 
                                                    key={`hadith-${idx}`}
                                                    className="flex flex-col px-4 py-3 hover:bg-gray-50 dark:hover:bg-zinc-900 transition-colors w-full group text-right"
                                                >
                                                    <p className="text-base font-amiri text-[var(--card-text)] leading-relaxed mb-2">{hadith.arabic}</p>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-[10px] font-bold text-gray-400 bg-[var(--card-border)] px-2 py-0.5 rounded-sm">{hadith.source}</span>
                                                        <span className="text-[10px] font-bold text-[var(--theme-accent)]/80">{hadith.category}</span>
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {/* Asma Ul Husna */}
                                    {asmaResults.length > 0 && (
                                        <div className="py-3">
                                            <span className="text-[11px] font-black tracking-widest text-[var(--theme-accent)] mb-2 px-4 block">أسماء الله الحسنى</span>
                                            <div className="grid grid-cols-2 gap-2 px-4">
                                                {asmaResults.map((asma, idx) => (
                                                    <button 
                                                        key={`asma-${idx}`}
                                                        className="flex flex-col items-center text-center p-3 rounded-xl bg-gray-50 hover:bg-gray-100 dark:bg-zinc-900/50 dark:hover:bg-zinc-800 transition-colors border border-transparent hover:border-gray-200 dark:hover:border-zinc-700"
                                                    >
                                                        <span className="text-2xl font-amiri font-black text-[var(--theme-accent)] mb-1">{asma.arabic}</span>
                                                        <span className="text-xs text-[var(--card-text-muted)] line-clamp-1">{asma.meaning}</span>
                                                    </button>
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

