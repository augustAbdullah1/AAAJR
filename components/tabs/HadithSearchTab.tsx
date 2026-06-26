import BackButton from '../ui/BackButton';
import { UnifiedHeader } from '../ui/UnifiedHeader';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronRight, ExternalLink, BookOpen, Heart, Copy, Share2, Sparkles, AlertCircle, Bookmark, RefreshCw, X } from 'lucide-react';
import { FinderSearch } from '../ui/FinderSearch';
import { logActivity } from '../../services/activityService';
import { toArabicNumerals } from '../../translations';
import type { Profile } from '../../types';

interface HadithSearchTabProps {
    onBack: () => void;
    profile: Profile;
    setProfile: React.Dispatch<React.SetStateAction<Profile>>;
    initialQuery?: string;
    onClearInitialQuery?: () => void;
}

interface SavedHadith {
    id: string;
    query: string;
    text: string;
    date: string;
}

const PRESET_TOPICS = ["الصبر والرضا", "حسن الخلق", "فضل الاستغفار", "البر والصلة", "بركة النية", "الصلاة ووقتها"];

const HadithSearchTab: React.FC<HadithSearchTabProps> = ({ onBack, profile, setProfile, initialQuery, onClearInitialQuery }) => {
    const [query, setQuery] = useState(initialQuery || '');
    const [results, setResults] = useState<string>('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(false);
    const [toastMessage, setToastMessage] = useState<string | null>(null);

    // Bookmarked Hadiths
    const [savedHadiths, setSavedHadiths] = useState<SavedHadith[]>(() => {
        try {
            return JSON.parse(localStorage.getItem('ajar_hadiths_favorites') || '[]');
        } catch {
            return [];
        }
    });

    useEffect(() => {
        localStorage.setItem('ajar_hadiths_favorites', JSON.stringify(savedHadiths));
    }, [savedHadiths]);

    useEffect(() => {
        if (initialQuery) {
            setQuery(initialQuery);
            handleSearch(initialQuery);
            if (onClearInitialQuery) {
                onClearInitialQuery();
            }
        }
    }, [initialQuery]);

    const showToast = (msg: string) => {
        setToastMessage(msg);
        setTimeout(() => setToastMessage(null), 3000);
    };

    const handleSearch = async (searchWord: string, e?: React.FormEvent) => {
        if (e) e.preventDefault();
        const activeWord = searchWord.trim();
        if (!activeWord) return;

        setQuery(activeWord);
        setIsLoading(true);
        setError(false);
        setResults('');

        try {
            const targetUrl = `https://dorar.net/dorar_api.json?skey=${encodeURIComponent(activeWord)}`;
            const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(targetUrl)}`;
            
            const response = await fetch(proxyUrl);
            if (!response.ok) throw new Error('Network response was not ok');
            
            const data = await response.json();
            const dorarData = JSON.parse(data.contents);
            
            if (dorarData && dorarData.ahadith && dorarData.ahadith.result) {
                // Formatting results to embed beautifully
                setResults(dorarData.ahadith.result);
                
                logActivity(profile, setProfile, {
                    type: 'search',
                    target: 'الدرر السنية',
                    detail: `بحث في الحديث عن: ${activeWord}`
                });
            } else {
                setResults('<div class="text-center text-[var(--card-text-muted)] py-12">لا توجد نتائج مطابقة لمفهوم البحث</div>');
            }
        } catch (err) {
            console.error("Error fetching hadith:", err);
            setError(true);
            showToast("حدث خطأ في الاتصال، يرجى إعادة المحاولة");
        } finally {
            setIsLoading(false);
        }
    };

    const handleCopyResults = () => {
        if (!results) return;
        // Strip HTML tags for clean clipboard copying
        const tempElement = document.createElement('div');
        tempElement.innerHTML = results;
        const plainText = tempElement.innerText || tempElement.textContent || '';
        
        if (navigator.clipboard) {
            navigator.clipboard.writeText(plainText + "\n\nتم النسخ من تطبيق آجر - موسوعة الدرر السنية");
            showToast("تم نسخ الحديث والدرجة بنجاح إلى الحافظة!");
        } else {
            showToast("تعذر النسخ التلقائي.");
        }
    };

    const handleSaveHadith = () => {
        if (!results || results.includes("لا توجد نتائج")) {
            showToast("لا توجد نتائج لحفظها");
            return;
        }

        const isAlreadySaved = savedHadiths.some(h => h.query === query);
        if (isAlreadySaved) {
            showToast("هذا البحث محفوظ بالفعل لديك!");
            return;
        }

        const newHadith: SavedHadith = {
            id: Date.now().toString(),
            query: query,
            text: results,
            date: new Date().toLocaleDateString('ar-SA')
        };

        setSavedHadiths(prev => [newHadith, ...prev]);
        showToast("✓ تم حفظ الحديث في قائمة المحفوظات الخاصة بك");
    };

    const handleRemoveSaved = (id: string) => {
        setSavedHadiths(prev => prev.filter(h => h.id !== id));
        showToast("تمت إزالة الحديث من المحفوظات");
    };

    return (
        <div id="hadith-search-tab" className="flex flex-col h-full overflow-y-auto custom-scroll w-full bg-transparent relative overflow-hidden text-[var(--card-text)] font-sans select-none">
            <div className="pt-4 w-full z-20 relative px-2">
                <UnifiedHeader title="الحديث النبوي" subtitle="موسوعة السنة" icon={<Sparkles className="w-5 h-5"/>} color="var(--theme-accent, var(--theme-accent))" />
            </div>

            {/* Ambient Background Shadows */}
            <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
                <div className="absolute top-0 left-0 w-[80vw] h-[80vw] bg-sky-500/10 rounded-full blur-[120px] mix-blend-screen" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[70vw] h-[70vw] bg-indigo-500/5 rounded-full blur-[100px] mix-blend-screen" />
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay" />
            </div>

            {/* Custom Interactive Floating Toast */}
            <AnimatePresence>
                {toastMessage && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: -20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -15 }}
                        className="absolute top-6 left-6 right-6 z-[250] flex justify-center pointer-events-none"
                    >
                        <div className="pointer-events-auto bg-[#0d0d10]/95 border border-sky-500/30 shadow-2xl px-5 py-3 rounded-2xl flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-sky-400" />
                            <p className="text-xs font-bold text-sky-200 text-center leading-relaxed">{toastMessage}</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Contact & Search Form */}
            <div className="px-6 pt-2 z-10 relative">
                <FinderSearch 
                    value={query}
                    onChange={setQuery}
                    placeholder="ابحث عن حديث بالموسوعة النبوية..."
                    onSubmit={(e) => handleSearch(query, e)}
                    hasButton={true}
                />

                {/* Preset Topic Chips */}
                <div className="flex flex-row flex-wrap gap-2 justify-center max-w-md mx-auto mt-3">
                    {PRESET_TOPICS.map((topic, i) => (
                        <button
                            key={i}
                            onClick={() => handleSearch(topic)}
                            className="text-[10px] font-black text-[var(--card-text-muted)] bg-[var(--card-bg)] border border-gray-200/50 dark:border-zinc-800/50 hover:border-[var(--theme-accent)]/40 hover:text-[var(--theme-accent)] px-3 py-1.5 rounded-full transition-all active:scale-95 shadow-sm"
                        >
                            {topic}
                        </button>
                    ))}
                </div>
            </div>

            {/* Content Display Body */}
            <div className="px-6 py-4 pb-36 space-y-5 relative z-10">
                {isLoading && (
                    <div className="flex flex-col items-center justify-center py-20 gap-3">
                        <RefreshCw className="w-10 h-10 text-sky-400 animate-spin" />
                        <p className="text-[var(--card-text-muted)] text-[11px] font-black">جاري الاستعلام والتحقق من الدرر السنية...</p>
                    </div>
                )}

                {/* Error handling */}
                {error && (
                    <div className="p-6 rounded-3xl bg-rose-500/5 border border-rose-500/10 text-center flex flex-col items-center">
                        <AlertCircle className="w-10 h-10 text-rose-400 mb-2 animate-bounce" />
                        <h4 className="text-base font-black font-amiri text-rose-300 mb-1">تعذر استكمال الاتصال بالموسوعة البينية</h4>
                        <p className="text-xs text-rose-300/60 leading-relaxed mb-4">يرجى التأكد من توفر شبكة الانترنت لديك والمحاولة مرة أخرى.</p>
                        <a 
                            href={`https://dorar.net/hadith/search?q=${encodeURIComponent(query)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-5 py-2.5 bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs font-black rounded-xl hover:bg-rose-500/20 transition-all"
                        >
                            <span>البحث مباشرة في الدرر السنية</span>
                            <ExternalLink size={14} />
                        </a>
                    </div>
                )}

                {/* Search result frame */}
                {results && !isLoading && !error && (
                    <motion.div 
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-gray-50 dark:bg-zinc-900 border border-[var(--card-border)] rounded-3xl p-6 relative"
                    >
                        {/* Interactive Widget Action Toolbar */}
                        <div className="flex justify-end gap-2 mb-4 border-b border-[var(--card-border)] pb-3" onClick={e => e.stopPropagation()}>
                            <button 
                                onClick={handleSaveHadith}
                                className="px-3 py-1.5 bg-[var(--card-bg)] hover:bg-gray-50 dark:hover:bg-zinc-800 border border-[var(--card-border)] rounded-lg text-[10px] text-[var(--card-text-muted)] font-black flex items-center gap-1 transition-all active:scale-95"
                            >
                                <Heart size={12} className="text-rose-400" />
                                <span>حفظ الحديث</span>
                            </button>
                            <button 
                                onClick={handleCopyResults}
                                className="px-3 py-1.5 bg-[var(--card-bg)] hover:bg-gray-50 dark:hover:bg-zinc-800 border border-[var(--card-border)] rounded-lg text-[10px] text-[var(--card-text-muted)] font-black flex items-center gap-1 transition-all active:scale-95"
                            >
                                <Copy size={12} className="text-sky-400" />
                                <span>نسخ الحديث</span>
                            </button>
                        </div>

                        {/* Custom Parsed Content Render container with scroll constraint limits */}
                        <div 
                            className="dorar-results-container text-[#e0e3e5] font-amiri text-lg md:text-xl leading-loose select-none text-justify"
                            dangerouslySetInnerHTML={{ __html: results }}
                        />

                        {/* Read more fallback link */}
                        <div className="mt-6 pt-4 border-t border-[var(--card-border)] text-center">
                            <a 
                                href={`https://dorar.net/hadith/search?q=${encodeURIComponent(query)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 text-[10px] font-black text-sky-400/80 hover:text-sky-300"
                            >
                                <span>انقر هنا لفتح البحث المفصل في موقع الدرر السنية</span>
                                <ExternalLink size={12} />
                            </a>
                        </div>
                    </motion.div>
                )}

                {/* Favorite offline Hadiths list */}
                {!results && !isLoading && (
                    <div className="space-y-4">
                        <div className="flex items-center gap-1.5 justify-end px-1">
                            <Bookmark size={14} className="text-[var(--card-text-muted)]" />
                            <span className="text-xs font-black text-[var(--card-text-muted)] font-amiri">الحديث المحفوظ والمفضّل ({toArabicNumerals(savedHadiths.length)})</span>
                        </div>

                        {savedHadiths.length > 0 ? (
                            <div className="space-y-3">
                                {savedHadiths.map((item) => (
                                    <div 
                                        key={item.id}
                                        className="p-4 rounded-2xl bg-[var(--card-bg)] border border-[var(--card-border)] space-y-3 text-right"
                                    >
                                        <div className="flex justify-between items-center pb-2.5 border-b border-[var(--card-border)]">
                                            <button 
                                                onClick={() => handleRemoveSaved(item.id)}
                                                className="p-1.5 bg-rose-500/5 hover:bg-rose-500/15 border border-rose-500/10 text-rose-400 text-[10px] rounded-lg transition-colors"
                                            >
                                                إزالة
                                            </button>
                                            <h4 className="text-xs font-black text-sky-300 font-amiri">
                                                حفظت بحث: ({item.query})
                                            </h4>
                                        </div>
                                        
                                        <div 
                                            className="dorar-results-container text-[var(--card-text-muted)] font-amiri text-base leading-relaxed max-h-[140px] overflow-y-auto custom-scroll"
                                            dangerouslySetInnerHTML={{ __html: item.text }}
                                        />
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="py-12 border border-dashed border-[var(--card-border)] rounded-2xl flex flex-col items-center justify-center opacity-30 text-center select-none">
                                <BookOpen size={24} className="text-[var(--card-text-muted)] mb-2" />
                                <p className="text-xs font-black font-amiri leading-relaxed">
                                    لا توجد أحاديث نبوية محفوظة لدى ذاكرتك المحلية للرجوع إليها<br/>
                                    استعمل خيار الحفظ من بطاقة النتائج لتثبيتها بذاكرة الهاتف المباشرة.
                                </p>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Custom Embedded CSS parsers for Dorar results directly */}
            <style>{`
                .dorar-results-container .hadith {
                    border-bottom: 1px solid rgba(255,255,255,0.04);
                    padding: 1.5rem 0;
                    font-family: 'Amiri', serif;
                }
                .dorar-results-container .hadith:last-child {
                    border-bottom: none;
                }
                .dorar-results-container .info {
                    font-size: 0.8rem;
                    color: rgba(255, 255, 255, 0.45);
                    margin-top: 1rem;
                    background: rgba(255,255,255,0.02);
                    padding: 1rem;
                    border-radius: 1rem;
                    border: 1px solid rgba(255,255,255,0.05);
                }
                .dorar-results-container .info span {
                    display: inline-block;
                    margin-left: 1rem;
                }
                .dorar-results-container .info span.primary {
                    color: #38bdf8 !important;
                    font-weight: 900;
                }
            `}</style>
        </div>
    );
};

export default HadithSearchTab;
